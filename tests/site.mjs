import { chromium } from 'playwright'
import { preview } from 'vite'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const catalog = JSON.parse(readFileSync('site/catalog.json'))
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
const server = await preview({
  build: { outDir: 'website' },
  preview: { host: '127.0.0.1', port: 5295 },
})
const base = server.resolvedUrls.local[0]
const errors = []
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 850 } })
  page.setDefaultTimeout(4500)
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => {
    if (
      m.type() === 'error' &&
      !m.text().startsWith('Failed to load resource: the server responded with a status of 429')
    )
      errors.push(m.text())
  })
  let writes = 0,
    mode = 'normal',
    store = 456789
  await page.route('**/api/counter', async (route) => {
    if (route.request().method() === 'POST') {
      assert.equal(route.request().headers()['x-clicky'], '1')
      writes++
      if (mode === 'retry') {
        mode = 'normal'
        return route.fulfill({ status: 429, headers: { 'Retry-After': '1' }, json: { error: 'retry' } })
      }
      if (mode === 'lost') {
        mode = 'normal'
        return route.fulfill({ json: { count: null } })
      }
      store++
    }
    await route.fulfill({ json: { count: mode === 'stale' ? store - 10 : store } })
  })
  const paths = ['', 'controls/', ...catalog.map((c) => 'components/' + c.slug + '/')]
  const issues = new Set()
  await page.addInitScript(() => {
    window.shifts = 0
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) if (!e.hadRecentInput) window.shifts += e.value
    }).observe({ type: 'layout-shift', buffered: true })
  })
  const sitemap = readFileSync('website/sitemap.xml', 'utf8')
  for (const path of paths) {
    const html = readFileSync('website/' + path + 'index.html', 'utf8')
    const canonical = 'https://clicky.umesh.lol/' + path
    assert.ok(sitemap.includes('<loc>' + canonical + '</loc>'))
    assert.ok(html.includes('rel="canonical" href="' + canonical + '"'))
    assert.equal(html.match(/<title>/g).length, 1)
    assert.ok(html.includes('name="twitter:card"') && html.includes('property="og:image"'))
    assert.equal(JSON.parse(html.split('application/ld+json">')[1].split('</script>')[0]).url, canonical)
    assert.ok(html.includes('<h1') && html.includes('npm i @mushe/clicky'))
    if (path.startsWith('components'))
      assert.ok(html.includes('data-source=') && html.includes('shadcn@latest add'))
    await page.goto(base + path, { waitUntil: 'networkidle' })
    assert.equal(await page.locator('h1').count(), 1)
    assert.ok((await page.evaluate(() => window.shifts)) < 0.1, 'Layout shift on ' + path)
    if (path.startsWith('components')) {
      assert.equal(await page.locator('pre[data-source]').count(), 3)
      await page.locator('details summary').first().click()
      await page.locator('details .plain').first().click()
      await page.locator('details .plain').first().getByText('Copied!').waitFor()
      await page.locator('details summary').first().click()
    }
    await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
    const results = await page.evaluate(async () =>
      (
        await window.axe.run(document, {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        })
      ).violations.map((v) => [v.id, v.nodes.map((n) => [n.target, n.failureSummary])]),
    )
    for (const [rule, nodes] of results) {
      const key = path.startsWith('components/') ? 'component' : path || 'home'
      const msg = key + ' ' + rule + ' ' + nodes.length + ' ' + JSON.stringify(nodes.slice(0, 6))
      issues.add(msg)
    }
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 })
      const tooWide = await page.evaluate(() =>
        [...document.querySelectorAll('body,main,.editor,.gallery,.guide,.tile,.bar,.line,.preview,nav')]
          .filter((e) => e.scrollWidth > e.clientWidth + 2)
          .map((e) => e.className),
      )
      if (tooWide.length) issues.add(path + ' ' + width + ' overflow ' + JSON.stringify(tooWide))
    }
    await page.setViewportSize({ width: 1280, height: 850 })
  }
  await page.goto(base, { waitUntil: 'networkidle' })
  const key = page.locator('.hero .ck-key').first()
  const count = page.locator('.counter b')
  const start = store
  mode = 'stale'
  await key.click()
  assert.equal(await count.innerText(), (start + 1).toLocaleString('en-US'))
  mode = 'retry'
  await key.click()
  await page.waitForFunction(
    () => document.querySelector('.counter').title === 'Global control interactions',
  )
  assert.equal(store, start + 2)
  assert.equal(writes, 3)
  await page.reload({ waitUntil: 'networkidle' })
  assert.equal(await count.innerText(), store.toLocaleString('en-US'))
  mode = 'lost'
  await key.click()
  await page.waitForFunction(
    () => document.querySelector('.counter').title === 'Some clicks could not be synced',
  )
  await key.click()
  await page.waitForFunction(
    () =>
      window.performance.getEntriesByType('resource').filter((e) => e.name.endsWith('/api/counter'))
        .length >= 3,
  )
  assert.equal(writes, 5, 'ambiguous mutations must not be replayed')
  assert.equal(store, start + 3)
  await page.goto(base + 'controls/', { waitUntil: 'networkidle' })
  assert.equal(await page.locator('.tile .ck').count(), 26)
  assert.equal(await page.locator('.tile select option,.tile:not(:has(select))').count(), 61)
  const components = await page
    .locator('.tile')
    .evaluateAll((tiles) => tiles.map((t) => t.dataset.component))
  assert.equal(new Set(components).size, catalog.length)
  const tileIds = await page.locator('.tile').evaluateAll((tiles) => tiles.map((t) => t.dataset.preset))
  assert.equal(new Set(tileIds).size, 26)
  for (const material of [
    'prism',
    'trace',
    'aqua',
    'chrome',
    'graphite',
    'console',
    'candy',
    'jelly',
    'magnetic',
    'liquid-glass',
  ]) {
    const card = page.locator('.tile[data-preset="' + material + '"]')
    await card.getByRole('button', { name: /Customize/ }).click({ position: { x: 12, y: 12 } })
    assert.ok(
      (await page.locator('#customize pre').textContent()).includes('variant="' + material + '"'),
    )
  }
  for (const picker of await page.locator('.tile select').all()) {
    const initial = await picker.inputValue()
    for (const value of await picker
      .locator('option')
      .evaluateAll((nodes) => nodes.map((o) => o.value))) {
      await picker.selectOption(value)
      assert.equal(await picker.evaluate((el) => el.closest('.tile').dataset.preset), value)
      const code = await page.locator('#customize pre').textContent()
      const component = await picker.evaluate((el) => el.closest('.tile').dataset.component)
      assert.ok(code.includes(component === 'WebButton' ? 'variant="' + value + '"' : value + ' '))
    }
    await picker.selectOption(initial)
  }
  const search = page.getByRole('searchbox')
  for (const [term, preset] of [
    ['liquid glass', 'liquid-glass'],
    ['add to cart', 'prism'],
    ['deploy', 'trace'],
    ['pcb', 'pcb'],
    ['d key', 'sculpted'],
    ['dial', 'studio'],
    ['silent', 'silent'],
  ]) {
    await search.fill(term)
    await page.locator('.tile[data-preset="' + preset + '"]').waitFor()
  }
  await search.fill('')
  await page.locator('.tile[data-component=Dial] select').selectOption('fan')
  await page.locator('.tile[data-component=PushButton] select').selectOption('pcb')
  for (const tile of await page.locator('.tile .ck').all()) {
    const cls = await tile.getAttribute('class')
    if (cls.includes('ck-hold')) {
      await tile.press('Space')
      assert.equal(await tile.getAttribute('aria-checked'), 'false')
      await tile.press('Enter', { delay: 845 })
      assert.equal(await tile.getAttribute('aria-checked'), 'true')
    } else if ((await tile.getAttribute('role')) === 'group') {
      for (const key of await tile.locator('button').all()) await key.press('Space')
      if (cls.includes('ck-tape'))
        assert.equal(await tile.locator('[aria-pressed=true]').getAttribute('aria-label'), 'pause')
      if (cls.includes('ck-ipod')) {
        const slider = tile.getByRole('slider')
        await slider.press('Home')
        const b = await slider.boundingBox()
        await page.mouse.move(b.x + b.width * 0.5, b.y + b.height * 0.1)
        await page.mouse.down()
        await page.mouse.move(b.x + b.width * 0.9, b.y + b.height * 0.5, { steps: 12 })
        await page.mouse.up()
        assert.ok(Number(await slider.getAttribute('aria-valuenow')) > 18)
      }
    } else if ((await tile.getAttribute('role')) === 'slider') {
      await tile.press('End')
      assert.equal(await tile.getAttribute('aria-valuenow'), '100')
    } else {
      await tile.press('Space')
      if ((await tile.getAttribute('role')) === 'switch')
        assert.equal(await tile.getAttribute('aria-checked'), 'false')
    }
  }
  const pcb = page.locator('.tile .ck-pcb')
  await pcb.scrollIntoViewIfNeeded()
  const cap = pcb.locator('.ck-actuator')
  const y = (await cap.boundingBox()).y
  await pcb.hover()
  await page.mouse.down()
  assert.ok((await cap.boundingBox()).y > y)
  await page.mouse.up()
  const stick = page.locator('.tile .ck-stick')
  await stick.focus()
  await page.keyboard.down('ArrowRight')
  assert.match(await stick.locator('.ck-top').getAttribute('style'), /32%/)
  await page.keyboard.up('ArrowRight')
  assert.doesNotMatch(await stick.locator('.ck-top').getAttribute('style'), /32%/)
  const fan = page.locator('.tile [data-finish=fan]')
  await fan.press('ArrowLeft')
  assert.equal(await fan.getAttribute('aria-valuenow'), '80')
  await page.locator('footer').getByText('About the Design').click()
  await page.getByRole('dialog').getByRole('button', { name: 'MIT License' }).click()
  assert.match(await page.locator('dialog pre').innerText(), /Samiran De/)
  await page.keyboard.press('Escape')
  await page.locator('dialog').waitFor({ state: 'hidden' })
  const drag = page.locator('footer [data-piece]').nth(1)
  await drag.scrollIntoViewIfNeeded()
  const box = await drag.boundingBox()
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2)
  await page.mouse.down()
  await page.mouse.move(box.x + box.width / 2 + 65, box.y + box.height / 2 - 55, { steps: 10 })
  await page.mouse.up()
  assert.ok((await drag.boundingBox()).x > box.x + 40)
  const mobile = await browser.newPage({
    viewport: { width: 375, height: 800 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
  })
  await mobile.route('**/api/counter', (r) => r.fulfill({ json: { count: 1 } }))
  await mobile.goto(base + 'controls/', { waitUntil: 'networkidle' })
  for (const material of ['prism', 'trace', 'jelly']) {
    await mobile.locator('.tile [data-material=' + material + ']').tap()
    assert.equal(await mobile.locator('#customize .ck-web').getAttribute('data-material'), material)
  }
  await mobile.locator('.tile .ck-toggle').first().tap()
  assert.equal(await mobile.locator('.tile .ck-toggle').first().getAttribute('aria-checked'), 'false')
  const hold = mobile.locator('.tile .ck-hold')
  await hold.tap()
  assert.equal(await hold.getAttribute('aria-checked'), 'false')
  await mobile.locator('.tile .ck-tape').getByRole('button', { name: 'play' }).tap()
  assert.equal(
    await mobile.locator('.tile .ck-tape [aria-pressed=true]').getAttribute('aria-label'),
    'play',
  )
  const net = await mobile.context().newCDPSession(mobile)
  {
    const cls = 'silent'
    const item = mobile.locator('.tile .ck-' + cls)
    await item.scrollIntoViewIfNeeded()
    const box = await item.boundingBox()
    for (const [type, d] of [
      ['touchStart', 0],
      ['touchMove', 26],
      ['touchEnd', 0],
    ]) {
      await net.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          type === 'touchEnd'
            ? []
            : [
                {
                  x: box.x + box.width / 2 - d,
                  y: box.y + box.height / 2,
                },
              ],
      })
    }
    await mobile.waitForFunction(
      (cls) => document.querySelector('.tile .ck-' + cls).getAttribute('aria-checked') === 'false',
      cls,
      { timeout: 3000 },
    )
  }
  for (const cls of ['dial', 'fader', 'flaps', 'throttle']) {
    const vertical = ['flaps', 'throttle'].includes(cls)
    const range = mobile.locator('.tile .ck-' + cls).first()
    await range.scrollIntoViewIfNeeded()
    const box = await range.boundingBox()
    for (const [type, dx] of [
      ['touchStart', 0],
      ['touchMove', 30],
      ['touchEnd', 0],
    ]) {
      await net.send('Input.dispatchTouchEvent', {
        type,
        touchPoints:
          type === 'touchEnd'
            ? []
            : [
                {
                  x: box.x + box.width / 2 + (vertical ? 0 : dx),
                  y: box.y + box.height / 2 - (vertical ? dx : 0),
                },
              ],
      })
    }
    assert.ok(+(await range.getAttribute('aria-valuenow')) > 70)
  }
  const flaps = mobile.locator('.tile .ck-flaps')
  await flaps.press('Home')
  await flaps.press('ArrowUp')
  assert.equal(await flaps.getAttribute('aria-valuenow'), '25')
  console.log(
    '19 initial HTML pages, 26 keyboard controls and 61 presets, counter, mobile touch and layout checks',
  )
  console.log([...issues].join('\n'), errors.slice(0, 4))
  assert.equal(issues.size, 0)
  assert.deepEqual(errors, [])
} finally {
  await browser.close()
  await server.close()
}
