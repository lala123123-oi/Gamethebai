// Nhận tranh từ tools/ve-tuong.html rồi ghi vào src/art/<tướng>/. Chỉ nghe trên máy này.
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';

createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', '*');
  if (req.method === 'OPTIONS') return res.end();
  const [, id, name] = req.url.match(/^\/([a-z]+)\/([a-z_]+\.webp)$/) ?? [];
  if (req.method !== 'POST' || !id) { res.statusCode = 400; return res.end(); }
  const parts = [];
  req.on('data', (d) => parts.push(d)).on('end', () => {
    const dir = new URL(`../src/art/${id}/`, import.meta.url);
    mkdirSync(dir, { recursive: true });
    writeFileSync(new URL(name, dir), Buffer.concat(parts));
    res.end('ok');
  });
}).listen(5183, '127.0.0.1', () => console.log('Đang chờ tranh ở cổng 5183'));
