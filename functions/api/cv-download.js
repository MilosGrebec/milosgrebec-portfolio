const sectionLabels = new Map([
  ['intro', 'Intro'],
  ['work', 'Work'],
  ['about', 'About'],
  ['contact', 'Contact'],
])
const sourceLabels = new Map([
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
const placementLabels = new Map([
  ['header', 'Header'],
  ['about', 'About'],
])

async function readEvent(request) {
  const reader = request.body?.getReader()
  if (!reader) return null

  const decoder = new TextDecoder()
  let size = 0
  let text = ''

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

function getDevice(headers) {
  const agent = headers.get('user-agent') ?? ''
  if (!agent) return 'Unknown'
  if (/iPad|Tablet|Android(?!.*Mobile)/i.test(agent)) return 'Tablet'
  if (/Mobile|iPhone|iPod/i.test(agent)) return 'Phone'
  return 'Desktop or other'
}

function getBrowser(headers) {
  const agent = headers.get('user-agent') ?? ''
  const browsers = [
    [/Edg(e|A|iOS)?\//i, 'Edge'],
    [/OPR\/|Opera/i, 'Opera'],
    [/Firefox\/|FxiOS\//i, 'Firefox'],
    [/Chrome\/|CriOS\//i, 'Chrome'],
    [/Safari\//i, 'Safari'],
  ]
  return browsers.find(([pattern]) => pattern.test(agent))?.[1] ?? 'Unknown'
}

function empty(status, headers = {}) {
  return new Response(null, { status, headers: { 'Cache-Control': 'no-store', ...headers } })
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
  if (!env.RESEND_API_KEY || !env.CV_ALERT_FROM || !env.CV_ALERT_TO) return empty(503)
  if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('content-type') ?? '')) return empty(415)

  const event = await readEvent(request)
  if (
    !event ||
    typeof event.id !== 'string' ||
    !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(event.id) ||
    !placementLabels.has(event.placement) ||
    !sourceLabels.has(event.source) ||
    !Array.isArray(event.sections) ||
    event.sections.length > sectionLabels.size ||
    !event.sections.every(section => sectionLabels.has(section)) ||
    !Number.isInteger(event.visibleSeconds) ||
    event.visibleSeconds < 0 ||
    event.visibleSeconds > 86400
  ) return empty(400)

  const location = [request.cf?.city, request.cf?.country].filter(Boolean).join(', ') || 'Unavailable'
  const viewed = [...new Set(event.sections)].map(section => sectionLabels.get(section)).join(', ')
  const minutes = Math.floor(event.visibleSeconds / 60)
  const seconds = event.visibleSeconds % 60
  const time = new Intl.DateTimeFormat('en-GB', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'Europe/Belgrade',
  }).format(new Date())

  const text = [
    'Someone clicked a CV download link on your portfolio.',
    '',
    'Time (Belgrade): ' + time,
    'Approximate location: ' + location,
    'Visit source: ' + sourceLabels.get(event.source),
    'Visible time before click: ' + minutes + ' min ' + seconds + ' sec',
    'Sections in view: ' + (viewed || 'Unavailable'),
    'Device: ' + getDevice(request.headers),
    'Browser: ' + getBrowser(request.headers),
    'Link: ' + placementLabels.get(event.placement),
  ].join('\n')

  try {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer ' + env.RESEND_API_KEY,
        'Content-Type': 'application/json',
        'Idempotency-Key': 'cv-download/' + event.id,
      },
      body: JSON.stringify({
        from: env.CV_ALERT_FROM,
        to: [env.CV_ALERT_TO],
        subject: 'Portfolio | CV download clicked',
        text,
      }),
      signal: AbortSignal.timeout(5000),
    })
    await response.body?.cancel()
    return empty(response.ok ? 204 : 502)
  } catch {
    return empty(502)
  }
}
