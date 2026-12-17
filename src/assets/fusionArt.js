// Hình người hợp thể (champions/fusions.js): hiện thân đứng trước mặc chiến bào nhuộm hai màu, người kia hóa pháp tướng khổng lồ sau lưng.
import { c, flat, inkScene, resetIds } from './svgKit.js';
import { resetEyes } from './face.js';
import { scenic } from './gear.js';
import { halo } from './evoArt.js';
import { AURA, GLOW, HEROES, RIM, SOFT, VIEW, inkFilter } from './heroArt.js';

const FACE = { x: 300, y: 318 }, GHOST = { x: 300, y: 156 }; // chỗ đặt mặt của hiện thân và của pháp tướng
const place = (id, { x, y }, k) => `translate(${x - VIEW[id][0] * k} ${y - VIEW[id][1] * k}) scale(${k})`;

// Pháp tướng: cả người ngả về một màu sáng, viền rực, mờ dần xuống chân
const spirit = (id) => {
  const hex = RIM[id], [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255), row = (v) => [0.42, 0.5, 0.2].map((w) => (w * (0.3 + 0.75 * v)).toFixed(3)).join(' ') + ` 0 ${(v * 0.1).toFixed(3)}`;
  return `<filter id="ghost" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="-200" y="-200" width="1000" height="1200"><feColorMatrix in="SourceGraphic" values="${row(r)} ${row(g)} ${row(b)} 0 0 0 1 0" result="tone"/><feMorphology in="SourceAlpha" operator="dilate" radius="4"/><feGaussianBlur stdDeviation="9" result="soft"/><feFlood flood-color="${hex}"/><feComposite in2="soft" operator="in" result="ki"/><feMorphology in="SourceAlpha" operator="dilate" radius="2.4" result="fat"/><feFlood flood-color="#fff8e0"/><feComposite in2="fat" operator="in" result="edge"/><feMerge><feMergeNode in="ki"/><feMergeNode in="ki"/><feMergeNode in="edge"/><feMergeNode in="tone"/></feMerge></filter>`;
};

function body({ pair, front }, cam = '', k = 1) {
  const back = pair.find((x) => x !== front), [p, q] = [RIM[front], RIM[back]], size = 0.82;
  const man = `<g transform="${place(front, FACE, size)}">${HEROES[front]()}</g>`;
  resetEyes(q);
  const ghost = `<g filter="url(#ghost)" opacity=".92"><g transform="${place(back, GHOST, 1.42)}">${HEROES[back]()}</g></g>`;
  return `<defs>${inkFilter(p, k, 3)}${GLOW}${cam ? '' : SOFT}${spirit(back)}
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#fff"/><stop offset=".86" stop-color="#000"/></linearGradient><mask id="sink" maskUnits="userSpaceOnUse" x="-200" y="-200" width="1000" height="1010"><rect x="-200" y="-200" width="1000" height="1010" fill="url(#fade)" stroke="none"/></mask>
    <linearGradient id="dye" x1="0" y1="0" x2="1" y2="0"><stop offset=".3" stop-color="${q}" stop-opacity="0"/><stop offset=".85" stop-color="${q}" stop-opacity=".62"/></linearGradient><filter id="flat"><feColorMatrix values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"/></filter></defs>
    <g stroke="#14080c" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><g transform="${cam}"${cam ? '' : ' mask="url(#soft)"'}>
      ${c(300, 190, 230, q, `${flat} opacity=".35"`)}<g opacity=".55">${AURA[back]?.() ?? ''}</g><g filter="url(#glow)" transform="translate(${GHOST.x} ${GHOST.y - 10}) scale(1.3)">${halo(3, q)}</g>
      <g mask="url(#sink)">${ghost}</g><g filter="url(#glow)" transform="translate(${FACE.x} ${FACE.y - 8}) scale(.78)">${halo(3, p)}</g></g>
      <g filter="url(#man)"><g transform="${cam}">${man}<g style="mix-blend-mode:color"><mask id="cut" maskUnits="userSpaceOnUse" x="-100" y="-100" width="800" height="1000"><g filter="url(#flat)">${man}</g></mask><rect x="60" y="60" width="480" height="760" fill="url(#dye)" stroke="none" mask="url(#cut)"/></g></g></g></g>`;
}
export function fusedSprite(form) { resetIds(); resetEyes(RIM[form.front]); return `<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 600 800">${body(form)}</svg>`; }
// Ảnh thẻ: khung thấy cả hai gương mặt
export function fusedPortrait(form) { resetIds(); resetEyes(RIM[form.front]); const k = 260 / 400; return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 260 260"><g stroke="none">${inkScene(RIM[form.pair.find((x) => x !== form.front)])}</g>${body(form, `translate(130 130) scale(${k}) translate(-300 -236)`, k)}</svg>`; }
