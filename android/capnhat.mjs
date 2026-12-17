// Làm bản cập nhật cho app đã cài: npm run capnhat → ban.txt và game.gz trong thư mục gamethebai-capnhat nằm cạnh tan-lua.
// Thư mục đó là kho công khai github.com/wangbao304/gamethebai-capnhat: đẩy lên là các máy tự tải (xem Updater.java).
import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here);
export const code = String(Math.floor((Date.now() - Date.UTC(2026, 0, 1)) / 60000)); // số bản tăng dần theo phút

// Ghi một bản cập nhật đã ký vào thư mục dir
export function pack(html, number, dir) {
  const home = spawnSync('java', ['-XshowSettings:properties', '-version'], { encoding: 'utf8' }).stderr.match(/java\.home = (.+)/)[1].trim();
  const gz = zlib.gzipSync(html, { level: 9 }), head = [number, gz.length, crypto.createHash('sha256').update(gz).digest('hex')];
  const sign = execFileSync(path.join(home, 'bin/java'), [path.join(here, 'Ky.java'), path.join(here, 'tanlua.keystore'), path.join(here, 'khoa.txt'), `tanlua ${head.join(' ')}`], { encoding: 'utf8' }).trim();
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'game.gz'), gz); fs.writeFileSync(path.join(dir, 'ban.txt'), [...head, sign].join('\n') + '\n');
  return gz.length;
}
if (!process.env.CHI_LAY_HAM) console.log(`Bản cập nhật ${code}: ${(pack(fs.readFileSync(path.join(root, 'dist/index.html')), code, path.join(root, '../gamethebai-capnhat')) / 1e6).toFixed(1)} MB`);
