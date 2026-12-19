import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';
import { front } from './front.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));

const BASE = Number(process.env.PORT_BASE ?? 4700);
const API_PORT = BASE;

export const APPS = {
  next: { port: BASE + 1, front: BASE + 11, cwd: 'apps/next', args: ['node_modules/next/dist/bin/next', 'start', '-p', String(BASE + 1), '-H', '127.0.0.1'] },
  'solid-sc': { port: BASE + 2, front: BASE + 12, cwd: 'apps/solid-sc', args: ['dist/server/node.js'] },
  spa: { port: BASE + 3, front: BASE + 13, cwd: 'apps/solid-spa', args: ['dist/server/node.js'] },
};
export const NAMES = Object.keys(APPS);
export const API = `http://127.0.0.1:${API_PORT}`;

async function up(url) {
  for (let i = 0; i < 150; i++) {
    if (await fetch(url).then((r) => r.ok, () => false)) return;
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error(`${url} never answered`);
}

async function free(port) {
  if (await fetch(`http://127.0.0.1:${port}/`).then(() => true, () => false))
    throw new Error(`port ${port} is already in use`);
}

function run(args, cwd, env = {}) {
  const child = spawn(process.execPath, args, {
    cwd: root + cwd,
    env: { ...process.env, NODE_ENV: 'production', ...env },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  process.once('exit', () => child.kill());
  return child;
}

export async function stop(child) {
  if (child.exitCode !== null || child.signalCode) return;
  child.kill();
  await once(child, 'exit');
}

export async function startApi() {
  await free(API_PORT);
  const child = run(['api/server.mjs'], '', { API_PORT: String(API_PORT) });
  await up(`${API}/_stats`);
  return child;
}

// Readiness is checked on a static file, so a fresh app still has cold data caches.
export async function startApp(name) {
  const app = APPS[name];
  await free(app.port);
  const child = run(app.args, app.cwd, { PORT: String(app.port), HOST: '127.0.0.1', API_URL: API });
  for (let i = 0; i < 150; i++) {
    if (await fetch(`http://127.0.0.1:${app.port}/robots.txt`).then(() => true, () => false)) break;
    await new Promise((r) => setTimeout(r, 100));
  }
  return child;
}

export const startFronts = (host) => Promise.all(NAMES.map((n) => front(APPS[n].front, APPS[n].port, host)));

for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => process.exit(1));
