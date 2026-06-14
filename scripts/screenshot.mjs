import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const outPath = join(__dirname, '../docs/screenshot.png')

mkdirSync(dirname(outPath), { recursive: true })

const browser = await chromium.launch()
const page = await browser.newPage({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
})

await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' })
await page.locator('#display').click()
await page.locator('#message-input').fill('What track is this?')
await page.locator('#btn-show').click()
await page.waitForTimeout(300)
await page.screenshot({ path: outPath })

await browser.close()
console.log(`Screenshot saved to ${outPath}`)
