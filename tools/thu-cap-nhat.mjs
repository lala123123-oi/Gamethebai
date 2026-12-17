// Thử phần tự cập nhật của app trên máy tính (cần java và khóa trong android/): node tools/thu-cap-nhat.mjs
import assert from 'node:assert/strict';
import { execFile, execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
process.env.CHI_LAY_HAM = '1';
const { pack } = await import('../android/capnhat.mjs');
const root = path.resolve(import.meta.dirname, '..'), tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tanlua-')), web = path.join(tmp, 'web'), phone = path.join(tmp, 'may'), jdk = path.join(spawnSync('java', ['-XshowSettings:properties', '-version'], { encoding: 'utf8' }).stderr.match(/java\.home = (.+)/)[1].trim(), 'bin');
execFileSync(path.join(jdk, 'javac'), ['-encoding', 'utf-8', '-d', tmp, path.join(root, 'android/java/vn/tanlua/Updater.java'), path.join(root, 'tools/ThuCapNhat.java')]);
let gets = [], cut = false;
const server = http.createServer((q, r) => { gets.push(path.basename(q.url)); const f = path.join(web, path.basename(q.url)); if (q.url.startsWith('/trong/') || !fs.existsSync(f)) { r.statusCode = 404; return r.end(); } const b = fs.readFileSync(f); if (cut && f.endsWith('.gz')) { r.writeHead(200, { 'Content-Length': b.length }); r.write(b.subarray(0, b.length >> 1)); return setTimeout(() => r.destroy(), 100); } r.end(b); });
await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${server.address().port}/`;
const open = (app, { bad = '-', from = [base] } = {}) => new Promise((ok, no) => { gets = []; execFile(path.join(jdk, 'java'), ['-Dfile.encoding=UTF-8', '-Dstdout.encoding=UTF-8', '-cp', tmp, 'ThuCapNhat', path.join(root, 'android/tanlua.keystore'), path.join(root, 'android/khoa.txt'), phone, String(app), bad, ...from], { encoding: 'utf8' }, (e, out) => (e ? no(e) : ok(out.split('|')))); });
const ban = path.join(web, 'ban.txt'), gz = path.join(web, 'game.gz'), clean = () => assert.deepEqual(fs.readdirSync(phone).filter((f) => f.startsWith('dang-tai')), []);
try {
  fs.mkdirSync(web); assert.deepEqual(await open(100), ['0', '0', '']); // chưa có gì trên mạng
  pack('bản một trăm lẻ một', 101, web); assert.deepEqual(await open(100), ['101', '101', 'bản một trăm lẻ một']); clean();
  assert.deepEqual(await open(100), ['0', '101', 'bản một trăm lẻ một']); assert.deepEqual(gets, ['ban.txt']); // không tải lại bản đã có
  assert.equal((await open(100, { from: ['http://127.0.0.1:9/'] }))[1], '101'); // mất mạng vẫn chơi bản đã tải
  pack('bản cũ', 99, web); assert.deepEqual((await open(100)).slice(0, 2), ['0', '101']); // không lùi bản
  pack('bản mới', 102, web); cut = true; assert.deepEqual((await open(100)).slice(0, 2), ['0', '101']); clean(); cut = false; // đứt giữa chừng
  const good = fs.readFileSync(ban, 'utf8'), file = fs.readFileSync(gz);
  fs.writeFileSync(ban, good.replace('102', '103')); assert.equal((await open(100))[0], '0'); assert.deepEqual(gets, ['ban.txt']); // sửa số bản: chữ ký không khớp
  fs.writeFileSync(ban, good); const fake = Buffer.from(file); fake[fake.length - 9] ^= 1; fs.writeFileSync(gz, fake); assert.deepEqual((await open(100)).slice(0, 2), ['0', '101']); clean(); // tráo file game
  fs.writeFileSync(gz, file); assert.deepEqual(await open(100, { from: [`${base}trong/`, base] }), ['102', '102', 'bản mới']); // chỗ đầu không có thì sang chỗ sau
  assert.deepEqual(await open(100, { bad: 'loi' }), ['0', '0', '']); // bản lỗi: quay về bản trong app, không tải lại
  pack('bản đã sửa', 104, web); assert.deepEqual(await open(100), ['104', '104', 'bản đã sửa']); assert.deepEqual((await open(200)).slice(0, 2), ['0', '0']); // cài app mới hơn thì dùng bản trong app
  console.log('Tự cập nhật OK.');
} finally { server.close(); fs.rmSync(tmp, { recursive: true, force: true }); }
