// The browser can only read or increment this one counter. Never proxy arbitrary input.
const base = 'https://api.counterapi.dev/v2/umesh-sharmas-team-6590/clickybutton'
const slots = new Map()
function send(res, status, data, retry) {
  res.statusCode = status
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  if (retry) res.setHeader('Retry-After', String(retry))
  res.end(JSON.stringify(data))
}

export default async function counter(req, res) {
  res.setHeader('Cache-Control', 'private, no-store')
  const write = req.method === 'POST'
  if (!write && req.method !== 'GET') {
    res.setHeader('Allow', 'GET, POST')
    return send(res, 405, { error: 'Method not allowed' })
  }
  const { origin, host } = req.headers
  if (
    write &&
    (req.headers['x-clicky'] !== '1' ||
      (origin && origin !== 'https://' + host && origin !== 'http://' + host) ||
      (req.headers['sec-fetch-site'] && req.headers['sec-fetch-site'] !== 'same-origin'))
  ) {
    return send(res, 403, { error: 'Same-origin request required' })
  }
  const token = process.env.COUNTER_API_TOKEN
  if (!token) return send(res, 503, { error: 'Counter unavailable' }, 60)
  // Per-instance burst guard. CounterAPI remains the durable source of truth.
  const key =
    req.method + ':' + (req.headers['x-vercel-forwarded-for'] || req.socket?.remoteAddress || 'local')
  const now = Date.now()
  if (slots.size >= 4096) for (const [id, s] of slots) if (s.until <= now) slots.delete(id)
  const last = slots.get(key)
  const bucket = last && last.until > now ? last : { n: 0, until: now + 10000 }
  if (slots.size < 4096 || last) slots.set(key, bucket)
  if (++bucket.n > (write ? 50 : 12))
    return send(res, 429, { error: 'Slow down' }, Math.ceil((bucket.until - now) / 1000))
  try {
    const response = await fetch(base + (write ? '/up' : ''), {
      headers: { Authorization: 'Bearer ' + token, 'Cache-Control': 'no-cache' },
      cache: 'no-store',
      redirect: 'error',
      signal: AbortSignal.timeout(5500),
    })
    if (response.status === 429) {
      const delay = response.headers.get('retry-after')
      const seconds = Number(delay) || Math.ceil((Date.parse(delay) - Date.now()) / 1000) || 30
      return send(res, 429, { error: 'Slow down' }, Math.min(3600, Math.max(1, seconds)))
    }
    if (!response.ok) return send(res, 502, { error: 'Counter unavailable' })
    const payload = await response.json()
    const count = payload?.data?.up_count
    if (!Number.isSafeInteger(count) || count < 0)
      return send(res, 502, { error: 'Invalid counter response' })
    return send(res, 200, { count })
  } catch {
    return send(res, 502, { error: 'Counter unavailable' })
  }
}
