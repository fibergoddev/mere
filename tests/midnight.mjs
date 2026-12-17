import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
try {
  const base=process.argv[2] || 'http://127.0.0.1:5173/'
  const page=await browser.newPage({timezoneId:'Asia/Kolkata',viewport:{width:390,height:844},reducedMotion:'reduce'})
  await page.clock.install({time:new Date('2026-12-31T23:59:10+05:30')})
  await page.goto(base,{waitUntil:'networkidle'})
  const first=page.locator('article .sr-only').first()
  const old=await first.textContent()
  assert.match(old,/31 December 2026 2027 We meet tomorrow/)
  await page.getByRole('button',{name:'Save',exact:true}).first().click()
  await page.clock.fastForward(51_000)
  await page.getByText(/1 January 2027 2027 This is my year/).first().waitFor({state:'attached',timeout:4000})
  await page.getByRole('radio',{name:'Saved'}).click()
  assert.equal(await first.textContent(),old)
  const link=await browser.newPage({timezoneId:'America/Los_Angeles',reducedMotion:'reduce'})
  await link.goto(new URL('?post=v2026-12-31-0',base).href,{waitUntil:'networkidle'})
  assert.equal(await link.locator('dialog .sr-only').textContent(),old)
  console.log('Local midnight rollover, saved original, and cross-timezone share passed.')
} finally {await browser.close()}

