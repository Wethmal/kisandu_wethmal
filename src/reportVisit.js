// Tells /api/visit about this visit once per browser session (production only).
export async function reportVisit() {
  if (import.meta.env.DEV || sessionStorage.getItem('visitReported')) return
  sessionStorage.setItem('visitReported', '1')

  let device = navigator.platform || 'Unknown'
  const uaData = navigator.userAgentData
  if (uaData?.getHighEntropyValues) {
    // Chrome/Edge/Samsung Internet: gives the real model, e.g. "SM-S918B" (Samsung)
    const v = await uaData.getHighEntropyValues(['model', 'platform', 'platformVersion']).catch(() => ({}))
    device = [v.model, v.platform, v.platformVersion].filter(Boolean).join(' ') || device
  } else {
    // Safari/Firefox: Apple hides the exact iPhone model, so this is the best available
    const ua = navigator.userAgent
    device = /iPhone/.test(ua) ? 'Apple iPhone' : /iPad/.test(ua) ? 'Apple iPad' : /Macintosh/.test(ua) ? 'Apple Mac' : ua
  }

  fetch('/api/visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ device, page: location.pathname, referrer: document.referrer }),
    keepalive: true,
  }).catch(() => {})
}
