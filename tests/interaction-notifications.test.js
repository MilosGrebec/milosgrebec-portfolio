import test from 'node:test'
import assert from 'node:assert/strict'
import { build } from 'esbuild'
import { onRequest } from '../functions/api/visit.js'

const origin = 'https://milosgrebec.com'
const env = { RESEND_API_KEY: 'test-key', CV_ALERT_FROM: 'portfolio@example.com', CV_ALERT_TO: 'owner@example.com' }
const baseEvent = { id: 'aaaaaaaa-bbbb-4ccc-8ddd-eeeeeeeeeeee', source: 'github', referrerHost: '' }
function request(event, headers = {}) {
  const req = new Request(origin + '/api/visit', {
    method: 'POST',
    headers: { Origin: origin, 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'same-origin', 'User-Agent': 'Mozilla/5.0 Firefox/130.0', ...headers },
    body: JSON.stringify({ ...baseEvent, ...event }),
  })
  Object.defineProperty(req, 'cf', { value: { city: 'Novi Sad', country: 'RS' } })
  return req
}

test('video and project selections produce distinct, descriptive emails', async t => {
  const sent = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    sent.push({ payload: JSON.parse(options.body), key: options.headers['Idempotency-Key'] })
    return new Response('{}')
  })
  assert.equal((await onRequest({ request: request({ action: 'video-play' }), env })).status, 204)
  assert.match(sent[0].payload.subject, /Introduction video started/)
  assert.match(sent[0].payload.text, /started playing your introduction video/)
  assert.equal(sent[0].key, 'portfolio-video-play/' + baseEvent.id)
  assert.doesNotMatch(sent[0].payload.text, /One alert per page opening|Project:/)
  for (const projectId of ['iqosys', 'bible-quotes', 'g-stake', 'crimson', 'angelus']) {
    assert.equal((await onRequest({ request: request({ action: 'project-select', projectId }), env })).status, 204)
    assert.match(sent.at(-1).payload.subject, /Project selected/)
    assert.match(sent.at(-1).payload.text, /Project:/)
  }
})

test('G Stake contract and frontend links remain distinguishable', async t => {
  const sent = []
  t.mock.method(globalThis, 'fetch', async (_, options) => {
    sent.push(JSON.parse(options.body))
    return new Response('{}')
  })
  for (const destination of ['https://github.com/MilosGrebec/defi-staking', 'https://github.com/MilosGrebec/defi-staking-web']) {
    assert.equal((await onRequest({ request: request({ action: 'project-link', projectId: 'g-stake', destination }), env })).status, 204)
    assert.ok(sent.at(-1).text.includes('Destination: ' + destination + '\n'))
    assert.match(sent.at(-1).subject, /Project link opened \| G Stake/)
  }
})

test('rejects arbitrary URLs, unknown projects and mismatched action fields', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('must not send'))
  for (const event of [
    { action: 'watch-duration' }, { action: null },
    { action: 'project-select', projectId: 'unknown' },
    { action: 'project-select', projectId: 'crimson', destination: 'https://github.com/MilosGrebec/CRIMSON' },
    { action: 'video-play', projectId: 'crimson' },
    { action: 'video-play', destination: 'https://example.com' },
    { action: 'project-link', projectId: 'crimson' },
    { action: 'project-link', projectId: 'crimson', destination: 'https://example.com' },
    { action: 'project-link', projectId: 'crimson', destination: 'https://github.com/MilosGrebec/defi-staking' },
    { action: 'project-link', projectId: 'crimson', destination: 'https://github.com/MilosGrebec/CRIMSON?email=private' },
  ]) assert.equal((await onRequest({ request: request(event), env })).status, 400)
})

test('privacy settings suppress all added actions', async t => {
  t.mock.method(globalThis, 'fetch', () => assert.fail('must not send'))
  for (const event of [{ action: 'video-play' }, { action: 'project-select', projectId: 'crimson' }]) {
    for (const headers of [{ DNT: '1' }, { 'Sec-GPC': '1' }]) {
      assert.equal((await onRequest({ request: request(event, headers), env })).status, 204)
    }
    assert.equal((await onRequest({ request: request(event), env: { ...env, VISIT_ALERT_ENABLED: 'false' } })).status, 204)
  }
})

const bundles = new Map()
async function client(t, production = true) {
  if (!bundles.has(production)) {
    const result = await build({ entryPoints: ['src/interactionNotifications.js'], bundle: true, write: false, format: 'esm', platform: 'browser', define: { 'import.meta.env.PROD': String(production) } })
    bundles.set(production, result.outputFiles[0].text)
  }
  const calls = []
  const mockDocument = { hidden: false, referrer: 'https://www.linkedin.com/feed/?secret=do-not-send' }
  const mockNavigator = { globalPrivacyControl: false, doNotTrack: '0' }
  for (const [key, value] of Object.entries({ document: mockDocument, navigator: mockNavigator, window: { location: { search: '?utm_source=github', hostname: 'milosgrebec.com' } } })) {
    const descriptor = Object.getOwnPropertyDescriptor(globalThis, key)
    Object.defineProperty(globalThis, key, { configurable: true, value })
    t.after(() => descriptor ? Object.defineProperty(globalThis, key, descriptor) : delete globalThis[key])
  }
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    calls.push({ url, options, event: JSON.parse(options.body) })
    return new Response(null, { status: 204 })
  })
  const module = await import('data:text/javascript;base64,' + Buffer.from(bundles.get(production)).toString('base64') + '#' + crypto.randomUUID())
  return { notify: module.notifyInteraction, calls, document: mockDocument, navigator: mockNavigator }
}
const trusted = { isTrusted: true, defaultPrevented: false, type: 'click', button: 0 }

test('client reports video once and suppresses rapid duplicate project clicks', async t => {
  const { notify, calls } = await client(t)
  notify({ ...trusted, type: 'playing' }, 'video-play')
  notify({ ...trusted, type: 'playing' }, 'video-play')
  notify(trusted, 'project-select', 'crimson')
  notify(trusted, 'project-select', 'crimson')
  notify(trusted, 'project-select', 'g-stake')
  assert.deepEqual(calls.map(call => call.event.action), ['video-play', 'project-select', 'project-select'])
  assert.equal(calls[0].event.referrerHost, 'www.linkedin.com')
  assert.equal(calls[0].event.source, 'github')
  assert.ok(calls.every(call => !call.options.body.includes('do-not-send')))
  assert.ok(calls.every(call => call.options.keepalive && call.options.credentials === 'omit'))
})

test('client respects DNT/GPC, hidden pages, synthetic events and navigation', async t => {
  const { notify, calls, document, navigator } = await client(t)
  navigator.globalPrivacyControl = true
  notify(trusted, 'video-play')
  navigator.globalPrivacyControl = false
  navigator.doNotTrack = '1'
  notify(trusted, 'video-play')
  navigator.doNotTrack = '0'
  document.hidden = true
  notify(trusted, 'video-play')
  document.hidden = false
  notify({ ...trusted, isTrusted: false }, 'video-play')
  notify({ ...trusted, defaultPrevented: true }, 'video-play')
  assert.equal(calls.length, 0)
  notify({ ...trusted, type: 'playing' }, 'video-play')
  assert.equal(calls.length, 1)
  let prevented = false
  notify({ ...trusted, preventDefault: () => { prevented = true } }, 'project-link', 'crimson', 'https://github.com/MilosGrebec/CRIMSON')
  assert.equal(prevented, false)
  assert.equal(calls.length, 2)
})

test('middle-click is reported while right-click and development are ignored', async t => {
  const { notify, calls } = await client(t)
  notify({ ...trusted, type: 'auxclick', button: 2 }, 'project-link', 'crimson', 'https://github.com/MilosGrebec/CRIMSON')
  assert.equal(calls.length, 0)
  notify({ ...trusted, type: 'auxclick', button: 1 }, 'project-link', 'crimson', 'https://github.com/MilosGrebec/CRIMSON')
  assert.equal(calls.length, 1)
  const dev = await client(t, false)
  dev.notify(trusted, 'video-play')
  assert.equal(dev.calls.length, 0)
})

test('failed analytics does not throw or prevent the interaction', async t => {
  const { notify } = await client(t)
  globalThis.fetch = () => { throw new Error('blocked') }
  assert.doesNotThrow(() => notify(trusted, 'project-select', 'crimson'))
  globalThis.fetch = async () => { throw new Error('network offline') }
  assert.doesNotThrow(() => notify(trusted, 'project-select', 'g-stake'))
  await new Promise(resolve => setImmediate(resolve))
})
