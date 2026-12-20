import assert from 'node:assert/strict'
import { chromium } from 'playwright'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 870 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(3800)
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  await page.goto(new URL('../offline/index.html#controls', import.meta.url).href)
  const tile = (name) => page.locator('.tile[data-component=' + name + ']')
  const key = tile('Keycap')
  const cap = key.locator('[data-profile=sculpted]')
  await cap.hover()
  const crown = cap.locator('.ck-top')
  const base = cap.locator('.ck-skirt')
  const before = await crown.boundingBox()
  const mount = await base.boundingBox()
  await page.mouse.down()
  assert.ok((await crown.boundingBox()).width > before.width)
  assert.deepEqual(await base.boundingBox(), mount)
  await page.mouse.up()
  await key.locator('select').selectOption('escape')
  assert.equal(await key.locator('.ck-key').innerText(), 'esc')
  await key.locator('select').selectOption('sculpted')
  assert.match(await page.locator('#customize pre').innerText(), /variant="sculpted"/)
  await cap.press('Space')
  const removed = [
    'TallyCounter',
    'RotaryPhone',
    'LeverSwitch',
    'SlideSwitch',
    'ThreeWayRocker',
    'DPad',
    'TurboSwitch',
    'GuardedSwitch',
    'CameraShutter',
    'FlightSwitch',
    'PullSwitch',
    'PhonePad',
    'SafeDial',
    'MicroSwitch',
  ]
  const api = await import('../dist/index.js')
  const { readFileSync, existsSync } = await import('node:fs')
  const registry = JSON.parse(readFileSync('website/r/registry.json', 'utf8'))
  for (const name of removed) {
    assert.ok(!(name in api))
    assert.ok(!registry.items.some((item) => item.title === name))
    const slug = name
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .replace('DPad', 'd-pad')
      .toLowerCase()
    assert.ok(!existsSync('website/r/' + slug + '.json'))
    assert.ok(!existsSync('website/components/' + slug))
  }
  assert.deepEqual(errors, [])
  console.log('Sculpted key motion and removal checks passed.')
} finally {
  await browser.close()
}
