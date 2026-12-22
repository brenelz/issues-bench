import { execFileSync } from 'node:child_process';
import http from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { cpus } from 'node:os';
import zlib from 'node:zlib';
import autocannon from 'autocannon';
import { launch } from './browser.mjs';
import { API, APPS, NAMES, startApi, startApp, startFronts, stop } from './servers.mjs';

const ROUNDS = Number(process.env.ROUNDS ?? 15);
const NETWORK = { offline: false, latency: 150, downloadThroughput: (1.6e6 / 8), uploadThroughput: (750e3 / 8) };
const CPU = 4;

const sorted = (xs) => [...xs].sort((a, b) => a - b);
const at = (xs, p) => sorted(xs)[Math.min(xs.length - 1, Math.floor(xs.length * p))];
const stat = (xs) => ({ median: at(xs, 0.5), p25: at(xs, 0.25), p75: at(xs, 0.75), n: xs.length });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const origin = (name) => `http://127.0.0.1:${APPS[name].front}`;
const interleave = async (rounds, fn) => {
  for (let i = 0; i < rounds; i++) for (let j = 0; j < NAMES.length; j++) await fn(NAMES[(i + j) % NAMES.length], i);
};

function request(name, path, markers = {}) {
  return new Promise((resolve, reject) => {
    const start = performance.now();
    const out = { bytes: 0 };
    const req = http.get(origin(name) + path, { headers: { accept: 'text/html', 'accept-encoding': 'br' } }, (res) => {
      if (res.statusCode !== 200) return reject(new Error(`${name} ${path} answered ${res.statusCode}`));
      let html = '';
      res.on('data', (c) => (out.bytes += c.length));
      const br = res.pipe(zlib.createBrotliDecompress({ flush: zlib.constants.BROTLI_OPERATION_FLUSH }));
      br.setEncoding('utf8');
      br.on('data', (c) => {
        out.ttfb ??= performance.now() - start;
        html += c;
        for (const k in markers) if (!out[k] && markers[k].test(html)) out[k] = performance.now() - start;
      });
      br.on('end', () => {
        for (const k in markers) if (!out[k]) return reject(new Error(`${name} ${path} has no ${markers[k]}`));
        resolve({ ...out, html: Buffer.byteLength(html), done: performance.now() - start });
      });
      br.on('error', reject);
    });
    req.on('error', reject);
  });
}

const collect = (into, name, sample) => {
  for (const [k, v] of Object.entries(sample)) ((into[name] ??= {})[k] ??= []).push(v);
};
const summarize = (samples) =>
  Object.fromEntries(Object.entries(samples).map(([n, m]) => [n, Object.fromEntries(Object.entries(m).map(([k, v]) => [k, stat(v)]))]));

async function responses() {
  const snapshot = await fetch(`${API}/issues?per=500`).then((r) => r.json());
  const numbers = snapshot.issues.map((i) => i.number);
  for (const name of NAMES) {
    for (const n of numbers.slice(-100)) await request(name, `/issues/${n}`);
    for (let i = 0; i < 200; i++) await request(name, '/?per=50&page=10');
  }
  const pages = {
    list: { path: (i) => `/?page=${i + 1}`, marks: { content: /class="title"/ }, count: 20 },
    issue: { path: (i) => `/issues/${numbers[i]}`, marks: { content: /View on GitHub/, comments: /class="section">(<!--.*?-->)?\d/ }, count: 40 },
  };
  const out = {};
  for (const [page, { path, marks, count }] of Object.entries(pages))
    for (const temp of ['cold', 'warm']) {
      const samples = {};
      await interleave(count, async (name, i) => collect(samples, name, await request(name, path(i), marks)));
      out[`${page} ${temp}`] = summarize(samples);
    }
  return out;
}

function cpuMs(pid) {
  const [minutes, seconds] = execFileSync('ps', ['-p', pid, '-o', 'time=']).toString().trim().split(':');
  return (minutes * 60 + Number(seconds)) * 1000;
}

async function throughput(pids) {
  const out = {};
  for (const [label, path] of Object.entries({ 'list, 25 rows': '/', 'list, 500 rows': '/?per=500', issue: '/issues/5280' })) {
    const samples = {};
    for (const name of NAMES) for (let i = 0; i < 50; i++) await request(name, path);
    await interleave(4, async (name) => {
      const before = cpuMs(pids[name]);
      const r = await autocannon({ url: `http://127.0.0.1:${APPS[name].port}${path}`, connections: 50, duration: 5, headers: { accept: 'text/html' } });
      if (r.non2xx || r.errors) throw new Error(`${name} ${path}: ${r.non2xx} non-2xx, ${r.errors} errors`);
      collect(samples, name, { cpu: (cpuMs(pids[name]) - before) / r.requests.total, rps: r.requests.average, p50: r.latency.p50, p99: r.latency.p99 });
    });
    out[label] = summarize(samples);
  }
  return out;
}

async function open(browser, name, { throttle }) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Performance.enable');
  if (throttle) {
    await cdp.send('Network.emulateNetworkConditions', NETWORK);
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
  }
  const requests = new Map();
  cdp.on('Network.responseReceived', (e) => requests.set(e.requestId, { type: e.type, url: e.response.url, bytes: 0 }));
  cdp.on('Network.dataReceived', (e) => requests.has(e.requestId) && (requests.get(e.requestId).bytes += e.encodedDataLength));
  cdp.on('Network.loadingFinished', (e) => requests.has(e.requestId) && (requests.get(e.requestId).bytes = e.encodedDataLength));
  await page.addInitScript(() => {
    new PerformanceObserver((l) => (window.__lcp = l.getEntries().at(-1).startTime)).observe({ type: 'largest-contentful-paint', buffered: true });
  });
  const tally = () => {
    const t = { js: 0, document: 0, css: 0, data: 0, requests: requests.size };
    for (const r of requests.values())
      t[r.url.includes('.js') ? 'js' : r.type === 'Document' ? 'document' : r.url.includes('.css') ? 'css' : 'data'] += r.bytes;
    return t;
  };
  return { context, page, cdp, requests, tally };
}

// Skeletons reuse the real markup, so these match only loaded content.
const COMMENT = '.comments .meta:not(:has(*))';
const READY = { '/': '.issues .title', '/issues/5280': COMMENT };

async function loads(browser, throttle, rounds) {
  const out = {};
  for (const path of Object.keys(READY)) {
    const samples = {};
    for (const name of NAMES) await request(name, path);
    await interleave(rounds, async (name) => {
      const { context, page, cdp, tally } = await open(browser, name, { throttle });
      await page.goto(origin(name) + path, { waitUntil: 'load' });
      await page.waitForSelector(READY[path]);
      const initial = tally();
      await page.waitForLoadState('networkidle');
      await sleep(1000);
      const settled = tally();
      const { metrics } = await cdp.send('Performance.getMetrics');
      const [fcp, lcp] = await page.evaluate(() => [performance.getEntriesByName('first-contentful-paint')[0].startTime, window.__lcp]);
      collect(samples, name, {
        fcp,
        lcp,
        script: metrics.find((m) => m.name === 'ScriptDuration').value * 1000,
        document: settled.document,
        js: settled.js,
        css: settled.css,
        prefetched: settled.data,
        requests: settled.requests,
        total: settled.js + settled.document + settled.css + settled.data,
        beforeIdle: initial.js + initial.document + initial.css + initial.data,
      });
      await context.close();
    });
    out[path] = summarize(samples);
  }
  return out;
}

async function navigations(browser, throttle, rounds) {
  const issue = await fetch(`${API}/issues?per=25`).then((r) => r.json()).then((d) => d.issues.find((i) => i.commentCount > 0));
  const cases = {
    'list to issue': { click: `.issues a[href="/issues/${issue.number}"]`, marks: { content: 'article .meta a', comments: COMMENT } },
    'filter to open': { click: '.tabs a[href="/?state=open"]', marks: { content: '.tabs a.on[href="/?state=open"]' } },
  };
  const out = {};
  for (const [label, { click, marks }] of Object.entries(cases)) {
    const samples = {};
    for (const name of NAMES) await request(name, `/issues/${issue.number}`), await request(name, '/?state=open');
    await interleave(rounds, async (name) => {
      const { context, page, requests, tally } = await open(browser, name, { throttle });
      await page.goto(origin(name) + '/', { waitUntil: 'load' });
      await page.waitForSelector(click);
      await page.locator(click).scrollIntoViewIfNeeded();
      await page.waitForLoadState('networkidle');
      await sleep(500);
      requests.clear();
      await page.evaluate((marks) => {
        window.__nav = new Promise((resolve) => {
          addEventListener('click', (e) => {
            const start = e.timeStamp;
            const seen = {};
            const check = () => {
              for (const k in marks) if (!(k in seen) && document.querySelector(marks[k])?.checkVisibility()) seen[k] = performance.now() - start;
              if (Object.keys(seen).length === Object.keys(marks).length) resolve(seen);
              else requestAnimationFrame(check);
            };
            check();
          }, { capture: true, once: true });
        });
      }, marks);
      await page.locator(click).click();
      const seen = await page.evaluate(() => window.__nav);
      await page.waitForLoadState('networkidle');
      await sleep(700);
      const t = tally();
      collect(samples, name, { ...seen, js: t.js, data: t.data, requests: t.requests });
      await context.close();
    });
    out[label] = summarize(samples);
  }
  return out;
}

const children = [await startApi()];
let browser;
let fronts = [];
try {
  const pids = {};
  for (const name of NAMES) {
    const child = await startApp(name);
    children.push(child);
    pids[name] = child.pid;
  }
  fronts = await startFronts();
  const file = new URL('results/latest.json', import.meta.url);
  const only = process.env.ONLY?.split(',');
  const results = only ? JSON.parse(readFileSync(file)) : {};
  Object.assign(results, { at: new Date().toISOString(), node: process.version, cpu: cpus()[0].model, rounds: ROUNDS });
  browser = await launch();
  const stages = {
    responses: () => responses(),
    throughput: () => throughput(pids),
    load: () => loads(browser, false, ROUNDS),
    loadSlow: () => loads(browser, true, ROUNDS),
    navigate: () => navigations(browser, false, ROUNDS),
    navigateSlow: () => navigations(browser, true, ROUNDS),
  };
  for (const [name, stage] of Object.entries(stages)) {
    if (only && !only.includes(name)) continue;
    console.log(name);
    results[name] = await stage();
  }
  mkdirSync(new URL('results/', import.meta.url), { recursive: true });
  writeFileSync(file, JSON.stringify(results, null, 2));
  const { report } = await import('./report.mjs');
  const text = report(results);
  writeFileSync(new URL('results/latest.md', import.meta.url), text);
  console.log(text);
} finally {
  await browser?.close();
  for (const f of fronts) f.close(), f.closeAllConnections();
  for (const c of children) await stop(c);
}
