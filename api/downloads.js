import { readTotals } from './_ledger.js'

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
    if (
      data.package !== name ||
      data.start !== start ||
      data.end !== end ||
      !Number.isSafeInteger(data.downloads) ||
      data.downloads < 0
    )
      throw new Error('Invalid npm report')
    count += data.downloads
    if (!Number.isSafeInteger(count)) throw new Error('Invalid total')
  }
  snapshot = { report: { count, through }, time: Date.now() }
}

async function npmDownloads() {
  if (!snapshot || Date.now() - snapshot.time >= hour) {
    pending ??= totals().finally(() => {
      pending = undefined
    })
    try {
      await pending
    } catch {
      if (!snapshot || Date.now() - snapshot.time > 48 * hour) {
        throw new Error('No recent npm report')
      }
    }
  }
  return snapshot.report
}

export default function downloads(req, res) {
  return report(req, res, readTotals)
}

export async function report(req, res, load) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  if (req.method !== 'GET') {
    res.statusCode = 405
    res.setHeader('Allow', 'GET')
    return res.end(JSON.stringify({ error: 'Method not allowed' }))
  }
  try {
    const [npm, direct] = await Promise.all([npmDownloads(), load()])
    const count = npm.count + direct.website + direct.shadcn
    if (!Number.isSafeInteger(count)) throw new Error('Invalid total')
    res.statusCode = 200
    res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=60, stale-while-revalidate=60')
    res.end(
      JSON.stringify({
        count,
        npm: npm.count,
        through: npm.through,
        website: direct.website,
        shadcn: direct.shadcn,
        since: direct.since,
      }),
    )
  } catch {
    res.statusCode = 503
    res.setHeader('Retry-After', '60')
    res.end(JSON.stringify({ error: 'Download statistics unavailable' }))
  }
}
