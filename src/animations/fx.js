// Các mảnh hiệu ứng nhỏ, dùng chung cho đòn thường và tuyệt kỹ.
import { SIZE, TOP } from '../config.js';

export const wait = (scene, ms) => new Promise((done) => scene.time.delayedCall(ms, done));
export const tween = (scene, cfg) => new Promise((done) => scene.tweens.add({ ...cfg, onComplete: done }));
// Gọi step(0..1) liên tục trong khoảng thời gian dur
export const animate = (scene, dur, step, ease = 'Linear') => new Promise((done) => scene.tweens.addCounter({ from: 0, to: 1, duration: dur, ease, onUpdate: (t) => step(t.getValue()), onComplete: done }));

export function burst(scene, { x, y }, tint, count = 16, power = 1) {
  const p = scene.add.particles(x, y, 'spark', { speed: { min: 80 * power, max: 320 * power }, lifespan: 420 * power, scale: { start: 0.8 * power, end: 0 }, tint, blendMode: 'ADD', emitting: false }).setDepth(1500);
  p.explode(count);
  // Tia lửa kéo dài theo hướng bay, cho cảm giác đòn mạnh
  const far = scene.add.particles(x, y, 'dash', { speed: { min: 260 * power, max: 760 * power }, lifespan: { min: 160, max: 340 * power }, scaleX: { start: 1.1 * power, end: 0 }, scaleY: { start: 0.9, end: 0.2 }, tint, blendMode: 'ADD', emitting: false, emitCallback: (q) => { q.rotation = Math.atan2(q.velocityY, q.velocityX); q.angle = q.rotation * 57.3; } }).setDepth(1501);
  far.explode(Math.ceil(count * 0.6));
  scene.time.delayedCall(700 * power, () => { p.destroy(); far.destroy(); });
}

// Vòng sóng lan ra
export function ring(scene, { x, y }, tint, radius = 200, dur = 450, width = 10) {
  const g = scene.add.graphics({ x, y }).setDepth(1450).setBlendMode('ADD');
  return animate(scene, dur, (k) => g.clear().lineStyle(width * (1 - k) + 1, tint, 1 - k).strokeCircle(0, 0, 10 + radius * k), 'Cubic.out').then(() => g.destroy());
}

export function flash(scene, tint, alpha = 0.6, dur = 220) {
  const r = scene.add.rectangle(0, TOP, SIZE.w, SIZE.h, tint, alpha).setOrigin(0).setDepth(1900);
  scene.tweens.add({ targets: r, alpha: 0, duration: dur, onComplete: () => r.destroy() });
}

// Phủ màu lên nền sân, bên dưới các thẻ. Trả về hàm để tắt đi.
export function dim(scene, tint, alpha = 0.7) {
  const r = scene.add.rectangle(0, TOP, SIZE.w, SIZE.h, tint, alpha).setOrigin(0).setDepth(1).setAlpha(0);
  scene.tweens.add({ targets: r, alpha: 1, duration: 160 });
  return () => scene.tweens.add({ targets: r, alpha: 0, duration: 300, onComplete: () => r.destroy() });
}

export function glow(scene, { x, y }, tint, size, dur, depth = 1440) {
  const g = scene.add.image(x, y, 'glow').setTint(tint).setBlendMode('ADD').setDepth(depth).setDisplaySize(size, size);
  scene.tweens.add({ targets: g, alpha: 0, scale: g.scale * 1.3, duration: dur, onComplete: () => g.destroy() });
}

export function picture(scene, key, x, y, width, depth = 1600) {
  const im = scene.add.image(x, y, `fx-${key}`).setDepth(depth);
  return im.setScale(width / im.width);
}

// Đường gãy khúc phát sáng: tia sét, vết nứt
export function jagged(scene, a, b, tint, { width = 6, jitter = 34, hold = 60, fade = 200, depth = 1700 } = {}) {
  const g = scene.add.graphics().setDepth(depth).setBlendMode('ADD'), n = 9;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const off = i && i < n ? 1 : 0;
    return { x: a.x + ((b.x - a.x) * i) / n + (Math.random() - 0.5) * 2 * jitter * off, y: a.y + ((b.y - a.y) * i) / n + (Math.random() - 0.5) * jitter * off };
  });
  for (const [w, c, o] of [[width * 3.5, tint, 0.3], [width, tint, 1], [width * 0.4, 0xffffff, 1]]) g.lineStyle(w, c, o).strokePoints(pts);
  scene.tweens.add({ targets: g, alpha: 0, delay: hold, duration: fade, onComplete: () => g.destroy() });
}

export const fadeOut = (scene, targets, dur = 250) => tween(scene, { targets, alpha: 0, duration: dur }).then(() => [targets].flat().forEach((o) => o.destroy()));

// Đường kiếm khí hình lưỡi liềm quét từ trái sang phải. ink: nét mực đen thay vì ánh sáng
export function slash(scene, { x, y }, angle, tint, { size = 220, bow = 34, width = 24, dur = 240, ink = false } = {}) {
  const g = scene.add.graphics({ x, y }).setDepth(1720).setAngle(angle), n = 16;
  if (!ink) g.setBlendMode('ADD');
  const blade = (from, to, w) => {
    const top = [], low = [];
    for (let i = 0; i <= n; i++) {
      const u = from + ((to - from) * i) / n, px = (u - 0.5) * size, py = -Math.sin(Math.PI * u) * bow + bow / 2, h = (w * Math.sin((Math.PI * i) / n)) / 2;
      top.push({ x: px, y: py - h }); low.unshift({ x: px, y: py + h });
    }
    return [...top, ...low];
  };
  return animate(scene, dur, (k) => {
    const to = Math.min(1, k * 2.2), from = Math.max(0, k * 1.5 - 0.5);
    g.clear();
    if (to - from < 0.02) return;
    if (ink) { g.fillStyle(0xe9e2d2, 1 - k * 0.4).fillPoints(blade(from, to, width + 8), true).fillStyle(tint, 1).fillPoints(blade(from, to, width), true); return; }
    g.fillStyle(tint, 0.35 * (1 - k)).fillPoints(blade(from, to, width * 2.2), true).fillStyle(tint, 1 - k * 0.5).fillPoints(blade(from, to, width), true).fillStyle(0xffffff, 1 - k * 0.4).fillPoints(blade(from, to, width * 0.4), true);
  }).then(() => g.destroy());
}

// Vết mực loang
export function splat(scene, { x, y }, size) {
  const s = picture(scene, 'splat', x, y, size, 1500).setAngle(Math.random() * 360), full = s.scale;
  s.setScale(full * 0.4);
  scene.tweens.add({ targets: s, scale: full, duration: 120, ease: 'Quad.out' });
  scene.tweens.add({ targets: s, alpha: 0, delay: 170, duration: 260, onComplete: () => s.destroy() });
}

// Tia chớp trắng nơi đòn chạm vào
export function impact(scene, { x, y }, tint, size = 80) {
  const g = scene.add.graphics({ x, y }).setDepth(1740).setBlendMode('ADD').setAngle(Math.random() * 40).setScale(0.4);
  for (const [k, color] of [[1, tint], [0.6, 0xffffff]]) for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, r = size * k * (i % 2 ? 0.62 : 1.1), b = size * 0.13 * k;
    g.fillStyle(color, 0.95).fillTriangle(Math.cos(a) * r, Math.sin(a) * r, Math.cos(a + 1.57) * b, Math.sin(a + 1.57) * b, Math.cos(a - 1.57) * b, Math.sin(a - 1.57) * b);
  }
  scene.tweens.add({ targets: g, scale: 1.1, duration: 90, ease: 'Quad.out' });
  scene.tweens.add({ targets: g, alpha: 0, delay: 70, duration: 130, onComplete: () => g.destroy() });
}

// Bay theo đường cong từ a tới b, vòng qua điểm m
export const fly = (scene, obj, a, m, b, dur, each) => animate(scene, dur, (k) => {
  const i = 1 - k;
  obj.setPosition(i * i * a.x + 2 * i * k * m.x + k * k * b.x, i * i * a.y + 2 * i * k * m.y + k * k * b.y);
  each?.(k);
}, 'Sine.inOut');
