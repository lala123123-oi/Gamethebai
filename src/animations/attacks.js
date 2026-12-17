// Màn diễn đòn thường (basic) của từng tướng, kèm các động tác dùng chung. Chiêu chủ động nằm ở actives.js.
//   me: thẻ người ra đòn; targets: các thẻ bị nhắm tới
// Hàm kết thúc đúng lúc đòn chạm mục tiêu, sau đó battleAnimations mới hiện sát thương.
// Muốn thêm tướng mới thì thêm một mục cùng tên id. Không có thì dùng đòn mặc định.
import { play } from '../audio/sound.js';
import { wolfBow } from './stars.js';
import { burst, fadeOut, fly, glow, picture, ring, slash, splat, tween, wait } from './fx.js';

const rand = (a, b) => a + Math.random() * (b - a);
const all = (targets, fn) => Promise.all(targets.map(fn));
const heading = (a, b) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI + 90; // hình vẽ mũi nhọn hướng lên
const shake = (scene, power, dur = 130) => scene.cameras.main.shake(dur, power);

/* ---------- Động tác dùng chung ---------- */
// Lùi lấy đà rồi lao tới trước mục tiêu, để lại tàn ảnh
export async function dash(scene, me, x, y) {
  const { root, sprite } = me;
  root.setDepth(1400);
  await tween(scene, { targets: root, y: root.y - me.dir * 22, duration: 90, ease: 'Quad.out' });
  play('whoosh');
  scene.time.addEvent({ delay: 22, repeat: 8, callback: () => {
    const g = scene.add.image(root.x, root.y, sprite.texture.key).setDisplaySize(124, 124).setAlpha(0.55).setDepth(1390).setTint(me.color).setBlendMode('ADD');
    scene.tweens.add({ targets: g, alpha: 0, duration: 230, onComplete: () => g.destroy() });
  } });
  await tween(scene, { targets: root, x, y, duration: 190, ease: 'Cubic.in' });
}
const charge = (scene, me, t) => dash(scene, me, t.root.x, t.root.y - me.dir * 120);

// Đứng tại chỗ vận công
export async function gather(scene, me, tint, dur = 170) {
  glow(scene, me.center, tint, 260, dur + 160);
  await tween(scene, { targets: me.root, y: me.home.y + me.dir * 20, duration: dur, ease: 'Back.out' });
}

// Bắn một vật từ a tới b, đầu nhọn hướng theo đường bay
async function shoot(scene, key, a, b, { w = 30, dur = 200, tint = 0xffffff, bend = 0, spin = 0, delay = 0, keep = false } = {}) {
  if (delay) await wait(scene, delay);
  const o = picture(scene, key, a.x, a.y, w, 1650), m = { x: (a.x + b.x) / 2 + bend, y: (a.y + b.y) / 2 };
  const trail = scene.add.particles(0, 0, 'spark', { follow: o, lifespan: 240, frequency: 10, scale: { start: 0.8, end: 0 }, tint, blendMode: 'ADD' }).setDepth(1640);
  let last = a;
  o.angle = heading(a, bend ? m : b);
  await fly(scene, o, a, m, b, dur, (k) => {
    if (spin) o.angle += spin;
    else if (k && (o.x !== last.x || o.y !== last.y)) o.angle = heading(last, o);
    last = { x: o.x, y: o.y };
  });
  trail.stop(); scene.time.delayedCall(260, () => trail.destroy());
  if (keep) return o;
  o.destroy();
}

// Vung một món đồ nện xuống mục tiêu
async function smash(scene, key, c, side, w) {
  const h = picture(scene, key, c.x + side * 90, c.y + 66, w, 1750).setOrigin(0.5, 0.95).setAngle(side * 75);
  await tween(scene, { targets: h, angle: side * -32, duration: 130, ease: 'Cubic.in' });
  fadeOut(scene, h, 140);
}

// Dây thừng căng từ a tới b rồi tan
export function rope(scene, a, b, hold = 220) {
  const g = scene.add.graphics().setDepth(1630);
  g.lineStyle(8, 0x1b1215).lineBetween(a.x, a.y, b.x, b.y).lineStyle(4, 0xe0d4b0).lineBetween(a.x, a.y, b.x, b.y);
  scene.tweens.add({ targets: g, alpha: 0, delay: hold, duration: 200, onComplete: () => g.destroy() });
}

// Bóng mờ của kiếm khách để lại rồi tan
export function ghost(scene, { x, y }, alpha = 0.6, w = 150) {
  const g = picture(scene, 'ghost', x, y, w, 1395).setTint(0x8ac0ff).setAlpha(alpha);
  scene.tweens.add({ targets: g, alpha: 0, y: y - 30, scale: g.scale * 1.15, duration: 460, onComplete: () => g.destroy() });
}
// Vệt sáng thẳng tắp từ a tới b
export function streak(scene, a, b, width = 10, dur = 260, [wide, core] = [0x3a7aff, 0x9ad0ff]) {
  const g = scene.add.graphics().setDepth(1680).setBlendMode('ADD');
  for (const [w, c, o] of [[width * 3, wide, 0.35], [width, core, 0.9], [width * 0.35, 0xffffff, 1]]) g.lineStyle(w, c, o).lineBetween(a.x, a.y, b.x, b.y);
  scene.tweens.add({ targets: g, alpha: 0, duration: dur, onComplete: () => g.destroy() });
}

export const muzzle = (me) => ({ x: me.center.x, y: me.center.y + me.dir * 60 });

// Vết rách rực lửa trên nền sân. hold = 0 thì để nguyên, người gọi tự dọn
export function rip(scene, { x, y }, angle, w, hold = 260, depth = 1480) {
  const o = picture(scene, 'gash', x, y, w, depth).setAngle(angle), full = o.scaleX;
  o.scaleX = 0;
  scene.tweens.add({ targets: o, scaleX: full, duration: 80, ease: 'Cubic.out' });
  if (hold) scene.time.delayedCall(hold, () => fadeOut(scene, o, 240));
  return o;
}

/* ---------- Từng tướng ---------- */
export const ATTACKS = {
  // Dựng kiếm trước mặt rồi hạ xuống một lần, kiếm khí trăng khuyết trượt tới
  diettuyet: {
    async basic(scene, { me, targets: [t] }) {
      const a = me.center, c = t.center, s = picture(scene, 'frostblade', a.x, a.y + 70, 48, 1690).setOrigin(0.5, 0.95).setAlpha(0);
      glow(scene, a, 0x5ac8ff, 240, 360);
      await tween(scene, { targets: s, alpha: 1, y: a.y + 40, duration: 150, ease: 'Cubic.out' });
      play('diettuyet.basic'); scene.tweens.add({ targets: s, angle: me.dir < 0 ? 100 : 200, duration: 130, ease: 'Cubic.in' });
      await wait(scene, 80);
      const m = picture(scene, 'moonwave', a.x, a.y + me.dir * 60, 120, 1700).setAngle(heading(a, c) + 45), k = m.scale;
      const tail = scene.add.particles(0, 0, 'fx-icepetal', { follow: m, lifespan: 420, frequency: 14, speed: { min: 10, max: 70 }, scale: { start: 0.4, end: 0 }, rotate: { min: 0, max: 360 } }).setDepth(1690);
      await tween(scene, { targets: m, x: c.x, y: c.y, scale: k * 1.5, duration: 170, ease: 'Quad.in' });
      tail.stop(); scene.time.delayedCall(440, () => tail.destroy());
      slash(scene, c, heading(a, c), 0x5ac8ff, { size: 330, width: 26, bow: 70 }); burst(scene, c, 0xd8f6ff, 12);
      tween(scene, { targets: m, x: c.x + (c.x - a.x) * 0.25, y: c.y + me.dir * 120, alpha: 0, duration: 200 }).then(() => m.destroy()); fadeOut(scene, s, 160);
    },
  },

  // Vuốt quỷ bốc lửa cào một phát, bốn vệt cháy song song
  phanthien: {
    async basic(scene, { me, targets: [t] }) {
      await charge(scene, me, t);
      const c = t.center; play('phanthien.basic');
      for (let i = 0; i < 4; i++) {
        const d = (i - 1.5) * 34, p = { x: c.x + d, y: c.y + d * 0.5 };
        scene.time.delayedCall(i * 26, () => { slash(scene, p, 118, 0xe81a1a, { size: 330 - Math.abs(d), width: 30, bow: 46, dur: 340 }); slash(scene, p, 118, 0xffb060, { size: 290 - Math.abs(d), width: 9, bow: 46, dur: 360 }); rip(scene, p, 112, 210, 260).setTint(0xff6a9a); });
      }
      await wait(scene, 120);
      for (let i = 0; i < 7; i++) { const o = picture(scene, 'hellflame', c.x + (i - 3) * 22, c.y + 70, rand(34, 60), 1710).setOrigin(0.5, 1); scene.tweens.add({ targets: o, y: o.y - rand(60, 130), scaleY: o.scaleY * 1.5, alpha: 0, duration: rand(320, 520), onComplete: () => o.destroy() }); }
      shake(scene, 0.01); burst(scene, c, [0xff2a2a, 0xffa040], 24, 1.4);
    },
  },

  // Chùy chuông đồng
  thietson: {
    async basic(scene, { me, targets: [t] }) {
      await charge(scene, me, t);
      await smash(scene, 'bell', t.center, 1, 130);
      play('thietson.basic'); shake(scene, 0.006); ring(scene, t.center, 0xffc878, 130, 320);
    },
  },

  // Cung đầu sói: kéo căng rồi một mũi tên sao bay thẳng, sao nổ ở chỗ trúng
  thienlang: {
    async basic(scene, { me, targets: [t] }) {
      const a = muzzle(me), b = wolfBow(scene, a.x, a.y, 150, 1660); b.angle = heading(a, t.center); b.alpha = 1; b.draw();
      glow(scene, a, 0xffd45a, 220, 320); await b.to({ pull: 1 }, 190);
      b.loaded = false; play('thienlang.basic'); b.to({ pull: 0 }, 70, 'Back.out');
      await shoot(scene, 'stararrow', b.at(0, 40), t.center, { w: 34, dur: 150, tint: 0xffd45a });
      const s = picture(scene, 'star', t.center.x, t.center.y, 170, 1700).setBlendMode('ADD').setTint(0xfff0b0); scene.tweens.add({ targets: s, angle: 45, scale: s.scale * 1.5, alpha: 0, duration: 300, onComplete: () => s.destroy() });
      burst(scene, t.center, 0xffd45a, 14); b.drop();
    },
  },

  // Ô sắt cơ quan
  thienco: {
    async basic(scene, { me, targets: [t] }) {
      const a = muzzle(me), o = picture(scene, 'umbrella', a.x, a.y, 150, 1660), full = o.scale;
      o.setScale(full * 0.2); play('thienco.basic');
      await tween(scene, { targets: o, scale: full, angle: 220, duration: 190, ease: 'Back.out' });
      scene.tweens.add({ targets: o, angle: '+=260', duration: 420 });
      await Promise.all(Array.from({ length: 6 }, (_, i) => shoot(scene, 'needle', { x: a.x + (i - 2.5) * 22, y: a.y }, { x: t.center.x + (i - 2.5) * 12, y: t.center.y + rand(-26, 26) }, { w: 17, dur: 170, tint: 0x6affd0, delay: i * 24 })));
      ring(scene, t.center, 0x8affd8, 110, 280); fadeOut(scene, o, 200);
    },
  },

  // Kiếm Võ Đang: ba nhát liền tay, thái cực xoay
  vanhac: {
    async basic(scene, { me, targets: [t] }) {
      await charge(scene, me, t);
      for (const [angle, size] of [[-35, 240], [35, 240], [90, 300]]) {
        play('vanhac.basic');
        slash(scene, t.center, angle, 0x4ac8ff, { size, width: 22 }); burst(scene, t.center, 0xa8ecff, 8);
        await wait(scene, 75);
      }
    },
  },

  // Phất trần: mềm mà nặng
  thanhhuyen: {
    async basic(scene, { me, targets: [t] }) {
      await gather(scene, me, 0xdcecff); play('thanhhuyen.basic');
      const w = picture(scene, 'whisk', t.center.x + 80, t.center.y + 90, 100, 1700).setOrigin(0.5, 0.95).setAngle(60), o = picture(scene, 'taiji', t.center.x, t.center.y, 170, 1490).setAlpha(0);
      scene.tweens.add({ targets: o, alpha: 0.85, angle: 200, duration: 420 });
      await tween(scene, { targets: w, angle: -64, duration: 260, ease: 'Sine.inOut' });
      slash(scene, t.center, -20, 0xdcecff, { size: 330, bow: 80, width: 40, dur: 340 }); ring(scene, t.center, 0xffffff, 140, 360);
      fadeOut(scene, [w, o], 260);
    },
  },

  // Tử Hư: kiếm tự bay, còn kiếm khí thì không ai thấy
  tuhu: {
    // Một thanh kiếm ảnh xuyên qua địch rồi lượn vòng về
    async basic(scene, { me, targets: [t] }) {
      const c = t.center, s = picture(scene, 'soul', me.center.x + 70, me.center.y + 30, 44, 1690).setAlpha(0), far = { x: c.x + (c.x - me.center.x) * 0.2, y: c.y + me.dir * 150 };
      const tail = scene.add.particles(0, 0, 'spark', { follow: s, lifespan: 320, frequency: 8, scale: { start: 1.2, end: 0 }, tint: [0x8a4aff, 0xe6dcff], blendMode: 'ADD' }).setDepth(1680);
      glow(scene, me.center, 0x8a4aff, 260, 360);
      await tween(scene, { targets: s, alpha: 1, y: me.center.y - 40, angle: heading(s, far), duration: 190, ease: 'Back.out' });
      play('tuhu.basic');
      await tween(scene, { targets: s, x: far.x, y: far.y, duration: 150, ease: 'Cubic.in' });
      slash(scene, c, heading(me.center, c) - 90, 0x8a4aff, { size: 420, bow: 10, width: 24, dur: 320 }); slash(scene, c, heading(me.center, c) - 90, 0xffffff, { size: 460, bow: 10, width: 8, dur: 360 });
      let last = { x: s.x, y: s.y };
      fly(scene, s, last, { x: far.x + 320, y: (far.y + me.center.y) / 2 }, me.center, 420, () => { if (s.x !== last.x || s.y !== last.y) s.angle = heading(last, s); last = { x: s.x, y: s.y }; }).then(() => { s.destroy(); tail.stop(); scene.time.delayedCall(340, () => tail.destroy()); });
    },
  },

  // Ảnh Nguyệt Kiếm: người là bóng, chỉ thấy vệt sáng
  langtieu: {
    async basic(scene, { me, targets: [t] }) {
      const from = { ...me.center }, back = { x: t.root.x, y: t.root.y + me.dir * 112 };
      ghost(scene, from, 0.6); await tween(scene, { targets: me.root, alpha: 0, duration: 110 });
      play('langtieu.basic'); streak(scene, from, { x: back.x, y: back.y });
      await wait(scene, 70);
      me.root.setPosition(back.x, back.y).setDepth(1400); scene.tweens.add({ targets: me.root, alpha: 1, duration: 120 });
      slash(scene, t.center, -64, 0x5a9aff, { size: 440, bow: 16, width: 20, dur: 320 }); slash(scene, t.center, -64, 0xffffff, { size: 520, bow: 16, width: 8, dur: 360 });
      await wait(scene, 110);
    },
  },

  // Kiếm mực: tan thành vệt mực rồi hiện ra sau lưng địch
  macanh: {
    async basic(scene, { me, targets: [t] }) {
      splat(scene, me.center, 130); play('whoosh');
      me.root.setAlpha(0);
      await wait(scene, 150);
      me.root.setPosition(t.root.x, t.root.y - me.dir * 120).setAlpha(1).setDepth(1400);
      play('macanh.basic');
      slash(scene, t.center, -38, 0x0c090c, { size: 340, width: 34, dur: 300, ink: true });
      slash(scene, t.center, 38, 0xd04050, { size: 300, width: 18, dur: 280 });
      await wait(scene, 80);
    },
  },

  // Người nhòe đi, chẳng ai thấy châm rời tay: ba mũi từ ba hướng hiện ra ngay sát địch
  voanh: {
    async basic(scene, { me, targets: [t] }) {
      for (const dx of [-70, 0, 70]) { const o = picture(scene, 'ghost', me.center.x, me.center.y, 140, 1395).setTint(0x8a3ae0).setAlpha(0.6); tween(scene, { targets: o, x: o.x + dx, alpha: 0, duration: 420, ease: 'Cubic.out' }).then(() => o.destroy()); }
      scene.tweens.add({ targets: me.root, alpha: 0.15, duration: 120, yoyo: true, hold: 260 }); play('voanh.basic');
      await wait(scene, 130);
      await Promise.all([-2.5, -0.6, 1.4].map((a, i) => shoot(scene, 'soulneedle', { x: t.center.x + Math.cos(a) * 250, y: t.center.y + Math.sin(a) * 250 }, t.center, { w: 24, dur: 110, delay: i * 30 })));
      ring(scene, t.center, 0x9aff2a, 130, 300); burst(scene, t.center, [0x9aff2a, 0xa03aff], 12);
      const s = picture(scene, 'skull', t.center.x, t.center.y, 80, 1710).setTint(0xb8ff4a).setAlpha(0.9); tween(scene, { targets: s, y: s.y - 90, scale: s.scale * 1.8, alpha: 0, duration: 520 }).then(() => s.destroy());
    },
  },

  // Cánh sen
  honglien: {
    async basic(scene, { me, targets: [t] }) {
      await gather(scene, me, 0xff8aa8); play('honglien.basic');
      await Promise.all(Array.from({ length: 5 }, (_, i) => shoot(scene, 'petal', muzzle(me), t.center, { w: 48, dur: 250, tint: 0xff9ab4, bend: (i - 2) * 90, delay: i * 28, spin: 16 })));
      slash(scene, t.center, 25, 0xff8aa8, { size: 280, width: 24 });
    },
  },

  // Lao săn cá có dây
  kinhngu: {
    async basic(scene, { me, targets: [t] }) {
      await tween(scene, { targets: me.root, y: me.home.y - me.dir * 24, duration: 150, ease: 'Quad.out' });
      play('kinhngu.basic');
      scene.tweens.add({ targets: me.root, y: me.home.y + me.dir * 26, duration: 90 });
      const h = await shoot(scene, 'harpoon', muzzle(me), t.center, { w: 46, dur: 170, tint: 0x9ae0ff, keep: true });
      rope(scene, muzzle(me), t.center, 60); burst(scene, t.center, 0x9ae0ff, 14);
      fadeOut(scene, h, 220);
    },
  },

  // Chưởng đồng và trống trận
  dongnhan: {
    async basic(scene, { me, targets: [t] }) {
      await charge(scene, me, t);
      const p = picture(scene, 'palm', t.center.x, t.center.y - me.dir * 90, 80, 1700).setFlipY(me.dir > 0).setAlpha(0.3), full = p.scale;
      await tween(scene, { targets: p, y: t.center.y, scale: full * 1.7, alpha: 1, duration: 140, ease: 'Cubic.in' });
      play('dongnhan.basic'); shake(scene, 0.007); ring(scene, t.center, 0xffcf60, 140, 320, 14);
      fadeOut(scene, p, 260);
    },
  },

  // Song búa
  bachhoa: {
    async basic(scene, { me, targets: [t] }) {
      await charge(scene, me, t);
      await smash(scene, 'hammer', t.center, -1, 110);
      play('bachhoa.basic'); burst(scene, t.center, 0xffb04a, 14);
      await smash(scene, 'hammer', t.center, 1, 130);
      play('bachhoa.basic'); shake(scene, 0.007); burst(scene, t.center, 0xffb04a, 24, 1.3);
    },
  },

  // Song kiếm ánh trăng
  nguyettam: {
    async basic(scene, { me, targets: [t] }) {
      await charge(scene, me, t);
      const c = t.center;
      for (const side of [1, -1]) {
        const s = picture(scene, 'icesword', c.x + side * 76, c.y + 80, 44, 1740).setOrigin(0.5, 0.95).setAngle(side * 78);
        play('nguyettam.basic'); scene.tweens.add({ targets: s, angle: side * -58, duration: 120, ease: 'Cubic.in' });
        await wait(scene, 85);
        slash(scene, c, side * 42, 0x4ac0f8, { size: 340, width: 26, bow: 60 }); slash(scene, c, side * 42, 0xffffff, { size: 300, width: 9, bow: 60 });
        burst(scene, c, 0xd8f8ff, 10); fadeOut(scene, s, 160);
      }
      await wait(scene, 60);
    },
  },

  // Sáo ngọc và bướm linh
  tinhtam: {
    async basic(scene, { me, targets: [t] }) {
      await gather(scene, me, 0x8affc0); play('tinhtam.basic');
      const f = picture(scene, 'flute', me.center.x, me.center.y - 20, 190, 1660).setAngle(-12);
      ring(scene, me.center, 0x8affc0, 130, 360, 8);
      await Promise.all([-160, -50, 60, 170].map((bend, i) => shoot(scene, 'jadefly', muzzle(me), t.center, { w: 48, dur: 300, tint: 0x8affc0, bend, delay: i * 45 })));
      ring(scene, t.center, 0x4ae0a0, 130, 320); fadeOut(scene, f, 200);
    },
  },

  // Thiên Ma Đao, hỏa luân lăn qua cả cột
  daminh: {
    async basic(scene, { me, targets: [t] }) {
      await charge(scene, me, t);
      const c = t.center, d = picture(scene, 'mablade', c.x + 90, c.y + 90, 100, 1740).setOrigin(0.45, 0.95).setFlipX(true).setAngle(96);
      play('daminh.basic');
      await tween(scene, { targets: d, angle: -60, duration: 170, ease: 'Cubic.in' });
      [[0xff3a12, 400, 44, 70], [0xffb040, 340, 20, 80], [0x14060a, 300, 12, 60]].forEach(([tint, size, width, bow]) => slash(scene, c, 42, tint, { size, width, bow, ink: tint === 0x14060a, dur: 320 }));
      burst(scene, c, [0xff3a12, 0xffb040], 26, 1.4); shake(scene, 0.009); fadeOut(scene, d, 200);
    },
  },

  // Quạt lông phượng
  hoalinh: {
    async basic(scene, { me, targets: [t] }) {
      const a = muzzle(me), f = picture(scene, 'fan', a.x, a.y, 190, 1660).setOrigin(0.5, 0.9).setAngle(me.dir < 0 ? -50 : 130);
      play('hoalinh.basic'); await tween(scene, { targets: f, angle: `+=${100}`, duration: 190, ease: 'Sine.inOut' });
      await Promise.all(Array.from({ length: 5 }, (_, i) => shoot(scene, 'phfeather', { x: a.x + (i - 2) * 34, y: a.y }, { x: t.center.x + (i - 2) * 12, y: t.center.y }, { w: 24, dur: 210, tint: 0xff8a2a, bend: (i - 2) * 60, delay: i * 24 })));
      burst(scene, t.center, [0xff6a1a, 0xffd860], 18, 1.2); fadeOut(scene, f, 200);
    },
  },

  // Cuồng đao: nặng, thô, chém là rách cả nền
  xichhuyet: {
    async basic(scene, { me, targets: [t] }) {
      await charge(scene, me, t);
      const c = t.center, d = picture(scene, 'bigblade', c.x - 80, c.y + 100, 120, 1740).setOrigin(0.5, 0.95).setAngle(-100);
      play('xichhuyet.basic');
      await tween(scene, { targets: d, angle: 48, duration: 190, ease: 'Cubic.in' });
      slash(scene, c, -36, 0xe00c18, { size: 420, width: 50, bow: 40 }); slash(scene, c, -36, 0xff7a2a, { size: 360, width: 16, bow: 40 });
      rip(scene, c, -36, 300); shake(scene, 0.011); burst(scene, c, [0xe00c18, 0xff7a2a], 26, 1.4); fadeOut(scene, d, 190);
    },
  },
};
