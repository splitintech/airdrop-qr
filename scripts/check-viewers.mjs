import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, mkdtemp, realpath, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import jsQR from 'jsqr';
import { PNG } from 'pngjs';
import { chromium, devices, firefox, webkit } from 'playwright';

const clean = 'https://example.com/';
const long = clean + '?event=' + 'reception-directions-'.repeat(8) + '&room=12#entrance';
const catalog = {
  brand: 'Viewer test',
  utm: { source: 'share', medium: 'qr' },
  entries: [
    { slug: 'welcome', label: 'Welcome', url: clean },
    { slug: 'directions', label: 'Directions', url: long },
  ],
};
const configs = [
  ['Chromium desktop', chromium, { viewport: { width: 1280, height: 800 } }],
  ['Firefox desktop', firefox, { viewport: { width: 1280, height: 800 } }],
  ['WebKit desktop', webkit, { viewport: { width: 1280, height: 800 } }],
  ['Chromium mobile layout', chromium, devices['Pixel 7']],
  ['WebKit mobile layout', webkit, devices['iPhone 13']],
];
const temp = await mkdtemp(join(tmpdir(), 'airdrop-qr-viewers-'));
const failures = [];

try {
  const input = join(temp, 'input.json');
  const generated = join(temp, 'kit');
  await writeFile(input, JSON.stringify(catalog));
  execFileSync(process.execPath, [resolve('dist/cli.js'), '--catalog', input, '--out', generated]);
  for (const { slug } of catalog.entries) {
    await mkdir(join(temp, slug));
    await rename(join(generated, slug + '.html'), join(temp, slug, 'received.html'));
  }
  for (const [name, engine, options] of configs) {
    let browser;
    let deadline;
    try {
      browser = await engine.launch({ timeout: 20000 });
      deadline = setTimeout(() => browser.close().catch(() => {}), 45000);
      const context = await browser.newContext({ ...options, serviceWorkers: 'block' });
      context.setDefaultTimeout(15000);
      // Block network traffic while leaving the device's local file volume available.
      await context.route(/^https?:\/\//, route => route.abort('internetdisconnected'));
      const page = await context.newPage();
      const requests = [];
      page.on('request', req => requests.push(req.url()));
      for (const { slug, label, url } of catalog.entries) {
        requests.length = 0;
        const file = pathToFileURL(await realpath(join(temp, slug, 'received.html'))).href;
        await page.goto(file, { waitUntil: 'domcontentloaded' });
        assert.equal(await page.locator('h1').innerText(), label);
        const visibleLink = page.locator('a.url');
        assert.equal(await visibleLink.innerText(), url);
        assert.equal(await visibleLink.getAttribute('href'), url);
        const expected = new URL(url);
        expected.searchParams.set('utm_source', 'share');
        expected.searchParams.set('utm_medium', 'qr');
        expected.searchParams.set('utm_campaign', slug);
        const qr = PNG.sync.read(await page.locator('.qr').screenshot());
        const pixels = new Uint8ClampedArray(qr.data);
        assert.equal(jsQR(pixels, qr.width, qr.height)?.data, expected.href, name + ' ' + slug);
        assert.deepEqual(requests.filter(value => value !== file), [], 'Unexpected external or adjacent file');
      }
      console.log(name + ' ' + browser.version() + ': both detached cards decoded offline');
    } catch (error) {
      failures.push(name);
      console.error(name + ': ' + error.message);
    } finally {
      clearTimeout(deadline);
      await browser?.close();
    }
  }
  assert.deepEqual(failures, [], 'Browser profiles that failed qualification');
} finally {
  await rm(temp, { recursive: true, force: true });
}
