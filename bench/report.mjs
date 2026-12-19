const ms = (s) => `${s.median.toFixed(s.median < 10 ? 1 : 0)} ms (${s.p25.toFixed(s.median < 10 ? 1 : 0)}–${s.p75.toFixed(s.median < 10 ? 1 : 0)})`;
const kb = (s) => `${(s.median / 1000).toFixed(1)} KB`;
const num = (s) => Math.round(s.median).toLocaleString('en-US');

const LABELS = { next: 'Next', 'solid-sc': 'Solid SC', spa: 'Solid SPA' };
const ORDER = Object.keys(LABELS);

function table(title, groups, rows) {
  const names = Object.keys(Object.values(groups)[0]).sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  const lines = [`## ${title}`, '', `| | Metric | ${names.map((n) => LABELS[n]).join(' | ')} |`, `| --- | --- |${' ---: |'.repeat(names.length)}`];
  for (const [group, apps] of Object.entries(groups))
    for (const [label, key, format] of rows)
      if (names.every((n) => apps[n][key])) lines.push(`| ${group} | ${label} | ${names.map((n) => format(apps[n][key])).join(' | ')} |`);
  return lines.join('\n');
}

const LOAD = [
  ['JS', 'js', kb],
  ['HTML document', 'document', kb],
  ['CSS', 'css', kb],
  ['Prefetched data', 'prefetched', kb],
  ['Total', 'total', kb],
  ['Requests', 'requests', num],
];
const PAINT = [
  ['First contentful paint', 'fcp', ms],
  ['Largest contentful paint', 'lcp', ms],
  ['Script time', 'script', ms],
];
const NAV = [
  ['Click to content', 'content', ms],
  ['Click to comments', 'comments', ms],
  ['JS', 'js', kb],
  ['Data', 'data', kb],
  ['Requests', 'requests', num],
];

export const report = (r) =>
  [
    `# Results\n\n${r.at}, Node ${r.node}, ${r.cpu}, ${r.rounds} interleaved rounds. Times are medians with the middle half of runs in brackets. Sizes are brotli bytes over the wire.`,
    table('Transferred per page load', r.load, LOAD),
    table('Server response', r.responses, [
      ['First byte', 'ttfb', ms],
      ['Main content', 'content', ms],
      ['Comments', 'comments', ms],
      ['Last byte', 'done', ms],
      ['HTML, uncompressed', 'html', kb],
    ]),
    table('Throughput, warm, 50 connections, uncompressed', r.throughput, [
      ['Server CPU per request', 'cpu', (s) => `${s.median.toFixed(2)} ms`],
      ['Requests per second', 'rps', num],
      ['Median latency', 'p50', ms],
      ['99th percentile latency', 'p99', ms],
    ]),
    table('Page load, no throttling', r.load, PAINT),
    table('Page load, slow 4G and 4x CPU slowdown', r.loadSlow, PAINT),
    table('Client navigation, no throttling', r.navigate, NAV),
    table('Client navigation, slow 4G and 4x CPU slowdown', r.navigateSlow, NAV),
  ].join('\n\n') + '\n';
