// Màn diễn tuyệt kỹ của từng tướng, chạy sau băng tên và trước khi hiện sát thương.
//   me: thẻ người ra chiêu; targets: các thẻ bị nhắm tới
// Muốn thêm tướng mới thì thêm một hàm cùng tên id. Không có thì dùng đòn thường.
import { FONT, SIZE, TOP, END } from '../config.js';
import { play } from '../audio/sound.js';
import { ghost, rip, streak } from './attacks.js';
import { LINKS, WOLF, constellation, wolfBow } from './stars.js';
import { animate, burst, dim, fadeOut as fade, flash, fly, glow, jagged, picture, ring, slash, splat, tween, wait } from './fx.js';

const middle = (views) => ({ x: views.reduce((s, v) => s + v.center.x, 0) / views.length, y: views.reduce((s, v) => s + v.center.y, 0) / views.length });
const rand = (a, b) => a + Math.random() * (b - a);
const shake = (scene, dur, power) => scene.cameras.main.shake(dur, power);

const MID = { x: SIZE.w / 2, y: 558 };
// Bản sao ảnh chân dung của một thẻ, để tách hồn, chẻ đôi...
function twin(scene, v, depth = 1700) {
  const { sprite: p, root } = v, o = scene.add.image(root.x + p.x, root.y + p.y, p.texture.key).setDisplaySize(p.displayWidth, p.displayHeight).setDepth(depth);
  return v.base ? o.setTint(v.base) : o;
}
// Màn đen phủ lên tất cả cho một nhịp lặng. Trả về hàm để mở ra
async function hush(scene, hold = 160, alpha = 0.86, depth = 1670) {
  const r = scene.add.rectangle(0, TOP, SIZE.w, SIZE.h, 0x05030a, alpha).setOrigin(0).setDepth(depth).setAlpha(0);
  await tween(scene, { targets: r, alpha: 1, duration: 130 });
  await wait(scene, hold);
  return () => fade(scene, r, 220);
}
// Hất thẻ lên rồi rơi xuống chỗ cũ
const toss = (scene, views, height, dur = 170) => views.forEach((v, i) => scene.tweens.add({ targets: v.root, y: v.home.y - height, angle: i % 2 ? 9 : -9, duration: dur, ease: 'Quad.out', yoyo: true, onComplete: () => v.root.setPosition(v.home.x, v.home.y).setAngle(0) }));

// Đồ vật dùng chung giữa màn mở đầu và từng nhát trong PER_HIT. Chiêu xong thì onEnd chạy, dù trận có dừng giữa chừng
export const props = { moons: [], gashes: [], galaxy: null, lotuses: null, demon: null, wolf: null };
const onEnd = (scene, fn) => scene.events.once('skill-end', fn);

export const ULTIMATES = {
  // Chòm sao sói thắp sáng trên vầng trăng, rồi cây cung lớn bắn một mũi tên vào giữa chòm sao. Mưa tên nằm ở climax.js
  async thienlang(scene, { me }) {
    play('thienlang.howl'); glow(scene, me.center, 0xffc83a, 460, 700);
    const S = 1.14, at = ([x, y]) => [MID.x + (x - 280) * S, 300 + (y - 150) * S], sky = await constellation(scene, WOLF.map(at), { links: LINKS, size: 60, step: 62, width: 5, sound: () => play('thienlang.star') });
    const wolf = picture(scene, 'starwolf', MID.x, 300, 560 * S, 1688).setAlpha(0); scene.tweens.add({ targets: wolf, alpha: 0.85, duration: 260 }); play('thienlang.howl');
    onEnd(scene, () => fade(scene, [wolf, ...sky.all].filter((o) => o.active), 200)); props.wolf = { wolf, sky };
    const b = wolfBow(scene, MID.x, 900, 470, 1696); b.size = 0.3; b.to({ alpha: 1, size: 1 }, 240, 'Back.out'); await wait(scene, 200);
    play('thienlang.draw'); shake(scene, 420, 0.004); await b.to({ pull: 1, y: 930 }, 420); await wait(scene, 90);
    b.loaded = false; play('thienlang.shot'); flash(scene, 0xffe9a0, 0.35, 180); b.to({ pull: 0, y: 900 }, 80, 'Back.out'); streak(scene, { x: MID.x, y: 900 }, { x: MID.x, y: 300 }, 18, 360, [0xffd45a, 0xffffff]);
    const o = picture(scene, 'stararrow', MID.x, 880, 92, 1702); await tween(scene, { targets: o, y: 300, duration: 130, ease: 'Cubic.in' }); o.destroy(); b.drop();
  },

  // Cắm kiếm xuống băng, chín đóa băng liên lần lượt nở thành vòng trên đầu. Từng đóa rơi ở PER_HIT
  async diettuyet(scene, { me }) {
    const { x, y } = me.center, s = picture(scene, 'frostblade', x, y - 260, 110, 1700).setFlipY(true).setAlpha(0);
    play('diettuyet.active'); glow(scene, me.center, 0x5ac8ff, 460, 700);
    await tween(scene, { targets: s, alpha: 1, y: y - 190, duration: 260, ease: 'Cubic.out' });
    await tween(scene, { targets: s, y: y - 40, duration: 110, ease: 'Cubic.in' });
    play('diettuyet.lotus'); flash(scene, 0xe8fbff, 0.6, 260); shake(scene, 260, 0.012); for (const r of [200, 380, 600]) ring(scene, me.center, 0xb8ecff, r, 620, 18);
    for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.283; jagged(scene, { x, y: y + 40 }, { x: x + Math.cos(a) * 420, y: y + 40 + Math.sin(a) * 300 }, 0x7ad4ff, { hold: 520, fade: 400, jitter: 26, width: 7, depth: 6 }); }
    const g = (props.lotuses = { list: [], spin: 0 }), hub = { x: MID.x, y: MID.y };
    g.list = Array.from({ length: 9 }, (_, i) => { const o = picture(scene, 'icelotus', x, y, i === 8 ? 210 : 136, 1660 + i).setAlpha(0); return { o, full: o.scale, k: 0, a: (i / 9) * 6.283 - 1.571 }; });
    const place = () => g.list.forEach((q) => { if (q.gone || !q.o.active) return; const w = q.a + g.spin, e = q.k; q.o.setPosition(x + (hub.x + Math.cos(w) * 268 - x) * e, y + (hub.y + Math.sin(w) * 190 - y) * e).setScale(q.full * (0.2 + 0.8 * e)).setAlpha(Math.min(1, e * 2)); });
    g.timer = scene.tweens.addCounter({ from: 0, to: 60, duration: 60000, onUpdate: (t) => { g.spin = t.getValue() * 1.1; place(); } });
    onEnd(scene, () => { g.timer.remove(); const rest = g.list.filter((q) => !q.gone && q.o.active).map((q) => q.o); if (rest.length) fade(scene, rest, 220); props.lotuses = null; });
    g.list.forEach((q, i) => scene.time.delayedCall(i * 60, () => { scene.tweens.add({ targets: q, k: 1, duration: 360, ease: 'Back.out' }); if (i % 3 === 0) play('diettuyet.hit'); }));
    await wait(scene, 900); fade(scene, s, 300);
  },

  // Thân xác cháy rụi, từ biển lửa Ma Thần trồi lên, mở mắt rồi gầm. Cú phun lửa nằm ở climax.js
  async phanthien(scene, { me }) {
    play('phanthien.active'); glow(scene, me.center, 0xe81a1a, 480, 700); shake(scene, 1300, 0.005);
    const { x, y } = me.center;
    for (let i = 0; i < 9; i++) { // chín ngọn lửa rời vương miện
      const a = (i / 9) * 6.283, o = picture(scene, 'hellflame', x, y, 60, 1690); scene.tweens.add({ targets: o, x: MID.x + Math.cos(a) * 250, y: MID.y + 40 + Math.sin(a) * 180, scale: o.scale * 1.5, delay: i * 30, duration: 420, ease: 'Cubic.out', onComplete: () => scene.tweens.add({ targets: o, x: MID.x, y: MID.y + 240, scale: 0, duration: 320, ease: 'Cubic.in', onComplete: () => o.destroy() }) });
    }
    scene.tweens.add({ targets: me.root, alpha: 0, y: me.home.y - me.dir * 60, duration: 420 }); await wait(scene, 700);
    const stand = me.dir < 0 ? 720 : 520, d = (props.demon = picture(scene, 'demongod', MID.x, 1500, 760, 6)), full = d.scale;
    const eyes = [-1, 1].map((k) => scene.add.image(MID.x + k * 70, stand - 98, 'glow').setTint(0xffc040).setBlendMode('ADD').setDepth(6.5).setDisplaySize(170, 60).setAlpha(0)); d.eyes = eyes;
    onEnd(scene, () => { const rest = [d, ...eyes].filter((o) => o.active); if (rest.length) fade(scene, rest, 300); props.demon = null; });
    d.setTint(0x3a1020); await tween(scene, { targets: d, y: stand, duration: 620, ease: 'Cubic.out' });
    await wait(scene, 160); // chỉ có bóng đen giữa biển lửa
    play('phanthien.roar'); d.clearTint(); scene.tweens.add({ targets: eyes, alpha: 1, duration: 110 }); flash(scene, 0xe81a1a, 0.5, 280); shake(scene, 620, 0.014);
    for (let i = 0; i < 3; i++) scene.time.delayedCall(i * 120, () => ring(scene, { x: MID.x, y: stand }, i % 2 ? 0xa040ff : 0xff3a2a, 640, 620, 24));
    scene.tweens.add({ targets: d, scale: full * 1.07, duration: 160, yoyo: true, repeat: 1, ease: 'Sine.inOut' }); await wait(scene, 460);
  },

  // Nhảy vút khỏi màn hình, bóng đen lan rộng dưới đất, rồi quả chuông úp sập cả đội địch và vỡ tung
  async thietson(scene, { me, targets }) {
    const c = middle(targets), bell = picture(scene, 'bell', c.x, -460, 600, 1700);
    play('whoosh'); await tween(scene, { targets: me.root, y: me.home.y + me.dir * -26, scaleY: 0.86, duration: 130, ease: 'Quad.out' });
    scene.tweens.add({ targets: me.root, y: -260, scaleY: 1.1, duration: 260, ease: 'Cubic.in' });
    const shadow = scene.add.ellipse(c.x, c.y + 40, 80, 40, 0x000000, 0.62).setDepth(1440);
    await tween(scene, { targets: shadow, scaleX: 8, scaleY: 8, duration: 560, ease: 'Quad.in' });
    await wait(scene, 90);
    await tween(scene, { targets: bell, y: c.y - 40, duration: 130, ease: 'Cubic.in' });
    shadow.destroy(); play('thietson.ult'); shake(scene, 520, 0.022); flash(scene, 0xffb060, 0.7, 260);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2 + rand(0, 0.3), r = rand(300, 520); jagged(scene, { x: c.x, y: c.y + 120 }, { x: c.x + Math.cos(a) * r, y: c.y + 120 + Math.sin(a) * r }, 0xff6a28, { hold: 600, fade: 400, jitter: 30, width: 9, depth: 6 }); }
    toss(scene, targets, 46);
    for (let i = 0; i < 3; i++) { ring(scene, c, i % 2 ? 0xff6a28 : 0xffe0a0, 560, 520, 24); await tween(scene, { targets: bell, angle: i % 2 ? -5 : 5, duration: 105, ease: 'Sine.inOut' }); }
    // Chuông nứt rồi vỡ thành đá nóng
    for (let i = 0; i < 4; i++) jagged(scene, { x: c.x + rand(-60, 60), y: c.y - 330 }, { x: c.x + rand(-260, 260), y: c.y + 220 }, 0xffd05a, { width: 10, jitter: 60, hold: 90, depth: 1710 });
    await wait(scene, 110);
    flash(scene, 0xff8a3a, 0.6, 260); burst(scene, c, [0xffd05a, 0xff5a12], 70, 2.2); bell.destroy();
    for (let i = 0; i < 18; i++) {
      const a = rand(0, 6.28), r = rand(260, 620), o = picture(scene, 'rock', c.x + Math.cos(a) * 120, c.y + Math.sin(a) * 150, rand(40, 110), 1700);
      tween(scene, { targets: o, x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r + 160, angle: rand(-300, 300), alpha: 0, duration: rand(420, 640), ease: 'Quad.out' }).then(() => o.destroy());
    }
    me.root.setPosition(c.x, c.y + me.dir * -150).setScale(1);
  },

  // Ô bay lên giữa sân, bung nghìn mũi kim bay vòng rồi cắm vào từng địch
  async thienco(scene, { me, targets }) {
    const light = dim(scene, 0x021a1c, 0.5), u = picture(scene, 'umbrella', me.center.x, me.center.y, 280, 1690), full = u.scale, at = { x: SIZE.w / 2, y: 558 };
    u.setScale(full * 0.3); play('thienco.active');
    await tween(scene, { targets: u, x: at.x, y: at.y, scale: full, angle: 540, duration: 460, ease: 'Cubic.out' });
    scene.tweens.add({ targets: u, angle: '+=1500', duration: 1500 });
    play('thienco.ult'); shake(scene, 700, 0.005); ring(scene, at, 0xfff0a8, 460, 620, 18);
    await Promise.all(Array.from({ length: 54 }, async (_, i) => {
      await wait(scene, i * 13);
      const t = targets[i % targets.length].center, a = i * 0.83, b = { x: t.x + rand(-46, 46), y: t.y + rand(-56, 56) }, o = picture(scene, 'needle', at.x, at.y, rand(24, 32), 1700).setTint(i % 3 ? 0xffe27a : 0xffffff), tail = scene.add.particles(0, 0, 'spark', { follow: o, lifespan: 200, frequency: 12, scale: { start: 1, end: 0 }, tint: 0xffc83a, blendMode: 'ADD' }).setDepth(1695);
      let last = at;
      await fly(scene, o, { x: at.x + Math.cos(a) * 130, y: at.y + Math.sin(a) * 130 }, { x: at.x + Math.cos(a + 0.5) * 560, y: at.y + Math.sin(a + 0.5) * 560 }, b, 380, () => { o.angle = Math.atan2(o.y - last.y, o.x - last.x) * 57.3 + 90; last = { x: o.x, y: o.y }; });
      tail.stop(); scene.time.delayedCall(220, () => tail.destroy());
      if (i % 3 === 0) { burst(scene, b, i % 2 ? 0x6affd0 : 0xfff0a8, 5); play('thienco.hit'); }
      scene.time.delayedCall(160, () => fade(scene, o, 180));
    }));
    tween(scene, { targets: u, scale: full * 1.5, alpha: 0, duration: 220 }).then(() => u.destroy());
    light();
  },

  // Kiếm kết thành vòng vây kín trời, khựng lại, rồi tất cả cùng đâm vào giữa
  async vanhac(scene, { me, targets }) {
    const c = middle(targets), n = 28, far = 350;
    play('vanhac.ult');
    const swords = Array.from({ length: n }, (_, i) => picture(scene, 'sword', me.center.x, me.center.y, 46, 1690).setAlpha(0).setAngle((i - n / 2) * 6));
    const spin = { a: 0, r: 60 }, from = { ...me.center };
    const place = (k) => swords.forEach((o, i) => { const a = (i / n) * Math.PI * 2 + spin.a, x = c.x + Math.cos(a) * spin.r, y = c.y + Math.sin(a) * spin.r * 1.05; o.setPosition(from.x + (x - from.x) * k, from.y + (y - from.y) * k).setAlpha(Math.min(1, k * 2)).setAngle((a * 180) / Math.PI - 90); });
    scene.tweens.add({ targets: spin, r: far, duration: 520, ease: 'Cubic.out' });
    await animate(scene, 620, (k) => { spin.a = k * 2.2; place(k); }, 'Cubic.out');
    await animate(scene, 320, (k) => { spin.a = 2.2 + k * 0.9; place(1); }, 'Quad.out');
    const open = await hush(scene, 150, 0.6, 1660); // kiếm vẫn sáng trong bóng tối
    play('vanhac.active');
    await animate(scene, 120, (k) => { spin.r = far + 50 * k; place(1); }, 'Quad.out');
    await animate(scene, 130, (k) => { spin.r = (far + 50) * (1 - k) + 30; place(1); }, 'Cubic.in');
    play('vanhac.hit'); play('vanhac.basic'); flash(scene, 0xd8f8ff, 0.8, 260); shake(scene, 380, 0.017); open();
    for (let i = 0; i < 7; i++) slash(scene, { x: c.x + rand(-60, 60), y: c.y + rand(-70, 70) }, i * 26, i % 2 ? 0xd8f8ff : 0x2ab8ff, { size: 820, bow: 12, width: 18, dur: 420 });
    // Đà đâm xuyên qua phía bên kia
    const dirs = swords.map((o, i) => (i / n) * Math.PI * 2 + spin.a + Math.PI);
    swords.forEach((o, i) => scene.tweens.add({ targets: o, x: c.x + Math.cos(dirs[i]) * 560, y: c.y + Math.sin(dirs[i]) * 560, alpha: 0, duration: 380, ease: 'Cubic.out', onComplete: () => o.destroy() }));
    toss(scene, targets, 26, 120);
  },

  // Vòng Thái Cực mở dưới sân, quay chậm, khựng lại rồi quay ngược kéo mọi địch xoay theo
  async thanhhuyen(scene, { me, targets }) {
    const o = picture(scene, 'taiji', SIZE.w / 2, 558, 660, 5).setAlpha(0), full = o.scale;
    o.setScale(full * 0.2); play('thanhhuyen.active'); glow(scene, me.center, 0xffffff, 340, 500);
    scene.tweens.add({ targets: o, scale: full, alpha: 1, duration: 420, ease: 'Cubic.out' });
    await tween(scene, { targets: o, angle: 130, duration: 720, ease: 'Quad.out' });
    await wait(scene, 130); // lặng một nhịp trước khi đảo chiều
    play('thanhhuyen.ult'); shake(scene, 560, 0.007);
    const cards = targets.map((v) => v.card);
    scene.tweens.add({ targets: cards, angle: -360, duration: 620, ease: 'Cubic.in', onComplete: () => cards.forEach((x) => x.setAngle(0)) });
    for (let i = 0; i < 3; i++) scene.time.delayedCall(i * 150, () => ring(scene, { x: SIZE.w / 2, y: 558 }, i % 2 ? 0x5a7ab8 : 0xffffff, 520, 560, 20));
    await tween(scene, { targets: o, angle: -590, duration: 640, ease: 'Cubic.in' });
    flash(scene, 0xffffff, 0.45, 260);
    tween(scene, { targets: o, scale: full * 1.35, alpha: 0, duration: 420 }).then(() => o.destroy());
  },

  // Kiếm từ lòng đất bay lên, kết thành một dải ngân hà quay giữa sân. Bốn đợt đánh nằm ở PER_WAVE
  async tuhu(scene, { me }) {
    play('tuhu.rise'); shake(scene, 900, 0.005); glow(scene, me.center, 0x8a4aff, 520, 900);
    scene.tweens.add({ targets: me.root, y: me.home.y + 18 * me.dir, duration: 500, ease: 'Sine.out' });
    // Ba vành kiếm nghiêng, mỗi thanh có chỗ riêng trên vành
    const list = [[22, 140], [32, 228], [44, 320]].flatMap(([n, r], ringNo) => Array.from({ length: n }, (_, i) => {
      const o = picture(scene, 'soul', rand(0, SIZE.w), END + rand(40, 400), rand(20, 30) + ringNo * 4, 1660).setAlpha(0.95);
      return { o, r: r + rand(-16, 16), a: (i / n) * 6.283, from: { x: o.x, y: o.y }, late: rand(0, 0.35) };
    }));
    const g = (props.galaxy = { list, spin: 0, shut: 1 });
    const place = (k) => { for (const { o, r, a, from, late } of list) {
      const u = Math.min(1, Math.max(0, (k - late) / 0.65)), e = 1 - (1 - u) ** 3, w = a + g.spin * (1.5 - r / 420), x = MID.x + Math.cos(w) * r * g.shut, y = MID.y + Math.sin(w) * r * 0.36 * g.shut;
      o.setPosition(from.x + (x - from.x) * e, from.y + (y - from.y) * e).setAngle(e < 1 ? 0 : Math.atan2(Math.sin(w) * 0.36, Math.cos(w)) * 57.3 + 90);
    } };
    let up = 0;
    g.timer = scene.tweens.addCounter({ from: 0, to: 60, duration: 60000, onUpdate: (t) => { g.spin = t.getValue() * 2.4; place(up); } });
    onEnd(scene, () => { g.timer.remove(); fade(scene, list.map((q) => q.o), 220); props.galaxy = null; });
    await animate(scene, 1150, (k) => { up = k; }, 'Linear');
    up = 1; ring(scene, MID, 0xe6dcff, 420, 520, 20); flash(scene, 0x8a4aff, 0.35, 260);
    await wait(scene, 260);
  },

  // Tan biến, bóng kiếm khách vây quanh mục tiêu, rồi một kiếm từ ngoài trời chém đôi màn hình
  async langtieu(scene, { me, targets: [t] }) {
    const c = t.center, from = { ...me.center };
    play('langtieu.active'); for (const dx of [-90, -45, 45, 90]) ghost(scene, { x: from.x + dx, y: from.y }, 0.6, 170);
    await tween(scene, { targets: me.root, alpha: 0, duration: 240 });
    for (let i = 0; i < 6; i++) {
      const a = i * 2.5, g = picture(scene, 'ghost', c.x + Math.cos(a) * 170, c.y + 30 + Math.sin(a) * 130, 170, 1690).setTint(0xa8d0ff).setAlpha(0).setFlipX(Math.cos(a) > 0);
      scene.tweens.add({ targets: g, alpha: 0.85, duration: 70, yoyo: true, hold: 130, onComplete: () => g.destroy() });
      play('langtieu.hit'); await wait(scene, 78);
    }
    const night = scene.add.rectangle(0, TOP, SIZE.w, SIZE.h, 0x01030a, 0.86).setOrigin(0).setDepth(1670).setAlpha(0);
    await tween(scene, { targets: night, alpha: 1, duration: 130 });
    await wait(scene, 170); // im phăng phắc
    const sword = picture(scene, 'moonsword', c.x + 330, c.y - 640, 74, 1710).setFlipY(true).setAngle(Math.atan2(330, 640) * 57.3);
    play('langtieu.ult'); streak(scene, { x: c.x + 330, y: c.y - 640 }, { x: c.x - 420, y: c.y + 815 }, 24, 520);
    await tween(scene, { targets: sword, x: c.x - 20, y: c.y + 40, duration: 110, ease: 'Cubic.in' });
    flash(scene, 0xeaf6ff, 0.85, 320); shake(scene, 340, 0.018); fade(scene, [night, sword], 260);
    me.root.setPosition(t.root.x, t.root.y + me.dir * 118).setDepth(1400);
    scene.tweens.add({ targets: me.root, alpha: 1, duration: 160 });
    burst(scene, c, [0x5a9aff, 0xffffff], 50, 1.9);
  },

  // Ngũ độc từ năm phía bò về nhảy vào đỉnh, đỉnh sôi lên rồi vỡ, Quỷ Đế từ trong khói trồi dậy gầm
  async voanh(scene, { me }) {
    const pot = picture(scene, 'cauldron', MID.x, MID.y, 250, 1680), full = pot.scale, mouth = { x: MID.x, y: MID.y - 62 };
    pot.setScale(full * 0.2).setAlpha(0); play('voanh.active'); scene.tweens.add({ targets: pot, scale: full, alpha: 1, duration: 260, ease: 'Back.out' });
    const steam = scene.add.particles(mouth.x, mouth.y, 'fx-skull', { x: { min: -70, max: 70 }, speedY: { min: -320, max: -120 }, lifespan: 900, frequency: 45, scale: { start: 0.25, end: 0.8 }, alpha: { start: 0.8, end: 0 }, tint: [0x9aff2a, 0xa05aff] }).setDepth(1679);
    play('voanh.boil');
    await Promise.all([['viper', 150], ['scorpion', 170], ['centipede', 130], ['spider', 190], ['toad', 160]].map(async ([key, w], i) => {
      const a = (i / 5) * 6.28 - 1.57, o = picture(scene, key, -400, -400, w, 1690 + i), s = o.scale;
      await wait(scene, i * 85);
      let last = null;
      await animate(scene, 820, (k) => {
        const r = 620 * (1 - k) ** 0.8, t = a + (1 - k) * 1.9, x = mouth.x + Math.cos(t) * r, y = mouth.y + Math.sin(t) * r - Math.sin(Math.max(0, k - 0.75) * 12.5) * 70; // đoạn cuối thì nhảy vào đỉnh
        if (last) o.setAngle(Math.atan2(y - last.y, x - last.x) * 57.3 + 90 + Math.sin(k * 40) * 13);
        o.setPosition(x, y).setScale(s * (1 - 0.75 * Math.max(0, k - 0.8) * 5)); last = { x, y };
      });
      o.destroy(); play('voanh.hit'); ring(scene, mouth, i % 2 ? 0xa05aff : 0x9aff2a, 150, 320, 12); burst(scene, mouth, 0xb8ff4a, 12);
      scene.tweens.add({ targets: pot, scaleX: full * 1.16, scaleY: full * 0.88, duration: 60, yoyo: true });
    }));
    scene.tweens.add({ targets: pot, x: pot.x + 9, duration: 34, yoyo: true, repeat: 5 }); glow(scene, mouth, 0x9aff2a, 520, 420, 1678);
    await wait(scene, 280);
    play('voanh.ult'); flash(scene, 0x9aff2a, 0.5, 260); shake(scene, 620, 0.014); steam.stop(); scene.time.delayedCall(920, () => steam.destroy());
    tween(scene, { targets: pot, scale: full * 1.7, alpha: 0, duration: 200 }).then(() => pot.destroy());
    const king = picture(scene, 'ghostking', MID.x, MID.y, 700, 1695), big = king.scale;
    king.setScale(big * 0.15);
    for (let i = 0; i < 3; i++) scene.time.delayedCall(i * 110, () => ring(scene, MID, i % 2 ? 0xa05aff : 0x9aff2a, 620, 620, 22));
    await tween(scene, { targets: king, scale: big, y: MID.y + me.dir * 60, duration: 330, ease: 'Back.out' });
    tween(scene, { targets: king, scale: big * 1.5, alpha: 0, y: MID.y + me.dir * 190, duration: 420, ease: 'Quad.in' }).then(() => king.destroy());
    await wait(scene, 200);
  },

  // Viết tên nạn nhân lên trang giấy, gạch một nét đỏ, và tấm thẻ đứt làm đôi
  async macanh(scene, { me, targets: [t] }) {
    const name = scene.engine.unit(t.uid).champ.name, c = t.center, light = dim(scene, 0xcfc0a0, 0.4);
    play('macanh.active'); scene.tweens.add({ targets: me.root, alpha: 0.06, duration: 220 });
    const text = scene.add.text(MID.x, MID.y, name, FONT.title(128, '#14090c')).setOrigin(0.5).setDepth(1705), w = text.width, h = text.height;
    text.setScale(Math.min(1, 560 / w)).setCrop(0, 0, 1, h);
    const brush = picture(scene, 'splat', MID.x - text.displayWidth / 2, MID.y, 54, 1706);
    let drops = 0;
    await animate(scene, 620, (k) => {
      text.setCrop(0, 0, w * k, h); brush.setPosition(MID.x + text.displayWidth * (k - 0.5), MID.y + Math.sin(k * 26) * 26).setAngle(k * 500);
      if (k * 7 > drops) { drops++; const o = scene.add.circle(brush.x, brush.y, rand(3, 9), 0x0c090c).setDepth(1704); tween(scene, { targets: o, y: o.y + rand(50, 130), alpha: 0, duration: 480, ease: 'Quad.in' }).then(() => o.destroy()); }
    }, 'Sine.inOut');
    brush.destroy();
    await wait(scene, 190); // tên đã viết xong, không ai kịp nói gì
    play('macanh.basic');
    const cut = picture(scene, 'slash', MID.x, MID.y, text.displayWidth + 170, 1707).setAngle(-9).setTintFill(0xd01838), full = cut.scaleX;
    cut.scaleY *= 0.4; cut.scaleX = 0; cut.setOrigin(0, 0.5).setX(MID.x - cut.width * full * 0.5);
    await tween(scene, { targets: cut, scaleX: full, duration: 110, ease: 'Cubic.out' });
    await wait(scene, 120);
    play('macanh.ult'); flash(scene, 0x0c090c, 0.85, 200); shake(scene, 260, 0.013);
    // Hai nửa tấm thẻ trượt khỏi nhau rồi khép lại
    const parts = [0, 1].map((k) => { const o = twin(scene, t, 1715), q = o.height / 2; return o.setCrop(0, k * q, o.width, q); });
    t.card.setVisible(false);
    slash(scene, c, 0, 0xd01838, { size: 520, bow: 4, width: 16, dur: 420 }); splat(scene, c, 280);
    parts.forEach((o, k) => scene.tweens.add({ targets: o, x: o.x + (k ? 38 : -38), angle: k ? 5 : -5, duration: 240, ease: 'Cubic.out' }));
    fade(scene, [text, cut], 340);
    await wait(scene, 330);
    parts.forEach((o) => o.destroy()); t.card.setVisible(true);
    light(); me.root.setPosition(t.root.x, t.root.y + me.dir * -118).setDepth(1400);
    scene.tweens.add({ targets: me.root, alpha: 1, duration: 140 });
  },

  // Một giọt máu rơi xuống mặt đầm lặng như tờ, gợn sóng lan tới đâu sen nở tới đó, nâng cả đội lên
  async honglien(scene, { me, targets }) {
    const at = { x: MID.x, y: MID.y }, open = await hush(scene, 60, 0.7, 1300);
    const drop = picture(scene, 'drop', at.x, -60, 40, 1700).setTint(0xff2a4a);
    await tween(scene, { targets: drop, y: at.y, duration: 430, ease: 'Quad.in' });
    drop.destroy(); play('honglien.ult'); open();
    for (let i = 0; i < 5; i++) scene.time.delayedCall(i * 110, () => ring(scene, at, i % 2 ? 0xffd0da : 0xff3a5a, 640, 900, 22));
    burst(scene, at, [0xff3a5a, 0xffc0d0], 34, 1.4);
    await Promise.all(targets.map(async (v) => {
      await wait(scene, 120 + Math.hypot(v.root.x - at.x, v.root.y - at.y) * 0.9); // gợn sóng tới thì nở
      const f = picture(scene, 'lotus', v.root.x, v.root.y + 74, 250, 1400), full = f.scale, back = picture(scene, 'blossom', v.root.x, v.root.y, 60, v.home.y - 1).setAlpha(0.9), wide = 270 / back.width;
      f.setScale(0); play('honglien.hit');
      const petals = scene.add.particles(v.root.x, v.root.y + 60, 'fx-petal', { x: { min: -80, max: 80 }, speedY: { min: -330, max: -150 }, speedX: { min: -60, max: 60 }, lifespan: 900, frequency: 34, scale: { start: 0.6, end: 0 }, rotate: { min: 0, max: 360 } }).setDepth(1500);
      scene.tweens.add({ targets: back, scale: wide, angle: 90, duration: 520, ease: 'Back.out' });
      scene.tweens.add({ targets: v.root, y: v.home.y - 34, duration: 420, ease: 'Sine.out', yoyo: true, hold: 260, onComplete: () => v.root.setPosition(v.home.x, v.home.y) });
      await tween(scene, { targets: f, scale: full, duration: 420, ease: 'Back.out' });
      ring(scene, v.center, 0xffd86a, 150, 480); await wait(scene, 300);
      petals.stop(); scene.time.delayedCall(950, () => petals.destroy());
      fade(scene, [f, back], 380);
    }));
  },

  // Lao cắm phập xuống biển, mặt nước im lìm, rồi cá voi khổng lồ phóng dọc cả cột hất tung kẻ địch
  async kinhngu(scene, { me, targets }) {
    const x = targets[0].center.x, up = me.dir < 0, far = up ? -420 : 1400, from = up ? 1420 : -320, light = dim(scene, 0x06202c, 0.4);
    const h = picture(scene, 'harpoon', me.center.x, me.center.y, 84, 1700).setFlipY(!up).setAlpha(0);
    play('kinhngu.basic');
    await tween(scene, { targets: h, alpha: 1, y: me.center.y - me.dir * 90, duration: 240, ease: 'Back.out' });
    await tween(scene, { targets: h, x, y: targets[0].center.y - me.dir * 90, duration: 130, ease: 'Cubic.in' });
    ring(scene, targets[0].center, 0xa8e8ff, 260, 520, 18); burst(scene, targets[0].center, 0x9ae0ff, 30, 1.5); shake(scene, 140, 0.01);
    fade(scene, h, 320);
    // Bóng cá lớn dần dưới nước
    const shade = scene.add.ellipse(x, 700, 60, 120, 0x010814, 0.6).setDepth(7);
    await tween(scene, { targets: shade, scaleX: 5, scaleY: 6, duration: 420, ease: 'Sine.in' });
    shade.destroy(); play('kinhngu.ult');
    const whale = picture(scene, 'whale', x, from, 620, 1720).setAngle(up ? 90 : -90).setFlipY(!up), left = [...targets];
    const water = scene.add.particles(0, 0, 'fx-drop', { follow: whale, x: { min: -130, max: 130 }, speedX: { min: -420, max: 420 }, speedY: { min: -120, max: 120 }, lifespan: 620, frequency: 6, quantity: 2, scale: { start: 0.8, end: 0 }, tint: [0x1ab4ff, 0xd8faff], blendMode: 'ADD' }).setDepth(1730);
    shake(scene, 560, 0.013);
    await animate(scene, 780, (k) => {
      whale.y = from + (far - from) * k;
      for (const v of [...left]) if ((whale.y - v.center.y) * me.dir > -240) {
        left.splice(left.indexOf(v), 1); play('kinhngu.hit'); flash(scene, 0xd8faff, 0.35, 160);
        scene.tweens.add({ targets: v.root, y: v.home.y + me.dir * 110, angle: me.dir * 360, duration: 260, ease: 'Quad.out', onComplete: () => { v.root.setAngle(0); scene.tweens.add({ targets: v.root, y: v.home.y, duration: 170, ease: 'Bounce.out' }); } });
        for (const w of [150, 260]) ring(scene, v.center, 0xa8e8ff, w, 480, 20);
      }
    }, 'Sine.in');
    whale.destroy(); water.stop(); scene.time.delayedCall(650, () => water.destroy());
    await wait(scene, 250); light();
  },

  // Tượng đồng khổng lồ mở mắt sau lưng, bàn tay vàng từ trên trời ép bẹp hàng trước
  async dongnhan(scene, { me, targets }) {
    const light = dim(scene, 0x241a04, 0.4), { x, y } = me.center, c = middle(targets);
    const ghost = scene.add.image(MID.x, 1520, 'fx-monk').setOrigin(0.5, 1).setDepth(6).setTint(0xffc850).setDisplaySize(840, 1120).setAlpha(0);
    play('dongnhan.active'); glow(scene, { x, y }, 0xffcf60, 360, 600);
    await tween(scene, { targets: ghost, alpha: 0.92, y: 1410, duration: 430, ease: 'Cubic.out' });
    const eyes = [-1, 1].map((k) => scene.add.image(MID.x + k * 33, ghost.y - 1120 * 0.765, 'glow').setTint(0xfff0a0).setBlendMode('ADD').setDepth(7).setDisplaySize(90, 34));
    play('dongnhan.active'); shake(scene, 130, 0.007); await wait(scene, 240);
    // Đứng bên dưới, nhìn bàn tay lớn dần
    const palm = picture(scene, 'palm', c.x, me.dir < 0 ? -340 : 1500, 560, 1700).setFlipY(me.dir < 0).setAlpha(0.95), full = palm.scale;
    palm.setScale(full * 1.35);
    await tween(scene, { targets: palm, y: c.y, scale: full, duration: 260, ease: 'Cubic.in' });
    play('dongnhan.ult'); shake(scene, 560, 0.022); flash(scene, 0xffd870, 0.75, 260);
    const cards = targets.map((v) => v.card);
    scene.tweens.add({ targets: cards, scaleY: 0.45, scaleX: 1.16, duration: 70 });
    for (let i = 0; i < 4; i++) { ring(scene, c, i % 2 ? 0xff9a2a : 0xffe880, 620, 600, 24); await tween(scene, { targets: palm, y: c.y + (i % 2 ? 0 : 12), duration: 60 }); }
    for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.28; jagged(scene, c, { x: c.x + Math.cos(a) * 430, y: c.y + Math.sin(a) * 300 }, 0xffcf60, { hold: 380, fade: 300, jitter: 26, width: 8, depth: 8 }); }
    scene.tweens.add({ targets: cards, scaleX: 1, scaleY: 1, delay: 130, duration: 260, ease: 'Back.out' });
    tween(scene, { targets: palm, alpha: 0, scale: full * 1.2, duration: 320 }).then(() => palm.destroy());
    await wait(scene, 130); fade(scene, [ghost, ...eyes], 360); light();
  },

  // Trăm thanh kiếm gãy cắm kín quanh sân, từng thanh nung đỏ; năm nhát búa nằm ở PER_HIT bên dưới
  async bachhoa(scene, { me, targets: [t] }) {
    play('bachhoa.ult'); glow(scene, me.center, 0xff5a20, 480, 800);
    const c = t.center, hub = { x: Math.max(260, Math.min(460, c.x)), y: Math.max(400, Math.min(740, c.y)) }, spots = Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * 6.28 + rand(-0.1, 0.1), r = i % 2 ? 250 : 360; return { x: hub.x + Math.cos(a) * r, y: hub.y + Math.sin(a) * r * 0.9 }; });
    const swords = spots.map((q, i) => {
      const o = picture(scene, 'sword', q.x + 40, q.y - 900, 62, 1640 + i).setFlipY(true).setAngle(rand(-16, 16)).setTint(0xb8a8a8);
      scene.tweens.add({ targets: o, x: q.x, y: q.y, delay: i * 22, duration: 170, ease: 'Cubic.in', onComplete: () => { burst(scene, { x: q.x, y: q.y + 80 }, 0xffb04a, 5); if (i % 4 === 0) { play('bachhoa.hit'); shake(scene, 60, 0.004); } } });
      return o;
    });
    await wait(scene, 22 * 22 + 220);
    // Lửa lan qua từng thanh
    swords.forEach((o, i) => scene.time.delayedCall(i * 10, () => { o.setTintFill(0xffa04a); glow(scene, o, 0xff6a1a, 170, 460); }));
    play('bachhoa.call'); flash(scene, 0xff6a28, 0.4, 300); await wait(scene, 320);
    scene.time.delayedCall(1150, () => swords.forEach((o) => { burst(scene, o, 0xffa040, 6); tween(scene, { targets: o, x: c.x, y: c.y, alpha: 0, duration: 260, ease: 'Cubic.in' }).then(() => o.destroy()); })); // tan chảy dồn về mục tiêu
  },

  // Người tan thành tuyết, bốn vầng trăng tối treo giữa trời; mỗi nhát trong PER_HIT thắp sáng một vầng
  async nguyettam(scene, { me }) {
    const { x, y } = me.center;
    play('nguyettam.active'); glow(scene, me.center, 0x9ae4ff, 420, 700);
    const snow = scene.add.particles(x, y, 'fx-flake', { x: { min: -60, max: 60 }, y: { min: -80, max: 80 }, speedX: { min: -60, max: 60 }, speedY: { min: -260, max: -60 }, lifespan: 900, frequency: 10, scale: { start: 0.4, end: 0 }, rotate: { min: 0, max: 360 }, tint: 0xd8f8ff }).setDepth(1500);
    scene.tweens.add({ targets: me.root, alpha: 0, duration: 420 });
    props.moons = [0, 1, 2, 3].map((i) => {
      const o = picture(scene, `phase${i}`, 132 + i * 152, MID.y, 124, 1600).setTint(0x4a7aa8).setAlpha(0), full = o.scale;
      o.setScale(full * 0.3); scene.tweens.add({ targets: o, scale: full, alpha: 0.9, delay: 120 + i * 80, duration: 240, ease: 'Back.out' });
      return o;
    });
    onEnd(scene, () => { props.moons.forEach((o) => o.active && fade(scene, o, 200)); props.moons = []; });
    await wait(scene, 620); snow.stop(); scene.time.delayedCall(920, () => snow.destroy());
    const open = await hush(scene, 130, 0.45, 1590); open();
  },

  // Một người thổi sáo giữa mùa đông. Sóng âm lan tới đâu cây nảy mầm tới đó, bướm ngọc đậu lên từng đồng đội
  async tinhtam(scene, { me, targets }) {
    play('tinhtam.ult');
    const f = picture(scene, 'flute', me.center.x, me.center.y - 24, 240, 1700).setAngle(-12).setAlpha(0);
    scene.tweens.add({ targets: f, alpha: 1, duration: 200 }); scene.tweens.add({ targets: f, y: '-=14', angle: -6, duration: 420, yoyo: true, repeat: 2, ease: 'Sine.inOut' });
    glow(scene, me.center, 0x8affc0, 460, 1100);
    for (let i = 0; i < 6; i++) scene.time.delayedCall(i * 170, () => ring(scene, me.center, i % 2 ? 0xd8ffe8 : 0x3ae0a0, 420 + i * 110, 900, 12));
    await wait(scene, 640); // đúng lúc này nền chuyển sang xuân
    flash(scene, 0xd8ffe8, 0.5, 420);
    await Promise.all(targets.map(async (v, n) => {
      const { x, y } = v.home, tree = picture(scene, 'jadetree', x, y + 92, 250, y - 1).setOrigin(0.5, 1), full = tree.scaleX;
      tree.setScale(full * 0.5, 0);
      scene.tweens.add({ targets: tree, scaleX: full, scaleY: full, delay: n * 90, duration: 520, ease: 'Back.out' });
      // Bướm xoắn ốc quanh thẻ rồi đậu xuống, tan thành thuốc
      await Promise.all(Array.from({ length: 10 }, async (_, i) => {
        await wait(scene, n * 90 + i * 30);
        const o = picture(scene, 'jadefly', me.center.x, me.center.y, rand(38, 66), 1700), size = o.scaleX, a0 = (i / 10) * 6.28;
        await fly(scene, o, me.center, { x: rand(40, 680), y: (me.center.y + y) / 2 - 160 }, { x: x + Math.cos(a0) * 170, y: y + Math.sin(a0) * 170 }, 420, (k) => { o.scaleX = size * (0.3 + 0.7 * Math.abs(Math.sin(k * 24))); });
        await animate(scene, 620, (k) => { const a = a0 + k * 5, r = 170 * (1 - k); o.setPosition(x + Math.cos(a) * r, y + Math.sin(a) * r - k * 20).setAlpha(1 - k * k * 0.8); o.scaleX = size * (0.3 + 0.7 * Math.abs(Math.sin(k * 30))); }, 'Sine.inOut');
        o.destroy();
      }));
      scene.tweens.add({ targets: v.root, y: v.home.y - 20, duration: 160, yoyo: true, ease: 'Quad.out', onComplete: () => v.root.setPosition(v.home.x, v.home.y) });
      play('tinhtam.hit'); scene.time.delayedCall(760, () => fade(scene, tree, 340));
    }));
    fade(scene, f, 240);
  },

  // Hỏa luân mọc lên như mặt trời, nuốt hết ánh sáng thành mặt trời đen, rồi nện xuống và biển lửa tràn qua
  async daminh(scene, { me, targets }) {
    const c = middle(targets), at = { x: MID.x, y: MID.y }, w = picture(scene, 'firewheel', me.center.x, me.center.y, 600, 1690), full = w.scale;
    w.setScale(full * 0.15); play('daminh.active'); glow(scene, me.center, 0xff3a12, 460, 700);
    scene.tweens.add({ targets: w, angle: 420, duration: 1300, ease: 'Quad.out' });
    await tween(scene, { targets: w, x: at.x, y: at.y, scale: full, duration: 560, ease: 'Cubic.out' });
    shake(scene, 560, 0.005); play('daminh.dark');
    // Tàn lửa khắp sân bị hút vào tâm
    const suck = scene.add.particles(at.x, at.y, 'spark', { emitCallback: (q) => { const a = rand(0, 6.28), r = rand(380, 640); q.x = Math.cos(a) * r; q.y = Math.sin(a) * r; q.velocityX = -q.x / 0.5; q.velocityY = -q.y / 0.5; }, lifespan: 500, frequency: 5, quantity: 3, scale: { start: 1.6, end: 0.3 }, tint: [0xff3a12, 0xffb040], blendMode: 'ADD' }).setDepth(1695);
    await wait(scene, 420); suck.stop(); scene.time.delayedCall(520, () => suck.destroy());
    const open = await hush(scene, 40, 0.94, 1685), halo = scene.add.image(at.x, at.y, 'glow').setTint(0xff4a12).setBlendMode('ADD').setDepth(1688).setDisplaySize(860, 860).setAlpha(0);
    w.setTint(0x000000); scene.tweens.add({ targets: halo, alpha: 1, duration: 200 });
    await wait(scene, 330); // mặt trời đen, không một tiếng động
    w.clearTint(); scene.tweens.add({ targets: halo, alpha: 0, duration: 130, onComplete: () => halo.destroy() });
    scene.tweens.add({ targets: w, angle: '+=240', duration: 190 });
    await tween(scene, { targets: w, x: c.x, y: c.y, scale: full * 1.25, duration: 170, ease: 'Cubic.in' });
    open(); play('daminh.ult'); flash(scene, 0xff8a3a, 0.85, 320); shake(scene, 760, 0.022);
    burst(scene, c, [0xff3a12, 0xffd040], 70, 2.3); for (const r of [300, 480, 660]) ring(scene, c, 0xff6a1a, r, 600, 28);
    tween(scene, { targets: w, scale: full * 1.8, alpha: 0, angle: '+=120', duration: 420 }).then(() => w.destroy());
    toss(scene, targets, 60, 260);
    // Ba lớp sóng lửa tràn qua đội địch
    const from = me.dir < 0 ? 780 : 260, to = me.dir < 0 ? 20 : 1180;
    await Promise.all([0, 1, 2].map(async (i) => {
      await wait(scene, i * 110);
      const s = [0, 1].map((k) => picture(scene, 'firesea', MID.x + (i - 1) * 60, from, 1120, 1700 + i).setOrigin(0.5, 1 - k).setFlip(i % 2 === 1, k === 1).setAlpha(0)), tall = s[0].scaleY;
      scene.tweens.add({ targets: s, alpha: 0.95, duration: 90 }); scene.tweens.add({ targets: s, scaleY: tall * 1.35, duration: 110, yoyo: true, repeat: 3 });
      await tween(scene, { targets: s, y: to, duration: 560, ease: 'Sine.in' });
      fade(scene, s, 200);
    }));
  },

  // Phượng hoàng vút lên khỏi màn hình, trời tối sầm, một chiếc lông cháy rơi xuống, rồi nó lao về to bằng cả bầu trời
  async hoalinh(scene, { me, targets }) {
    const c = middle(targets), flap = (o, w, ms) => scene.tweens.add({ targets: o, scaleX: w * 0.62, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    let b = picture(scene, 'phoenix', me.center.x, me.center.y, 130, 1700), w = b.scale;
    play('hoalinh.active'); glow(scene, me.center, 0xffb040, 480, 700); burst(scene, me.center, [0xff6a1a, 0xffd860], 34, 1.6);
    b.setScale(w * 0.2); await tween(scene, { targets: b, scale: w * 2, y: me.center.y - 60, duration: 280, ease: 'Back.out' });
    const trail = scene.add.particles(0, 0, 'fx-flame', { follow: b, lifespan: 520, frequency: 8, speed: { min: 10, max: 90 }, scale: { start: 1.2, end: 0 }, tint: [0xff4a1a, 0xffd040], blendMode: 'ADD' }).setDepth(1690);
    flap(b, b.scaleX, 90); await tween(scene, { targets: b, y: -320, duration: 460, ease: 'Cubic.in' });
    scene.tweens.killTweensOf(b); b.destroy(); trail.stop(); scene.time.delayedCall(540, () => trail.destroy());
    // Nhịp lặng
    const open = await hush(scene, 20, 0.9, 1670), q = picture(scene, 'phfeather', MID.x - 40, 300, 34, 1700).setAngle(-50);
    glow(scene, { x: MID.x, y: 430 }, 0xff7a1a, 260, 620, 1695);
    scene.tweens.add({ targets: q, angle: 40, x: MID.x + 40, duration: 520, ease: 'Sine.inOut' });
    await tween(scene, { targets: q, y: 560, duration: 540, ease: 'Sine.inOut' }); fade(scene, q, 100);
    // Chín luồng lửa dẫn đường từ chín tầng trời
    play('hoalinh.cry');
    for (let i = 0; i < 9; i++) { const t = targets[i % targets.length].center; scene.time.delayedCall(i * 24, () => { const o = picture(scene, 'phfeather', 40 + i * 80, -120, 46, 1695).setFlipY(true), tail = scene.add.particles(0, 0, 'spark', { follow: o, lifespan: 260, frequency: 8, scale: { start: 1.6, end: 0 }, tint: [0xff6a1a, 0xffd860], blendMode: 'ADD' }).setDepth(1690); o.setAngle(Math.atan2(-(t.x - o.x), t.y - o.y) * 57.3); tween(scene, { targets: o, x: t.x, y: t.y, duration: 250, ease: 'Cubic.in' }).then(() => { burst(scene, t, [0xff6a1a, 0xffd860], 10); o.destroy(); tail.stop(); scene.time.delayedCall(280, () => tail.destroy()); }); }); }
    await wait(scene, 230); open();
    // Hiện ra trên cao, dang cánh che kín trời, gập cánh rồi mới bổ xuống
    b = picture(scene, 'phoenix', MID.x, -420, 700, 1720).setFlipY(true); w = b.scale;
    await tween(scene, { targets: b, y: 190, duration: 260, ease: 'Cubic.out' });
    await tween(scene, { targets: b, scaleX: w * 0.5, y: 120, duration: 170, ease: 'Sine.inOut' });
    scene.tweens.add({ targets: b, scaleX: w * 1.35, scaleY: w * 1.35, duration: 260, ease: 'Back.out' });
    await tween(scene, { targets: b, x: c.x, y: c.y + 60, duration: 270, ease: 'Cubic.in' });
    play('hoalinh.ult'); flash(scene, 0xffa030, 0.5, 300); shake(scene, 620, 0.022);
    for (const r of [280, 460, 660]) ring(scene, c, 0xffa030, r, 620, 28);
    burst(scene, c, [0xffd860, 0xff4a1a, 0xff3a5a], 80, 2.4); toss(scene, targets, 54, 220);
    for (let i = 0; i < 22; i++) { const a = rand(0, 6.28), r = rand(260, 640), o = picture(scene, 'phfeather', c.x, c.y, rand(18, 38), 1730).setAngle(a * 57.3 + 90); tween(scene, { targets: o, x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r, angle: `+=${rand(-160, 160)}`, alpha: 0, duration: rand(500, 900), ease: 'Cubic.out' }).then(() => o.destroy()); }
    await tween(scene, { targets: b, scale: w * 1.9, alpha: 0, duration: 620, ease: 'Cubic.in' }); b.destroy();
  },

  // Tối đen, hai nhịp tim, đôi mắt đỏ mở ra. Năm nhát chém nằm ở PER_HIT, vết nào cũng để lại trên sân
  async xichhuyet(scene, { me }) {
    play('xichhuyet.heart');
    const open = await hush(scene, 260, 0.95, 1670), e = picture(scene, 'eyes', MID.x, 500, 420, 1700), full = e.scaleY;
    const red = scene.add.image(MID.x, 500, 'glow').setTint(0xe00c18).setBlendMode('ADD').setDepth(1690).setDisplaySize(720, 300).setAlpha(0);
    e.scaleY = 0; props.gashes = [];
    onEnd(scene, () => erupt(scene));
    scene.tweens.add({ targets: red, alpha: 0.8, duration: 240 });
    await tween(scene, { targets: e, scaleY: full, duration: 170, ease: 'Back.out' });
    await wait(scene, 330); play('xichhuyet.ult');
    scene.tweens.add({ targets: red, alpha: 0, scale: red.scale * 2, duration: 200, onComplete: () => red.destroy() });
    await tween(scene, { targets: e, scale: full * 2.4, alpha: 0, duration: 190, ease: 'Cubic.in' }); e.destroy();
    open(); flash(scene, 0xe00c18, 0.55, 220); shake(scene, 260, 0.012); me.root.setDepth(1690);
  },
};

// Mọi vết rách trên sân cùng nổ
function erupt(scene) {
  const list = props.gashes.filter((o) => o.active);
  props.gashes = [];
  if (!list.length) return false;
  for (const o of list) {
    const a = o.rotation, half = o.displayWidth / 2;
    for (let i = -2; i <= 2; i++) { const q = { x: o.x + Math.cos(a) * half * i * 0.42, y: o.y + Math.sin(a) * half * i * 0.42 }; burst(scene, q, [0xff3a14, 0xffc040], 10, 1.7); glow(scene, q, 0xff4a14, 190, 380); }
    tween(scene, { targets: o, scaleY: o.scaleY * 3.4, alpha: 0, duration: 280, ease: 'Cubic.out' }).then(() => o.destroy());
  }
  return true;
}

// Hiệu ứng chạy ngay trước từng nhát sát thương
export const PER_HIT = {
  // Đóa thứ i rời vòng, rơi trúng địch thì nở bung thành gai băng. Đóa cuối to gấp bội, khép cánh nhốt địch bên trong
  async diettuyet(scene, v, i) {
    const g = props.lotuses, q = g?.list[i], c = v.center;
    if (!q?.o.active) return;
    const { o, full } = q; q.gone = true;
    if (i < 8) {
      tween(scene, { targets: o, x: c.x, y: c.y + 46, scale: full * 1.5, angle: i % 2 ? 24 : -24, duration: 170, ease: 'Cubic.in' }).then(() => tween(scene, { targets: o, scale: full * 2.3, alpha: 0, duration: 240 }).then(() => o.destroy()));
      await wait(scene, 165); shake(scene, 90, 0.007); ring(scene, c, 0xb8ecff, 150, 320, 10);
      for (let n = 0; n < 8; n++) { const a = (n / 8) * 6.283 + i, s = picture(scene, 'icepetal', c.x + Math.cos(a) * 20, c.y + Math.sin(a) * 20, rand(22, 36), 1712).setAngle(a * 57.3 + 90); tween(scene, { targets: s, x: c.x + Math.cos(a) * 150, y: c.y + Math.sin(a) * 150, scaleY: s.scaleY * 1.8, alpha: 0, duration: 340, ease: 'Cubic.out' }).then(() => s.destroy()); }
      return;
    }
    const open = await hush(scene, 40, 0.7, 1655); o.setDepth(1708);
    play('diettuyet.lotus'); await tween(scene, { targets: o, x: c.x, y: c.y + 70, angle: 0, scale: full * 2.1, duration: 380, ease: 'Back.out' });
    await wait(scene, 120); // nhịp lặng
    scene.tweens.add({ targets: o, scaleX: full * 0.5, scaleY: full * 3, alpha: 0.5, duration: 240, ease: 'Cubic.in' });
    for (let n = 0; n < 8; n++) { const side = (n - 3.5) / 3.5, p = picture(scene, 'icepetal', c.x + side * 30, c.y + 110, 92, 1709 + (n % 2)).setOrigin(0.5, 1).setAngle(side * 96), tall = p.scaleY; p.scaleY = tall * 1.3; scene.tweens.add({ targets: p, angle: side * 13, scaleY: tall * 1.45, duration: 250, ease: 'Cubic.in', onComplete: () => tween(scene, { targets: p, angle: side * 130, alpha: 0, duration: 340, ease: 'Cubic.out' }).then(() => p.destroy()) }); } // khép cánh
    await wait(scene, 270);
    open(); flash(scene, 0xe8fbff, 0.6, 240); shake(scene, 240, 0.014);
    tween(scene, { targets: o, scale: full * 3.6, alpha: 0, duration: 420, ease: 'Cubic.out' }).then(() => o.destroy());
  },

  async bachhoa(scene, view, i) {
    const side = i % 2 ? 1 : -1, c = view.center, h = picture(scene, 'hammer', c.x + side * 96, c.y + 70, i === 4 ? 190 : 140, 1750).setOrigin(0.5, 0.95).setAngle(side * 70);
    await tween(scene, { targets: h, angle: side * -34, duration: 105, ease: 'Cubic.in' });
    play('bachhoa.basic'); shake(scene, 110, i === 4 ? 0.018 : 0.008);
    burst(scene, c, 0xffb04a, i === 4 ? 46 : 20, i === 4 ? 1.8 : 1.2); ring(scene, c, 0xffa040, i === 4 ? 260 : 120, 300);
    fade(scene, h, 120);
    if (i !== 4) return;
    const s = picture(scene, 'sword', c.x, c.y - 900, 150, 1760).setFlipY(true).setTint(0xffc04a);
    await tween(scene, { targets: s, y: c.y - 190, duration: 170, ease: 'Cubic.in' });
    play('bachhoa.ult'); flash(scene, 0xffe0a0, 0.8, 300); shake(scene, 380, 0.022);
    for (const r of [220, 400, 600]) ring(scene, c, 0xff8a2a, r, 560, 26);
    burst(scene, c, [0xffd02a, 0xff4a1a], 70, 2.3); glow(scene, c, 0xff7a2a, 620, 600);
    fade(scene, s, 480);
  },

  // Nhát thứ i thắp sáng vầng trăng thứ i. Nhát cuối: trăng tròn mọc sau lưng mục tiêu, đóng băng nó rồi chém vỡ
  async nguyettam(scene, v, i, me) {
    const c = v.center, m = props.moons[i];
    if (m?.active) {
      m.clearTint().setAlpha(1); glow(scene, m, 0x4ac0f8, 220, 320, 1595); ring(scene, m, 0xd8f8ff, 130, 360, 8);
      if (i < 3) scene.tweens.add({ targets: m, alpha: 0.5, delay: 260, duration: 200 });
    }
    play(i < 3 ? 'nguyettam.basic' : 'nguyettam.call'); await wait(scene, 110);
    if (i < 3) {
      const a = [-0.75, 0.75, 1.57][i], d = { x: Math.cos(a) * 560, y: Math.sin(a) * 560 };
      for (const k of [1, -1]) { const p = { x: c.x - d.x * k + 26 * k, y: c.y - d.y * k }, q = { x: c.x + d.x * k + 26 * k, y: c.y + d.y * k }, s = picture(scene, 'icesword', p.x, p.y, 48, 1710).setAngle(Math.atan2(q.y - p.y, q.x - p.x) * 57.3 + 90); tween(scene, { targets: s, x: q.x, y: q.y, duration: 170, ease: 'Sine.inOut' }).then(() => s.destroy()); streak(scene, p, q, 8, 260); }
      await wait(scene, 85);
      slash(scene, c, (a * 180) / Math.PI, 0x4ac0f8, { size: 620, bow: 90 - i * 30, width: 34, dur: 340 }); shake(scene, 110, 0.008);
      const snow = scene.add.particles(c.x, c.y, 'fx-flake', { speed: { min: 120, max: 420 }, lifespan: 600, scale: { start: 0.45, end: 0 }, rotate: { min: 0, max: 360 }, tint: 0xd8f8ff, emitting: false }).setDepth(1700); snow.explode(12); scene.time.delayedCall(640, () => snow.destroy());
      return;
    }
    const moon = picture(scene, 'phase3', c.x, c.y - 20, 420, v.home.y - 1), full = moon.scale, rest = props.moons.filter((o) => o.active);
    moon.setScale(full * 0.2).setAlpha(0);
    scene.tweens.add({ targets: rest, x: c.x, y: c.y - 20, alpha: 0.2, duration: 260, ease: 'Cubic.in', onComplete: () => rest.forEach((o) => o.destroy()) });
    scene.tweens.add({ targets: moon, scale: full, alpha: 1, delay: 200, duration: 260, ease: 'Back.out' });
    await wait(scene, 420);
    const ice = picture(scene, 'iceblock', c.x, c.y + 4, 220, 1710), big = ice.scale;
    ice.setScale(big * 1.5).setAlpha(0); play('nguyettam.ice');
    await tween(scene, { targets: ice, scale: big, alpha: 0.95, duration: 120, ease: 'Cubic.in' });
    const open = await hush(scene, 170, 0.55, 1600);
    me.root.setPosition(v.root.x, v.root.y - me.dir * 230).setDepth(1720).setAlpha(1);
    streak(scene, { x: c.x - 420, y: c.y - 420 }, { x: c.x + 420, y: c.y + 420 }, 16, 420); streak(scene, { x: c.x + 420, y: c.y - 420 }, { x: c.x - 420, y: c.y + 420 }, 16, 420);
    scene.tweens.add({ targets: me.root, y: v.root.y + me.dir * -118, duration: 90 });
    await wait(scene, 130);
    play('nguyettam.ult'); open(); ice.destroy(); flash(scene, 0xe8fbff, 0.8, 300); shake(scene, 360, 0.018);
    for (const r of [200, 360, 540]) ring(scene, c, 0xb8ecff, r, 560, 20);
    for (let n = 0; n < 26; n++) { const a = rand(0, 6.28), r = rand(180, 560), o = picture(scene, n % 3 ? 'shard' : 'flake', c.x, c.y, rand(18, 52), 1715).setTint(n % 2 ? 0xd8f8ff : 0x7ad0f8).setAngle(rand(0, 360)); tween(scene, { targets: o, x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r + 70, angle: '+=280', alpha: 0, duration: rand(420, 760), ease: 'Cubic.out' }).then(() => o.destroy()); }
    fade(scene, moon, 520);
  },

  // Mỗi nhát hiện ra ở một phía khác, để lại một vết rách. Nhát thứ năm làm mọi vết cùng nổ
  async xichhuyet(scene, v, i, me) {
    const c = v.center, side = i % 2 ? 1 : -1, last = i === 4, angle = [-38, 34, -78, 8, 58][i], d = picture(scene, 'bigblade', c.x + side * 110, c.y + 110, last ? 210 : 140, 1750).setOrigin(0.5, 0.95).setAngle(side * 100);
    me.root.setPosition(Math.max(84, Math.min(636, v.root.x + side * 110)), v.root.y - me.dir * (90 + (i % 3) * 24)).setAlpha(1).setDepth(1690);
    const g = twin(scene, me, 1685).setTint(0xff2a1a).setAlpha(0.6); tween(scene, { targets: g, x: g.x + side * 90, alpha: 0, duration: 260 }).then(() => g.destroy());
    if (last) { const open = await hush(scene, 110, 0.55, 1660); open(); }
    await tween(scene, { targets: d, angle: side * -50, duration: last ? 130 : 85, ease: 'Cubic.in' });
    play('xichhuyet.basic'); shake(scene, 120, last ? 0.024 : 0.011);
    props.gashes.push(rip(scene, c, angle, last ? 980 : 820, 0, 1470));
    slash(scene, c, angle, 0xe00c18, { size: 640, bow: 24, width: 54, dur: 260 }); slash(scene, c, angle, 0xffb060, { size: 560, bow: 24, width: 12, dur: 280 });
    burst(scene, c, [0xe00c18, 0xff7a2a], 18, 1.4); fade(scene, d, 120);
    if (!last) return;
    await wait(scene, 190); // mọi vết rách rực lên
    play('xichhuyet.active'); erupt(scene); flash(scene, 0xff5a2a, 0.75, 320); shake(scene, 480, 0.024);
    for (const r of [240, 440, 660]) ring(scene, c, 0xff3a14, r, 560, 26);
  },
};

// Hiệu ứng chạy trước từng đợt, khi một đợt đánh trúng nhiều địch cùng lúc. targets: những địch trúng đợt này
export const PER_WAVE = {
  async tuhu(scene, targets, i, me) {
    const c = middle(targets), low = Math.max(...targets.map((v) => v.center.y));
    if (i) await wait(scene, 230);
    if (i === 0) { // Mưa kiếm trút từ trời
      play('tuhu.rain');
      const rain = scene.add.particles(0, 0, 'fx-soul', { x: { min: -20, max: SIZE.w + 20 }, y: -120, speedY: { min: 2000, max: 2600 }, rotate: 180, lifespan: ((low + 260) / 2.2), frequency: 5, quantity: 5, scale: { min: 0.28, max: 0.62 } }).setDepth(1700);
      scene.time.delayedCall(420, () => rain.stop()); scene.time.delayedCall(1300, () => rain.destroy());
      await wait(scene, 170);
      for (const v of targets) for (let n = 0; n < 5; n++) scene.time.delayedCall(n * 32, () => {
        const x = v.center.x + rand(-74, 74), y = v.center.y + rand(-40, 70), o = picture(scene, 'soul', x, y - 620, 40, 1710).setFlipY(true);
        scene.tweens.add({ targets: o, y, duration: 110, ease: 'Quad.in', onComplete: () => { burst(scene, { x, y: y + 60 }, [0x8a4aff, 0xe6dcff], 4); fade(scene, o, 420); } });
      });
      await wait(scene, 190); shake(scene, 220, 0.01);
    } else if (i === 1) { // Đàn kiếm kết thành rồng, uốn qua cả đội
      play('tuhu.dragon');
      const N = 84, body = Array.from({ length: N }, (_, j) => picture(scene, 'soul', -300, 0, j < 3 ? 78 : 46 - (j / N) * 22, 1715 - j * 0.1)), tall = targets.some((v) => Math.abs(v.center.y - c.y) > 40) ? 130 : 60;
      const path = (u) => ({ x: -120 + u * 960, y: c.y + Math.sin(u * 8.2) * tall }), side = me.dir < 0 ? 1 : -1;
      animate(scene, 860, (k) => body.forEach((o, j) => {
        const u = k * 1.75 - j * 0.0085, p = path(u), q = path(u + 0.01), a = Math.atan2(q.y - p.y, q.x - p.x), w = j < 3 ? (j - 1) * 26 : Math.sin(j * 2.1) * 34 * (1 - j / N), x = p.x - Math.sin(a) * w, y = p.y + Math.cos(a) * w;
        o.setPosition(side > 0 ? x : SIZE.w - x, y).setAngle(side > 0 ? a * 57.3 + 90 : -a * 57.3 - 90);
      })).then(() => body.forEach((o) => o.destroy()));
      await wait(scene, 430); shake(scene, 260, 0.011);
      for (const v of targets) slash(scene, v.center, rand(-30, 30), 0x4a6aff, { size: 360, width: 26, dur: 320 });
    } else if (i === 2) { // Kiếm đâm ngược từ lòng đất, hất tung kẻ địch
      play('tuhu.earth'); shake(scene, 340, 0.013);
      for (const v of targets) {
        const { x, y } = v.center;
        for (let n = 0; n < 4; n++) { const a = n * 1.6 + rand(0, 0.8); jagged(scene, { x, y: y + 80 }, { x: x + Math.cos(a) * 130, y: y + 80 + Math.sin(a) * 60 }, 0x8a4aff, { hold: 300, fade: 300, jitter: 16, depth: 6 }); }
        for (let n = -3; n <= 3; n++) {
          const o = picture(scene, 'soul', x + n * 22, y + 150, 46 - Math.abs(n) * 5, 1700 - Math.abs(n)).setOrigin(0.5, 1).setAngle(n * 13), full = o.scaleY;
          o.scaleY = 0; scene.tweens.add({ targets: o, scaleY: full * 1.15, duration: 110, delay: Math.abs(n) * 14, ease: 'Back.out', onComplete: () => scene.time.delayedCall(170, () => fade(scene, o, 200)) });
        }
      }
      toss(scene, targets, 72, 190); await wait(scene, 100);
    } else { // Quy tông: ngân hà sụp về một điểm, hóa thành cự kiếm bổ xuống
      const g = props.galaxy; play('tuhu.fuse');
      scene.tweens.add({ targets: g, shut: 0.02, duration: 420, ease: 'Cubic.in' });
      await wait(scene, 340);
      const open = await hush(scene, 60, 0.9, 1655), halo = picture(scene, 'swordhalo', MID.x, 250, 700, 1690).setAlpha(0), size = halo.scale;
      g.list.forEach((q) => q.o.setVisible(false)); glow(scene, MID, 0xe6dcff, 620, 460, 1695);
      const s = picture(scene, 'voidsword', MID.x, 500, 225, 1720).setFlipY(true).setAlpha(0), full = s.scale;
      s.setScale(full * 1.5); scene.tweens.add({ targets: s, alpha: 1, duration: 160 });
      halo.setScale(size * 0.3); scene.tweens.add({ targets: halo, alpha: 0.9, scale: size, angle: 100, duration: 620, ease: 'Cubic.out' });
      await tween(scene, { targets: s, scale: full, duration: 360, ease: 'Cubic.out' });
      await wait(scene, 280); // cả trời đất nín thở
      await tween(scene, { targets: s, x: c.x, y: -420, duration: 170, ease: 'Cubic.in' });
      await tween(scene, { targets: s, y: c.y - 250, scale: full * 1.25, duration: 100, ease: 'Cubic.in' });
      open(); play('tuhu.ult'); flash(scene, 0xf0e8ff, 0.95, 420); shake(scene, 760, 0.026); toss(scene, targets, 60, 240);
      for (const [w, tint] of [[520, 0x8a4aff], [240, 0xe6dcff], [80, 0xffffff]]) { // vết nứt trời chạy dọc màn hình
        const b = scene.add.image(c.x, 640, 'glow').setTint(tint).setBlendMode('ADD').setDepth(1712).setDisplaySize(w, SIZE.h * 2.4);
        scene.tweens.add({ targets: b, scaleX: 0, alpha: 0, duration: 620, ease: 'Quad.in', onComplete: () => b.destroy() });
      }
      for (let n = 0; n < 12; n++) { const a = (n / 12) * 6.283 + rand(0, 0.3), r = rand(300, 560); jagged(scene, { x: c.x, y: c.y + 90 }, { x: c.x + Math.cos(a) * r, y: c.y + 90 + Math.sin(a) * r * 0.8 }, 0x8a4aff, { hold: 520, fade: 420, jitter: 30, width: 9, depth: 7 }); }
      for (const r of [260, 460, 700]) ring(scene, c, 0xb88aff, r, 640, 28);
      for (let n = 0; n < 40; n++) { const a = rand(0, 6.283), r = rand(320, 760), o = picture(scene, 'soul', c.x, c.y, rand(20, 42), 1718).setAngle(a * 57.3 + 90); tween(scene, { targets: o, x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r, alpha: 0, duration: rand(480, 820), ease: 'Cubic.out' }).then(() => o.destroy()); }
      tween(scene, { targets: halo, alpha: 0, scale: size * 1.8, duration: 420 }).then(() => halo.destroy());
      scene.tweens.add({ targets: s, alpha: 0, delay: 520, duration: 420, onComplete: () => s.destroy() });
    }
  },
};
