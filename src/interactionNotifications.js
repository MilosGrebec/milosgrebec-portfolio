import { getSource } from './cvAnalytics'
import { getReferrerHost } from './visitNotifications'

let videoReported = false
const recent = new Map()

export function notifyInteraction(event, action, projectId, destination) {
  if (!import.meta.env.PROD || !event.isTrusted || event.defaultPrevented || document.hidden) return
  if (navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
  if (event.type === 'auxclick' && event.button !== 1) return
  if (action === 'video-play' && videoReported) return

  const key = [action, projectId, destination].join('/')
  const now = performance.now()
  if (now - (recent.get(key) ?? -Infinity) < 3000) return
  recent.set(key, now)
  if (action === 'video-play') videoReported = true

  // Analytics never blocks the video, selection or link navigation.
  try {
    void fetch('/api/visit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'omit',
      keepalive: true,
      redirect: 'error',
      body: JSON.stringify({
        id: crypto.randomUUID(), source: getSource(), referrerHost: getReferrerHost(),
        action, ...(projectId && { projectId }), ...(destination && { destination }),
      }),
    }).catch(() => {})
  } catch {
    // Unsupported APIs or blocked analytics must not affect the portfolio.
  }
}
