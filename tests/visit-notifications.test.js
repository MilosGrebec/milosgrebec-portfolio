import test from 'node:test'
import assert from 'node:assert/strict'
import { onRequest } from '../functions/api/visit.js'

const origin = 'https://milosgrebec.com'
const env = { RESEND_API_KEY: 'test-key', CV_ALERT_FROM: 'portfolio@example.com', CV_ALERT_TO: 'owner@example.com' }
const event = { id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee', source: 'linkedin', referrerHost: 'www.linkedin.com' }

function request(body = event, headers = {}, method = 'POST', cf = {}) {
  const req = new Request(origin + '/api/visit', {
    method,
    headers: { Origin: origin, 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin', 'User-Agent': 'Mozilla/5.0 Chrome/130.0 Safari/537.36', ...headers },
    ...(method === 'POST' && { body: typeof body === 'string' ? body : JSON.stringify(body) }),
  })
  Object.defineProperty(req, 'cf', { value: cf })
  return req
}

test('emails minimized visit information to the configured owner', async t => {
  let sent
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(url, 'https://api.resend.com/emails')
    assert.equal(options.headers['Idempotency-Key'], 'portfolio-visit/' + event.id)
    sent = JSON.parse(options.body)
    return new Response('{}', { status: 200 })
  })
  const response = await onRequest({ request: request(event, { 'CF-Connecting-IP': '192.0.2.10' }, 'POST', { city: 'Novi Sad', country: 'RS' }), env })
  assert.equal(response.status, 204)
  assert.equal(response.headers.get('cache-control'), 'no-store')
  assert.deepEqual(sent.to, ['owner@example.com'])
  assert.match(sent.text, /Novi Sad, RS/)
  assert.match(sent.text, /Visit source: LinkedIn/)
  assert.match(sent.text, /Referring website: www.linkedin.com/)
  assert.match(sent.text, /Browser: Chrome/)
  assert.doesNotMatch(sent.text, /192\.0\.2\.10|Mozilla\/5\.0|test-key/)
})

test('rejects cross-site and origin-less requests before sending', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('must not send'))
  for (const headers of [{ Origin: 'https://other.example' }, { Origin: '' }, { 'Sec-Fetch-Site': 'cross-site' }]) {
    assert.equal((await onRequest({ request: request(event, headers), env })).status, 403)
  }
})

test('privacy headers, disabled alerts and recognized bots send no email', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('must not send'))
  for (const headers of [{ DNT: '1' }, { 'Sec-GPC': '1' }, { 'User-Agent': 'Googlebot/2.1' }, { 'User-Agent': 'LinkedInBot' }]) {
    assert.equal((await onRequest({ request: request(event, headers), env })).status, 204)
  }
  assert.equal((await onRequest({ request: request(), env: { ...env, VISIT_ALERT_ENABLED: 'false' } })).status, 204)
  assert.equal((await onRequest({ request: request(event, {}, 'POST', { botManagement: { verifiedBot: true } }), env })).status, 204)
})

test('rejects malformed and oversized events without sending', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('must not send'))
  const invalid = [
    null, '{bad json', ' '.repeat(1025),
    { ...event, id: 'invalid' },
    { ...event, source: 'untrusted-source' },
    { ...event, referrerHost: 'example.com/private?email=person@example.com' },
    { ...event, referrerHost: '192.0.2.10' },
    { ...event, referrerHost: 'host\nInjected: data' },
    { ...event, referrerHost: 'a'.repeat(64) + '.com' },
    { ...event, extra: 'do not collect this' },
  ]
  for (const body of invalid) assert.equal((await onRequest({ request: request(body), env })).status, 400)
})

test('handles direct visits and missing location without inventing attribution', async t => {
  let sent
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    sent = JSON.parse(options.body)
    return new Response('{}')
  })
  assert.equal((await onRequest({ request: request({ ...event, source: 'direct-or-unknown', referrerHost: '' }), env })).status, 204)
  assert.match(sent.text, /Approximate location: Unavailable/)
  assert.match(sent.text, /Visit source: Direct \/ unavailable/)
  assert.match(sent.text, /Referring website: Direct \/ unavailable/)
})

test('reports delivery failures without exposing upstream data', async t => {
  t.mock.method(globalThis, 'fetch', async () => new Response('private upstream error', { status: 429 }))
  const failed = await onRequest({ request: request(), env })
  assert.equal(failed.status, 502)
  assert.equal(await failed.text(), '')
  globalThis.fetch = async () => { throw new Error('offline') }
  assert.equal((await onRequest({ request: request(), env })).status, 502)
})

test('validates method, media type and email settings', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('must not send'))
  const method = await onRequest({ request: request(event, {}, 'GET'), env })
  assert.equal(method.status, 405)
  assert.equal(method.headers.get('allow'), 'POST')
  assert.equal((await onRequest({ request: request(event, { 'Content-Type': 'text/plain' }), env })).status, 415)
  assert.equal((await onRequest({ request: request(), env: {} })).status, 503)
})
