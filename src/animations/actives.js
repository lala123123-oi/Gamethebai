// Chiêu chủ động của từng tướng. Gọn hơn tuyệt kỹ: khoảng một giây, không đổi cảnh, nhưng mỗi người một thế riêng.
//   me: thẻ người ra chiêu; targets: các thẻ bị nhắm tới. Hàm kết thúc đúng lúc đòn chạm mục tiêu
// Muốn thêm tướng mới thì thêm một hàm cùng tên id.
import { SIZE } from '../config.js';
import { play } from '../audio/sound.js';
import { lens } from './camera.js';
import { dash, gather, muzzle, rip, rope, streak } from './attacks.js';
import { animate, burst, fadeOut as fade, flash, fly, glow, jagged, picture, ring, slash, splat, tween, wait } from './fx.js';
import { constellation, gallop, wolfEyes } from './stars.js';
import { TAU, aim, clamp, into, mix, out, part, rand, spinning, spray, steer, swarm } from './swarm.js';

const MID = { x: SIZE.w / 2, y: 558 };
const middle = (list) => ({ x: list.reduce((s, v) => s + v.center.x, 0) / list.length, y: list.reduce((s, v) => s + v.center.y, 0) / list.length });
const shake = (scene, dur, power) => scene.cameras.main.shake(dur, power);
// Ảnh bung ra từ nhỏ tới đúng cỡ
const pop = (scene, key, x, y, w, depth, cfg = {}) => {
  const o = picture(scene, key, x, y, w, depth), full = o.scale;
  o.setScale(full * 0.2).setAlpha(0);
  scene.tweens.add({ targets: o, scale: full, alpha: 1, duration: 240, ease: 'Back.out', ...cfg });
  return Object.assign(o, { full });
};
// Hất một thẻ lên rồi rơi về chỗ cũ
const hop = (scene, v, up, dur = 130) => scene.tweens.add({ targets: v.root, y: v.home.y - up, angle: rand(-10, 10), duration: dur, yoyo: true, ease: 'Quad.out', onComplete: () => v.root.setPosition(v.home.x, v.home.y).setAngle(0) });

let needles = []; // năm độc châm của Đường Vô Ảnh, xòe sẵn rồi ACTIVE_HITS mới phóng

export const ACTIVES = {
  // Cả đội thành một chòm sao: nét vàng nối từng người, sói sao chạy dọc theo, tới đâu mắt sói mở ra tới đó
  async thienlang(scene, { me, targets }) {
    const a = me.center, rest = targets.filter((v) => v !== me).sort((p, q) => p.center.x - q.center.x), list = [me, ...rest]; play('thienlang.active');
    await gather(scene, me, 0xffc83a, 150);
    const map = pop(scene, 'starmap', a.x, a.y, 330, me.home.y - 1, { alpha: 0.85, angle: 70, duration: 520 }).setBlendMode('ADD');
    const stars = constellation(scene, list.map((v) => [v.center.x, v.center.y - 64]), { size: 58, step: 80, width: 5, depth: 1600 });
    if (rest.length) await swarm(scene, 'starwolf', Math.min(9, 3 + rest.length), 170 + rest.length * 120, (k, i, o) => {
      const u = clamp(k * 1.25 - i * 0.03) * (list.length - 1), n = Math.min(list.length - 2, Math.floor(u)), p = list[n].center, q = list[n + 1].center, e = u - n;
      gallop(o, mix(p.x, q.x, e) + (o.r1 - 0.5) * 90, mix(p.y, q.y, e) + (o.r2 - 0.5) * 70, k * 22 + i, q.x >= p.x ? 1 : -1); o.setAlpha(Math.min(1, k * 8, (1 - k) * 6));
    }, { w: [84, 130] });
    play('thienlang.eyes'); flash(scene, 0xffd45a, 0.14, 160); shake(scene, 140, 0.006);
    for (const v of list) { wolfEyes(scene, { x: v.center.x, y: v.center.y - 24 }, 104); spray(scene, 'fx-star', { x: v.center.x, y: v.center.y + 70 }, 160, { x: { min: -60, max: 60 }, speedY: { min: -360, max: -140 }, scale: { start: 0.34, end: 0 }, tint: [0xffd45a, 0xffffff, 0x7aa0ff], blendMode: 'ADD' }); }
    const { all } = await stars; await wait(scene, 480); fade(scene, [...all, map], 320);
  },

  // Trăng lạnh mọc sau lưng, tuyết ngừng rơi một nhịp, rồi một vầng kiếm khí lớn bằng nửa sân bổ dọc xuống địch
  async diettuyet(scene, { me, targets: [t] }) {
    const a = me.center, c = t.center, dir = aim(c.x - a.x, c.y - a.y), moon = pop(scene, 'crescent', a.x, a.y - 20, 360, 60, { alpha: 0.8, angle: -40, duration: 360 });
    const s = picture(scene, 'frostblade', a.x, a.y + 60, 76, 1700).setOrigin(0.5, 0.95).setAlpha(0); play('diettuyet.active');
    scene.tweens.add({ targets: s, alpha: 1, duration: 200 });
    // Tuyết quanh người xoáy chậm dần rồi đứng yên
    await swarm(scene, 'icepetal', 40, 620, (k, i, o) => { const e = out(k), n = i * 2.4 + e * 4.2, r = (90 + o.r1 * 190) * (0.5 + e * 0.5); o.setPosition(a.x + Math.cos(n) * r, a.y + Math.sin(n) * r * 0.8).setAngle(n * 57.3).setAlpha(clamp(k * 5)); }, { w: [12, 26] });
    scene.tweens.add({ targets: s, angle: dir + 170, duration: 130, ease: 'Cubic.in' }); await wait(scene, 70);
    flash(scene, 0xd8f6ff, 0.35, 200); ring(scene, a, 0xf0fbff, 260, 380, 12);
    const w = picture(scene, 'moonwave', a.x, a.y, 200, 1705).setAngle(dir + 45), k = w.scale, tail = scene.add.particles(0, 0, 'fx-icepetal', { follow: w, x: { min: -110, max: 110 }, lifespan: 620, frequency: 6, speed: { min: 10, max: 120 }, scale: { start: 0.62, end: 0 }, rotate: spinning }).setDepth(1695);
    await tween(scene, { targets: w, x: c.x, y: c.y, scale: k * 2.5, duration: 230, ease: 'Cubic.in' });
    const far = { x: c.x + (c.x - a.x) * 0.5, y: c.y + (c.y - a.y) * 0.5 };
    tween(scene, { targets: w, ...far, alpha: 0, scale: k * 3, duration: 260 }).then(() => w.destroy()); tail.stop(); scene.time.delayedCall(640, () => tail.destroy());
    play('diettuyet.lotus'); shake(scene, 220, 0.012); lens(scene).split(c, dir - 90, 22, 110);
    streak(scene, { x: c.x - (c.x - a.x), y: c.y - (c.y - a.y) }, far, 12, 420, [0x5ac8ff, 0xf0fbff]);
    for (const n of [-16, 0, 16]) slash(scene, c, dir + n, n ? 0x5ac8ff : 0xf0fbff, { size: 480, bow: 110, width: n ? 26 : 40, dur: 380 });
    // Vết chém đông lại thành sen
    const f = pop(scene, 'icelotus', c.x, c.y + 56, 260, 1708); scene.time.delayedCall(420, () => fade(scene, f, 300));
    fade(scene, [s, moon], 380); await wait(scene, 130);
  },

  // Rút lưỡi đao bằng ma hỏa dài hơn nửa sân, quét một vòng; lưỡi đao đi tới đâu lửa mọc thành hàng tới đó
  async phanthien(scene, { me, targets }) {
    await gather(scene, me, 0xe81a1a, 140); play('phanthien.active');
    const base = me.dir < 0 ? 0 : 180, hub = { x: MID.x, y: middle(targets).y - me.dir * 330 }, d = picture(scene, 'hellblade', me.center.x, me.center.y, 200, 1705).setOrigin(0.5, 0.96).setAngle(base - 40), full = d.scale;
    d.setScale(full * 0.15);
    await tween(scene, { targets: d, scale: full * 1.15, x: hub.x, y: hub.y, angle: base - 96, duration: 300, ease: 'Back.out' });
    ring(scene, hub, 0xa040ff, 240, 360, 14); await wait(scene, 90);
    const left = new Set(targets), row = [...new Set(targets.map((v) => Math.round(v.home.y)))];
    let lit = -1;
    scene.tweens.add({ targets: d, angle: base + 96, duration: 380, ease: 'Sine.in' });
    await animate(scene, 380, (k) => {
      const x = me.dir < 0 ? mix(-40, 760, into(k) * 0.4 + k * 0.6) : mix(760, -40, into(k) * 0.4 + k * 0.6), step = Math.floor(k * 15);
      while (lit < step) { lit++; for (const y of row) { const o = picture(scene, 'hellflame', x + rand(-16, 16), y + rand(60, 92), rand(58, 104), 1490 + y / 100).setOrigin(0.5, 1).setFlipX(lit % 2 > 0), tall = o.scaleY; o.scaleY = 0; scene.tweens.add({ targets: o, scaleY: tall * rand(1, 1.7), duration: 150, ease: 'Back.out' }); scene.time.delayedCall(rand(380, 620), () => fade(scene, o, 300)); } }
      for (const v of [...left]) if ((x - v.center.x) * -me.dir > 0) { left.delete(v); play('phanthien.hit'); hop(scene, v, 40); burst(scene, v.center, [0xff2a2a, 0xffa040], 16, 1.5); slash(scene, v.center, me.dir < 0 ? -14 : 166, 0xe81a1a, { size: 360, bow: 80, width: 44, dur: 340 }); slash(scene, v.center, me.dir < 0 ? -14 : 166, 0xffc070, { size: 320, bow: 80, width: 12, dur: 360 }); }
    });
    shake(scene, 280, 0.014); tween(scene, { targets: d, scale: full * 1.5, alpha: 0, duration: 260 }).then(() => d.destroy());
    await wait(scene, 60);
  },

  // Chuông đá hiện sau lưng, lắc hai nhịp; nhịp hai đẩy đá trồi lên từng hàng, chạy tới tận chân địch
  async thietson(scene, { me, targets }) {
    const c = middle(targets), b = pop(scene, 'bell', me.home.x, me.home.y - 70, 360, me.home.y - 1);
    await wait(scene, 200);
    play('thietson.basic'); ring(scene, me.center, 0xffc878, 260, 420, 16); lens(scene).shock(me.center, 0.35, 380, 300);
    scene.tweens.add({ targets: b, angle: 24, duration: 130, yoyo: true, ease: 'Sine.inOut' }); await wait(scene, 280);
    play('thietson.active'); scene.tweens.add({ targets: b, angle: -34, duration: 150, ease: 'Sine.inOut' }); lens(scene).shock(me.center, 0.8, 620, 760); shake(scene, 520, 0.009);
    for (let i = 0; i < 3; i++) scene.time.delayedCall(i * 90, () => ring(scene, me.center, i % 2 ? 0xff6a28 : 0xffe0a0, 620, 620, 20));
    scene.time.delayedCall(300, () => targets.forEach((v) => hop(scene, v, 46)));
    await swarm(scene, 'rock', 42, 620, (k, i, o) => {
      const row = Math.floor(i / 7), x = mix(me.home.x, c.x, row / 5) + ((i % 7) - 3) * (34 + row * 15), y = mix(me.home.y + me.dir * 80, c.y + 50, row / 5), u = part(k, row * 0.09, row * 0.09 + 0.46), up = Math.sin(u * 3.14);
      o.setPosition(x, y - up * (40 + o.r1 * 44)).setAngle(i * 50 + u * 90).setAlpha(clamp(up * 3)).setScale(o.size * (0.4 + up * 0.8));
    }, { w: [44, 92], depth: 1480 });
    fade(scene, b, 260);
  },

  // Ô bay tới cuối cột thì khựng lại, xòe hết cỡ, bắn kim dọc cả cột rồi mới quay về tay
  async thienco(scene, { me, targets }) {
    await gather(scene, me, 0x1ee0a8, 150);
    const a = muzzle(me), c = middle(targets), ys = targets.map((v) => v.center.y), far = { x: c.x, y: me.dir < 0 ? Math.min(...ys) - 20 : Math.max(...ys) + 20 };
    const o = picture(scene, 'umbrella', a.x, a.y, 230, 1690), full = o.scale, trail = scene.add.particles(0, 0, 'fx-pear', { follow: o, lifespan: 520, frequency: 10, speed: { min: 30, max: 190 }, scale: { start: 0.75, end: 0 }, rotate: spinning }).setDepth(1640);
    const cutAll = () => targets.forEach((v) => { slash(scene, v.center, rand(-50, 50), 0x3affc0, { size: 320, width: 30 }); burst(scene, v.center, 0xfff0a8, 12); });
    play('thienco.active'); scene.time.delayedCall(170, cutAll);
    await fly(scene, o, a, { x: (a.x + far.x) / 2 + 120, y: (a.y + far.y) / 2 }, far, 340, () => { o.angle += 30; });
    ring(scene, far, 0xfff0a8, 240, 400, 14); shake(scene, 240, 0.006);
    scene.tweens.add({ targets: o, scale: full * 1.45, angle: '+=420', duration: 360, ease: 'Back.out' });
    swarm(scene, 'plume', 10, 420, (k, i, q) => { const t = (i / 10) * TAU + k * 3, r = 190 * out(part(k, 0, 0.4)); q.setPosition(far.x + Math.cos(t) * r, far.y + Math.sin(t) * r).setAngle(t * 57.3 + 90).setAlpha(Math.sin(k * 3.14)); }, { w: [74, 74], depth: 1680 });
    await swarm(scene, 'needle', 44, 430, (k, i, q) => {
      const t = targets[i % targets.length].center, u = into(part(k, (i % 11) * 0.04, 0.5 + (i % 11) * 0.045)), s = (i / 44) * TAU;
      steer(q, mix(far.x + Math.cos(s) * 110, t.x + (q.r1 - 0.5) * 100, u), mix(far.y + Math.sin(s) * 110, t.y + (q.r2 - 0.5) * 110, u)); q.setAlpha(1 - part(k, 0.85, 1));
    }, { w: [18, 24], tint: [0xffe27a, 0x8affd8] });
    play('thienco.basic'); scene.time.delayedCall(70, cutAll);
    scene.tweens.add({ targets: o, scale: full, duration: 200 });
    await fly(scene, o, far, { x: (a.x + far.x) / 2 - 190, y: (a.y + far.y) / 2 }, a, 300, () => { o.angle += 34; });
    trail.stop(); scene.time.delayedCall(540, () => trail.destroy()); fade(scene, o, 140);
  },

  // Một người hóa ba, cùng xoay tròn chém; hai vòng kiếm quay ngược nhau quét qua cả hàng
  async vanhac(scene, { me, targets }) {
    const c = { x: 360, y: targets[0].center.y }, stand = { x: middle(targets).x, y: targets[0].root.y - me.dir * 135 };
    await dash(scene, me, stand.x, stand.y); play('vanhac.active');
    const clones = targets.map((v) => { const o = scene.add.image(stand.x, stand.y, me.sprite.texture.key).setDisplaySize(112, 112).setTint(0x7ad8ff).setAlpha(0.75).setDepth(1500); scene.tweens.add({ targets: o, x: v.root.x, angle: 360, duration: 300, ease: 'Cubic.out' }); return o; });
    await swarm(scene, 'sword', 28, 520, (k, i, o) => {
      const inner = i % 2, a = (i / 28) * TAU + (inner ? -1 : 1) * into(k) * 8, open = out(part(k, 0, 0.5)), r = (inner ? 90 : 160) * open * (1 + into(part(k, 0.6, 1)) * 1.4);
      o.setPosition(stand.x + Math.cos(a) * r, stand.y + Math.sin(a) * r * 0.8).setAngle(a * 57.3 + (inner ? 0 : 180)).setAlpha(open);
    }, { w: [34, 34], tint: [0xffffff, 0x9aeaff], depth: 1690 });
    targets.forEach((v, i) => scene.time.delayedCall(i * 60, () => { for (const a of [-40, 40]) slash(scene, v.center, a, a < 0 ? 0x2ab8ff : 0xc8fff0, { size: 330, bow: 60, width: 34, dur: 300 }); }));
    play('vanhac.basic'); shake(scene, 240, 0.009);
    const flip = me.dir < 0 ? 0 : 180;
    slash(scene, c, flip, 0x2ab8ff, { size: 760, bow: 120, width: 70, dur: 420 }); slash(scene, { x: 360, y: c.y + 30 }, flip + 180, 0xffffff, { size: 660, bow: 80, width: 18, dur: 440 });
    fade(scene, clones, 300); await wait(scene, 170);
  },

  // Phất trần hóa mây trắng quét ngang, khí của địch bị rút thành bầy cá âm dương bơi về tay
  async thanhhuyen(scene, { me, targets }) {
    await gather(scene, me, 0xdcecff, 160); play('thanhhuyen.active');
    const y = targets[0].center.y, w = picture(scene, 'whisk', -30, y + 170, 270, 1720).setOrigin(0.5, 0.95).setAngle(-80);
    for (let i = 0; i < 3; i++) { const m = picture(scene, 'mist', -460, y + (i - 1) * 70, 720, 1500 + i).setAlpha(0.85).setFlipX(i % 2 > 0); tween(scene, { targets: m, x: 1180, duration: 640, delay: i * 50, ease: 'Sine.inOut' }).then(() => m.destroy()); }
    for (let i = 0; i < 9; i++) scene.time.delayedCall(60 + i * 18, () => slash(scene, { x: 360, y: y + (i - 4) * 13 }, (i - 4) * 1.6, i % 3 ? 0xffffff : 0x9ab8e8, { size: 820, bow: 100 - i * 6, width: 9, dur: 460 }));
    scene.time.delayedCall(170, () => { shake(scene, 220, 0.006); targets.forEach((v) => scene.tweens.add({ targets: v.card, angle: 360, duration: 380, ease: 'Cubic.out', onComplete: () => v.card.setAngle(0) })); });
    await tween(scene, { targets: w, x: 760, angle: 70, duration: 380, ease: 'Sine.inOut' }); fade(scene, w, 120);
    const disc = pop(scene, 'taiji', me.home.x, me.home.y + me.dir * 12, 250, me.home.y - 1); scene.tweens.add({ targets: disc, angle: 320, duration: 760 });
    await swarm(scene, 'fish', 14 * targets.length, 560, (k, i, o) => {
      const t = targets[i % targets.length].center, u = part(k, o.r1 * 0.3, 0.7 + o.r1 * 0.3), e = u * u, a = i * 1.1 + u * 7, r = (1 - e) * (30 + o.r2 * 80);
      o.setPosition(mix(t.x, me.center.x, e) + Math.cos(a) * r, mix(t.y, me.center.y, e) + Math.sin(a) * r).setAngle(a * 57.3).setAlpha(u >= 1 ? 0 : clamp(u * 8));
    }, { w: [24, 44], tint: [0xffffff, 0x10182a, 0xffd86a] });
    glow(scene, me.center, 0xffd86a, 420, 420); ring(scene, me.center, 0xffffff, 200, 380, 12); fade(scene, disc, 320);
  },

  // Không có gì bay ra cả: chỉ là vài đường chỉ mảnh hiện trên thẻ, lặng một nhịp, rồi mọi thứ mới bị cắt
  async tuhu(scene, { me, targets }) {
    await gather(scene, me, 0x8a4aff, 200); play('tuhu.active');
    ring(scene, muzzle(me), 0xe6dcff, 90, 260, 4);
    const tones = [0x8a4aff, 0xe6dcff], lines = [[-0.6, 0], [0.5, 22], [1.45, -14]];
    const ends = ({ x, y }, [a, off], r) => [{ x: x - Math.cos(a) * r + off, y: y - Math.sin(a) * r }, { x: x + Math.cos(a) * r + off, y: y + Math.sin(a) * r }];
    for (const t of targets) lines.forEach((n, i) => scene.time.delayedCall(i * 60, () => streak(scene, ...ends(t.center, n, 190), 2, 620, tones)));
    await wait(scene, 400);
    for (const t of targets) lines.forEach((n, i) => { streak(scene, ...ends(t.center, n, 330), 9, 300, tones); slash(scene, t.center, n[0] * 57.3, i === 1 ? 0x4a6aff : 0x8a4aff, { size: 460, bow: 6, width: 30, dur: 320 }); });
    shake(scene, 180, 0.009);
  },

  // Trăng khuyết mọc sau lưng, người tách làm ba bóng bay tới vây địch. Ba nhát chém nằm ở ACTIVE_HITS
  async langtieu(scene, { me, targets: [t] }) {
    const { x, y } = me.center, moon = pop(scene, 'crescent', x, y - 20, 380, me.home.y - 1, { angle: -30, duration: 320 });
    play('langtieu.active'); scene.tweens.add({ targets: me.root, alpha: 0.12, duration: 260 }); await wait(scene, 220);
    await Promise.all([-2.4, -0.7, 1.57].map(async (a, i) => {
      const g = picture(scene, 'ghost', x, y, 170, 1690).setTint(0xa8d0ff).setAlpha(0.85), to = { x: t.center.x + Math.cos(a) * 170, y: t.center.y + Math.sin(a) * 160 };
      const tail = scene.add.particles(0, 0, 'fx-crescent2', { follow: g, lifespan: 360, frequency: 22, scale: { start: 0.45, end: 0 }, rotate: spinning, tint: 0x9ad0ff, blendMode: 'ADD' }).setDepth(1680);
      await fly(scene, g, { x, y }, { x: MID.x + (i - 1) * 330, y: MID.y }, to, 330);
      tail.stop(); scene.time.delayedCall(380, () => tail.destroy()); fade(scene, g, 420);
    }));
    fade(scene, moon, 420); scene.time.delayedCall(500, () => scene.tweens.add({ targets: me.root, alpha: 1, duration: 200 }));
  },

  // Vẽ một vòng mực giữa trời, từ đó mực chảy thành sông tới từng địch rồi mọc gai
  async macanh(scene, { me, targets }) {
    await gather(scene, me, 0x8a2432, 140); play('macanh.active');
    const e = pop(scene, 'enso', MID.x, MID.y, 360, 1660, { angle: 200, duration: 300 }), n = targets.length;
    await wait(scene, 230);
    await swarm(scene, 'splat', 30 * n, 520, (k, i, o) => {
      const t = targets[i % n].center, lane = Math.floor(i / n) / 30, u = part(k, lane * 0.45, 0.5 + lane * 0.45), wave = Math.sin(u * 9 + (i % n) * 2) * 60 * (1 - u);
      o.setPosition(mix(MID.x, t.x, u) + wave, mix(MID.y, t.y, u) + wave * 0.3).setAlpha(u > 0 && u < 1 ? 1 : 0).setScale(o.size * (1.2 - lane * 0.6)).setAngle(i * 40);
    }, { w: [40, 66], tint: [0x0c090c, 0x0c090c, 0xa01830] });
    play('macanh.basic'); shake(scene, 220, 0.01); fade(scene, e, 260);
    for (const v of targets) {
      splat(scene, v.center, 300);
      for (let i = 0; i < 9; i++) {
        const o = picture(scene, 'slash', v.center.x, v.center.y, rand(150, 230), 1715).setOrigin(0.05, 0.5).setAngle(i * 40 + rand(-8, 8)), full = o.scaleX;
        if (i % 3 === 0) o.setTintFill(0xd01838);
        o.scaleX = 0; scene.tweens.add({ targets: o, scaleX: full, duration: 90, ease: 'Cubic.out', onComplete: () => fade(scene, o, 340) });
      }
    }
    await wait(scene, 100);
  },

  // Quỷ ảnh hiện sau lưng, năm độc châm xòe quanh người chờ lệnh. Từng châm phóng ở ACTIVE_HITS
  async voanh(scene, { me }) {
    await gather(scene, me, 0x9aff2a, 130); play('voanh.active');
    const { x, y } = me.center, king = pop(scene, 'ghostking', x, y - 40, 330, me.home.y - 1, { alpha: 0.85 });
    needles = Array.from({ length: 5 }, (_, i) => {
      const o = picture(scene, 'soulneedle', x, y, 34, 1700).setAngle(me.dir < 0 ? 0 : 180).setAlpha(0), k = i - 2;
      scene.tweens.add({ targets: o, x: x + k * 74, y: y + me.dir * (150 - Math.abs(k) * 34), angle: o.angle - me.dir * k * 16, alpha: 1, delay: i * 45, duration: 210, ease: 'Back.out' });
      return o;
    });
    scene.events.once('skill-end', () => { fade(scene, [king, ...needles.filter((o) => o.active)], 220); needles = []; });
    swarm(scene, 'skull', 16, 900, (k, i, o) => { const a = (i / 16) * TAU + k * 5, r = 60 + 110 * Math.sin(k * 3.14); o.setPosition(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7).setAlpha(Math.sin(k * 3.14) * 0.8); }, { w: [20, 34], tint: [0x9aff2a, 0xa05aff], depth: 1395 });
    await wait(scene, 430);
  },

  // Sen nở hai tầng dưới chân, tám cánh lớn khép thành nụ ôm lấy đồng đội, rồi bung ra ánh sáng
  async honglien(scene, { me, targets }) {
    await gather(scene, me, 0xff8aa8, 150); play('honglien.active');
    await Promise.all(targets.map(async ({ center: c, root, home }) => {
      const base = [270, 200].map((w, i) => pop(scene, 'lotus', root.x, root.y + 86 + i * 14, w, i ? 1500 : home.y - 1, { delay: 160 + i * 90 })), back = pop(scene, 'blossom', c.x, c.y, 360, home.y - 2, { alpha: 0.85, angle: 70, duration: 520, delay: 120 });
      await swarm(scene, 'petal', 46, 480, (k, i, o) => { const u = part(k, (i / 46) * 0.4, 0.6 + (i / 46) * 0.4), a = i * 0.6 + u * 8, r = 20 + 120 * Math.sin(u * 2.6); o.setPosition(mix(me.center.x, c.x, u) + Math.cos(a) * r, mix(me.center.y, c.y, u) + Math.sin(a) * r * 0.7).setAngle(a * 57.3).setAlpha(clamp(u * 6)); }, { w: [20, 36] });
      const bud = Array.from({ length: 8 }, (_, i) => { const side = (i - 3.5) / 3.5; return Object.assign(picture(scene, 'petal', c.x + side * 40, c.y + 104, 92, 1520 + (i % 2)).setOrigin(0.5, 1).setAngle(side * 88).setAlpha(0.92), { side }); });
      bud.forEach((o) => scene.tweens.add({ targets: o, angle: o.side * 20, scaleY: o.scaleY * 1.35, duration: 260, ease: 'Sine.inOut' })); await wait(scene, 330);
      play('honglien.basic'); flash(scene, 0xffc0d8, 0.25, 300); glow(scene, c, 0xffd86a, 460, 480, 1515); ring(scene, c, 0xff9ab4, 260, 460, 18);
      spray(scene, 'fx-petal', c, 60, { speed: { min: 120, max: 460 }, scale: { start: 0.6, end: 0 }, rotate: spinning, quantity: 5 });
      bud.forEach((o) => tween(scene, { targets: o, angle: o.side * 120, alpha: 0, duration: 360, ease: 'Cubic.out' }).then(() => o.destroy())); fade(scene, [...base, back], 620);
    }));
  },

  // Trăng tròn treo sau hàng địch, đôi kiếm bay ngược nhau viền quanh trăng rồi bắt chéo xẻ ngang
  async nguyettam(scene, { me, targets }) {
    await gather(scene, me, 0x9ae4ff, 150);
    const a = muzzle(me), c = { x: middle(targets).x, y: targets[0].center.y }, moon = pop(scene, 'phase3', c.x, c.y - 20, 420, 60, { alpha: 0.75, duration: 420 });
    for (const turn of [1, -1]) {
      play('nguyettam.active');
      await Promise.all([1, -1].map(async (side) => {
        const s = picture(scene, 'icesword', a.x, a.y, 58, 1700), k = side * turn, cut = new Set(), spin = () => { s.angle += 34 * k; };
        const tail = scene.add.particles(0, 0, 'fx-flake', { follow: s, lifespan: 560, frequency: 8, speed: { min: 10, max: 90 }, scale: { start: 0.42, end: 0 }, rotate: spinning, tint: [0xffffff, 0x8adcff] }).setDepth(1680);
        await fly(scene, s, a, { x: c.x + k * 520, y: a.y }, { x: c.x + k * 250, y: c.y }, 190, spin);
        await fly(scene, s, { x: s.x, y: s.y }, { x: c.x + k * 60, y: c.y + me.dir * 330 }, { x: c.x - k * 250, y: c.y }, 230, spin);
        await fly(scene, s, { x: s.x, y: s.y }, { x: c.x, y: c.y }, a, 210, () => { spin(); for (const v of targets) if (!cut.has(v) && Math.abs(s.x - v.center.x) < 120) { cut.add(v); slash(scene, v.center, k * 40, 0x4ac0f8, { size: 330, width: 28, bow: 70 }); burst(scene, v.center, 0xd8f8ff, 8); } });
        s.destroy(); tail.stop(); scene.time.delayedCall(580, () => tail.destroy());
      }));
      ring(scene, c, 0xd8f8ff, 280, 360, 10);
    }
    for (const k of [1, -1]) streak(scene, { x: -20, y: c.y - k * 130 }, { x: 740, y: c.y + k * 130 }, 14, 380, [0x4ac0f8, 0xe8fbff]);
    shake(scene, 180, 0.009); spray(scene, 'fx-flake', c, 60, { speed: { min: 160, max: 640 }, scale: { start: 0.6, end: 0 }, rotate: spinning, tint: 0xe8fbff, quantity: 6 }); fade(scene, moon, 420);
  },

  // Tiếng sáo gọi đàn bướm xoắn thành hai dải lụa, đậu lên lưng đồng đội thành đôi cánh ngọc
  async tinhtam(scene, { me, targets }) {
    play('tinhtam.active'); await gather(scene, me, 0x8affc0, 150);
    const f = picture(scene, 'flute', me.center.x, me.center.y - 20, 230, 1660).setAngle(-12);
    for (let i = 0; i < 4; i++) scene.time.delayedCall(i * 110, () => ring(scene, me.center, i % 2 ? 0xd8ffe8 : 0x3ae0a0, 180 + i * 70, 560, 9));
    await Promise.all(targets.map(async ({ center: c, home }) => {
      await swarm(scene, 'jadefly', 36, 640, (k, i, o) => {
        const u = part(k, (i / 36) * 0.4, 0.6 + (i / 36) * 0.4), a = u * 8 + (i % 2) * Math.PI, r = 90 * Math.sin(u * 3.14) + 10;
        o.setPosition(mix(me.center.x, c.x, u) + Math.cos(a) * r, mix(me.center.y, c.y, u) + Math.sin(a) * r * 0.5 - Math.sin(u * 3.14) * 130).setAlpha(u >= 1 ? 0 : clamp(u * 8)).setScale(o.size * (0.25 + 0.75 * Math.abs(Math.sin(i + k * 34))), o.size);
      }, { w: [28, 54] });
      const wings = pop(scene, 'jadefly', c.x, c.y - 20, 420, home.y - 1, { duration: 260 }); await wait(scene, 250); play('tinhtam.hit');
      glow(scene, c, 0x8affc0, 460, 620); ring(scene, c, 0xd8ffe8, 240, 460, 14);
      scene.tweens.add({ targets: wings, scaleX: wings.full * 0.45, duration: 130, yoyo: true, repeat: 2, ease: 'Sine.inOut', onComplete: () => fade(scene, wings, 300) });
      spray(scene, 'fx-jadefly', { x: c.x, y: c.y + 60 }, 360, { x: { min: -70, max: 70 }, speedY: { min: -260, max: -90 }, lifespan: 800, scale: { start: 0.28, end: 0 }, frequency: 26, quantity: 1 });
    }));
    fade(scene, f, 200);
  },

  // Bốn ngọn lao từ bốn phía ghim chặt địch, ngọn thứ năm buộc dây, nước cuộn quanh rồi giật mạnh về
  async kinhngu(scene, { me, targets: [t] }) {
    await gather(scene, me, 0x6ac8e8, 150);
    const c = t.center, a = muzzle(me), pool = scene.add.graphics({ x: c.x, y: c.y + 30 }).setDepth(40).setScale(0.1), pins = [];
    for (const [r, tint, al] of [[150, 0x0a3a6a, 0.8], [110, 0x0f5a94, 0.8], [64, 0x041426, 0.9]]) pool.fillStyle(tint, al).fillEllipse(0, 0, r * 2, r * 1.2);
    scene.tweens.add({ targets: pool, scale: 1, duration: 300, ease: 'Back.out' });
    swarm(scene, 'drop', 46, 900, (k, i, o) => { const s = i * 0.8 + k * 10, r = 170 * (1 - k * 0.5) * (0.5 + o.r1 * 0.6); steer(o, c.x + Math.cos(s) * r, c.y + 30 + Math.sin(s) * r * 0.6); o.setAlpha(Math.sin(k * 3.14)); }, { w: [14, 30], tint: [0x5ad0ff, 0xd8faff, 0x2a8aff], depth: 1490 });
    for (const [dx, dy] of [[-260, -200], [270, -170], [-250, 210], [260, 220]]) {
      const h = picture(scene, 'harpoon', c.x + dx * 2, c.y + dy * 2, 38, 1700).setAngle(aim(-dx, -dy)); pins.push(h);
      tween(scene, { targets: h, x: c.x + dx * 0.42, y: c.y + dy * 0.42, duration: 120, ease: 'Cubic.in' }).then(() => { play('kinhngu.hit'); burst(scene, c, 0x9ae0ff, 8); });
      await wait(scene, 65);
    }
    await wait(scene, 90); play('kinhngu.active');
    const h = picture(scene, 'harpoon', a.x, a.y, 78, 1705).setAngle(aim(c.x - a.x, c.y - a.y)), tail = scene.add.particles(0, 0, 'fx-drop', { follow: h, lifespan: 460, frequency: 6, speed: { min: 40, max: 220 }, scale: { start: 0.6, end: 0 }, tint: [0x5ad0ff, 0xd8faff], blendMode: 'ADD' }).setDepth(1695);
    await tween(scene, { targets: h, x: c.x, y: c.y, duration: 150, ease: 'Cubic.in' }); tail.stop(); scene.time.delayedCall(480, () => tail.destroy());
    rope(scene, a, c, 380); shake(scene, 220, 0.013); for (const r of [150, 250]) ring(scene, c, 0xa8e8ff, r, 460, 18);
    spray(scene, 'fx-drop', { x: c.x, y: c.y + 50 }, 160, { x: { min: -40, max: 40 }, speedY: { min: -860, max: -380 }, speedX: { min: -170, max: 170 }, gravityY: 1300, scale: { start: 0.8, end: 0.1 }, tint: [0x2a9aff, 0x8ae4ff], frequency: 9 });
    fade(scene, [h, ...pins], 460); fade(scene, pool, 520); await wait(scene, 120);
  },

  // Kim thân hiện sau lưng, ba hồi trống dội cả sân; hồi cuối mắt giận dữ bừng trên đầu từng địch, tiền đồng kết thành giáp
  async dongnhan(scene, { me, targets }) {
    const g = scene.add.image(me.home.x, me.home.y + 190, 'fx-monk').setOrigin(0.5, 1).setDepth(me.home.y - 1).setTint(0xffc850).setDisplaySize(390, 520).setAlpha(0), s = g.scaleX;
    scene.tweens.add({ targets: g, alpha: 0.85, duration: 220 }); await wait(scene, 160);
    for (let i = 0; i < 3; i++) {
      play('dongnhan.active'); shake(scene, 150, 0.006 + i * 0.004); lens(scene).shock(me.center, 0.35 + i * 0.25, 480, 360 + i * 260).kick(0.02 + i * 0.015, me.center);
      scene.tweens.add({ targets: g, scaleX: s * 1.12, scaleY: s * 1.12, duration: 60, yoyo: true }); scene.tweens.add({ targets: me.root, scale: 1.14, duration: 60, yoyo: true });
      for (const ms of [0, 70]) scene.time.delayedCall(ms, () => ring(scene, me.center, i === 2 ? 0xff7a40 : 0xffcf60, 360 + i * 200, 460, 18));
      for (const v of targets) hop(scene, v, 8 + i * 9, 80);
      await wait(scene, i === 2 ? 60 : 190);
    }
    for (const v of targets) {
      const e = picture(scene, 'eyes', v.center.x, v.center.y - 60, 130, 1720), k = e.scale;
      e.setScale(k * 2.2).setAlpha(0); scene.tweens.add({ targets: e, scale: k, alpha: 1, duration: 130, ease: 'Cubic.in', onComplete: () => scene.time.delayedCall(260, () => fade(scene, e, 260)) });
    }
    await swarm(scene, 'coin', 24, 520, (k, i, o) => { const a = (i / 24) * TAU + k * 5, r = mix(320, 108, out(k)); o.setPosition(me.center.x + Math.cos(a) * r, me.center.y + Math.sin(a) * r * 0.95).setAlpha(clamp(k * 5)).setScale(o.size * Math.abs(Math.cos(a * 2 + k * 8)), o.size); }, { w: [40, 40], tint: [0xffd860, 0xfff0b0] });
    ring(scene, me.center, 0xfff0b0, 170, 360, 14); glow(scene, me.center, 0xffcf60, 380, 420); fade(scene, g, 320);
  },

  // Đe rèn hiện giữa đội, ba nhát búa tóe lửa; kiếm nung đỏ bay tới bắt chéo che trước từng đồng đội
  async bachhoa(scene, { me, targets }) {
    const at = { x: MID.x, y: MID.y }, v = pop(scene, 'anvil', at.x, at.y + 66, 270, 1690);
    await wait(scene, 480); // chờ dải tên chiêu lướt qua
    const heat = picture(scene, 'sword', at.x, at.y + 2, 44, 1692).setAngle(90).setTintFill(0xffb04a);
    for (let i = 0; i < 3; i++) {
      const side = i % 2 ? -1 : 1, h = picture(scene, 'hammer', at.x + side * 120, at.y + 60, 150 + i * 24, 1750).setOrigin(0.5, 0.95).setAngle(side * 60);
      await tween(scene, { targets: h, angle: side * -42, duration: 110, ease: 'Cubic.in' });
      play('bachhoa.basic'); shake(scene, 130, 0.007 + i * 0.004); lens(scene).shock(at, 0.3 + i * 0.15, 320, 260);
      spray(scene, 'spark', at, 60, { angle: { min: -165, max: -15 }, speed: { min: 260, max: 900 }, gravityY: 1300, scale: { start: 1.7, end: 0 }, tint: [0xffe070, 0xff8a1a, 0xff4a1a], blendMode: 'ADD', quantity: 9 }, 1745);
      fade(scene, h, 110); await wait(scene, 70);
    }
    play('bachhoa.active'); flash(scene, 0xff8a2a, 0.28, 260); fade(scene, [v, heat], 260);
    await Promise.all(targets.map(async ({ center: c }) => {
      const pair = [-1, 1].map((k) => picture(scene, 'sword', at.x, at.y, 62, 1700).setTintFill(0xffa040).setAngle(k * 200));
      await Promise.all(pair.map((o, i) => tween(scene, { targets: o, x: c.x, y: c.y - 6, angle: i ? 38 : -38, duration: 240, ease: 'Back.out' })));
      pair.forEach((o) => o.clearTint()); glow(scene, c, 0xff9a4a, 340, 420); ring(scene, c, 0xffc060, 190, 360, 14);
      // Tôi nước, hơi bốc lên
      spray(scene, 'fx-mist', { x: c.x, y: c.y + 40 }, 220, { x: { min: -40, max: 40 }, speedY: { min: -190, max: -80 }, lifespan: 620, scale: { start: 0.08, end: 0.26 }, alpha: { start: 0.6, end: 0 }, frequency: 34, quantity: 1 });
      scene.time.delayedCall(380, () => fade(scene, pair, 300));
    }));
  },

  // Một hỏa luân lớn kèm hai luân con cùng lăn, đi tới đâu đất cháy thành tường lửa tới đó
  async daminh(scene, { me, targets }) {
    await gather(scene, me, 0xff3a12, 150);
    const x = targets[0].center.x, a = muzzle(me), left = [...targets], end = me.dir < 0 ? -240 : 1420;
    const w = pop(scene, 'firewheel', a.x, a.y, 330, 1700, { angle: 220, duration: 260 }), kids = [0, 1].map(() => picture(scene, 'firewheel', a.x, a.y, 130, 1702).setAlpha(0));
    play('daminh.active'); scene.tweens.add({ targets: kids, alpha: 1, duration: 200 }); ring(scene, a, 0xffb040, 240, 360, 14);
    let t = 0;
    const orbit = (more) => { t += more; kids.forEach((o, i) => { const s = t + i * Math.PI; o.setPosition(w.x + Math.cos(s) * 190, w.y + Math.sin(s) * 90).setAngle(t * 160); }); };
    for (let i = 0; i < 9; i++) { orbit(0.3); await wait(scene, 30); }
    const from = { x: w.x, y: w.y };
    let lit = from.y;
    await fly(scene, w, from, { x, y: from.y + me.dir * 40 }, { x, y: end }, 620, () => {
      w.angle += 24; orbit(0.3);
      while ((w.y - lit) * me.dir > 0 && lit > 120 && lit < 1010) {
        for (const dx of [-62, 0, 62]) {
          const o = picture(scene, 'flame', w.x + dx + rand(-18, 18), lit + rand(20, 60), rand(48, 84), 1490 + lit / 100).setOrigin(0.5, 1).setTint([0xff3a12, 0xff8a1a, 0xffc040][Math.floor(rand(0, 3))]).setAlpha(0.88).setFlipX(Math.random() < 0.5), tall = o.scaleY;
          o.scaleY = 0; scene.tweens.add({ targets: o, scaleY: tall * rand(1, 1.7), duration: 130, ease: 'Back.out' });
          scene.time.delayedCall(rand(380, 620), () => fade(scene, o, 280));
        }
        lit += me.dir * 40;
      }
      for (const v of [...left]) if ((w.y - v.center.y) * me.dir > -60) { left.splice(left.indexOf(v), 1); play('daminh.hit'); shake(scene, 150, 0.013); lens(scene).shock(v.center, 0.5, 340, 280); burst(scene, v.center, [0xff3a12, 0xffb040], 26, 1.6); hop(scene, v, 44); }
    });
    [w, ...kids].forEach((o) => o.destroy());
  },

  // Quạt phượng bung hết cỡ sau lưng, phất một cái thành lốc lửa cuốn ngang cả hàng sau
  async hoalinh(scene, { me, targets }) {
    const y = targets[0].center.y, f = picture(scene, 'fan', me.home.x, me.home.y + 60, 620, me.home.y - 1).setOrigin(0.5, 0.9), s = f.scaleX, hit = new Set();
    f.scaleX = s * 0.1; play('hoalinh.basic');
    await tween(scene, { targets: f, scaleX: s, duration: 240, ease: 'Back.out' }); glow(scene, me.center, 0xff8a2a, 520, 500);
    await tween(scene, { targets: f, angle: -26, duration: 130, ease: 'Sine.out' }); scene.tweens.add({ targets: f, angle: 30, duration: 190, ease: 'Cubic.in' }); play('hoalinh.active');
    const sweep = (x) => { for (const v of targets) if (!hit.has(v) && x > v.center.x) {
      hit.add(v); play('hoalinh.hit'); hop(scene, v, 50); burst(scene, v.center, [0xff6a1a, 0xffd860], 18, 1.5); shake(scene, 110, 0.008);
      for (const [tint, size, w] of [[0xff4a1a, 420, 50], [0xffd860, 340, 18]]) slash(scene, v.center, rand(-30, 30), tint, { size, bow: 90, width: w, dur: 360 });
    } };
    await swarm(scene, 'phfeather', 84, 760, (k, i, o) => {
      const x = mix(-160, 880, part(k, 0.05, 0.95)), a = i * 1.7 + k * 22, r = 30 + o.r1 * 120, u = part(k, 0, 0.16);
      o.setPosition(mix(me.center.x, x + Math.cos(a) * r, u), mix(me.center.y, y + (0.5 - o.r1) * 300 + Math.sin(a) * r * 0.3, u)).setAngle(a * 57.3).setAlpha(1 - part(k, 0.9, 1));
      if (!i) sweep(x);
    }, { w: [22, 46] });
    fade(scene, f, 260);
  },

  // Nhảy khỏi màn hình, bóng đen lớn dần, ba thanh đao rơi chặn đường rồi người và đại đao cùng bổ xuống
  async xichhuyet(scene, { me, targets: [t] }) {
    await gather(scene, me, 0xe00c18, 130); play('whoosh');
    const c = t.center, shade = scene.add.ellipse(c.x, c.y + 60, 60, 26, 0x1a0004, 0.75).setDepth(40), wall = [];
    me.root.setDepth(1690); scene.tweens.add({ targets: me.root, x: t.root.x, y: -260, scale: 1.4, duration: 260, ease: 'Cubic.in' });
    scene.tweens.add({ targets: shade, scaleX: 5, scaleY: 5, duration: 620, ease: 'Quad.in' }); await wait(scene, 200);
    for (const [dx, dy, a] of [[-118, 40, 12], [118, 30, -12], [0, -120, 0]]) {
      const o = picture(scene, 'bigblade', c.x + dx, c.y + dy - 900, 84, 1650).setFlipY(true).setAngle(a); wall.push(o);
      tween(scene, { targets: o, y: c.y + dy - 40, duration: 120, ease: 'Cubic.in' }).then(() => { play('xichhuyet.hit'); shake(scene, 90, 0.008); burst(scene, { x: c.x + dx, y: c.y + dy + 70 }, [0xe00c18, 0xff7a2a], 10, 1.2); });
      await wait(scene, 85);
    }
    await wait(scene, 150); play('xichhuyet.active');
    const d = picture(scene, 'bigblade', c.x, c.y - 1000, 250, 1745).setFlipY(true);
    scene.tweens.add({ targets: me.root, y: t.root.y - me.dir * 122, scale: 1, duration: 130, ease: 'Cubic.in' });
    await tween(scene, { targets: d, y: c.y - 170, duration: 130, ease: 'Cubic.in' });
    shade.destroy(); shake(scene, 340, 0.02); flash(scene, 0xe00c18, 0.4, 240);
    for (const a of [90, 28, -28]) rip(scene, { x: c.x, y: c.y + 30 }, a, a === 90 ? 720 : 520, 480);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU + 0.3; jagged(scene, { x: c.x, y: c.y + 60 }, { x: c.x + Math.cos(a) * 240, y: c.y + 60 + Math.sin(a) * 180 }, 0xff4a1a, { hold: 300, fade: 300, jitter: 20, depth: 6 }); }
    spray(scene, 'fx-shard', c, 60, { speed: { min: 220, max: 760 }, gravityY: 900, scale: { start: 0.6, end: 0 }, rotate: spinning, tint: [0xe00c18, 0x8a0410, 0xff7a2a], quantity: 6 });
    fade(scene, [d, ...wall], 320);
  },
};

// Chiêu chủ động đánh nhiều nhát lên một người: diễn trước từng nhát
export const ACTIVE_HITS = {
  // Châm xuyên qua người, kéo theo một mảnh hồn xanh về tay; châm cuối giật cả hồn ra rồi vỡ tan
  async voanh(scene, v, i, me) {
    const o = needles[i], c = v.center, last = i === 4;
    if (!o) return;
    const a = { x: o.x, y: o.y }, dx = c.x - a.x, dy = c.y - a.y;
    play('voanh.basic'); o.setAngle(aim(dx, dy));
    await tween(scene, { targets: o, x: c.x, y: c.y, duration: 85, ease: 'Cubic.in' });
    streak(scene, a, { x: c.x + dx * 0.25, y: c.y + dy * 0.25 }, last ? 11 : 6, 260, [0x7a2ae0, 0xb8ff4a]);
    tween(scene, { targets: o, x: c.x + dx * 0.3, y: c.y + dy * 0.3, alpha: 0, duration: 150 }).then(() => o.destroy());
    for (let n = 0; n < (last ? 3 : 1); n++) {
      const p = v.sprite, s = scene.add.image(c.x, c.y, p.texture.key).setDisplaySize(p.displayWidth, p.displayHeight).setTint(0x9aff2a).setBlendMode('ADD').setAlpha(0.8).setDepth(1690), w = s.scale;
      tween(scene, { targets: s, x: mix(c.x, me.center.x, 0.55) + (n - 1) * (last ? 120 : 0), y: mix(c.y, me.center.y, 0.55), scaleX: w * 0.25, scaleY: w * 1.3, alpha: 0, duration: last ? 560 : 360, ease: 'Quad.in' }).then(() => s.destroy());
    }
    if (last) { spray(scene, 'fx-skull', c, 60, { speed: { min: 140, max: 520 }, scale: { start: 0.9, end: 0 }, tint: [0x9aff2a, 0xa05aff], quantity: 4 }); ring(scene, c, 0xb8ff4a, 260, 420, 16); shake(scene, 200, 0.012); lens(scene).shock(c, 0.8, 420, 360); }
  },
  // Mỗi nhát một bóng kiếm khách lướt qua từ hướng khác, nhát cuối cả ba cùng chém
  async langtieu(scene, v, i) {
    const c = v.center, last = i === 2, list = last ? [-0.9, 0.7, 2.6] : [[-0.9, 0.7][i % 2]];
    play('langtieu.basic');
    for (const a of list) {
      const at = (r) => ({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r }), from = at(-230);
      const g = picture(scene, 'ghost', from.x, from.y, 170, 1690).setTint(0xa8d0ff).setAlpha(0.95).setFlipX(Math.cos(a) < 0), m = picture(scene, 'crescent2', c.x, c.y, 130, 1705).setTint(0xd8ecff).setBlendMode('ADD').setAngle(a * 57.3 - 40);
      tween(scene, { targets: g, ...at(230), alpha: 0, duration: 280, ease: 'Cubic.out' }).then(() => g.destroy());
      tween(scene, { targets: m, ...at(330), scale: m.scale * 2.4, alpha: 0, duration: 380, ease: 'Cubic.out' }).then(() => m.destroy());
      streak(scene, at(-420), at(420), last ? 14 : 9, 320);
    }
    await wait(scene, 80);
    for (const a of list) slash(scene, c, a * 57.3, 0x5a9aff, { size: 480, bow: 30, width: 34, dur: 320 });
    if (last) { shake(scene, 220, 0.013); lens(scene).split(c, -32, 18, 70).shock(c, 0.7, 420, 360); }
    await wait(scene, last ? 40 : 90);
  },
};
