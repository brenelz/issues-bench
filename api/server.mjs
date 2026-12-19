import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';

const { repo, takenAt, issues } = JSON.parse(readFileSync(new URL('snapshot.json', import.meta.url)));
const PORT = Number(process.env.API_PORT ?? 4100);
const FAST = Number(process.env.API_FAST_MS ?? 0);
const SLOW = Number(process.env.API_SLOW_MS ?? 0);

const byNumber = new Map(issues.map((i) => [i.number, i]));
const summary = ({ body, comments, url, closedAt, ...rest }) => rest;
const labels = [...issues.flatMap((i) => i.labels).reduce((m, l) => {
  const e = m.get(l.name) ?? { ...l, count: 0 };
  e.count++;
  return m.set(l.name, e);
}, new Map()).values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));

const hits = { issues: 0, labels: 0, issue: 0, comments: 0 };

function list(params) {
  const state = params.get('state') ?? 'all';
  const label = params.get('label') ?? '';
  const q = (params.get('q') ?? '').toLowerCase();
  const per = Math.min(500, Math.max(1, Number(params.get('per')) || 25));
  const page = Math.max(1, Number(params.get('page')) || 1);
  const matches = issues.filter(
    (i) =>
      (!label || i.labels.some((l) => l.name === label)) && (!q || i.title.toLowerCase().includes(q)),
  );
  const open = matches.filter((i) => i.state === 'open').length;
  const shown = state === 'all' ? matches : matches.filter((i) => i.state === state);
  return {
    counts: { all: matches.length, open, closed: matches.length - open },
    total: shown.length,
    pages: Math.max(1, Math.ceil(shown.length / per)),
    issues: shown.slice((page - 1) * per, page * per).map(summary),
  };
}

function route(url) {
  if (url.pathname === '/issues') return ['issues', FAST, list(url.searchParams)];
  if (url.pathname === '/labels') return ['labels', FAST, labels];
  const m = /^\/issues\/(\d+)(\/comments)?$/.exec(url.pathname);
  const issue = m && byNumber.get(Number(m[1]));
  if (!issue) return m ? [m[2] ? 'comments' : 'issue', FAST, null] : null;
  if (m[2]) return ['comments', SLOW, issue.comments];
  const { comments, ...rest } = issue;
  return ['issue', FAST, rest];
}

export default function handler(req, res) {
  const url = new URL(req.url, 'http://api');
  const send = (body) => {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify(body));
  };
  if (url.pathname === '/_stats') {
    send({ repo, takenAt, hits });
    if (req.method === 'POST') for (const k in hits) hits[k] = 0;
    return;
  }
  const match = route(url);
  if (!match) {
    res.statusCode = 404;
    return send(null);
  }
  hits[match[0]]++;
  const [, delay, body] = match;
  if (delay) setTimeout(send, delay, body);
  else send(body);
}

if (import.meta.main)
  createServer(handler).listen(PORT, '127.0.0.1', () => console.log(`api on http://127.0.0.1:${PORT}`));
