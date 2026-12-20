import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { renderSound } from '../dist/audio.js'
for (const voice of [
  'home',
  'horn',
  'pcb',
  'floppy',
  'doorbell',
  'call',
  'hangup',
  'crt',
  'lever',
  'three',
  'slide',
  'dpad',
  'pull',
  'hazard',
  'turbo',
  'plunger',
  'micro',
  'latch',
  'boot',
  'stick',
  'wheel',
  'tape',
  'phone',
  'radio',
  'fan',
  'volume',
  'key',
  'arcade',
  'toggle',
  'rocker',
  'dial',
  'fader',
  'power',
  'emergency',
  'pad',
  'transport',
  'bell',
  'shutter',
  'gamepad',
  'gel',
  'sensor',
  'ignition',
  'eject',
  'pop',
  'silent',
  'flight',
  'flaps',
  'throttle',
  'lift',
  'spring',
]) {
  for (const rate of [24000, 44100, 48000]) {
    const a = renderSound(voice, rate),
      b = renderSound(voice, rate)
    assert.ok(
      a.every((v) => Number.isFinite(v) && Math.abs(v) < 1),
      voice,
    )
    assert.ok(
      a.some((v) => Math.abs(v) > 0.02),
      voice,
    )
    assert.ok(
      a.some((v, i) => Math.abs(v - b[i]) > 0.01),
      voice,
    )
  }
}
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const errors = []
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text())
  })
  page.setDefaultTimeout(15000)
  await page.addInitScript(() => {
    window.notes = 0
    const original = AudioBufferSourceNode.prototype.start
    AudioBufferSourceNode.prototype.start = function (...args) {
      window.notes++
      return original.apply(this, args)
    }
  })
  const url = new URL('../offline/index.html', import.meta.url).href
  await page.goto(url)
  const hero = page.locator('.hero')
  await hero.locator('.ck-key').first().click()
  assert.equal(await page.evaluate(() => window.notes), 2)
  await page.locator('header .sound').click()
  await hero.locator('.ck-arcade').first().click()
  assert.equal(await page.evaluate(() => window.notes), 2)
  for (const type of ['toggle', 'rocker']) {
    const control = hero.locator('.ck-' + type)
    await control.click()
    assert.equal(await control.getAttribute('aria-checked'), 'false')
    await control.press('Space')
    assert.equal(await control.getAttribute('aria-checked'), 'true')
  }
  for (const type of ['dial', 'fader']) {
    const control = hero.locator('.ck-' + type)
    const box = await control.boundingBox()
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.89, box.y + box.height / 2, { steps: 8 })
    await page.mouse.up()
    assert.ok(+(await control.getAttribute('aria-valuenow')) > 85)
    await control.press('Home')
    await control.press('ArrowRight')
    assert.equal(await control.getAttribute('aria-valuenow'), '1')
  }
  await hero.getByText('Explore controls').click()
  await page.locator('.tiles').waitFor()
  assert.equal(await page.locator('.tile').count(), 60)
  await page.getByRole('button', { name: /Buttons/ }).click()
  assert.equal(await page.locator('.tile').count(), 25)
  await page.locator('header .sound').click()
  for (const name of [
    'horn',
    'pcb',
    'floppy',
    'doorbell',
    'call',
    'hangup',
    'crt',
    'plunger',
    'micro',
    'power',
    'emergency',
    'pad',
    'transport',
    'bell',
    'shutter',
    'gamepad',
    'gel',
    'home',
    'sensor',
    'ignition',
    'eject',
    'pop',
  ]) {
    const button = page.locator('.tile .ck-' + name)
    const count = await page.evaluate(() => window.notes)
    await button.click()
    assert.ok((await page.evaluate(() => window.notes)) > count, name)
    await button.press('Space')
    assert.ok((await page.evaluate(() => window.notes)) > count + 1, name)
  }
  await page.getByRole('button', { name: 'Customize shutter' }).click({ position: { x: 12, y: 12 } })
  assert.match(await page.locator('.codebox pre').innerText(), /variant="shutter"/)
  await page.getByRole('button', { name: /Switches/ }).click()
  assert.equal(await page.locator('.tile').count(), 14)
  await page.getByRole('searchbox').fill('mint')
  assert.equal(await page.locator('.tile').count(), 1)
  await page.getByRole('button', { name: 'Customize mint' }).click({ position: { x: 12, y: 12 } })
  assert.equal(await page.locator('#preset').inputValue(), 'mint')
  await page.locator('.tweak input[type=range]').press('End')
  assert.match(await page.locator('.codebox pre').innerText(), /size=\{112\}/)
  await page.locator('.codebox button').click()
  await page.getByText('Copied!', { exact: true }).waitFor()
  await page.getByRole('button', { name: 'pnpm' }).click()
  assert.equal(await page.locator('.line code').innerText(), 'pnpm add @mushe/clicky')
  const [file] = await Promise.all([page.waitForEvent('download'), page.locator('.tools a').click()])
  assert.equal(file.suggestedFilename(), 'clicky.tgz')
  assert.deepEqual(
    await readFile(await file.path()),
    await readFile(
      'public/mushe-clicky-' + JSON.parse(await readFile('package.json', 'utf8')).version + '.tgz',
    ),
  )
  for (const w of [320, 390, 640, 820, 1024, 1280, 1440]) {
    await page.setViewportSize({ width: w, height: 850 })
    for (const hash of ['home', 'controls', 'docs']) {
      await page.goto(url + '#' + hash)
      await page.locator(hash === 'home' ? '.hero' : '.tiles').waitFor()
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), w)
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto(url + '#home')
  await page.locator('.brand').waitFor()
  await page.getByRole('button', { name: 'Menu' }).click()
  await page.locator('.nav-links').getByText('Docs').click()
  await page.locator('#docs').waitFor()
  await page.goto(url + '#sound-check')
  await page.locator('#sound-check .ck-bell').waitFor()
  assert.equal(await page.locator('#sound-check .ck').count(), 22)
  assert.deepEqual(errors, [])
  console.log('Interaction, audio, gallery, download and layout checks passed.')
} finally {
  await browser.close()
}
