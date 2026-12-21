import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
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
    window.stops = 0
    const stop = AudioBufferSourceNode.prototype.stop
    AudioBufferSourceNode.prototype.stop = function (...args) {
      window.stops++
      return stop.apply(this, args)
    }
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
  assert.equal(await page.locator('.tile').count(), 26)
  const tape = page.locator('.tile .ck-tape')
  const transport = () =>
    tape.evaluate((el) => {
      const [rewind, play, stop, pause] = el.querySelectorAll('button')
      const notes = window.notes,
        stops = window.stops
      for (const button of [rewind, play, play, pause, stop]) button.click()
      return [window.notes - notes, window.stops - stops]
    })
  assert.deepEqual(await transport(), [0, 0], 'muted cassette')
  await page.locator('header .sound').click()
  assert.deepEqual(await transport(), [4, 3], 'changing tape mode cancels the previous sound')
  await page.getByRole('button', { name: /Buttons/ }).click()
  assert.equal(await page.locator('.tile').count(), 12)
  const samples = page.locator('.tile[data-component=WebButton]')
  assert.equal(await samples.count(), 10)
  assert.equal(await samples.locator('select').count(), 0)
  const editor = page.locator('#customize')
  const label = editor.getByRole('textbox', { name: 'Label' })
  const customText = 'Save "A" & <B> {now}'
  await label.fill(customText)
  const prism = samples.locator('[data-material=prism]')
  assert.equal(await prism.innerText(), '+ Add to cart')
  assert.equal(
    await prism.evaluate(async (el) => {
      await document.fonts.ready
      return (
        getComputedStyle(el).fontFamily.includes('Clicky Pixel') &&
        document.fonts.check('16px "Clicky Pixel"')
      )
    }),
    true,
  )
  for (const material of [
    'prism',
    'trace',
    'liquid-glass',
    'graphite',
    'magnetic',
    'chrome',
    'aqua',
    'jelly',
    'console',
    'candy',
  ]) {
    const button = samples.locator('[data-material=' + material + ']')
    assert.equal(await button.getAttribute('type'), 'button')
    const start = await page.evaluate(() => window.notes)
    await button.focus()
    await page.keyboard.down('Space')
    assert.equal(await button.getAttribute('data-held'), 'true')
    await page.keyboard.up('Space')
    assert.equal(await button.getAttribute('data-held'), 'false')
    assert.equal(await page.evaluate(() => window.notes), start + 1)
    assert.equal(await button.evaluate((el) => el.getAnimations({ subtree: true }).length), 0)
    assert.equal(await editor.locator('.ck-web').innerText(), customText)
    assert.equal(await editor.locator('.ck-web').getAttribute('data-material'), material)
    const code = await editor.locator('pre').textContent()
    assert.ok(code.includes('variant="' + material + '"') && code.includes(JSON.stringify(customText)))
  }
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  const magnetic = samples.locator('[data-material=magnetic]')
  await magnetic.hover({ position: { x: 15, y: 20 } })
  assert.ok(await magnetic.evaluate((el) => parseFloat(el.style.getPropertyValue('--ck-dx')) < 0))
  const glass = samples.locator('[data-material=liquid-glass]')
  await glass.click({ position: { x: 27, y: 19 } })
  assert.equal(await magnetic.evaluate((el) => el.style.getPropertyValue('--ck-dx')), '')
  assert.ok(
    await glass
      .locator('.ck-web-wave')
      .evaluate((el) => Math.abs(parseFloat(el.style.left) - 27) < 1 && el.getAnimations().length > 0),
  )
  for (const material of ['trace', 'prism']) {
    const button = samples.locator('[data-material=' + material + ']')
    await button.click()
    const animating = await button
      .locator('.ck-web-accent')
      .evaluate(
        (el) => el.getAnimations({ subtree: true }).filter((a) => !(a instanceof CSSTransition)).length,
      )
    assert.equal(animating, material === 'prism' ? 9 : 1)
  }
  await page.emulateMedia({ reducedMotion: 'reduce' })
  for (const name of [
    'horn',
    'pcb',
    'floppy',
    'doorbell',
    'call',
    'hangup',
    'crt',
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
    const field = page.locator('.tile[data-component=PushButton] select')
    const variant =
      {
        power: 'standby',
        transport: 'play',
        pad: 'drum-pad',
        sensor: 'touch-id',
        home: 'home-button',
        ignition: 'engine-start',
        pop: 'bubble',
      }[name] ?? name
    await field.selectOption(variant)
    const button = page.locator('.tile .ck-' + name)
    const count = await page.evaluate(() => window.notes)
    await button.click()
    assert.ok((await page.evaluate(() => window.notes)) > count, name)
    await button.press('Space')
    assert.ok((await page.evaluate(() => window.notes)) > count + 1, name)
  }
  await page.locator('.tile[data-component=PushButton] select').selectOption('shutter')
  await page.getByRole('button', { name: 'Customize shutter' }).click({ position: { x: 12, y: 12 } })
  assert.match(await page.locator('.codebox pre').innerText(), /variant="shutter"/)
  await page.getByRole('button', { name: /Switches/ }).click()
  assert.equal(await page.locator('.tile').count(), 6)
  await page.getByRole('searchbox').fill('mint')
  assert.equal(await page.locator('.tile').count(), 1)
  await page.getByRole('button', { name: 'Customize mint' }).click({ position: { x: 12, y: 12 } })
  assert.equal(await page.locator('#preset').inputValue(), 'Toggle')
  assert.equal(await page.locator('#customize select').last().inputValue(), 'mint')
  await page.locator('.tweak input[type=range]').press('End')
  assert.match(await page.locator('.codebox pre').innerText(), /size=\{112\}/)
  await page.locator('.codebox button').click()
  await page.getByText('Copied!', { exact: true }).waitFor()
  const command = page.getByRole('tabpanel').locator('code')
  assert.equal(await command.innerText(), 'npx shadcn@latest add https://clicky.umesh.lol/r/toggle.json')
  assert.match(await editor.locator('pre').innerText(), /@\/components\/clicky-toggle/)
  await page.getByRole('tab', { name: 'pnpm' }).click()
  assert.equal(await command.innerText(), 'pnpm add @mushe/clicky')
  assert.match(await editor.locator('pre').innerText(), /@mushe\/clicky\/styles.css/)
  await page.keyboard.press('ArrowRight')
  assert.equal(await command.innerText(), 'yarn add @mushe/clicky')
  await page.keyboard.press('ArrowRight')
  assert.equal(await command.innerText(), 'bun add @mushe/clicky')
  await page.keyboard.press('Home')
  assert.equal(await command.innerText(), 'npm i @mushe/clicky')
  await page.keyboard.press('End')
  assert.match(await command.innerText(), /toggle\.json$/)
  assert.match(await editor.locator('pre').innerText(), /size=\{112\}/)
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
  // A rapid roll should steal old voices. Muting cancels the remaining tails.
  const roll = await page.locator('#sound-check .ck-bell').evaluate((el) => {
    const notes = window.notes,
      stops = window.stops
    for (let i = 0; i < 15; i++) el.click()
    const stolen = window.stops - stops
    document.querySelector('header .sound').click()
    return [window.notes - notes, stolen, window.stops - stops]
  })
  assert.deepEqual(roll, [15, 7, 15])
  assert.deepEqual(errors, [])
  console.log('Interaction, audio, gallery, download and layout checks passed.')
} finally {
  await browser.close()
}
