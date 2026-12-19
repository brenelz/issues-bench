import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = fileURLToPath(new URL('../', import.meta.url));

function output(dir) {
  const out = `${root}${dir}/.vercel/output`;
  const func = `${out}/functions/index.func`;
  rmSync(out, { recursive: true, force: true });
  mkdirSync(func, { recursive: true });
  const json = (path, value) => writeFileSync(path, JSON.stringify(value, null, 2));
  json(`${func}/package.json`, { type: 'module' });
  json(`${func}/.vc-config.json`, {
    runtime: 'nodejs24.x',
    handler: 'index.mjs',
    launcherType: 'Nodejs',
    shouldAddHelpers: false,
    supportsResponseStreaming: true,
  });
  json(`${out}/config.json`, {
    version: 3,
    routes: [
      { src: '/assets/(.*)', headers: { 'cache-control': 'public, max-age=31536000, immutable' }, continue: true },
      { handle: 'filesystem' },
      { src: '/.*', dest: '/index' },
    ],
  });
  return { out, func };
}

const api = output('api');
cpSync(`${root}api/server.mjs`, `${api.func}/index.mjs`);
cpSync(`${root}api/snapshot.json`, `${api.func}/snapshot.json`);

const app = `${root}apps/solid-sc`;
execFileSync('pnpm', ['build'], { cwd: app, stdio: 'inherit' });
const solid = output('apps/solid-sc');
cpSync(`${app}/dist/client`, `${solid.out}/static`, { recursive: true, filter: (path) => !/\.(br|gz)$/.test(path) });
await build({
  stdin: { contents: "export { listener as default } from './dist/server/node.js';", resolveDir: app },
  outdir: solid.func,
  entryNames: 'index',
  outExtension: { '.js': '.mjs' },
  bundle: true,
  splitting: true,
  format: 'esm',
  platform: 'node',
  target: 'node24',
  define: { 'process.env.NODE_ENV': '"production"' },
});
