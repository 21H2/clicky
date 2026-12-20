import { chromium } from 'playwright'
import { spawn } from 'node:child_process'
import { preview } from 'vite'
import assert from 'node:assert/strict'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await preview({
  configFile: false,
  root: 'examples/vite',
  preview: { host: '127.0.0.1', port: 5297 },
})
const next = spawn('./node_modules/.bin/next', ['start', '--hostname', '127.0.0.1', '-p', '5298'], {
  cwd: 'examples/next',
  stdio: 'inherit',
  env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
})
try {
  const page = await browser.newPage()
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(new URL('../examples/react/build.html', import.meta.url).href)
  assert.equal(await page.locator('.ck').count(), 17)
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  await page.getByRole('slider', { name: 'Gain dial' }).press('ArrowUp')
  assert.equal(
    await page.getByRole('slider', { name: 'Gain fader' }).getAttribute('aria-valuenow'),
    '41',
  )
  await page.getByRole('switch').click()
  assert.equal(await page.getByRole('switch').getAttribute('aria-checked'), 'true')
  const reset = page.getByRole('button', { name: 'Reset gain' })
  assert.equal(await reset.getAttribute('type'), 'submit')
  await reset.press('Enter')
  assert.equal(await page.locator('h1').innerText(), 'Gain 40%')
  assert.equal(await reset.isDisabled(), true)
  const url = 'http://127.0.0.1:5298'
  for (let i = 0; i < 60; i++) {
    if (next.exitCode !== null) throw Error('Next server unexpectedly exited')
    if (
      await fetch(url)
        .then((r) => r.ok)
        .catch(() => false)
    )
      break
    await new Promise((done) => setTimeout(done, 200))
  }
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Add one' }).click()
  await page.getByRole('button', { name: 'Add five' }).press('Space')
  assert.equal(await page.locator('h1').innerText(), 'Score 6')
  await page.getByRole('button', { name: 'Reset' }).click()
  assert.equal(await page.locator('h1').innerText(), 'Score 0')
  assert.deepEqual(errors, [])
  console.log('React static rendering, Vite mixer and Next.js client interactions passed')
} finally {
  next.kill()
  await server.close()
  await browser.close()
}
