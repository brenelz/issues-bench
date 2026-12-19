import http from 'node:http';
import zlib from 'node:zlib';

const { BROTLI_PARAM_QUALITY: QUALITY } = zlib.constants;
const TEXT = /text|javascript|json|svg|x-component|x-frame-stream/;
const STATIC = /^\/(_next\/static|assets)\//;

const CODECS = {
  br: {
    whole: (body) => zlib.brotliCompressSync(body, { params: { [QUALITY]: 9 } }),
    stream: () => zlib.createBrotliCompress({ params: { [QUALITY]: 4 } }),
  },
  gzip: { whole: (body) => zlib.gzipSync(body, { level: 9 }), stream: () => zlib.createGzip() },
};

// Browsers accept brotli only on localhost or HTTPS, so other devices on the network get gzip.
const negotiate = (accept = '') => ['br', 'gzip'].find((name) => accept.split(/[\s,;]+/).includes(name));

export function front(port, target, host = '127.0.0.1') {
  const statics = new Map();
  const agent = new http.Agent({ keepAlive: true });
  const server = http.createServer((req, res) => {
    const headers = { ...req.headers, 'accept-encoding': 'identity' };
    const up = http.request({ host: '127.0.0.1', port: target, path: req.url, method: req.method, headers, agent }, (from) => {
      const out = { ...from.headers };
      delete out.connection;
      delete out['keep-alive'];
      delete out['transfer-encoding'];
      const encoding = negotiate(req.headers['accept-encoding']);
      if (!encoding || !TEXT.test(out['content-type'] ?? '')) {
        res.writeHead(from.statusCode, out);
        return from.pipe(res);
      }
      delete out['content-length'];
      out['content-encoding'] = encoding;
      out.vary = [out.vary, 'accept-encoding'].filter(Boolean).join(', ');
      const codec = CODECS[encoding];
      if (STATIC.test(req.url)) {
        const chunks = [];
        from.on('data', (c) => chunks.push(c));
        from.on('end', () => {
          const key = `${encoding} ${req.url}`;
          if (!statics.has(key)) statics.set(key, codec.whole(Buffer.concat(chunks)));
          res.writeHead(from.statusCode, out);
          res.end(statics.get(key));
        });
        return;
      }
      res.writeHead(from.statusCode, out);
      const body = codec.stream();
      body.pipe(res);
      from.on('data', (c) => {
        body.write(c);
        body.flush();
      });
      from.on('end', () => body.end());
    });
    up.on('error', () => res.destroy());
    req.pipe(up);
  });
  return new Promise((resolve) => server.listen(port, host, () => resolve(server)));
}
