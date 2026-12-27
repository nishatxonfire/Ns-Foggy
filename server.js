// Game server: serves the files and connects two players. No libraries needed.
const http = require('http'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = __dirname;
const TYPES = { '.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css',
  '.webp':'image/webp', '.png':'image/png', '.svg':'image/svg+xml', '.woff2':'font/woff2',
  '.json':'application/json', '.mp3':'audio/mpeg' };

const server = http.createServer((req, res) => {
  const url = req.url.split('?')[0];
  const file = path.join(ROOT, path.normalize(url === '/' ? '/index.html' : url));
  const ok = file.startsWith(ROOT + path.sep) && /^(index\.html|assets|css|js)/.test(path.relative(ROOT, file));
  if (!ok) { res.writeHead(404); return res.end('Not found'); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream' });
    res.end(data);
  });
});

const rooms = new Map();

function frame(data, op = 1) {
  const len = data.length;
  const head = len < 126 ? Buffer.from([0x80 | op, len]) : Buffer.from([0x80 | op, 126, len >> 8, len & 255]);
  return Buffer.concat([head, data]);
}
const send = (s, obj) => s.writable && s.write(frame(Buffer.from(JSON.stringify(obj))));

function leave(s) {
  const list = rooms.get(s.room);
  s.room = null;
  if (!list) return;
  const other = list.find(p => p !== s);
  rooms.delete(list.code);
  if (other) { other.room = null; send(other, { t: 'left' }); }
}

function onMessage(s, m) {
  if (m.t === 'create') {
    leave(s);
    let code;
    do code = crypto.randomBytes(2).toString('hex').toUpperCase(); while (rooms.has(code));
    const list = [s]; list.code = code;
    rooms.set(code, list); s.room = code;
    send(s, { t: 'room', code, role: 'host' });
  } else if (m.t === 'join') {
    const list = rooms.get(m.code);
    if (!list) return send(s, { t: 'error', code: 'no_room' });
    if (list.length > 1) return send(s, { t: 'error', code: 'room_full' });
    list.push(s); s.room = m.code;
    send(s, { t: 'room', code: m.code, role: 'guest' });
    send(list[0], { t: 'joined' });
  } else if (m.t === 'ping0') send(s, { t: 'pong0' });
  else if (m.t === 'bye') leave(s);
  else if (m.t !== 'result') {
    const other = rooms.get(s.room)?.find(p => p !== s);
    if (other) send(other, m);
  }
}

server.on('upgrade', (req, s) => {
  const key = req.headers['sec-websocket-key'];
  if (!key) return s.destroy();
  const accept = crypto.createHash('sha1').update(key + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64');
  s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ' + accept + '\r\n\r\n');
  s.setNoDelay(true);
  let buf = Buffer.alloc(0);
  s.on('data', chunk => {
    buf = Buffer.concat([buf, chunk]);
    while (buf.length >= 2) {
      const op = buf[0] & 15;
      let len = buf[1] & 127, at = 2;
      if (len === 127) return s.destroy();
      if (len === 126) { if (buf.length < 4) return; len = buf.readUInt16BE(2); at = 4; }
      if (!(buf[1] & 128) || len > 8192) return s.destroy();
      if (buf.length < at + 4 + len) return;
      const mask = buf.subarray(at, at + 4);
      const body = Buffer.from(buf.subarray(at + 4, at + 4 + len));
      for (let i = 0; i < body.length; i++) body[i] ^= mask[i % 4];
      buf = buf.subarray(at + 4 + len);
      if (op === 8) return s.end();
      if (op === 9) s.write(frame(body, 10));
      if (op === 1) { try { onMessage(s, JSON.parse(body)); } catch {} }
    }
  });
  s.on('error', () => {});
  s.on('close', () => leave(s));
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Game running on port ' + PORT));
