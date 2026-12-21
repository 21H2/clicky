import { createHash, randomUUID } from 'node:crypto'
import { get, put, BlobPreconditionFailedError } from '@vercel/blob'

export { BlobPreconditionFailedError }
const path = 'download-totals.json'
const windowMs = 30000
const options = { access: 'private', useCache: false }
const valid = (n) => Number.isSafeInteger(n) && n >= 0

async function read(abortSignal) {
  const file = await get(path, { ...options, abortSignal })
  if (!file || file.statusCode !== 200 || !file.blob.etag) throw new Error('Missing totals')
  const data = await new Response(file.stream).json()
  if (
    !valid(data.website) ||
    !valid(data.shadcn) ||
    !Array.isArray(data.recent) ||
    !Number.isFinite(Date.parse(data.since))
  )
    throw new Error('Invalid totals')
  return { data, etag: file.blob.etag }
}

export async function readTotals() {
  if (process.env.VERCEL_ENV !== 'production') return { website: 0, shadcn: 0, since: null }
  const {
    data: { website, shadcn, since },
  } = await read(AbortSignal.timeout(3500))
  return { website, shadcn, since }
}

export function delivery(req, item) {
  const h = req.headers
  if (req.method !== 'GET' || h.range || /prefetch|prerender/i.test(h['sec-purpose'] || h.purpose || ''))
    return null
  const agent = h['user-agent'] || ''
  if (
    !agent ||
    /bot|spider|crawler|slurp|preview|headless|lighthouse|monitor|facebookexternalhit/i.test(agent)
  )
    return null
  const source = item === 'archive' ? 'website' : 'shadcn'
  if (
    source === 'shadcn' &&
    !/^shadcn(?:\b|\/)/i.test(agent) &&
    !h.accept?.includes('application/vnd.shadcn.')
  )
    return null
  const network = h['x-vercel-forwarded-for'] || req.socket?.remoteAddress
  if (!network) return null
  return { source, client: JSON.stringify([network, agent, item]) }
}

// Serialize competing writes across function instances using the private blob's ETag.
// Each receipt gets its own salt. Only the last 30 seconds are used for deduplication.
export async function record(event, storage = { read, put }) {
  const abortSignal = AbortSignal.timeout(6000)
  const digest = (salt) =>
    createHash('sha256')
      .update(salt + event.client)
      .digest('hex')
  for (let attempt = 0; attempt < 6; attempt++) {
    const { data, etag } = await storage.read(abortSignal)
    const now = Date.now()
    data.recent = data.recent.filter((entry) => entry.time > now - windowMs)
    if (data.recent.some((entry) => entry.id === digest(entry.salt))) return
    const salt = randomUUID()
    data.recent.push({ time: now, salt, id: digest(salt) })
    data[event.source]++
    try {
      await storage.put(path, JSON.stringify(data), {
        access: 'private',
        contentType: 'application/json',
        ifMatch: etag,
        abortSignal,
      })
      return
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError)) throw error
      await new Promise((done) => setTimeout(done, 25 + Math.random() * 50 * (attempt + 1)))
    }
  }
  throw new Error('Concurrent download updates')
}
