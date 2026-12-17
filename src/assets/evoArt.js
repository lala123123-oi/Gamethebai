// Hình của tướng đã tiến hóa: đôi cánh ghép từ vũ khí riêng, vòng sáng và vương miện sau đầu.
import { c, flat, INK, l, p } from './svgKit.js';
import { SCENE_ART } from './sceneArt.js';
import { FX_ART } from './fxArt.js';

// wing: [hình làm lông vũ, hệ số dài, màu tô nếu hình trắng]
export const EVO_ART = {
  thietson: { wing: ['shard', 0.95, '#ff9a4a'] }, thienco: { wing: ['plume', 1] },
  vanhac: { wing: ['blade', 1] }, thanhhuyen: { wing: ['whisk', 0.95] },
  tuhu: { wing: ['soul', 1] }, langtieu: { wing: ['moonsword', 1] },
  macanh: { wing: ['shard', 1, '#a01028'] }, voanh: { wing: ['soulneedle', 1] },
  honglien: { wing: ['petal', 0.9] }, kinhngu: { wing: ['harpoon', 1.05] },
  dongnhan: { wing: ['palm', 0.8] }, bachhoa: { wing: ['flame', 0.95, '#ff7a1a'] },
  nguyettam: { wing: ['icesword', 1] }, tinhtam: { wing: ['petal', 1, '#7af0b0'] }, thienlang: { wing: ['stararrow', 1] },
  daminh: { wing: ['mablade', 1] }, hoalinh: { wing: ['phfeather', 0.95] },
  xichhuyet: { wing: ['bigblade', 1] }, diettuyet: { wing: ['frostblade', 1] },
  phanthien: { wing: ['hellblade', 0.9] },
};

const GOLD = '#ffd45a', f = (v) => Math.round(v * 10) / 10;
// Một lông vũ hướng ra ngoài theo góc a (0 là thẳng lên), gốc cách tâm r
function feather([key, k, color], a, len, r) {
  const [w, h, body] = FX_ART[key] ?? SCENE_ART[key], s = (len * k) / h;
  return `<g transform="rotate(${f(a)}) translate(0 ${-r}) scale(${s.toFixed(3)}) translate(${-w / 2} ${-h})" stroke="${INK}" stroke-width="4">${color ? body.replace(/fill="#(fff|ffb3c4|e8e0e4|c8c0c4)"/g, `fill="${color}"`) : body}</g>`;
}
const fan = (wing, n, from, to, len, r) => Array.from({ length: n }, (_, i) => { const u = n > 1 ? i / (n - 1) : 0, a = from + (to - from) * u, L = len * (1 - Math.abs(u - 0.35) * 0.42); return feather(wing, -a, L, r) + feather(wing, a, L, r); }).join('');

// Cánh, gốc (0, 0) ở giữa hai vai
export function wings(id, evo) {
  const { wing } = EVO_ART[id];
  return [
    () => '',
    () => fan(wing, 3, 52, 104, 400, 60),
    () => fan(wing, 5, 36, 116, 440, 60),
    () => fan(wing, 8, 20, 130, 460, 70) + fan(wing, 6, 32, 118, 300, 50),
  ][evo]();
}
// Vòng sáng và vương miện sau đầu, gốc ở giữa mặt
export function halo(evo, color) {
  if (!evo) return '';
  const ring = (r, w, col, o = 1) => c(0, 0, r, 'none', `stroke="${col}" stroke-width="${w}" opacity="${o}"`);
  const spikes = (n, r, len, w, col) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${f((i * 360) / n)})">${p(`M${-w} ${-r}L0 ${-r - len * (i % 2 ? 0.55 : 1)}L${w} ${-r}z`, col, flat)}</g>`).join('');
  if (evo === 1) return ring(118, 7, color, 0.9) + ring(104, 2.5, '#ffffff', 0.7);
  if (evo === 2) return spikes(20, 124, 34, 8, color) + ring(122, 8, color) + ring(106, 3, '#ffffff', 0.8);
  return spikes(24, 128, 74, 10, GOLD) + spikes(24, 128, 34, 5, '#fff8d8') + ring(126, 11, GOLD) + ring(112, 3, '#ffffff') + ring(98, 5, color, 0.9) + [0, 45, 90, 135].map((a) => `<g transform="rotate(${a + 22.5})">${l('M0 -98V98', GOLD, 2, 'opacity=".4"')}</g>`).join('');
}
// Đôi cánh là ảnh riêng vì rộng hơn khung hình tướng. Bề ngang 1080 tính theo đơn vị của hình tướng (rộng 600)
// Người hợp thể: cánh trái của người này, cánh phải của người kia, dài hơn bậc cuối
export const twinWingsSvg = (a, b) => { const side = (id, s) => `<g clip-path="url(#w${s})">${fan(EVO_ART[id].wing, 9, 14, 136, 500, 66)}${fan(EVO_ART[id].wing, 7, 26, 124, 330, 48)}</g>`; return `<svg xmlns="http://www.w3.org/2000/svg" width="780" height="624" viewBox="-540 -520 1080 864"><defs><clipPath id="w0"><rect x="-560" y="-540" width="560" height="900"/></clipPath><clipPath id="w1"><rect x="0" y="-540" width="560" height="900"/></clipPath></defs><g stroke-linejoin="round" stroke-linecap="round">${side(a, 0)}${side(b, 1)}</g></svg>`; };
export const wingsSvg = (id, evo) => `<svg xmlns="http://www.w3.org/2000/svg" width="780" height="624" viewBox="-540 -520 1080 864"><g stroke-linejoin="round" stroke-linecap="round">${wings(id, evo)}</g></svg>`;
