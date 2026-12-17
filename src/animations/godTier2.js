// Tuyệt kỹ bậc 2 (Nhập Thần). Mỗi tướng một cảnh riêng, không dùng lại cảnh bậc 1. Bộ đồ nghề k: xem godStage.js.
import { SIZE, TOP } from '../config.js';
import { animate, fly, jagged, slash as cut } from './fx.js';
import { gallop, wolfEyes } from './stars.js';
import { TAU, aim, each, mix, out, part, polar, rand, spinning, spray, steer, swarm } from './swarm.js';

const X = SIZE.w / 2, MID = { x: X, y: 558 };
const GOLD = 0xffd45a, WIDE = SIZE.w + 120, TALL = SIZE.h + 120;
const box = (k, depth, color, alpha = 1) => k.keep(k.scene.add.rectangle(-60, TOP - 60, WIDE, TALL, color, alpha).setOrigin(0).setDepth(depth));

export const TIER2 = {
  // Đêm trăng trên thảo nguyên: bầy sói sao chạy vòng quanh, siết dần, từng tốp băng qua xé, rồi cả bầy cùng vồ vào giữa
  async thienlang(k) {
    k.sky(0x02040f, 0x35549a); k.put('fullmoon', X, 250, 520, { tint: 0xffe9b0 }); k.glow({ x: X, y: 250 }, 0xffd88a, 1000, 2600, 1409); k.put('peaks', X, 620, 1100, { depth: 1411, tint: 0x141f4c }); k.put('mist', X, 760, 1200, { depth: 1412, tint: 0x3a5aa8, alpha: 0.5 }); k.put('peaks', X, 1260, 1250, { depth: 1690, tint: 0x040816, flipX: true });
    k.weather('spark', { y: 1150, speedY: { min: -200, max: -60 }, speedX: { min: -60, max: 60 }, lifespan: 3200, frequency: 18, scale: { start: 0.9, end: 0 }, tint: [0xffd45a, 0x9ab8ff, 0xffffff], blendMode: 'ADD', advance: 2600 }, 1445);
    const C = { x: X, y: 800 }; k.form(C.y, { size: 0.66, gapX: 152, gapY: 146 }); const howler = k.hero(490, 404, 270, 1412.5, false); k.play('god'); k.glow({ x: 490, y: 290 }, GOLD, 420, 700, 1412); for (let i = 0; i < 3; i++) k.after(i * 170, () => k.ring({ x: 490, y: 230 }, 0xffe9b0, 260 + i * 130, 620, 8));
    const N = 26, pack = each(N, (i) => Object.assign(k.put('starwolf', -300, 0, 136 + (i % 2) * 40, { depth: 1640 }), { i, a: (i / N) * TAU, free: false, lag: (i % 7) * 0.05 })), st = { t: 0, r: 620, v: 1.5, show: 0 };
    k.every(16, () => { st.t += 0.016 * st.v; for (const o of pack) { if (o.free) continue; const a = o.a + st.t, z = Math.sin(a), r = st.r - 20 + (o.i % 2) * 84; gallop(o, C.x + Math.cos(a) * r, C.y + 40 + z * r * (z > 0 ? 0.74 : 0.86), st.t * 9 + o.i, z > 0 ? -1 : 1, o.k0 * (0.8 + 0.3 * z), 20); o.setDepth(z > 0 ? 1640 + o.i * 0.1 : 1420 + o.i * 0.1).setAlpha(st.show * (0.75 + 0.25 * z)).setTint(z > 0 ? 0xffffff : 0xb8c4f0); } });
    await k.wait(380); k.to(st, { show: 1 }, 400); await k.to(st, { r: 285 }, 760, 'Cubic.out'); k.play('run'); k.to(st, { v: 3 }, 700, 'Quad.in'); k.shake(900, 0.005); k.tremble(1500, 3); await k.wait(420);
    for (const v of k.cards()) wolfEyes(k.scene, { x: v.center.x, y: v.center.y - 10 }, 80, 1660); k.play('eyes'); await k.wait(260);
    for (let w = 0; w < 4; w++) { // từng tốp băng ngang qua đội địch
      const d = w % 2 ? -1 : 1, y = C.y + [-90, 80, -10, 40][w], gang = pack.filter((o) => o.i % 5 === w); gang.forEach((o) => { o.free = true; });
      k.play('hit'); gang.forEach((o, j) => { const s = { u: 0 }, lane = (j - 3) * 38; o.setTint(0xffffff).setDepth(1665 + j * 0.1); k.scene.tweens.add({ targets: s, u: 1, delay: j * 24, duration: 330, ease: 'Sine.in', onUpdate: () => gallop(o, X + d * mix(-620, 620, s.u), y + lane * (1 - s.u * 0.6), s.u * 12 + j, d, o.k0 * 1.25, 70), onComplete: () => o.setVisible(false) }); });
      k.after(210, () => { for (let c = -1; c < 2; c++) k.slash({ x: X + c * 54 * d, y: y + c * 10 }, d * 64, c ? 0xffd45a : 0xffffff, { size: 520, bow: 60, width: 22, dur: 340 }); k.shake(130, 0.014); for (const v of k.cards()) k.to(v.root, { x: v.spot.x + d * 26, angle: d * 7 }, 70).then(() => k.to(v.root, { ...v.spot, angle: 0 }, 120)); }); await k.wait(250 - w * 24);
    }
    const last = pack.filter((o) => !o.free); last.forEach((o) => { o.free = true; o.setTint(0xffffff).setDepth(1668); o.p = { x: o.x, y: o.y }; }); k.play('god'); k.cam.mood(0.5, 0.8); await Promise.all(last.map((o, j) => k.to(o, { y: o.p.y - 60, angle: o.flipX ? 24 : -24 }, 200))); await k.wait(140); // khựng lại giữa trời
    await Promise.all(last.map((o, j) => k.to(o, { x: C.x + rand(-30, 30), y: C.y + rand(-30, 30), scaleX: o.k0 * 0.8, scaleY: o.k1 * 0.8 }, 150, 'Expo.in')));
    last.forEach((o) => o.setVisible(false)); k.to(howler, { alpha: 0 }, 200); k.play('godhit'); k.cam.hold(150).ink(GOLD, 80); k.boom(C, 1, 0xffe08a); for (const [x, a] of [[-90, 18], [0, 14], [90, 10]]) k.slash({ x: C.x + x, y: C.y }, 90 + a, x ? 0xffc83a : 0xffffff, { size: 1200, bow: 40, width: 44, dur: 560 }); // ba vết vuốt
    swarm(k.scene, 'star', 110, 1000, (q, i, o) => { const p = polar(C, i * 2.4, 40 + 760 * out(q) * (0.35 + o.r1 * 0.65), 0.8); o.setPosition(p.x, p.y).setAlpha(1 - q * q).setAngle(q * 260); }, { w: [16, 52], tint: [0xffffff, GOLD, 0x7aa0ff], add: true }); k.blossom(1.2);
  },

  // Quả chuông cao bằng trời úp xuống, nhốt cả đội địch bên trong rồi bị gõ ba hồi tới vỡ
  async thietson(k) {
    k.sky(0x080308, 0x6a3008); k.put('seal-mountain', X, MID.y, 1100, { tint: 0xff8a2a, alpha: 0.3, add: true });
    k.weather('spark', { y: 1100, speedY: { min: -500, max: -200 }, lifespan: 2200, frequency: 16, scale: { start: 1.1, end: 0 }, tint: k.t.colors, blendMode: 'ADD' });
    const bell = k.put('greatbell', X, -520, 690, { depth: 1650 }), shade = k.keep(k.scene.add.ellipse(X, MID.y + 130, 620, 420, 0x000000, 0.7).setDepth(1450)).setScale(0.1);
    k.play('god'); k.to(shade, { scale: 1 }, 620, 'Quad.in'); k.tremble(560, 4); await k.wait(560);
    await k.to(bell, { y: MID.y - 10 }, 170, 'Expo.in'); k.hide(); k.play('godhit'); k.cam.hold(80); k.boom({ x: X, y: 820 }, 0.6, GOLD); await k.wait(220);
    for (let i = 0; i < 3; i++) { // ba hồi chuông, hồi sau nứt nhiều hơn
      const s = i % 2 ? 1 : -1; k.play('godhit'); k.shake(200, 0.01 + i * 0.006); k.cam.shock(MID, 0.5 + i * 0.25, 700, 700).kick(0.04 + i * 0.03, MID);
      for (let j = 0; j < 3; j++) k.after(j * 60, () => k.ring(MID, j % 2 ? 0xff7a1e : GOLD, 380 + j * 130 + i * 60, 480, 22));
      for (let j = 0; j < 2 + i * 3; j++) jagged(k.scene, { x: X + rand(-60, 60), y: MID.y + rand(-80, 80) }, { x: X + rand(-260, 260), y: MID.y + rand(-300, 300) }, 0xffc23c, { width: 8, jitter: 46, hold: 240 + i * 60, fade: 200 });
      await k.to(bell, { angle: s * (4 + i * 3), x: X + s * 14 }, 70); await k.to(bell, { angle: 0, x: X }, 190, 'Back.out'); await k.wait(120 - i * 40);
    }
    bell.setVisible(false); shade.setVisible(false); k.form(); k.play('godhit'); k.cam.hold(140).ink(0xffb040, 70); k.boom(MID, 1, GOLD);
    swarm(k.scene, 'shard', 70, 950, (q, i, o) => { const p = polar(MID, i * 2.4, 120 + 760 * o.r1 * out(q)); o.setPosition(p.x, p.y + 260 * q * q).setAngle(i * 40 + q * 600).setAlpha(1 - q * q); }, { w: [30, 90], tint: [0xc0923c, 0xe0b45a, 0x6e4c1c] });
    k.blossom(1.1); await k.wait(120);
  },

  // Sáu chiếc ô thép vây tròn, mỗi đợt hai chiếc lao vào giữa, xoáy tung kim
  async thienco(k) {
    k.sky(0x020a0c, 0x1a3a5a); k.put('flow', X, MID.y, 1200, { tint: 0x1ee0a8, alpha: 0.25, add: true }); k.form(MID.y, { size: 0.72, gapX: 168, gapY: 162 });
    k.weather('fx-pear', { speedY: { min: 60, max: 160 }, speedX: { min: -90, max: 20 }, lifespan: 6000, frequency: 70, scale: { min: 0.15, max: 0.45 }, rotate: spinning, advance: 5000 });
    const ums = each(6, (i) => { const p = polar(MID, (i / 6) * TAU - 1.571, 560, 1.15), o = k.put('umbrella2', p.x, p.y, 330, { depth: 1640, tint: [0xffffff, 0x8affd8, 0xfff0a8][i % 3] }); o.home = polar(MID, (i / 6) * TAU - 1.571, 270, 1.4); k.scene.tweens.add({ targets: o, angle: i % 2 ? 1080 : -1080, duration: 5200 }); return o; });
    k.play('god'); await Promise.all(ums.map((o, i) => k.wait(i * 50).then(() => k.to(o, o.home, 420, 'Back.out')))); await k.wait(160);
    for (let w = 0; w < 3; w++) {
      const duo = [ums[w], ums[w + 3]], last = w === 2;
      await Promise.all(duo.map((o) => k.to(o, { x: X, y: MID.y, scaleX: o.k0 * (last ? 2.5 : 1.7), scaleY: o.k1 * (last ? 2.5 : 1.7) }, 260, 'Cubic.in'))); k.play('godhit');
      swarm(k.scene, 'needle', last ? 90 : 48, 620, (q, i, o) => { const a = i * 2.4 + q * 3, p = polar(MID, a, 40 + 640 * out(q) * (0.5 + o.r1 * 0.5)); steer(o, p.x, p.y); o.setAlpha(1 - q ** 3); }, { w: [7, 12] });
      if (last) k.cam.hold(120).ink(0x1ee0a8, 60); k.boom(MID, last ? 1 : 0.45, w % 2 ? GOLD : 0x1ee0a8); k.blossom(0.7); duo.forEach((o) => k.to(o, { alpha: 0, scaleX: o.k0 * 4, scaleY: o.k1 * 4 }, 320));
      await k.blow(w); await k.wait(110);
    }
  },

  // Trăm kiếm nối nhau thành một dòng sông, uốn ba khúc qua chiến trường rồi dồn lại thành một thanh
  async vanhac(k) {
    k.sky(0x03101e, 0x2a7aa8); k.put('moon', X, 240, 300, { tint: 0xd8f8ff }); k.put('cloudsea', X, 960, 1150, { tint: 0x8ac8f0 }); k.form(620);
    const me = k.hero(X, 420, 300, 1420); k.loop([me, me.wings].filter(Boolean), { y: '-=12' }, 600);
    const N = 110, path = (u) => ({ x: X + Math.sin(u * 10.5) * 400, y: mix(-140, 1180, u) }); k.play('god');
    const river = swarm(k.scene, 'sword', N, 1900, (q, i, o) => { const u = q * 1.75 - (i / N) * 0.75, p = path(u), wob = Math.sin(i * 1.7 + q * 20) * 26; steer(o, p.x + wob, p.y + Math.cos(i * 2.3) * 26); o.setAlpha(u > 0 && u < 1 ? 1 : 0); }, { w: [32, 58], depth: 1660 });
    k.after(500, () => { k.tremble(1000, 6); k.shake(1000, 0.006); }); for (let i = 0; i < 6; i++) k.after(600 + i * 190, () => { k.play('hit'); const v = k.cards()[i % Math.max(1, k.cards().length)]; if (v) { k.glow(v.center, 0x8adcff, 300, 240, 1650); k.slash(v.center, rand(-60, 60), 0xd8f8ff, { size: 260 }); } });
    await river; const big = k.put('sword3', X, -80, 0, { h: 1050, depth: 1690, angle: 180, alpha: 0 });
    swarm(k.scene, 'sword', 60, 420, (q, i, o) => { const a = i * 2.4, r = 700 * (1 - q * q); steer(o, X + Math.cos(a) * r, 260 + Math.sin(a) * r * 0.6); o.setAlpha(q < 0.95 ? 1 : 0); }, { w: [18, 30], depth: 1680 }); // tụ lại
    k.to(big, { alpha: 1, y: 180 }, 420); await k.wait(440); k.flash(0xffffff, 0.5, 200); k.glow({ x: X, y: 200 }, 0x8adcff, 900, 400, 1685); await k.to(big, { y: 90 }, 200, 'Cubic.out');
    await k.to(big, { y: 560 }, 110, 'Expo.in'); k.play('godhit'); k.cam.hold(140).ink(0x2ab8ff, 70); k.boom({ x: X, y: 640 }, 1, 0xbfeaff); k.beam({ x: X, y: -60 }, { x: X, y: 1300 }, 0x5ad8ff, 70, 520); k.to(big, { alpha: 0 }, 400); k.blossom(1.2);
  },

  // Trời đất chia đôi đen trắng, đổi chỗ từng nhịp quanh Thái Cực rồi hai nửa khép sập
  async thanhhuyen(k) {
    const half = [0, 1].map((i) => k.keep(k.scene.add.rectangle(i ? X : -60, TOP - 60, 420, TALL, i ? 0x05070f : 0xf4f6fa).setOrigin(0).setDepth(1402)));
    const wheel = k.put('taiji2', X, MID.y, 980, { depth: 1410 }); wheel.setScale(wheel.k0 * 0.1); k.form(MID.y, { size: 0.74, gapX: 190, gapY: 170 });
    const fish = each(2, (i) => k.put('fish', X, MID.y, 130, { depth: 1640, tint: i ? 0xffffff : 0x0a0e18 })), st = { a: 0, r: 420 };
    const turn = () => fish.forEach((o, i) => { const p = polar(MID, st.a + i * Math.PI, st.r); steer(o, p.x, p.y); });
    k.play('god'); k.to(wheel, { scaleX: wheel.k0, scaleY: wheel.k1, angle: 180 }, 620, 'Back.out'); k.scene.tweens.add({ targets: st, a: 26, r: 330, duration: 2700, ease: 'Quad.in', onUpdate: turn }); await k.wait(640);
    k.scene.tweens.add({ targets: wheel, angle: 1800, duration: 2100, ease: 'Quad.in' });
    for (let i = 0; i < 5; i++) { // đảo âm dương, càng lúc càng gấp
      half.forEach((o, j) => o.setFillStyle((i + j) % 2 ? 0xf4f6fa : 0x05070f)); k.play('hit'); k.cam.shock(MID, 0.35 + i * 0.1, 500, 700); k.flash(i % 2 ? 0x4a6eb0 : 0xffd86a, 0.25, 160);
      k.cards().forEach((v, j) => k.to(v.root, { x: 2 * X - v.root.x, angle: (i + j) % 2 ? 12 : -12 }, 200, 'Back.out')); await k.wait(400 - i * 60);
    }
    const jaws = [0, 1].map((i) => k.keep(k.scene.add.rectangle(i ? 780 : -60, TOP - 60, 420, TALL, i ? 0x05070f : 0xf4f6fa).setOrigin(i ? 0 : 1, 0).setDepth(1690)));
    k.to(jaws[0], { x: X }, 170, 'Expo.in'); await k.to(jaws[1], { x: X }, 170, 'Expo.in'); fish.forEach((o) => o.setVisible(false)); k.play('godhit'); k.cam.hold(150); k.shake(260, 0.02); await k.wait(170);
    k.form(); jaws.forEach((o) => o.setVisible(false)); k.flash(0xffffff, 1, 380); k.boom(MID, 1, GOLD); k.ring(MID, 0x4a6eb0, 700, 700, 46); k.blossom(1);
  },

  // Tám cự kiếm cắm quanh thành ngục, rồi thanh thứ chín xuyên từ trên trời
  async tuhu(k) {
    k.sky(0x02010a, 0x2a1266); k.put('swordhill', X, 260, 1100, { tint: 0x1a0c40 }); const seal = k.put('seal-sword', X, MID.y, 860, { tint: 0x8a4aff, alpha: 0, add: true }); k.form(MID.y, { size: 0.64, gapX: 150, gapY: 146 });
    k.weather('spark', { y: 1150, speedY: { min: -300, max: -90 }, lifespan: 3000, frequency: 20, scale: { start: 0.9, end: 0 }, tint: k.t.colors, blendMode: 'ADD', advance: 2000 });
    k.play('god'); const spots = each(8, (i) => polar({ x: X, y: MID.y + 40 }, (i / 8) * TAU - 1.571, 285, 1.12)), order = [0, 4, 2, 6, 1, 5, 3, 7], swords = [];
    for (const [n, i] of order.entries()) { // cắm chéo nhau, nhanh dần
      const p = spots[i], o = k.put('voidsword', p.x, p.y - 900, 0, { h: 480, depth: 1600 + p.y / 100, origin: [0.5, 1], flipY: false }); swords.push(o);
      await k.to(o, { y: p.y + 60 }, 120 - n * 7, 'Expo.in'); k.play('hit'); k.shake(90, 0.012); k.glow(p, 0x8a4aff, 260, 300, 1590); k.ring({ x: p.x, y: p.y + 40 }, 0xe6dcff, 110, 300, 8);
    }
    k.to(seal, { alpha: 0.8, angle: 90 }, 400); spots.forEach((p, i) => { const q = spots[(i + 3) % 8]; k.after(i * 22, () => k.beam({ x: p.x, y: p.y }, q, 0xb88aff, 8, 620)); }); k.tremble(420, 7); await k.wait(330);
    k.play('godhit'); k.cam.hold(80); k.boom(MID, 0.6, 0x8a4aff); await k.blow(0); await k.wait(80);
    k.cam.mood(0.2, 0.9); const ninth = k.put('voidsword', X, -300, 0, { h: 1150, depth: 1700, origin: [0.5, 1] }), eye = k.keep(k.scene.add.ellipse(X, -10, 700, 90, 0xe6dcff).setBlendMode('ADD').setDepth(1699)).setScale(0, 1);
    k.play('god'); k.to(eye, { scaleX: 1 }, 260); await k.to(ninth, { y: -30 }, 420, 'Cubic.out'); await k.wait(160);
    await k.to(ninth, { y: MID.y + 130 }, 100, 'Expo.in'); k.play('godhit'); k.cam.hold(160).ink(0x8a4aff, 90).split({ x: X, y: MID.y }, 90, 60, 240).mood(0.5, 0.5); k.boom(MID, 1, 0xb88aff); swords.forEach((o) => k.to(o, { alpha: 0, y: o.y - 160, angle: rand(-60, 60) }, 420)); k.blossom(1.2); await k.wait(120);
  },

  // Chín vầng trăng khuyết thắp sáng theo vòng cung, từng vầng phóng xuống thành nhát chém
  async langtieu(k) {
    k.sky(0x02040f, 0x243c78); k.put('mist', X, 930, 1000, { tint: 0x6a8ac8, alpha: 0.8 }); k.form(700, { size: 1.1, gapX: 320 }); const cards = k.cards();
    const moons = each(9, (i) => { const p = polar({ x: X, y: 560 }, -Math.PI + (Math.PI * (i + 0.5)) / 9, 310, 1.45); return k.put('crescent', p.x, p.y, 150, { depth: 1500, angle: -90 + i * 22, alpha: 0.12 }); });
    k.weather('spark', { y: { min: 0, max: 900 }, lifespan: 2600, frequency: 30, scale: { start: 0.5, end: 0 }, tint: 0xffffff, blendMode: 'ADD', advance: 2400 }, 1403);
    k.play('god'); for (const o of moons) { k.to(o, { alpha: 1, scaleX: o.k0 * 1.15, scaleY: o.k1 * 1.15 }, 120, 'Back.out'); k.glow(o, 0xa8c8ff, 240, 260, 1501); await k.wait(62); } await k.wait(160);
    const ghost = k.hero(X, 900, 330, 1640, false).setTint(0x8ab0ff).setAlpha(0);
    for (const [i, o] of moons.entries()) {
      if (i === 8) break; const v = cards[i % cards.length], s = i % 2 ? 1 : -1; ghost.setPosition(v.spot.x + s * 170, v.spot.y + 130).setFlipX(s > 0).setAlpha(0.85); k.to(ghost, { x: v.spot.x - s * 190, alpha: 0 }, 130);
      fly(k.scene, o.setDepth(1650), { x: o.x, y: o.y }, { x: (o.x + v.spot.x) / 2 + s * 120, y: 420 }, v.spot, 120); k.scene.tweens.add({ targets: o, angle: '+=420', duration: 130 }); await k.wait(118);
      o.setVisible(false); k.play('hit'); k.slash(v.center, -50 + i * 37, i % 2 ? 0xffffff : 0x5a9aff, { size: 360, bow: 60, width: 26, dur: 300 }); k.cam.shock(v.center, 0.3, 300, 300); v.card.setAngle(s * 7); k.after(70, () => v.card.setAngle(0));
    }
    ghost.setAlpha(0); const last = moons[8]; k.cam.mood(0.7, 0.8); k.to(last, { x: X, y: 300, angle: 1080, scaleX: last.k0 * 3.6, scaleY: last.k1 * 3.6 }, 420, 'Cubic.out'); await k.wait(520); // vầng cuối phình to
    last.setDepth(1660); await k.to(last, { y: 700, angle: 1440, scaleX: last.k0 * 5, scaleY: last.k1 * 5 }, 170, 'Expo.in'); k.play('godhit'); k.cam.hold(140).ink(0x5a9aff, 80).split({ x: X, y: 700 }, 0, 50, 200); k.boom({ x: X, y: 700 }, 1, 0xa8c8ff); k.to(last, { alpha: 0 }, 260); k.blossom(1.5);
  },

  // Thế giới thành tranh thủy mặc, bóng mực hiện rồi mất, nét cuối là nét son
  async macanh(k) {
    box(k, 1402, 0xefe4cc); k.put('peaks', X, 300, 1000, { tint: 0xa89c88, alpha: 0.5 }); k.put('enso', X, MID.y, 860, { tint: 0x1a1210, alpha: 0.35 }); k.form(MID.y);
    for (let i = 0; i < 5; i++) k.put('splat', rand(40, 680), rand(80, 1060), rand(120, 280), { depth: 1404, tint: 0x1a1210, alpha: 0.5, angle: rand(0, 360) });
    const ink = k.hero(X, 900, 420, 1640, false).setTintFill(0x0c0806).setAlpha(0), strokes = [];
    k.play('god'); await k.wait(300);
    for (let i = 0; i < 8; i++) {
      const v = k.cards()[i % Math.max(1, k.cards().length)], s = i % 2 ? 1 : -1, a = [-28, 34, -64, 12, 70, -12, 48, -45][i]; if (!v) break;
      ink.setPosition(v.spot.x + s * 150, v.spot.y + 200).setFlipX(s > 0).setAlpha(0.95); k.to(ink, { alpha: 0, x: v.spot.x - s * 60 }, 170); k.play('hit');
      cut(k.scene, v.center, a, 0x0c0806, { size: 620, bow: 40, width: 60, dur: 420, ink: true }); const o = k.put('slash3', v.center.x, v.center.y, 460, { depth: 1620, angle: a, tint: 0x14090c, alpha: 0 }); k.after(130, () => o.setAlpha(0.9)); strokes.push(o);
      k.put('splat', v.spot.x + rand(-120, 120), v.spot.y + rand(-120, 120), rand(60, 150), { depth: 1610, tint: 0x0c0806, angle: rand(0, 360) }); k.shake(60, 0.006); await k.wait(170 - i * 10);
    }
    await k.wait(220); const dark = box(k, 1405, 0x0a0604).setAlpha(0); k.to(dark, { alpha: 1 }, 120); k.cam.mood(0.4, 0.8); await k.wait(260); // đảo nền đen, một nét son quét ngang trời
    k.play('godhit'); const son = k.put('slash3', X, MID.y, 1100, { depth: 1700, angle: -14, tint: 0xe01838 }); son.scaleY *= 2.2; const full = son.scaleX; son.scaleX = 0.01; await k.to(son, { scaleX: full }, 110, 'Expo.out');
    k.cam.hold(170).ink(0xd01838, 120).split(MID, -14, 46, 220); await k.wait(120); strokes.forEach((o) => o.setVisible(false)); k.boom(MID, 1, 0xd01838); k.to(son, { alpha: 0 }, 380); k.blossom(1.1);
  },

  // Ao sen đêm: đồng đội ngồi trên đài sen nổi lên mặt nước, ánh sáng hồng rót xuống từng người
  async honglien(k) {
    k.sky(0x0a0418, 0x4a1a5a); k.put('moon', X, 200, 260, { tint: 0xffd8ea }); k.keep(k.scene.add.rectangle(-60, 640, WIDE, 800, 0x1a0a38, 0.75).setOrigin(0).setDepth(1406)); const glint = k.put('rays', X, 200, 1300, { tint: 0xffa6c8, add: true, alpha: 0.2 }); k.scene.tweens.add({ targets: glint, angle: 70, duration: 6000 });
    k.form(600, { size: 0.82, gapX: 222, gapY: 250 }); k.cards().forEach((v) => { v.root.y += 120; v.root.alpha = 0; });
    k.weather('fx-petal', { y: 1100, speedY: { min: -200, max: -60 }, speedX: { min: -50, max: 50 }, lifespan: 5600, frequency: 60, scale: { min: 0.2, max: 0.55 }, rotate: spinning, advance: 4000 }, 1700);
    const water = (p, r, ms) => { const g = k.keep(k.scene.add.ellipse(p.x, p.y, r * 2, r * 0.7).setStrokeStyle(6, 0xffa6c8).setDepth(1407)).setScale(0.1); k.to(g, { scale: 1, alpha: 0 }, ms); };
    k.play('god'); for (let i = 0; i < 3; i++) k.after(i * 160, () => water({ x: X, y: 780 }, 480, 900)); await k.wait(420);
    const seats = k.cards().map((v, i) => { const back = k.put('lotus4', v.spot.x, v.spot.y + 190, 250, { depth: 1455 }), front = k.put('lotus4', v.spot.x, v.spot.y + 210, 210, { depth: 1640, alpha: 0.95 }); for (const o of [back, front]) o.setScale(0.01);
      k.after(i * 90, () => { water({ x: v.spot.x, y: v.spot.y + 120 }, 170, 700); for (const o of [back, front]) k.to(o, { scaleX: o.k0, scaleY: o.k1, y: '-=90' }, 520, 'Back.out'); k.to(v.root, { y: v.spot.y, alpha: 1 }, 520, 'Back.out'); }); return { v, back, front }; });
    await k.wait(760 + seats.length * 90); for (const [i, { v }] of seats.entries()) k.after(i * 60, () => { k.beam({ x: v.spot.x, y: -60 }, { x: v.spot.x, y: v.spot.y + 90 }, 0xffa6c8, 46, 900, 1449); k.ring(v.spot, 0xffd86a, 170, 520, 12); spray(k.scene, 'fx-petal', v.spot, 240, { speed: { min: 80, max: 360 }, scale: { start: 0.6, end: 0 }, rotate: spinning, lifespan: 1000 }); });
    await k.wait(380); k.play('godhit'); const top = k.put('lotus4', X, 760, 900, { depth: 1410, alpha: 0, tint: 0xffc8dc }); top.setScale(top.k0 * 0.3); k.to(top, { alpha: 0.75, scaleX: top.k0, scaleY: top.k1, y: 560 }, 620, 'Back.out'); k.boom({ x: X, y: 600 }, 0.6, 0xff8ab0); k.blossom(1); await k.wait(300);
  },

  // Hai vòng băng kiếm quay ngược chiều nhau, siết xuyên qua nhau hai lượt
  async nguyettam(k) {
    k.sky(0x040818, 0x4a5ab8); const bloom = k.put('icebloom2', X, MID.y, 1240, { tint: 0x8ab8ff, alpha: 0.5 }); k.scene.tweens.add({ targets: bloom, angle: 120, duration: 4600 }); k.form(MID.y, { size: 0.66, gapX: 156, gapY: 152 });
    k.weather('fx-flake', { speedY: { min: 80, max: 260 }, speedX: { min: -160, max: -40 }, lifespan: 5000, frequency: 40, scale: { min: 0.1, max: 0.4 }, rotate: spinning, advance: 4000 });
    const n = 16, rings = [0, 1].map((r) => each(n, () => k.put('icesword3', X, MID.y, 0, { h: r ? 300 : 230, depth: 1640 + r, alpha: 0, tint: r ? 0xffffff : 0xa8d8ff }))), st = [{ a: 0, r: 620 }, { a: 0, r: 760 }];
    const place = () => rings.forEach((list, r) => list.forEach((o, i) => { const a = st[r].a * (r ? -1 : 1) + (i / n) * TAU + r * 0.2, p = polar(MID, a, st[r].r); o.setPosition(p.x, p.y).setAngle(a * 57.3 - 90); }));
    place(); const go = (r, cfg, ms, ease = 'Cubic.inOut') => new Promise((done) => k.scene.tweens.add({ targets: st[r], ...cfg, duration: ms, ease, onUpdate: place, onComplete: done }));
    k.play('god'); rings.flat().forEach((o) => k.to(o, { alpha: 1 }, 300)); go(0, { r: 360, a: 1.6 }, 700, 'Back.out'); await go(1, { r: 470, a: 1.4 }, 780, 'Back.out');
    go(0, { r: 120, a: 5 }, 420, 'Cubic.in'); await go(1, { r: 500, a: 2.6 }, 420); k.play('hit'); k.cam.shock(MID, 0.6, 500, 500); k.cards().forEach((v, i) => k.slash(v.center, i * 31, 0xd8f8ff, { size: 240 })); k.boom(MID, 0.35, 0x8ab8ff);
    go(0, { r: 430, a: 7 }, 380, 'Cubic.out'); await go(1, { r: 130, a: 7 }, 420, 'Cubic.in'); k.play('hit'); k.cards().forEach((v, i) => k.slash(v.center, 90 + i * 31, 0x4ac0f8, { size: 260 })); k.boom(MID, 0.45, 0xd8f8ff); await go(1, { r: 430, a: 8.4 }, 320, 'Cubic.out');
    k.cam.mood(0.6, 0.7); await k.wait(160); go(0, { r: 0 }, 130, 'Expo.in'); await go(1, { r: 0 }, 130, 'Expo.in'); rings.flat().forEach((o) => o.setVisible(false)); // cả hai cùng đâm vào
    const ice = k.cards().map((v) => k.put('iceblock', v.center.x, v.center.y, 170, { depth: 1600, alpha: 0.95 })); k.flash(0xffffff, 0.9, 260); k.play('hit'); k.cam.hold(120); await k.wait(300); ice.forEach((o) => o.setVisible(false)); k.play('godhit'); k.cam.ink(0x4ac0f8, 70); k.boom(MID, 1, 0xd8f8ff); k.form(MID.y, { dur: 160 });
    swarm(k.scene, 'icesword', 40, 800, (q, i, o) => { const a = (i / 40) * TAU, p = polar(MID, a, 60 + 760 * out(q)); o.setPosition(p.x, p.y).setAngle(a * 57.3 + 90).setAlpha(1 - q); }, { w: [22, 44] }); k.blossom(1);
  },

  // Măng trúc phá đất vươn kín trời, tiếng sáo gọi đàn bướm ngọc quấn quanh từng người
  async tinhtam(k) {
    k.sky(0x0a2a1a, 0xc8f0a0); k.put('rays', X, 160, 1500, { tint: 0xfff8c0, add: true, alpha: 0.45 }); k.form(650); k.put('mist', X, 1000, 1000, { depth: 1445, tint: 0x8ad8a0, alpha: 0.8 });
    const poles = each(13, (i) => { const back = i % 2, o = k.put('bamboo', 20 + i * 57, 1180, 0, { h: 1250 - back * 200, depth: 1406 + (back ? 0 : 1), origin: [0.5, 1], tint: back ? 0x3a8a58 : 0x8ae0a0, flipX: i % 3 === 0 }); o.scaleY = 0.01; return o; });
    k.play('god'); poles.forEach((o, i) => k.after(Math.abs(i - 6) * 50, () => { k.to(o, { scaleY: o.k1 }, 520, 'Back.out').then(() => k.loop(o, { angle: i % 2 ? 1.4 : -1.4 }, 900)); k.glow({ x: o.x, y: 1000 }, 0x8affc8, 220, 300, 1408); })); await k.wait(620);
    const flute = k.put('flute2', X, 300, 560, { depth: 1650, alpha: 0, angle: -14 }); k.to(flute, { alpha: 1, angle: -6 }, 260); for (let i = 0; i < 4; i++) k.after(200 + i * 230, () => { k.ring({ x: X, y: 300 }, i % 2 ? 0xffa8c0 : 0x8affc8, 620, 900, 14); k.cam.shock({ x: X, y: 300 }, 0.25, 800, 800); });
    const list = k.cards(); const bugs = swarm(k.scene, 'jadefly', 72, 1500, (q, i, o) => { const v = list[i % Math.max(1, list.length)]; if (!v) return; const u = part(q, o.r1 * 0.3, 0.75), a = i * 2.4 + q * 14, r = mix(60, 110, o.r2), p = { x: v.spot.x + Math.cos(a) * r, y: v.spot.y + Math.sin(a) * r * 1.1 - q * 30 }; o.setPosition(mix(X, p.x, out(u)), mix(300, p.y, out(u))).setAngle(Math.sin(i + q * 40) * 24).setAlpha(Math.min(1, u * 5) * (1 - part(q, 0.9, 1))); o.scaleX = o.size * Math.abs(Math.cos(q * 60 + i)); }, { w: [30, 56], tint: [0xffffff, 0xc8ffe0, 0xffd8e6] });
    await k.wait(1150); list.forEach((v, i) => k.after(i * 50, () => { const w = k.put('wreath', v.spot.x, v.spot.y, 230, { depth: 1450 }); w.setScale(0.02); k.to(w, { scaleX: w.k0, scaleY: w.k1, angle: 90 }, 420, 'Back.out'); k.ring(v.spot, 0xc8ffe0, 180, 480, 12); })); await bugs;
    k.to(flute, { alpha: 0 }, 260); k.play('godhit'); k.flash(0xd8ffe8, 0.5, 400); k.boom({ x: X, y: 650 }, 0.45, 0x8affc8); spray(k.scene, 'fx-petal', { x: X, y: 600 }, 260, { speed: { min: 200, max: 700 }, scale: { start: 0.7, end: 0 }, rotate: spinning, tint: 0xffc8dc, lifespan: 1200 }); k.blossom(0.9);
  },

  // Tường sóng quét ngang hai lượt, rồi ba ngọn cự xoa từ trời cắm xuống làm biển dựng đứng
  async kinhngu(k) {
    k.sky(0x040c18, 0x1a5a78); k.put('peaks', X, 240, 1000, { tint: 0x0a2438 }); k.form(MID.y); k.weather('fx-drop', { speedY: { min: 900, max: 1300 }, speedX: -300, lifespan: 1400, frequency: 9, scale: { min: 0.15, max: 0.35 }, angle: 0, tint: 0xa8e0ff, advance: 1200 }, 1700);
    const bolt = () => { const x = rand(80, 640); jagged(k.scene, { x, y: -40 }, { x: x + rand(-90, 90), y: 420 }, 0xbfe8ff, { width: 7, depth: 1407, hold: 50, fade: 180 }); k.flash(0xbfe8ff, 0.2, 120); }; k.every(420, bolt);
    const wall = (dir, ms) => { const g = each(4, (i) => { const o = k.put('wave', X - dir * 1250, 250 + i * 230, 1500, { depth: 1650 + i, tint: [0x0a5a8a, 0x1a8ac0, 0x3ab8e8, 0xa8f0ff][i], flipX: dir < 0, alpha: 0.95 }); o.scaleY *= 1.7; return k.to(o, { x: X + dir * 1300 }, ms, 'Sine.inOut'); }); return Promise.all(g); };
    k.play('god'); k.shake(2200, 0.006); for (const d of [1, -1]) { const run = wall(d, 820); await k.wait(340); k.cards().forEach((v) => k.to(v.root, { x: v.spot.x + d * 70, angle: d * 16 }, 200)); await k.wait(260); await k.form(MID.y, { dur: 180 }); if (d < 0) await run; }
    const spear = (x, y, h) => k.put('harpoon3', x, y - 1250, 0, { h, depth: 1680, origin: [0.5, 1], flipY: true });
    for (const [x, y, h] of [[170, 660, 620], [550, 700, 620], [X, 690, 980]]) { const o = spear(x, y, h), big = h > 700; if (big) { k.cam.mood(0.5, 0.8); k.play('god'); await k.wait(260); } await k.to(o, { y }, big ? 150 : 170, 'Expo.in'); k.play('godhit'); k.beam({ x, y: -60 }, { x, y: 1300 }, big ? 0x5affe0 : 0x1ab4ff, big ? 120 : 46, big ? 700 : 420); spray(k.scene, 'fx-drop', { x, y }, 180, { speed: { min: 300, max: 1100 }, angle: { min: 220, max: 320 }, gravityY: 1400, scale: { start: 1, end: 0.2 }, quantity: 5, tint: k.t.colors, lifespan: 900 }); if (big) { k.cam.hold(140).ink(0x1ab4ff, 70); } k.boom({ x, y }, big ? 1 : 0.4, 0x5affe0); k.after(560, () => k.to(o, { alpha: 0 }, 260)); await k.wait(big ? 80 : 130); }
    k.blossom(1.2);
  },

  // Bàn tay Phật từ trên cao ấn xuống ba lần, mỗi lần lớn hơn và in lại dấu vàng
  async dongnhan(k) {
    k.sky(0x1a0c02, 0xa8661a); const sun = k.put('seal-coin', X, MID.y, 1150, { tint: 0xffd86a, add: true, alpha: 0.28 }); k.scene.tweens.add({ targets: sun, angle: 60, duration: 5000 }); k.form(MID.y); k.weather('fx-coin', { speedY: { min: 120, max: 320 }, lifespan: 4600, frequency: 80, scale: { min: 0.1, max: 0.3 }, rotate: spinning, advance: 4000 });
    k.play('god'); await k.wait(260);
    for (const [i, [x, y, w, a]] of [[220, 470, 520, -14], [510, 640, 600, 12], [X, MID.y, 980, 0]].entries()) {
      const big = i === 2, shade = k.keep(k.scene.add.ellipse(x, y, w * 0.8, w * 0.9, 0x000000, 0.5).setDepth(1451)).setScale(1.6).setAlpha(0), o = k.put('palm4', x, y, w, { depth: 1680, angle: a, alpha: 0, tint: big ? 0xfff0b0 : 0xffffff }); if (big) { k.cam.mood(0.6, 0.8); k.play('god'); }
      o.setScale(o.k0 * 3.4); k.to(shade, { alpha: 0.6, scale: 1 }, big ? 520 : 300, 'Quad.in'); k.to(o, { alpha: 0.9, scaleX: o.k0 * 2.2, scaleY: o.k1 * 2.2 }, big ? 420 : 190); await k.wait(big ? 480 : 200); await k.to(o, { alpha: 1, scaleX: o.k0, scaleY: o.k1 }, 110, 'Expo.in');
      k.play('godhit'); k.cards().forEach((v) => { v.root.setScale(0.86 * 1.12, 0.86 * 0.6); k.to(v.root, { scaleX: 0.86, scaleY: 0.86 }, 360, 'Elastic.out'); }); k.cam.hold(big ? 160 : 60); if (big) k.cam.ink(0xffb81e, 80); k.boom({ x, y }, big ? 1 : 0.5, GOLD); for (let j = 0; j < 4 + i * 3; j++) jagged(k.scene, { x, y }, polar({ x, y }, j * 2.1, w * 0.75), 0xffe880, { width: 8, jitter: 34, hold: 300, fade: 300, depth: 1456 });
      const print = k.put('palm4', x, y, w, { depth: 1453, angle: a, add: true, alpha: 0.7, tint: 0xff9a1a }); k.to(print, { alpha: 0.25 }, 600); k.to(o, { alpha: 0, scaleX: o.k0 * 1.3, scaleY: o.k1 * 1.3 }, 260); await k.wait(big ? 60 : 110);
    }
    k.blossom(1.1);
  },

  // Hai bánh răng trời ăn khớp, nghiến cả chiến trường ở giữa, sắt lỏng đổ xuống
  async bachhoa(k) {
    k.sky(0x0c0608, 0x3a1a10); const cogs = [[40, 360, 720], [690, 800, 820]].map(([x, y, w], i) => k.put('seal-gear2', x + (i ? 700 : -700), y, w, { depth: 1640, tint: i ? 0xd88a4a : 0xb8a090 })), small = k.put('seal-gear2', 600, 180, 330, { depth: 1410, tint: 0x6a4a3a }); k.form(MID.y, { size: 0.78, gapX: 180 });
    const spin = { v: 0 }; k.every(30, () => { cogs[0].angle += spin.v; cogs[1].angle -= spin.v * 0.88; small.angle += spin.v * 2; }); k.weather('spark', { y: 1120, speedY: { min: -500, max: -200 }, lifespan: 1800, frequency: 14, scale: { start: 1, end: 0 }, tint: k.t.colors, blendMode: 'ADD' });
    k.play('god'); k.to(cogs[0], { x: 60 }, 520, 'Back.out'); await k.to(cogs[1], { x: 680 }, 520, 'Back.out'); k.play('strike'); k.shake(160, 0.012); k.to(spin, { v: 4 }, 500); await k.wait(360);
    for (let i = 0; i < 5; i++) { // từng nấc răng
      k.play('strike'); k.to(cogs[0], { x: 110 + i * 26, y: 380 + i * 18 }, 90, 'Back.out'); k.to(cogs[1], { x: 630 - i * 26, y: 780 - i * 22 }, 90, 'Back.out'); k.shake(90, 0.01); k.cards().forEach((v) => k.to(v.root, { x: mix(v.spot.x, X, 0.12 * (i + 1)), angle: (i % 2 ? 1 : -1) * 8 }, 80));
      spray(k.scene, 'dash', { x: X + rand(-60, 60), y: MID.y + rand(-160, 160) }, 90, { speed: { min: 300, max: 1100 }, scale: { start: 1.3, end: 0 }, tint: k.t.colors, blendMode: 'ADD', gravityY: 900, quantity: 6, lifespan: 700, rotate: spinning }); await k.wait(150 - i * 14);
    }
    k.to(spin, { v: 16 }, 300); k.tremble(460, 8); const melt = k.keep(k.scene.add.graphics().setDepth(1660).setBlendMode('ADD')); await animate(k.scene, 460, (q) => { melt.clear(); for (const [w, c, a] of [[260, 0xff3a0a, 0.5], [160, 0xff9a1a, 0.8], [70, 0xfff0b0, 1]]) melt.fillStyle(c, a).fillRect(X - w / 2, -60, w, 1200 * q * q); });
    k.play('godhit'); k.cam.hold(150).ink(0xff4a1a, 70); k.form(MID.y); k.boom(MID, 1, 0xffa02a); k.to(melt, { alpha: 0 }, 360); cogs.forEach((o, i) => k.to(o, { x: i ? 1200 : -500, angle: '+=200' }, 480, 'Cubic.in'));
    spray(k.scene, 'spark', MID, 220, { speed: { min: 300, max: 1200 }, scale: { start: 2.4, end: 0 }, tint: [0xfff0b0, 0xff9a1a, 0xff3a0a], blendMode: 'ADD', gravityY: 1100, quantity: 10, lifespan: 900 }); k.blossom(1.2);
  },

  // Ma đao cao hơn cả bầu trời: quét trái, quét phải, rồi bổ dọc
  async daminh(k) {
    k.sky(0x0a0104, 0x4a0a1a); k.put('moon', X, 230, 360, { tint: 0x9a0a1a }); k.form(600); for (const [y, f, d] of [[980, false, 1412], [1060, true, 1650]]) { const o = k.put('firesea', X, y, 1080, { depth: d, flipX: f, tint: 0xff8a6a }); k.loop(o, { scaleY: o.k1 * 1.3 }, 380); }
    k.weather('spark', { y: 1100, speedY: { min: -600, max: -240 }, lifespan: 1800, frequency: 12, scale: { start: 1.3, end: 0 }, tint: k.t.colors, blendMode: 'ADD' });
    const hub = { x: X, y: 1180 }, blade = k.put('mablade3', hub.x, hub.y + 900, 0, { h: 1180, depth: 1680, origin: [0.5, 0.96], angle: -70 }), fire = k.keep(k.scene.add.graphics().setDepth(1670).setBlendMode('ADD'));
    k.play('god'); k.shake(700, 0.006); await k.to(blade, { y: hub.y }, 480, 'Back.out');
    const sweep = async (from, to, ms, color) => { // quạt lửa theo lưỡi đao
      await animate(k.scene, ms, (q) => { const e = q * q * (3 - 2 * q), a = mix(from, to, e); blade.angle = a; fire.clear(); for (let i = 0; i < 9; i++) { const b = mix(a, from, i * 0.07), r = b / 57.3; fire.lineStyle(60 - i * 5, color, 0.4 * (1 - i / 9)).lineBetween(hub.x + Math.sin(r) * 330, hub.y - Math.cos(r) * 330, hub.x + Math.sin(r) * 1120, hub.y - Math.cos(r) * 1120); } }); fire.clear(); };
    for (const s of [1, -1]) { k.after(150, () => { k.play('hit'); k.flash(0xff5a1a, 0.4, 200); k.cards().forEach((v) => { k.slash(v.center, s * 12, 0xffb040, { size: 300, width: 30 }); k.to(v.root, { x: v.spot.x + s * 46, angle: s * 10 }, 120); spray(k.scene, 'fx-flame', v.center, 90, { speed: { min: 80, max: 360 }, scale: { start: 0.9, end: 0 }, tint: k.t.colors, blendMode: 'ADD', lifespan: 600, rotate: spinning }); }); k.cam.split({ x: X, y: 600 }, s * 6, 26, 120); k.shake(200, 0.014); }); await sweep(-70 * s, 70 * s, 340, 0xff5a1a); k.form(600, { dur: 200 }); await k.wait(130); }
    k.play('god'); k.cam.mood(0.8, 0.8); await k.to(blade, { angle: 0, y: hub.y - 260 }, 320, 'Cubic.out'); k.glow({ x: X, y: 300 }, 0xff3a12, 1000, 500, 1675); await k.wait(240); blade.setOrigin(0.5, 0.04).setPosition(X, -260); blade.setFlipY(true); // lật mũi xuống
    await k.to(blade, { y: 260 }, 120, 'Expo.in'); k.play('godhit'); k.cam.hold(150).ink(0xff3a12, 80).split({ x: X, y: 600 }, 90, 56, 220); k.boom({ x: X, y: 600 }, 1, 0xff6a1a); k.to(blade, { alpha: 0 }, 420); for (let i = 0; i < 9; i++) k.after(i * 26, () => k.beam({ x: 40 + i * 80, y: 1300 }, { x: 40 + i * 80, y: 200 + Math.abs(i - 4) * 120 }, i % 2 ? 0xffb040 : 0xff3a12, 44, 460)); k.blossom(1.2);
  },

  // Ba vòng lông vũ lửa quay quanh chiến trường, lần lượt siết lại và bốc cháy
  async hoalinh(k) {
    k.sky(0x1a0418, 0xc8481a); k.put('rays', X, MID.y, 1700, { tint: 0xffd860, add: true, alpha: 0.3 }); const seal = k.put('seal-phoenix', X, MID.y, 900, { tint: 0xffb040, add: true, alpha: 0.4 }); k.scene.tweens.add({ targets: seal, angle: -200, duration: 5000 }); k.form(MID.y, { size: 0.66, gapX: 156, gapY: 152 });
    const wheels = [[14, 300, 1, 0xffd860], [18, 400, -1, 0xff8a3a], [22, 500, 1, 0xff3a5a]].map(([n, r, dir, tint]) => ({ r, dir, a: 0, st: { r: 900, v: 0.05 }, list: each(n, () => k.put('phfeather3', -300, 0, 0, { h: 190, depth: 1640, tint })) }));
    k.every(16, () => wheels.forEach((w) => { w.a += w.st.v * w.dir; w.list.forEach((o, i) => { const a = w.a + (i / w.list.length) * TAU, p = polar(MID, a, w.st.r); o.setPosition(p.x, p.y).setAngle(a * 57.3 + (w.dir > 0 ? 160 : 20)); }); }));
    k.play('god'); wheels.forEach((w, i) => k.after(i * 120, () => k.to(w.st, { r: w.r }, 620, 'Back.out'))); await k.wait(900);
    for (const [i, w] of wheels.entries()) {
      const last = i === 2; k.to(w.st, { v: 0.16 }, 240); await k.wait(200); await k.to(w.st, { r: 60 }, last ? 260 : 220, 'Cubic.in'); w.list.forEach((o) => o.setVisible(false)); k.play('godhit'); if (last) k.cam.hold(130).ink(0xff6a1a, 70);
      k.boom(MID, last ? 1 : 0.45, k.t.colors[i]); spray(k.scene, 'fx-phfeather', MID, 160, { speed: { min: 300, max: 1000 }, scale: { start: 0.9, end: 0 }, rotate: spinning, quantity: 4, lifespan: 800 }); if (last) { const bird = k.put('phoenix', X, 900, 400, { depth: 1660, add: true }); k.to(bird, { y: 240, scaleX: bird.k0 * 3.4, scaleY: bird.k1 * 3.4, alpha: 0 }, 760, 'Cubic.out'); }
      k.blossom(0.8); await k.blow(i); await k.wait(80);
    }
  },

  // Sáu huyết ảnh vây tròn, kẻ nào cũng là thật, lần lượt xé qua con mồi
  async xichhuyet(k) {
    k.sky(0x100004, 0xa00a1a); const eyes = k.put('eyes', X, 180, 620, { tint: 0xff3a2a, add: true, alpha: 0.7 }); k.loop(eyes, { alpha: 0.3 }, 260); k.form(MID.y, { size: k.targets.length < 3 ? 1.1 : 0.7, gapX: 170, gapY: 160 }); for (let i = 0; i < 6; i++) k.put('splat', rand(40, 680), rand(160, 1000), rand(180, 380), { depth: 1405, tint: 0x3a0208, angle: rand(0, 360), alpha: 0.8 });
    const men = each(6, (i) => { const p = polar({ x: X, y: MID.y + 80 }, (i / 6) * TAU - 1.571, 320, 1.15), o = k.hero(p.x, p.y + 90, 300, 1500 + p.y / 10, false).setTintFill(0x140002).setAlpha(0).setFlipX(p.x < X); o.at = { x: p.x, y: p.y + 90 }; return o; });
    k.play('god'); for (const o of men) { k.to(o, { alpha: 0.95 }, 120); k.glow({ x: o.x, y: o.y - 130 }, 0xff2a1a, 260, 240, 1499); await k.wait(70); } k.cam.mood(0.5, 0.9); await k.wait(240);
    for (let w = 0; w < 6; w++) {
      const v = k.waveView(w); if (!v) break; const o = men[w], last = !k.waveView(w + 1), at = v.center, dx = at.x - o.x, dy = at.y + 90 - o.y, a = aim(dx, dy); o.clearTint().setDepth(1660);
      if (last) { // cả sáu cùng lao vào
        k.cam.mood(0.8, 0.9); await k.wait(160); men.forEach((m) => { m.setVisible(true).setAlpha(0.95); k.to(m, { x: at.x, y: at.y + 90, alpha: 0 }, 150, 'Expo.in'); }); await k.wait(150); for (let i = 0; i < 6; i++) k.slash(at, i * 30, i % 2 ? 0xff7a2a : 0xff1a1a, { size: 620, bow: 24, width: 44, dur: 380 }); k.cam.hold(150).ink(0xe00c18, 90);
      } else { k.to(o, { x: o.x + dx * 2, y: o.y + dy * 2, alpha: 0 }, 190, 'Cubic.in'); await k.wait(110); k.slash(at, a - 90, 0xff2a1a, { size: 460, bow: 18, width: 34, dur: 280 }); }
      k.play('godhit'); k.boom(at, last ? 1 : 0.35, 0xe00c18); k.put('splat', at.x + rand(-90, 90), at.y + rand(-90, 90), rand(90, 200), { depth: 1456, tint: 0x9a0614, angle: rand(0, 360), alpha: 0.85 }); await k.blow(w); await k.wait(last ? 100 : 50);
    }
  },

  // Lưới độc giăng kín trời, Thiên Chu tụt xuống theo tơ, cắn từng con mồi
  async voanh(k) {
    k.sky(0x05030c, 0x2a3a10); k.form(MID.y + 40); const hub = { x: X, y: 470 }, web = k.keep(k.scene.add.graphics().setDepth(1640)), n = 14, arm = each(n, (i) => ({ a: (i / n) * TAU + 0.1, r: 620 + (i % 3) * 90 }));
    k.weather('spark', { y: 1120, speedY: { min: -240, max: -60 }, lifespan: 3600, frequency: 26, scale: { start: 1.1, end: 0 }, tint: [0x8ae01a, 0xa03aff], blendMode: 'ADD', advance: 2600 }, 1445);
    const draw = (q, glow = 0) => { web.clear(); const set = (w) => web.lineStyle(w + glow * 4, glow ? 0x9aff3a : 0xd8e8c8, 0.5 + glow * 0.5); set(4); for (const { a, r } of arm) web.lineBetween(hub.x, hub.y, hub.x + Math.cos(a) * r * Math.min(1, q * 2), hub.y + Math.sin(a) * r * Math.min(1, q * 2)); set(2.5); for (let s = 1; s <= 9; s++) { if (q * 10 - 2 < s) break; web.beginPath(); for (let i = 0; i <= n; i++) { const A = arm[i % n].a, B = arm[(i + 1) % n].a + (i % n === n - 1 ? TAU : 0), R = s * 74, m = (A + B) / 2; if (!i) web.moveTo(hub.x + Math.cos(A) * R, hub.y + Math.sin(A) * R); else web.lineTo(hub.x + Math.cos(A) * R, hub.y + Math.sin(A) * R); if (i < n) web.lineTo(hub.x + Math.cos(m) * R * 0.9, hub.y + Math.sin(m) * R * 0.9); } web.strokePath(); } };
    k.play('god'); await animate(k.scene, 760, (q) => draw(q)); k.tremble(900, 5); const spider = k.put('spider3', X, -380, 620, { depth: 1690 }), silk = k.keep(k.scene.add.rectangle(X, -60, 5, 10, 0xe8f0d8).setOrigin(0.5, 0).setDepth(1689)); k.every(16, () => { silk.setPosition(spider.x, -60).setSize(5, Math.max(10, spider.y + 60)); silk.setVisible(spider.visible); });
    await k.to(spider, { y: 330 }, 520, 'Back.out'); k.play('god'); k.loop(spider, { scaleX: spider.k0 * 1.05 }, 160); await k.wait(200);
    for (const [i, v] of k.cards().entries()) { await k.to(spider, { x: v.spot.x, y: v.spot.y - 60 }, 110, 'Cubic.in'); k.play('hit'); k.glow(v.center, 0x8ae01a, 320, 260, 1695); v.sprite.setTint(0x8ae01a); k.shake(80, 0.01); k.cam.shock(v.center, 0.3, 300, 260); spray(k.scene, 'fx-drop', v.center, 80, { speed: { min: 120, max: 500 }, scale: { start: 0.7, end: 0 }, tint: [0x8ae01a, 0xa03aff], lifespan: 600, rotate: spinning }); if (i > 5) break; }
    await k.to(spider, { x: X, y: 120 }, 240, 'Cubic.out'); k.cam.mood(0.7, 0.8); for (const g of [0.3, 0, 0.6, 0.1, 1]) { draw(1, g); await k.wait(70); } await k.to(spider, { y: hub.y + 60, scaleX: spider.k0 * 1.7, scaleY: spider.k1 * 1.7 }, 130, 'Expo.in'); // lưới bừng sáng rồi nổ theo nhện chúa
    web.setVisible(false); spider.setVisible(false); for (const v of k.cards()) v.restoreTint(); k.play('godhit'); k.cam.hold(150).ink(0x7ae01a, 90); k.boom(MID, 1, 0x9aff3a); for (let i = 0; i < n; i++) jagged(k.scene, hub, polar(hub, arm[i].a, 700), i % 2 ? 0x9aff3a : 0xa03aff, { width: 8, jitter: 20, hold: 200, fade: 300 }); k.blossom(1.1);
  },

  // Sáu chục lưỡi băng treo lơ lửng giữa thời gian đứng yên, búng tay một cái là rơi
  async diettuyet(k) {
    k.sky(0x8aa8d0, 0xf4f9ff); k.put('mist', X, 180, 1100, { tint: 0xffffff, alpha: 0.8 }); k.put('snowgraves', X, 860, 1000, { depth: 1406, tint: 0xc0d4ea }); k.form(MID.y + 60);
    const list = k.cards(), hang = each(60, (i) => { const v = list[i % Math.max(1, list.length)], a = rand(-2.9, -0.25), r = rand(250, 560), to = v?.spot ?? MID, p = polar(to, a, r), o = k.put('frostblade', p.x, p.y, rand(40, 66), { depth: 1640 + (i % 9) * 0.1, alpha: 0, angle: aim(to.x - p.x, to.y - p.y) }); o.to = to; return o; });
    const dust = each(40, () => k.keep(k.scene.add.circle(rand(0, 720), rand(0, 1100), rand(2, 6), 0xffffff).setDepth(1645))), me = k.hero(X, 1040, 360, 1650, false); // tuyết cũng đứng yên
    k.play('god'); for (let i = 0; i < hang.length; i += 4) { hang.slice(i, i + 4).forEach((o) => { o.setAlpha(1); o.setScale(o.k0 * 1.6); k.to(o, { scaleX: o.k0, scaleY: o.k1 }, 180); }); await k.wait(40); } k.cam.mood(0.1, 0.6); await k.wait(420);
    k.to(me, { alpha: 0 }, 160); k.play('cut'); k.ring({ x: X, y: 860 }, 0xffffff, 900, 420, 20); await k.wait(160); dust.forEach((o) => k.to(o, { y: '+=700' }, 400, 'Cubic.in'));
    hang.forEach((o, i) => k.scene.tweens.add({ targets: o, x: o.to.x + rand(-50, 50), y: o.to.y + rand(-60, 60), delay: (i % 12) * 14, duration: 130, ease: 'Expo.in' })); await k.wait(150); k.play('hit'); k.tremble(260, 9); k.shake(300, 0.016); await k.wait(170);
    const night = box(k, 1404, 0x050c22).setAlpha(0); k.to(night, { alpha: 1 }, 80); k.flash(0xffffff, 1, 300); await k.wait(240); hang.forEach((o) => o.setVisible(false)); k.play('godhit'); k.cam.hold(140).ink(0x5ac8ff, 70); k.boom({ x: X, y: MID.y + 60 }, 1, 0xb8ecff);
    for (const v of k.cards()) k.put('icelotus', v.center.x, v.center.y + 70, 200, { depth: 1450, alpha: 0.9 }); swarm(k.scene, 'shard', 80, 900, (q, i, o) => { const s = list[i % Math.max(1, list.length)]?.spot ?? MID, p = polar(s, i * 2.4, 420 * o.r1 * out(q)); o.setPosition(p.x, p.y + 260 * q * q).setAngle(i * 47 + q * 500).setAlpha(1 - q); }, { w: [14, 44], tint: [0xffffff, 0xbfeaff, 0x8a9aff] }); k.blossom(1.1);
  },

  // Ma kiếm từ lòng đất đâm lên từng hàng, dồn tới chân địch rồi chụm lại như móng vuốt
  async phanthien(k) {
    k.sky(0x08000a, 0x5a0a2a); const seal = k.put('ninefires', X, MID.y, 1000, { tint: 0xff5a3a, alpha: 0.4, add: true }); k.scene.tweens.add({ targets: seal, angle: 240, duration: 5000 }); k.form(480, { size: 0.8 }); k.weather('fx-hellflame', { y: 1140, speedY: { min: -420, max: -180 }, lifespan: 2400, frequency: 50, scale: { start: 0.5, end: 0.05 }, alpha: { start: 0.9, end: 0 }, advance: 1800 });
    const me = k.hero(X, 1120, 430, 1690); k.play('god'); await k.wait(320); k.to(me, { y: 1150 }, 90); k.shake(160, 0.015);
    const all = []; for (let r = 0; r < 6; r++) { // mỗi hàng gần địch hơn
      const y = 960 - r * 96, m = 4 + (r % 2); each(m, (i) => { const x = X + (i - (m - 1) / 2) * 168 + rand(-14, 14), o = k.put('hellblade2', x, y + 60, 0, { h: 300 + r * 14, depth: 1500 + y / 20, origin: [0.5, 1], angle: (x - X) / 26 }); all.push(o); o.scaleY = 0.01; k.to(o, { scaleY: o.k1 }, 130, 'Back.out'); k.glow({ x, y }, 0xe81a4a, 220, 260, 1499); });
      k.play('hit'); k.shake(110, 0.01 + r * 0.002); k.cam.kick(0.02, { x: X, y }); if (r === 4) k.cards().forEach((v) => k.to(v.root, { y: v.spot.y - 50, angle: rand(-12, 12) }, 130)); await k.wait(128 - r * 8);
    }
    k.to([me, me.wings].filter(Boolean), { alpha: 0 }, 200); await k.wait(120); const c = { x: X, y: 480 }, claw = each(10, (i) => { const a = (i / 10) * TAU, p = polar(c, a, 760), o = k.put('hellblade2', p.x, p.y, 0, { h: 620, depth: 1680 + i * 0.1, origin: [0.5, 0.1], angle: a * 57.3 - 90 }); o.a = a; return o; }); k.play('god'); k.cam.mood(0.8, 0.8);
    await Promise.all(claw.map((o) => { const p = polar(c, o.a, 400); return k.to(o, p, 360, 'Back.out'); })); k.tremble(260, 8); await k.wait(260); await Promise.all(claw.map((o) => k.to(o, polar(c, o.a, 50), 110, 'Expo.in')));
    k.play('godhit'); k.cam.hold(170).ink(0xe81a1a, 90); k.boom(c, 1, 0xff4a2a); all.forEach((o) => k.to(o, { alpha: 0, scaleY: 0.1 }, 260)); claw.forEach((o) => k.to(o, { alpha: 0 }, 300)); spray(k.scene, 'fx-hellflame', c, 260, { speed: { min: 300, max: 1100 }, scale: { start: 1.2, end: 0 }, quantity: 6, rotate: spinning, lifespan: 900 }); k.form(480, { dur: 200 }); k.blossom(1.2);
  },
};
