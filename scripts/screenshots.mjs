import { chromium } from 'playwright'
import { preview } from 'vite'
import { mkdirSync } from 'node:fs'
const server = await preview({
  build: { outDir: 'website' },
  preview: { host: '127.0.0.1', port: 5294 },
})
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' })
  await page.route('**/api/counter', (r) => r.fulfill({ status: 503, json: { error: 'Offline' } }))
  const visit = async (path) => {
    await page.goto(server.resolvedUrls.local[0] + path, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
  }
  mkdirSync('public/screenshots', { recursive: true })
  await visit('')
  await page.screenshot({ path: 'public/screenshots/home.png' })
  await page.setViewportSize({ width: 1200, height: 630 })
  // Compose the sharing card from the actual library surfaces and brand mark.
  await page.evaluate(() => {
    const el = document.createElement('div')
    el.style.cssText =
      'width:1200px;height:630px;background:white;position:relative;overflow:hidden;color:#161618'
    const brand = document.querySelector('.brand svg').cloneNode(true)
    brand.setAttribute('width', '74')
    brand.setAttribute('height', '74')
    el.innerHTML =
      '<div style="display:flex;align-items:center;justify-content:center;gap:18px;padding-top:92px;font-weight:600;font-size:68px;letter-spacing:-3px">' +
      brand.outerHTML +
      'Clicky</div><div style="text-align:center;letter-spacing:-5px;font-size:88px;line-height:1.07;margin:32px 0 45px">Tactile controls<br>for React.</div><div style="text-align:center;font:27px GeistMono;color:#444">npm i @mushe/clicky</div>'
    for (const [key, x, y, angle, size] of [
      ['key', 88, 80, -15, 110],
      ['arcade', 233, 430, 15, 93],
      ['toggle', 56, 300, 15, 80],
      ['dial', 964, 67, 17, 135],
      ['gamepad', 1018, 322, 17, 98],
      ['fader', 820, 478, -9, 96],
    ]) {
      const clone = document.querySelector('.hero .ck-' + key).cloneNode(true)
      Object.assign(clone.style, {
        position: 'absolute',
        left: x + 'px',
        top: y + 'px',
        rotate: angle + 'deg',
        fontSize: size + 'px',
      })
      el.append(clone)
    }
    document.body.replaceChildren(el)
  })
  await page.screenshot({ path: 'public/social.png' })
  await page.evaluate(() => {
    const svg = document.querySelector('svg')
    svg.setAttribute('width', '512')
    svg.setAttribute('height', '512')
    document.body.replaceChildren(svg)
  })
  await page.locator('svg').screenshot({ path: 'public/screenshots/logo.png', omitBackground: true })
  await page.setViewportSize({ width: 1220, height: 890 })
  await visit('controls/')
  await page
    .locator('.bar')
    .evaluate((e) =>
      window.scrollTo({ top: e.getBoundingClientRect().top + scrollY - 38, behavior: 'instant' }),
    )
  await page.screenshot({ path: 'public/screenshots/gallery.png' })
  await page.setViewportSize({ width: 1220, height: 770 })
  await page
    .locator('.tile .ck-micro')
    .evaluate((el) =>
      window.scrollTo({
        top: el.closest('.tile').getBoundingClientRect().top + scrollY - 25,
        behavior: 'instant',
      }),
    )
  await page.screenshot({ path: 'public/screenshots/hardware.png' })
} finally {
  await browser.close()
  await server.close()
}
