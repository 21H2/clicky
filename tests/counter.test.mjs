import { test } from 'node:test'
import assert from 'node:assert/strict'
import handler from '../api/counter.js'
const realFetch = global.fetch
const original = process.env.COUNTER_API_TOKEN
async function request(method = 'GET', headers = {}) {
  const result = {
    headers: {},
    setHeader(k, v) {
      this.headers[k] = v
    },
    end(v) {
      this.data = JSON.parse(v)
    },
  }
  await handler(
    {
      method,
      headers: {
        host: 'clicky.umesh.lol',
        origin: 'https://clicky.umesh.lol',
        'x-clicky': '1',
        ...headers,
      },
    },
    result,
  )
  return result
}
test('Counter route fails closed and never returns provider metadata or credentials', async (t) => {
  t.after(() => {
    global.fetch = realFetch
    if (original === undefined) delete process.env.COUNTER_API_TOKEN
    else process.env.COUNTER_API_TOKEN = original
  })
  delete process.env.COUNTER_API_TOKEN
  assert.equal((await request()).statusCode, 503)
  process.env.COUNTER_API_TOKEN = 'local-test'
  assert.equal((await request('PATCH')).statusCode, 405)
  assert.equal((await request('POST', { origin: 'https://invalid.example' })).statusCode, 403)
  assert.equal((await request('POST', { 'x-clicky': '' })).statusCode, 403)
  let remote = 55
  global.fetch = async (url, options) => {
    assert.equal(options.headers.Authorization, 'Bearer local-test')
    if (url.endsWith('/up')) remote++
    return Response.json({ data: { up_count: remote, private: 'omitted' } })
  }
  assert.deepEqual((await request()).data, { count: 55 })
  assert.deepEqual((await request('POST')).data, { count: 56 })
  const read = await request()
  assert.deepEqual(read.data, { count: 56 })
  assert.match(read.headers['Cache-Control'], /no-store/)
  global.fetch = async () => new Response('limited', { status: 429, headers: { 'Retry-After': '23' } })
  const res = await request('POST')
  assert.equal(res.statusCode, 429)
  assert.equal(res.headers['Retry-After'], '23')
  for (const failure of [
    () => Response.json({ data: { up_count: 'bad' } }),
    () => Response.json({ data: { up_count: -5 } }),
    () => new Response('bad', { status: 401 }),
    () => {
      throw new Error('private provider detail')
    },
  ]) {
    global.fetch = failure
    const r = await request()
    assert.equal(r.statusCode, 502)
    assert.doesNotMatch(JSON.stringify(r.data), /private|local-test/)
  }
})
