// Biến hình nét mực thành tranh vẽ: khối sáng tối, nét cọ, ánh viền

export const load = (svg) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const hex = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255);

// Làm mờ nhanh bằng ba lượt trung bình trượt
function blur(src, w, h, r) {
  let a = src, b = new Float32Array(w * h);
  for (let n = 0; n < 3; n++) {
    for (const dir of [0, 1]) {
      const L = dir ? h : w, M = dir ? w : h, st = dir ? w : 1, sm = dir ? 1 : w, k = 1 / (2 * r + 1);
      for (let m = 0; m < M; m++) { let s = 0; const o = m * sm; for (let i = -r; i <= r; i++) s += a[o + Math.max(0, Math.min(L - 1, i)) * st]; for (let i = 0; i < L; i++) { b[o + i * st] = s * k; s += a[o + Math.min(L - 1, i + r + 1) * st] - a[o + Math.max(0, i - r) * st]; } }
      [a, b] = [b, a === src ? new Float32Array(w * h) : a];
    }
  }
  return a;
}
function noise(w, h, size, seed = 1) { // nhiễu trơn
  const gw = Math.ceil(w / size) + 2, gh = Math.ceil(h / size) + 2, g = new Float32Array(gw * gh); let s = seed * 9301; for (let i = 0; i < g.length; i++) { s = (s * 16807 + 11) % 2147483647; g[i] = s / 2147483647; }
  const out = new Float32Array(w * h), f = (t) => t * t * (3 - 2 * t);
  for (let y = 0; y < h; y++) { const gy = y / size, y0 = gy | 0, v = f(gy - y0); for (let x = 0; x < w; x++) { const gx = x / size, x0 = gx | 0, u = f(gx - x0), o = y0 * gw + x0; out[y * w + x] = (g[o] * (1 - u) + g[o + 1] * u) * (1 - v) + (g[o + gw] * (1 - u) + g[o + gw + 1] * u) * v; } }
  return out;
}
// Nét cọ: lọc Kuwahara tám múi, kéo dài theo thớ (hướng vuông góc độ dốc màu)
function brush(C, A, w, h, rad) {
  const lum = new Float32Array(w * h); for (let i = 0; i < w * h; i++) lum[i] = 0.3 * C[0][i] + 0.59 * C[1][i] + 0.11 * C[2][i];
  let E = new Float32Array(w * h), F = new Float32Array(w * h), G = new Float32Array(w * h);
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const i = y * w + x, gx = lum[i + 1] - lum[i - 1] + 0.5 * (A[i + 1] - A[i - 1]), gy = lum[i + w] - lum[i - w] + 0.5 * (A[i + w] - A[i - w]); E[i] = gx * gx; F[i] = gx * gy; G[i] = gy * gy; }
  E = blur(E, w, h, 5); F = blur(F, w, h, 5); G = blur(G, w, h, 5);
  const out = [0, 1, 2].map(() => new Float32Array(w * h)), N = 8;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (A[i] < 0.004) { for (let c = 0; c < 3; c++) out[c][i] = C[c][i]; continue; }
    const d = Math.sqrt((E[i] - G[i]) ** 2 + 4 * F[i] * F[i]), l1 = (E[i] + G[i] + d) / 2, l2 = (E[i] + G[i] - d) / 2, an = l1 + l2 > 1e-7 ? (l1 - l2) / (l1 + l2) : 0, th = 0.5 * Math.atan2(2 * F[i], E[i] - G[i]) + Math.PI / 2;
    const ra = rad * (1 + an), rb = rad / (1 + an), ct = Math.cos(th), st = Math.sin(th), S = new Float32Array(N * 8), R = Math.ceil(ra);
    for (let dy = -R; dy <= R; dy++) { const yy = y + dy; if (yy < 0 || yy >= h) continue; for (let dx = -R; dx <= R; dx++) { const xx = x + dx; if (xx < 0 || xx >= w) continue; const u = (dx * ct + dy * st) / ra, v = (-dx * st + dy * ct) / rb, q = u * u + v * v; if (q > 1) continue; const j = yy * w + xx, a = A[j]; if (a < 0.02) continue; const wt = a * Math.exp(-2 * q);
      const put = (k) => { const o = k * 8, r = C[0][j], g = C[1][j], b = C[2][j]; S[o] += r * wt; S[o + 1] += g * wt; S[o + 2] += b * wt; S[o + 3] += r * r * wt; S[o + 4] += g * g * wt; S[o + 5] += b * b * wt; S[o + 6] += wt; };
      if (!dx && !dy) { for (let k = 0; k < N; k++) put(k); } else put(((Math.atan2(v, u) / (2 * Math.PI) + 1) * N + 0.5 | 0) % N); } }
    let sw = 0, r = 0, g = 0, b = 0;
    for (let k = 0; k < N; k++) { const o = k * 8, n = S[o + 6]; if (n < 1e-5) continue; const mr = S[o] / n, mg = S[o + 1] / n, mb = S[o + 2] / n, va = Math.abs(S[o + 3] / n - mr * mr) + Math.abs(S[o + 4] / n - mg * mg) + Math.abs(S[o + 5] / n - mb * mb), q = 1 / (1 + (255 * va) ** 4); sw += q; r += mr * q; g += mg * q; b += mb * q; }
    if (sw > 0) { out[0][i] = r / sw; out[1][i] = g / sw; out[2][i] = b / sw; } else for (let c = 0; c < 3; c++) out[c][i] = C[c][i];
  }
  return out;
}
const read = (cv) => { const { width: w, height: h } = cv, d = cv.getContext('2d').getImageData(0, 0, w, h).data, C = [0, 1, 2].map(() => new Float32Array(w * h)), A = new Float32Array(w * h); for (let i = 0; i < w * h; i++) { A[i] = d[i * 4 + 3] / 255; for (let c = 0; c < 3; c++) C[c][i] = d[i * 4 + c] / 255; } return { C, A, w, h }; };

// cv: canvas có nền trong; rim: màu ánh viền; k: tỉ lệ so với khung 600; rad: cỡ nét cọ; lit: độ mạnh của khối
export function paint(cv, rim, { k = 2, rad = 4, lit = 1, seed = 3, floor = true, keep = null } = {}) {
  const { C, A, w, h } = read(cv), n = w * h, rgb = hex(rim), lum = new Float32Array(n);
  for (let i = 0; i < n; i++) lum[i] = (0.3 * C[0][i] + 0.59 * C[1][i] + 0.11 * C[2][i]) * A[i];
  // Độ cao giả: phồng theo dáng người ở ba cỡ, cộng khối của từng mảng màu (đường mực thành rãnh)
  const R = (v) => Math.max(1, Math.round(v * k)), a1 = blur(A, w, h, R(16)), a2 = blur(A, w, h, R(5)), l1 = blur(lum, w, h, R(2.2)), l2 = blur(lum, w, h, R(7)), l3 = blur(lum, w, h, R(22));
  const hgt = new Float32Array(n); for (let i = 0; i < n; i++) hgt[i] = a1[i] * 34 + a2[i] * 7 + l1[i] * 5 + l2[i] * 13;
  const big = noise(w, h, 60 * k, seed), mid = noise(w, h, 9 * k, seed + 4), fin = noise(w, h, 1.6 * k, seed + 9), grain = noise(w, h, 1, seed + 2);
  const L = [-0.52, -0.62, 0.59], O = [0, 1, 2].map(() => new Float32Array(n));
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x; if (A[i] < 0.004) continue;
    const gx = (hgt[i + 1] - hgt[i - 1]) * k * 1.5, gy = (hgt[i + w] - hgt[i - w]) * k * 1.5, q = 1 / Math.hypot(gx, gy, 1), nx = -gx * q, ny = -gy * q, nz = q;
    const dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), spec = Math.max(0, nx * -0.3 + ny * -0.38 + nz * 0.87) ** 26, back = Math.max(0, nx * 0.86 - ny * 0.15) ** 1.7 * (1 - nz * 0.4), up = y / h;
    const ao = Math.min(1, 0.62 + 0.55 * (lum[i] - l3[i] + 0.35) / 0.7), fall = floor ? 1.1 - 0.42 * Math.max(0, up - 0.35) / 0.65 : 1.03;
    const sh = (0.5 + 0.95 * dif) * (0.78 + 0.22 * ao) * fall * (0.9 + 0.2 * big[i]), m = keep ? keep[i] : 0, e = lit * (1 - m);
    const light = 1 + (sh - 1) * e, warm = (light - 1) * 0.5;
    for (let c = 0; c < 3; c++) {
      let v = C[c][i] * light; v *= 1 + (c === 0 ? warm : c === 2 ? -warm * 0.7 : warm * 0.12); // sáng ngả ấm, tối ngả lạnh
      v += (1 - light > 0 ? (1 - light) * [0.02, 0.025, 0.07][c] : 0) + spec * 0.2 * e * (0.35 + lum[i]) + back * 0.62 * rgb[c] * e;
      v += (mid[i] - 0.5) * 0.06 * e + (fin[i] - 0.5) * 0.035 * e; O[c][i] = v;
    }
  }
  const B = rad ? brush(O, A, w, h, rad) : O, out = canvas(w, h), ctx = out.getContext('2d'), im = ctx.createImageData(w, h);
  for (let i = 0; i < n; i++) { const m = keep ? keep[i] : 0; for (let c = 0; c < 3; c++) { let v = B[c][i] * (1 - m * 0.75) + O[c][i] * m * 0.75; v += (grain[i] - 0.5) * 0.012; v = Math.max(0, Math.min(1, v)); v = v + (v * v * (3 - 2 * v) - v) * 0.45; im.data[i * 4 + c] = v * 255; } im.data[i * 4 + 3] = A[i] * 255; }
  ctx.putImageData(im, 0, 0); return out;
}
// Vùng mặt: nét cọ nhỏ lại để giữ mắt mũi
export const faceMask = (w, h, x, y, r) => { const m = new Float32Array(w * h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const d = Math.hypot(i - x, (j - y) * 0.9) / r; m[j * w + i] = d < 0.6 ? 1 : d < 1 ? (1 - d) / 0.4 : 0; } return m; };
export const draw = (img, w, h) => { const c = canvas(w, h); c.getContext('2d').drawImage(img, 0, 0, w, h); return c; };
