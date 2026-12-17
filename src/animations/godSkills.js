// Cảnh diễn tuyệt kỹ của tướng đã tiến hóa. Mỗi tướng một hàm, nhận bộ đồ nghề k (xem godStage.js).
//   k.form(y): xếp thẻ trúng chiêu thành đội hình quanh (360, y); k.blow(i): hiện sát thương đợt i; k.boom(): cú nổ chính
// Phần chạy trước lệnh await đầu tiên là lúc dựng cảnh, màn vẫn còn che.
import { SIZE, TOP } from '../config.js';
import { animate, fly, jagged, tween } from './fx.js';
import { constellation } from './stars.js';
import { TAU, aim, mix, out, part, rand, spinning, spray, steer, swarm } from './swarm.js';

const X = SIZE.w / 2, MID = { x: X, y: 558 };
const GOLD = 0xffd45a;
const line = (k, depth, color, w, pts) => { const g = k.keep(k.scene.add.graphics().setDepth(depth)); g.lineStyle(w, color, 1).strokePoints(pts.map(([x, y]) => ({ x, y }))); return g; };
const box = (k, depth, color, alpha = 1) => k.keep(k.scene.add.rectangle(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120, color, alpha).setOrigin(0).setDepth(depth));

export const GODS = {
  // Bảy ngôi sao Bắc Đẩu thắp lên trên trời, hạ xuống kết thành cây cung; người kéo dây, bảy sao cùng bắn
  async thienlang(k) {
    k.sky(0x01030f, 0x1a3a8a); k.put('starmap', X, 420, 1250, { add: true, alpha: 0.16 }); k.put('peaks', X, 930, 1100, { tint: 0x0e1a44 }); k.put('peaks', X, 1150, 1000, { depth: 1440, tint: 0x060c22, flipX: true }); k.form(360, { size: 0.8, gapY: 176 });
    k.weather('fx-star', { y: { min: -20, max: 900 }, lifespan: 1900, frequency: 24, scale: { start: 0.26, end: 0 }, tint: [0xffffff, 0xffe08a, 0x9ab8ff], blendMode: 'ADD', advance: 2000 }, 1404);
    const me = k.hero(X, 1150, 400, 1700, false), dip = [[66, 130], [196, 96], [300, 170], [412, 236], [430, 408], [616, 430], [652, 262]]; k.play('god'); await k.wait(160);
    const sky = await constellation(k.scene, dip, { size: 96, step: 120, depth: 1648, width: 5, keep: k.keep, sound: () => k.play('star') }); k.flash(0xffe9a0, 0.35, 220); await k.wait(160);
    k.to(sky.lines, { alpha: 0 }, 160); // rời trời, kết thành thân cung
    const bend = dip.map((_, i) => { const u = (i - 3) / 3; return { x: X + u * 330, y: 760 + u * u * 150 }; }), wire = k.keep(k.scene.add.graphics().setDepth(1647).setBlendMode('ADD')), st = { pull: 0, on: 1 }, hand = () => ({ x: X, y: 910 + st.pull * 120 });
    await Promise.all(sky.stars.map((o, i) => k.wait(i * 34).then(() => k.to(o, bend[i], 420, 'Back.inOut'))));
    const draw = () => { const [a, z] = [sky.stars[0], sky.stars[6]], n = hand(); wire.clear(); for (const [w, c, o] of [[16, GOLD, 0.25], [5, 0xfff4cc, 1]]) { wire.lineStyle(w, c, o * st.on).strokePoints(sky.stars.map((s) => ({ x: s.x, y: s.y }))); wire.lineStyle(w * 0.6, c, o * st.on).lineBetween(a.x, a.y, n.x, n.y).lineBetween(n.x, n.y, z.x, z.y); } };
    k.every(16, draw); k.play('draw'); k.flash(GOLD, 0.25, 200); for (const p of bend) k.glow(p, GOLD, 260, 420, 1646);
    const arrows = bend.map((p) => k.put('stararrow', X, 910, 0, { h: 260, depth: 1652, origin: [0.5, 0.9], alpha: 0 })); arrows.forEach((o) => k.to(o, { alpha: 1 }, 160));
    k.tremble(760, 3); k.shake(800, 0.005); k.scene.tweens.add({ targets: st, pull: 1, duration: 700, ease: 'Cubic.inOut', onUpdate: () => arrows.forEach((o, i) => { const n = hand(); o.setPosition(n.x, n.y).setAngle(aim(bend[i].x - n.x, bend[i].y - n.y)); }) }); await k.wait(860);
    k.scene.tweens.add({ targets: st, pull: -0.1, duration: 70 }); k.play('shot'); k.cam.kick(0.06, MID); const list = k.cards();
    for (const [n, i] of [3, 2, 4, 1, 5, 0, 6].entries()) { // sao nào bắn sao nấy
      const s = bend[i], v = list[n % Math.max(1, list.length)], at = v ? v.center : { x: X, y: 360 }; arrows[i].setPosition(s.x, s.y).setAngle(aim(at.x - s.x, at.y - s.y)); k.to(arrows[i], at, 110, 'Cubic.in').then(() => arrows[i].setVisible(false));
      k.beam(s, { x: s.x + (at.x - s.x) * 2.6, y: s.y + (at.y - s.y) * 2.6 }, i % 2 ? 0xffc83a : 0x7aa0ff, 15, 460); swarm(k.scene, 'stararrow', 12, 420, (q, j, o) => { const u = part(q, o.r1 * 0.4, o.r1 * 0.4 + 0.6), e = { x: at.x + (o.r2 - 0.5) * 130, y: at.y + (o.r3 - 0.5) * 130 }; steer(o, mix(s.x, e.x, u), mix(s.y, e.y, u)); o.setAlpha(u > 0 && u < 1 ? 1 : 0); }, { w: [16, 28], depth: 1655 });
      k.after(110, () => { k.play('hit'); k.glow(at, GOLD, 320, 260, 1650); k.ring(at, 0xfff0b8, 150, 300, 12); k.shake(90, 0.012); }); await k.wait(n < 3 ? 130 : 80);
    }
    st.on = 0; sky.stars.forEach((o) => k.to(o, { alpha: 0 }, 160)); k.to(me, { alpha: 0 }, 260); await k.wait(170);
    const at = { x: X, y: 380 }; k.play('godhit'); k.cam.hold(140).ink(0xffc83a, 80); k.boom(at, 1, 0xffe08a); for (let i = 0; i < 4; i++) k.slash(at, i * 45, i % 2 ? 0xfff6d0 : 0xffc83a, { size: 1100, bow: 4, width: 22, dur: 460 }); // ngôi sao tám cánh
    swarm(k.scene, 'star', 90, 1000, (q, i, o) => { const a = i * 2.4, r = 60 + 700 * out(q) * (0.4 + o.r1 * 0.6); o.setPosition(at.x + Math.cos(a) * r, at.y + Math.sin(a) * r + 160 * q * q).setAlpha(1 - q * q).setAngle(q * 200); }, { w: [18, 54], tint: [0xffffff, 0xffd45a, 0x9ab8ff], add: true }); k.blossom(1.2);
  },

  // Hai nắm đấm núi lửa từ hai bên khép lại, nghiến, rồi đấm sập lần nữa
  async thietson(k) {
    k.sky(0x12040a, 0x7a220a); k.put('volcano', X, 840, 1000, { tint: 0x8a5a5a });
    k.weather('fx-rock', { y: 1150, speedY: { min: -420, max: -160 }, lifespan: 3000, frequency: 60, scale: { min: 0.15, max: 0.6 }, rotate: spinning, advance: 1800 });
    k.weather('spark', { y: 1100, speedY: { min: -700, max: -300 }, lifespan: 1600, frequency: 12, scale: { start: 1.3, end: 0 }, tint: k.t.colors, blendMode: 'ADD' });
    const L = k.put('stonefist', -60, MID.y, 660, { depth: 1650, origin: [1, 0.5] }), R = k.put('stonefist', 780, MID.y, 660, { depth: 1651, origin: [0, 0.5], flipX: true });
    k.play('god'); k.shake(1500, 0.006); await k.wait(260);
    const both = (dx, ms, ease) => Promise.all([k.to(L, { x: X - dx }, ms, ease), k.to(R, { x: X + dx }, ms, ease)]);
    await both(320, 520, 'Cubic.out'); await both(400, 260, 'Sine.inOut');
    const press = (s) => k.cards().forEach((v) => k.to(v.root, { x: X + (v.spot.x - X) * s, scaleX: 0.86 * s }, 90));
    press(0.6); await both(96, 130, 'Cubic.in'); k.play('godhit'); k.boom(MID, 0.6);
    for (let i = 0; i < 8; i++) jagged(k.scene, MID, { x: X + rand(-320, 320), y: MID.y + rand(-420, 420) }, 0xff7a1e, { width: 10, jitter: 50, hold: 260, fade: 300 });
    for (let i = 0; i < 4; i++) await both(i % 2 ? 90 : 104, 60, 'Sine.inOut'); // nghiến
    await both(470, 300, 'Back.in'); press(1); await k.wait(80);
    press(0.45); await both(60, 100, 'Expo.in'); k.play('godhit'); k.cam.hold(140).ink(k.t.colors[0], 70); k.boom(MID, 1);
    spray(k.scene, 'fx-rock', MID, 160, { speed: { min: 300, max: 1100 }, scale: { start: 0.9, end: 0.2 }, rotate: spinning, quantity: 5, lifespan: 900 });
    both(560, 420, 'Cubic.out'); k.form(MID.y, { dur: 200 }); await k.wait(160);
  },

  // Khổng tước cơ quan xòe đuôi kín màn hình, từng con mắt thần sáng lên rồi bắn
  async thienco(k) {
    k.sky(0x01060e, 0x07504a); k.form(820, { size: 0.74, gapY: 160 });
    k.put('rays', X, 470, 1500, { tint: 0xfff0a8, add: true, alpha: 0.2 });
    const n = 17, hub = { x: X, y: 600 }, tail = Array.from({ length: n }, (_, i) => k.put('eyefeather', hub.x, hub.y, 0, { h: i % 2 ? 470 : 560, depth: 1412 + (i % 2 ? 1 : 0), origin: [0.5, 1], alpha: 0 }));
    const bird = k.put('peacock', X, 1180, 230, { depth: 1420 });
    k.weather('fx-pear', { speedY: { min: 90, max: 220 }, speedX: { min: -60, max: 60 }, lifespan: 5000, frequency: 90, scale: { min: 0.15, max: 0.4 }, rotate: spinning, advance: 4000 });
    k.play('god'); await k.to(bird, { y: 500 }, 420, 'Back.out');
    tail.forEach((o, i) => { o.setScale(o.k0 * 0.5, o.k1 * 0.5); const a = -112 + (224 * i) / (n - 1); k.scene.tweens.add({ targets: o, angle: a, alpha: 1, scaleX: o.k0, scaleY: o.k1, delay: Math.abs(i - 8) * 34, duration: 460, ease: 'Back.out' }); });
    await k.wait(760);
    k.flash(0xfff0a8, 0.4, 260); k.ring(hub, 0x1ee0a8, 620, 600, 20);
    const eye = (o) => { const a = (o.angle - 90) / 57.3, r = o.displayHeight * 0.78; return { x: hub.x + Math.cos(a) * r, y: hub.y + Math.sin(a) * r }; };
    for (let w = 0; w < 3; w++) {
      const lit = tail.filter((_, i) => i % 3 === w);
      lit.forEach((o) => k.glow(eye(o), GOLD, 190, 420, 1600)); await k.wait(220);
      k.play('godhit'); const list = k.cards();
      lit.forEach((o, i) => { const v = list[i % Math.max(1, list.length)]; if (v) k.beam(eye(o), v.center, i % 2 ? 0x2affc0 : GOLD, 13, 360); });
      tail.forEach((o) => k.scene.tweens.add({ targets: o, scaleX: o.k0 * 1.08, scaleY: o.k1 * 1.08, duration: 80, yoyo: true }));
      if (w === 2) k.cam.hold(110); k.boom({ x: X, y: 820 }, w === 2 ? 1 : 0.45); k.blossom(0.7);
      await k.blow(w); await k.wait(90);
    }
  },

  // Đứng trên biển mây, im lặng, rồi một kiếm chẻ đôi cả bầu trời
  async vanhac(k) {
    k.sky(0xffb85a, 0xfff6d8); k.put('rays', X, 420, 1700, { tint: 0xffffff, add: true, alpha: 0.7 }); k.put('moon', X, 360, 330, { tint: 0xfff0b0 });
    const halves = [-1, 1].map((s) => { // hai nửa trời đêm che kín, sẽ tách ra hai bên
      const g = k.keep(k.scene.add.graphics().setDepth(1500)), x = s < 0 ? -420 : X; g.fillGradientStyle(0x061024, 0x061024, 0x3a7ab0, 0x3a7ab0, 1).fillRect(x, TOP - 60, 780, SIZE.h + 120);
      const clouds = [[300, 0.5], [560, 0.75], [800, 1]].map(([y, a], i) => { const o = k.put('cloudsea', X, y + 120, 1150, { depth: 1501 + i, alpha: a, tint: [0x7aa8d8, 0xa8cdf0, 0xffffff][i], flipX: i % 2 > 0 }); o.setCrop(s < 0 ? 0 : 550, 0, 550, 520); if (i % 2) o.setCrop(s < 0 ? 550 : 0, 0, 550, 520); return o; });
      return { s, parts: [g, ...clouds] };
    });
    for (let i = 0; i < 6; i++) { const o = k.put('crane', -140 - i * 90, 300 + (i % 3) * 110, 120 + (i % 3) * 40, { depth: 1506 }); k.scene.tweens.add({ targets: o, x: 900 + i * 60, y: `-=${120 + i * 20}`, duration: 2100 + i * 120 }); k.loop(o, { scaleY: o.k1 * 0.7 }, 150); }
    const me = k.hero(X, 1010, 480, 1510); k.loop([me, me.wings].filter(Boolean), { y: '-=10' }, 700);
    k.play('god'); await k.wait(900);
    const sword = k.put('sword', X, 640, 0, { h: 560, depth: 1512, origin: [0.5, 1], alpha: 0, add: true }); k.glow({ x: X, y: 380 }, 0x8adcff, 560, 900, 1511);
    k.to(sword, { alpha: 1, y: 600 }, 260); await k.wait(420);
    box(k, 1520, 0x02060e, 0.85); const dark = k.keep(k.scene.add.rectangle(X, 640, 3, 1500, 0xffffff).setDepth(1530)); dark.scaleY = 0; // nhịp lặng: chỉ còn một vệt sáng
    k.play('godhit'); await k.to(dark, { scaleY: 1 }, 110, 'Expo.in'); await k.wait(240);
    k.scene.children.list.filter((o) => o.depth === 1520).forEach((o) => o.setVisible(false));
    [me, me.wings, sword].filter(Boolean).forEach((o) => k.to(o, { alpha: 0 }, 120));
    k.flash(0xffffff, 1, 420); k.cam.split(MID, 90, 60, 260).shock(MID, 1, 900, 900).hold(120); k.shake(500, 0.02); k.to(dark, { scaleX: 60, alpha: 0 }, 500);
    for (const { s, parts } of halves) k.to(parts, { x: `+=${s * 460}` }, 560, 'Cubic.out');
    await k.wait(330);
    for (let i = 0; i < 3; i++) k.after(i * 70, () => k.beam({ x: X - 40 + i * 40, y: -60 }, { x: X - 40 + i * 40, y: 1060 }, i === 1 ? 0xffffff : 0x2ab8ff, 40, 420));
    k.boom(MID, 1, 0xbfeaff); k.blossom(1.1);
    swarm(k.scene, 'blade', 40, 900, (q, i, o) => { const a = (i / 40) * TAU; o.setPosition(X + Math.cos(a) * 760 * out(q), MID.y + Math.sin(a) * 760 * out(q)).setAngle(a * 57.3 + 90).setAlpha(1 - q); }, { w: [16, 30] });
  },

  // Vầng nhật và vầng nguyệt trượt vào nhau thành nhật thực, hút tất cả vào bóng tối
  async thanhhuyen(k) {
    k.sky(0x0a1230, 0x2a3a70); k.form(820, { size: 0.76, gapY: 165 }); const c = { x: X, y: 360 };
    k.weather('spark', { y: { min: 0, max: 1000 }, lifespan: 2600, frequency: 26, scale: { start: 0.5, end: 0 }, tint: 0xffffff, blendMode: 'ADD', advance: 2400 }, 1404);
    const sun = k.put('sunwheel', -260, 520, 430, { depth: 1412 }), moon = k.put('moonwheel', 980, 520, 430, { depth: 1413 });
    k.scene.tweens.add({ targets: sun, angle: 200, duration: 3600 }); k.scene.tweens.add({ targets: moon, angle: -200, duration: 3600 });
    k.play('god'); fly(k.scene, sun, sun, { x: 40, y: 200 }, c, 1150); await fly(k.scene, moon, moon, { x: 680, y: 200 }, c, 1150);
    const night = box(k, 1405, 0x000000, 1).setAlpha(0), disc = k.keep(k.scene.add.circle(c.x, c.y, 128, 0x000000).setDepth(1416)), halo = [0, 1].map((i) => k.put('rays', c.x, c.y, 760, { depth: 1411, tint: i ? 0xa8c8ff : 0xffb040, add: true, angle: i * 20 }));
    halo.forEach((o, i) => k.scene.tweens.add({ targets: o, angle: i ? -120 : 140, duration: 2400 })); disc.setScale(0); k.to(disc, { scale: 1 }, 200, 'Back.out'); k.to(night, { alpha: 0.86 }, 260); k.to([sun, moon], { alpha: 0.35 }, 300);
    k.flash(0xffffff, 0.6, 260); k.cam.shock(c, 1, 800, 700).mood(0.6, 0.7); await k.wait(200);
    const list = k.cards().map((v) => ({ v, r: Math.hypot(v.spot.x - c.x, v.spot.y - c.y), a: Math.atan2(v.spot.y - c.y, v.spot.x - c.x) }));
    await animate(k.scene, 900, (q) => list.forEach(({ v, r, a }) => { const e = q * q, w = a + e * 7; v.root.setPosition(c.x + Math.cos(w) * r * (1 - e), c.y + Math.sin(w) * r * (1 - e)).setScale(0.76 * (1 - e * 0.9)).setAngle(e * 540).setAlpha(1 - part(q, 0.9, 1)); }));
    k.to(disc, { scale: 0.5 }, 220, 'Cubic.in'); await k.wait(320);
    k.play('godhit'); k.flash(0xffffff, 1, 420); k.cam.hold(120).ink(0x4a6eb0, 70); k.to(disc, { scale: 8, alpha: 0 }, 480); k.to([sun, moon], { alpha: 0.9 }, 200); k.to(sun, { x: 150 }, 420); k.to(moon, { x: 570 }, 420);
    await k.form(740, { dur: 190, size: 0.84 }); k.boom({ x: X, y: 740 }, 1, GOLD); k.blossom(1.1);
  },

  // Thế giới trắng không tiếng động. Những đường cắt hiện dần, tra kiếm vào vỏ thì tất cả mới vỡ
  async tuhu(k) {
    box(k, 1402, 0xf2eefc); const cast = k.hero(X, 1016, 620, 1430, false).setTintFill(0x120a24).setAlpha(0.95); k.form(400, { size: 0.82 });
    k.put('mist', X, 960, 900, { depth: 1431, tint: 0xd8ccf4, alpha: 0.9 });
    const cut = (n, color, w) => Array.from({ length: n }, (_, i) => { const a = rand(0, Math.PI), m = { x: rand(120, 600), y: rand(200, 760) }, d = 900; const g = line(k, 1600 + i * 0.01, color, rand(1, w), [[m.x - Math.cos(a) * d, m.y - Math.sin(a) * d], [m.x + Math.cos(a) * d, m.y + Math.sin(a) * d]]); g.a = a; return g.setVisible(false); });
    const show = async (list, gap) => { for (const g of list) { g.setVisible(true); await k.wait(gap); } };
    const shatter = (list, at, power) => { k.play('godhit'); k.cam.hold(power * 130).ink(0x8a4aff, 80 * power).split(at, list[0].a * 57.3, 50, 200); k.boom(at, power, 0x8a4aff); for (const g of list) k.to(g, { alpha: 0 }, 260); };
    k.play('god'); const one = cut(14, 0x2a1250, 5); await k.wait(240); await show(one, 46); await k.wait(260);
    shatter(one, { x: X, y: 400 }, 0.6); await k.blow(0);
    // Lớp thứ hai: đảo màu, đường cắt trắng trên nền tím đen
    const night = box(k, 1403, 0x0c0420).setAlpha(0); k.to(night, { alpha: 1 }, 160); cast.setTintFill(0xd8c8ff); k.put('swordhalo', X, 520, 900, { depth: 1404, tint: 0x6a3ad0, alpha: 0.5, add: true });
    const two = cut(30, 0xe8dcff, 8); k.play('god'); await show(two, 22); await k.wait(120);
    k.keep(k.scene.add.image(X, 700, 'glow').setTint(0xffffff).setBlendMode('ADD').setDepth(1440).setDisplaySize(90, 90)); await k.wait(260); // tiếng kiếm vào vỏ
    shatter(two, { x: X, y: 400 }, 1); k.blossom(1.2);
    swarm(k.scene, 'shard', 60, 800, (q, i, o) => { const a = i * 2.4; o.setPosition(X + Math.cos(a) * (60 + 700 * o.r1) * out(q), 400 + Math.sin(a) * (60 + 700 * o.r2) * out(q)).setAngle(i * 40 + q * 400).setAlpha(1 - q); }, { w: [14, 44], tint: [0xe6dcff, 0x8a4aff, 0xffffff] });
  },

  // Bóng người lướt qua trăng rằm, trăng đứt làm đôi, mỗi nửa rơi xuống một kẻ
  async langtieu(k) {
    k.sky(0x01030c, 0x16305e); k.form(830, { size: 0.95, gapX: 300 }); k.hide(); const c = { x: X, y: 380 }, tilt = -28;
    k.weather('spark', { y: { min: 0, max: 900 }, lifespan: 2600, frequency: 24, scale: { start: 0.5, end: 0 }, tint: 0xffffff, blendMode: 'ADD', advance: 2400 }, 1403);
    k.put('glacier', X, 980, 900, { depth: 1440, tint: 0x0a1428 }); const halo = k.keep(k.scene.add.image(c.x, c.y, 'glow').setTint(0x8ab8ff).setBlendMode('ADD').setDepth(1408).setDisplaySize(1300, 1300));
    const half = [0, 1].map((i) => { const o = k.put('fullmoon', c.x, c.y, 620, { depth: 1410, angle: tilt }); return o.setCrop(0, i * 380, 760, 380); });
    k.scene.tweens.add({ targets: half, scale: half[0].k0 * 1.06, duration: 1500 });
    k.play('god'); const me = k.hero(-160, 830, 360, 1450, false).setTint(0x3a5088); await k.wait(350);
    await fly(k.scene, me, { x: -160, y: 830 }, { x: 250, y: 150 }, { x: 560, y: 470 }, 620); me.setVisible(false); // bóng đen vút ngang trăng
    k.slash(c, tilt, 0xffffff, { size: 1100, bow: 8, width: 16, dur: 420 }); k.beam({ x: c.x - 620, y: c.y + 330 }, { x: c.x + 620, y: c.y - 330 }, 0xa8d0ff, 5, 700); await k.wait(520);
    k.play('godhit'); k.cam.split(c, tilt, 40, 260).hold(90); k.flash(0xffffff, 0.7, 260); k.shake(300, 0.012); k.to(halo, { alpha: 0.35 }, 500);
    const way = { x: Math.cos(tilt / 57.3), y: Math.sin(tilt / 57.3) }; k.to(half[0], { x: c.x + way.x * 90, y: c.y + way.y * 90 - 24 }, 420); await k.to(half[1], { x: c.x - way.x * 90, y: c.y - way.y * 90 + 24 }, 420);
    k.form(830, { size: 0.95, gapX: 300 }); k.cards().forEach((v) => { v.root.alpha = 0; k.to(v.root, { alpha: 1 }, 160); }); k.tremble(400, 4); await k.wait(180);
    const spots = k.cards().map((v) => v.spot), fall = half.map((o, i) => k.to(o, { x: (spots[1 - i] ?? spots[0]).x, y: 790, angle: i ? tilt - 150 : tilt + 150, scale: o.k0 * 0.62 }, 330 + i * 60, 'Cubic.in'));
    half.forEach((o) => o.setDepth(1650)); await Promise.all(fall); half.forEach((o) => o.setVisible(false)); k.play('godhit'); k.cam.hold(130).ink(0x5a9aff, 70); k.boom({ x: X, y: 830 }, 1, 0xa8d0ff); k.blossom(1.6);
    swarm(k.scene, 'shard', 54, 900, (q, i, o) => { const s = spots[i % spots.length], a = i * 2.4; o.setPosition(s.x + Math.cos(a) * (40 + 520 * o.r1) * out(q), s.y + Math.sin(a) * (40 + 420 * o.r2) * out(q) + 240 * q * q).setAngle(i * 50 + q * 500).setAlpha(1 - q); }, { w: [16, 52], tint: [0xffffff, 0xdcecff, 0x8ab4f0] });
  },

  // Sổ sinh tử mở ra, bút phán quan gạch từng cái tên, sổ gập lại là dứt
  async macanh(k) {
    k.sky(0x060103, 0x3a0410); k.hide(); k.put('enso', X, 540, 900, { tint: 0x8a1020, alpha: 0.5, angle: 40 });
    k.weather('fx-shard', { y: 1140, speedY: { min: -260, max: -90 }, lifespan: 4200, frequency: 80, scale: { min: 0.1, max: 0.4 }, rotate: spinning, tint: 0x1a0408, advance: 3000 });
    const book = k.put('deathbook', X, 520, 700, { depth: 1440 }); book.setScale(0.02, book.k1);
    k.play('god'); await k.to(book, { scaleX: book.k0 }, 360, 'Cubic.out');
    const n = k.cards().length, names = k.cards().map((v, i) => { // tên viết dọc, mỗi người một cột
      const champ = k.scene.engine.unit(v.uid).champ, x = [-272, -186, -100, 100, 186, 272][n > 3 ? i : i + 1 + (i > 0 ? 1 : 0)] ?? 0;
      const o = k.keep(k.scene.add.text(X + x, 520, (champ.short ?? champ.name).split(' ').join('\n'), { fontFamily: 'Charm', fontSize: '50px', fontStyle: 'bold', color: '#1a0608', align: 'center', lineSpacing: -6, padding: { x: 8, y: 10 } }).setOrigin(0.5).setDepth(1442).setAlpha(0));
      o.setScale(Math.min(1, 80 / o.width)); k.scene.tweens.add({ targets: o, alpha: 1, duration: 140, delay: i * 70 }); return o;
    });
    await k.wait(300 + n * 70);
    const pen = k.put('brushpen', 900, 200, 0, { h: 560, depth: 1700, origin: [0.5, 0.99], angle: 24 });
    for (const [i, o] of names.entries()) {
      await k.to(pen, { x: o.x + 34, y: 340 }, i ? 100 : 260, 'Cubic.out');
      const g = k.keep(k.scene.add.graphics().setDepth(1443)), from = { x: o.x + 30, y: 340 }, to = { x: o.x - 26, y: 700 };
      k.play('hit'); await animate(k.scene, 130, (q) => { const x = mix(from.x, to.x, q), y = mix(from.y, to.y, q); pen.setPosition(x, y); g.clear().fillStyle(0xd01838).fillPoints([{ x: from.x - 5, y: from.y }, { x: from.x + 10, y: from.y - 8 }, { x: x + 12, y }, { x: x - 10, y: y + 6 }], true); });
      o.setColor('#8a1424'); k.shake(80, 0.008); spray(k.scene, 'spark', to, 60, { speed: { min: 80, max: 320 }, scale: { start: 1.1, end: 0 }, tint: 0xd01838, lifespan: 420 }, 1701); names[i].mark = g;
    }
    await k.to(pen, { x: 980, y: 260, angle: 80 }, 200, 'Cubic.in'); k.cam.mood(0.2, 0.9); await k.wait(160);
    k.to([...names, ...names.map((o) => o.mark)], { alpha: 0 }, 90); await k.to(book, { scaleX: 0.02 }, 150, 'Expo.in'); book.setVisible(false);
    k.play('godhit'); k.form(MID.y, { size: 0.95 }); k.cam.hold(170).ink(0xd01838, 130); k.boom(MID, 1, 0xd01838);
    for (const v of k.cards()) { const s = k.put('slash', v.center.x, v.center.y, 290, { depth: 1640, angle: -56, tint: 0xd01838 }); k.after(420, () => k.to(s, { alpha: 0 }, 260)); } k.blossom(1);
    for (let i = 0; i < 5; i++) k.put('splat', rand(80, 640), rand(220, 900), rand(160, 360), { depth: 1450, tint: 0x5a0612, angle: rand(0, 360) });
  },

  // Nụ sen khổng lồ khép quanh cả đội, đập như một trái tim rồi nở bung
  async honglien(k) {
    k.sky(0x16020c, 0x8a1440); const base = { x: X, y: 800 }; k.put('rays', X, 520, 1600, { tint: 0xff8ab0, add: true, alpha: 0.35 }); k.form(540);
    for (const [y, f] of [[900, false], [990, true]]) k.put('wave', X, y, 900, { depth: 1445, tint: 0xc01a4a, flipX: f });
    k.weather('fx-petal', { speedY: { min: 80, max: 240 }, speedX: { min: -80, max: 80 }, lifespan: 5000, frequency: 70, scale: { min: 0.2, max: 0.6 }, rotate: spinning, advance: 4000 }, 1700);
    const list = Array.from({ length: 13 }, (_, i) => { const back = i % 2 > 0, o = k.put('budpetal', base.x, base.y, 0, { h: back ? 620 : 540, depth: back ? 1420 + i * 0.1 : 1640 + (6 - Math.abs(i - 6)) * 0.1, origin: [0.5, 1], angle: (i - 6) * 19 }); o.wide = (i - 6) * 15.5; o.shut = (i - 6) * 2.6; o.setScale(0.01); return o; });
    k.play('god'); list.forEach((o) => k.to(o, { scaleX: o.k0, scaleY: o.k1 }, 380, 'Back.out')); await k.wait(400);
    k.cards().forEach((v) => k.to(v.root, { x: X, y: 560, scale: 0.4 }, 520, 'Cubic.in')); await Promise.all(list.map((o) => k.to(o, { angle: o.shut }, 560, 'Cubic.in'))); k.hide();
    for (let i = 0; i < 3; i++) { // ba nhịp tim
      k.glow({ x: X, y: 540 }, 0xff4a86, 620 + i * 160, 420, 1660); k.ring({ x: X, y: 540 }, 0xffa6c8, 300 + i * 90, 420, 16); k.cam.kick(0.03 + i * 0.015, { x: X, y: 540 });
      await Promise.all(list.map((o) => tween(k.scene, { targets: o, scaleX: o.k0 * (1.1 + i * 0.04), scaleY: o.k1 * (1.04 + i * 0.02), duration: 100, yoyo: true, ease: 'Sine.out' }))); await k.wait(80);
    }
    k.play('godhit'); k.boom({ x: X, y: 540 }, 0.8, 0xffa6c8); list.forEach((o) => { k.to(o, { angle: o.wide, scaleX: o.k0 * 1.25, scaleY: o.k1 * 1.1 }, 460, 'Back.out'); if (o.depth > 1600) o.setDepth(1448); });
    spray(k.scene, 'fx-petal', { x: X, y: 540 }, 260, { speed: { min: 240, max: 900 }, scale: { start: 0.9, end: 0.1 }, rotate: spinning, quantity: 5, lifespan: 1300 });
    await k.form(500, { dur: 320 }); k.blossom(0.9);
  },

  // Gương băng mọc thành vòng, bóng nàng trong từng tấm gương cùng chém, rồi cả vòng gương vỡ
  async nguyettam(k) {
    k.sky(0x020a1e, 0x2a6aa8); k.put('icebloom', X, MID.y, 1150, { tint: 0x4a9ad8, alpha: 0.35 }); k.form(MID.y, { size: 0.7, gapX: 164, gapY: 160 });
    k.weather('fx-flake', { speedY: { min: 60, max: 200 }, speedX: { min: -50, max: 50 }, lifespan: 6000, frequency: 60, scale: { min: 0.1, max: 0.45 }, rotate: spinning, advance: 5000 });
    const n = 10, ring = Array.from({ length: n }, (_, i) => { const a = (i / n) * TAU - 1.571, x = X + Math.cos(a) * 286, y = MID.y + Math.sin(a) * 376, o = k.put('icemirror', x, y, 168, { depth: 1640 }); o.setScale(0.01, o.k1);
      const im = k.keep(k.scene.add.image(x, y, `${k.scene.textures.exists(`portrait-${k.id}+${k.evo}`) ? `portrait-${k.id}+${k.evo}` : `portrait-${k.id}`}`).setDepth(1641).setDisplaySize(140, 140).setAlpha(0).setTint(0xbfe8ff).setFlipX(i % 2 > 0)); return { o, im, a, x, y }; });
    k.play('god'); ring.forEach(({ o, im }, i) => k.after(i * 60, () => { k.to(o, { scaleX: o.k0 }, 260, 'Back.out').then(() => { k.to(im, { alpha: 0.85 }, 120); }); k.glow(o, 0xd8f8ff, 240, 260, 1641); })); await k.wait(1000);
    for (let i = 0; i < 12; i++) { // đường kiếm nối từ gương này sang gương kia
      const a = ring[(i * 3) % n], b = ring[(i * 3 + 4) % n]; k.beam(a, b, i % 2 ? 0x4ac0f8 : 0xffffff, 9, 340); k.glow(a, 0xffffff, 260, 200, 1642); if (i % 2 === 0) k.play('hit'); k.shake(60, 0.006);
      for (const v of k.cards()) v.card.setAngle(i % 2 ? 4 : -4); await k.wait(62);
    }
    k.cards().forEach((v) => v.card.setAngle(0)); const ice = k.cards().map((v) => k.put('iceblock', v.center.x, v.center.y + 6, 150, { depth: 1600, alpha: 0 })); k.to(ice, { alpha: 0.9 }, 140); k.cam.mood(0.6, 0.6); await k.wait(340);
    k.play('godhit'); k.cam.hold(130).ink(0x4ac0f8, 70); [...ring.flatMap((r) => [r.o, r.im]), ...ice].forEach((o) => o.setVisible(false)); k.boom(MID, 1, 0xd8f8ff);
    swarm(k.scene, 'shard', 90, 950, (q, i, o) => { const r = ring[i % n], a = i * 2.4; o.setPosition(r.x + Math.cos(a) * 420 * o.r1 * out(q), r.y + Math.sin(a) * 420 * o.r2 * out(q) + 300 * q * q).setAngle(i * 47 + q * 500).setAlpha(1 - q); }, { w: [14, 56], tint: [0xffffff, 0xbfeaff, 0x7ac8f8] });
    k.form(MID.y, { dur: 160 }); k.blossom(1);
  },

  // Thần lộc phi qua đồng hoa đêm, dấu chân nở hoa dưới từng đồng đội
  async tinhtam(k) {
    k.sky(0x02140e, 0x1a7a58); k.put('moon', 560, 220, 200, { tint: 0xd8ffe8 }); k.form(700);
    for (const [x, f] of [[40, false], [690, true]]) k.put('bamboo', x, 480, 170, { depth: 1406, flipX: f, tint: 0x4a9a78 }); for (const [y, f, tint] of [[470, false, 0x2a8a68], [560, true, 0x4ac090]]) k.put('mist', X, y, 1000, { depth: 1407, flipX: f, tint, alpha: 0.7 });
    k.weather('fx-jadefly', { y: 1100, speedY: { min: -160, max: -50 }, speedX: { min: -60, max: 60 }, lifespan: 5200, frequency: 110, scale: { min: 0.15, max: 0.45 }, rotate: { min: -30, max: 30 }, advance: 4000 });
    const leap = async (w, y, ms, depth, flipX, hop) => { // chạy từng bước nhảy vòng cung, sau lưng kéo vệt sáng
      const a = flipX ? 960 : -240, b = flipX ? -300 : 1020, o = k.put('deer', a, y, w, { depth, flipX }), tail = k.scene.add.particles(0, 0, 'spark', { follow: o, followOffset: { y: w * 0.1 }, lifespan: 700, frequency: 9, quantity: 2, speed: { min: 10, max: 90 }, scale: { start: 1.2, end: 0 }, tint: [0x8affc8, 0xffa8c0, 0xffffff], blendMode: 'ADD' }).setDepth(depth - 1);
      await animate(k.scene, ms, (q) => { const s = (q * hop) % 1, up = Math.sin(s * Math.PI); o.setPosition(mix(a, b, q), y - up * w * 0.3).setAngle((flipX ? -1 : 1) * (s - 0.5) * 34); });
      tail.stop(); k.after(800, () => tail.destroy()); o.setVisible(false);
    };
    k.play('god'); k.after(120, () => leap(190, 420, 900, 1408, true, 4)); await k.wait(620);
    const run = leap(470, 640, 1250, 1650, false, 3);
    k.cards().forEach((v, i) => k.after(260 + v.spot.x * 0.9 + (i % 2) * 40, () => { const w = k.put('wreath', v.spot.x, v.spot.y, 250, { depth: 1450 }); w.setScale(0.02).setAngle(-120); k.to(w, { scaleX: w.k0, scaleY: w.k1, angle: 0 }, 420, 'Back.out'); k.ring(v.spot, 0x8affc8, 170, 480, 12); spray(k.scene, 'fx-petal', v.spot, 120, { speed: { min: 80, max: 300 }, scale: { start: 0.5, end: 0 }, rotate: spinning, tint: 0xffc8dc, lifespan: 900 }); }));
    await run; k.play('godhit'); k.boom({ x: X, y: 700 }, 0.45, 0x8affc8); for (const v of k.cards()) k.beam({ x: v.spot.x, y: v.spot.y + 90 }, { x: v.spot.x, y: -60 }, 0x8affc8, 34, 620, 1449); k.blossom(0.9);
  },

  // Xoáy nước cuốn mọi thẻ vào giữa, hàm trên hàm dưới của quái ngư khép sập
  async kinhngu(k) {
    k.sky(0x010610, 0x043a5e); const hole = k.put('vortex', X, MID.y, 1250); hole.setScale(hole.k0 * 0.2); k.scene.tweens.add({ targets: hole, angle: 900, duration: 4200 });
    k.weather('fx-drop', { speedY: { min: 700, max: 1100 }, speedX: -120, lifespan: 1600, frequency: 14, scale: { min: 0.15, max: 0.4 }, angle: 0, tint: 0x8ad8ff, advance: 1200 }, 1700);
    k.play('god'); k.shake(1500, 0.005); k.to(hole, { scaleX: hole.k0, scaleY: hole.k1 }, 600); await k.wait(420);
    const list = k.cards().map((v) => ({ v, r: Math.hypot(v.spot.x - X, v.spot.y - MID.y) + 30, a: Math.atan2(v.spot.y - MID.y, v.spot.x - X) }));
    const spin = animate(k.scene, 1150, (q) => list.forEach(({ v, r, a }) => { const w = a + q * q * 8, d = r * (1 - 0.72 * q); v.root.setPosition(X + Math.cos(w) * d, MID.y + Math.sin(w) * d).setScale(0.86 - 0.5 * q).setAngle(q * 300); }));
    const top = k.put('jaws', X, -420, 880, { depth: 1700, origin: [0.5, 1] }), low = k.put('jaws', X, 1560, 880, { depth: 1699, origin: [0.5, 0], flipY: true });
    await k.wait(560); k.to(top, { y: 330 }, 560, 'Cubic.out'); k.to(low, { y: 790 }, 560, 'Cubic.out'); await spin; await k.wait(160);
    const bite = (t, l, ms, e) => Promise.all([k.to(top, { y: t }, ms, e), k.to(low, { y: l }, ms, e)]);
    await bite(290, 830, 140, 'Sine.out'); await bite(650, 466, 110, 'Expo.in'); k.hide(); k.play('godhit'); k.cam.hold(150).ink(0x1ab4ff, 60); k.boom(MID, 1);
    for (let i = 0; i < 3; i++) { await bite(632, 484, 55, 'Sine.inOut'); await bite(652, 464, 55, 'Sine.inOut'); } // nhai
    bite(-200, 1320, 420, 'Cubic.in'); k.flash(0x5affe0, 0.5, 260); spray(k.scene, 'fx-drop', MID, 220, { speed: { min: 300, max: 1100 }, scale: { start: 1, end: 0.1 }, quantity: 6, tint: k.t.colors, rotate: spinning, lifespan: 900 });
    await k.form(MID.y, { dur: 200 }); k.ring(MID, 0x5affe0, 700, 620, 34); k.blossom(1);
  },

  // Tượng Phật đồng dâng lên trong tiếng chuông, mở mắt, hào quang quét sạch
  async dongnhan(k) {
    k.sky(0x0a0402, 0x5a2a06); const rays = k.put('rays', X, 420, 1700, { tint: 0xffb81e, add: true, alpha: 0.12 }); k.scene.tweens.add({ targets: rays, angle: 60, duration: 5000 }); k.form(850, { size: 0.72, gapY: 152 });
    k.weather('fx-coin', { speedY: { min: 90, max: 240 }, lifespan: 5000, frequency: 120, scale: { min: 0.1, max: 0.35 }, rotate: spinning, advance: 4000 });
    const w = 660, s = w / 860, o = k.put('buddha', X, 1500, w, { depth: 1420 }); k.play('god'); k.shake(1100, 0.005); await k.to(o, { y: 440 }, 1050, 'Cubic.out');
    const top = 440 - 480 * s, left = X - 430 * s, eyes = [348, 512].map((x) => ({ x: left + x * s, y: top + 402 * s })), third = { x: X, y: top + 296 * s };
    for (let i = 0; i < 2; i++) { k.ring(third, 0xffe880, 420, 620, 16); k.cam.shock(third, 0.4, 600, 500); await k.wait(240); }
    const g = k.keep(k.scene.add.graphics().setDepth(1425)), open = (q) => { g.clear(); for (const e of eyes) { const h = 25 * q, W = 46, up = [], down = []; for (let i = 0; i <= 12; i++) { const u = i / 12, x = e.x - W + 2 * W * u, b = Math.sin(u * Math.PI) * h; up.push({ x, y: e.y - b }); down.unshift({ x, y: e.y + b }); } g.fillStyle(0x3a0e02).fillPoints([...up, ...down].map((p) => ({ x: e.x + (p.x - e.x) * 1.12, y: e.y + (p.y - e.y) * 1.3 })), true).fillStyle(0xfffbe0).fillPoints([...up, ...down], true).fillStyle(0xff9a1a).fillCircle(e.x, e.y, 17 * Math.min(1, q * 1.2)).fillStyle(0xffffff).fillCircle(e.x, e.y, 8 * q); } };
    k.cam.mood(0.2, 0.9); await k.wait(260); // tối lại trước khi mở mắt
    k.play('godhit'); animate(k.scene, 160, open, 'Back.out'); for (const e of [...eyes, third]) { k.glow(e, 0xffe880, 420, 900, 1430); } k.flash(0xfff0b0, 0.8, 300); rays.setAlpha(0.8); k.cam.mood(0.7, 0.4).kick(0.1, third); await k.wait(260);
    const light = k.keep(k.scene.add.graphics().setDepth(1680).setBlendMode('ADD')); // hai luồng mắt quét ngang rồi hội lại
    await animate(k.scene, 620, (q) => { const a = Math.sin(q * Math.PI * 1.5) * 300; light.clear(); eyes.forEach((e, i) => { const x = X + (i ? -a : a); for (const [m, c, al] of [[130, 0xffb81e, 0.3], [64, 0xffe880, 0.55], [22, 0xffffff, 0.9]]) light.fillStyle(c, al).fillTriangle(e.x, e.y, x - m, 1010, x + m, 1010); }); });
    k.to(light, { alpha: 0 }, 240); k.cam.hold(130).ink(0xffb81e, 60); k.boom({ x: X, y: 850 }, 1, GOLD); k.blossom(0.9); k.ring(third, GOLD, 900, 800, 40);
  },

  // Mặt trời nằm trên đe, ba nhát búa rèn thành gươm, gươm cắm xuống chiến trường
  async bachhoa(k) {
    k.sky(0x0a0204, 0x4a1004); k.hide(); const c = { x: X, y: 560 }, forge = k.put('anvil', X, 800, 520, { depth: 1440 }), gear = k.put('seal-gear', X, 560, 1000, { tint: 0xa83a0a, alpha: 0.5 }); k.scene.tweens.add({ targets: gear, angle: 120, duration: 5000 });
    k.weather('fx-flame', { y: 1140, speedY: { min: -420, max: -180 }, lifespan: 2200, frequency: 40, scale: { start: 0.7, end: 0 }, tint: k.t.colors, blendMode: 'ADD', advance: 1600 });
    const sun = [[420, 0xff5a12, 0.6], [300, 0xffa02a, 1], [220, 0xfff0b0, 1]].map(([d, col, a], i) => k.keep(k.scene.add.circle(c.x, -260, d / 2, col, a).setDepth(1446 + i))), aura = k.keep(k.scene.add.image(c.x, -260, 'glow').setTint(0xff7a1a).setBlendMode('ADD').setDepth(1445).setDisplaySize(1100, 1100));
    k.play('god'); await k.to([...sun, aura], { y: c.y }, 620, 'Bounce.out'); k.shake(260, 0.012); k.ring(c, 0xffd02a, 500, 500, 20);
    const ham = k.put('hammer', 620, 160, 0, { h: 470, depth: 1700, origin: [0.5, 0.95], angle: 60 });
    for (let i = 0; i < 3; i++) { // mỗi nhát mặt trời dẹt và dài ra
      await k.to(ham, { x: 640, y: 420 - i * 10, angle: 70 }, 190, 'Cubic.out'); await k.to(ham, { x: 600, y: 600, angle: -52 }, 110, 'Expo.in');
      k.play('strike'); k.cam.hold(60); k.boom(c, 0.45, 0xffd02a); k.to(sun, { scaleX: 1 + (i + 1) * 0.42, scaleY: 1 - (i + 1) * 0.27 }, 120, 'Back.out');
      spray(k.scene, 'dash', c, 110, { speed: { min: 260, max: 1000 }, angle: { min: 190, max: 350 }, scale: { start: 1.2, end: 0 }, tint: k.t.colors, blendMode: 'ADD', gravityY: 900, quantity: 5, lifespan: 800, rotate: spinning }); await k.wait(70);
    }
    k.to(ham, { x: 980, alpha: 0 }, 200); const sword = k.put('sunblade', c.x, c.y, 0, { h: 760, depth: 1690, angle: 90 }); sword.setScale(sword.k0 * 0.5, sword.k1 * 0.5); k.flash(0xffffff, 1, 360); sun.forEach((o) => o.setVisible(false));
    await k.to(sword, { scaleX: sword.k0, scaleY: sword.k1 }, 220, 'Back.out'); k.to([forge, gear], { alpha: 0 }, 260); await k.to(sword, { angle: 360, y: -460 }, 420, 'Cubic.in');
    k.form(MID.y + 60); k.cards().forEach((v) => { v.root.alpha = 0; k.to(v.root, { alpha: 1 }, 180); }); k.tremble(420, 5); const spot = k.keep(k.scene.add.ellipse(X, MID.y + 60, 60, 30, 0xff5a12, 0.8).setDepth(1450)); await k.to(spot, { scaleX: 9, scaleY: 14, alpha: 0.25 }, 340); sword.setAngle(0);
    await k.to(sword, { y: MID.y - 190 }, 130, 'Expo.in'); k.play('godhit'); k.cam.hold(150).ink(0xff4a1a, 70); k.boom({ x: X, y: MID.y + 100 }, 1, 0xffa02a);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; jagged(k.scene, { x: X, y: MID.y + 120 }, { x: X + Math.cos(a) * 460, y: MID.y + 120 + Math.sin(a) * 420 }, i % 2 ? 0xffd02a : 0xff4a1a, { width: 10, jitter: 40, hold: 360, fade: 360, depth: 1455 }); } k.blossom(1.1);
  },

  // Bầy hỏa long trườn qua chiến trường, con lớn nhất lượn vòng rồi bổ xuống
  async daminh(k) {
    k.sky(0x060102, 0x6a1206); k.put('seal-blaze', X, MID.y, 1000, { tint: 0xc82a0a, alpha: 0.45, add: true }); for (const [y, f] of [[900, false], [1000, true]]) { const o = k.put('firesea', X, y, 1080, { depth: y > 950 ? 1650 : 1410, flipX: f }); k.loop(o, { scaleY: o.k1 * 1.25 }, 420); } k.form(MID.y, { size: 0.8 });
    k.weather('spark', { y: 1100, speedY: { min: -700, max: -300 }, lifespan: 1700, frequency: 10, scale: { start: 1.4, end: 0 }, tint: k.t.colors, blendMode: 'ADD' });
    // Một con rồng: đầu và các đốt thân bám theo cùng một đường, đốt sau trễ hơn đốt trước
    const dragon = (w, path, ms, depth, n = 20, gap = 0.026) => {
      const body = Array.from({ length: n }, (_, i) => k.put('dragonscale', -400, -400, w * (0.62 - 0.46 * (i / n) ** 1.4), { depth: depth - i * 0.01 })), head = k.put('dragonhead', -400, -400, w, { depth }), long = 1 + n * gap;
      return animate(k.scene, ms, (q) => { const u = q * long; [head, ...body].forEach((o, i) => { const s = u - i * gap; if (s < 0 || s > 1.02) return o.setVisible(false); const a = path(Math.min(1, s)), b = path(Math.max(0, s - 0.012)); o.setVisible(true).setPosition(a.x, a.y).setAngle(aim(a.x - b.x, a.y - b.y)); }); }).then(() => [head, ...body].forEach((o) => o.setVisible(false)));
    };
    const line2 = (x1, y1, x2, y2, bend, turns) => (u) => { const dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy), w = Math.sin(u * Math.PI * turns) * bend; return { x: x1 + dx * u - (dy / d) * w, y: y1 + dy * u + (dx / d) * w }; };
    k.play('god'); dragon(150, line2(-120, 300, 860, 700, 110, 3), 1250, 1640); k.after(160, () => dragon(150, line2(860, 260, -140, 820, 120, 3), 1250, 1639)); k.after(380, () => dragon(170, line2(120, 1160, 600, -160, 140, 2), 1200, 1645)); k.tremble(1400, 4); k.shake(1500, 0.005); await k.wait(950);
    await dragon(250, (u) => { const a = -1.571 + u * 9.4, r = u < 0.12 ? mix(900, 330, u / 0.12) : 330; return { x: X + Math.cos(a) * r, y: MID.y + Math.sin(a) * r * 1.18 }; }, 1500, 1690, 26, 0.02);
    const head = k.put('dragonhead', X, -420, 620, { depth: 1720, angle: 180 }); k.play('god'); k.to(head, { y: 250 }, 340, 'Back.out'); await k.wait(420); k.cam.mood(0.8, 0.5); // con lớn bổ thẳng xuống
    k.to(head, { y: 760, scaleX: head.k0 * 1.7, scaleY: head.k1 * 1.7, alpha: 0 }, 240, 'Cubic.in'); await k.wait(170); k.play('godhit'); k.cam.hold(150).ink(0xff3a12, 80); k.boom(MID, 1, 0xff6a1a);
    spray(k.scene, 'fx-flame', MID, 260, { speed: { min: 260, max: 1000 }, scale: { start: 1.5, end: 0 }, rotate: spinning, quantity: 6, tint: k.t.colors, blendMode: 'ADD', lifespan: 900 }); k.blossom(1.2);
  },

  // Cây lửa mọc vút giữa đêm, hoa trên cành bay lên nổ thành pháo hoa rồi đổ xuống
  async hoalinh(k) {
    k.sky(0x03020e, 0x32082a); const tree = k.put('firetree', X, 990, 760, { depth: 1412, origin: [0.5, 1] }); tree.scaleY = 0.01; tree.scaleX *= 0.4; k.form(800, { size: 0.76, gapY: 168 });
    k.weather('spark', { y: { min: 100, max: 900 }, speedY: { min: 30, max: 120 }, lifespan: 2600, frequency: 18, scale: { start: 1, end: 0 }, tint: k.t.colors, blendMode: 'ADD', advance: 2000 });
    k.play('god'); k.glow({ x: X, y: 960 }, 0xff8a1a, 700, 900, 1411); k.to(tree, { scaleX: tree.k0 }, 760, 'Back.out'); await k.to(tree, { scaleY: tree.k1 }, 760, 'Back.out'); k.loop(tree, { angle: 1.5 }, 500);
    const firework = (x, y, r, col) => { k.glow({ x, y }, col, r * 2.6, 520, 1600); k.ring({ x, y }, col, r * 1.1, 480, 10); const n = 22, m = k.keep(k.scene.add.graphics().setDepth(1610).setBlendMode('ADD')); animate(k.scene, 760, (q) => { const e = out(q); m.clear(); for (let i = 0; i < n; i++) { const a = (i / n) * TAU, R = r * (i % 2 ? 0.66 : 1), y1 = 110 * q * q; m.lineStyle(i % 2 ? 4 : 6, i % 2 ? 0xfff0a8 : col, 1 - q).lineBetween(x + Math.cos(a) * R * Math.max(0, e - 0.35), y + Math.sin(a) * R * Math.max(0, e - 0.35) + y1 * 0.6, x + Math.cos(a) * R * e, y + Math.sin(a) * R * e + y1); } }); };
    const cols = [0xff5a2a, 0xffd860, 0xff3a7a];
    for (let w = 0; w < 3; w++) {
      const n = 4 + w * 2; for (let i = 0; i < n; i++) k.after(i * 45, () => { const x = rand(90, 630), y = rand(170, 470), from = { x: X + rand(-240, 240), y: 560 }; k.beam(from, { x, y }, 0xffd860, 3, 200); k.after(110, () => firework(x, y, rand(120, 190) + w * 24, cols[(i + w) % 3])); });
      await k.wait(330 + n * 30); const list = k.cards(); // tàn hoa đổ xuống đầu địch
      await swarm(k.scene, 'phfeather', 30, 330, (q, i, o) => { const v = list[i % Math.max(1, list.length)]; if (!v) return; const u = part(q, o.r1 * 0.35, 0.7 + o.r1 * 0.3); steer(o, mix(60 + o.r2 * 600, v.center.x + (o.r3 - 0.5) * 70, u), mix(250 + o.r3 * 160, v.center.y, u * u)); o.setAlpha(u > 0 && u < 1 ? 1 : 0); }, { w: [14, 26] });
      k.play('godhit'); if (w === 2) k.cam.hold(120).ink(0xff6a1a, 60); k.boom({ x: X, y: 800 }, w === 2 ? 1 : 0.45, cols[w]); k.blossom(0.8); await k.blow(w); await k.wait(60);
    }
  },

  // Tu La sáu tay trồi lên từ biển máu, mỗi tay bổ một đao
  async xichhuyet(k) {
    k.sky(0x050002, 0x7a0410); k.put('moon', X, 250, 440, { tint: 0xe81a1a }); k.form(860, { size: k.targets.length < 3 ? 1.1 : 0.76, gapY: 150 });
    const body = k.put('asura', X, 1300, 520, { depth: 1425 }), hub = (i) => ({ x: X + (i % 2 ? 1 : -1) * (104 + Math.floor(i / 2) * 22), y: body.y - 10 + Math.floor(i / 2) * 44 }), rest = [-24, 24, -58, 58, -94, 94];
    const arms = rest.map((a, i) => k.put('asuraarm', -300, 0, 0, { h: 470, depth: 1424 - Math.floor(i / 2) * 0.1, origin: [0.5, 0.94], angle: a, flipX: i % 2 === 0 })), hold = () => arms.forEach((o, i) => { const h = hub(i); o.setPosition(h.x, h.y); }); hold();
    for (const [y, f, d] of [[700, false, 1430], [780, true, 1431]]) { const o = k.put('wave', X, y, 960, { depth: d, tint: 0x9a0614, flipX: f }); k.loop(o, { x: X + (f ? -50 : 50) }, 900); } k.keep(k.scene.add.rectangle(-60, 800, SIZE.w + 120, 600, 0x4a020a).setOrigin(0).setDepth(1430));
    k.weather('spark', { y: 1100, speedY: { min: -420, max: -120 }, lifespan: 2400, frequency: 18, scale: { start: 1, end: 0 }, tint: [0xff2a1a, 0xff8a3a], blendMode: 'ADD', advance: 1800 });
    k.play('god'); k.shake(900, 0.007); await tween(k.scene, { targets: body, y: 490, duration: 820, ease: 'Cubic.out', onUpdate: hold }); hold(); k.flash(0xff2a1a, 0.5, 260); k.cam.shock({ x: X, y: 300 }, 0.8, 700, 700); await k.wait(220);
    for (let w = 0; w < 6; w++) {
      const v = k.waveView(w); if (!v) break; const o = arms[w], h = hub(w), at = v.center, a = aim(at.x - h.x, at.y - h.y), turn = ((a - o.angle + 540) % 360) - 180, reach = Math.hypot(at.x - h.x, at.y - h.y) / (o.displayHeight * 0.8);
      o.setDepth(1660 + w); await k.to(o, { angle: o.angle - Math.sign(turn) * 34 }, w < 2 ? 170 : 110, 'Cubic.out');
      await k.to(o, { angle: o.angle + turn + Math.sign(turn) * 34, scaleX: o.k0 * Math.max(1, reach), scaleY: o.k1 * Math.max(1, reach) }, 100, 'Expo.in');
      k.play('godhit'); const last = !k.waveView(w + 1); if (last) k.cam.hold(130).ink(0xe00c18, 80); k.slash(at, w % 2 ? 60 : 120, 0xff2a1a, { size: 420, bow: 30, width: 40, dur: 300 }); k.boom(at, last ? 1 : 0.4, 0xe00c18);
      await k.blow(w); k.to(o, { angle: rest[w], scaleX: o.k0, scaleY: o.k1 }, 260).then(() => o.setDepth(1424)); if (last) await k.wait(120);
    }
  },

  // Mí mắt khổng lồ hé mở giữa trời, con ngươi đảo tìm rồi co lại thành một khe
  async voanh(k) {
    k.sky(0x030106, 0x1c0a30); const c = { x: X, y: 400 }; k.form(860, { size: 0.72, gapY: 150 });
    k.keep(k.scene.add.ellipse(c.x, c.y, 1000, 560, 0x0c2410).setDepth(1406)); const iris = k.put('venomeye', c.x, c.y, 430, { depth: 1408 }), top = k.put('eyelid', c.x, c.y + 60, 1000, { depth: 1412, origin: [0.5, 0.86] }), low = k.put('eyelid', c.x, c.y - 20, 1000, { depth: 1411, origin: [0.5, 0.14], flipY: true });
    k.keep(k.scene.add.rectangle(-60, 660, SIZE.w + 120, 700, 0x0a0414).setOrigin(0).setDepth(1440)); for (let i = 0; i < 9; i++) { const o = k.put('seal-venom', X, 1200, 500 + i * 130, { depth: 1440.5, tint: 0x3a7a10, alpha: 0.18, add: true }); o.scaleY *= 0.3; o.y = 860; }
    k.weather('spark', { y: 1080, speedY: { min: -260, max: -80 }, lifespan: 3200, frequency: 26, scale: { start: 1.1, end: 0 }, tint: [0x8ae01a, 0xa03aff], blendMode: 'ADD', advance: 2600 }, 1445);
    k.play('god'); await k.wait(260); k.to(top, { y: c.y + 30 }, 300); await k.to(low, { y: c.y + 6 }, 300, 'Sine.inOut'); await k.wait(160);
    k.to(top, { y: c.y - 190 }, 340, 'Back.out'); k.to(low, { y: c.y + 210 }, 340, 'Back.out'); k.flash(0x8ae01a, 0.5, 260); k.cam.shock(c, 1, 800, 800).mood(0.6, 0.6); await k.wait(380);
    for (const dx of [-120, 130, 0]) { await k.to(iris, { x: c.x + dx, y: c.y + (dx ? 24 : 44) }, 170, 'Cubic.inOut'); await k.wait(dx ? 150 : 60); } // đảo tìm con mồi
    k.tremble(900, 6); for (const v of k.cards()) v.sprite.setTint(0x8ae01a); k.to(iris, { scaleX: iris.k0 * 0.82, scaleY: iris.k1 * 1.1 }, 260);
    const gaze = k.keep(k.scene.add.graphics().setDepth(1455).setBlendMode('ADD')); await animate(k.scene, 720, (q) => { gaze.clear(); for (const v of k.cards()) for (const [m, col, a] of [[46, 0x5aa010, 0.3], [18, 0x9aff3a, 0.5], [5, 0xffffff, 0.9]]) gaze.fillStyle(col, a * Math.min(1, q * 3)).fillTriangle(iris.x, iris.y, v.center.x - m, v.center.y, v.center.x + m, v.center.y); });
    k.to(gaze, { alpha: 0 }, 160); k.to(top, { y: c.y + 60 }, 110, 'Expo.in'); await k.to(low, { y: c.y - 20 }, 110, 'Expo.in'); // chớp mắt một cái là dứt
    for (const v of k.cards()) v.restoreTint(); k.play('godhit'); k.cam.hold(150).ink(0x7ae01a, 90); k.boom({ x: X, y: 860 }, 1, 0x9aff3a); for (const v of k.cards()) { const m = k.put('venommark', v.center.x, v.center.y, 190, { depth: 1640, add: true }); k.to(m, { scaleX: m.k0 * 1.5, scaleY: m.k1 * 1.5, alpha: 0 }, 620); } k.blossom(1);
  },

  // Tuyết lở ba lớp chôn vùi màn hình, lặng trắng, rồi một nhát cắt đôi tất cả
  async diettuyet(k) {
    k.sky(0x01040e, 0x3a5e90); k.put('moon', 570, 190, 190, { tint: 0xd8f0ff }); k.put('snowgraves', X, 560, 900, { tint: 0x7a98c0 }); k.put('glacier', X, 330, 1000, { depth: 1406, tint: 0x9ab8e0 }); k.form(690);
    k.weather('spark', { x: { min: 0, max: 1200 }, speedX: { min: -700, max: -400 }, speedY: { min: 400, max: 800 }, lifespan: 2400, frequency: 8, quantity: 2, scale: { min: 0.3, max: 1 }, tint: [0xffffff, 0xc8e8ff], advance: 1800 }, 1700);
    k.play('god'); k.shake(1700, 0.009); await k.wait(260);
    [[0, 1645, 1050, false], [230, 1646, 1150, true], [430, 1647, 1300, false]].forEach(([wait, depth, w, flipX]) => { const o = k.put('avalanche', X, -120, w, { depth, flipX, origin: [0.5, 1] }), cover = k.keep(k.scene.add.rectangle(-60, -1900, SIZE.w + 120, 1200, 0xf2f8ff).setOrigin(0).setDepth(depth)); k.scene.tweens.add({ targets: o, y: 1520, duration: 900, delay: wait, ease: 'Quad.in', onUpdate: () => { cover.y = o.y - o.displayHeight - 1190; } }); });
    k.after(420, () => k.cards().forEach((v) => k.to(v.root, { y: v.spot.y + 90, angle: rand(-24, 24) }, 420, 'Cubic.in'))); await k.wait(1080);
    const white = box(k, 1800, 0xf6fbff).setAlpha(0); await k.to(white, { alpha: 1 }, 200); await k.wait(260); // lặng trắng
    const petal = k.put('petal', 470, 240, 34, { depth: 1801, tint: 0xe02040 }); k.scene.tweens.add({ targets: petal, y: 560, x: 380, angle: 260, duration: 700, ease: 'Sine.inOut' }); const who = k.hero(X + 150, 960, 400, 1801, false).setTint(0x8ea4c8).setAlpha(0); k.to(who, { alpha: 1 }, 360); await k.wait(620);
    const tilt = -24, w = { x: Math.cos(tilt / 57.3), y: Math.sin(tilt / 57.3) }, mid = { x: X, y: 560 }; k.play('cut'); const ink = line(k, 1802, 0x0a1020, 6, [[mid.x - w.x * 900, mid.y - w.y * 900], [mid.x + w.x * 900, mid.y + w.y * 900]]); who.setVisible(false); await k.wait(300);
    const halves = [-1, 1].map((s) => k.keep(k.scene.add.graphics().setDepth(1800).fillStyle(0xf6fbff).fillPoints([[-1200, 0], [1200, 0], [1200, s * 1400], [-1200, s * 1400]].map(([a, b]) => ({ x: mid.x + a * w.x - b * w.y, y: mid.y + a * w.y + b * w.x })), true)));
    [white, ink, petal].forEach((o) => o.setVisible(false)); k.scene.children.list.filter((o) => o.depth >= 1645 && o.depth <= 1647).forEach((o) => o.setVisible(false)); k.form(MID.y); k.cam.hold(110).split(mid, tilt, 46, 220); k.play('godhit');
    halves.forEach((g, i) => k.to(g, { x: (i ? -w.y : w.y) * 700 + (i ? -w.x : w.x) * 160, y: (i ? w.x : -w.x) * 700 + (i ? -w.y : w.y) * 160, alpha: 0.6 }, 420, 'Cubic.in')); k.slash(mid, tilt, 0xffffff, { size: 1200, bow: 10, width: 60, dur: 420 }); await k.wait(240);
    k.boom(MID, 1, 0xb8ecff); for (const v of k.cards()) k.slash(v.center, tilt, 0x5ac8ff, { size: 280, bow: 10, width: 26, dur: 380 }); k.blossom(1.2);
  },

  // Cổng địa ngục mở, tay oan hồn lôi từng kẻ vào trong, cửa sập lại rồi cả cổng nổ tung
  async phanthien(k) {
    k.sky(0x020004, 0x3e0418); k.form(800, { size: 0.76, gapY: 168 }); const c = { x: X, y: 500 }, w = 720, s = w / 1000;
    for (const [y, f] of [[960, false], [1030, true]]) { const o = k.put('firesea', X, y, 1080, { depth: y > 1000 ? 1650 : 1409, flipX: f, tint: 0xd04a8a }); k.loop(o, { scaleY: o.k1 * 1.25 }, 440); }
    k.weather('fx-hellflame', { y: 1140, speedY: { min: -420, max: -180 }, lifespan: 2400, frequency: 60, scale: { start: 0.45, end: 0.05 }, alpha: { start: 0.9, end: 0 }, advance: 1800 });
    const inside = k.keep(k.scene.add.rectangle(c.x, c.y + 78, 540 * s + 20, 750 * s, 0x0a0010).setDepth(1411)), core = k.keep(k.scene.add.image(c.x, c.y + 60, 'glow').setTint(0xe81a4a).setBlendMode('ADD').setDepth(1412).setDisplaySize(90, 760).setAlpha(0.9));
    const leaves = [-1, 1].map((d) => k.put('gateleaf', c.x + d * 276 * s, c.y + 78, 278 * s, { depth: 1414, origin: [d < 0 ? 0 : 1, 0.5], flipX: d > 0 })); leaves.forEach((o) => { o.scaleY = (752 * s) / o.height; }); const frame = k.put('hellgate', c.x, c.y, w, { depth: 1416 }), gate = [inside, core, frame, ...leaves];
    gate.forEach((o) => { o.y += 900; }); k.play('god'); k.shake(900, 0.007); await k.to(gate, { y: '-=900' }, 760, 'Cubic.out'); await k.wait(120);
    leaves.forEach((o) => k.to(o, { scaleX: o.k0 * 0.14 }, 620, 'Cubic.inOut')); k.to(core, { displayWidth: 900 }, 620, 'Cubic.in'); k.flash(0xe81a4a, 0.4, 300); await k.wait(460);
    const heart = { x: c.x, y: c.y + 80 }, list = k.cards(), hands = []; // tay vươn từ trong cổng
    list.forEach((v, i) => [-1, 1].forEach((d) => { const at = { x: v.spot.x + d * 26, y: v.spot.y }, o = k.put('ghosthand', heart.x + d * 14, heart.y, 74, { depth: 1656, origin: [0.5, 1], angle: aim(at.x - heart.x, at.y - heart.y) }); o.full = Math.hypot(at.x - heart.x, at.y - heart.y) / o.height; o.scaleY = 0.01; hands.push(o); k.scene.tweens.add({ targets: o, scaleY: o.full + 0.06, delay: i * 45 + (d > 0 ? 30 : 0), duration: 230, ease: 'Cubic.out' }); }));
    for (let i = 0; i < 8; i++) { const o = k.put('ghosthand', heart.x, heart.y, 60, { depth: 1417, origin: [0.5, 1], angle: -80 + i * 23, alpha: 0.75 }); o.scaleY = 0.01; hands.push(o); o.full = rand(0.5, 0.8); k.scene.tweens.add({ targets: o, scaleY: o.full, delay: i * 30, duration: 300, ease: 'Back.out' }); }
    await k.wait(540); k.tremble(420, 8); await k.wait(380);
    hands.forEach((o) => k.to(o, { scaleY: 0.02 }, 430, 'Cubic.in')); await Promise.all(list.map((v) => k.to(v.root, { x: heart.x, y: heart.y, scale: 0.12, angle: rand(-200, 200) }, 430, 'Cubic.in'))); k.hide(); hands.forEach((o) => o.setVisible(false));
    await Promise.all(leaves.map((o) => k.to(o, { scaleX: o.k0 }, 130, 'Expo.in'))); core.setAlpha(0); k.play('slam'); k.boom(c, 0.5, 0x7a2ae0); await k.wait(340);
    for (let i = 0; i < 4; i++) { k.play('hit'); jagged(k.scene, { x: c.x + rand(-60, 60), y: c.y + 60 }, { x: c.x + rand(-330, 330), y: c.y + rand(-360, 360) }, i % 2 ? 0xff8a2a : 0xe81a4a, { width: 12, jitter: 60, hold: 420, fade: 200 }); k.shake(110, 0.012); k.cam.kick(0.04, c); await k.wait(95); }
    gate.forEach((o) => o.setVisible(false)); k.play('godhit'); k.cam.hold(170).ink(0xe81a1a, 90); k.flash(0xffffff, 0.8, 300); k.boom(c, 1, 0xff4a2a); spray(k.scene, 'fx-hellflame', heart, 260, { speed: { min: 300, max: 1100 }, scale: { start: 1.1, end: 0 }, quantity: 6, rotate: spinning, lifespan: 900 }); spray(k.scene, 'fx-rock', heart, 120, { speed: { min: 300, max: 1000 }, scale: { start: 0.8, end: 0.2 }, rotate: spinning, quantity: 5, tint: 0x5a2a4a, lifespan: 900 });
    await k.form(MID.y, { dur: 220 }); k.blossom(1.2);
  },
};
