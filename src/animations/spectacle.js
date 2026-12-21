// Lớp màu mè phủ lên mọi chiêu: trận pháp phát sáng, cột sáng, mưa cánh hoa...
// Mỗi tướng có bảng màu và hình hạt riêng trong THEMES, đổi ở đây là đổi cả chiêu lẫn tuyệt kỹ.
//   colors: [màu chính, màu phụ, màu điểm]; seal: vòng ấn dưới chân (sceneArt.js); shape: hình hạt, lấy từ fxArt.js; ink: vẽ đậm thay vì phát sáng; cut: góc chém lệch màn hình ở cú kết
import { SIZE, TOP } from '../config.js';
import { ultKey } from '../components/ultArt.js';
import { burst, dim, fadeOut, flash, glow, picture, ring, tween } from './fx.js';
import { SCENERY, openScenery } from './scenery.js';
import { lens } from './camera.js';

export const THEMES = {
  thietson: { colors: [0xff6a1e, 0xffc23c, 0xff2a1a], seal: 'seal-mountain', shape: 'flame' },
  thienco: { colors: [0x1ee0a8, 0xfff0a8, 0x8a5aff], seal: 'seal-plume', shape: 'pear', own: true },
  vanhac: { colors: [0x2ab8ff, 0xd8f8ff, 0x5affd0], seal: 'array', shape: 'blade', own: true, cut: 0 },
  thanhhuyen: { colors: [0x4a6eb0, 0xffffff, 0xffd86a], seal: 'seal-mist', shape: 'fish' },
  tuhu: { colors: [0x8a4aff, 0xe6dcff, 0x4a6aff], seal: 'seal-sword', shape: 'soul', own: true, cut: 90 },
  langtieu: { colors: [0x5a9aff, 0xeaf6ff, 0xa8c8ff], seal: 'seal-crescent', shape: 'crescent2', cut: -32 },
  macanh: { colors: [0xd01838, 0x2a0a14, 0xff5a6a], seal: 'seal-brush', shape: 'shard', ink: true, cut: -9 },
  voanh: { colors: [0x7ae01a, 0xe0ff8a, 0xa03aff], seal: 'seal-venom', shape: 'skull', cut: 24 },
  honglien: { colors: [0xff4a86, 0xffa6c8, 0xffd86a], seal: 'seal-petal', shape: 'petal', own: true },
  kinhngu: { colors: [0x1ab4ff, 0x5affe0, 0x3a6aff], seal: 'seal-wave', shape: 'drop' },
  dongnhan: { colors: [0xffb81e, 0xffe880, 0xff6a2a], seal: 'seal-coin', shape: 'coin' },
  bachhoa: { colors: [0xff4a1a, 0xffd02a, 0xff8a1a], seal: 'seal-gear', shape: 'flame' },
  nguyettam: { colors: [0x4ac0f8, 0xf0fcff, 0x9ab4ff], seal: 'seal-flake', shape: 'flake', cut: 45 },
  tinhtam: { colors: [0x2ad090, 0xd8ffe8, 0xffa8c0], seal: 'seal-bamboo', shape: 'jadefly', own: true },
  thienlang: { colors: [0xffc83a, 0xfff6d0, 0x4a7aff], seal: 'seal-wolf', shape: 'star' },
  daminh: { colors: [0xff3a12, 0xffb040, 0x9a0a1a], seal: 'seal-blaze', shape: 'flame' },
  hoalinh: { colors: [0xff6a1a, 0xffd860, 0xff3a5a], seal: 'seal-phoenix', shape: 'phfeather', own: true },
  xichhuyet: { colors: [0xe00c18, 0xff7a2a, 0x8a0410], seal: 'seal-fang', shape: 'shard', cut: -62 },
  diettuyet: { colors: [0x5ac8ff, 0xf0fbff, 0x8a9aff], seal: 'seal-icelotus', shape: 'icepetal', own: true, cut: -50 },
  phanthien: { colors: [0xe81a1a, 0xff8a2a, 0x7a2ae0], seal: 'seal-horn', shape: 'hellflame', own: true },
  cuuthu: { colors: [0xff5a1a, 0xffc060, 0xc81a08], seal: 'seal-blaze', shape: 'flame' }, // Boss
  huyetma: { colors: [0xff1a3a, 0xffb0b8, 0x5a0418], seal: 'seal-fang', shape: 'shard' }, // Boss sự kiện
};
const FIELD = { x: SIZE.w / 2, y: 558 };
const blend = (t) => (t.ink ? 'NORMAL' : 'ADD');

// Hạt mang hình riêng của tướng (cánh sen, lông quạ, giọt nước...)
const shapes = (scene, x, y, t, cfg) => scene.add.particles(x, y, `fx-${t.shape}`, { tint: t.own ? 0xffffff : t.colors, rotate: { start: 0, end: 360, random: true }, blendMode: t.own ? 'NORMAL' : blend(t), ...cfg }).setDepth(1580);
const later = (scene, ms, ...objs) => scene.time.delayedCall(ms, () => objs.forEach((o) => o.destroy()));

// Vòng ấn dưới chân, họa tiết riêng của tướng (t.seal), xoay ngược chiều. Trả về hàm để tắt đi.
function seal(scene, { x, y }, t, size, depth = 3, alpha = 1) {
  const rings = [[1, 0, 200], [0.62, 1, -260]].map(([k, i, turn]) => {
    const r = picture(scene, t.seal, x, y, size * k, depth).setTint(t.colors[i]).setBlendMode(blend(t)).setAlpha(0), full = r.scale;
    r.setScale(full * 0.3);
    scene.tweens.add({ targets: r, scale: full, alpha, duration: 260, ease: 'Back.out' });
    scene.tweens.add({ targets: r, angle: turn, duration: 2600 });
    return r;
  });
  return () => fadeOut(scene, rings, 320);
}

// Linh khí từ xung quanh hút về người ra chiêu
function absorb(scene, { x, y }, t, radius, dur) {
  const p = scene.add.particles(x, y, 'spark', {
    emitCallback: (q) => { const a = Math.random() * 6.283, r = radius * (0.7 + Math.random() * 0.5), s = 0.36; q.x = Math.cos(a) * r; q.y = Math.sin(a) * r; q.velocityX = -q.x / s; q.velocityY = -q.y / s; },
    lifespan: 360, frequency: 8, quantity: 2, scale: { start: 0.4, end: 1.5 }, tint: t.colors, blendMode: blend(t),
  }).setDepth(1590);
  scene.time.delayedCall(dur, () => p.stop());
  later(scene, dur + 400, p);
}

// Cột sáng dội xuống một thẻ
export function pillar(scene, { x, y }, t, width = 170) {
  [[width, t.colors[0], 0.85], [width * 0.6, t.colors[1], 0.9], [width * 0.22, 0xffffff, 1]].forEach(([w, tint, alpha]) => {
    const b = scene.add.image(x, y + 90, 'beam').setOrigin(0.5, 1).setTint(tint).setBlendMode('ADD').setDepth(1620).setAlpha(alpha).setDisplaySize(w, 620), full = b.scaleX;
    b.scaleX = 0;
    scene.tweens.add({ targets: b, scaleX: full, duration: 90, ease: 'Quad.out' });
    scene.tweens.add({ targets: b, scaleX: 0, alpha: 0, delay: 190, duration: 260, ease: 'Quad.in', onComplete: () => b.destroy() });
  });
}

// Nổ tung thành hạt màu và vòng sóng nhiều lớp
export function bloom(scene, c, t, power = 1) {
  const n = Math.round(12 * power), p = shapes(scene, c.x, c.y, t, { speed: { min: 140 * power, max: 400 * power }, lifespan: { min: 450, max: 850 }, scale: { start: (t.own ? 0.62 : 0.85) * power, end: 0 }, gravityY: 180, emitting: false });
  p.explode(n); later(scene, 900, p);
  burst(scene, c, t.colors, Math.round(26 * power), 1.1 * power);
  glow(scene, c, t.colors[0], 300 * power, 420, 1570);
  t.colors.forEach((color, i) => scene.time.delayedCall(i * 70, () => ring(scene, c, color, (110 + i * 40) * power, 420, 12)));
}

/* ---------- Chiêu chủ động ---------- */
export function openActive(scene, me, t) {
  const home = { x: me.home.x, y: me.home.y };
  glow(scene, home, t.colors[0], 520, 620, 2);
  absorb(scene, home, t, 190, 260);
  const light = dim(scene, 0x07040a, 0.55), off = seal(scene, home, t, 330);
  lens(scene).mood(0.28, 0.4).focus(home, 0.05, 260);
  return () => { light(); off(); lens(scene).mood(0, 0); };
}

// Dải tên chiêu quét ngang giữa sân
export function nameplate(scene, me, name, t, FONT) {
  const s = me.dir < 0 ? 1 : -1, x = SIZE.w / 2, box = scene.add.container(x - s * 760, FIELD.y).setDepth(1890), g = scene.add.graphics(), [a, b] = t.colors;
  g.fillGradientStyle(a, a, a, a, 0, 0.8, 0, 0.8).fillRect(-400, -36, 400, 72).fillGradientStyle(a, a, a, a, 0.8, 0, 0.8, 0).fillRect(0, -36, 400, 72);
  g.fillGradientStyle(0x0d0708, 0x0d0708, 0x0d0708, 0x0d0708, 0, 0.6, 0, 0.6).fillRect(-400, -30, 400, 60).fillGradientStyle(0x0d0708, 0x0d0708, 0x0d0708, 0x0d0708, 0.6, 0, 0.6, 0).fillRect(0, -30, 400, 60);
  for (const y of [-38, 35]) g.fillGradientStyle(b, b, b, b, 0, 1, 0, 1).fillRect(-340, y, 340, 3).fillGradientStyle(b, b, b, b, 1, 0, 1, 0).fillRect(0, y, 340, 3);
  box.add([g, scene.add.text(0, 0, name, FONT.title(46, '#fff6dc')).setOrigin(0.5).setStroke('#14090c', 8)]);
  scene.tweens.add({ targets: box, x, duration: 170, ease: 'Cubic.out' });
  scene.tweens.add({ targets: box, x: x + s * 40, duration: 420, delay: 170 });
  scene.tweens.add({ targets: box, x: x + s * 800, alpha: 0, duration: 180, delay: 590, ease: 'Cubic.in', onComplete: () => box.destroy() });
}

const center = (list) => ({ x: list.reduce((s, v) => s + v.center.x, 0) / list.length, y: list.reduce((s, v) => s + v.center.y, 0) / list.length });

export function landActive(scene, targets, t, id, heavy) {
  const one = targets.length === 1, c = center(targets);
  lens(scene).shock(c, one ? 0.9 : 0.75, 480, 460).kick(0.06, c);
  if (heavy) lens(scene).hold(50);
  for (const v of targets) bloom(scene, v.center, t, one ? 1.4 : 1);
  flash(scene, t.colors[0], 0.16, 200);
}

/* ---------- Tuyệt kỹ ---------- */
export function openUltimate(scene, id, me, targets, views) {
  const t = THEMES[id], leave = openScenery(scene, id, me, targets, views), own = seal(scene, me.home, t, 360, 6);
  absorb(scene, me.home, t, 320, 420);
  lens(scene).mood(0.5, 0.55).focus(me.home, 0.14, 380).blur(me.home, 0.5);
  return () => { own(); leave(); lens(scene).mood(0, 0); };
}

// Cú chốt của máy quay: một khung tranh mực, khựng hình, không gian méo đi. heavy: là đòn gây sát thương
export function strike(scene, targets, t, heavy = true) {
  const c = center(targets), cam = lens(scene);
  cam.shock(c, 1, 700, 900).kick(0.12, c).blur(c, heavy ? 0.8 : 0.35);
  scene.time.delayedCall(130, () => cam.shock(c, 0.6, 620, 620));
  if (!heavy) return;
  cam.ink(t.colors[0], 60).hold(120);
  if (t.cut !== undefined) cam.split(c, t.cut, 44, 170);
}

export function landUltimate(scene, targets, t, id, heavy) {
  const cam = scene.cameras.main, one = targets.length === 1;
  strike(scene, targets, t, heavy);
  flash(scene, t.colors[0], 0.34, 240); if (heavy) cam.shake(380, one ? 0.018 : 0.014);
  const finish = SCENERY[id].land ?? ((_, v) => pillar(scene, v.center, t, one ? 330 : 210));
  for (const v of targets) { finish(scene, v); bloom(scene, v.center, t, one ? 2 : 1.15); }
  const c = one ? targets[0].center : FIELD;
  t.colors.forEach((color, i) => scene.time.delayedCall(i * 90, () => ring(scene, c, color, 620, 620, 26)));
}

/* ---------- Băng giới thiệu tuyệt kỹ ---------- */
// Dải màu chéo màn hình, tướng hiện nửa người, tên chiêu chữ lớn (tướng đã tiến hóa dùng màn mở riêng trong godStage.js)
export async function splash(scene, unit, name, FONT) {
  const t = THEMES[unit.champ.id], left = unit.side === 'ally', s = left ? 1 : -1, [a, b, c] = t.colors;
  const shade = scene.add.rectangle(0, TOP, SIZE.w, SIZE.h, 0x0d0708, 0.66).setOrigin(0).setDepth(2900).setAlpha(0);
  const rays = picture(scene, 'rays', 360 - s * 170, 520, 1500, 2910).setTint(a).setBlendMode('ADD').setAlpha(0);
  const band = scene.add.container(-s * 950, 560).setDepth(3000).setAngle(-7 * s), g = scene.add.graphics();
  const from = left ? [a, 0x14090c] : [0x14090c, a];
  g.fillStyle(b).fillRect(-520, -138, 1040, 276).fillGradientStyle(from[0], from[1], from[0], from[1], 1).fillRect(-520, -128, 1040, 256).fillStyle(c, 1).fillRect(-520, 112, 1040, 5).fillRect(-520, -117, 1040, 3);
  const lines = Array.from({ length: 16 }, (_, i) => scene.add.rectangle(-s * 700, -116 + i * 15, 160 + Math.random() * 260, 2 + (i % 3) * 2, t.colors[i % 3], 0.75).setBlendMode('ADD'));
  // Tranh tuyệt kỹ nằm trong dải, mặt ở phía ngược với tên chiêu; phía tên chiêu phủ tối dần cho dễ đọc
  const art = scene.add.image(-s * 60, 0, ultKey(scene, unit.champ.id, unit.evo)).setFlipX(!left), k = 1120 / art.frame.width, cut = 226 / k, veil = scene.add.graphics();
  art.setScale(k).setY((0.5 - 0.42) * art.frame.height * k).setCrop(0, art.frame.height * 0.42 - cut / 2 - 2, art.frame.width, cut);
  veil.fillGradientStyle(0x0d0708, 0x0d0708, 0x0d0708, 0x0d0708, left ? 0 : 0.85, left ? 0.85 : 0, left ? 0 : 0.85, left ? 0.85 : 0).fillRect(-200, -114, 400, 226).fillStyle(0x0d0708, 0.85).fillRect(left ? 200 : -520, -114, 320, 226);
  band.add([g, art, veil, ...lines]);
  const tx = left ? 690 : 30, ox = left ? 1 : 0, fit = (o, w) => o.setScale(Math.min(1, w / o.width));
  const who = scene.add.text(tx + s * 300, 496 + (left ? 0 : 6), unit.champ.name, FONT.text(28, '#ffffff', true)).setOrigin(ox, 0.5).setStroke('#14090c', 6).setDepth(3020);
  const title = fit(scene.add.text(tx + s * 420, 556, name, FONT.title(66, '#fff6dc')).setOrigin(ox, 0.5).setDepth(3020).setShadow(0, 0, `#${a.toString(16).padStart(6, '0')}`, 18, true, true), 440);
  const motes = shapes(scene, 0, 0, t, { x: { min: 0, max: SIZE.w }, y: { min: 380, max: 740 }, speedX: { min: s * 120, max: s * 420 }, speedY: { min: -60, max: 60 }, lifespan: 700, frequency: 22, scale: { start: t.own ? 0.6 : 0.7, end: 0 } }).setDepth(3015);
  const move = (targets, x, delay, duration = 240) => scene.tweens.add({ targets, x, delay, duration, ease: 'Cubic.out' });
  scene.tweens.add({ targets: shade, alpha: 1, duration: 120 });
  scene.tweens.add({ targets: rays, alpha: 0.6, duration: 200 }); scene.tweens.add({ targets: rays, angle: 40 * s, duration: 1100 });
  lines.forEach((r, i) => scene.tweens.add({ targets: r, x: s * 800, duration: 380 + (i % 5) * 90, delay: 130 + i * 28 }));
  move(band, 360, 0, 200); move(who, tx, 140); move(title, tx, 180);
  scene.tweens.add({ targets: art, x: s * 6, duration: 1000 });
  await new Promise((done) => scene.time.delayedCall(860, done));
  motes.stop();
  flash(scene, a, 0.3, 220);
  await tween(scene, { targets: [shade, rays, band, who, title], alpha: 0, duration: 150 });
  [shade, rays, band, who, title].forEach((o) => o.destroy());
  later(scene, 700, motes);
}
