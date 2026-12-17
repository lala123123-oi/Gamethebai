// Dựng cả đàn vật bay theo đội hình, dùng cho chiêu chủ động và màn kết của tuyệt kỹ.
import { animate, picture } from './fx.js';

export const TAU = Math.PI * 2;
export const rand = (a, b) => a + Math.random() * (b - a);
export const clamp = (v) => Math.max(0, Math.min(1, v));
export const part = (k, from, to) => clamp((k - from) / (to - from)); // tiến độ của riêng đoạn from..to
export const out = (k) => 1 - (1 - k) ** 3, into = (k) => k ** 3;
export const mix = (a, b, k) => a + (b - a) * k;
export const aim = (dx, dy) => Math.atan2(dy, dx) * 57.3 + 90; // hình vẽ mũi nhọn hướng lên

// Một đàn n vật cùng hình. step(k, i, o): đặt vị trí từng vật theo tiến độ 0..1. Bay xong thì tự mất
export function swarm(scene, key, n, dur, step, { w = [24, 40], tint, add, depth = 1700 } = {}) {
  const list = Array.from({ length: n }, (_, i) => {
    const o = picture(scene, key, -200, -200, rand(...w), depth + (i % 7) * 0.1);
    if (tint) o.setTint(tint[i % tint.length]);
    if (add) o.setBlendMode('ADD');
    o.size = o.scale; o.r1 = Math.random(); o.r2 = Math.random(); o.r3 = Math.random();
    step(0, i, o);
    return o;
  });
  return animate(scene, dur, (k) => list.forEach((o, i) => step(k, i, o))).then(() => list.forEach((o) => o.destroy()));
}
// Đặt vật và tự xoay đầu theo hướng bay
export const steer = (o, x, y) => { if (Math.abs(x - o.x) + Math.abs(y - o.y) > 0.5) o.angle = aim(x - o.x, y - o.y); o.setPosition(x, y); };
// Dòng phun ngắn, tự tắt
export function spray(scene, key, { x, y }, ms, cfg, depth = 1710) {
  const p = scene.add.particles(x, y, key, { lifespan: 700, frequency: 10, quantity: 2, ...cfg }).setDepth(depth);
  scene.time.delayedCall(ms, () => p.stop()); scene.time.delayedCall(ms + (cfg.lifespan?.max ?? cfg.lifespan ?? 700), () => p.destroy());
}
export const spinning = { start: 0, end: 360, random: true };
export const each = (n, f) => Array.from({ length: n }, (_, i) => f(i));
// Điểm trên vòng tròn tâm c; squash: ép dẹt theo chiều dọc
export const polar = (c, a, r, squash = 1) => ({ x: c.x + Math.cos(a) * r, y: c.y + Math.sin(a) * r * squash });
// Vật rơi như mưa xuống đầu từng thẻ. keys: một hay nhiều loại hình. k: bộ đồ nghề trong godStage.js
export function rain(k, keys, n, ms, { w = [22, 36], tint, add, lean = 0 } = {}) {
  const list = k.cards(), kinds = [keys].flat();
  return Promise.all(kinds.map((key, j) => swarm(k.scene, key, Math.ceil(n / kinds.length), ms, (q, i, o) => {
    const v = list[(i * kinds.length + j) % Math.max(1, list.length)];
    if (!v) return;
    const u = part(q, o.r1 * 0.6, o.r1 * 0.6 + 0.4);
    steer(o, v.center.x + (o.r2 - 0.5) * 150 + lean * (1 - u), mix(-160, v.center.y + (o.r3 - 0.5) * 120, u * u));
    o.setAlpha(u > 0 && u < 1 ? 1 : 0);
  }, { w, tint, add, depth: 1660 })));
}
