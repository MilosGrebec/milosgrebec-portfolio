import { useEffect } from 'react'
import { getSource } from './cvAnalytics'

let reported = false

export function getReferrerHost() {
  try {
    const referrer = new URL(document.referrer)
    if (
      (referrer.protocol === 'https:' || referrer.protocol === 'http:') &&
      !/^\d+\.\d+\.\d+\.\d+$/.test(referrer.hostname) &&
      !referrer.hostname.includes(':')
    ) return referrer.hostname
  } catch {
    // Direct visits and some browsers do not supply a referrer.
  }
  return ''
}

export function useVisitNotification() {
  useEffect(() => {
    if (!import.meta.env.PROD) return

    function report() {
      if (reported || document.hidden || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
      reported = true

      void fetch('/api/visit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'omit',
        keepalive: true,
        redirect: 'error',
        body: JSON.stringify({ id: crypto.randomUUID(), source: getSource(), referrerHost: getReferrerHost() }),
      }).catch(() => {})
    }

    report()
    document.addEventListener('visibilitychange', report)
    return () => document.removeEventListener('visibilitychange', report)
  }, [])
}
