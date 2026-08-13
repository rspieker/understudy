// dev.mjs
//
// Serves the dist/ folder at http://localhost:30000
// No dependencies - just Node's built-in http module.

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const PORT = 30000;
const DIST_DIR = path.resolve('dist');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.map': 'application/json; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const server = http.createServer((req, res) => {
  if (req.url.startsWith('/echo')) {
    handleEcho(req, res);
    return;
  }

  const urlPath = decodeURIComponent(req.url.split('?')[0]);
  let filePath = path.join(DIST_DIR, urlPath === '/' ? '/index.html' : urlPath);

  // Prevent escaping dist/
  if (!filePath.startsWith(DIST_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(data);
  });
});

// Accepts any method/path under /echo and reports back exactly what it
// received - method, path, query, headers, body - so you can point any
// loaded spec at it and see real requests/responses without a backend.
function handleEcho(req, res) {
  const chunks = [];
  req.on('data', (chunk) => chunks.push(chunk));
  req.on('end', () => {
    const rawBody = Buffer.concat(chunks).toString('utf8');
    const url = new URL(req.url, `http://${req.headers.host}`);
    const contentType = req.headers['content-type'] ?? '';

    let body = rawBody || null;
    if (rawBody && contentType.includes('json')) {
      try {
        body = JSON.parse(rawBody);
      } catch {
        // not valid JSON despite the content-type - report as raw string
      }
    }

    const payload = {
      method: req.method,
      path: url.pathname,
      query: Object.fromEntries(url.searchParams),
      headers: req.headers,
      body,
    };

    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(payload, null, 2));
  });
}

server.listen(PORT, () => {
  console.log(`Dev server running at http://localhost:${PORT}`);
  console.log(`Serving: ${DIST_DIR}`);
});
