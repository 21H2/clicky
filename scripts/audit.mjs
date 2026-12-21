import { execFileSync } from 'node:child_process'
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import assert from 'node:assert/strict'
const hits = new Set()
const rules = [
  /(?:gh[pousr]_|npm_)[\da-zA-Z]{30,}/,
  /-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----/,
  /eyJ[\w-]{10,}\.[\w-]{8,}\.[\w-]{10,}/,
  /(?:authorization\s*[:=]\s*['"`]?bearer\s+|(?:counter[_-]?(?:api[_-]?)?token|access[_-]?token|_authToken|api[_-]?key)\s*[:=]\s*['"`]?)[a-z0-9_+/.=-]{15,}/i,
  /(?:^|[?&])(?:token|api_key)=[a-z0-9_+/.=-]{15,}/im,
]
let checked = 0
function scan(path, body) {
  checked++
  if (rules.some((re) => re.test(body))) hits.add(path)
}
function scanDir(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.git', '.build', '.vercel', '.next'].includes(e.name) || e.isSymbolicLink())
      continue
    const path = join(dir, e.name)
    if (e.name.startsWith('.env') && e.name !== '.env.example') {
      if (dir !== '.') hits.add(path)
      continue
    }
    if (e.isDirectory()) scanDir(path)
    else if (e.name.endsWith('.tgz'))
      scan(path, execFileSync('tar', ['-xOf', path], { encoding: 'utf8' }))
    else if (!/\.(png|woff2|jpg)$/.test(path)) scan(path, readFileSync(path, 'utf8'))
  }
}
scanDir('.')
const pack = 'public/clicky.tgz'
const names = execFileSync('tar', ['-tzf', pack], { encoding: 'utf8' }).trim().split('\n').sort()
const pkg = JSON.parse(readFileSync('package.json'))
assert.deepEqual(
  names,
  [...pkg.files, 'LICENSE', 'README.md', 'package.json'].map((p) => 'package/' + p).sort(),
)
assert.deepEqual(readFileSync(pack), readFileSync('website/clicky.tgz'))
for (const file of ['downloads.js', '_ledger.js', '_delivery.js'])
  assert.deepEqual(readFileSync('api/' + file), readFileSync('website/api/' + file))
for (const dir of ['website', 'offline', 'dist']) {
  for (const p of readdirSync(dir, { recursive: true }).filter(
    (p) => /\.(html|css|tsx?|json|js)$/.test(p) && !p.startsWith('.vercel/'),
  )) {
    const file = join(dir, p)
    if (
      /COUNTER_API_TOKEN|counterapi\.dev|VERCEL_OIDC_TOKEN|\bclicki\.tgz\b|["']clicki(?:\/styles.css)?["']/.test(
        readFileSync(file, 'utf8'),
      )
    )
      hits.add(file)
  }
}
if (existsSync('.git')) {
  const log = execFileSync('git', ['rev-list', '--objects', '--all'], {
    encoding: 'utf8',
    maxBuffer: 64e6,
  })
  const objects = log.split('\n').filter((x) => x.includes(' '))
  for (const entry of objects) {
    const id = entry.split(' ')[0]
    if (execFileSync('git', ['cat-file', '-t', id], { encoding: 'utf8' }).trim() !== 'blob') continue
    const name = entry.slice(id.length + 1)
    if (/(^|\/)\.env(?!\.example)/.test(name)) hits.add('history ' + name)
    const data = execFileSync('git', ['cat-file', 'blob', id], { maxBuffer: 64e6 })
    scan('history ' + id + ' ' + name, data.toString())
  }
  scan('commit messages', execFileSync('git', ['log', '--all', '--format=%B'], { encoding: 'utf8' }))
  console.log(
    objects.length
      ? 'Inspected reachable Git objects and commit messages'
      : 'No commits available for inspection',
  )
} else console.warn('No .git history is available for inspection')
console.log(checked, 'local files / Git objects checked,', names.length, 'npm archive entries')
if (hits.size) {
  console.error('Manual review needed for', Array.from(hits))
  process.exitCode = 1
}
