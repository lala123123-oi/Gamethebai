// Đóng gói dist/index.html thành app Android: npm run apk → TanLua.apk
import { execFileSync, spawnSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.dirname(here), out = path.join(here, 'out');
const sdk = process.env.ANDROID_HOME || 'D:/Android/Sdk';
const last = (dir) => path.join(sdk, dir, fs.readdirSync(path.join(sdk, dir)).sort((a, b) => a.localeCompare(b, 'en', { numeric: true })).pop());
const tools = last('build-tools'), jar = path.join(last('platforms'), 'android.jar');
const run = (cmd, ...args) => execFileSync(cmd, args, { stdio: ['ignore', 'inherit', 'inherit'], cwd: here });
// keytool, javac, jar nằm cạnh java thật; máy này không có sẵn chúng trong PATH
const jdk = path.join(spawnSync('java', ['-XshowSettings:properties', '-version'], { encoding: 'utf8' }).stderr.match(/java\.home = (.+)/)[1].trim(), 'bin');
const java = (lib, main, ...args) => run('java', '-cp', path.join(tools, 'lib', lib), main, ...args);

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'assets'), { recursive: true }); fs.mkdirSync(path.join(out, 'classes'));
fs.copyFileSync(path.join(root, 'dist/index.html'), path.join(out, 'assets/index.html'));
await import('./icon.mjs');

// Khóa ký: app mới chỉ cài đè lên app cũ được khi cùng khóa, nên chỉ tạo một lần
const key = path.join(here, 'tanlua.keystore'), pass = path.join(here, 'khoa.txt');
if (!fs.existsSync(key)) {
  fs.writeFileSync(pass, crypto.randomBytes(18).toString('hex'));
  run(path.join(jdk, 'keytool'), '-genkeypair', '-keystore', key, '-storepass:file', pass, '-alias', 'tanlua', '-keyalg', 'RSA', '-keysize', '2048', '-validity', '20000', '-dname', 'CN=Tan Lua');
}

const { code } = await import('./capnhat.mjs'); // app và bản cập nhật cùng số bản, nên người vừa cài không phải tải lại
const at = (f) => path.join(out, f);
run(path.join(tools, 'aapt2.exe'), 'compile', '--dir', 'res', '-o', at('res.zip'));
run(path.join(tools, 'aapt2.exe'), 'link', '-I', jar, '--manifest', 'AndroidManifest.xml', '-A', at('assets'), '--min-sdk-version', '26', '--target-sdk-version', '34', '--version-code', code, '--version-name', `1.${code}`, '-o', at('raw.apk'), at('res.zip'));
run(path.join(jdk, 'javac'), '-nowarn', '-Xlint:-options', '-encoding', 'utf-8', '-source', '8', '-target', '8', '-bootclasspath', jar, '-d', at('classes'), 'java/vn/tanlua/MainActivity.java', 'java/vn/tanlua/Updater.java');
const classes = fs.readdirSync(at('classes/vn/tanlua')).map((f) => at(`classes/vn/tanlua/${f}`));
java('d8.jar', 'com.android.tools.r8.D8', '--release', '--lib', jar, '--min-api', '26', '--output', out, ...classes);
run(path.join(jdk, 'jar'), 'uf', at('raw.apk'), '-C', out, 'classes.dex');
run(path.join(tools, 'zipalign.exe'), '-f', '4', at('raw.apk'), at('flat.apk'));
java('apksigner.jar', 'com.android.apksigner.ApkSignerTool', 'sign', '--ks', key, '--ks-pass', `file:${pass}`, '--out', path.join(root, 'TanLua.apk'), at('flat.apk'));
fs.rmSync(out, { recursive: true, force: true }); fs.rmSync(path.join(root, 'TanLua.apk.idsig'), { force: true });
console.log('Xong: TanLua.apk');
