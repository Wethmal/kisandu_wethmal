// Vercel serverless function: sends a Telegram message for each new visit.
// Needs env vars TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID in Vercel.
// ponytail: no rate limit, anyone can POST here and spam the chat; add one if that happens.
export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).end()

  const h = req.headers
  const dec = (v) => (v ? decodeURIComponent(v) : '?')
  const ip = (h['x-forwarded-for'] || '').split(',')[0].trim() || h['x-real-ip'] || '?'
  const city = dec(h['x-vercel-ip-city'])
  const region = dec(h['x-vercel-ip-country-region'])
  const country = dec(h['x-vercel-ip-country'])
  const lat = h['x-vercel-ip-latitude']
  const lon = h['x-vercel-ip-longitude']
  const map = lat && lon ? `https://www.google.com/maps?q=${lat},${lon}` : 'n/a'

  const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {}
  const clip = (v) => String(v ?? '?').slice(0, 200)

  const text = [
    '🔔 New visit to kisanduwethmal.me',
    `📱 Device: ${clip(body.device)}`,
    `📍 Location: ${city}, ${region}, ${country} (approx.)`,
    `🗺️ Map: ${map}`,
    `🌐 IP: ${ip}`,
    `🔗 Page: ${clip(body.page)}`,
    `↩️ Referrer: ${clip(body.referrer || 'direct')}`,
  ].join('\n')

  const r = await fetch(`https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ chat_id: process.env.TELEGRAM_CHAT_ID, text, disable_web_page_preview: true }),
  })
  if (r.ok) return res.status(204).end()
  const err = await r.json().catch(() => ({}))
  console.error('Telegram error', r.status, err.description)
  res.status(502).send(`Telegram: ${err.description || r.status}`)
}
