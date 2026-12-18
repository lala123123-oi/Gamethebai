// Hình tướng: hào quang sau lưng, góc chụp ảnh đại diện, và hai hàm xuất SVG. Người vẽ ở heroMen.js và heroWomen.js.
import { c, flat, glow, INK, inkScene, p, resetIds, setFine } from './svgKit.js';
import { resetEyes } from './face.js';
import { scenic } from './gear.js';
import { MEN } from './heroMen.js';
import { WOMEN } from './heroWomen.js';
import { halo } from './evoArt.js';
import { DEMON_AURA, DEMON_RIM, DEMON_VIEW, DEMONS } from './demonArt.js';

export const HEROES = { ...MEN, ...WOMEN, ...DEMONS }; // DEMONS: Boss sự kiện, vẽ cùng một cách

// Hào quang sau lưng, lấy từ hình cảnh tuyệt kỹ
const around = (key, list) => list.map(([x, y, w, a = 0, flipX = 1]) => scenic(key, x, y, w, { a, flipX })).join('');
const disc = (color, o = 0.25, y = 190, r = 165) => c(300, y, r, color, `${flat} opacity="${o}"`);
export const AURA = {
  thietson: () => disc('#ff7a2a') + scenic('seal-mountain', 300, 200, 470, { color: '#ff9a3a', o: 0.9 }) + glow(around('rock', [[70, 250, 84, 10], [120, 110, 58, 60], [530, 240, 78, -30], [490, 90, 54, 100], [60, 420, 52, 30], [552, 400, 60, 80]])),
  thienco: () => disc('#2affc0', 0.2) + [-108, -86, -64, -42, -21, 0, 21, 42, 64, 86, 108].map((a) => scenic('plume', 306 + 176 * Math.sin(a / 57.3), 250 - 176 * Math.cos(a / 57.3), 80, { a })).join(''),
  thanhhuyen: () => disc('#dceaf6', 0.35, 200, 190) + scenic('flow', 300, 210, 480),
  langtieu: () => disc('#4a7ad0', 0.35, 190, 200) + scenic('crescent', 296, 196, 420) + scenic('mist', 90, 380, 300, { o: 0.75 }) + scenic('mist', 510, 420, 300, { o: 0.75, flipX: -1 }),
  nguyettam: () => disc('#8adcff', 0.35, 200, 190) + scenic('icebloom', 300, 200, 480),
  tinhtam: () => disc('#8af0b8', 0.35, 205, 180) + scenic('wreath', 300, 214, 500) + scenic('bamboo', 62, 500, 130, { a: -5 }) + scenic('bamboo', 544, 520, 120, { a: 6, flipX: -1 }),
  thienlang: () => disc('#2a4ac0', 0.5, 215, 200) + glow(scenic('starmap', 306, 214, 560)) + scenic('starwolf', 190, 566, 310, { flipX: -1, a: 8, o: 0.95 }),
  daminh: () => disc('#ff4a12', 0.5, 210, 210) + glow(scenic('firewheel', 300, 212, 520)),
  hoalinh: () => disc('#ff8a2a', 0.4, 200, 170) + glow(scenic('phwings', 300, 250, 640)),
  xichhuyet: () => disc('#b80c18', 0.85, 190, 160) + scenic('banners', 300, 300, 640, { o: 0.95 }) + glow(p('M70 640Q30 520 90 430Q96 480 120 490Q112 400 170 340Q164 440 196 490Q210 570 160 640zM530 640Q570 520 510 430Q504 480 480 490Q488 400 430 340Q436 440 404 490Q390 570 440 640z', '#c8160e') + p('M100 640Q74 560 108 500Q124 540 142 480Q168 560 148 640zM500 640Q526 560 492 500Q476 540 458 480Q432 560 452 640z', '#ff8a2a', flat)),
  tuhu: () => disc('#7a4aff', 0.35, 205, 200) + glow(scenic('swordhalo', 300, 206, 560)),
  voanh: () => disc('#7ac81e', 0.42, 205, 200) + glow(scenic('venomring', 300, 208, 570)),
  diettuyet: () => disc('#8ad0ff', 0.4, 205, 200) + glow(scenic('ninelotus', 300, 208, 560)) + scenic('icelotus', 300, 742, 500),
  phanthien: () => disc('#c01a5a', 0.5, 210, 215) + glow(scenic('ninefires', 300, 214, 580)),
  macanh: () => disc('#c41a34', 0.9, 200, 150) + scenic('enso', 300, 210, 500),
  honglien: () => scenic('blossom', 300, 200, 480, { o: 0.96 }),
  kinhngu: () => disc('#2ab4ff') + scenic('whale', 300, 150, 530, { a: -8 }),
  dongnhan: () => disc('#ffc83a', 0.3) + glow(scenic('seal-coin', 300, 200, 480, { color: '#ffd060' })),
  bachhoa: () => disc('#ff7a1a', 0.3) + scenic('seal-gear', 300, 200, 500, { color: '#e87a2a' }) + glow(p('M60 420Q30 330 80 260Q84 300 104 310Q100 240 150 190Q144 280 170 320Q180 380 140 430zM540 420Q570 330 520 260Q516 300 496 310Q500 240 450 190Q456 280 430 320Q420 380 460 430z', '#ff6a1a') + p('M86 420Q66 350 96 310Q110 340 126 290Q150 370 124 424zM514 420Q534 350 504 310Q490 340 474 290Q450 370 476 424z', '#ffd24a', flat)),
};

// Góc chụp ảnh đại diện: [tâm x, tâm y, bề rộng khung, độ nghiêng máy]. Khung nhỏ là cận mặt, khung lớn là thấy cả vai và vũ khí
export const VIEW = {
  thietson: [300, 206, 280, 0], thienco: [300, 196, 220, 12], vanhac: [300, 184, 240, 6], thanhhuyen: [300, 236, 230, -5], langtieu: [304, 186, 220, -8],
  macanh: [288, 268, 210, 6], voanh: [308, 206, 220, 10], honglien: [300, 186, 250, 0], kinhngu: [286, 198, 250, 8], dongnhan: [300, 206, 230, 0],
  bachhoa: [292, 218, 240, -10], nguyettam: [252, 198, 220, 8], tinhtam: [320, 190, 210, -4], thienlang: [368, 178, 258, -8], daminh: [296, 182, 240, 0], hoalinh: [322, 190, 240, -10],
  xichhuyet: [254, 270, 250, 8], tuhu: [304, 174, 230, -5], diettuyet: [312, 192, 226, 5], phanthien: [300, 186, 290, -4],
};

// Màu sáng hắt từ sau lưng, viền theo mép phải của người
export const RIM = {
  thietson: '#ff8a2a', thienco: '#2affc0', vanhac: '#7ae0ff', thanhhuyen: '#a8d0ff', langtieu: '#5aa0ff', macanh: '#ff2a44', voanh: '#a8ff2a', honglien: '#ff7ab0', kinhngu: '#3ac8ff',
  dongnhan: '#ffd04a', bachhoa: '#ff8a1a', nguyettam: '#9aeaff', tinhtam: '#7affb8', thienlang: '#ffc93a', daminh: '#ff5a1a', hoalinh: '#ffb02a', xichhuyet: '#ff3a1a', tuhu: '#b07aff', diettuyet: '#7ad4ff', phanthien: '#ff3a8a',
};
// Viền mực dày quanh dáng người, mép trái sáng trắng, mép phải hắt màu
// k: tỉ lệ phóng của hình, để nét viền phóng theo
// evo: tướng đã tiến hóa có thêm lớp khí rực quanh người, bậc cuối thì viền vàng
export const inkFilter = (rim, k = 1, evo = 0) => {
  const edge = (dx, dy, color, o, name) => `<feOffset in="solid" dx="${dx * k}" dy="${dy * k}" result="${name}o"/><feComposite in="solid" in2="${name}o" operator="out"/><feGaussianBlur stdDeviation="0.6" result="${name}e"/><feFlood flood-color="${color}" flood-opacity="${o}"/><feComposite in2="${name}e" operator="in" result="${name}"/>`;
  return `<filter id="man" color-interpolation-filters="sRGB" filterUnits="userSpaceOnUse" x="-60" y="-120" width="720" height="960"><feComponentTransfer in="SourceAlpha" result="solid"><feFuncA type="linear" slope="2.6" intercept="-1.3"/></feComponentTransfer><feMorphology in="solid" operator="dilate" radius="${2.6 * k}"/><feGaussianBlur stdDeviation="0.6" result="fat"/><feFlood flood-color="#0c060a"/><feComposite in2="fat" operator="in" result="line"/>${edge(5, 4, '#fff6e8', 0.55, 'lit')}${edge(-7, 1, rim, 0.95, 'rim')}${evo ? `<feMorphology in="solid" operator="dilate" radius="${(3 + evo * 2) * k}"/><feGaussianBlur stdDeviation="${(3 + evo * 2) * k}" result="soft"/><feFlood flood-color="${evo === 3 ? '#ffd45a' : rim}"/><feComposite in2="soft" operator="in" result="ki"/>` : ''}<feMerge>${evo ? '<feMergeNode in="ki"/><feMergeNode in="ki"/>' : ''}<feMergeNode in="line"/><feMergeNode in="SourceGraphic"/><feMergeNode in="lit"/><feMergeNode in="rim"/></feMerge></filter>`;
};

/* ---------- Xuất hình ---------- */
// Hào quang nhạt dần về mép khung, để không thấy vết cắt ngang
export const SOFT = '<filter id="softb" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="13"/></filter><mask id="soft" maskUnits="userSpaceOnUse" x="-20" y="-20" width="640" height="860"><rect x="26" y="26" width="548" height="860" rx="60" fill="#fff" stroke="none" filter="url(#softb)"/></mask>';
// cam: phép đặt máy quay (chỉ dùng cho ảnh đại diện). Bộ lọc viền nằm ngoài phép xoay để nét không bị răng cưa
// Vòng sáng nằm giữa hào quang và người. Đôi cánh là ảnh riêng (wingsSvg trong evoArt.js), gắn ở giữa hai vai
export const shoulder = (id) => ({ x: VIEW[id][0], y: VIEW[id][1] + 84 });
const regalia = (id, evo) => { const [x, y] = VIEW[id]; return evo ? `<g transform="translate(${x} ${y - 8})" filter="url(#glow)">${halo(evo, RIM[id])}</g>` : ''; };
const group = (id, aura = true, cam = '', k = 1, evo = 0) => `<defs>${inkFilter(RIM[id], k, evo)}<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>${cam ? '' : SOFT}</defs><g stroke="${INK}" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"><g transform="${cam}"${cam ? '' : ' mask="url(#soft)"'}>${(aura && AURA[id]?.()) || ''}${regalia(id, evo)}</g><g filter="url(#man)"><g transform="${cam}">${HEROES[id]()}</g></g></g>`;

// Bản vẽ kỹ của người, không hào quang: nét mảnh, vải có hoa văn thêu. tools/ve-tuong.html tô khối và nét cọ lên bản này
const MOTIFS = { thietson: 'fret', thienco: 'star', vanhac: 'cloud', thanhhuyen: 'cloud', langtieu: 'star', macanh: 'fret', voanh: 'scale', honglien: 'bloom', kinhngu: 'wave', dongnhan: 'fret', bachhoa: 'flame', nguyettam: 'star', tinhtam: 'bloom', thienlang: 'star', daminh: 'scale', hoalinh: 'flame', xichhuyet: 'scale', tuhu: 'cloud', diettuyet: 'bloom', phanthien: 'flame' };
export const GLOW = '<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
// what: 'man' | 'aura' | 'scene'; frame: [rộng, cao] của khung nhìn; cam: phép đặt máy quay; px: bề rộng ảnh xuất ra
export function fineSvg(id, { what = 'man', awake = false, frame: [w, h] = [600, 800], cam = '', px = 1080, tint } = {}) {
  resetIds(); resetEyes(awake ? RIM[id] : null); setFine({ motif: MOTIFS[id], trim: ['vanhac', 'thanhhuyen', 'nguyettam', 'diettuyet', 'tuhu'].includes(id) ? '#a8bcd8' : '#c89a48' });
  const art = { man: () => HEROES[id](), aura: () => AURA[id]?.() ?? '', scene: () => inkScene(tint) }[what](); setFine(null);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${Math.round((px * h) / w)}" viewBox="0 0 ${w} ${h}"><defs>${GLOW}${SOFT}</defs><g stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"${what === 'aura' && !cam ? ' mask="url(#soft)"' : ''}><g transform="${cam}">${art}</g></g></svg>`;
}

// aura = false: chỉ lấy người, không có hào quang
export function spriteSvg(id, aura, evo = 0) {
  resetIds();
  resetEyes(evo ? RIM[id] : null);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">${group(id, aura, '', 1, evo)}</svg>`;
}

export function portraitSvg(id, tint, evo = 0) {
  resetIds();
  resetEyes(evo ? RIM[id] : null);
  const [x, y, size, a = 0] = VIEW[id], k = 260 / size;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 260 260"><g stroke="none">${inkScene('#' + tint.toString(16).padStart(6, '0'))}</g>${group(id, true, `translate(130 130) rotate(${a}) scale(${k}) translate(${-x} ${-y})`, k, evo)}</svg>`;
}
Object.assign(AURA, DEMON_AURA); Object.assign(VIEW, DEMON_VIEW); Object.assign(RIM, DEMON_RIM); Object.assign(MOTIFS, { huyetma: 'flame' });
