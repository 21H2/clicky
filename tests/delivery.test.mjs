import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { EventEmitter } from 'node:events'
import { serve } from '../api/_delivery.js'
import { delivery, record, BlobPreconditionFailedError } from '../api/_ledger.js'
import files from '../website/api/_files.js'

const request = (item, agent, extra = {}) => ({
  query: { item },
  method: 'GET',
  headers: { 'user-agent': agent, 'x-vercel-forwarded-for': '192.0.2.1', ...extra },
})

test('all public archive and registry rewrites serve the original bytes', () => {
  const config = JSON.parse(readFileSync('website/vercel.json'))
  const ignored = readFileSync('website/.vercelignore', 'utf8').split('\n')
  assert.equal(config.rewrites.length, 18)
  assert.ok(!ignored.includes('r/registry.json'))
  for (const route of config.rewrites) {
    const key = new URL(route.destination, 'https://clicky.umesh.lol').searchParams.get('item')
    assert.ok(ignored.includes(route.source.slice(1)))
    const expected = readFileSync('public' + route.source)
    assert.deepEqual(Buffer.from(files[key], 'base64'), expected)
  }
})

test('only successful production responses for archive and CLI clients count', async (t) => {
  const env = process.env.VERCEL_ENV
  t.after(() => {
    if (env === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = env
  })
  const saved = []
  async function send(req, complete = true) {
    const res = new EventEmitter()
    res.headers = {}
    res.setHeader = (k, v) => {
      res.headers[k] = v
    }
    res.end = (body) => {
      res.body = body
      res.writableFinished = complete
      res.emit(complete ? 'finish' : 'close')
    }
    serve(req, res, files, (event) => saved.push(event.source))
    await new Promise(setImmediate)
    return res
  }
  process.env.VERCEL_ENV = 'preview'
  await send(request('archive', 'Firefox'))
  process.env.VERCEL_ENV = 'production'
  const archive = request('archive', 'Firefox')
  assert.equal((await send({ ...archive, method: 'HEAD' })).body, undefined)
  assert.equal((await send({ ...archive, method: 'POST' })).statusCode, 405)
  assert.equal((await send(request('registry', 'shadcn'))).statusCode, 404)
  assert.equal((await send(request('../private', 'shadcn'))).statusCode, 404)
  await send(archive, false)
  await send(request('toggle', 'Mozilla'))
  await send(request('archive', 'ExaSearchBot/1.0'))
  await send(request('archive', 'Firefox', { 'sec-purpose': 'prefetch' }))
  await send(request('archive', 'Firefox', { range: 'bytes=100-' }))
  assert.deepEqual(saved, [])
  const response = await send(archive)
  assert.deepEqual(response.body, readFileSync('public/clicky.tgz'))
  assert.equal(response.headers['Content-Disposition'], 'attachment; filename="clicky.tgz"')
  const item = await send(request('toggle', 'shadcn'))
  assert.equal(item.headers['Access-Control-Allow-Origin'], '*')
  assert.deepEqual(item.body, readFileSync('public/r/toggle.json'))
  assert.deepEqual(saved, ['website', 'shadcn'])
})

test('concurrent retries count once, distinct files count separately, receipts expire', async (t) => {
  let now = Date.now()
  t.mock.method(Date, 'now', () => now)
  let data = { website: 0, shadcn: 0, recent: [] }
  let revision = 0
  const storage = {
    read: async () => ({ data: structuredClone(data), etag: String(revision) }),
    async put(path, contents, { ifMatch }) {
      if (ifMatch !== String(revision)) throw new BlobPreconditionFailedError()
      assert.ok(!contents.includes('192.0.2.1'))
      data = JSON.parse(contents)
      revision++
    },
  }
  const save = (key) => record(delivery(request(key, 'shadcn'), key), storage)
  await Promise.all([save('toggle'), save('toggle'), save('archive'), save('keycap')])
  assert.equal(data.website, 1)
  assert.equal(data.shadcn, 2)
  await save('toggle')
  assert.equal(data.shadcn, 2)
  now += 31000
  await save('toggle')
  assert.equal(data.shadcn, 3)
  assert.equal(data.recent.length, 1)
})
