import { preview } from 'vite'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { cpSync, readFileSync, mkdtempSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import assert from 'node:assert/strict'
const run = promisify(execFile)
const server = await preview({
  build: { outDir: 'website' },
  preview: { host: '127.0.0.1', port: 5296 },
})
const dir = mkdtempSync('.build/registry-')
const cli = resolve('.build/cli/node_modules/.bin/shadcn')
const tsc = resolve('node_modules/.bin/tsc')
try {
  cpSync('tests/fixture', dir, { recursive: true })
  const base = server.resolvedUrls.local[0] + 'r/'
  const index = await (await fetch(base + 'registry.json')).json()
  assert.equal(index.items.length, 17)
  const urls = index.items.map((item) => base + item.name + '.json')
  assert.ok(index.items.every((item) => item.files.every((f) => !('content' in f))))
  const { stdout, stderr } = await run(cli, ['add', ...urls, '--overwrite', '--yes'], {
    cwd: dir,
    timeout: 120000,
  })
  console.log(stdout, stderr)
  for (const item of index.items) {
    const tsx = readFileSync(dir + '/components/clicky-' + item.name + '.tsx', 'utf8')
    assert.ok(
      tsx.includes((item.title === 'WebButton' ? 'export const ' : 'export function ') + item.title),
    )
    assert.ok(!tsx.includes('@mushe/clicky'))
    assert.ok(tsx.includes('Samiran De') && tsx.includes('Umesh Sharma'), 'license')
  }
  await run(tsc, ['--noEmit'], { cwd: dir })
  console.log('17 installed shadcn components passed TypeScript')
} finally {
  await server.close()
  rmSync(dir, { recursive: true, force: true })
}
