// Huy hiệu tròn của năm môn phái, khung 120x120.
const p = (d, fill = '#fff3d0', x = '') => `<path d="${d}" fill="${fill}" ${x}/>`;
const SYMBOL = {
  // Chữ Vạn cách điệu thành bánh xe pháp luân
  thieulam: '<circle cx="60" cy="60" r="27" fill="none" stroke="#fff3d0" stroke-width="7"/>' + Array.from({ length: 8 }, (_, i) => p('M57 52H63V22L60 16L57 22z', undefined, `transform="rotate(${i * 45} 60 60)"`)).join('') + '<circle cx="60" cy="60" r="9" fill="#fff3d0"/>',
  // Thái cực
  vodang: '<circle cx="60" cy="60" r="37" fill="#12202c"/>' + p('M60 23A18.500 18.500 0 0 1 60 60A18.500 18.500 0 0 0 60 97A37 37 0 0 1 60 23z') + '<circle cx="60" cy="41.500" r="6" fill="#fff3d0"/><circle cx="60" cy="78.500" r="6" fill="#12202c"/>',
  // Phi tiêu bốn cánh
  duongmon: Array.from({ length: 4 }, (_, i) => p('M60 60L48 46L60 16L72 46z', i % 2 ? '#d8c8f0' : '#fff3d0', `transform="rotate(${i * 90} 60 60)"`)).join('') + '<circle cx="60" cy="60" r="8" fill="#3a2160"/>',
  // Bạch liên
  ngami: p('M60 88Q22 88 18 58Q44 56 60 88zM60 88Q98 88 102 58Q76 56 60 88z', '#ffd8e6') + p('M60 88Q32 68 36 36Q56 46 60 88zM60 88Q88 68 84 36Q64 46 60 88z', '#ffeaf2') + p('M60 88Q42 54 60 22Q78 54 60 88z', '#ffffff'),
  // Thánh hỏa
  minhgiao: p('M62 16Q90 48 86 70Q82 98 60 98Q38 98 34 72Q34 56 46 44Q48 58 56 58Q50 36 62 16z', '#ffe08a') + p('M60 56Q74 72 72 82Q70 94 60 94Q50 94 49 82Q50 70 60 56z', '#e04a2a'),
};
const hex = (c, k) => '#' + [16, 8, 0].map((s) => Math.round(((c >> s) & 255) * k).toString(16).padStart(2, '0')).join('');
export const sectSvg = (id, color) => `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120"><radialGradient id="g" cx=".35" cy=".3" r=".9"><stop offset="0" stop-color="${hex(color, 1)}"/><stop offset="1" stop-color="${hex(color, 0.42)}"/></radialGradient><circle cx="60" cy="60" r="58" fill="#0d0708"/><circle cx="60" cy="60" r="54" fill="#e0b860"/><circle cx="60" cy="60" r="47" fill="url(#g)" stroke="#5e4320" stroke-width="3"/><g transform="translate(60 60) scale(.9) translate(-60 -60)" stroke="#1b1215" stroke-width="2.500" stroke-linejoin="round">${SYMBOL[id]}</g></svg>`;
