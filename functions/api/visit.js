const sources = new Map([
  ['linkedin', 'LinkedIn'],
  ['upwork', 'Upwork'],
  ['github', 'GitHub'],
  ['google', 'Google'],
  ['wellfound', 'Wellfound'],
  ['email', 'Email campaign'],
  ['direct-or-unknown', 'Direct / unavailable'],
  ['internal', 'Internal navigation'],
  ['other-website', 'Other website'],
])

function empty(status, headers = {}) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
}

async function readEvent(request) {
  const reader = request.body?.getReader()
  if (!reader) return null
  const decoder = new TextDecoder()
  let text = ''
  let size = 0

  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > 1024) {
        await reader.cancel()
        return null
      }
      text += decoder.decode(value, { stream: true })
    }
    return JSON.parse(text + decoder.decode())
  } catch {
    return null
  } finally {
    reader.releaseLock()
  }
}

function validHostname(value) {
  if (typeof value !== 'string' || value.length > 253) return false
  if (!value) return true
  if (/^\d+\.\d+\.\d+\.\d+$/.test(value)) return false
  return value.split('.').every(label => /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))
}

function device(agent) {
  if (!agent) return 'Unknown'
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(agent)) return 'Tablet'
  if (/Mobile|iPhone|iPod/i.test(agent)) return 'Phone'
  return 'Desktop or other'
}

function browser(agent) {
  const patterns = [
    [/Edg(e|A|iOS)?\//i, 'Edge'],
    [/OPR\/|Opera/i, 'Opera'],
    [/Firefox\/|FxiOS\//i, 'Firefox'],
    [/Chrome\/|CriOS\//i, 'Chrome'],
    [/Safari\//i, 'Safari'],
  ]
  return patterns.find(([pattern]) => pattern.test(agent))?.[1] ?? 'Unknown'
}

export async function onRequest({ request, env }) {
  if (request.method !== 'POST') return empty(405, { Allow: 'POST' })

  const origin = env.CV_ALERT_ORIGIN || 'https://milosgrebec.com'
  const fetchSite = request.headers.get('sec-fetch-site')
  if (
    new URL(request.url).origin !== origin ||
    request.headers.get('origin') !== origin ||
    (fetchSite && fetchSite !== 'same-origin')
  ) return empty(403)

  if (request.headers.get('sec-gpc') === '1' || request.headers.get('dnt') === '1') return empty(204)
  if (env.VISIT_ALERT_ENABLED === 'false') return empty(204)

  const agent = request.headers.get('user-agent') ?? ''
  if (request.cf?.botManagement?.verifiedBot || /bot\b|crawler|spider|headless|lighthouse|preview|facebookexternalhit|slurp/i.test(agent)) return empty(204)
  if (!env.RESEND_API_KEY || !env.CV_ALERT_FROM || !env.CV_ALERT_TO) return empty(503)
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) return empty(415)

  const event = await readEvent(request)
  if (
    !event ||
    typeof event.id !== 'string' ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(event.id) ||
    !sources.has(event.source) ||
    !validHostname(event.referrerHost) ||
    Object.keys(event).some(key => !['id', 'source', 'referrerHost'].includes(key))
  ) return empty(400)

  const location = [request.cf?.city, request.cf?.country].filter(Boolean).join(', ') || 'Unavailable'
  const time = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium', timeStyle: 'medium', timeZone: 'Europe/Belgrade',
  }).format(new Date())
  const text = [
    'Someone opened your portfolio.',
    '',
    'Time (Belgrade): ' + time,
    'Approximate location: ' + location,
    'Visit source: ' + sources.get(event.source),
    'Referring website: ' + (event.referrerHost || 'Direct / unavailable'),
    'Device: ' + device(agent),
    'Browser: ' + browser(agent),
    '',
    'One alert per page opening; refreshing the page can trigger another alert.',
    'Location is approximate. Source information is reported by the browser and may be missing or inaccurate.',
  ].join('\n')

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'portfolio-visit/' + event.id,
      },
      body: JSON.stringify({ from: env.CV_ALERT_FROM, to: [env.CV_ALERT_TO], subject: 'Portfolio | New visit', text }),
      signal: AbortSignal.timeout(5000),
    })
    await response.body?.cancel()
    return empty(response.ok ? 204 : 502)
  } catch {
    return empty(502)
  }
}
