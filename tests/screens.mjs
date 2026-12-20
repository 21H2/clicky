import { chromium } from 'playwright'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
await Promise.all(
  process.argv.slice(2).map(async (x) => {
    const [w, hash = '', y] = x.split(':')
    const page = await browser.newPage({ viewport: { width: +w, height: 850 }, reducedMotion: 'reduce' })
    page.on('pageerror', (e) => console.log(e.message))
    await page.goto('http://127.0.0.1:5273/#' + hash, { waitUntil: 'networkidle' })
    await page.evaluate(() => document.fonts.ready)
    if (y) await page.evaluate((n) => scrollTo(0, n), +y)
    await page.waitForTimeout(350)
    await page.screenshot({ path: '/tmp/ck-' + x + '.png' })
  }),
)
await browser.close()
