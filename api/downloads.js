// npm's point endpoint accepts at most 18 months per query, inclusive.
const firstDay = '2026-12-20'
const name = '@mushe/clicky'
const hour = 3600000
let snapshot
let pending

async function totals() {
  const through = new Date(Date.now() - 24 * hour).toISOString().slice(0, 10)
  if (through < firstDay) throw new Error('No complete day yet')
  const signal = AbortSignal.timeout(6000)
  let count = 0
  for (let year = 2026; year <= Number(through.slice(0, 4)); year++) {
    const start = year === 2026 ? firstDay : year + '-01-01'
    const end = year + '-12-31' < through ? year + '-12-31' : through
    const response = await fetch(
      'https://api.npmjs.org/downloads/point/' + start + ':' + end + '/@mushe%2Fclicky',
      { signal, redirect: 'error' },
    )
    if (!response.ok) throw new Error('npm unavailable')
    const data = await response.json()
    if (data.package !== name || data.start !== start || data.end !== end ||
        !Number.isSafeInteger(data.downloads) || data.downloads < 0)
      throw new Error('Invalid npm report')
    count += data.downloads
    if (!Number.isSafeInteger(count)) throw new Error('Invalid total')
  }
  snapshot = { report: { count, through }, time: Date.now() }
}

export default async function downloads(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') {
    res.statusCode = 405
    res.setHeader('Allow', 'GET')
    return res.end(JSON.stringify({ error: 'Method not allowed' }))
  }
  if (!snapshot || Date.now() - snapshot.time >= hour) {
    pending ??= totals().finally(() => { pending = undefined })
    try {
      await pending
    } catch {
      if (!snapshot || Date.now() - snapshot.time > 48 * hour) {
        res.statusCode = 503
        res.setHeader('Retry-After', '300')
        return res.end(JSON.stringify({ error: 'Download statistics unavailable' }))
      }
    }
  }
  res.statusCode = 200
  res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400')
  res.end(JSON.stringify(snapshot.report))
}
