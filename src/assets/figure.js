// Bộ phận để dựng nhân vật: ống vải theo khớp xương (tay, chân, tóc), thân áo, bàn tay, và khuôn mặt có thông số riêng.
// Khung 600x800, chân ở quanh y = 785, ánh sáng từ bên trái. Mỗi tướng tự chọn tư thế, không có dáng đứng chung.
import { c, cloth, dark, flat, g, INK, isFine, l, light, mix, p } from './svgKit.js';

const n1 = (v) => Math.round(v * 10) / 10;
export const at = (x, y, body, a = 0, k = 1, kx = k) => g(body, `translate(${n1(x)} ${n1(y)}) rotate(${a}) scale(${kx} ${k})`);

/* ---------- Ống: mảng vải hoặc lọn tóc chạy theo một đường cong ---------- */
// pts: [x, y, nửa bề rộng]. Trả về các điểm giữa đã làm mượt kèm pháp tuyến
function sample(pts, per = 7) {
  const out = [], P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  for (let i = 0; i < pts.length - 1; i++) for (let s = 0; s < per + (i === pts.length - 2 ? 1 : 0); s++) {
    const t = s / per, q = [0, 1, 2].map((k) => { const [a, b, d, e] = [P(i - 1)[k], P(i)[k], P(i + 1)[k], P(i + 2)[k]]; return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t ** 3); });
    out.push(q);
  }
  return out.map(([x, y, w], i) => { const [a, b] = [out[Math.max(0, i - 1)], out[Math.min(out.length - 1, i + 1)]], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return { x, y, w: Math.max(0, w), nx: -(b[1] - a[1]) / d, ny: (b[0] - a[0]) / d }; });
}
const join = (list) => list.map(([x, y]) => `${n1(x)} ${n1(y)}`).join('L');
// Đường song song với trục giữa; chỗ gập gấp (khuỷu, đầu gối) thì bỏ các điểm bị cuộn vào trong
const off = (s, k) => {
  const all = s.map((q) => [q.x + q.nx * q.w * k, q.y + q.ny * q.w * k]);
  const keep = all.filter(([x, y], i) => s.every((q, j) => Math.abs(i - j) > 14 || Math.hypot(x - q.x, y - q.y) > Math.min(q.w, s[i].w) * Math.abs(k) * 0.92 - 0.01));
  return keep.length > 4 ? keep : all;
};

// trim: viền ở đầu cuối; cap: bo tròn hai đầu; strands: nét chạy dọc (tóc). Nửa khuất sáng tô mực, mép răng cưa như nét bút
export function tube(pts, color, { trim, tw = 8, cap, strands, from, to, shade = 0.3, shine = true } = {}) {
  const s = sample(pts), lean = s.reduce((v, q) => v + q.nx * 0.8 + q.ny * 0.6, 0) > 0 ? 1 : -1, A = off(s, 1), B = off(s, -1).reverse(), e = s.at(-1), b = s[0];
  const round = (q, r) => (cap ? `A${n1(q.w)} ${n1(q.w)} 0 0 ${r} ` : 'L');
  const d = `M${join(A)}${round(e, 0)}${join(B)}${cap ? round(b, 0) + `${n1(A[0][0])} ${n1(A[0][1])}` : ''}z`;
  const tooth = s.map((q, i) => { const k = lean * (shade + 0.28 - 0.5 * ((i % 8) / 8)); return [q.x + q.nx * q.w * k, q.y + q.ny * q.w * k]; });
  const art = cloth(d, color, { plain: cap || !!strands, from, to, folds: shade ? `M${join(tooth)}L${join(off(s, lean * 1.2).reverse())}z` : [], shine: shine ? `M${join(off(s, -lean * 0.6).slice(1, -2))}` : [] });
  const creases = isFine() && !cap && !strands ? [-0.45, -0.1, 0.25].map((k, i) => l(`M${join(off(s, k).slice(2, -1))}`, dark(color, 0.75), 4 - i, 'opacity=".28"')).join('') : '';
  const lines = creases + (strands ?? []).map((k, i) => l(`M${join(off(s, k).slice(0, -1))}`, i % 2 ? dark(color, 0.7) : light(color, 0.45), i % 2 ? 2 : 1.8, 'opacity=".7"')).join('');
  if (!trim) return art + lines;
  const k = s.at(-3), edge = `M${n1(e.x + e.nx * e.w)} ${n1(e.y + e.ny * e.w)}L${n1(e.x - e.nx * e.w)} ${n1(e.y - e.ny * e.w)}L${n1(k.x - k.nx * k.w)} ${n1(k.y - k.ny * k.w)}L${n1(k.x + k.nx * k.w)} ${n1(k.y + k.ny * k.w)}z`;
  return art + lines + (tw ? p(edge, trim) : '');
}
// Vạt áo, áo choàng rách: a, b là hai điểm buộc phía trên; hem là các điểm mép dưới (mũi nhọn và khe xen kẽ), từ phía a sang phía b
export function drape(a, b, hem, color, { trim, tw = 6, bow = 0, shine = true } = {}) {
  const q = ([x1, y1], [x2, y2], s) => `Q${n1((x1 + x2) / 2 + s * bow)} ${n1(y1 * 0.45 + y2 * 0.55)} ${n1(x2)} ${n1(y2)}`, z = hem.at(-1), edge = hem.slice(1).map(([x, y]) => `L${x} ${y}`).join('');
  const d = `M${a.join(' ')}${q(a, hem[0], -1)}${edge}${q(z, b, 1)}z`, top = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const folds = hem.slice(1, -1).flatMap((m, i) => { if (i % 2) return []; const t = (i + 1.5) / hem.length, [x, y] = top(t), o = hem[i + 2]; return [`M${n1(x)} ${n1(y + 14)}Q${n1((x + m[0]) / 2)} ${n1((y + m[1]) / 2)} ${m[0]} ${m[1]}L${o[0]} ${o[1]}Q${n1((x + o[0]) / 2 + 4)} ${n1((y + o[1]) / 2)} ${n1(x)} ${n1(y + 14)}z`]; });
  const creases = isFine() ? hem.slice(0, -1).map(([x, y], i) => { const [u, v] = top((i + 0.5) / hem.length); return l(`M${n1(u)} ${n1(v + 8)}Q${n1((u + x) / 2 + bow)} ${n1((v + y) / 2)} ${x} ${y - 4}`, i % 2 ? light(color, 0.4) : dark(color, 0.8), i % 2 ? 2 : 5, `opacity="${i % 2 ? 0.35 : 0.3}"`); }).join('') : '';
  return cloth(d, color, { folds, shine: shine ? hem.slice(0, -1).filter((_, i) => i % 2 === 0).map(([x, y], i) => { const [u, v] = top((i * 2 + 0.7) / hem.length); return `M${n1(u)} ${n1(v + 20)}Q${n1((u + x) / 2)} ${n1((v + y) / 2)} ${x} ${y - 14}`; }) : [] }) + creases + (trim ? l(`M${hem[0].join(' ')}${edge}`, INK, tw + 4) + l(`M${hem[0].join(' ')}${edge}`, trim, tw) : '');
}
// Nhiều lọn tóc một lúc
export const locks = (color, list, o = {}) => list.map((pts) => tube(pts, color, { strands: [-0.35, 0.3], cap: true, ...o })).join('');

/* ---------- Thân ---------- */
// (x, y): hõm cổ; sw, ww: nửa bề rộng vai và eo; h: cao từ cổ tới eo; lean: eo lệch ngang
export function torso({ x, y, sw, ww, h, lean = 0, color, trim, inner = '#efe6d6', sash, style = 'cross', skin }) {
  const wx = x + lean, wy = y + h, sh = y + 24, neck = sw * 0.3;
  const d = `M${x - neck} ${y - 8}Q${x - sw * 0.75} ${y} ${x - sw} ${sh}Q${x - sw * 0.98 + lean * 0.4} ${y + h * 0.55} ${wx - ww} ${wy}Q${wx} ${wy + 12} ${wx + ww} ${wy}Q${x + sw * 0.98 + lean * 0.4} ${y + h * 0.55} ${x + sw} ${sh}Q${x + sw * 0.75} ${y} ${x + neck} ${y - 8}z`;
  const base = cloth(d, style === 'bare' ? skin : color, { plain: style === 'bare', folds: [`M${x + sw * 0.5} ${y}Q${wx + ww * 0.3} ${y + h * 0.5} ${wx + ww * 0.45} ${wy + 14}H${x + sw + 20}V${y}z`], shine: `M${x - sw * 0.75} ${y + 14}Q${x - sw * 0.8} ${y + h * 0.5} ${wx - ww * 0.75} ${wy - 8}` });
  const band = sash ? cloth(`M${wx - ww - 3} ${wy - 14}Q${wx} ${wy + 2} ${wx + ww + 3} ${wy - 14}L${wx + ww + 6} ${wy + 20}Q${wx} ${wy + 36} ${wx - ww - 6} ${wy + 20}z`, sash, { shine: `M${wx - ww} ${wy - 4}Q${wx} ${wy + 12} ${wx + ww} ${wy - 4}` }) : '';
  if (style === 'bare') {
    const s = dark(skin, 0.4), q = (a, b) => `${n1(x + sw * a + lean * b)} ${n1(y + h * b)}`;
    return base + l(`M${q(-0.06, 0.16)}L${q(0, 0.9)}M${q(-0.72, 0.36)}Q${q(-0.4, 0.5)} ${q(-0.03, 0.36)}Q${q(0.4, 0.5)} ${q(0.72, 0.36)}M${q(-0.34, 0.6)}Q${q(0, 0.66)} ${q(0.34, 0.6)}M${q(-0.32, 0.78)}Q${q(0, 0.84)} ${q(0.32, 0.78)}M${q(-0.5, 0.06)}Q${q(-0.2, 0.12)} ${q(-0.06, 0.16)}Q${q(0.2, 0.12)} ${q(0.5, 0.06)}`, s, 3) + band;
  }
  if (style === 'plain') return base + band;
  const v = y + h * 0.5; // cổ áo giao lĩnh
  return base + p(`M${x - neck} ${y - 8}L${x} ${v}L${x + neck} ${y - 8}z`, inner) +
    p(`M${x + neck - 6} ${y - 12}L${x + neck + 10} ${y - 2}Q${x + 6} ${v} ${wx - ww * 0.6} ${wy - 2}L${wx - ww * 0.95} ${wy - 12}Q${x - 14} ${v - 16} ${x + neck - 6} ${y - 12}z`, trim) +
    p(`M${x - neck + 6} ${y - 12}L${x - neck - 10} ${y - 2}Q${x - 6} ${v} ${wx + ww * 0.6} ${wy - 2}L${wx + ww * 0.95} ${wy - 12}Q${x + 14} ${v - 16} ${x - neck + 6} ${y - 12}z`, trim) + band;
}

/* ---------- Bàn tay, bàn chân. Gốc (0, 0) là cổ tay, ngón hướng xuống ---------- */
const nail = (skin) => dark(skin, 0.45);
const HAND = {
  fist: (s) => p('M-15 -4Q-18 10 -15 24Q-8 34 6 32Q18 28 17 12Q18 0 13 -5z', s) + l('M-14 9Q0 5 15 8M-14 17Q0 14 14 17M-11 25Q0 23 11 26', nail(s), 1.8),
  open: (s) => p('M-12 -4L-14 18L-24 26Q-26 34 -18 32L-12 28L-14 50Q-10 56 -7 50L-4 34L-4 58Q0 64 3 57L5 34L10 54Q15 58 16 50L13 30L22 42Q27 42 25 34L16 14L12 -4z', s) + l('M-6 12Q2 18 10 12', nail(s), 1.6),
  point: (s) => p('M-12 -4L-15 16Q-14 28 -6 28L-5 58Q-1 64 3 58L4 30L7 58Q12 63 14 57L13 26Q18 10 12 -4z', s) + l('M-13 14Q-4 20 -5 30M4 30V40', nail(s), 1.8),
  claw: (s, n) => p('M-12 -4L-15 14L-28 34L-18 30L-12 24L-16 54L-6 30L0 64L5 30L16 54L13 24L28 40L16 12L12 -4z', s) + p('M-28 34L-32 50L-18 30zM-16 54L-17 74L-9 40zM0 64L2 86L4 48zM16 54L22 72L12 36zM28 40L38 50L22 26z', n ?? '#2a1a30'),
  palm: (s) => p('M-16 0Q-20 -30 -12 -54Q-6 -60 -4 -52L-3 -30L-1 -62Q4 -68 7 -61L7 -30L12 -56Q18 -60 19 -52L16 -24L24 -36Q31 -36 28 -28L18 2Q0 12 -16 0z', s) + l('M-8 -14Q4 -22 14 -12', nail(s), 1.8),
};
export const hand = (kind, x, y, skin, a = 0, k = 1, extra) => at(x, y, HAND[kind](skin, extra), a, k);
export const boot = (x, y, color, { a = 0, k = 1, side = 1, sole = dark(color, 0.6) } = {}) => at(x, y, cloth('M-17 -30Q-16 -4 -20 14Q-20 26 -8 27H44Q52 14 34 4Q18 -4 17 -30z', color, { folds: 'M4 -30Q6 0 46 18V30H-20V22Q0 18 -2 -30z', shine: 'M-10 -24Q-10 0 -13 14' }) + p('M-20 22H47Q50 32 40 33H-16Q-22 32 -20 22z', sole), a, k, k * side);
export const foot = (x, y, skin, { a = 0, k = 1, side = 1 } = {}) => at(x, y, p('M-13 -28Q-12 -2 -18 14Q-20 27 -6 28H42Q52 26 48 18Q38 14 28 4Q14 -8 14 -28z', skin) + l('M32 20L34 27M39 20L41 27M25 18L27 27', nail(skin), 1.8), a, k, k * side);

/* ---------- Đầu ---------- */
// Đầu vẽ ở cỡ lớn quanh gốc giữa hai mắt; (x, y) là chỗ đặt cằm
export const head = (x, y, body, a = 0, k = 0.8) => g(body, `translate(${n1(x)} ${n1(y)}) rotate(${a}) scale(${k}) translate(0 -62)`);
export const neck = (x, y, w, h, skin) => cloth(`M${x - w} ${y - h}L${x - w - 3} ${y + 4}Q${x} ${y + 26} ${x + w + 3} ${y + 4}L${x + w} ${y - h}z`, skin, { from: dark(mix(skin, '#a0406a', 0.25), 0.3), to: skin, plain: true });

// Tóc bay: nhiều lọn mảnh nhọn đầu, cùng mọc từ một gốc, cong nhẹ tới từng ngọn
export const mane = (color, [x, y], tips, w = 14, curve = 0.14) => {
  // Chêm lọn ngắn hơn vào giữa hai ngọn kề nhau cho tóc liền thành mảng
  const all = tips.flatMap(([a, b], i) => { const q = tips[i + 1]; return q ? [[a, b, 1], [x + ((a + q[0]) / 2 - x) * 0.86, y + ((b + q[1]) / 2 - y) * 0.86, 0]] : [[a, b, 1]]; });
  return all.sort((m, o) => m[2] - o[2]).map(([a, b, main]) => {
    const dx = a - x, dy = b - y, s = dx < 0 ? -1 : 1, k = s * curve * (main ? 1 : 0.7);
    return tube([[x, y, w], [x + dx * 0.35 + dy * k, y + dy * 0.35 - dx * k, w * 1.15], [x + dx * 0.72 + dy * k * 0.7, y + dy * 0.72 - dx * k * 0.7, w * 0.8], [a, b, 0.4]], color, { strands: main ? [-0.5, 0.05] : [-0.3], shine: false, shade: 0.45 });
  }).join('');
};
