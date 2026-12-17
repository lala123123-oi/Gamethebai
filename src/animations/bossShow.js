// Chiêu của Boss rồng chín đầu. Nhận bossView (có heads, mouth, alive) và trả kết quả đòn qua show(list).
import { FONT, SIZE, TOP } from '../config.js';
import { play } from '../audio/sound.js';
import { lens } from './camera.js';
import { burst, dim, flash, glow, impact, jagged, ring, tween, wait } from './fx.js';
import { THEMES, nameplate, pillar } from './spectacle.js';

const pickHeads = (me, x, n) => [...me.alive].sort((a, b) => Math.abs(me.home.x + a.x - x) - Math.abs(me.home.x + b.x - x)).slice(0, n);
const to = (scene, targets, cfg, duration, ease = 'Cubic.out') => tween(scene, { targets, ...cfg, duration, ease });

// Loạn Thủ Phệ: mỗi nhát một đầu khác nhau lao xuống ngoạm
async function bite(scene, { me, views, ev, show }) {
  const waves = [...new Set(ev.results.map((r) => r.wave ?? 0))];
  let last = null;
  for (const w of waves) {
    const list = ev.results.filter((r) => (r.wave ?? 0) === w), foe = views.get((list.find((r) => r.uid !== me.uid) ?? list[0]).uid), near = pickHeads(me, foe.home.x, 4), h = near.find((x) => x !== last) ?? near[0];
    if (!h) { await show(list); continue; }
    last = h;
    const c = foe.center, gx = c.x - me.home.x - h.x + (h.mid ? 0 : h.side * 60), gy = c.y - me.home.y - h.y - (h.mid ? 90 : 20);
    play('cuuthu.lunge');
    me.beast.bringToTop(h.box);
    await to(scene, h, { dy: -46, dx: h.side * 20 * !h.mid, open: 1, turn: -14 }, 130);
    me.root.setDepth(1600);
    await to(scene, h, { dx: gx, dy: gy, turn: 26 }, 150, 'Cubic.in');
    h.open = 0;
    play('cuuthu.hit');
    impact(scene, c, 0xff7a2a, 150); burst(scene, c, [0xff5a1a, 0xffe0a0], 26, 1.4);
    for (const s of [-1, 1]) jagged(scene, { x: c.x + s * 46, y: c.y - 60 }, { x: c.x + s * 20, y: c.y + 56 }, 0xffc070, { width: 5, jitter: 12 });
    scene.cameras.main.shake(130, 0.009); lens(scene).shock(c, 0.5, 340, 320);
    const done = show(list);
    to(scene, h, { dx: 0, dy: 0, turn: 0 }, 300, 'Back.out');
    await done; await wait(scene, 60);
  }
  await wait(scene, 160);
  me.root.setDepth(me.home.y);
}

// Tro Tức Phần Thành: các đầu ngửa lên hít lửa rồi phun thành luồng xuống cả hàng
async function breath(scene, { me, targets, ev, show, t }) {
  nameplate(scene, me, ev.name, t, FONT);
  const light = dim(scene, 0x0a0204, 0.6), used = [];
  play('cuuthu.inhale');
  const jets = targets.map((v) => { const h = pickHeads(me, v.home.x, 9).find((x) => !used.includes(x)) ?? me.alive[0]; used.push(h); return { h, v }; }).filter((x) => x.h);
  for (const { h } of jets) {
    to(scene, h, { dy: -50, turn: -26, open: 0.35 }, 420);
    const a = me.mouth(h), suck = scene.add.particles(a.x, a.y, 'spark', { emitCallback: (q) => { const g = Math.random() * 6.28, r = 90 + Math.random() * 70; q.x = Math.cos(g) * r; q.y = Math.sin(g) * r; q.velocityX = -q.x / 0.35; q.velocityY = -q.y / 0.35; }, lifespan: 340, frequency: 10, scale: { start: 0.4, end: 1.5 }, tint: t.colors, blendMode: 'ADD' }).setDepth(1595);
    scene.time.delayedCall(420, () => suck.stop()); scene.time.delayedCall(900, () => suck.destroy());
  }
  await wait(scene, 520);
  play('cuuthu.breath');
  scene.cameras.main.shake(900, 0.007); lens(scene).mood(0.35, 0.35);
  const streams = jets.map(({ h, v }) => {
    to(scene, h, { dy: 34, turn: 24, open: 1 }, 130);
    // Luồng lửa: ba lớp hạt bay từ miệng tới mục tiêu, càng xa càng tỏa
    const layers = [['fx-hellflame', 0xffffff, 0.24, 0.85, 14, 'NORMAL'], ['fx-flame', 0xff8a2a, 0.3, 1.0, 12, 'ADD'], ['dash', 0xffe0a0, 1.4, 0.4, 8, 'ADD']].map(([key, tint, s0, s1, frequency, blendMode]) => scene.add.particles(0, 0, key, { lifespan: 300, frequency, tint, scale: { start: s0, end: s1 }, alpha: { start: 1, end: 0.1 }, blendMode,
      emitCallback: (q) => { const a = me.mouth(h), c = v.center, spread = 70; q.x = a.x; q.y = a.y; q.velocityX = (c.x - a.x + (Math.random() - 0.5) * spread * 2) / 0.3; q.velocityY = (c.y - a.y + (Math.random() - 0.5) * spread) / 0.3; q.rotation = Math.atan2(q.velocityY, q.velocityX); q.angle = key === 'dash' ? q.rotation * 57.3 : q.rotation * 57.3 + 90; } }).setDepth(1610));
    return layers;
  }).flat();
  await wait(scene, 300);
  for (const { v } of jets) { pillar(scene, v.center, t, 130); glow(scene, v.center, 0xff6a1a, 330, 700, 1570); }
  const fires = jets.map(({ v }) => scene.add.particles(v.home.x, v.home.y + 80, 'fx-flame', { x: { min: -70, max: 70 }, speedY: { min: -260, max: -120 }, lifespan: 520, frequency: 24, scale: { start: 0.75, end: 0 }, tint: [0xff4a1a, 0xffb040], blendMode: 'ADD' }).setDepth(1615));
  await show(ev.results);
  await wait(scene, 260);
  for (const s of [...streams, ...fires]) s.stop();
  for (const { h } of jets) to(scene, h, { dx: 0, dy: 0, turn: 0, open: 0 }, 320);
  lens(scene).mood(0, 0); light();
  scene.time.delayedCall(700, () => [...streams, ...fires].forEach((s) => s.destroy()));
}

// Màn mở: trong bóng tối, từng đôi mắt mở ra, rồi tên chiêu đóng xuống
async function eyes(scene, me, name) {
  const D = 2900, all = [], add = (o, d = 0) => { all.push(o); return o.setDepth(D + d); }, veil = add(scene.add.rectangle(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120, 0x040103).setOrigin(0)).setAlpha(0);
  play('cuuthu.call');
  await to(scene, veil, { alpha: 1 }, 180);
  const spots = [[360, 400, 1.5], [170, 250, 0.8], [550, 250, 0.8], [110, 410, 1], [610, 410, 1], [215, 545, 1.1], [505, 545, 1.1], [290, 190, 0.65], [430, 190, 0.65]].slice(0, Math.max(3, me.alive.length));
  for (const [n, [x, y, k]] of spots.entries()) {
    const g = add(scene.add.graphics({ x, y }), 2).setScale(k, 0.02);
    for (const s of [-1, 1]) {
      const q = (pts, c, a = 1) => g.fillStyle(c, a).fillPoints(pts.map(([a1, b]) => ({ x: s * a1, y: b })), true);
      q([[10, 12], [74, -22], [62, 8], [28, 22]], 0xc81a08); q([[16, 11], [66, -14], [57, 6], [28, 17]], 0xff9a2a); q([[36, 4], [42, 1], [40, 13], [35, 14]], 0x1a0404);
    }
    const lit = add(scene.add.image(x, y, 'glow').setTint(0xff5a1a).setBlendMode('ADD').setDisplaySize(260 * k, 130 * k), 1).setAlpha(0);
    scene.tweens.add({ targets: g, scaleY: k, duration: 130, ease: 'Back.out' }); scene.tweens.add({ targets: lit, alpha: 0.8, duration: 160 });
    await wait(scene, n ? 62 : 260);
  }
  const words = name.split(' '), texts = words.map((w, i) => add(scene.add.text(0, i < 2 ? 735 : 860, w, FONT.title(112, '#fff0d0')).setOrigin(0.5).setShadow(0, 0, '#ff4a1a', 28, true, true).setAlpha(0), 6));
  for (const row of [texts.slice(0, 2), texts.slice(2)]) { let x = 360 - (row.reduce((s, o) => s + o.width + 14, 0) - 14) / 2; for (const o of row) { o.x = x + o.width / 2; x += o.width + 14; } }
  for (const o of texts) { o.setScale(2.6); scene.tweens.add({ targets: o, scale: 1, alpha: 1, duration: 110, ease: 'Cubic.in', onComplete: () => { scene.cameras.main.shake(110, 0.012); burst(scene, o, 0xff8a2a, 12, 1.1); } }); await wait(scene, 110); }
  await wait(scene, 520);
  flash(scene, 0xffb060, 0.7, 260);
  await to(scene, all, { alpha: 0 }, 170);
  all.forEach((o) => o.destroy());
}

// Cửu Long Diệt Nhật: mọi đầu cùng phun lửa nuôi một mặt trời đen, mặt trời vỡ ra và rơi xuống cả đội
async function eclipse(scene, { me, targets, ev, show, t }) {
  await eyes(scene, me, ev.name);
  const cam = lens(scene), light = dim(scene, 0x050102, 0.82), c = { x: 360, y: me.home.y + 190 }, n = Math.max(3, me.alive.length), all = [], keep = (o) => { all.push(o); return o; };
  cam.mood(0.45, 0.5);
  play('cuuthu.gather');
  for (const h of me.alive) to(scene, h, { dy: h.mid ? -70 : -30 - Math.abs(h.x) * 0.1, dx: h.mid ? 0 : h.side * -14, turn: h.mid ? 0 : 6 - h.y * 0.12, open: 1 }, 420, 'Back.out');
  await wait(scene, 360);
  // Mặt trời đen: quầng lửa, nan sáng xoay, lõi tối
  const halo = keep(scene.add.image(c.x, c.y, 'glow').setTint(0xff6a1a).setBlendMode('ADD').setDepth(1630).setDisplaySize(40, 40)), rays = keep(scene.add.image(c.x, c.y, 'fx-rays').setTint(0xffb040).setBlendMode('ADD').setDepth(1631).setDisplaySize(40, 40)), sun = keep(scene.add.graphics(c).setDepth(1633)), st = { r: 6 };
  const draw = () => { const r = st.r; halo.setDisplaySize(r * 5.4, r * 5.4); rays.setDisplaySize(r * 6, r * 6); sun.clear().fillStyle(0xffe0a0).fillCircle(0, 0, r * 1.07).fillStyle(0xff7a1a).fillCircle(0, 0, r * 1.03).fillStyle(0x0a0306).fillCircle(0, 0, r); };
  const beams = keep(scene.add.graphics().setDepth(1628).setBlendMode('ADD'));
  const tick = scene.time.addEvent({ delay: 16, loop: true, callback: () => {
    rays.angle += 1.6; beams.clear();
    for (const h of me.alive) { const a = me.mouth(h), w = 8 + Math.random() * 7; for (const [k, color, o] of [[3.2, 0xff4a1a, 0.28], [1.2, 0xff8a2a, 0.9], [0.45, 0xfff0c0, 1]]) beams.lineStyle(w * k, color, o).lineBetween(a.x, a.y, c.x, c.y); }
  } });
  const grow = scene.tweens.addCounter({ from: 6, to: 92, duration: 1100, ease: 'Quad.in', onUpdate: (q) => { st.r = q.getValue(); draw(); } });
  scene.cameras.main.shake(1100, 0.006);
  await wait(scene, 1120);
  grow.remove(); tick.remove(); beams.clear();
  for (const h of me.alive) to(scene, h, { dx: 0, dy: -16, turn: -10, open: 0.4 }, 200);
  play('cuuthu.burst');
  cam.hold(140).shock(c, 1, 700, 800); flash(scene, 0xffa040, 0.6, 260);
  all.forEach((o) => o.setVisible(false));
  // Vỡ thành từng mặt trời nhỏ, mỗi đầu còn sống là một quả
  const drops = Array.from({ length: Math.max(n, targets.length) }, (_, i) => {
    const v = targets[i % targets.length], g = keep(scene.add.graphics(c).setDepth(1640)), tail = keep(scene.add.particles(0, 0, 'fx-flame', { follow: g, lifespan: 360, frequency: 14, scale: { start: 0.7, end: 0 }, tint: [0xff4a1a, 0xffc050], blendMode: 'ADD' }).setDepth(1638));
    g.fillStyle(0xff5a1a, 0.35).fillCircle(0, 0, 40).fillStyle(0xffe0a0).fillCircle(0, 0, 25).fillStyle(0x0a0306).fillCircle(0, 0, 20);
    return { v, g, tail, a: (i / Math.max(n, targets.length)) * 6.283 - 1.57 };
  });
  await Promise.all(drops.map(({ g, a }) => to(scene, g, { x: c.x + Math.cos(a) * 250, y: c.y - 60 + Math.sin(a) * 150 }, 340)));
  await wait(scene, 120);
  await Promise.all(drops.map(async ({ v, g, tail }, i) => {
    await wait(scene, i * 85);
    const p = v.center;
    await to(scene, g, { x: p.x + ((i * 37) % 50) - 25, y: p.y }, 210, 'Quad.in');
    play('cuuthu.hit'); g.setVisible(false); tail.stop();
    burst(scene, p, t.colors, 26, 1.6); ring(scene, p, 0xff8a2a, 170, 380, 18); impact(scene, p, 0xffb040, 150); scene.cameras.main.shake(120, 0.012);
  }));
  for (const v of targets) pillar(scene, v.center, t, 200);
  cam.ink(0xff5a1a, 70).hold(130).shock({ x: 360, y: 800 }, 1, 800, 900).blur({ x: 360, y: 800 }, 0.6); flash(scene, 0xffe0a0, 0.6, 300);
  play('cuuthu.boom');
  await show(ev.results);
  cam.mood(0, 0); light();
  for (const h of me.alive) to(scene, h, { dx: 0, dy: 0, turn: 0, open: 0 }, 400);
  await wait(scene, 300);
  all.forEach((o) => o.destroy());
}

export async function bossSkill(scene, { me, views, ev, show }) {
  const t = THEMES[me.id ?? 'cuuthu'], targets = [...new Set(ev.results.filter((r) => r.kind === 'damage' && r.uid !== me.uid).map((r) => r.uid))].map((uid) => views.get(uid));
  if (targets.length) await { basic: bite, active: breath, ultimate: eclipse }[ev.kind](scene, { me, views, ev, show, t, targets });
  else await show(ev.results);
  scene.events.emit('skill-end');
  me.apply(ev.snap);
  await wait(scene, 220);
}
