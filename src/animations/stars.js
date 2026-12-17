// Đồ nghề riêng của Thiên Lang: chòm sao nối nét, cây cung có dây kéo được, và sói sao chạy.
import { glow, picture, tween, wait } from './fx.js';

const GOLD = 0xffd45a;
// Chòm sao con sói, cùng tọa độ với hình 'starwolf' (560 x 300). LINKS: các nét nối, theo thứ tự thắp sáng
export const WOLF = [[546, 120], [474, 44], [420, 110], [330, 140], [200, 130], [110, 96], [16, 34], [120, 200], [24, 248], [400, 204], [526, 256]];
export const LINKS = [[6, 5], [5, 4], [4, 7], [7, 8], [4, 3], [3, 9], [9, 10], [3, 2], [2, 1], [2, 0]];

// Thắp từng ngôi sao rồi kéo nét nối chúng. pts: [x, y] trên màn hình; links: cặp chỉ số, không ghi thì nối lần lượt
export async function constellation(scene, pts, { links = pts.slice(1).map((_, i) => [i, i + 1]), size = 44, step = 60, depth = 1690, width = 4, color = GOLD, keep = (o) => o, sound } = {}) {
  const g = keep(scene.add.graphics().setDepth(depth).setBlendMode('ADD')), lit = new Map(), done = [];
  const star = (i) => {
    if (lit.has(i)) return;
    const [x, y] = pts[i], o = keep(picture(scene, 'star', x, y, size * (i % 3 ? 0.8 : 1.15), depth + 1).setBlendMode('ADD')), full = o.scale;
    lit.set(i, o); o.setScale(full * 3).setAlpha(0);
    scene.tweens.add({ targets: o, scale: full, alpha: 1, duration: 170, ease: 'Cubic.out', onComplete: () => scene.tweens.add({ targets: o, scale: full * 0.72, duration: 260 + (i % 4) * 70, yoyo: true, repeat: 16 }) });
    glow(scene, { x, y }, color, size * 4, 300, depth);
  };
  const redraw = (a, b, u) => { if (!g.active) return; g.clear(); for (const [p, q, k] of [...done, ...(a ? [[a, b, u]] : [])]) { const x = p[0] + (q[0] - p[0]) * k, y = p[1] + (q[1] - p[1]) * k; g.lineStyle(width * 3, color, 0.25).lineBetween(...p, x, y).lineStyle(width, 0xfff4cc, 0.95).lineBetween(...p, x, y); } };
  for (const [i, [a, b]] of links.entries()) {
    star(a); if (sound && i % 2 === 0) sound(i);
    const s = { u: 0 }; await tween(scene, { targets: s, u: 1, duration: step, onUpdate: () => redraw(pts[a], pts[b], s.u) });
    done.push([pts[a], pts[b], 1]); redraw(); star(b);
  }
  return { lines: g, stars: [...lit.values()], all: [g, ...lit.values()] };
}

// Cung đầu sói. Đổi x, y, angle, pull (0 đến 1), alpha rồi gọi draw(); to(...) thì tự vẽ lại theo từng khung hình
export function wolfBow(scene, x, y, w, depth = 1700, { keep = (o) => o, arrow = true } = {}) {
  const im = keep(picture(scene, 'wolfbow', x, y, w, depth).setOrigin(0.5, 0.2)), g = keep(scene.add.graphics().setDepth(depth - 0.1).setBlendMode('ADD')), a = keep(picture(scene, 'stararrow', x, y, w * 0.13, depth + 0.1).setOrigin(0.5, 0.9)), k = w / 620;
  const b = { x, y, angle: 0, pull: 0, alpha: 0, size: 1, loaded: arrow, all: [im, g, a],
    at(px, py) { const t = b.angle / 57.2958, X = px * k * b.size, Y = py * k * b.size; return { x: b.x + X * Math.cos(t) - Y * Math.sin(t), y: b.y + X * Math.sin(t) + Y * Math.cos(t) }; },
    draw() {
      if (!im.active) return;
      im.setPosition(b.x, b.y).setAngle(b.angle).setScale(k * b.size).setAlpha(b.alpha);
      const l = b.at(-290, 130), r = b.at(290, 130), n = b.at(0, 130 + b.pull * 230);
      g.clear(); for (const [lw, col, o] of [[9, GOLD, 0.3], [3, 0xfff6d8, 1]]) g.lineStyle(lw, col, o * b.alpha).lineBetween(l.x, l.y, n.x, n.y).lineBetween(n.x, n.y, r.x, r.y);
      a.setPosition(n.x, n.y).setAngle(b.angle).setAlpha(b.loaded ? b.alpha : 0);
    },
    to: (cfg, duration = 300, ease = 'Cubic.out') => tween(scene, { targets: b, duration, ease, ...cfg, onUpdate: b.draw }),
    tip: () => b.at(0, -60),
    drop() { scene.tweens.add({ targets: b, alpha: 0, duration: 200, onUpdate: b.draw, onComplete: () => b.all.forEach((o) => o.destroy()) }); } };
  b.draw(); return b;
}

// Đặt một con sói vào nhịp phi: ph là pha chạy, dir là hướng (1 sang phải, -1 sang trái), k là cỡ
export function gallop(o, x, y, ph, dir = 1, k = o.size ?? 1, hop = 22) {
  const s = Math.sin(ph);
  o.setPosition(x, y - Math.abs(s) * hop).setFlipX(dir < 0).setAngle(Math.cos(ph) * -8 * dir).setScale(k * (1.04 + 0.12 * s), k * (1 - 0.08 * s));
}
// Một đôi mắt sói hé ra rồi khép lại
export async function wolfEyes(scene, { x, y }, w = 90, depth = 1705) {
  const g = scene.add.graphics({ x, y }).setDepth(depth).setBlendMode('ADD'), s = w / 90;
  for (const d of [-1, 1]) g.fillStyle(GOLD, 0.35).fillPoints([[8, 10], [46, -18], [52, -4], [26, 16]].map(([a, b]) => ({ x: a * d * s, y: b * s })), true).fillStyle(0xfff4c0, 1).fillPoints([[14, 7], [40, -10], [28, 9]].map(([a, b]) => ({ x: a * d * s, y: b * s })), true);
  glow(scene, { x, y }, GOLD, w * 1.3, 360, depth - 1); g.scaleY = 0;
  await tween(scene, { targets: g, scaleY: 1, duration: 130, ease: 'Back.out' }); await wait(scene, 380);
  await tween(scene, { targets: g, scaleY: 0, alpha: 0, duration: 130 }); g.destroy();
}
