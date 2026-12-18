// Chiêu của Huyết Ma Giáo Chủ. Mỗi chiêu là nhiều vật nhỏ bay thành đội hình: chưởng ấn, huyết kiếm, giọt máu.
import { FONT, SIZE, TOP } from '../config.js';
import { play } from '../audio/sound.js';
import { lens } from './camera.js';
import { burst, dim, flash, glow, impact, ring, slash, tween, wait } from './fx.js';
import { THEMES, nameplate, pillar } from './spectacle.js';

const to = (scene, targets, cfg, duration, ease = 'Cubic.out') => tween(scene, { targets, ...cfg, duration, ease });
const RED = [0xff1a3a, 0xffd0d4, 0x8a0a1e];
// Chỗ huyết cầu trên tay trái của Giáo Chủ (tranh: tay giơ cao bên trái)
const orb = (me) => { const b = me.body, k = b.scaleY; return { x: b.x - 110 * k, y: b.y - 102 * k }; };
// Chưởng ấn nhỏ: bàn tay xòe năm ngón, viền sáng
function palm(scene, x, y, k = 1) {
  const g = scene.add.graphics({ x, y }).setDepth(1700).setScale(k);
  for (const [w, color, a] of [[1.25, 0xff1a3a, 0.35], [1, 0xff3a4a, 0.95], [0.55, 0xffe0e4, 1]]) {
    g.fillStyle(color, a).fillEllipse(0, 6 * w, 30 * w, 32 * w);
    for (const [fx, fy, len, tilt] of [[-13, -6, 20, -0.35], [-5, -12, 26, -0.1], [4, -12, 27, 0.08], [12, -8, 23, 0.3], [18, 8, 16, 1]]) {
      const ex = fx + Math.sin(tilt) * len * w, ey = fy - Math.cos(tilt) * len * w;
      g.lineStyle(7 * w, color, a).lineBetween(fx * w, fy * w, ex, ey);
    }
  }
  return g;
}
const drop = (scene, x, y, k = 1, depth = 1700) => {
  const g = scene.add.graphics({ x, y }).setDepth(depth).setScale(k);
  g.fillStyle(0xff1a3a, 0.4).fillCircle(0, 4, 12).fillStyle(0xff3a4a).fillTriangle(0, -14, 7, 4, -7, 4).fillCircle(0, 5, 7).fillStyle(0xffe0e4).fillCircle(-2, 3, 2.5);
  return g;
};
// Huyết kiếm nhỏ, mũi chĩa theo góc a (độ)
const blade = (scene, x, y, a, k = 0.5, depth = 1700) => scene.add.image(x, y, 'demon-blade').setDepth(depth).setAngle(a).setScale(k);

// Huyết Thủ Ấn: mỗi nhát một chuỗi năm chưởng ấn bay theo hình chữ V, nối đuôi nhau đập vào một người
async function palms(scene, { me, views, ev, show }) {
  const waves = [...new Set(ev.results.map((r) => r.wave ?? 0))];
  for (const w of waves) {
    const list = ev.results.filter((r) => (r.wave ?? 0) === w), foe = views.get((list.find((r) => r.uid !== me.uid) ?? list[0]).uid);
    if (!foe || foe === me) { await show(list); continue; }
    const from = orb(me), c = foe.center;
    play('huyetma.palm');
    glow(scene, from, 0xff2a3a, 160, 300, 1690);
    me.react(false);
    const flock = [0, -1, 1, -2, 2].map((s, i) => ({ s, i, g: palm(scene, from.x, from.y, 0.6) }));
    const dx = c.x - from.x, dy = c.y - from.y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len;
    await Promise.all(flock.map(async ({ s, i, g }) => {
      g.setAngle((Math.atan2(dy, dx) * 180) / Math.PI + 90);
      await to(scene, g, { x: from.x + nx * s * 36 - (dx / len) * Math.abs(s) * 30, y: from.y + ny * s * 36 - (dy / len) * Math.abs(s) * 30, scale: 0.9 }, 140);
      await wait(scene, 60 + i * 55);
      await to(scene, g, { x: c.x + nx * s * 14, y: c.y + ny * s * 10, scale: 1.2 }, 170, 'Quad.in');
      play('huyetma.hit'); impact(scene, g, 0xff3a4a, 70); burst(scene, g, RED, 8, 0.9); g.destroy();
    }));
    scene.cameras.main.shake(110, 0.006); lens(scene).shock(c, 0.35, 300, 260);
    await show(list); await wait(scene, 80);
  }
  await wait(scene, 140);
}

// Vạn Ma Triều Bái: huyết kiếm mọc thành hình quạt sau lưng Giáo Chủ, rồi trút xuống cả hàng thành từng đợt
async function blades(scene, { me, targets, ev, show, t }) {
  nameplate(scene, me, ev.name, t, FONT);
  const light = dim(scene, 0x0a0204, 0.5), b = me.body, top = b.y - 230 * b.scaleY, fan = [];
  play('huyetma.call');
  for (let i = 0; i < 24; i++) {
    const a = -80 + (160 * i) / 23, r = 260 + (i % 2) * 50, x = b.x + Math.sin((a * Math.PI) / 180) * r, y = top + 120 - Math.cos((a * Math.PI) / 180) * r * 0.55;
    const k = blade(scene, b.x, b.y - 100, a, 0.1, 1650).setAlpha(0);
    fan.push(k); scene.tweens.add({ targets: k, x, y, scale: 0.55, alpha: 1, delay: i * 22, duration: 220, ease: 'Back.out' });
    if (i % 4 === 0) scene.time.delayedCall(i * 22, () => play('huyetma.draw'));
  }
  await wait(scene, 24 * 22 + 260);
  // Mũi kiếm cùng quay về phía địch
  for (const k of fan) { const v = targets[fan.indexOf(k) % targets.length], c = v.center; scene.tweens.add({ targets: k, angle: (Math.atan2(c.y - k.y, c.x - k.x) * 180) / Math.PI + 90, duration: 200, ease: 'Quad.out' }); }
  await wait(scene, 260);
  play('huyetma.rain');
  lens(scene).mood(0.3, 0.3);
  await Promise.all(fan.map(async (k, i) => {
    const v = targets[i % targets.length], c = v.center, wave = Math.floor(i / targets.length);
    await wait(scene, wave * 70);
    await to(scene, k, { x: c.x + ((i * 29) % 70) - 35, y: c.y + ((i * 17) % 40) - 20 }, 150, 'Quad.in');
    impact(scene, k, 0xff3a4a, 54); burst(scene, k, RED, 5, 0.7);
    if (i % 3 === 0) play('huyetma.hit');
    // Kiếm cắm lại một lúc rồi tan
    scene.tweens.add({ targets: k, alpha: 0, delay: 260, duration: 260, onComplete: () => k.destroy() });
  }));
  for (const v of targets) { pillar(scene, v.center, t, 120); ring(scene, v.center, 0xff3a4a, 150, 360, 10); }
  scene.cameras.main.shake(260, 0.008);
  await show(ev.results);
  lens(scene).mood(0, 0); light();
  await wait(scene, 160);
}

// Huyết Hải Phệ Thiên: tranh Giáo Chủ chém ngang màn, trăng máu dâng, giọt máu bốc lên kết thành vòng ấn,
// vòng ấn vỡ thành mưa huyết kiếm cắm xuống cả đội, rồi sóng máu quét qua
async function sea(scene, { me, targets, ev, show, t }) {
  const D = 2900, all = [], add = (o, d = 0) => { all.push(o); return o.setDepth(D + d); }, cam = lens(scene);
  // Màn mở: tranh tuyệt kỹ lướt ngang, tên chiêu đóng xuống
  play('huyetma.call');
  const veil = add(scene.add.rectangle(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120, 0x0a0206).setOrigin(0)).setAlpha(0);
  await to(scene, veil, { alpha: 0.92 }, 160);
  const art = add(scene.add.image(360 + 900, 560, 'ult-huyetma'), 1), w = 900 / art.width; art.setScale(w * 1.1);
  const band = add(scene.add.graphics(), 0.5); band.fillStyle(0xff1a3a, 0.85).fillRect(-40, 560 - 250, 800, 500).setAngle(-6);
  band.setAlpha(0); scene.tweens.add({ targets: band, alpha: 0.5, duration: 200 });
  await to(scene, art, { x: 360 }, 260, 'Cubic.out');
  const words = ev.name.split(' '), texts = words.map((word, i) => add(scene.add.text(0, i < 2 ? 860 : 970, word, FONT.title(100, '#fff0f0')).setOrigin(0.5).setShadow(0, 0, '#ff1a3a', 26, true, true).setAlpha(0), 3));
  for (const row of [texts.slice(0, 2), texts.slice(2)]) { let x = 360 - (row.reduce((s, o) => s + o.width + 14, 0) - 14) / 2; for (const o of row) { o.x = x + o.width / 2; x += o.width + 14; } }
  for (const o of texts) { o.setScale(2.4); scene.tweens.add({ targets: o, scale: 1, alpha: 1, duration: 110, ease: 'Cubic.in', onComplete: () => { scene.cameras.main.shake(100, 0.01); burst(scene, o, 0xff3a4a, 10, 1.1); play('huyetma.hit'); } }); await wait(scene, 130); }
  await wait(scene, 560);
  scene.tweens.add({ targets: art, x: art.x - 300, duration: 300 });
  flash(scene, 0xff5a6a, 0.6, 240);
  await to(scene, all, { alpha: 0 }, 180);
  all.forEach((o) => o.destroy());

  // Trăng máu và giọt máu bốc lên kết vòng
  const light = dim(scene, 0x0a0103, 0.82), c = { x: 360, y: me.body.y - 60 }, keep = [];
  cam.mood(0.45, 0.5);
  const moon = scene.add.image(c.x, c.y, 'glow').setTint(0xff1a3a).setBlendMode('ADD').setDepth(1620).setDisplaySize(60, 60); keep.push(moon);
  scene.tweens.add({ targets: moon, displayWidth: 760, displayHeight: 760, duration: 1200, ease: 'Quad.out' });
  play('huyetma.rise');
  const N = 36, drops = Array.from({ length: N }, (_, i) => { const d = drop(scene, 60 + Math.random() * 600, 1120 + Math.random() * 80, 0.9, 1640); keep.push(d); return { d, a: (i / N) * Math.PI * 2 }; });
  await Promise.all(drops.map(async ({ d, a }, i) => { await wait(scene, i * 18); await to(scene, d, { x: c.x + Math.cos(a) * 230, y: c.y + Math.sin(a) * 140, angle: (a * 180) / Math.PI + 90 }, 520, 'Sine.inOut'); }));
  // Vòng ấn xoay, sáng dần
  const seal = scene.add.graphics({ x: c.x, y: c.y }).setDepth(1630).setBlendMode('ADD').setScale(1, 0.6); keep.push(seal);
  for (const [r, lw] of [[250, 7], [210, 3], [170, 3]]) seal.lineStyle(lw, 0xff3a4a, 0.85).strokeCircle(0, 0, r);
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2, b = a + Math.PI * (2 / 3); seal.lineStyle(3, 0xffb0b8, 0.9).lineBetween(Math.cos(a) * 210, Math.sin(a) * 210, Math.cos(b) * 210, Math.sin(b) * 210); }
  const spin = scene.time.addEvent({ delay: 16, loop: true, callback: () => { seal.angle += 1.4; for (const { d, a } of drops) { const q = a + seal.angle / 57.3; d.setPosition(c.x + Math.cos(q) * 230, c.y + Math.sin(q) * 140); } } });
  scene.cameras.main.shake(900, 0.005);
  await wait(scene, 800);
  spin.remove();
  play('huyetma.burst');
  cam.hold(120).shock(c, 1, 700, 760); flash(scene, 0xff7a8a, 0.55, 240);
  // Mỗi giọt hóa một thanh huyết kiếm, chia đều cho cả đội, trút xuống thành ba đợt
  const swords = drops.map(({ d }, i) => { const v = targets[i % targets.length], k = blade(scene, d.x, d.y, 180, 0.62, 1660); d.destroy(); return { k, v, i }; });
  await Promise.all(swords.map(async ({ k, v, i }) => {
    const p = v.center, n = Math.floor(i / targets.length);
    k.setAngle((Math.atan2(p.y - k.y, p.x - k.x) * 180) / Math.PI + 90);
    await wait(scene, 120 + n * 90);
    await to(scene, k, { x: p.x + ((i * 37) % 60) - 30, y: p.y + ((i * 23) % 40) - 20 }, 170, 'Quad.in');
    impact(scene, k, 0xff3a4a, 64); burst(scene, k, RED, 6, 0.9);
    if (i % 4 === 0) { play('huyetma.hit'); scene.cameras.main.shake(90, 0.008); }
    scene.tweens.add({ targets: k, alpha: 0, delay: 300, duration: 300, onComplete: () => k.destroy() });
  }));
  // Sóng máu quét ngang qua hàng ta
  play('huyetma.boom');
  const ys = [...new Set(targets.map((v) => Math.round(v.home.y)))];
  for (const y of ys) {
    const wave = scene.add.particles(-60, y + 40, 'fx-flame', { y: { min: -90, max: 90 }, speedX: { min: 500, max: 800 }, speedY: { min: -60, max: 20 }, lifespan: 900, frequency: 8, scale: { start: 0.9, end: 0.1 }, tint: [0xff1a3a, 0x8a0a1e, 0xff8a9a], blendMode: 'ADD' }).setDepth(1670);
    keep.push(wave); scene.time.delayedCall(500, () => wave.stop());
  }
  for (const v of targets) { pillar(scene, v.center, t, 180); glow(scene, v.center, 0xff2a3a, 300, 600, 1570); }
  slash(scene, { x: 360, y: Math.min(...ys) + 120 }, -8, 0xffd0d4, { size: 760, width: 30, dur: 280 });
  cam.ink(0xff1a3a, 70).hold(120).shock({ x: 360, y: 860 }, 1, 800, 900).blur({ x: 360, y: 860 }, 0.5); flash(scene, 0xffd0d4, 0.5, 280);
  await show(ev.results);
  cam.mood(0, 0); light();
  scene.tweens.add({ targets: [moon, seal], alpha: 0, duration: 400 });
  await wait(scene, 500);
  keep.forEach((o) => o.destroy());
}

export async function demonSkill(scene, { me, views, ev, show }) {
  const t = THEMES.huyetma, targets = [...new Set(ev.results.filter((r) => r.kind === 'damage' && r.uid !== me.uid).map((r) => r.uid))].map((uid) => views.get(uid));
  if (targets.length) await { basic: palms, active: blades, ultimate: sea }[ev.kind](scene, { me, views, ev, show, t, targets });
  else await show(ev.results);
  scene.events.emit('skill-end');
  me.apply(ev.snap);
  await wait(scene, 220);
}
