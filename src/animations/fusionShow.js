// Hợp Thể: cảnh hai người nhập làm một, rồi đòn đánh của chiến thần. Luật ở champions/fusions.js, cảnh tuyệt kỹ ở fusionScenes.js
import { FONT, FOOT, SIZE, TOP } from '../config.js';
import { FUSIONS } from '../champions/fusions.js';
import { MAX_EVO } from '../champions/evolution.js';
import { skinKey, wingImage } from '../components/skin.js';
import { play } from '../audio/sound.js';
import { animate, burst, flash, jagged, ring, slash, tween, wait } from './fx.js';
import { lens } from './camera.js';
import { DUO_LOOK } from './duoShow.js';
import { cssOf, makeStage, title } from './godStage.js';
import { FUSION_SCENES, fusionActive } from './fusionScenes.js';
import { TAU, each, into, mix, out, rand, swarm } from './swarm.js';

const X = SIZE.w / 2, GOLD = 0xffd45a, HEART = { x: X, y: 560 };

// ev: sự kiện 'fuse' của Combat Engine. swap(): thay thẻ trên sân, trả về thẻ mới
export async function fuseShow(scene, { me, ev, swap }) {
  const form = FUSIONS[ev.duo], look = DUO_LOOK[form.id], [c0, c1, c2] = look.colors, k = makeStage(scene, { me, targets: [], unit: { evo: MAX_EVO, champ: form }, id: form.id, t: look });
  k.sky(0x030108, 0x1a0a2a); k.cam.mood(0.5, 0.6); const seal = k.put(look.seal, X, HEART.y, 760, { depth: 1403, tint: c0, add: true, alpha: 0 }); k.to(seal, { alpha: 0.5, angle: 120 }, 1600); k.weather('spark', { y: 1300, speedY: { min: -900, max: -300 }, lifespan: 1600, frequency: 10, scale: { start: 1.5, end: 0 }, tint: [c0, c1, c2, GOLD], blendMode: 'ADD' });
  // Hai người lao vào từ hai bên, khí nối nhau bằng tia sét
  const pair = form.pair.map((id, i) => { const o = k.cast(id, MAX_EVO, i ? 1000 : -280, 820, 460, 1500 + i, false); k.to(o, { x: i ? 545 : 175 }, 260, 'Expo.out'); return o.setFlipX(i === 1); });
  form.pair.forEach((id, i) => k.after(i * 180, () => play(`${id}.call`))); play('fusion.rise'); await wait(scene, 330);
  each(7, (i) => k.after(i * 95, () => { jagged(scene, { x: 200, y: 400 + rand(0, 320) }, { x: 520, y: 400 + rand(0, 320) }, [c0, c1, GOLD][i % 3], { width: 7, jitter: 60, hold: 50, fade: 150 }); k.shake(80, 0.005 + i * 0.001); })); await wait(scene, 620);
  // Xoáy vào nhau, mỗi vòng một nhanh, để lại bóng mờ; sáng dần thành hai khối trắng
  play('fusion.spin'); pair.forEach((o) => o.setOrigin(0.5, 0.55)); let last = 0, lit = false;
  await animate(scene, 1150, (q) => {
    const a = q * q * 15 + Math.PI, r = mix(185, 0, into(q)), z = 1 - 0.45 * q;
    pair.forEach((o, i) => { const t = a + i * Math.PI, f = Math.sin(t); o.setPosition(X + Math.cos(t) * r, HEART.y + f * r * 0.35).setDisplaySize(345 * z, 460 * z).setDepth(1500 + f); });
    if (q > 0.62 && !lit) { lit = true; pair.forEach((o, i) => o.setTintFill(i ? c1 : 0xffffff)); }
    if (q - last > 0.035) { last = q; for (const o of pair) { const g = k.keep(scene.add.image(o.x, o.y, o.texture.key).setOrigin(0.5, 0.55).setFlipX(o.flipX).setDisplaySize(o.displayWidth, o.displayHeight).setTintFill(q > 0.5 ? GOLD : c0).setBlendMode('ADD').setAlpha(0.35).setDepth(1490)); scene.tweens.add({ targets: g, alpha: 0, duration: 260 }); } }
  });
  pair.forEach((o) => o.setVisible(false)); play('fusion.merge');
  const core = k.keep(scene.add.image(X, HEART.y, 'glow').setBlendMode('ADD').setDisplaySize(260, 260).setDepth(1510)); k.to(core, { displayWidth: 40, displayHeight: 40 }, 240, 'Cubic.in');
  await wait(scene, 290); // một nhịp lặng
  // Nổ ra chiến thần: bóng trắng, cánh bung, rồi hiện màu
  play('fusion.born'); k.flash(0xffffff, 0.8, 340); k.boom(HEART, 0.9, GOLD); k.cam.hold(120); k.to(core, { displayWidth: 1300, displayHeight: 1300, alpha: 0 }, 480);
  const foot = 1080 + FOOT, H = 1040 + FOOT, rays = k.put('rays', X, 470, 1800, { depth: 1404, tint: GOLD, add: true, alpha: 0.3 }); scene.tweens.add({ targets: rays, angle: 90, duration: 5000 });
  const god = k.cast(form.id, MAX_EVO, X, foot, H, 1505), w = god.wings, sx = god.scaleX, sy = god.scaleY, wx = w?.scaleX, wy = w?.scaleY; god.setTintFill(0xffffff).setScale(sx * 0.5, sy * 0.5).setY(HEART.y + 270);
  if (w) { w.setPosition(X, 400).setScale(0.02, wy * 0.5).setDepth(1502); k.after(180, () => { play('whoosh'); k.to(w, { scaleX: wx * 1.1, scaleY: wy * 1.1 }, 420, 'Back.out'); }); }
  k.to(god, { scaleX: sx, scaleY: sy, y: foot }, 420, 'Back.out');
  swarm(scene, look.shape, 90, 1300, (q, i, o) => { const t = i * 2.4, r = 60 + 900 * out(q) * (0.4 + o.r1 * 0.7); o.setPosition(HEART.x + Math.cos(t) * r, HEART.y + Math.sin(t) * r).setAngle((t * 180) / Math.PI + 90 + q * 120).setAlpha(1 - q * q); }, { w: [24, 48], tint: look.own ? undefined : [c0, c1, GOLD], depth: 1501 }).catch(() => {});
  await wait(scene, 190); god.clearTint(); await wait(scene, 290); k.flash(GOLD, 0.3, 240); k.cam.mood(0.15, 0.4); for (let i = 0; i < 3; i++) k.after(i * 90, () => ring(scene, { x: X, y: 470 }, [GOLD, c0, c1][i], 520 + i * 120, 620, 24)); k.loop(god, { y: foot - 10 }, 700); if (w) k.loop(w, { scaleX: wx * 1.17, scaleY: wy * 1.04 }, 600);
  const D = 2900, add = (o, d = 0) => k.keep(o).setDepth(D + d); add(scene.add.rectangle(X, 968, SIZE.w + 120, 176, 0x0a0408, 0.84)); for (const s of [-1, 1]) add(scene.add.rectangle(X, 968 + s * 90, SIZE.w + 120, 4, GOLD), 1);
  await title(scene, add, form.name, 946, 96, '#fff4d0', cssOf(c0)); add(scene.add.text(X, 1022, `Hợp Thể. ${form.title}`, FONT.text(28, '#ffd98a', true)).setOrigin(0.5), 8); await wait(scene, 900);
  // Giáng xuống sân, chỗ người vừa tung chiêu
  scene.tweens.killTweensOf([god, w].filter(Boolean)); flash(scene, 0xffffff, 0.75, 260); const fresh = swap(), at = fresh.center; await k.close();
  play('fusion.land'); scene.cameras.main.shake(320, 0.02); lens(scene).shock(at, 1, 700, 800); burst(scene, at, [c0, c1, GOLD], 50, 2); for (let i = 0; i < 3; i++) ring(scene, at, [GOLD, c0, c1][i], 260 + i * 120, 480 + i * 90, 20);
  fresh.root.setScale(1.6); await tween(scene, { targets: fresh.root, scale: 1, duration: 260, ease: 'Cubic.in' }); await wait(scene, 260);
}

// Màn mở tuyệt kỹ: hai gương mặt phóng to kín màn, cánh đập phía sau, tên chiêu đóng xuống
async function unveilFused(scene, form, name, look) {
  const D = 2900, all = [], add = (o, d = 0) => { all.push(o); return o.setDepth(D + d); }, [c0, c1] = look.colors;
  add(scene.add.rectangle(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120, 0x050208).setOrigin(0)); const light = add(scene.add.image(X, 430, 'fx-rays').setDisplaySize(1900, 1900).setTint(c0).setBlendMode('ADD').setAlpha(0.6), 1); scene.tweens.add({ targets: light, angle: 60, duration: 3000 });
  play('fusion.open'); play(`${form.front}.call`); flash(scene, 0xffffff, 0.8, 240);
  const w = wingImage(scene, X, 560, 1.5, form.id, MAX_EVO); if (w) { add(w, 2); const k = w.scaleX; w.setScale(k * 0.4, w.scaleY); scene.tweens.add({ targets: w, scaleX: k, duration: 300, ease: 'Back.out' }); }
  const im = add(scene.add.image(X, 470, skinKey(scene, 'sprite', form.id, MAX_EVO)).setOrigin(0.5, 0.33).setDisplaySize(1500, 2000), 3); scene.tweens.add({ targets: im, displayWidth: 1120, displayHeight: 1493, duration: 240, ease: 'Expo.out', onComplete: () => scene.tweens.add({ targets: im, displayWidth: 1180, displayHeight: 1573, duration: 1500 }) });
  scene.cameras.main.shake(260, 0.014); await wait(scene, 420);
  add(scene.add.rectangle(X, 936, SIZE.w + 120, 190, 0x0a0408, 0.9), 5); for (const s of [-1, 1]) { const o = add(scene.add.rectangle(X + s * 800, 936 + s * 97, SIZE.w + 120, 5, s < 0 ? c0 : c1), 6); scene.tweens.add({ targets: o, x: X, duration: 160 }); }
  await title(scene, add, name, 914, 104, '#fff8e0', cssOf(c0)); add(scene.add.text(X, 996, `${form.name}, Hợp Thể`, FONT.text(28, '#ffd98a', true)).setOrigin(0.5), 8); await wait(scene, 560);
  return async () => { flash(scene, c1, 0.85, 280); scene.tweens.killTweensOf(im); scene.tweens.add({ targets: im, displayWidth: 2400, displayHeight: 3200, duration: 220, ease: 'Cubic.in' }); await tween(scene, { targets: all, alpha: 0, duration: 230, ease: 'Cubic.in' }); all.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); }); };
}

// Đòn thường: chiến thần hiện nguyên hình lướt qua cả hàng địch, hai vết chém hai màu
async function fusedBasic(scene, me, targets, form, look) {
  const [c0, c1] = look.colors, a = me.center, cx = targets.reduce((s, v) => s + v.center.x, 0) / targets.length, cy = targets.reduce((s, v) => s + v.center.y, 0) / targets.length, ghosts = [0, 1].map(() => scene.add.image(a.x, a.y, skinKey(scene, 'sprite', form.id, MAX_EVO)).setDisplaySize(300, 400).setDepth(1600).setAlpha(0));
  scene.tweens.add({ targets: ghosts, alpha: 0.95, duration: 120 }); await tween(scene, { targets: me.root, scale: 1.12, duration: 130, yoyo: true }); play('fusion.slash');
  await Promise.all(ghosts.map((g, i) => tween(scene, { targets: g, x: cx + (i ? 330 : -330), y: cy, duration: 170, ease: 'Expo.in' })));
  ghosts.forEach((g, i) => scene.tweens.add({ targets: g, x: cx + (i ? -420 : 420), alpha: 0, duration: 200, ease: 'Quad.out', onComplete: () => g.destroy() })); scene.cameras.main.shake(200, 0.013); lens(scene).shock({ x: cx, y: cy }, 0.5, 400, 420);
  slash(scene, { x: cx, y: cy }, 16, c0, { size: 860, bow: 50, width: 40, dur: 340 }); slash(scene, { x: cx, y: cy }, -16, c1, { size: 860, bow: -50, width: 40, dur: 340 }); await wait(scene, 130);
}

// show(list): hiện kết quả lên thẻ
export async function fusedSkill(scene, { me, targets, unit, ev, show }) {
  const form = FUSIONS[unit.champ.id], look = DUO_LOOK[form.id];
  if (!targets.length || ev.kind === 'basic') { if (targets.length) await fusedBasic(scene, me, targets, form, look); return show(ev.results); }
  const inside = new Set(targets.map((v) => v.uid)), open = ev.kind === 'ultimate' && await unveilFused(scene, form, ev.name, look), k = makeStage(scene, { me, targets: [...targets], unit, id: form.id, t: look }); k.form(); lens(scene).mood(0.35, 0.5);
  const A = (x, y, h, depth) => k.cast(form.id, MAX_EVO, x, y, h, depth), run = (open ? FUSION_SCENES[form.id](k, A) : fusionActive(k, A, form.active.target === 'allyAll')).catch((e) => console.error('Cảnh hợp thể lỗi', form.id, e)); // cảnh lỗi thì trận vẫn đi tiếp
  if (open) await open(); else { const t = k.keep(scene.add.text(X, 150, ev.name, FONT.title(64, '#fff4d0')).setOrigin(0.5).setStroke('#14060a', 12).setDepth(2100)); t.setScale(Math.min(1, 660 / t.width)); }
  await run; await show(ev.results.filter((r) => inside.has(r.uid))); await wait(scene, 360); await k.close(); await show(ev.results.filter((r) => !inside.has(r.uid)));
}
