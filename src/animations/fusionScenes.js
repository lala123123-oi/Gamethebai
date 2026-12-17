// Mười tuyệt kỹ của người hợp thể. Bộ đồ nghề k: xem godStage.js. Mỗi cảnh: dựng thế, một nhịp lặng, rồi hủy diệt.
// Hình khổng lồ cần nạp thêm cho mỗi cảnh ghi ở FUSION_KEYS trong assets/godArt.js
import { SIZE, TOP } from '../config.js';
import { animate, jagged, ring } from './fx.js';
import { gallop } from './stars.js';
import { TAU, aim, each, into, mix, out, part, polar, rand, rain, spinning, spray, steer, swarm } from './swarm.js';

const X = SIZE.w / 2, C = { x: X, y: 540 }, FOOT = 1014, WIDE = SIZE.w + 120, TALL = SIZE.h + 120;
const FIRE = [0xff4a14, 0xff9a2a, 0xffe08a];
const HIDE = (o) => o.setVisible(false);

// Đòn kết: khựng hình, hai lần nổ, sóng quét hết màn
function doom(k, at, color, color2 = 0xffffff) {
  k.play('doom'); k.cam.hold(190).ink(color, 110); k.flash(0xffffff, 0.75, 300); k.boom(at, 1.1, color);
  for (let i = 0; i < 4; i++) k.after(60 + i * 70, () => ring(k.scene, at, i % 2 ? color2 : color, 520 + i * 170, 620, 34 - i * 6));
  k.after(230, () => { k.shake(420, 0.02); k.cam.shock(at, 0.8, 700, 800); k.blossom(1.3); });
}
const shatter = (k, key, n, at, { w, tint, far = 1050, drop = 420, ms = 1150 }) => swarm(k.scene, key, n, ms, (q, i, o) => { const t = i * 2.4, r = 50 + far * out(q) * (0.3 + o.r1 * 0.8); o.setPosition(at.x + Math.cos(t) * r, at.y + Math.sin(t) * r + drop * q * q).setAngle(i * 37 + q * 700).setAlpha(1 - q * q); }, { w, tint });
// Nhịp lặng trước đòn: tối đi, máy quay siết lại
const hush = async (k, ms = 260) => { k.cam.mood(0.85, 0.9); await k.wait(ms); };
const pillars = (k, color, w = 150) => { for (const v of k.cards()) { const o = k.keep(k.scene.add.image(v.center.x, v.center.y + 120, 'beam').setOrigin(0.5, 1).setTint(color).setBlendMode('ADD').setDepth(1655).setDisplaySize(w, 1100)); k.to(o, { alpha: 0, displayWidth: 8 }, 620, 'Quad.in'); } };

export const FUSION_SCENES = {
  // Hai trăm thanh kiếm ghép thành một thanh kiếm cao bằng trời, bổ dọc xuống, bầu trời nứt làm đôi trôi sang hai bên
  async songkiem(k, A) {
    k.sky(0x2a7ad0, 0x9adcff); k.put('rays', X, 620, 1700, { depth: 1402, tint: 0xeaf8ff, alpha: 0.55 });
    const halves = [-1, 1].map((s) => { const g = k.keep(k.scene.add.graphics().setDepth(1403)); g.fillGradientStyle(0x020816, 0x020816, 0x1c4a8a, 0x1c4a8a, 1).fillRect(s < 0 ? -460 : X, TOP - 60, 460 + (s < 0 ? X : 0), TALL); return g; });
    k.form(610, { size: 0.66, gapY: 150 }); const me = A(X, FOOT, 270, 1650); k.play('build'); k.tremble(1800, 3);
    // Hình thanh kiếm mũi chúc xuống: lưỡi, chắn tay, chuôi
    const spot = (i) => { const u = (i * 0.618) % 1, s = (i * 0.377) % 1 - 0.5; return u < 0.72 ? { x: s * 118 * Math.min(1, (0.74 - u) * 7), y: 260 + u * 560 } : u < 0.86 ? { x: s * 350, y: 214 + (i % 3) * 18 } : { x: s * 44, y: 40 + ((u - 0.86) / 0.14) * 170 }; };
    const st = { fall: 0 }, host = swarm(k.scene, 'sword', 200, 2350, (q, i, o) => {
      const p = spot(i), t = out(part(q, o.r1 * 0.3, 0.34 + o.r1 * 0.3)), w = i * 0.7 + q * 5, from = { x: X + Math.cos(w) * 620, y: 540 + Math.sin(w) * 900 };
      steer(o, mix(from.x, X + p.x, t), mix(from.y, p.y - 100, t) + st.fall); if (t > 0.97) o.setAngle(180); o.setAlpha(q > 0.93 ? 0 : 1);
    }, { w: [20, 30], tint: [0x8ad4ff, 0xffffff, 0x4a9aff] });
    await k.wait(1480); const big = k.put('voidsword', X, 330, 10, { depth: 1705, h: 1080, tint: 0xcfeaff, add: true, alpha: 0, flipY: true }); k.to(big, { alpha: 1 }, 240); k.glow({ x: X, y: 360 }, 0x6ac0ff, 1200, 520, 1640); await hush(k, 330);
    k.to(big, { y: -20 }, 150); await k.wait(160); k.play('beat'); k.to(st, { fall: 760 }, 130, 'Expo.in'); await k.to(big, { y: 900 }, 130, 'Expo.in');
    const split = k.keep(k.scene.add.rectangle(X, 560, 10, TALL + 200, 0xffffff).setDepth(1720).setBlendMode('ADD')); k.to(split, { displayWidth: 320, alpha: 0 }, 420, 'Cubic.out');
    halves.forEach((g, i) => k.to(g, { x: i ? 300 : -300 }, 900, 'Expo.out')); k.to(me, { alpha: 0 }, 120); if (me.wings) k.to(me.wings, { alpha: 0 }, 120);
    doom(k, { x: X, y: 620 }, 0x3aa8ff); for (let i = 0; i < 12; i++) jagged(k.scene, { x: X, y: 60 + i * 90 }, { x: X + (i % 2 ? 1 : -1) * rand(200, 420), y: 60 + i * 90 + rand(-120, 120) }, 0x8ad4ff, { width: 8, jitter: 40, hold: 300, fade: 260, depth: 1722 });
    k.to(big, { alpha: 0 }, 500); shatter(k, 'blade', 70, { x: X, y: 690 }, { w: [16, 30], tint: [0x8ad4ff, 0xffffff] }); await host;
  },

  // Ba mươi sáu quả chuông treo thành mạn đà la, ngân dần từ trong ra; chuông trút xuống như thiên thạch, trụ đá dựng ngược từ dưới lên kẹp lại
  async chungco(k, A) {
    k.sky(0x120604, 0x7a3a0a); const rays = k.put('rays', X, 420, 1700, { depth: 1402, tint: 0xffb04a, add: true, alpha: 0.25 }); k.scene.tweens.add({ targets: rays, angle: 90, duration: 6000 });
    k.put('seal-mountain', X, 420, 900, { depth: 1403, tint: 0xff8a1a, add: true, alpha: 0.3 }); k.form(760, { size: 0.66, gapX: 190, gapY: 156 }); A(X, 640, 500, 1412); k.play('build');
    const bells = [[6, 150], [12, 252], [18, 350]].flatMap(([n, r], row) => each(n, (i) => ({ o: k.put('bell', X, 400, 54 + row * 12, { depth: 1405 + row, alpha: 0 }), r, row, t: (i / n) * TAU }))), st = { a: 0, on: 0 };
    const draw = () => bells.forEach(({ o, r, row, t }) => { const p = polar({ x: X, y: 400 }, t + st.a * (row % 2 ? -1 : 1), r * (2 - st.on)); o.setPosition(p.x, p.y).setAlpha(st.on); });
    await k.scene.tweens.add({ targets: st, on: 1, a: 0.5, duration: 620, ease: 'Cubic.out', onUpdate: draw }) && await k.wait(640);
    for (let i = 0; i < 4; i++) { k.play('beat'); k.shake(150, 0.008 + i * 0.004); for (const { o, row } of bells) if (row === i % 3 || i === 3) { k.to(o, { angle: i % 2 ? 24 : -24 }, 90); k.after(95, () => k.to(o, { angle: 0 }, 160, 'Back.out')); } each(3, (j) => k.after(j * 50, () => ring(k.scene, { x: X, y: 400 }, j % 2 ? 0xffe890 : 0xffa41e, 300 + i * 120 + j * 60, 460, 16))); k.tremble(200, 3 + i); await k.wait(230 - i * 22); }
    await hush(k, 220);
    bells.forEach(({ o }, i) => k.after(i * 13, () => { const p = { x: rand(40, 680), y: rand(640, 900) }; o.setDepth(1660); k.to(o, { x: p.x, y: p.y, scaleX: o.k0 * 2.1, scaleY: o.k1 * 2.1, angle: rand(-30, 30) }, 240, 'Cubic.in').then(() => { HIDE(o); k.ring(p, 0xffc04a, 150, 260, 10); if (i % 4 === 0) { k.play('beat'); k.shake(110, 0.014); } spray(k.scene, 'spark', p, 60, { speed: { min: 200, max: 620 }, scale: { start: 1.6, end: 0 }, tint: 0xffd890 }); }); }));
    await k.wait(640); each(9, (i) => { const o = k.put('rockfang', 30 + i * 82, 1500, 120, { depth: i % 2 ? 1652 : 1455, tint: i % 2 ? 0xc88a4a : 0x8a5a3a }); k.after(i * 14, () => k.to(o, { y: 960 - (i % 2) * 70 }, 170, 'Back.out')); }); await k.wait(170);
    doom(k, { x: X, y: 760 }, 0xffa41e, 0xfff0b0); shatter(k, 'rock', 60, { x: X, y: 760 }, { w: [40, 130], tint: [0xffd060, 0xa86a2a, 0xfff0b0] });
  },

  // Chín mặt trời mọc thành vòm trên đầu ma đế rồi rơi từng quả một; quả cuối cùng to bằng nửa màn hình
  async phuongma(k, A) {
    k.sky(0x180206, 0xd04a0a); k.form(800, { size: 0.64, gapX: 186, gapY: 150 }); A(X, 760, 560, 1412); k.play('build'); k.shake(1200, 0.005);
    for (const [y, f] of [[1010, false], [1120, true]]) { const o = k.put('firesea', X, y, 1100, { depth: y > 1050 ? 1650 : 1414, flipX: f }); k.loop(o, { scaleY: o.k1 * 1.35 }, 340); }
    k.weather('spark', { y: 1150, speedY: { min: -900, max: -300 }, lifespan: 1600, frequency: 8, scale: { start: 1.8, end: 0 }, tint: k.t.colors, blendMode: 'ADD' });
    const suns = each(9, (i) => { const p = polar({ x: X, y: 560 }, Math.PI + ((i + 0.5) / 9) * Math.PI, i === 4 ? 420 : 400, 1.05), o = k.put('sunwheel', p.x, 1200, i === 4 ? 190 : 138, { depth: 1409 }); k.after(Math.abs(i - 4) * 90, () => { k.to(o, { y: p.y }, 480, 'Back.out'); k.glow(p, 0xffa03a, 300, 500, 1408); }); k.scene.tweens.add({ targets: o, angle: 360, duration: 2600, repeat: -1 }); return o; });
    await k.wait(980); k.flash(0xffb040, 0.35, 300);
    for (const [n, i] of [0, 8, 1, 7, 2, 6, 3, 5].entries()) { // tám quả nhỏ thay nhau rơi, mỗi lúc một dồn
      const o = suns[i].setDepth(1662), list = k.cards(), at = list.length ? list[n % list.length].center : C;
      k.to(o, { x: at.x, y: at.y, scaleX: o.k0 * 1.9, scaleY: o.k1 * 1.9 }, 210, 'Cubic.in').then(() => { HIDE(o); k.play('beat'); k.shake(130, 0.016); k.glow(at, 0xff7a1a, 480, 320, 1663); k.ring(at, 0xffe08a, 260, 320, 18); spray(k.scene, 'fx-flame', at, 80, { speed: { min: 200, max: 800 }, scale: { start: 1.1, end: 0 }, tint: k.t.colors, rotate: spinning, quantity: 4 }); });
      await k.wait(170 - n * 10);
    }
    await hush(k, 260); const last = suns[4].setDepth(1700); k.to(last, { x: X, y: 240, scaleX: 1.15, scaleY: 1.15 }, 300, 'Back.out'); await k.wait(360);
    await k.to(last, { y: 800, scaleX: 1.9, scaleY: 1.9 }, 190, 'Expo.in'); k.to(last, { scaleX: 3.4, scaleY: 3.4, alpha: 0 }, 520); doom(k, { x: X, y: 800 }, 0xff5a14, 0xffe08a); pillars(k, 0xff8a2a, 190);
    shatter(k, 'phfeather', 70, { x: X, y: 800 }, { w: [30, 50] }); await k.wait(250);
  },

  // Kim độc kéo tơ dệt thành tấm lưới kín trời, mắt độc mở ở từng nút lưới; lưới siết các thẻ vào giữa rồi tơ cắt ngang dọc
  async vanco(k, A) {
    k.sky(0x010604, 0x0e3a1a); k.put('venomring', X, 520, 1000, { depth: 1403, add: true, alpha: 0.35 }); k.form(560, { size: 0.68, gapX: 220, gapY: 190 }); A(X, 1010, 420, 1412).setAlpha(0.95); k.play('build');
    const web = k.keep(k.scene.add.graphics().setDepth(1640)), N = 12, st = { grow: 0, r: 1 }, nodes = each(5, (j) => each(N, (i) => ({ i, r: 110 + j * 105 }))).flat(), at = (i, r) => polar(C, (i / N) * TAU, r * st.r);
    const draw = () => { web.clear(); for (const [w, color, a] of [[7, 0x6aff2a, 0.28], [2.4, 0xeaffc8, 0.95]]) { web.lineStyle(w, color, a); for (let i = 0; i < N; i++) { const L = 900 * part(st.grow, (i / N) * 0.35, (i / N) * 0.35 + 0.25), p = polar(C, (i / N) * TAU, L); web.lineBetween(C.x, C.y, p.x, p.y); } each(5, (j) => { const n = Math.floor(N * part(st.grow, 0.35 + j * 0.1, 0.55 + j * 0.1) + 0.001); for (let i = 0; i < n; i++) { const p = at(i, 110 + j * 105), q = at(i + 1, 110 + j * 105); web.lineBetween(p.x, p.y, q.x, q.y); } }); } };
    const pins = swarm(k.scene, 'needle', 48, 1250, (q, i, o) => { const j = i % 5, p = part(q, 0.3 + j * 0.1, 0.55 + j * 0.1), a = p * TAU + (i >> 3) * 0.16, t = polar(C, a, 110 + j * 105); steer(o, t.x, t.y); o.setAlpha(p > 0 && p < 1 ? 1 : 0); }, { w: [16, 22], tint: [0xc8ff9a, 0xc8a0ff] });
    k.to(st, { grow: 1 }, 1250, 'Linear'); k.every(16, draw); await pins;
    const eyes = nodes.filter((_, i) => i % 2 === 0).map(({ i, r }, n) => { const p = at(i, r), o = k.put('venommark', p.x, p.y, 54, { depth: 1642, alpha: 0 }); o.node = { i, r }; k.after(n * 9, () => k.to(o, { alpha: 1 }, 100)); return o; }); k.play('beat'); await k.wait(360);
    for (let i = 1; i <= 3; i++) { k.play('beat'); k.shake(110, 0.01); k.tremble(150, 5); k.to(st, { r: 1 - i * 0.2 }, 150, 'Back.out'); k.form(560, { dur: 140, size: 0.68 - i * 0.06, gapX: 220 - i * 42, gapY: 190 - i * 30 }); eyes.forEach((o) => { const p = polar(C, (o.node.i / N) * TAU, o.node.r * (1 - i * 0.2)); k.to(o, { x: p.x, y: p.y }, 150, 'Back.out'); }); await k.wait(250); }
    await hush(k, 240); eyes.forEach((o) => k.to(o, { alpha: 0 }, 160)); web.setVisible(false);
    for (let i = 0; i < 9; i++) k.after(i * 26, () => { const a = (i / 9) * Math.PI, p = polar(C, a, 900), q = polar(C, a + Math.PI, 900); k.beam(p, q, i % 2 ? 0xb06aff : 0x7aff2a, 9, 420, 1690); }); k.play('beat'); await k.wait(250);
    k.form(560, { dur: 200, size: 0.8, gapX: 206, gapY: 180 }); doom(k, C, 0x6aff2a, 0xb06aff); swarm(k.scene, 'viper', 12, 1000, (q, i, o) => { const a = (i / 12) * TAU + q, p = polar(C, a, 80 + 900 * out(q)); steer(o, p.x, p.y); o.setAlpha(1 - q * q); }, { w: [60, 90] }); shatter(k, 'skull', 40, C, { w: [36, 70], tint: [0xb8ff6a, 0xc88aff], drop: -200 });
  },

  // Bóng sói nuốt dần vầng trăng tới khi chỉ còn vành sáng; trong bóng tối từng cặp mắt mở ra, rồi nghìn lưỡi nguyệt quét ngang
  async langnguyet(k, A) {
    k.sky(0x050822, 0x2a4a9a); const at = { x: X, y: 360 }, moon = k.put('fullmoon', at.x, at.y, 560, { depth: 1406 }); k.put('snowgraves', X, 960, 1050, { depth: 1409, tint: 0x0a1230 }); k.form(800, { size: 0.66, gapX: 190, gapY: 154 }); const me = A(X, 640, 420, 1412); k.play('build');
    k.glow(at, 0xfff0b0, 1100, 900, 1404); await k.wait(420);
    const dark = k.keep(k.scene.add.circle(at.x + 620, at.y, 276, 0x05060f).setDepth(1407)), corona = k.keep(k.scene.add.image(at.x, at.y, 'glow').setTint(0xffc83a).setBlendMode('ADD').setDisplaySize(900, 900).setDepth(1405).setAlpha(0));
    for (let i = 0; i < 4; i++) { k.play('beat'); k.shake(140, 0.01 + i * 0.003); await k.to(dark, { x: at.x + 620 * (1 - (i + 1) / 4) }, 190, 'Back.out'); moon.setTint([0xe8e0ff, 0xb8a8e0, 0x8a6ab0, 0x40203a][i]); await k.wait(50); }
    // Nhật thực: tối hẳn, chỉ còn vành sáng và những đôi mắt
    const night = k.keep(k.scene.add.rectangle(-60, TOP - 60, WIDE, TALL, 0x000005, 0).setOrigin(0).setDepth(1404.5)); k.to(night, { fillAlpha: 0.82 }, 160); k.to(corona, { alpha: 1 }, 200); me.setTint(0x5a5a8a); k.cam.mood(0.8, 0.8);
    const rim = k.keep(k.scene.add.graphics().setDepth(1408).setBlendMode('ADD')); for (const [w, c, a] of [[26, 0xff9a2a, 0.35], [10, 0xffd87a, 0.9], [4, 0xffffff, 1]]) rim.lineStyle(w, c, a).strokeCircle(at.x, at.y, 278);
    each(9, (i) => k.after(i * 45, () => { const o = k.put('eyes', 70 + ((i * 263) % 580), 170 + ((i * 197) % 480), 90 + (i % 3) * 26, { depth: 1411, tint: i % 2 ? 0xffd04a : 0xa8d8ff, add: true, alpha: 0 }); k.to(o, { alpha: 1 }, 90); })); await k.wait(620);
    const pack = swarm(k.scene, 'starwolf', 12, 900, (q, i, o) => { const s = i % 2 ? 1 : -1, u = part(q, i * 0.03, i * 0.03 + 0.64); gallop(o, X - s * mix(620, -620, u), 640 + (i % 4) * 100, q * 50 + i, s, o.size, 26); o.setAlpha(u > 0 && u < 1 ? 1 : 0); }, { w: [230, 330], add: true });
    k.play('beat'); await k.wait(260);
    const scythe = swarm(k.scene, 'crescent2', 150, 1000, (q, i, o) => { const s = i % 2 ? 1 : -1, row = (i >> 1) % 5, u = part(q, (i / 150) * 0.45, (i / 150) * 0.45 + 0.5); o.setPosition(X - s * mix(560, -560, u), 590 + row * 100 + Math.sin(u * Math.PI) * -70 * s).setAngle(q * 1400 + i * 40).setAlpha(u > 0 && u < 1 ? 1 : 0); }, { w: [30, 64], tint: [0xfff0b0, 0xa8d8ff, 0xffffff] });
    each(6, (i) => k.after(i * 85, () => { k.shake(90, 0.012); k.slash({ x: X, y: 620 + (i % 4) * 110 }, (i % 2 ? 1 : -1) * 10, i % 2 ? 0xffe08a : 0xa8d8ff, { size: 1300, bow: 60, width: 34, dur: 280 }); })); await k.wait(760);
    doom(k, { x: X, y: 790 }, 0xffc83a, 0x8ac8ff); k.to(dark, { scale: 0, alpha: 0 }, 300); moon.clearTint(); k.to(night, { fillAlpha: 0 }, 300); me.clearTint(); shatter(k, 'crescent2', 60, { x: X, y: 790 }, { w: [26, 60], tint: [0xfff0b0, 0xa8d8ff] }); await scythe; await pack;
  },

  // Xoáy nước khổng lồ cuốn cả sân, cá voi bơi vòng quanh; tâm xoáy đông lại thành bông băng rồi nở bung gai băng khắp màn
  async banghai(k, A) {
    k.sky(0x010c1a, 0x0c4a7a); const pool = k.put('vortex', X, 600, 1250, { depth: 1403 }); pool.setScale(pool.k0, pool.k1 * 1.1); const turn = k.scene.tweens.add({ targets: pool, angle: 1080, duration: 4200, ease: 'Quad.in' });
    const me = A(X, 470, 380, 1655), fog = k.put('icelotus', X, 440, 440, { depth: 1656 }), cards = k.cards(), n = Math.max(1, cards.length), st = { a: 0, r: 250 }; k.form(600, { size: 0.6 }); k.play('build');
    const spinCards = () => cards.forEach((v, i) => { if (v.dead || st.off) return; const p = polar({ x: X, y: 640 }, st.a + (i / n) * TAU, st.r, 0.8); v.root.setPosition(p.x, p.y).setAngle(Math.sin(st.a * 2 + i) * 14); });
    const whales = swarm(k.scene, 'whale', 7, 2100, (q, i, o) => { const s = i / 7, a = s * TAU + q * 7, r = mix(520, 120, into(q)) * (0.8 + (i % 2) * 0.25), p = polar({ x: X, y: 620 }, a, r, 0.85); o.setPosition(p.x, p.y).setFlipX(Math.sin(a) < 0).setAngle(Math.cos(a) * 24).setScale(o.size * (1 - 0.4 * q)).setAlpha(Math.min(1, q * 5, (1 - q) * 6)); }, { w: [170, 260], tint: [0x1a4a7a, 0x2a6aa0], depth: 1420 });
    spray(k.scene, 'fx-drop', { x: X, y: 620 }, 1900, { speed: { min: 400, max: 1000 }, scale: { start: 0.35, end: 0.05 }, quantity: 2, tint: 0xa8e0ff }, 1430); each(4, (i) => k.after(i * 420, () => { k.play('beat'); k.shake(260, 0.007 + i * 0.002); }));
    const grow = (n, long, depth) => each(n, (i) => { const a = (i / n) * TAU + long, o = k.put('icepetal5', 360 + Math.cos(a) * 20, 640 + Math.sin(a) * 20, 96 + (i % 3) * 34, { depth: depth + (i % 4) * 0.2, angle: aim(Math.cos(a), Math.sin(a)), origin: [0.5, 1], tint: [0xffffff, 0xa8e4ff, 0x6ac4ff][i % 3] }), h = o.k1 * long * (0.85 + (i % 3) * 0.2); o.setScale(o.k0, 0.01); k.after((i * 7) % 60, () => k.to(o, { scaleY: h }, 200, 'Expo.out')); return o; }); // gai băng mọc ra mọi phía từ tâm xoáy
    k.every(16, spinCards); await k.scene.tweens.add({ targets: st, a: 13, duration: 2000, ease: 'Quad.in' }) && k.to(st, { r: 130 }, 2000, 'Quad.in'); await whales;
    // Tuyệt đối linh độ: mọi thứ đứng khựng
    turn.stop(); st.off = true; pool.setTint(0xbfeaff); k.play('freeze'); k.flash(0xffffff, 1, 520); const frost = k.keep(k.scene.add.rectangle(-60, TOP - 60, WIDE, TALL, 0xcdf2ff, 0.5).setOrigin(0).setDepth(1404)); k.to(frost, { fillAlpha: 0.28 }, 500); k.cam.mood(0.1, 1); me.setTint(0xd8f4ff);
    const heart = { x: X, y: 640 }; fog.setTint(0xffffff); const bud = grow(14, 0.5, 1650); k.glow(heart, 0xc8f4ff, 500, 700, 1649); await k.wait(620);
    k.play('crack'); const spikes = [...grow(24, 2.3, 1646), ...grow(18, 1.5, 1652)]; k.shake(260, 0.02); await k.wait(360);
    [...spikes, ...bud].forEach(HIDE); frost.setVisible(false); k.form(640, { size: 0.82 }); doom(k, heart, 0x2ab0ff, 0xe8fbff); shatter(k, 'iceblock', 34, heart, { w: [60, 170] }); shatter(k, 'icepetal', 80, heart, { w: [26, 70], far: 1300 });
  },

  // Đóa sen nghìn cánh nở từng lớp quanh quân địch, khép lại thành nụ, ép một nhịp rồi bung ra thành ánh sáng
  async songlien(k, A) {
    k.sky(0x2a0a2a, 0xffb8d0); k.put('ninelotus', X, 330, 900, { depth: 1403, add: true, alpha: 0.35 }); const rays = k.put('rays', X, 560, 1800, { depth: 1402, tint: 0xfff0d0, add: true, alpha: 0.3 }); k.scene.tweens.add({ targets: rays, angle: 80, duration: 6000 });
    A(X, 640, 520, 1410); k.form(690, { size: 0.6, gapX: 150, gapY: 140 }); k.play('build'); const c = { x: X, y: 690 };
    const petals = [[16, 1.1, 1412], [12, 0.85, 1414], [10, 0.62, 1416]].flatMap(([n, h, depth], row) => each(n, (i) => { const a = (i / n) * 360 + row * 13, o = k.put('budpetal', c.x, c.y, 150, { depth: depth + (i % 2) * 0.5, angle: a, origin: [0.5, 1], tint: [0xffffff, 0xffd0e4, 0xc8ffe0][row] }).setScale(0.01); o.full = h; o.home = a; k.after(row * 230 + i * 16, () => k.to(o, { scaleX: o.k0 * h * 1.3, scaleY: o.k1 * h }, 380, 'Back.out')); return o; }));
    each(3, (i) => k.after(i * 230, () => { k.play('beat'); ring(k.scene, c, i % 2 ? 0x8affc8 : 0xff9ac0, 300 + i * 120, 520, 18); }));
    const dance = swarm(k.scene, 'jadefly', 40, 2000, (q, i, o) => { const a = i * 0.9 + q * 6, p = polar(c, a, 200 + (i % 5) * 60, 0.9); o.setPosition(p.x, p.y + Math.sin(q * 20 + i) * 14).setAngle(Math.cos(a) * 40).setAlpha(Math.min(1, q * 5, (1 - q) * 5)); }, { w: [30, 48] }); await k.wait(1150);
    // Khép: mọi cánh dựng đứng lên trước thẻ
    k.play('close'); petals.forEach((o, i) => { o.setDepth(1640 + (i % 9) * 0.1); const lean = Math.sin(o.home / 57.3) * 34; k.to(o, { angle: o.home > 180 ? 360 + lean : lean, y: 960, scaleX: o.k0 * 1.15, scaleY: o.k1 * 0.95 }, 420, 'Cubic.in'); }); k.tremble(700, 6); await k.wait(450); k.shake(200, 0.016); await hush(k, 380);
    for (let i = 0; i < 6; i++) { petals.forEach((o) => { o.x = X + (i % 2 ? 7 : -7); }); k.glow({ x: X, y: 700 }, 0xfff0c0, 300 + i * 110, 120, 1650); await k.wait(40); }
    petals.forEach((o) => k.to(o, { x: X + Math.sin(o.home / 57.3) * 900, y: 700 - Math.cos(o.home / 57.3) * 1100, angle: o.home + 200, alpha: 0 }, 720, 'Cubic.out')); k.form(690, { size: 0.82 }); doom(k, c, 0xff5a92, 0x9affd0); pillars(k, 0xfff0d8, 150); shatter(k, 'petal', 90, c, { w: [18, 40], tint: [0xff7aa8, 0xffffff, 0x8affc8], drop: -260 }); await dance;
  },

  // Dải ngân hà bằng kiếm quay rồi sụp vào một điểm sáng; tắt hết; một vệt mảnh lướt qua màn hình; sau đó mọi thứ mới đứt ra
  async luongnghi(k, A) {
    const c = { x: X, y: 440 };
    k.sky(0x04030c, 0x2a2260); k.put('galaxy', X, c.y, 1300, { depth: 1402, alpha: 0.5 }); k.form(c.y, { size: 0.66, gapX: 176, gapY: 160 }); const me = A(X, FOOT, 340, 1655); k.play('build');
    const N = 260, spiral = swarm(k.scene, 'sword', N, 2100, (q, i, o) => {
      const arm = i % 4, j = Math.floor(i / 4) / (N / 4), sink = into(part(q, 0.5, 0.97 - (1 - j) * 0.12)), r = mix(90 + j * 560, 0, sink), a = (arm / 4) * TAU + j * 3.4 + q * q * 13, p = polar(c, a, r + (o.r1 - 0.5) * 60 * (1 - sink));
      steer(o, p.x, p.y); o.setAlpha(Math.min(1, q * 8 - j * 2) * (sink >= 1 ? 0 : 1)).setScale(o.size * (0.5 + j * 0.8) * (1 - 0.6 * sink));
    }, { w: [22, 34], tint: [0xffffff, 0x9a7aff, 0xd0c4ff, 0x4a3aa0] });
    k.cam.shock(c, 0.3, 900, 900); each(4, (i) => k.after(950 + i * 240, () => { k.play('beat'); k.shake(130, 0.006 + i * 0.004); ring(k.scene, c, 0x9a7aff, 620 - i * 130, 240, 12); })); k.tremble(1900, 4); await spiral;
    const black = k.keep(k.scene.add.rectangle(-60, TOP - 60, WIDE, TALL, 0x000000).setOrigin(0).setDepth(1700)), dot = k.keep(k.scene.add.circle(c.x, c.y, 5, 0xffffff).setDepth(1702)); k.to(dot, { scale: 2.2 }, 260); await k.wait(430);
    k.play('cut'); const line = k.keep(k.scene.add.rectangle(c.x, c.y, 1800, 5, 0xffffff).setDepth(1702).setAngle(-24).setScale(0, 1)); await k.to(line, { scaleX: 1 }, 70, 'Linear'); dot.setVisible(false); await k.wait(360);
    // Màn đen trượt ra theo vết cắt
    HIDE(black); const cuts = [-1, 1].map((s) => { const g = k.keep(k.scene.add.graphics().setDepth(1701)); g.fillStyle(0x0a0618, 1).fillPoints([[-200, c.y + 250], [920, c.y - 249], [920, c.y + s * 1400], [-200, c.y + s * 1400]].map(([x, y]) => ({ x, y })), true); return g; });
    cuts.forEach((g, i) => k.to(g, { x: i ? -320 : 320, y: i ? 1250 : -1250 }, 620, 'Expo.in')); k.to(line, { scaleY: 30, alpha: 0 }, 620, 'Expo.in'); await k.wait(440);
    doom(k, c, 0x8a5aff); for (const deg of [-24, -22, -26]) k.slash(c, deg, deg === -24 ? 0xffffff : 0x9a7aff, { size: 1700, bow: 6, width: 60, dur: 620 }); shatter(k, 'sword', 80, c, { w: [18, 34], tint: [0xffffff, 0x9a7aff], far: 1300 }); me.setDepth(1655);
  },

  // Trang sổ sinh tử phủ kín trời; cây bút khổng lồ gạch ba nét ngang qua từng hàng tên; nét mực bắt lửa, thiêu cả trang giấy
  async machoa(k, A) {
    k.sky(0x1a0608, 0x6a1408); const book = k.put('deathbook', X, 520, 1120, { depth: 1404 }).setAngle(-90); book.setScale(book.k0 * 1.05, book.k1 * 0.98); k.form(470, { size: 0.74, gapX: 190, gapY: 200 }); A(X, FOOT, 300, 1655); k.play('build'); k.weather('fx-flame', { y: 1150, speedY: { min: -600, max: -200 }, lifespan: 1700, frequency: 45, scale: { start: 0.6, end: 0 }, alpha: 0.8, tint: FIRE }, 1645); await k.wait(560);
    const pen = k.put('brushpen', 900, 200, 120, { depth: 1695, h: 760, origin: [0.5, 0.97], angle: 24 }), marks = [];
    for (const [i, y] of [350, 480, 610].entries()) { // mỗi nét: bút kéo qua, mực đọng lại thành vệt to
      const s = i % 2 ? -1 : 1, from = X - s * 420, to = X + s * 420, tilt = (i - 1) * 44; pen.setPosition(from, y - tilt); k.play('beat'); k.shake(230, 0.01 + i * 0.004); let done = 0;
      await animate(k.scene, 250, (q) => { const u = 1 - (1 - q) ** 2, x = mix(from, to, u); pen.setPosition(x, y + mix(-tilt, tilt, u)).setAngle(s * 26); for (; done < u * 34; done++) { const p = done / 34; marks.push(k.put('splat', mix(from, to, p) + rand(-8, 8), y + mix(-tilt, tilt, p) + rand(-14, 14), rand(84, 128), { depth: 1670, angle: rand(0, 360), tint: 0x0a0406 })); } });
      k.cam.kick(0.04, { x: X, y }); await k.wait(90);
    }
    k.to(pen, { y: -700 }, 220, 'Cubic.in'); k.tremble(420, 4); await hush(k, 380); k.play('burn');
    marks.forEach((o, i) => k.after((i % 34) * 7, () => { o.setTint(i % 3 ? 0xff6a1a : 0xffe08a).setBlendMode('ADD'); if (i % 2 === 0) spray(k.scene, 'fx-flame', o, 200, { speedY: { min: -700, max: -200 }, speedX: { min: -80, max: 80 }, scale: { start: 1, end: 0 }, frequency: 22, quantity: 1, tint: FIRE }, 1680); })); k.to(book, { alpha: 0 }, 480); book.setTint(0xff8a4a); await k.wait(430);
    marks.forEach((o) => k.to(o, { scaleX: o.k0 * 2.2, scaleY: o.k1 * 0.2, alpha: 0 }, 320)); doom(k, { x: X, y: 480 }, 0xff3a14, 0xffc04a); for (const [i, y] of [350, 480, 610].entries()) k.slash({ x: X, y }, (i - 1) * 6, i % 2 ? 0xffd08a : 0xff4a1a, { size: 1400, bow: 14, width: 50, dur: 560 });
    const dragons = swarm(k.scene, 'dragonhead', 2, 1000, (q, i, o) => { const s = i ? 1 : -1; o.setPosition(X + s * mix(40, 520, out(q)), 540 - out(q) * 420).setFlipX(s > 0).setAlpha(1 - q * q).setScale(o.size * (1 + q)); }, { w: [260, 260], tint: [0x2a0a10, 0xff6a3a] }); await dragons;
  },

  // Nghìn lưỡi đao mọc lên từ biển máu, gợn sóng như rừng trước gió, rồi cuốn thành trụ lốc xoáy nghiền qua sân
  async huyetluyen(k, A) {
    k.sky(0x0a0002, 0x8a0a10); k.put('moon', X, 240, 420, { depth: 1402, tint: 0xff3a2a, alpha: 0.95 }); k.put('swordhill', X, 660, 1100, { depth: 1403, tint: 0x2a0408 }); k.form(600, { size: 0.72, gapX: 196, gapY: 176 }); const me = A(X, 420, 400, 1410); k.play('build');
    const sea = each(3, (i) => k.put('wave', X, 1080 - i * 120, 1300, { depth: 1655 - i * 120, tint: [0x7a0410, 0xa00c18, 0x5a0610][i], flipX: i % 2 === 1 })); sea.forEach((o, i) => k.loop(o, { x: X + (i % 2 ? 80 : -80), y: o.y - 26 }, 700 + i * 90));
    const N = 170, st = { twist: 0 }; let grind = null;
    const blades = swarm(k.scene, 'bigblade', N, 3300, (q, i, o) => {
      const row = i % 5, col = Math.floor(i / 5) / (N / 5), gx = -20 + col * 760 + (row % 2) * 12, up = out(part(q, 0.02 + col * 0.14 + row * 0.02, 0.16 + col * 0.14 + row * 0.02)), gy = 1060 - row * 78 + (1 - up) * 420 + Math.sin(col * 12 - q * 34) * 26 * up;
      const tw = part(q, 0.42, 0.6), j = i / N, a = j * TAU * 7 + q * 46, r = (70 + (1 - j) * 270) * (1 - 0.25 * Math.sin(q * 20)), f = Math.sin(a), cx = X + Math.sin(q * 16) * 60 * tw, u = tw * tw * (3 - 2 * tw), end = part(q, 0.9, 1);
      o.setPosition(mix(gx, cx + Math.cos(a) * r * (1 + end * 3), u), mix(gy, 1020 - (1 - j) * 900 + f * 26, u)).setAngle(mix(Math.sin(col * 12 - q * 34) * 12, 90 + Math.cos(a) * 30 + (f > 0 ? 0 : 180), u)).setAlpha(up * (1 - end)).setDepth(tw > 0.5 ? (f > 0 ? 1660 : 1440) : 1640 - row * 40).setScale(o.size * (tw > 0.5 ? 0.8 + 0.3 * f : 1));
    }, { w: [44, 62], tint: [0xffffff, 0xffb0a0, 0xd85a50] });
    k.shake(700, 0.007); await k.wait(1250); k.play('beat'); k.cam.mood(0.5, 0.6); k.to(me, { alpha: 0 }, 260); if (me.wings) k.to(me.wings, { alpha: 0 }, 260); await k.wait(420); k.tremble(1100, 8);
    grind = each(9, (i) => k.after(i * 115, () => { const list = k.cards(), v = list[i % Math.max(1, list.length)]; k.play('cut'); k.shake(110, 0.012); if (v) { k.slash(v.center, rand(-60, 60), i % 2 ? 0xffd0a0 : 0xff2a1a, { size: 420, bow: 40, width: 26 }); spray(k.scene, 'fx-drop', v.center, 60, { speed: { min: 200, max: 700 }, scale: { start: 0.7, end: 0 }, tint: 0xd01020, rotate: spinning }); } })); await k.wait(1120); await hush(k, 160);
    doom(k, { x: X, y: 600 }, 0xe01a14, 0xffc04a); for (const deg of [35, -35, 90]) k.slash({ x: X, y: 600 }, deg, 0xff4a2a, { size: 1500, bow: 20, width: 54, dur: 540 }); shatter(k, 'bigblade', 40, { x: X, y: 600 }, { w: [40, 70], far: 1300 }); shatter(k, 'drop', 70, { x: X, y: 600 }, { w: [16, 40], tint: [0xd01020, 0xff4a3a], drop: 700 }); await blades;
  },
};

// Chiêu chủ động: hai thứ binh khí của hai người bay chung một đội hình. at: chỗ chiến thần đứng
const pairSwarm = (k, [a, b], n, ms, step, cfg) => Promise.all([[a, 0], [b, 1]].map(([key, side]) => swarm(k.scene, key, n, ms, (q, i, o) => step(q, i, o, side), cfg[side])));
const target = (k, i) => { const list = k.cards(); return list.length ? list[i % list.length].center : C; };
const STRIKES = {
  // Xòe như đuôi công sau lưng rồi lần lượt phóng tới từng thẻ
  fan: (k, keys, cfg) => pairSwarm(k, keys, 26, 1500, (q, i, o, side) => { const s = side ? 1 : -1, a = -Math.PI / 2 + s * (0.06 + i * 0.062), on = out(part(q, i * 0.006, 0.25 + i * 0.006)), p = polar({ x: X, y: 900 }, a, on * (250 + (i % 2) * 90)), t = target(k, i + side * 3), u = into(part(q, 0.42 + i * 0.011, 0.62 + i * 0.011)); if (u) steer(o, mix(p.x, t.x, u), mix(p.y, t.y, u)); else o.setPosition(p.x, p.y).setAngle(aim(Math.cos(a), Math.sin(a))); o.setAlpha(u >= 1 ? 0 : on); }, cfg),
  // Hai vòng ngược chiều siết vào giữa
  ring: (k, keys, cfg) => pairSwarm(k, keys, 28, 1500, (q, i, o, side) => { const s = side ? 1 : -1, r = mix(760, side ? 330 : 420, out(part(q, 0, 0.3))) * (1 - into(part(q, 0.62, 0.8))), p = polar({ x: X, y: 400 }, (i / 28) * TAU + s * q * q * 6, r); o.setPosition(p.x, p.y).setAngle(aim(X - p.x, 400 - p.y)).setAlpha(q > 0.8 ? 0 : 1); }, cfg),
  // Trút chéo từ hai góc trên
  storm: (k, keys, cfg) => pairSwarm(k, keys, 46, 1500, (q, i, o, side) => { const s = side ? 1 : -1, t = target(k, i + side), u = part(q, 0.08 + o.r1 * 0.5, 0.36 + o.r1 * 0.5); steer(o, t.x + (o.r2 - 0.5) * 170 + s * mix(520, 0, u), mix(-180, t.y + (o.r3 - 0.5) * 120, u)); o.setAlpha(u > 0 && u < 1 ? 1 : 0); }, cfg),
  // Hai bức tường quét ngang đi qua nhau
  wall: (k, keys, cfg) => pairSwarm(k, keys, 40, 1400, (q, i, o, side) => { const s = side ? 1 : -1, row = i % 10, u = part(q, 0.06 + (i >> 3) * 0.05, 0.66 + (i >> 3) * 0.05); steer(o, X - s * mix(560, -600, into(u)), 180 + row * 66 + side * 30 + Math.sin(u * 6 + row) * 16); o.setAlpha(u > 0 && u < 1 ? 1 : 0); }, cfg),
  // Hai dải xoắn ốc dâng lên quanh các thẻ
  helix: (k, keys, cfg) => pairSwarm(k, keys, 44, 1600, (q, i, o, side) => { const p = part(q * 1.5 - (i / 44) * 0.5, 0, 1), h = p * TAU * 1.7 + side * Math.PI, f = Math.sin(h); o.setPosition(X + Math.cos(h) * 300, mix(1000, 60, p) + f * 40).setAngle(aim(-Math.sin(h), -0.8)).setAlpha(p > 0 && p < 1 ? 1 : 0).setDepth(f > 0 ? 1650 : 1440).setScale(o.size * (1 + 0.35 * f)); }, cfg),
};
const ARMS = {
  songkiem: ['fan', ['sword', 'moonsword'], [22, 30], [22, 30]], chungco: ['ring', ['bell', 'hammer'], [44, 60], [44, 60]], phuongma: ['storm', ['hellblade', 'phfeather'], [34, 48], [26, 40]], vanco: ['ring', ['soulneedle', 'plume'], [16, 22], [34, 46]], langnguyet: ['helix', ['crescent2', 'stararrow'], [40, 60], [22, 30]],
  banghai: ['wall', ['harpoon', 'frostblade'], [26, 34], [24, 32]], songlien: ['helix', ['petal', 'jadefly'], [24, 38], [38, 54]], luongnghi: ['fan', ['voidsword', 'whisk'], [36, 46], [34, 44]], machoa: ['wall', ['mablade', 'splat'], [46, 60], [70, 130]], huyetluyen: ['storm', ['bigblade', 'hammer'], [46, 62], [40, 56]],
};
export async function fusionActive(k, A, heal) {
  const [kind, keys, wa, wb] = ARMS[k.id], [c0, c1] = k.t.colors; k.sky(0x08050e, c0 === 0x2a0a14 ? 0x5a1010 : mixDark(c0)); k.put(k.t.seal, X, 400, 940, { depth: 1403, tint: c0, add: true, alpha: 0.4 }); k.put('rays', X, 400, 1500, { depth: 1402, tint: c1, add: true, alpha: 0.16 });
  k.form(400, { size: 0.78, gapY: 170 }); A(X, FOOT, 400, 1655); k.play('beat'); k.tremble(700, 4); const tint = keys.includes('splat') ? [0x1a0608, 0xe8301a] : undefined;
  const run = STRIKES[kind](k, keys, [{ w: wa }, { w: wb, tint }]); await k.wait(760); if (!heal) each(5, (i) => k.after(i * 75, () => { k.shake(90, 0.011); k.slash(target(k, i), i % 2 ? 50 : -50, i % 2 ? c1 : c0, { size: 420, bow: 40, width: 26 }); })); await k.wait(420);
  if (heal) { k.play('beat'); k.flash(0xfff0f4, 0.5, 400); pillars(k, 0xd8ffe8, 130); k.blossom(0.8); } else { k.play('doom'); k.cam.hold(110); k.boom({ x: X, y: 400 }, 0.8, c0); k.blossom(1.1); }
  await run;
}
const mixDark = (c) => (((c >> 16) * 0.35) << 16) | ((((c >> 8) & 255) * 0.35) << 8) | ((c & 255) * 0.35);
