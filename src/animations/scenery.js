// Cảnh nền khi dùng tuyệt kỹ: mỗi tướng một khung cảnh riêng, thay cho sân đấu trong vài giây.
//   SCENERY[id].open(k): dựng cảnh. k là bộ đồ nghề do stage() tạo, mọi thứ thêm qua k đều tự dọn khi đóng cảnh.
//   SCENERY[id].land(scene, v, color): đòn kết trên từng mục tiêu. Không có thì dùng cột sáng.
// Muốn đổi cảnh thì sửa ở đây; hình nằm trong assets/sceneArt.js.
import { SIZE, TOP } from '../config.js';
import { gallop } from './stars.js';
import { burst, flash, jagged, picture, ring, slash, splat } from './fx.js';

const MID = { x: SIZE.w / 2, y: 558 };
const rand = (a, b) => a + Math.random() * (b - a);

function stage(scene, me, targets) {
  const props = [], clouds = [], timers = [];
  const keep = (o) => { props.push(o); return o; };
  return {
    scene, me, targets,
    // Bầu trời chuyển màu từ trên xuống dưới
    sky(top, bottom, alpha = 0.94) {
      const g = keep(scene.add.graphics().setDepth(2).setAlpha(0));
      g.fillGradientStyle(top, top, bottom, bottom, 1).fillRect(-40, TOP - 40, SIZE.w + 80, SIZE.h + 80);
      scene.tweens.add({ targets: g, alpha, duration: 220 });
    },
    // Vật trong cảnh. from: trạng thái lúc mới hiện; move: chuyển động tiếp theo
    art(key, x, y, width, { depth = 3, alpha = 1, tint, add, flip, origin, angle = 0, delay = 0, dur = 420, ease = 'Back.out', from = {}, move } = {}) {
      const o = keep(picture(scene, key, x, y, width, depth)).setAngle(angle).setFlipX(!!flip);
      if (origin) o.setOrigin(...origin);
      if (tint !== undefined) o.setTint(tint);
      if (add) o.setBlendMode('ADD');
      const { grow = 1, growY = grow, ...start } = from, to = { scaleX: o.scaleX, scaleY: o.scaleY };
      for (const p of Object.keys(start)) to[p] = o[p];
      o.setScale(o.scaleX * grow, o.scaleY * growY).setAlpha(0);
      Object.assign(o, start);
      scene.tweens.add({ targets: o, alpha, duration: Math.min(220, dur), delay });
      scene.tweens.add({ targets: o, ...to, duration: dur, delay, ease, onComplete: () => { if (move && o.active) scene.tweens.add({ targets: o, ...move }); } });
      return o;
    },
    // Hạt rơi hoặc bay khắp màn hình
    weather(key, cfg, depth = 1580) {
      const p = scene.add.particles(0, 0, key, { x: { min: -40, max: SIZE.w + 40 }, y: TOP - 40, lifespan: 1600, frequency: 40, ...cfg }).setDepth(depth);
      clouds.push(p);
      return p;
    },
    every(ms, fn) { fn(); timers.push(scene.time.addEvent({ delay: ms, loop: true, callback: fn })); },
    after(ms, fn) { timers.push(scene.time.delayedCall(ms, fn)); },
    close() {
      timers.forEach((t) => t.remove());
      clouds.forEach((p) => p.stop());
      scene.time.delayedCall(1700, () => clouds.forEach((p) => p.destroy()));
      scene.tweens.add({ targets: props, alpha: 0, duration: 380, onComplete: () => props.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); }) });
    },
  };
}

const spinning = { start: 0, end: 360, random: true };
const turn = (angle, duration = 5000) => ({ angle: `+=${angle}`, duration });

export const SCENERY = {
  // Thảo nguyên đêm: trăng lớn, bản đồ sao quay chậm, bầy sói sao chạy dọc chân trời
  thienlang: {
    open(k) {
      k.sky(0x01041a, 0x27408c, 1);
      k.art('moon', MID.x, 300, 520, { tint: 0xffe6a0, alpha: 0.5, from: { y: 520 }, dur: 520, ease: 'Cubic.out' });
      k.art('starmap', MID.x, 300, 900, { add: true, alpha: 0.34, from: { grow: 0.3, angle: -80 }, dur: 620, ease: 'Cubic.out', move: turn(60, 5000) });
      [[700, 0x16245a, 0], [880, 0x0c1536, 1]].forEach(([y, tint, flip], i) => k.art('peaks', MID.x, y, 1000, { depth: 3.2 + i, tint, flip, from: { y: y + 380 }, dur: 460, delay: i * 70, ease: 'Cubic.out' }));
      const pack = Array.from({ length: 12 }, (_, i) => Object.assign(k.art('starwolf', -200, 800, 120 + (i % 4) * 34, { depth: 4.5 + (i % 4) * 0.1, alpha: 0.9, dur: 60 }), { u: i * 94 + rand(0, 40), lane: i % 4 }));
      const size = pack.map((o, i) => (120 + (i % 4) * 34) / o.width);
      let t = 0; k.every(16, () => { t += 0.016; pack.forEach((o, i) => { if (o.active) gallop(o, ((o.u + t * (330 + o.lane * 70)) % 1120) - 200, 800 + o.lane * 62, t * 11 + i, 1, size[i], 16); }); });
      k.weather('fx-star', { y: { min: -20, max: 620 }, lifespan: 1500, frequency: 40, scale: { start: 0.3, end: 0 }, tint: [0xffffff, 0xffe08a, 0x9ab8ff], blendMode: 'ADD', advance: 1400 }, 3.1);
    },
    // Năm mũi tên cắm chéo quanh thẻ, mỗi mũi nổ một ngôi sao
    land(scene, v) {
      for (let i = 0; i < 5; i++) scene.time.delayedCall(i * 34, () => {
        const a = (i - 2) * 24, r = a / 57.3, q = { x: v.center.x + (i - 2) * 20, y: v.center.y + rand(-34, 34) }, o = picture(scene, 'stararrow', q.x + Math.sin(r) * 560, q.y - Math.cos(r) * 560, 34, 1710).setAngle(a + 180);
        scene.tweens.add({ targets: o, ...q, duration: 110, ease: 'Quad.in', onComplete: () => { burst(scene, q, 0xffd45a, 7); const s = picture(scene, 'star', q.x, q.y, 150, 1712).setBlendMode('ADD'); scene.tweens.add({ targets: s, angle: 60, scale: s.scale * 1.4, alpha: 0, duration: 280, onComplete: () => s.destroy() }); scene.tweens.add({ targets: o, alpha: 0, delay: 240, duration: 200, onComplete: () => o.destroy() }); } });
      });
      ring(scene, v.center, 0xffd45a, 210, 460, 16);
    },
  },

  // Nghĩa địa sư môn giữa đêm bão tuyết, mặt hồ chín sen băng dưới chân
  diettuyet: {
    open(k) {
      k.sky(0x020818, 0x4a7ab0, 1);
      k.art('moon', 560, 190, 260, { tint: 0xd8f0ff, alpha: 0.9, from: { y: 420 }, dur: 520, ease: 'Cubic.out' });
      k.art('snowgraves', MID.x, 360, 900, { tint: 0x8aa8cc, from: { y: 620 }, dur: 480, ease: 'Cubic.out' });
      k.art('ninelotus', MID.x, MID.y + 60, 860, { depth: 4, alpha: 0.5, from: { grow: 0.2, angle: -90 }, dur: 620, ease: 'Cubic.out', move: turn(40, 4000) });
      k.art('snowgraves', MID.x, 1080, 1060, { depth: 5, flip: true, from: { y: 1420 }, dur: 480, delay: 80, ease: 'Cubic.out' });
      [[160, 520, 0], [560, 860, 1]].forEach(([x, y, flip]) => k.art('mist', x, y, 900, { depth: 5, flip, tint: 0xb8d8f0, alpha: 0.4, from: { x: flip ? 1000 : -300 }, dur: 500, ease: 'Cubic.out', move: { x: flip ? 160 : 560, duration: 3600 } }));
      k.weather('spark', { x: { min: 0, max: SIZE.w + 420 }, speedX: { min: -520, max: -300 }, speedY: { min: 460, max: 820 }, lifespan: 2200, frequency: 8, quantity: 2, scale: { min: 0.25, max: 0.8 }, tint: [0xffffff, 0xc8e8ff], advance: 1800 });
      k.weather('fx-icepetal', { x: { min: 0, max: SIZE.w + 300 }, speedX: { min: -260, max: -120 }, speedY: { min: 180, max: 380 }, lifespan: 3600, frequency: 70, scale: { min: 0.16, max: 0.46 }, rotate: spinning, advance: 2400 });
    },
  },

  // Đáy Cửu U: chín ngọn ma hỏa quay giữa trời, biển lửa đỏ tím dâng từng lớp. Ma Thần nằm trong ultimates.js
  phanthien: {
    open(k) {
      k.sky(0x030006, 0x5a0424, 1);
      k.art('ninefires', MID.x, 400, 800, { alpha: 0.75, from: { grow: 0.15, angle: 160 }, dur: 640, ease: 'Cubic.out', move: turn(-120, 5000) });
      [[520, 4, 0x6a2a6a, 80], [760, 4, 0xa03a4a, -100], [980, 7, 0xf06a5a, 110], [1150, 7, 0xff9a80, -90]].forEach(([y, depth, tint, dx], i) => k.art('firesea', MID.x, y, 1080, { depth, tint, flip: i % 2, delay: i * 50, from: { y: y + 300 }, ease: 'Cubic.out', move: { x: `+=${dx}`, scaleY: '*=1.2', duration: 440, yoyo: true, repeat: -1, ease: 'Sine.inOut' } }));
      k.weather('fx-hellflame', { y: 1240, speedY: { min: -520, max: -220 }, speedX: { min: -50, max: 50 }, lifespan: 2300, frequency: 46, scale: { start: 0.55, end: 0.05 }, alpha: { start: 0.9, end: 0 } }, 8);
      k.weather('spark', { y: { min: 400, max: 1200 }, speedY: { min: -620, max: -240 }, speedX: { min: -90, max: 90 }, lifespan: 1400, frequency: 14, scale: { start: 1.2, end: 0 }, tint: [0xff2a2a, 0xffa040, 0xb050ff], blendMode: 'ADD' });
    },
    // Trụ ma hỏa phụt lên dưới từng địch
    land(scene, v) {
      for (let i = 0; i < 7; i++) {
        const o = picture(scene, 'hellflame', v.center.x + (i - 3) * 24, v.center.y + 96, 96 - Math.abs(i - 3) * 14, 1625 - Math.abs(i - 3)).setOrigin(0.5, 1).setFlipX(i % 2 > 0), tall = o.scaleY;
        o.scaleY = 0;
        scene.tweens.add({ targets: o, scaleY: tall * (2.9 - Math.abs(i - 3) * 0.5), delay: Math.abs(i - 3) * 22, duration: 150, ease: 'Back.out', onComplete: () => scene.tweens.add({ targets: o, scaleY: tall * 3.4, alpha: 0, delay: 180, duration: 320, onComplete: () => o.destroy() }) });
      }
    },
  },

  // Núi lửa trồi lên giữa sân, đá nóng rơi như mưa
  thietson: {
    open(k) {
      k.sky(0x1c0606, 0x8a2408);
      k.art('volcano', MID.x, 660, 1000, { from: { y: 980 }, dur: 460, ease: 'Cubic.out' });
      k.weather('fx-rock', { speedY: { min: 520, max: 820 }, speedX: { min: -90, max: 90 }, lifespan: 1700, frequency: 70, scale: { min: 0.2, max: 0.6 }, rotate: spinning });
      k.weather('spark', { x: { min: 270, max: 450 }, y: 520, speedY: { min: -760, max: -380 }, speedX: { min: -260, max: 260 }, gravityY: 900, lifespan: 1300, frequency: 10, quantity: 2, scale: { start: 1.6, end: 0.2 }, tint: [0xffd24a, 0xff7a1a, 0xff3a0a], blendMode: 'ADD' }, 1390);
      k.scene.cameras.main.shake(460, 0.007);
    },
    land(scene, v) {
      for (let i = 0; i < 5; i++) jagged(scene, { x: v.center.x, y: v.center.y + 60 }, { x: v.center.x + rand(-130, 130), y: v.center.y + rand(60, 150) }, 0xff5a12, { hold: 260, fade: 300, jitter: 18, depth: 1430 });
      burst(scene, { x: v.center.x, y: v.center.y + 50 }, [0xffd24a, 0xff5a12], 26, 1.5);
    },
  },

  // Lông công thép xòe kín sân, hoa lê rơi. Chiếc ô ở giữa nằm trong ultimates.js
  thienco: {
    open(k) {
      k.sky(0x010a10, 0x08403e);
      k.art('rays', MID.x, MID.y, 1500, { tint: 0xfff0a8, add: true, alpha: 0.22, move: turn(70, 3000) });
      for (let i = 0; i < 18; i++) {
        const a = (i * Math.PI) / 9;
        k.art('plume', MID.x + Math.sin(a) * 300, MID.y - Math.cos(a) * 300, 130, { tint: 0x6a9a9c, angle: i * 20, delay: i * 22, from: { x: MID.x, y: MID.y, grow: 0.2 }, dur: 380, move: { x: MID.x + Math.sin(a) * 330, y: MID.y - Math.cos(a) * 330, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.inOut' } });
      }
      k.weather('fx-pear', { speedY: { min: 160, max: 340 }, speedX: { min: -120, max: 60 }, lifespan: 3000, frequency: 55, scale: { min: 0.25, max: 0.6 }, rotate: spinning, advance: 1600 });
    },
    // Kim trút thẳng từ trời xuống
    land(scene, v) {
      for (let i = 0; i < 8; i++) scene.time.delayedCall(i * 26, () => {
        const x = v.center.x + rand(-60, 60), o = picture(scene, 'needle', x, v.center.y - 520, 20, 1710).setFlipY(true);
        scene.tweens.add({ targets: o, y: v.center.y + rand(-40, 70), duration: 120, ease: 'Quad.in', onComplete: () => { burst(scene, o, 0x8affd8, 5, 0.8); scene.tweens.add({ targets: o, alpha: 0, delay: 180, duration: 200, onComplete: () => o.destroy() }); } });
      });
      ring(scene, v.center, 0x1ee0a8, 200, 520, 18);
    },
  },

  // Đàn kiếm và trận bát quái Võ Đang
  vanhac: {
    open(k) {
      k.sky(0x02101f, 0x0e5f86);
      k.art('rays', MID.x, MID.y, 1500, { tint: 0xd8f8ff, add: true, alpha: 0.28, move: turn(80, 3000) });
      [[900, 0x2ab8ff, 120], [560, 0xd8f8ff, -170]].forEach(([w, tint, a]) => k.art('array', MID.x, MID.y, w, { depth: 4, tint, add: true, alpha: 0.75, from: { grow: 0.3 }, move: turn(a, 3000) }));
      k.weather('fx-blade', { y: { min: 200, max: 1180 }, speedY: { min: -620, max: -300 }, frequency: 34, lifespan: 1000, scale: { start: 0.7, end: 0.2 }, alpha: { start: 1, end: 0 } });
    },
  },

  // Trời chia đôi: trên là ngày, dưới là đêm, hai dải khí đuổi nhau
  thanhhuyen: {
    open(k) {
      k.sky(0xd4e2ec, 0x060b1a, 1);
      k.art('flow', MID.x, MID.y, 1180, { alpha: 0.75, from: { grow: 0.4, angle: 160 }, dur: 620, ease: 'Cubic.out', move: turn(-150, 2600) });
      [[110, 150, 300, 0], [620, 220, 340, 1], [330, 60, 280, 0]].forEach(([x, y, w, flip], i) => k.art('mist', x, y, w, { depth: 4, flip, alpha: 0.85, delay: i * 60, from: { x: x + (flip ? 300 : -300) }, ease: 'Cubic.out', move: { x: `+=${flip ? -70 : 70}`, duration: 2600 } }));
      for (let i = 0; i < 16; i++) k.art('star', rand(10, 710), rand(700, 1170), rand(10, 24), { tint: 0xcfe4ff, add: true, delay: i * 14, move: { alpha: 0.2, duration: rand(250, 600), yoyo: true, repeat: -1 } });
      k.weather('fx-fish', { speedY: { min: 120, max: 260 }, speedX: { min: -80, max: 80 }, lifespan: 2800, frequency: 110, scale: { min: 0.25, max: 0.6 }, tint: [0xffffff, 0x10182c], rotate: spinning, advance: 1400 });
    },
    // Ấn Thái Cực đóng xuống từng địch rồi xoay ngược
    land(scene, v) {
      const o = picture(scene, 'taiji', v.center.x, v.center.y, 210, 1640), full = o.scale;
      o.setScale(full * 1.8).setAlpha(0);
      scene.tweens.add({ targets: o, scale: full, alpha: 0.95, duration: 130, ease: 'Cubic.in' });
      scene.tweens.add({ targets: o, angle: -300, duration: 620 });
      scene.tweens.add({ targets: o, alpha: 0, scale: full * 1.3, delay: 380, duration: 240, onComplete: () => o.destroy() });
      ring(scene, v.center, 0xffffff, 210, 480, 18);
    },
  },

  // Kiếm trủng giữa hư không: gò kiếm hai bên đường chân trời, mọi thanh kiếm đang rời đất bay lên
  tuhu: {
    open(k) {
      k.sky(0x05020f, 0x3a1a86, 1);
      for (let i = 0; i < 26; i++) k.art('star', rand(10, 710), rand(20, 900), rand(6, 20), { tint: 0xd8c8ff, add: true, delay: i * 10, move: { alpha: 0.15, duration: rand(250, 700), yoyo: true, repeat: -1 } });
      [[140, 190, 760, 0, 0x5a2ac0], [600, 420, 720, 1, 0x3a2a9a]].forEach(([x, y, w, flip, tint], i) => k.art('mist', x, y, w, { flip, tint, alpha: 0.55, delay: i * 60, from: { x: x + (flip ? 300 : -300) }, ease: 'Cubic.out', move: { x: `+=${flip ? -80 : 80}`, duration: 5000 } }));
      k.art('swordhill', 170, 640, 720, { tint: 0x7a6ab0, from: { y: 900 }, dur: 480, ease: 'Cubic.out' });
      k.art('swordhill', 560, 800, 800, { depth: 4, flip: true, tint: 0xb0a0e0, from: { y: 1080 }, dur: 480, delay: 60, ease: 'Cubic.out' });
      k.art('swordhill', MID.x, 1060, 1000, { depth: 5, from: { y: 1400 }, dur: 480, delay: 120, ease: 'Cubic.out' });
      k.weather('fx-soul', { y: { min: 300, max: SIZE.h + 60 }, speedY: { min: -900, max: -420 }, lifespan: 1500, frequency: 16, quantity: 3, scale: { min: 0.1, max: 0.34 }, alpha: { start: 0.9, end: 0 } }, 8);
      k.weather('spark', { y: { min: 300, max: 1200 }, speedY: { min: -260, max: -80 }, frequency: 26, lifespan: 1300, scale: { start: 1, end: 0 }, tint: [0x8a4aff, 0xe6dcff, 0x4a6aff], blendMode: 'ADD' });
    },
  },

  // Ngoài tầng mây: trăng khuyết khổng lồ, đỉnh núi nhô khỏi biển mây
  langtieu: {
    open(k) {
      k.sky(0x02040c, 0x1e3f74, 1);
      for (let i = 0; i < 30; i++) k.art('star', rand(10, 710), rand(20, 760), rand(6, 22), { tint: 0xdcecff, add: true, delay: i * 10, move: { alpha: 0.15, duration: rand(250, 700), yoyo: true, repeat: -1 } });
      k.art('crescent', 330, 400, 620, { from: { y: 640, angle: -40 }, dur: 560, ease: 'Cubic.out' });
      k.art('peaks', MID.x, 960, 940, { depth: 4, from: { y: 1300 }, dur: 480, ease: 'Cubic.out' });
      [[300, 860, 900, 0, 0x8aa8d0], [420, 980, 1000, 1, 0xc0d4ea], [320, 1110, 1000, 0, 0xffffff]].forEach(([x, y, w, flip, tint], i) => k.art('mist', x, y, w, { depth: 4 + i, flip, tint, alpha: 0.9, delay: i * 60, from: { y: y + 260 }, dur: 520, ease: 'Cubic.out', move: { x: `+=${flip ? -90 : 90}`, duration: 2600 } }));
      k.weather('spark', { x: { min: 0, max: SIZE.w }, y: { min: 300, max: 1180 }, speedY: { min: -90, max: -30 }, lifespan: 1600, frequency: 40, scale: { start: 0.7, end: 0 }, tint: [0xffffff, 0x8ac0ff], blendMode: 'ADD' });
    },
    land(scene, v) { slash(scene, v.center, -58, 0x5a9aff, { size: 900, bow: 20, width: 30, dur: 420 }); ring(scene, v.center, 0xeaf6ff, 300, 520, 22); },
  },

  // Sân hóa giấy cũ, trăng đỏ và một vòng mực
  macanh: {
    open(k) {
      const c = k.targets[0].center;
      k.sky(0xeadfc4, 0xb39f7c, 1);
      k.art('moon', c.x, c.y, 380, { tint: 0xc41a34, from: { grow: 0.2 }, dur: 360 });
      k.art('enso', MID.x, MID.y, 780, { depth: 4, from: { angle: -200, grow: 0.7 }, dur: 560, ease: 'Cubic.out', move: turn(20, 3000) });
      [[60, 130, 240], [670, 250, 200], [40, 800, 220], [680, 960, 280], [330, 1040, 170]].forEach(([x, y, w], i) => k.art('splat', x, y, w, { depth: 3, alpha: 0.9, angle: i * 70, delay: 80 + i * 50, from: { grow: 0.2 }, dur: 160 }));
      k.weather('spark', { speedY: { min: 420, max: 700 }, frequency: 26, scaleX: { min: 0.3, max: 0.7 }, scaleY: { min: 0.8, max: 2.6 }, tint: 0x0c090c });
    },
    land(scene, v) { splat(scene, v.center, 330); [-40, 40].forEach((a) => slash(scene, v.center, a, 0x0c090c, { size: 440, width: 36, ink: true, dur: 320 })); },
  },

  // Đầm độc dưới trăng xanh, bóng Quỷ Đế choán nửa trời, bong bóng độc nổi lên khắp sân
  voanh: {
    open(k) {
      k.sky(0x0a0216, 0x2c4a08);
      k.art('moon', MID.x, 300, 620, { tint: 0x8ad02a, alpha: 0.5, from: { grow: 0.4 }, dur: 400 });
      k.art('ghostking', MID.x, 470, 860, { depth: 4, alpha: 0.62, from: { y: 760, grow: 0.5 }, dur: 620, ease: 'Cubic.out', move: { y: 440, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' } });
      for (let i = 0; i < 5; i++) k.art('mist', i % 2 ? 200 : 540, 560 + i * 130, 1000, { depth: 4.2 + i * 0.1, tint: i % 2 ? 0x5a9a1a : 0x5a2a8a, alpha: 0.5, flip: i % 2 > 0, delay: i * 50, from: { x: i % 2 ? -300 : 1000 }, dur: 500, ease: 'Cubic.out', move: { x: i % 2 ? 480 : 240, duration: 3600 } });
      k.every(90, () => { const { scene } = k, o = scene.add.circle(rand(20, 700), rand(220, 1080), rand(7, 24), 0x9aff2a, 0.5).setStrokeStyle(3, 0xe0ff8a).setDepth(5).setScale(0); scene.tweens.add({ targets: o, scale: 1, y: o.y - 30, duration: 420, onComplete: () => scene.tweens.add({ targets: o, scale: 1.7, alpha: 0, duration: 120, onComplete: () => o.destroy() }) }); });
      k.weather('fx-skull', { y: 1180, speedY: { min: -420, max: -180 }, speedX: { min: -50, max: 50 }, lifespan: 2600, frequency: 70, scale: { min: 0.2, max: 0.55 }, alpha: { start: 0.6, end: 0 }, tint: [0x9aff2a, 0xa05aff] });
    },
    // Ấn độc nện xuống từng người, độc bắn tung
    land(scene, v) {
      const o = picture(scene, 'venommark', v.center.x, v.center.y, 190, 1720), full = o.scale;
      o.setScale(full * 2.6).setAlpha(0).setAngle(-60);
      scene.tweens.add({ targets: o, scale: full, alpha: 1, angle: 0, duration: 150, ease: 'Cubic.in', onComplete: () => { burst(scene, v.center, [0x9aff2a, 0xa03aff], 26, 1.5); ring(scene, v.center, 0xb8ff4a, 220, 480, 18); scene.tweens.add({ targets: o, alpha: 0, scale: full * 0.6, delay: 340, duration: 260, onComplete: () => o.destroy() }); } });
    },
  },

  // Hồ sen đêm, bông sen khổng lồ nở giữa sân
  honglien: {
    open(k) {
      k.sky(0x240620, 0x8a2a5a);
      [[70, 130, 190], [640, 120, 220], [250, 320, 150], [40, 560, 200], [690, 600, 190], [470, 800, 160], [90, 1010, 220], [650, 1020, 200]].forEach(([x, y, w], i) => k.art('pad', x, y, w, { angle: i * 47, delay: i * 25, from: { grow: 0.2 }, move: turn(24, 3000) }));
      k.art('blossom', MID.x, MID.y, 700, { depth: 4, alpha: 0.96, from: { grow: 0.05, angle: -120 }, dur: 620, move: turn(40, 3000) });
      k.weather('fx-petal', { speedY: { min: 150, max: 320 }, speedX: { min: -110, max: 60 }, lifespan: 3000, frequency: 34, scale: { min: 0.3, max: 0.75 }, rotate: spinning, advance: 1600 });
    },
  },

  // Sân chìm xuống biển
  kinhngu: {
    open(k) {
      k.sky(0x020c22, 0x0c6a9a);
      [[250, 3, 0x5a8ac0, 90], [500, 3, 0x9ac8f0, -110], [680, 4, 0xffffff, 130], [1000, 4, 0xffffff, -110]].forEach(([y, depth, tint, dx], i) => k.art('wave', MID.x, y, 1060, { depth, tint, flip: i % 2, delay: i * 50, from: { y: y + 260 }, ease: 'Cubic.out', move: { x: `+=${dx}`, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' } }));
      k.weather('fx-drop', { y: { min: 300, max: 1200 }, speedY: { min: -340, max: -120 }, frequency: 34, lifespan: 1200, scale: { start: 0.6, end: 0.1 }, alpha: { start: 0.9, end: 0 }, tint: [0x1ab4ff, 0x5affe0, 0xd8faff], blendMode: 'ADD' });
    },
    land(scene, v) { [0, 70, 140].forEach((ms, i) => scene.time.delayedCall(ms, () => { ring(scene, { x: v.center.x, y: v.center.y + 50 }, 0x7ae8ff, 150 + i * 50, 480, 20); burst(scene, v.center, [0x1ab4ff, 0xd8faff], 14, 1.5); })); },
  },

  // Hành lang mười tám đồng nhân: tượng đồng đáp xuống từng đôi một
  dongnhan: {
    open(k) {
      k.sky(0x1e0e02, 0x9a6a1a);
      k.art('seal-coin', MID.x, MID.y, 900, { tint: 0xffd060, add: true, alpha: 0.5, from: { grow: 0.4 }, move: turn(60, 3000) });
      [330, 640, 950].forEach((y, i) => [250, 470].forEach((x, r) => {
        const o = k.art('monk', x, y, 200, { depth: 4 + i, tint: 0xe8a43a, origin: [0.5, 0.8], flip: r, delay: i * 90, from: { y: y - 420 }, dur: 200, ease: 'Cubic.in' });
        k.scene.time.delayedCall(i * 90 + 200, () => { if (o.active && !r) { k.scene.cameras.main.shake(90, 0.006); burst(k.scene, { x: MID.x, y: y + 20 }, 0xffd070, 10); } });
      }));
      k.weather('fx-coin', { speedY: { min: 360, max: 620 }, frequency: 60, lifespan: 2000, scale: { min: 0.3, max: 0.7 }, tint: [0xffb81e, 0xffe880], rotate: spinning });
    },
  },

  // Lò rèn: bánh răng quay, đe đặt dưới mục tiêu, lửa dâng từ đáy
  bachhoa: {
    open(k) {
      const c = k.targets[0].center;
      k.sky(0x140403, 0x9a3208);
      [[30, 330, 560, 80], [700, 560, 640, -70], [60, 860, 500, 90]].forEach(([x, y, w, a]) => k.art('seal-gear', x, y, w, { tint: 0xb0561e, from: { grow: 0.5 }, move: turn(a, 3000) }));
      k.art('anvil', c.x, c.y + 128, 300, { depth: 5, from: { y: c.y + 420 }, dur: 340 });
      k.weather('fx-flame', { y: 1040, speedY: { min: -620, max: -260 }, lifespan: 1100, frequency: 12, quantity: 2, scale: { start: 1.5, end: 0 }, tint: [0xff4a1a, 0xffd02a, 0xff8a1a], blendMode: 'ADD' }, 8);
      k.weather('spark', { y: { min: 500, max: 1180 }, speedY: { min: -500, max: -200 }, speedX: { min: -80, max: 80 }, frequency: 18, lifespan: 1200, scale: { start: 1, end: 0 }, tint: [0xffd02a, 0xff7a1a], blendMode: 'ADD' });
    },
  },

  // Hồ băng dưới chân dãy băng sơn, tuyết rơi lặng
  nguyettam: {
    open(k) {
      k.sky(0x04122c, 0x8ac8e4, 1);
      for (let i = 0; i < 18; i++) k.art('star', rand(10, 710), rand(20, 360), rand(6, 18), { tint: 0xe8f8ff, add: true, delay: i * 12, move: { alpha: 0.15, duration: rand(300, 700), yoyo: true, repeat: -1 } });
      k.art('icebloom', MID.x, 250, 560, { alpha: 0.9, from: { grow: 0.3, angle: -60 }, dur: 620, ease: 'Cubic.out', move: turn(16, 3600) });
      k.art('glacier', MID.x, 420, 900, { depth: 4, from: { y: 620 }, dur: 480, ease: 'Cubic.out' });
      k.art('glacier', MID.x, 800, 900, { depth: 4, alpha: 0.28, origin: [0.5, 0.5], from: { y: 900 } }).setFlipY(true); // bóng núi dưới mặt băng
      k.weather('fx-flake', { speedY: { min: 90, max: 220 }, speedX: { min: -70, max: 40 }, lifespan: 4200, frequency: 42, scale: { min: 0.12, max: 0.42 }, alpha: 0.9, rotate: spinning, advance: 3000 });
    },
    land(scene, v) { ring(scene, v.center, 0xd8f8ff, 240, 480, 18); },
  },

  // Rừng khô mùa đông, tiếng sáo cất lên thì hóa xuân
  tinhtam: {
    open(k) {
      k.sky(0x3a4450, 0x8a929a, 1);
      const bare = [[130, 170, 470, 0], [600, 300, 440, 1], [110, 800, 460, 0], [620, 930, 460, 1]].map(([x, y, w, flip], i) => k.art('branch', x, y, w, { depth: 3, flip, tint: 0x6a6260, delay: i * 40, ease: 'Cubic.out' }));
      k.weather('fx-flake', { speedY: { min: 120, max: 240 }, speedX: { min: -60, max: 60 }, lifespan: 2200, frequency: 70, scale: { min: 0.1, max: 0.3 }, rotate: spinning, advance: 1500 }).setName('snow');
      k.after(620, () => {
        k.sky(0xc8f4e0, 0x2a9a70, 1); k.scene.tweens.add({ targets: bare, alpha: 0, duration: 500 });
        k.art('wreath', MID.x, MID.y, 820, { alpha: 0.8, from: { grow: 0.2, angle: -90 }, dur: 900, ease: 'Cubic.out', move: turn(30, 3000) });
        [[36, 1120, 170, 0, 0], [130, 1180, 130, 0, 90], [690, 1130, 170, 1, 40], [596, 1190, 130, 1, 130], [30, 560, 130, 0, 160], [700, 540, 130, 1, 200]].forEach(([x, y, w, flip, delay]) => k.art('bamboo', x, y, w, { depth: 4, flip, origin: [0.5, 1], delay, from: { growY: 0.02 }, dur: 620, move: { angle: flip ? 2 : -2, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' } }));
        k.weather('fx-petal', { speedY: { min: 110, max: 240 }, speedX: { min: -140, max: 40 }, lifespan: 3600, frequency: 46, scale: { min: 0.2, max: 0.5 }, rotate: spinning, advance: 900 });
      });
    },
    land(scene, v) { ring(scene, v.center, 0x8affc0, 200, 560, 18); ring(scene, v.center, 0xffd0dc, 130, 480, 10); },
  },

  // Tổng đàn Minh Giáo chìm trong biển lửa. Hỏa luân nằm trong ultimates.js
  daminh: {
    open(k) {
      k.sky(0x040105, 0x7a1006, 1);
      k.art('palace', MID.x, 330, 860, { from: { y: 620 }, dur: 520, ease: 'Cubic.out' });
      [[560, 4, 0x8a5050, 80], [760, 4, 0xc08080, -100], [960, 5, 0xffffff, 110], [1130, 5, 0xffffff, -90]].forEach(([y, depth, tint, dx], i) => k.art('firesea', MID.x, y, 1080, { depth, tint, flip: i % 2, delay: i * 50, from: { y: y + 300 }, ease: 'Cubic.out', move: { x: `+=${dx}`, scaleY: '*=1.22', duration: 420, yoyo: true, repeat: -1, ease: 'Sine.inOut' } }));
      k.weather('spark', { y: { min: 400, max: 1200 }, speedY: { min: -560, max: -220 }, speedX: { min: -80, max: 80 }, lifespan: 1400, frequency: 14, scale: { start: 1.2, end: 0 }, tint: [0xff3a12, 0xffb040], blendMode: 'ADD' });
    },
    // Cột lửa phụt lên từ dưới thẻ
    land(scene, v) {
      const p = scene.add.particles(v.center.x, v.center.y + 80, 'fx-flame', { x: { min: -56, max: 56 }, speedY: { min: -720, max: -300 }, lifespan: 460, frequency: 20, scale: { start: 1.2, end: 0 }, tint: [0xff3a12, 0xff8a1a, 0xffd040] }).setDepth(1620);
      scene.time.delayedCall(260, () => p.stop()); scene.time.delayedCall(1050, () => p.destroy());
    },
  },

  // Hoàng hôn cháy rực, đôi cánh phượng dang sau lưng
  hoalinh: {
    open(k) {
      const { x, y } = k.me.home;
      k.sky(0x2a0418, 0xe8501a, 1);
      k.art('rays', MID.x, MID.y, 1700, { tint: 0xffb040, add: true, alpha: 0.3, move: turn(50, 3000) });
      [[160, 250, 620, 0], [580, 520, 640, 1], [180, 860, 640, 0]].forEach(([mx, my, w, flip], i) => k.art('mist', mx, my, w, { depth: 3, flip, tint: 0xff7a4a, alpha: 0.5, delay: i * 50, from: { x: mx + (flip ? 300 : -300) }, ease: 'Cubic.out', move: { x: `+=${flip ? -70 : 70}`, duration: 2600 } }));
      k.art('phwings', x, y - 30, 720, { depth: 5, from: { grow: 0.15, growY: 0.6 }, dur: 460, move: { scaleX: '*=0.8', duration: 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' } });
      k.weather('fx-phfeather', { y: { min: 0, max: 900 }, speedY: { min: 60, max: 200 }, speedX: { min: -90, max: 90 }, lifespan: 2400, frequency: 80, scale: { min: 0.14, max: 0.34 }, alpha: { start: 1, end: 0 }, rotate: spinning });
    },
  },

  // Chiến trường cũ dưới trời máu
  xichhuyet: {
    open(k) {
      k.sky(0x0a0104, 0x7a0a10, 1);
      k.art('moon', 520, 330, 420, { tint: 0xa00c18, from: { grow: 0.4 }, dur: 420 });
      [[470, 3, 0x6a3a3a, 0], [800, 4, 0xb08080, 1], [1090, 5, 0xffffff, 0]].forEach(([y, depth, tint, flip], i) => k.art('banners', MID.x, y, 920, { depth, tint, flip, delay: i * 70, from: { y: y + 260 }, dur: 420, ease: 'Cubic.out' }));
      k.weather('spark', { x: { min: -200, max: SIZE.w }, y: { min: 200, max: 1200 }, speedX: { min: 180, max: 420 }, speedY: { min: -160, max: -30 }, lifespan: 1600, frequency: 22, scale: { start: 1, end: 0 }, tint: [0xff3a1a, 0xff8a2a], blendMode: 'ADD' });
    },
    land(scene, v) { slash(scene, v.center, -40, 0xe00c18, { size: 460, width: 34, dur: 320 }); },
  },
};

// Dựng cảnh cho người ra chiêu, làm mờ các thẻ ngoài cuộc. Trả về hàm để đóng cảnh.
export function openScenery(scene, id, me, targets, views) {
  const k = stage(scene, me, targets), others = [...views.values()].filter((v) => v !== me && !targets.includes(v) && !v.dead);
  SCENERY[id].open(k);
  if (others.length) scene.tweens.add({ targets: others.map((v) => v.root), alpha: 0.22, duration: 220 });
  return () => {
    k.close();
    const back = others.filter((v) => !v.dead).map((v) => v.root);
    if (back.length) scene.tweens.add({ targets: back, alpha: 1, duration: 300 });
  };
}
