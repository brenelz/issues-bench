import { launch } from './browser.mjs';
import { APPS, NAMES, startApi, startApp, startFronts, stop } from './servers.mjs';

const PAGES = ['/', '/?state=open', '/?label=bug', '/?q=store&page=2', '/?per=500', '/issues/4417', '/issues/5280', '/issues/1', '/issues/abc', '/nothing/here'];

const shape = () => {
  const walk = (el) => {
    const kids = [...el.childNodes].flatMap((n) => {
      if (n.nodeType === 3) return n.data.trim() ? [n.data.replace(/\s+/g, ' ').trim()] : [];
      if (n.nodeType !== 1 || ['SCRIPT', 'TEMPLATE', 'STYLE'].includes(n.tagName)) return [];
      const { display } = getComputedStyle(n);
      if (display === 'none') return [];
      return display === 'contents' ? walk(n) : [[n.tagName, n.className, n.getAttribute('href'), n.style?.cssText || null, ...walk(n)]];
    });
    return kids;
  };
  return walk(document.querySelector('main'));
};

const children = [await startApi()];
for (const name of NAMES) children.push(await startApp(name));
const fronts = await startFronts();
let bad = 0;
let browser;
try {
  browser = await launch();
  const pages = {};
  for (const name of NAMES) {
    const page = await browser.newPage();
    page.on('pageerror', (e) => (bad++, console.log(`${name} page error: ${e.message}`)));
    page.on('console', (m) => m.type() === 'warning' && console.log(`${name} console: ${m.text()}`));
    pages[name] = page;
  }
  const diff = (a, b, path = '') => {
    if (JSON.stringify(a) === JSON.stringify(b)) return null;
    if (!Array.isArray(a) || !Array.isArray(b)) return `${path}: ${JSON.stringify(a)?.slice(0, 200)} vs ${JSON.stringify(b)?.slice(0, 200)}`;
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      const d = diff(a[i], b[i], `${path}/${i}`);
      if (d) return d;
    }
  };
  const compare = async (what) => {
    await Promise.all(NAMES.map((n) => pages[n].waitForTimeout(700)));
    const [first, ...rest] = await Promise.all(NAMES.map((n) => pages[n].evaluate(shape)));
    const diffs = rest.map((other, i) => [NAMES[i + 1], diff(first, other)]).filter(([, d]) => d);
    bad += diffs.length;
    console.log(diffs.length ? `DIFF ${what} ${diffs.map(([n, d]) => `${n} ${d}`).join('; ')}` : `same ${what}`);
  };
  for (const path of PAGES) {
    await Promise.all(NAMES.map((n) => pages[n].goto(`http://127.0.0.1:${APPS[n].front}${path}`, { waitUntil: 'load' })));
    await compare(path);
  }
  const each = (fn) => Promise.all(NAMES.map((n) => fn(pages[n])));
  await each((p) => p.goto(new URL('/', p.url()).href));
  await each((p) => p.waitForSelector('.issues .title'));
  await each((p) => p.evaluate(() => (window.__same = true)));
  if (process.env.SHOTS) await Promise.all(NAMES.map((n) => pages[n].screenshot({ path: `${process.env.SHOTS}/${n}.png` })));
  await each((p) => p.locator('.search').pressSequentially('memo store', { delay: 110 }));
  await compare('type "memo store"');
  await each((p) => p.locator('.search').fill('store'));
  await compare('replace with "store"');
  await each((p) => p.locator('.tabs a', { hasText: 'closed' }).click());
  await compare('click closed');
  await each((p) => p.locator('.issues .title').nth(2).click());
  await compare('click issue');
  await each((p) => p.goBack());
  await compare('back');
  const same = await Promise.all(NAMES.map((n) => pages[n].evaluate(() => [window.__same === true, location.search, document.querySelector('.search').value])));
  console.log('no reloads, url, search value:', JSON.stringify(same));
  if (new Set(same.map(String)).size > 1 || !same[0][0]) bad++;

  for (const name of NAMES) {
    const page = pages[name];
    await page.goto(new URL('/', page.url()).href, { waitUntil: 'networkidle' });
    await page.route(/_rsc=|_server/, (route) => route.fulfill({ status: 500, body: 'failed' }));
    await page.locator('.tabs a', { hasText: 'open' }).click();
    await page.waitForTimeout(700);
    await page.unroute(/_rsc=|_server/);
    const retry = page.getByRole('button', { name: 'Try again' });
    const shown = await retry.count();
    for (let i = 0; i < 3 && (await retry.count()); i++) await retry.first().click().then(() => page.waitForTimeout(700));
    const tab = await page.locator('.tabs a.on').innerText({ timeout: 2000 }).catch(() => 'nothing');
    if (!tab.includes('open')) bad++;
    console.log(`${name} after a failed filter: ${shown} error notices, then shows "${tab}"`);
  }
} finally {
  await browser?.close();
  for (const f of fronts) f.close(), f.closeAllConnections();
  for (const c of children) await stop(c);
}
process.exit(bad ? 1 : 0);
