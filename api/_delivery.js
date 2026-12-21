import { waitUntil } from '@vercel/functions'
import { delivery, record } from './_ledger.js'

export function serve(req, res, files, save = record) {
  const item = req.query.item
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Cache-Control', 'private, no-store')
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD')
    res.statusCode = 405
    return res.end()
  }
  if (typeof item !== 'string' || !Object.hasOwn(files, item)) {
    res.statusCode = 404
    return res.end()
  }
  const body = Buffer.from(files[item], 'base64')
  if (item === 'archive') {
    res.setHeader('Content-Type', 'application/gzip')
    res.setHeader('Content-Disposition', 'attachment; filename="clicky.tgz"')
  } else res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Content-Length', String(body.length))
  res.statusCode = 200
  const event = delivery(req, item)
  if (event && process.env.VERCEL_ENV === 'production') {
    // Count responses handed off by the server. Analytics must never block a download.
    waitUntil(
      new Promise((done) => {
        res.once('close', done)
        res.once('finish', done)
      })
        .then(async () => {
          if (res.writableFinished) await save(event)
        })
        .catch(() => console.warn('Clicky download could not be recorded')),
    )
  }
  res.end(req.method === 'HEAD' ? undefined : body)
}
