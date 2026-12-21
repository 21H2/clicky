import { test } from 'node:test'
import assert from 'node:assert/strict'
import { report as handler } from '../api/downloads.js'

async function request(
  method = 'GET',
  load = async () => ({
    website: 9,
    shadcn: 7,
    since: '2026-12-20T20:56:37Z',
  }),
) {
  const response = {
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value
    },
    end(body) {
      this.data = JSON.parse(body)
    },
  }
  await handler({ method }, response, load)
  return response
}

test('npm download totals are read-only, cached and never include partial or invalid reports', async (t) => {
  let now = Date.parse('2027-01-03T08:00:00Z')
  t.mock.method(Date, 'now', () => now)
  const calls = []
  let use = 'valid'
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.headers, undefined)
    const prefix = 'https://api.npmjs.org/downloads/point/'
    assert.ok(url.startsWith(prefix) && url.endsWith('/@mushe%2Fclicky'))
    const interval = url.slice(prefix.length).split('/')[0]
    calls.push(interval)
    const [start, end] = interval.split(':')
    if (start === '2026-12-20')
      return Response.json({ package: '@mushe/clicky', start, end, downloads: 1098 })
    if (use === 'limited') return new Response('', { status: 429 })
    if (use === 'error') throw new Error('upstream detail')
    return Response.json({
      package: use === 'other' ? '@other/item' : '@mushe/clicky',
      start,
      end: use === 'partial' ? start : end,
      downloads: use === 'valid' ? 71 : use === 'negative' ? -1 : 0,
    })
  })
  assert.equal((await request('POST')).statusCode, 405)
  assert.equal(calls.length, 0)
  for (use of ['limited', 'other', 'negative', 'partial', 'error']) {
    const unavailable = await request()
    assert.equal(unavailable.statusCode, 503)
    assert.deepEqual(unavailable.data, { error: 'Download statistics unavailable' })
    assert.equal(unavailable.headers['Cache-Control'], 'no-store')
  }
  use = 'valid'
  calls.length = 0
  const [a, b] = await Promise.all([request(), request()])
  assert.equal(a.statusCode, 200)
  assert.match(a.headers['Cache-Control'], /s-maxage=60/)
  assert.deepEqual(a.data, {
    count: 1185,
    npm: 1169,
    website: 9,
    shadcn: 7,
    through: '2027-01-02',
    since: '2026-12-20T20:56:37Z',
  })
  assert.deepEqual(b.data, a.data)
  const failure = await request('GET', async () => {
    throw new Error('private')
  })
  assert.equal(failure.statusCode, 503)
  assert.deepEqual(failure.data, { error: 'Download statistics unavailable' })
  assert.deepEqual((await request()).data, a.data)
  assert.deepEqual(calls, ['2026-12-20:2026-12-31', '2027-01-01:2027-01-02'])
  use = 'limited'
  now += 3600001
  assert.deepEqual((await request()).data, a.data)
  now += 48 * 3600000
  assert.equal((await request()).statusCode, 503)
})
