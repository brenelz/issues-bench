import { execFileSync } from 'node:child_process';
import { globSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const apps = fileURLToPath(new URL('../apps/', import.meta.url));
for (const dir of ['next/.next', 'solid-sc/dist', 'solid-spa/dist']) rmSync(apps + dir, { recursive: true, force: true });

for (const app of ['next', 'solid-sc', 'solid-spa'])
  execFileSync('pnpm', ['build'], { cwd: apps + app, stdio: 'inherit' });

const SERVER_ONLY = ['allowedSchemesByTag', 'API answered'];
for (const file of globSync(['next/.next/static/**/*.js', 'solid*/dist/client/**/*.js'], { cwd: apps })) {
  const leaked = SERVER_ONLY.find((text) => readFileSync(apps + file, 'utf8').includes(text));
  if (leaked) throw new Error(`Server code (${leaked}) reached the client in ${file}`);
}
