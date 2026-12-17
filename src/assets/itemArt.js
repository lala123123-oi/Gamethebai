// Hình trang bị, khung 100x100.
const K = '#120a09';
const p = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`;
const line = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}"/>`;
const dark = (d) => p(d, '#000', 'stroke="none" opacity=".25"');

const ART = {
  thankiem: p('M78 8L88 18L46 66L34 54z', '#3a2420') + line('M80 18L64 34L66 42L50 48L48 58', '#ff8a3c', 5) + line('M80 18L64 34L66 42L50 48', '#ffd27a', 2) + p('M24 48L52 76L44 82L18 56z', '#b98a3c') + p('M30 66L36 72L18 92L8 82z', '#5a3322'),
  luoixuong: p('M20 92Q10 88 12 78L34 56L46 68L26 90z', '#5a3322') + p('M32 52Q40 18 88 8Q84 30 66 36Q72 44 60 48Q64 58 48 70z', '#e0d3b8') + dark('M88 8Q84 30 66 36Q72 44 60 48Q64 58 48 70L42 62Q70 30 88 8z') + line('M30 50L50 72', '#b98a3c', 7),
  chuytro: line('M20 88L58 46', K, 14) + line('M20 88L58 46', '#6a4428', 8) + p('M50 22L72 10L90 24L88 50L66 60L46 46z', '#6d6763') + dark('M90 24L88 50L66 60L68 36z') + line('M50 22L68 36L90 24M68 36L66 60', K, 2.5) + line('M56 34L64 44M76 38L78 48', '#ff8a3c', 4),
  aovay: p('M28 14L42 22H58L72 14L90 32L78 46L76 90H24L22 46L10 32z', '#5a4038') + [34, 50, 66].map((y, r) => [30, 43, 57, 70].map((x) => p(`M${x - 8} ${y}h16q0 14 -8 18q-8 -4 -8 -18z`, r % 2 ? '#8c5a42' : '#a8684a')).join('')).join('') + line('M42 22Q50 32 58 22', '#b98a3c', 5),
  giapdong: p('M24 16Q50 26 76 16L88 34Q82 44 80 60Q72 86 50 92Q28 86 20 60Q18 44 12 34z', '#b08a48') + dark('M76 16L88 34Q82 44 80 60Q72 86 50 92Q66 60 60 20z') + line('M24 46Q50 58 76 46M50 24V90', '#6e4c1c', 3) + line('M62 28L56 42L66 52L60 70', K, 3),
  choangmuoi: p('M50 8Q74 10 76 34L92 88L72 82L60 94L50 84L38 94L28 82L8 88L24 34Q26 10 50 8z', '#35303a') + p('M50 18Q64 20 64 38Q50 50 36 38Q36 20 50 18z', K) + line('M32 46L24 80M50 50V80M68 46L76 80', '#5a5260', 3) + p('M44 42h12v10h-12z', '#c4582e'),
  longqua: p('M22 92Q20 40 74 8Q92 40 60 68Q44 80 30 78z', '#2c2f3a') + line('M16 96Q34 56 70 18', '#8a90a0', 3) + line('M60 68L52 54M72 52L60 42M78 34L68 28', K, 3) + p('M74 8Q92 40 70 58Q78 34 74 8z', '#ff7a3c', 'opacity=".85"'),
  manhtroi: p('M50 6L82 28L90 62L58 94L24 80L10 42z', '#2a1512') + line('M50 6L46 36L10 42M46 36L60 56L90 62M60 56L44 70L58 94M44 70L24 80', '#e2581e', 7) + line('M50 6L46 36L10 42M46 36L60 56L90 62M60 56L44 70L58 94', '#ffd27a', 2.5),
  chuongnho: line('M50 6Q34 10 38 24M50 6Q66 10 62 24', '#8c2f26', 5) + p('M36 24H64Q70 60 84 76H16Q30 60 36 24z', '#a8684a') + dark('M64 24Q70 60 84 76H58Q60 44 56 24z') + line('M33 40H67M27 58H73', '#6b3a28', 4) + p('M14 74H86V84H14z', '#c78a62') + `<circle cx="50" cy="90" r="6" fill="#5a3322"/>`,
  haitinh: [[0, '#eefaff', '#6ab4e0'], [1, '#d4f0ff', '#4a90c8']].map(([i, a, b]) => `<g transform="translate(${i * 100} 0) scale(${i ? -1 : 1} 1)">${p('M84 8L70 12L34 52L42 60L80 24z', a) + p('M84 8L80 24L42 60L38 56z', b) + p('M26 48L46 68L38 72L22 56z', '#c8d8e8') + p('M30 62L36 68L18 88L10 80z', '#26406a')}</g>`).join('') + p('M50 34L55 42L50 50L45 42z', '#8ad8ff', 'stroke-width="2"'),
  giapsuong: p('M24 12L40 22H60L76 12L94 30L82 44L78 72L50 94L22 72L18 44L6 30z', '#5a86b8') + dark('M60 22L76 12L94 30L82 44L78 72L50 94V22z') + p('M50 30L62 44L58 66L50 74L42 66L38 44z', '#dff4ff') + line('M40 22L50 30L60 22M26 48L40 56M74 48L60 56M28 64L42 68M72 64L58 68', '#c8ecff', 3) + p('M24 12L10 6L6 30zM76 12L90 6L94 30z', '#dff4ff') + p('M50 42L54 50L50 60L46 50z', '#3a8af0', 'stroke-width="2"'),
  ngocsao: line('M20 6Q50 30 80 6', '#8a9ab8', 4) + p('M50 18L58 42L84 38L64 56L76 82L50 68L24 82L36 56L16 38L42 42z', '#7ac8f4') + p('M50 18L58 42L84 38L64 56L50 54z', '#e8faff', 'stroke-width="1.5"') + dark('M64 56L76 82L50 68V54z') + p('M50 42L60 54L50 66L40 54z', '#fff', 'stroke-width="2"'),
  nanhma: p('M30 60Q18 24 46 4Q42 30 54 48zM50 64Q46 26 74 10Q66 36 72 54zM68 70Q72 42 94 30Q84 50 86 66z', '#f0d8d0') + p('M46 4Q42 30 54 48L46 54Q36 28 46 4zM74 10Q66 36 72 54L64 58Q58 34 74 10z', '#c81e2c', 'stroke-width="1.5"') + p('M18 58L88 62L80 82L60 94H34L14 80z', '#3a161c') + line('M20 68L84 72', '#c88a3a', 4) + p('M50 72L58 80L50 90L42 80z', '#ff3a4a', 'stroke-width="2"'),
  giapma: p('M26 14L42 24H58L74 14L94 34L80 46L84 70L64 92H36L16 70L20 46L6 34z', '#54141e') + dark('M58 24L74 14L94 34L80 46L84 70L64 92H50V24z') + p('M30 34L48 44V58L34 52zM70 34L52 44V58L66 52z', '#ff4a4a') + line('M34 64L50 72L66 64M38 76L50 82L62 76', '#c88a3a', 4) + p('M26 14L14 2L8 32zM74 14L86 2L92 32z', '#c88a3a'),
  timma: p('M50 4L70 16L90 14L84 44L94 60L62 78L50 98L38 78L6 60L16 44L10 14L30 16z', '#2c1218') + p('M50 18L72 32L76 52L50 84L24 52L28 32z', '#d01828') + p('M50 18L72 32L50 46L28 32z', '#ff7a70', 'stroke-width="1.5"') + dark('M72 32L76 52L50 84V46z') + line('M36 40L40 56', '#ffc8c0', 3),
};

export const ITEM_KEYS = Object.keys(ART);
export const itemSvg = (key) => `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100"><g stroke="${K}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${ART[key]}</g></svg>`;
