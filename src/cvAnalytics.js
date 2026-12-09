import { useEffect, useRef } from 'react'

const sections = ['intro', 'work', 'about', 'contact']
const sources = {
  linkedin: ['linkedin.com', 'lnkd.in'],
  upwork: ['upwork.com'],
  github: ['github.com'],
  google: ['google.com', 'google.rs'],
  wellfound: ['wellfound.com'],
  email: [],
}

export function getSource() {
  const campaign = new URLSearchParams(window.location.search).get('utm_source')?.toLowerCase()
  if (Object.hasOwn(sources, campaign)) return campaign
  if (!document.referrer) return 'direct-or-unknown'

  let hostname
  try {
    hostname = new URL(document.referrer).hostname
  } catch {
    return 'direct-or-unknown'
  }
  if (hostname === window.location.hostname) return 'internal'

  const match = Object.entries(sources).find(([, domains]) =>
    domains.some(domain => hostname === domain || hostname.endsWith('.' + domain)),
  )
  return match?.[0] ?? 'other-website'
}

export function useCvAnalytics() {
  const visit = useRef(null)

  useEffect(() => {
    if (!import.meta.env.PROD || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return

    const state = {
      source: getSource(),
      sections: new Set(),
      visibleSince: document.hidden ? null : performance.now(),
      visibleMs: 0,
      lastClick: -Infinity,
    }
    visit.current = state

    function updateVisibility() {
      const now = performance.now()
      if (state.visibleSince !== null) state.visibleMs += now - state.visibleSince
      state.visibleSince = document.hidden ? null : now
    }

    const observer = new IntersectionObserver(entries => {
      if (document.hidden) return
      for (const entry of entries) {
        if (entry.isIntersecting) state.sections.add(entry.target.id)
      }
    })

    for (const section of sections) observer.observe(document.getElementById(section))
    document.addEventListener('visibilitychange', updateVisibility)

    return () => {
      document.removeEventListener('visibilitychange', updateVisibility)
      observer.disconnect()
      visit.current = null
    }
  }, [])

  return (event, placement) => {
    const state = visit.current
    if (!state || event.defaultPrevented || !event.isTrusted) return

    const now = performance.now()
    if (now - state.lastClick < 3000) return
    state.lastClick = now

    const currentVisibleMs = state.visibleSince === null ? 0 : now - state.visibleSince
    const visibleSeconds = Math.min(86400, Math.floor((state.visibleMs + currentVisibleMs) / 1000))

    // The static PDF link handles the download independently of this request.
    void fetch('/api/cv-download', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      keepalive: true,
      credentials: 'omit',
      redirect: 'error',
      body: JSON.stringify({
        id: crypto.randomUUID(),
        placement,
        source: state.source,
        sections: [...state.sections],
        visibleSeconds,
      }),
    }).catch(() => {})
  }
}
