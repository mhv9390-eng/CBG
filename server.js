const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const FEED_BASE_URL = 'https://gamemonetize.com/feed.php';
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

async function handleApiGames(req, res) {
  const incomingUrl = new URL(req.url, `http://${req.headers.host}`);
  const num = Math.min(Math.max(parseInt(incomingUrl.searchParams.get('num'), 10) || 50, 1), 200);
  const page = Math.max(parseInt(incomingUrl.searchParams.get('page'), 10) || 1, 1);

  const url = new URL(FEED_BASE_URL);
  url.searchParams.set('format', '0');
  url.searchParams.set('num', String(num));
  url.searchParams.set('page', String(page));

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return sendJson(res, 502, {
        error: 'Unable to fetch games from source feed.',
        status: response.status,
      });
    }

    const data = await response.json();
    return sendJson(res, 200, data);
  } catch (error) {
    return sendJson(res, 500, {
      error: 'Unexpected error while requesting game feed.',
      details: error.message,
    });
  }
}

function serveStatic(req, res) {
  const incomingUrl = new URL(req.url, `http://${req.headers.host}`);
  let filePath = incomingUrl.pathname === '/' ? '/index.html' : incomingUrl.pathname;
  filePath = path.normalize(filePath).replace(/^([.][.][/\\])+/, '');

  const absolutePath = path.join(PUBLIC_DIR, filePath);

  if (!absolutePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(absolutePath, (err, content) => {
    if (err) {
      fs.readFile(path.join(PUBLIC_DIR, 'index.html'), (fallbackErr, fallbackContent) => {
        if (fallbackErr) {
          res.writeHead(404);
          res.end('Not found');
          return;
        }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(fallbackContent);
      });
      return;
    }

    const ext = path.extname(absolutePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

const server = http.createServer((req, res) => {
  if (!req.url) {
    res.writeHead(400);
    res.end('Bad Request');
    return;
  }

  if (req.url.startsWith('/api/games')) {
    handleApiGames(req, res);
    return;
  }

  serveStatic(req, res);
});

server.listen(PORT, () => {
  console.log(`CBG Portal running on http://localhost:${PORT}`);
});
