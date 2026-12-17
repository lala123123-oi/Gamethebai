// Mười cảnh hợp kích. Bộ đồ nghề k: xem godStage.js. A và B dựng hình hai tướng theo đúng thứ tự pair trong champions/duos.js,
// theo bậc tiến hóa của họ: A(x, y chỗ chân đứng, cao, độ sâu, quay mặt lại).
import { SIZE, TOP } from '../config.js';
import { animate, jagged, ring, tween } from './fx.js';
import { gallop } from './stars.js';
import { TAU, aim, clamp, each, into, mix, out, part, polar, rand, spinning, spray, steer, swarm } from './swarm.js';

const X = SIZE.w / 2, MID = { x: X, y: 558 }, C = { x: X, y: 500 }, WIDE = SIZE.w + 120;
// Di chuyển tướng kèm đôi cánh
const go = (k, im, cfg, ms, ease) => { if (im.wings) k.to(im.wings, { ...cfg, ...(cfg.y !== undefined && { y: cfg.y - im.displayHeight * 0.63 }) }, ms, ease); return k.to(im, cfg, ms, ease); };
// Đòn kết chung: khựng hình, lóe màu, nổ giữa sân
const finish = (k, at, color, power = 1) => { k.play('godhit'); k.cam.hold(150).ink(color, 90); k.flash(0xffffff, 0.8, 360); k.boom(at, power, color); };
// Mảnh vỡ văng tròn ra từ một điểm
const shatter = (k, key, n, at, { w, tint, far = 950, drop = 400, ms = 1000 }) => swarm(k.scene, key, n, ms, (q, i, o) => { const t = i * 2.4, r = 60 + far * out(q) * (0.3 + o.r1 * 0.8); o.setPosition(at.x + Math.cos(t) * r, at.y + Math.sin(t) * r + drop * q * q).setAngle(i * 37 + q * 600).setAlpha(1 - q * q); }, { w, tint });
const FOOT = 1014; // chân tướng đứng ngay trên khung nhật ký
const ground = (k, y, color, depth) => k.keep(k.scene.add.rectangle(-60, y, WIDE, 1100, color).setOrigin(0).setDepth(depth));

export const DUO_SCENES = {
  // Hai dòng kiếm xoắn vào nhau như thừng, hai người vụt qua đổi chỗ, rồi kiếm xếp thành chữ X chém xuống
  async songkiem(k, A, B) {
    k.sky(0x020816, 0x2a6ab0); k.put('peaks', X, 930, 1150, { depth: 1404, tint: 0x0a2040 });
    for (const [y, o] of [[820, 0.4], [1010, 0.8]]) k.loop(k.put('mist', X, y, 1150, { depth: 1405, tint: 0x8ac8ff, alpha: o }), { x: X + 50 }, 1600);
    k.form(C.y, { size: 0.8 });
    const a = A(120, FOOT, 320, 1655), b = B(600, FOOT, 320, 1655, true), N = 150;
    k.play('god'); k.tremble(1700, 3);
    const rope = swarm(k.scene, 'sword', N, 1900, (q, i, o) => {
      const p = q * 2.1 - (i / N) * 1.1, h = p * TAU * 1.5 + (i % 2) * Math.PI, f = Math.sin(h);
      if (p <= 0 || p >= 1) return o.setAlpha(0);
      o.setAlpha(1).setPosition(X + Math.cos(h) * 285 + (o.r1 - 0.5) * 46, mix(1330, -140, p) + (o.r2 - 0.5) * 50).setAngle(aim(-Math.sin(h) * 285 * TAU * 1.5, -1470)).setScale(o.size * (0.95 + 0.4 * f)).setDepth(f > 0 ? 1650 : 1445);
    }, { w: [30, 38], tint: [0x6ac0ff, 0xffffff] });
    await k.wait(1150);
    for (const [im, x] of [[a, 640], [b, 80]]) go(k, im, { x, y: 420, alpha: 0.9 }, 260, 'Expo.in');
    await k.wait(240); k.play('cut'); k.shake(160, 0.012);
    k.slash(C, -42, 0x6ac0ff, { size: 1100, bow: 24, width: 34 }); k.slash(C, 42, 0xffffff, { size: 1100, bow: -24, width: 34 });
    for (const im of [a, b]) go(k, im, { alpha: 0 }, 160);
    await rope; k.play('god');
    const cross = swarm(k.scene, 'sword', 66, 1150, (q, i, o) => { // mỗi nét chéo là ba hàng kiếm nối đuôi
      const s = i % 2 ? 1 : -1, j = ((i >> 1) - 16) * 0.66, dx = s * 0.74, dy = 0.67, side = (((i >> 1) % 3) - 1) * 24;
      const at = out(part(q, o.r1 * 0.15, 0.4)), along = j * 46 + into(part(q, 0.6, 0.95)) * 1500 - 30 * part(q, 0.45, 0.6);
      o.setPosition(mix(X + (o.r2 - 0.5) * 1300, C.x + dx * along - dy * side * s, at), mix(-200 - o.r3 * 300, C.y + dy * along + dx * side * s, at)).setAngle(aim(dx, dy)).setAlpha(part(q, 0, 0.12));
    }, { w: [34, 40], tint: [0x6ac0ff, 0xffffff] });
    await k.wait(830); finish(k, C, 0x3aa8ff);
    for (const [deg, color] of [[48, 0x6ac0ff], [-48, 0xffffff]]) k.slash(C, deg, color, { size: 1500, bow: 8, width: 60, dur: 480 });
    k.blossom(1.3); await cross;
  },

  // Chuông úp kín cả đội địch; hai người thay nhau nện, nhịp dồn dần, tiếng chuông hóa vòng sóng; chuông vỡ thì địch lộ ra
  async chungco(k, A, B) {
    k.sky(0x1a0a04, 0x9a4a12); const rays = k.keep(k.scene.add.image(X, 560, 'fx-rays').setDisplaySize(1700, 1700).setTint(0xffb04a).setBlendMode('ADD').setAlpha(0.22).setDepth(1403)); k.scene.tweens.add({ targets: rays, angle: 60, duration: 5000 });
    k.put('seal-coin', X, 880, 980, { depth: 1404, tint: 0xffa41e, add: true, alpha: 0.5 }).setScale(1.6, 0.5);
    k.form(620, { size: 0.62, gapX: 150, gapY: 140 });
    const bell = k.put('greatbell', X, -560, 640, { depth: 1640 }), a = A(70, FOOT, 340, 1660), b = B(650, FOOT, 340, 1660, true);
    await k.wait(160); await k.to(bell, { y: 560 }, 300, 'Cubic.in');
    k.play('drop'); k.shake(320, 0.02); k.cam.shock({ x: X, y: 900 }, 0.9, 700, 800); k.hide();
    spray(k.scene, 'spark', { x: X, y: 900 }, 200, { speed: { min: 300, max: 900 }, angle: { min: 180, max: 360 }, scale: { start: 2, end: 0 }, tint: 0xffd890, quantity: 6 });
    await k.wait(200);
    const cracks = k.keep(k.scene.add.graphics().setDepth(1642).setBlendMode('ADD'));
    for (let i = 0; i < 7; i++) {
      const left = i % 2 === 0, im = left ? a : b, at = { x: left ? 130 : 590, y: 640 - (i % 3) * 60 }, beat = 250 - i * 24;
      go(k, im, { x: left ? 160 : 560, y: 850 }, beat * 0.45, 'Expo.in'); await k.wait(beat * 0.45);
      k.play('strike'); k.shake(130, 0.008 + i * 0.002); k.cam.kick(0.02 + i * 0.006, at); k.glow(at, 0xffd060, 420, 260, 1665);
      bell.setAngle(left ? 3 : -3); k.to(bell, { angle: 0 }, 200, 'Back.out');
      for (let j = 0; j < 3; j++) k.after(j * 60, () => ring(k.scene, { x: X, y: 560 }, [0xffe890, 0xffa41e, 0xff7a2a][j], 420 + j * 130 + i * 20, 480, 16 - j * 3));
      if (i > 1) { // từ nhát thứ ba chuông bắt đầu nứt
        let p = at; const pts = [p], s = left ? 1 : -1;
        for (let j = 0; j < 5; j++) { p = { x: p.x + s * rand(26, 62), y: p.y + rand(-70, 70) }; pts.push(p); }
        cracks.lineStyle(13, 0xff6a1a, 0.6).strokePoints(pts).lineStyle(5, 0xfff0b0, 1).strokePoints(pts);
      }
      go(k, im, { x: left ? 70 : 650, y: FOOT }, beat * 0.5); await k.wait(beat * 0.55);
    }
    k.cam.mood(0.8, 0.6); for (let i = 0; i < 6; i++) { bell.x = X + (i % 2 ? 9 : -9); await k.wait(38); }
    bell.setVisible(false); cracks.setVisible(false); k.form(560, { size: 0.82 }); finish(k, MID, 0xffa41e);
    shatter(k, 'rock', 40, MID, { w: [40, 120], tint: [0xffd060, 0xb87a2a, 0xfff0b0] }); shatter(k, 'coin', 46, MID, { w: [26, 50], tint: [0xffe890, 0xffb030] }); k.blossom(1.3);
  },

  // Ma Thần dựng lên từ biển lửa, đàn lông phượng bay vòng rồi đậu thành đôi cánh sau lưng nó, ba hàng cột lửa dựng dậy
  async phuongma(k, A, B) {
    k.sky(0x0c0208, 0x8a1a08);
    for (const [y, f] of [[960, false], [1080, true]]) { const o = k.put('firesea', X, y, 1080, { depth: y > 1000 ? 1650 : 1412, flipX: f }); k.loop(o, { scaleY: o.k1 * 1.3 }, 380); }
    k.put('seal-phoenix', X, 350, 900, { depth: 1403, tint: 0xff5a1a, add: true, alpha: 0.35 }); k.form(700, { size: 0.7, gapX: 190, gapY: 150 });
    const god = k.put('demongod2', X, 1150, 430, { depth: 1411, tint: 0xffa08a }); A(76, FOOT, 230, 1655); B(644, FOOT, 230, 1655, true);
    k.weather('spark', { y: 1120, speedY: { min: -800, max: -300 }, lifespan: 1700, frequency: 9, scale: { start: 1.6, end: 0 }, tint: k.t.colors, blendMode: 'ADD' });
    k.play('god'); k.shake(1100, 0.006); k.to(god, { y: 390 }, 1000, 'Cubic.out'); await k.wait(260);
    const birds = swarm(k.scene, 'phfeather', 96, 2300, (q, i, o) => {
      const s = i % 2 ? 1 : -1, j = i >> 1, row = Math.floor(j / 12), n = j % 12, t = part(q, 0, 0.42), w = t * 7 + j * 0.16;
      const deg = 0.42 - n * 0.155 + Math.sin(q * 26) * 0.05, len = 148 + row * 52 + (6 - Math.abs(n - 6)) * 9, u = out(part(q, 0.34 + n * 0.01, 0.52 + n * 0.01));
      const wing = { x: X + s * Math.cos(deg) * len, y: 350 + Math.sin(deg) * len };
      if (u < 1) steer(o, mix(X + s * Math.cos(w) * mix(120, 420, t), wing.x, u), mix(mix(1150, 330, t) + Math.sin(w) * 130, wing.y, u)); else o.setPosition(wing.x, wing.y);
      if (u > 0.6) o.setAngle(aim(s * Math.cos(deg), Math.sin(deg)));
      o.setAlpha(q > 0.94 ? (1 - q) / 0.06 : 1);
    }, { w: [36, 48], depth: 1409 });
    await k.wait(1150); k.play('cry'); k.flash(0xff6a1a, 0.4, 300); k.glow({ x: X, y: 340 }, 0xffa03a, 1000, 700, 1408); god.clearTint(); k.cam.shock({ x: X, y: 340 }, 0.7, 700, 700).mood(0.5, 0.6); await k.wait(330);
    const column = (x, y) => {
      const list = [[150, 0xff6a1a], [60, 0xffe8a0]].map(([w, tint]) => k.keep(k.scene.add.image(x, y, 'beam').setOrigin(0.5, 1).setTint(tint).setBlendMode('ADD').setDepth(1655).setDisplaySize(w, 10)));
      k.to(list, { scaleY: 900 / list[0].height }, 130); k.after(260, () => k.to(list, { alpha: 0 }, 220));
      spray(k.scene, 'fx-flame', { x, y: y - 40 }, 130, { speedY: { min: -900, max: -300 }, speedX: { min: -90, max: 90 }, scale: { start: 1, end: 0 }, tint: k.t.colors, blendMode: 'ADD' });
    };
    for (let i = 0; i < 3; i++) { k.play('pillar'); k.shake(130, 0.012); each(4 - (i % 2), (j) => column(X + (j - (i % 2 ? 1 : 1.5)) * 200, 980 - i * 130)); await k.wait(150); }
    await k.wait(120); await k.to(god, { scaleX: god.k0 * 1.35, scaleY: god.k1 * 1.35, y: 450 }, 160, 'Expo.in');
    const at = { x: X, y: 700 }; finish(k, at, 0xff4a14); k.slash(at, 4, 0xffb040, { size: 1500, bow: 160, width: 80, dur: 520 });
    spray(k.scene, 'fx-phfeather', at, 260, { speed: { min: 300, max: 1100 }, scale: { start: 1.1, end: 0.1 }, quantity: 5, rotate: spinning, lifespan: 900 }); k.blossom(1.3); await birds;
  },

  // Ba vòng kim xoay ngược chiều nhau như ổ khóa, mỗi nấc khớp lại thì siết gần hơn; khớp cả ba là đâm vào cùng lúc, độc tràn ra
  async vanco(k, A, B) {
    k.sky(0x03080a, 0x123a1e);
    const gears = [[X, C.y, 900, 0.5], [60, 190, 360, 0.55], [670, 860, 420, 0.5]].map(([x, y, w, alpha], i) => k.put('seal-gear', x, y, w, { depth: 1403 + i, tint: i ? 0x8a6aff : 0x3ac84a, add: true, alpha }));
    k.form(C.y, { size: 0.7, gapX: 168, gapY: 156 }); A(110, FOOT, 290, 1655); B(610, FOOT, 290, 1655, true);
    k.weather('fx-venommark', { y: 1150, speedY: { min: -140, max: -60 }, lifespan: 2600, frequency: 110, scale: { start: 0.16, end: 0.02 }, alpha: { start: 0.5, end: 0 } });
    const lock = { a: 0, r: 0, shoot: 0, on: 0 };
    const pins = [[26, 370], [34, 450], [42, 530]].flatMap(([n, r], row) => each(n, (i) => ({ o: k.put('needle', -200, -200, 24 + row * 3, { depth: 1650 - row, tint: row % 2 ? 0xc8a0ff : 0xc8ff9a }), row, r, t: (i / n) * TAU })));
    const place = () => pins.forEach(({ o, row, r, t }) => { const p = polar(C, t + lock.a * (row % 2 ? -1 : 1) * (1 + row * 0.25), r - lock.r * 72 + (1 - lock.on) * 700 - lock.shoot * 1500); o.setPosition(p.x, p.y).setAngle(aim(C.x - p.x, C.y - p.y) + (lock.shoot > (r - lock.r * 72) / 1500 ? 180 : 0)); });
    const turn = (cfg, ms, ease = 'Back.out') => tween(k.scene, { targets: lock, duration: ms, ease, ...cfg, onUpdate: place });
    k.play('god'); await turn({ on: 1, a: 0.5 }, 620, 'Cubic.out');
    for (let i = 1; i <= 3; i++) {
      k.play('click'); k.shake(90, 0.008); k.tremble(160, 3); gears.forEach((g, j) => k.to(g, { angle: g.angle + (j % 2 ? -45 : 45) }, 190, 'Back.out')); ring(k.scene, C, i % 2 ? 0x9aff5a : 0xb07aff, 560 - i * 60, 300, 12);
      await turn({ a: 0.5 + i * 0.42, r: i * 0.55 }, 200); await k.wait(120);
    }
    k.cam.mood(0.7, 0.8); await k.wait(170); k.play('hit'); k.flash(0xd8ffb0, 0.5, 200); await turn({ shoot: 1 }, 300, 'Cubic.in');
    finish(k, C, 0x5ae01a);
    for (const v of k.cards()) for (let i = 0; i < 5; i++) { const p = polar(v.center, rand(0, TAU), 40); k.put('needle', p.x, p.y, 17, { depth: 1640, angle: aim(v.center.x - p.x, v.center.y - p.y), tint: i % 2 ? 0xc8a0ff : 0xc8ff9a }); } // kim cắm lại trên thẻ
    swarm(k.scene, 'skull', 34, 1100, (q, i, o) => { const u = part(q, o.r1 * 0.25, 1); o.setPosition(X + (o.r2 - 0.5) * 660 + Math.sin(q * 9 + i) * 26, mix(760 + o.r3 * 180, 60, out(u))).setAlpha(u > 0 ? 0.9 * (1 - u) : 0).setAngle(Math.sin(q * 8 + i) * 14); }, { w: [40, 74], tint: [0x8aff3a, 0xb06aff], add: true });
    k.blossom(1.3);
  },

  // Trăng tròn nằm ngang chân trời; bầy sói sao phi từ trong trăng ra phía trước, càng gần càng lớn; sau cùng một cánh én trăng khuyết bổ xuống
  async langnguyet(k, A, B) {
    k.sky(0x02041a, 0x24408a); k.put('rays', X, 330, 1500, { depth: 1404, tint: 0xfff0b0, add: true, alpha: 0.2 });
    const moon = k.put('fullmoon', X, 330, 620, { depth: 1406, tint: 0xb8c4e0 }); k.put('snowgraves', X, 640, 1000, { depth: 1407, tint: 0x1a2a5a }); ground(k, 780, 0x0c1638, 1407);
    k.weather('fx-flake', { speedY: { min: 80, max: 190 }, speedX: { min: -50, max: 20 }, lifespan: 6000, frequency: 70, scale: { start: 0.24, end: 0.12 }, alpha: 0.8, advance: 5000 }, 1645);
    k.form(840, { size: 0.78, gapY: 170 });
    const a = A(250, 620, 190, 1409), b = B(470, 620, 190, 1409, true), lanes = [-0.95, 0.35, -0.4, 0.95, 0, -0.7, 0.7, -0.2, 0.55, -1, 0.15, -0.55, 0.85, -0.05];
    k.play('god'); await k.wait(420); k.play('run');
    const pack = swarm(k.scene, 'starwolf', lanes.length, 1900, (q, i, o) => { // đường chạy phối cảnh: đi ra từ giữa trăng
      const u = part(q, i * 0.042, i * 0.042 + 0.45), z = into(u); if (!u || u === 1) return o.setAlpha(0);
      gallop(o, X + lanes[i] * mix(70, 520, z), mix(560, 1260, z), q * 60 + i, lanes[i] < 0 ? -1 : 1, o.size * mix(0.16, 1.5, z), mix(6, 60, z));
      o.setAlpha(Math.min(1, u * 5, (1 - u) * 6)).setDepth(1500 + z * 250);
    }, { w: [300, 340], add: true });
    lanes.forEach((x, i) => k.after(280 + i * 80, () => { const list = k.cards(), v = list[i % Math.max(1, list.length)]; if (!v) return; k.play('bite'); k.shake(80, 0.007); k.slash(v.center, x < 0 ? -35 : 35, i % 2 ? 0xffe08a : 0xa8d8ff, { size: 300, bow: 60, width: 22 }); }));
    await k.wait(1500); go(k, a, { y: 420, x: X - 60 }, 300); go(k, b, { y: 420, x: X + 60 }, 300); moon.setTint(0xe8d48a); k.glow({ x: X, y: 330 }, 0xfff0b0, 700, 500, 1408);
    await pack; k.play('god'); k.cam.mood(0.6, 0.7);
    const wedge = swarm(k.scene, 'crescent2', 33, 900, (q, i, o) => {
      const s = i % 2 ? 1 : -1, j = (i + 1) >> 1, rise = out(part(q, 0, 0.4)), dive = into(part(q, 0.5 + j * 0.008, 0.86 + j * 0.008));
      o.setPosition(mix(X, X + s * j * 21, rise), mix(330, 250 - j * 20, rise) + dive * 1250).setAngle(dive ? 180 : q * 720 + i * 20).setAlpha(dive >= 1 ? 0 : 1);
    }, { w: [40, 56], tint: [0xfff6d0, 0xa8d8ff] });
    await k.wait(640); finish(k, { x: X, y: 840 }, 0x8ac8ff);
    each(5, (i) => k.slash({ x: X + (i - 2) * 130, y: 840 }, 90, i % 2 ? 0xffe08a : 0xc8e8ff, { size: 700, bow: 18, width: 30, dur: 420 })); k.blossom(1.3); await wedge;
  },

  // Cá voi nhảy qua, tường sóng chồm lên; đúng lúc sóng trùm thì đông cứng cả mặt biển, lặng một nhịp, rồi vỡ vụn
  async banghai(k, A, B) {
    const sky = k.sky(0x02101e, 0x1a6a9a); k.put('moon', 560, 200, 190, { depth: 1402, tint: 0xd8f4ff, alpha: 0.8 });
    const waves = each(5, (i) => k.put('wave', X, 1120 - i * 62, 1250 - i * 60, { depth: i < 2 ? 1652 - i : 1412 - i, tint: [0x1a6ac0, 0x2a8ad8, 0x2a7ac0, 0x1a5a9a, 0x124478][i], flipX: i % 2 === 1 })), sway = waves.map((w, i) => k.loop(w, { x: X + (i % 2 ? -70 : 70), y: w.y - 22 }, 620 + i * 60));
    k.form(MID.y, { size: 0.78 }); const a = A(110, FOOT, 310, 1660), b = B(610, FOOT, 310, 1660, true);
    k.weather('fx-drop', { speedY: { min: 700, max: 1100 }, speedX: -160, lifespan: 1500, frequency: 16, scale: { start: 0.3, end: 0.2 }, alpha: 0.55, tint: 0x9ad8ff }, 1640);
    k.play('god'); const pod = [[460, 0, 780], [270, 0.13, 640], [200, 0.2, 800]].map(([w, lag, up]) => ({ o: k.put('whale', -400, 980, w, { depth: 1500, flipX: true, tint: 0x16305a }), lag, up })); // đàn cá voi chỉ là bóng đen vọt qua trước trăng
    await animate(k.scene, 1000, (q) => pod.forEach(({ o, lag, up }) => { const u = part(q, lag, 0.8 + lag), x = mix(-320, 1040, u), y = 1000 - Math.sin(u * Math.PI) * up; if (u > 0) o.setAngle(aim(x - o.x, y - o.y) - 90); o.setPosition(x, y); }));
    k.play('wave'); k.shake(900, 0.01); spray(k.scene, 'fx-drop', { x: 660, y: 980 }, 260, { speed: { min: 400, max: 1000 }, angle: { min: 200, max: 320 }, gravityY: 1400, scale: { start: 0.9, end: 0.2 }, quantity: 6, tint: 0xa8e0ff });
    const wall = each(8, (i) => k.put('wave', X + (i % 2 ? 60 : -60), 1300, 1180, { depth: 1648 - i, tint: i % 2 ? 0x2a90e0 : 0x1a68b8, flipX: i % 2 === 0, alpha: 0.94 })); // hàng sau cao hơn hàng trước
    wall.forEach((w, i) => k.after(i * 45, () => k.to(w, { y: 960 - i * 108, scaleY: w.k1 * 1.5 }, 480, 'Back.out'))); await k.wait(800);
    // Đông cứng
    sway.forEach((t) => t.stop()); k.play('freeze'); k.flash(0xffffff, 0.95, 420); k.cam.mood(0.2, 0.9); [...waves, ...wall].forEach((w, i) => w.setTint(i % 2 ? 0xd0f2ff : 0xa0dcf8));
    sky.clear().fillGradientStyle(0x8ac8e8, 0x8ac8e8, 0xe8faff, 0xe8faff, 1).fillRect(-60, TOP - 60, WIDE, SIZE.h + 120);
    const ice = wall.flatMap((w, i) => each(5, (j) => k.put('iceblock', 60 + j * 150 + (i % 2) * 60, w.y + 40, 10, { depth: w.depth + 0.5, alpha: 0.5 }).setScale(0.01)));
    ice.forEach((o, i) => k.after((i % 5) * 22, () => k.to(o, { scaleX: 0.62, scaleY: 0.6 }, 180, 'Back.out'))); await k.wait(520);
    go(k, a, { x: 270, y: 980 }, 170, 'Expo.in'); go(k, b, { x: 450, y: 980 }, 170, 'Expo.in'); await k.wait(170); k.play('crack'); k.shake(260, 0.014);
    for (let i = 0; i < 9; i++) jagged(k.scene, { x: X, y: 900 }, polar({ x: X, y: 900 }, -2.9 + i * 0.33, 1000), 0x3ab0ff, { width: 8, jitter: 50, hold: 320, fade: 160, depth: 1720 });
    await k.wait(300); [...wall, ...ice].forEach((o) => o.setVisible(false)); finish(k, MID, 0x2ab0ff);
    shatter(k, 'icepetal', 70, MID, { w: [30, 80] }); shatter(k, 'iceblock', 20, MID, { w: [50, 130] }); k.blossom(1.3);
  },

  // Hồ sen: mười hai đóa sen đỏ và sen ngọc nở theo vòng, cánh hồng và bướm ngọc quấn quanh từng đồng đội rồi dâng lên
  async songlien(k, A, B) {
    const at = { x: X, y: 480 }; k.sky(0x1a0a22, 0x1c5a50); k.put('rays', X, 470, 1500, { depth: 1403, tint: 0xffe8c0, add: true, alpha: 0.13 });
    k.scene.tweens.add({ targets: k.put('enso', X, 470, 760, { depth: 1404, tint: 0xffc0d8, add: true, alpha: 0.55 }), angle: 200, duration: 5000 }); ground(k, 900, 0x0a2a34, 1405);
    for (const [x, y, w] of [[90, 930, 190], [300, 985, 240], [560, 940, 210], [680, 1010, 230], [140, 1060, 260]]) k.put('pad', x, y, w, { depth: 1406 });
    k.form(470, { size: 0.74, gapX: 180, gapY: 168 }); A(120, FOOT, 310, 1655); B(600, FOOT, 310, 1655, true); k.play('god');
    each(12, (i) => k.after(i * 55, () => {
      const p = polar(at, (i / 12) * TAU - 1.571, 330, 1.12), o = (i % 2 ? k.put('icelotus', p.x, p.y, 138, { depth: 1640, tint: 0x7affb8 }) : k.put('lotus', p.x, p.y, 132, { depth: 1640, tint: 0xffa0c0 })).setScale(0.02);
      k.play('bud'); k.to(o, { scaleX: o.k0, scaleY: o.k1 }, 320, 'Back.out'); k.glow(p, i % 2 ? 0x2ad090 : 0xff5a92, 240, 420, 1639); k.loop(o, { y: o.y - 12 }, 700 + i * 20);
    }));
    await k.wait(760);
    const list = k.cards(), weave = (key, n, s, w, tint) => swarm(k.scene, key, n, 1900, (q, i, o) => {
      const v = list[i % Math.max(1, list.length)], t = q * 11 * s + i * 1.1, r = mix(330, 88, out(part(q, 0, 0.35))), f = Math.sin(t); if (!v) return;
      o.setPosition(v.center.x + Math.cos(t) * r, v.center.y + f * 34 + ((i * 37) % 150) - 75 - into(part(q, 0.7, 1)) * 520).setDepth(f > 0 ? 1650 : 1455).setAngle(Math.cos(t) * 50).setAlpha(Math.min(1, q * 6, (1 - q) * 5));
    }, { w, tint });
    k.play('flow'); weave('petal', 54, 1, [20, 34], [0xff7aa8, 0xffc0d8]); const last = weave('jadefly', 30, -1, [34, 50], [0xffffff]); await k.wait(1150);
    k.play('godhit'); k.flash(0xfff0f4, 0.55, 420); k.cam.shock(at, 0.5, 900, 800); for (let i = 0; i < 4; i++) k.after(i * 110, () => ring(k.scene, at, i % 2 ? 0x8affc8 : 0xff9ac0, 360 + i * 120, 640, 16));
    for (const v of k.cards()) { const o = k.keep(k.scene.add.image(v.center.x, v.center.y + 110, 'beam').setOrigin(0.5, 1).setTint(0xd8ffe8).setBlendMode('ADD').setDepth(1580).setDisplaySize(10, 900)); k.to(o, { displayWidth: 130 }, 200); k.after(420, () => k.to(o, { alpha: 0, displayWidth: 6 }, 320)); }
    k.blossom(0.9); await last;
  },

  // Trăm thanh kiếm tự xếp thành Thái Cực đồ, nửa đen nửa trắng, quay chậm rồi nhanh; rồi trút xuống thành hai dòng thác kiếm đan chéo
  async luongnghi(k, A, B) {
    k.sky(0x16161e, 0x8a8aa8); k.put('mist', X, 900, 1150, { depth: 1405, tint: 0xffffff, alpha: 0.5 }); k.put('swordhill', X, 1010, 1050, { depth: 1406, tint: 0x2a2a3a });
    k.form(C.y, { size: 0.62, gapX: 150, gapY: 142 }); A(110, FOOT, 310, 1655); B(610, FOOT, 310, 1655, true);
    // Mỗi thanh: chỗ đứng trong đồ hình, hướng nằm theo nét vẽ, màu đen hay trắng
    const R = 330, O = { x: 0, y: 0 }, blades = each(112, (i) => { const t = (i / 112) * TAU; return { p: polar(O, t, i % 2 ? R : R * 0.9), tan: t * 57.3 + 180, dark: Math.cos(t) < 0 }; });
    for (const s of [-1, 1]) {
      each(22, (i) => { const t = -Math.PI / 2 + ((i + 0.5) / 22) * Math.PI; blades.push({ p: { x: (s * Math.cos(t) * R) / 2, y: ((s + Math.sin(t)) * R) / 2 }, tan: s > 0 ? t * 57.3 + 180 : 180 - t * 57.3, dark: s < 0 }); }); // đường chữ S
      each(9, (i) => { const t = (i / 9) * TAU; blades.push({ p: polar({ x: 0, y: (s * R) / 2 }, t, 46), tan: t * 57.3 + 180, dark: s > 0 }); }); // con mắt
    }
    const im = blades.map((b) => Object.assign(k.put('sword', -200, -200, 28, { depth: 1640, tint: b.dark ? 0x3a3060 : 0xffffff }), { r1: Math.random() })), st = { on: 0, a: 0 };
    const draw = () => im.forEach((o, i) => { const b = blades[i], u = out(part(st.on, (i / im.length) * 0.5, (i / im.length) * 0.5 + 0.5)), c = Math.cos(st.a), s = Math.sin(st.a); o.setPosition(mix(b.dark ? -300 : 1020, C.x + b.p.x * c - b.p.y * s, u), mix(200 + o.r1 * 900, C.y + b.p.x * s + b.p.y * c, u)).setAngle(b.tan + st.a * 57.3 + (1 - u) * 240); });
    k.play('god'); await tween(k.scene, { targets: st, on: 1, a: 0.7, duration: 1000, onUpdate: draw }); k.play('turn'); k.cam.shock(C, 0.4, 600, 600); k.tremble(1000, 4);
    for (let i = 0; i < 3; i++) k.after(i * 240, () => { ring(k.scene, C, i % 2 ? 0xffffff : 0x9a7aff, 420, 420, 12); k.shake(120, 0.006 + i * 0.003); });
    await tween(k.scene, { targets: st, a: 9.6, duration: 1050, ease: 'Cubic.in', onUpdate: draw }); im.forEach((o) => o.setVisible(false)); k.flash(0xffffff, 0.8, 260); k.play('rain');
    const fall = swarm(k.scene, 'sword', 110, 1150, (q, i, o) => { const s = i % 2 ? 1 : -1, u = part(q, o.r1 * 0.55, o.r1 * 0.55 + 0.42); steer(o, X - s * mix(430, -330, u) + (o.r2 - 0.5) * 220, mix(-200, 1160, u)); o.setAlpha(u > 0 && u < 1 ? 1 : 0); }, { w: [24, 40], tint: [0x3a3060, 0xffffff] });
    for (let i = 0; i < 4; i++) k.after(230 + i * 120, () => { const list = k.cards(), v = list[(i * 2) % Math.max(1, list.length)]; k.play('hit'); k.shake(100, 0.009); if (v) k.slash(v.center, i % 2 ? 55 : -55, i % 2 ? 0xffffff : 0x8a6aff, { size: 340 }); });
    await k.wait(760); finish(k, C, 0x9a7aff); for (const [deg, color] of [[60, 0xffffff], [-60, 0x6a4aff]]) k.slash(C, deg, color, { size: 1400, bow: 10, width: 46, dur: 460 });
    k.blossom(1.3); await fall;
  },

  // Nền giấy cũ: nét mực thấm thành rồng đen, lửa cháy giấy thành rồng đỏ; hai con cuộn quanh sân rồi húc thẳng vào nhau
  async machoa(k, A, B) {
    const INK = 0x1a1014; k.sky(0xe8dcc0, 0xc8a878); each(9, () => k.put('splat', rand(0, 720), rand(40, 1180), rand(90, 230), { depth: 1403, tint: 0x3a2a2a, alpha: rand(0.08, 0.2), angle: rand(0, 360) })); k.put('enso', X, C.y, 980, { depth: 1404, tint: INK, alpha: 0.5 });
    k.form(C.y, { size: 0.74, gapX: 184 }); A(110, FOOT, 310, 1655); B(610, FOOT, 310, 1655, true);
    const dragon = (tint, path, ms, w, depth, n = 24, gap = 0.021) => { // đầu và các đốt thân bám theo cùng một đường, đốt sau trễ hơn đốt trước
      const parts = each(n + 1, (i) => k.put(i ? 'dragonscale' : 'dragonhead', -400, -400, i ? w * (0.6 - 0.46 * (i / n) ** 1.3) : w, { depth: depth - i * 0.01, tint })), long = 1 + n * gap;
      return animate(k.scene, ms, (q) => parts.forEach((o, i) => { const s = q * long - i * gap; if (s < 0 || s > 1) return o.setVisible(false); const a = path(s), b = path(Math.max(0, s - 0.01)); o.setVisible(true).setPosition(a.x, a.y); if (s > 0.01) o.setAngle(aim(a.x - b.x, a.y - b.y)); })).then(() => parts.forEach((o) => o.setVisible(false)));
    };
    const coil = (s) => (u) => polar(C, (s > 0 ? Math.PI : 0) + u * 10.5, u < 0.15 ? mix(760, 330, out(u / 0.15)) : mix(330, 250, part(u, 0.6, 1)), 1.15);
    k.play('god'); let wet = true; k.every(70, () => { if (!wet) return; const p = polar(C, rand(0, TAU), rand(250, 400)); k.put('splat', p.x, p.y, rand(12, 40), { depth: 1405, tint: INK, alpha: 0.75, angle: rand(0, 360) }); });
    k.weather('fx-flame', { y: 1180, speedY: { min: -500, max: -200 }, lifespan: 1900, frequency: 45, scale: { start: 0.5, end: 0 }, alpha: 0.8, tint: 0xff5a1a }, 1630);
    k.tremble(1800, 4); k.shake(1600, 0.004); dragon(0x2c2430, coil(-1), 1900, 190, 1650); await dragon(0xff7a4a, coil(1), 1900, 190, 1645); wet = false;
    k.cam.mood(0.5, 0.7); k.play('roar'); const rush = (s) => (u) => ({ x: X + s * mix(560, -40, u), y: C.y + Math.sin(u * TAU) * 120 * s });
    dragon(0x2c2430, rush(-1), 620, 300, 1660, 16, 0.045); dragon(0xff7a4a, rush(1), 620, 300, 1659, 16, 0.045); await k.wait(370); finish(k, C, 0xe8301a);
    each(30, (i) => { const t = (i / 30) * TAU + rand(-0.08, 0.08), p = polar(C, t, 130), o = k.put('slash', p.x, p.y, rand(260, 620), { depth: 1408, tint: i % 4 ? INK : 0xc81a12, angle: t * 57.3, origin: [0, 0.5] }); o.setScale(0.01, o.k1 * rand(0.5, 1.1)); k.to(o, { scaleX: o.k0 }, 170); }); // nét mực tóe ra
    shatter(k, 'shard', 70, C, { w: [18, 46], tint: [INK, 0xff4a1a, 0xffb040], drop: 0 }); k.blossom(1.2);
  },

  // Năm nhát búa kéo thỏi sắt nung thành thanh đao dài hơn người, máu đỏ chảy vào lưỡi; rồi một nhát quét nửa vòng trời
  async huyetluyen(k, A, B) {
    k.sky(0x0e0304, 0x5a1408); k.put('volcano', X, 830, 1100, { depth: 1403, tint: 0x5a2a20 });
    k.weather('spark', { y: 1200, speedY: { min: -700, max: -250 }, lifespan: 2000, frequency: 14, scale: { start: 1.3, end: 0 }, tint: k.t.colors, blendMode: 'ADD' }); k.form(330, { size: 0.72, gapX: 180, gapY: 158 });
    const at = { x: X + 20, y: 830 }, anvil = k.put('anvil', X, 915, 330, { depth: 1641 }), a = A(150, FOOT, 400, 1655), b = B(610, FOOT, 320, 1640, true), blade = k.put('bigblade3', at.x, at.y, 60, { depth: 1650, angle: 90, tint: 0xffd890 }), W = blade.width, L = blade.height;
    const heat = k.keep(k.scene.add.image(at.x, at.y, 'glow').setTint(0xff6a1a).setBlendMode('ADD').setDisplaySize(380, 200).setDepth(1642)); blade.setScale(60 / W, 130 / L); k.play('god'); await k.wait(260);
    const blood = swarm(k.scene, 'drop', 60, 1700, (q, i, o) => { const u = part(q, o.r1 * 0.6, o.r1 * 0.6 + 0.4), t = u * 5 + i; steer(o, mix(600 + Math.sin(t) * 130, at.x + (o.r3 - 0.5) * 260, u), mix(800 - o.r2 * 260, at.y, into(u)) - Math.sin(u * Math.PI) * 120); o.setAlpha(u > 0 && u < 1 ? 1 : 0); }, { w: [14, 30], tint: [0xe00c18, 0xff3a3a], depth: 1652 });
    for (let i = 0; i < 5; i++) { // mỗi nhát búa lưỡi đao dài thêm một đoạn
      go(k, a, { y: 964, angle: -14 }, 110); await k.wait(130); go(k, a, { y: FOOT, angle: 10 }, 70, 'Expo.in'); await k.wait(70);
      k.play('strike'); k.shake(130, 0.01 + i * 0.002); k.cam.kick(0.025 + i * 0.01, at); k.flash(0xffa04a, 0.22, 130); k.glow(at, 0xffd060, 620, 240, 1651);
      k.to(blade, { scaleX: (74 + i * 12) / W, scaleY: (190 + i * 85) / L }, 110, 'Back.out'); blade.setTint([0xffd890, 0xffb060, 0xff8a4a, 0xff6a4a, 0xff5a5a][i]); heat.setDisplaySize(440 + i * 90, 220 + i * 20);
      spray(k.scene, 'spark', at, 90, { speed: { min: 400, max: 1100 }, angle: { min: 195, max: 345 }, gravityY: 1200, scale: { start: 1.9, end: 0 }, tint: [0xffffff, 0xffc84a, 0xff6a1a], quantity: 8, frequency: 8 }); await k.wait(100 - i * 10);
    }
    await blood; k.play('lift'); k.cam.mood(0.7, 0.7); k.to([anvil, heat], { alpha: 0 }, 200); go(k, a, { alpha: 0 }, 200); go(k, b, { x: X, y: FOOT }, 260);
    blade.setOrigin(0.5, 0.94).setTint(0xff6a5a); await k.to(blade, { x: X, y: 900, angle: -88, scaleX: 190 / W, scaleY: 800 / L }, 330, 'Back.out');
    const trail = k.keep(k.scene.add.graphics().setDepth(1648).setBlendMode('ADD')), ghosts = each(7, () => k.put('bigblade3', X, 900, 190, { depth: 1649, alpha: 0, tint: 0xff3a1a, add: true }).setOrigin(0.5, 0.94).setScale(190 / W, 800 / L)); k.play('cut');
    const sweep = animate(k.scene, 330, (q) => {
      const t = mix(-88, 96, into(q) * 0.4 + q * 0.6); blade.setAngle(t); ghosts.forEach((g, i) => g.setAngle(Math.max(-88, t - 5 * (i + 1))).setAlpha(0.42 - i * 0.055)); trail.clear();
      for (const [r, w, color, alpha] of [[700, 90, 0xff2a14, 0.5], [715, 40, 0xff8a2a, 0.8], [728, 12, 0xffffff, 1]]) trail.lineStyle(w, color, alpha).beginPath().arc(X, 900, r, -3.107, -1.571 + t / 57.3).strokePath();
    });
    await k.wait(190); finish(k, { x: X, y: 330 }, 0xff3a14); for (const v of k.cards()) k.slash(v.center, rand(-14, 14), 0xffe0a0, { size: 380, bow: 20, width: 26, dur: 380 });
    spray(k.scene, 'fx-flame', { x: X, y: 330 }, 260, { speed: { min: 300, max: 1000 }, scale: { start: 1.3, end: 0 }, rotate: spinning, quantity: 6, tint: k.t.colors, blendMode: 'ADD', lifespan: 900 }); k.blossom(1.3);
    await sweep; k.to([trail, ...ghosts], { alpha: 0 }, 260);
  },
};
