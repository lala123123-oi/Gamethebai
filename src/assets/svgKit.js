// Nét vẽ SVG cơ bản dùng chung cho hình nhân vật. Ánh sáng luôn từ bên trái.
export const INK = '#1b1215';

/* ---------- Màu ---------- */
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const [x, y] = [rgb(a), rgb(b)]; return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
export const dark = (c, t = 0.4) => mix(c, '#120a14', t);
export const light = (c, t = 0.3) => mix(c, '#fff2d8', t);

/* ---------- Nét cơ bản ---------- */
let n = 0;
// Bắt đầu từ 100: các món vẽ sẵn lúc nạp file (như cái chuông) đã giữ mã từ 0, trùng mã là lẫn màu
export const resetIds = () => { n = 100; };
export const p = (d, fill, x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
export const flat = 'stroke="none"';
export const l = (d, color, w = 2, x = '') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${x}/>`;
export const c = (x, y, r, fill, e = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${e}/>`;
export const g = (body, t) => `<g transform="${t}">${body}</g>`;
export const flip = (body) => g(body, 'translate(600 0) scale(-1 1)');
export const glow = (body) => `<g filter="url(#glow)">${body}</g>`;
const list = (v) => [v].flat().filter(Boolean);

/* ---------- Bản vẽ kỹ cho sảnh chờ ---------- */
// Hoa văn dệt trên vải, mỗi ô 40x40
const MOTIF = {
  cloud: 'M4 24Q4 14 13 15Q15 6 24 9Q34 8 33 18Q40 20 36 28M13 15Q19 16 18 22Q16 26 12 23M33 18Q27 18 27 23M0 36H16M24 36H40',
  scale: 'M0 20A20 20 0 0 0 20 0A20 20 0 0 0 40 20A20 20 0 0 1 20 40A20 20 0 0 1 0 20M8 20A12 12 0 0 0 20 10A12 12 0 0 0 32 20',
  fret: 'M4 4H36V36H10V12H28V28H18V20M0 0V40',
  wave: 'M0 40A20 20 0 0 1 40 40M7 40A13 13 0 0 1 33 40M14 40A6 6 0 0 1 26 40M-20 20A20 20 0 0 1 20 20A20 20 0 0 1 60 20M-13 20A13 13 0 0 1 13 20M27 20A13 13 0 0 1 53 20',
  flame: 'M20 38Q6 30 12 18Q15 22 18 20Q15 10 24 3Q23 12 29 17Q35 27 20 38M20 34Q15 28 21 22Q26 29 20 34M0 14Q3 8 2 2M38 22Q40 14 37 8',
  bloom: 'M20 20Q12 10 20 5Q28 10 20 20Q30 13 34 21Q30 30 20 20Q26 32 18 35Q10 30 20 20Q8 26 5 18Q10 10 20 20M0 0L5 5M40 40L35 35M40 0L35 5M0 40L5 35',
  star: 'M20 4L24 16L36 20L24 24L20 36L16 24L4 20L16 16zM0 0L6 6M40 0L34 6M0 40L6 34M40 40L34 34',
};
let fine = null; // { motif, trim }: đang vẽ kỹ thì mọi mảnh vải có hoa văn chìm và viền thêu
export const setFine = (o) => { fine = o; };
export const isFine = () => !!fine;
// Khung bao của một đường vẽ (lệnh viết hoa, tọa độ tuyệt đối)
function span(d) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const [, k, a] of d.matchAll(/([A-Z])([^A-Za-z]*)/g)) { const v = (a.match(/-?[\d.]+/g) ?? []).map(Number); const X = k === 'H' ? v : k === 'V' ? [] : k === 'A' ? [v[5]] : v.filter((_, i) => !(i % 2)), Y = k === 'V' ? v : k === 'H' ? [] : k === 'A' ? [v[6]] : v.filter((_, i) => i % 2); for (const q of X) { x0 = Math.min(x0, q); x1 = Math.max(x1, q); } for (const q of Y) { y0 = Math.min(y0, q); y1 = Math.max(y1, q); } }
  return Math.min(x1 - x0, y1 - y0);
}
const brocade = (d, color, id) => {
  const size = span(d), tone = light(color, 0.6); if (size < 34) return '';
  const weave = `<pattern id="${id}w" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(-8) scale(${size > 110 ? 0.85 : 0.6})"><path d="${MOTIF[fine.motif]}" fill="none" stroke="${tone}" stroke-width="2"/></pattern>` + p(d, `url(#${id}w)`, `${flat} opacity=".3"`);
  return weave + (size > 60 ? l(d, dark(color, 0.7), 15) + l(d, fine.trim, 10) + l(d, dark(fine.trim, 0.55), 5, 'stroke-dasharray="1 7"') : l(d, mix(color, fine.trim, 0.6), 5));
};

// Vải sáng màu chỉ ngả lam nhạt, không xỉn thành xám
const shade = (c) => (Math.min(...rgb(c)) > 175 ? mix(c, '#4a5f94', 0.6) : dark(c, 0.62));
// Mảng có chuyển màu, nếp tối (folds) và nét sáng (shine) nằm gọn bên trong
export function cloth(d, color, { folds = [], shine = [], to = shade(color), from = light(color, 0.1), x = '', plain } = {}) {
  const id = `c${n++}`;
  return `<linearGradient id="${id}g" x1="0.2" y1="0" x2="0.6" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient><clipPath id="${id}"><path d="${d}"/></clipPath>` +
    p(d, `url(#${id}g)`, x) + `<g clip-path="url(#${id})">${fine && !plain ? brocade(d, color, id) : ''}${list(folds).map((f) => p(f, dark(color, 0.78), `${flat} opacity=".82"`)).join('')}${list(shine).map((s) => l(s, light(color, 0.5), 2, 'opacity=".6"')).join('')}</g>` + p(d, 'none');
}

// strands: nét sợi tóc, nửa sáng nửa tối xen kẽ
export const hair = (d, color, strands = []) => cloth(d, color, { from: light(color, 0.2), to: dark(color, 0.4), plain: true }) +
  strands.map((s, i) => l(s, i % 2 ? dark(color, 0.65) : light(color, 0.5), i % 2 ? 1.8 : 2.2, `opacity="${i % 2 ? 0.8 : 0.55}"`)).join('');

export const tassel = (x, y, color, jade = '#8fd0b0') => l(`M${x} ${y}V${y + 24}`, color, 2.5) + c(x, y + 34, 11, jade) + c(x, y + 34, 4, '#2a2022') + p(`M${x - 6} ${y + 52}H${x + 6}L${x + 10} ${y + 96}Q${x} ${y + 102} ${x - 10} ${y + 96}z`, color) + l(`M${x} ${y + 54}V${y + 98}M${x - 4} ${y + 60}L${x - 6} ${y + 96}`, dark(color), 1.4) + l(`M${x} ${y + 45}V${y + 52}`, color, 4);

export const inkScene = (tint) => {
  const paper = mix(tint, '#eadcc0', 0.45);
  return `<radialGradient id="pa" cx=".45" cy=".35" r=".85"><stop offset="0" stop-color="${mix(paper, '#fff6e0', 0.35)}"/><stop offset=".55" stop-color="${mix(paper, tint, 0.35)}"/><stop offset="1" stop-color="${dark(tint, 0.72)}"/></radialGradient>` +
    p('M0 0H260V260H0z', 'url(#pa)') + c(188, 66, 46, '#fff3d6', 'opacity=".55"') +
    p('M0 150L36 96L58 124L92 70L130 132L166 104L204 146L232 118L260 150V260H0z', dark(tint, 0.45), 'opacity=".35"') + p('M0 190Q40 140 74 176Q110 150 150 190Q200 150 260 186V260H0z', dark(tint, 0.6), 'opacity=".5"') +
    p('M0 168Q60 156 120 170T260 164V180Q190 172 130 184T0 180z', '#fff6e0', 'opacity=".3"');
};
