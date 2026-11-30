// Opens index.html?selftest in headless Chromium and fails if any of the
// page's self-checks fail. Run from the repo root after installing playwright
// (see .github/workflows/ci.yml).

const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

(async () => {
  const file = path.resolve(__dirname, '..', 'index.html');
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.on('pageerror', (e) => console.log('page error (not a self-check):', e.message));
    await page.goto(pathToFileURL(file).href + '?selftest', { waitUntil: 'load' });
    await page.waitForFunction(() => window.SELFTEST, null, { timeout: 30000 });
    const result = await page.evaluate(() => window.SELFTEST);
    if (!result.total) {
      console.error('No self-checks ran');
      process.exitCode = 1;
    }
    for (const name of result.failed) console.error('FAIL ' + name);
    console.log(result.total - result.failed.length + ' of ' + result.total + ' self-checks passed');
    if (result.failed.length) process.exitCode = 1;
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
