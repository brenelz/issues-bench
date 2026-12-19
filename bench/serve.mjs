import { networkInterfaces } from 'node:os';
import { APPS, NAMES, startApi, startApp, startFronts } from './servers.mjs';

const lan = process.argv.includes('--lan');
await startApi();
for (const name of NAMES) await startApp(name);
await startFronts(lan ? '0.0.0.0' : undefined);

const addresses = lan
  ? Object.values(networkInterfaces()).flat().filter((a) => a.family === 'IPv4' && !a.internal).map((a) => a.address)
  : ['127.0.0.1'];
for (const name of NAMES) for (const a of addresses) console.log(`${name}: http://${a}:${APPS[name].front}`);
