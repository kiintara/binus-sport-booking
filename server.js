const http = require('http');
const fs   = require('fs');
const path = require('path');

const ROOT = String.raw`c:\Users\Frida\OneDrive\Dokumen\college\binus-sport-booking`;
const PORT = 3000;

const MIME = {
  '.html': 'text/html',
  '.css':  'text/css',
  '.js':   'application/javascript',
  '.json': 'application/json',
  '.png':  'image/png',
  '.jpg':  'image/jpeg',
  '.ico':  'image/x-icon',
  '.svg':  'image/svg+xml',
};

http.createServer((req, res) => {
  let urlPath = decodeURIComponent(req.url.split('?')[0]);
  if (urlPath === '/') urlPath = '/index.html';

  const filePath = path.join(ROOT, urlPath);
  const ext      = path.extname(filePath).toLowerCase();
  const mime     = MIME[ext] || 'text/plain';

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, {'Content-Type': 'text/plain'});
      res.end('404 Not Found: ' + urlPath);
      return;
    }
    res.writeHead(200, {'Content-Type': mime});
    res.end(data);
  });
}).listen(PORT, '127.0.0.1', () => {
  console.log('BINUS Sport Booking server running at http://localhost:' + PORT);
});
