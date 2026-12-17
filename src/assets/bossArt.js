// Hình Boss: rồng tro chín đầu, vẽ rời từng phần để cử động được: sọ, hàm dưới, đốt cổ, thân. Kèm nền và biểu tượng các lối chơi.
const K = '#0a0507';
const svg = (w, h, body, vb = `0 0 ${w} ${h}`) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}"><defs>
<linearGradient id="lava" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe88a"/><stop offset=".45" stop-color="#ff8a1e"/><stop offset="1" stop-color="#c81a08"/></linearGradient>
<linearGradient id="horn" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#4a3c40"/><stop offset=".55" stop-color="#a89890"/><stop offset="1" stop-color="#f4e6cc"/></linearGradient>
<linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8a7c80"/><stop offset="1" stop-color="#4c4046"/></linearGradient>
<radialGradient id="hot"><stop offset="0" stop-color="#fff0b0"/><stop offset=".3" stop-color="#ff9a2a"/><stop offset=".7" stop-color="#d82a0a" stop-opacity=".7"/><stop offset="1" stop-color="#d82a0a" stop-opacity="0"/></radialGradient></defs>${body}</svg>`;
const p = (d, f, w = 4) => `<path d="${d}" fill="${f}" stroke="${K}" stroke-width="${w}" stroke-linejoin="round"/>`;
const bare = (d, f, o = 1) => `<path d="${d}" fill="${f}" opacity="${o}"/>`;
const vein = (d, w = 3) => `<path d="${d}" fill="none" stroke="#d82a0a" stroke-width="${w * 2.4}" opacity=".45" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#ff9a2a" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#fff0b0" stroke-width="${w * 0.35}"/>`;
const edge = (d, w = 2.4, c = '#d8c8c0') => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity=".8"/>`;
const fang = (x, y, w, h) => p(`M${x - w / 2} ${y}L${x + w * 0.1} ${y + h}L${x + w / 2} ${y}z`, '#f2e6cc', 2.4);

/* ---------- Đầu nhìn nghiêng, quay trái. Khớp hàm ở (206, 168), nối cổ ở (262, 150) ---------- */
const HEAD = `
${p('M196 96Q262 92 336 22Q318 92 236 134z', 'url(#horn)')}${bare('M196 96Q262 92 336 22Q300 96 214 120z', '#1a0e12', 0.28)}
${p('M168 78Q220 52 262 -14Q268 56 214 108z', 'url(#horn)')}${edge('M184 78Q226 52 254 10')}${['M196 66L206 78', 'M212 52L224 66', 'M228 34L242 46'].map((d) => edge(d, 2, '#3a2c30')).join('')}
${p('M232 128L318 112L262 152zM236 150L326 168L250 176zM222 170L292 214L210 190z', '#5a4a50')}${bare('M236 150L326 168L256 162zM222 170L292 214L224 182z', '#241a20')}
${p('M18 132L26 108L52 92L92 88L128 64L172 62L214 84L256 118L266 152L240 178L204 176L190 162L150 154L112 158L70 152L34 156z', '#3a2e34')}
${bare('M26 108L52 92L92 88L128 64L172 62L214 84L176 92L138 98L98 108L60 112z', 'url(#top)')}
${bare('M214 84L256 118L266 152L240 178L214 150L196 118z', '#241a20')}
${bare('M34 156L18 132L26 108L60 112L98 108L110 124L70 132z', '#4e4248')}
${p('M120 66L104 40L146 60zM92 86L78 64L112 76zM58 92L48 74L76 88z', '#8a7c80', 3)}
${p('M112 96L176 78L194 96L158 112L122 112z', '#150b0e', 3)}${bare('M124 103L174 87L182 95L154 106z', 'url(#lava)')}${bare('M150 91L158 89L157 106L149 106z', '#1a0606')}
${p('M96 92L178 66L200 88L176 80L112 100z', '#6a5c62', 3)}${edge('M106 92L176 70')}
${bare('M36 118L50 112L46 124z', '#0a0507')}${vein('M66 122L92 126L104 140M196 118L214 132L210 152L228 162M236 120L246 140', 3)}
${fang(34, 154, 13, 30)}${fang(58, 152, 10, 17)}${fang(78, 153, 11, 24)}${fang(100, 157, 9, 15)}${fang(122, 157, 10, 20)}${fang(146, 155, 8, 13)}${fang(168, 157, 8, 12)}`;
const JAW = `
${bare('M204 158L150 166L60 170L44 178L120 184L200 178z', '#5a0c08')}
${[[52, 174, 10, -18], [74, 174, 9, -13], [98, 173, 11, -20], [124, 172, 8, -12], [148, 170, 8, -13]].map((a) => fang(...a)).join('')}
${p('M214 160L186 172L128 178L70 176L40 172L34 190L58 208L86 206L92 224L112 208L146 212L154 230L172 208L214 196L232 172z', '#33272d')}
${bare('M40 172L34 190L58 208L100 200L176 194L232 172L214 160L186 172L128 178L70 176z', '#544850')}${bare('M58 208L100 200L176 194L214 196L172 208L146 212L112 208L86 206z', '#1c1216')}
${vein('M70 192L108 190L140 198M166 188L196 182', 2.6)}`;
export const headSvg = () => svg(360, 260, HEAD, '-10 -24 360 260');
export const jawSvg = () => svg(360, 260, JAW, '-10 -24 360 260');

/* ---------- Đầu giữa nhìn thẳng. Khớp hàm ở (200, 250) ---------- */
const both = (s) => `${s}<g transform="translate(400 0) scale(-1 1)">${s}</g>`;
const FACE = `
${both(`${p('M150 120Q92 92 60 -20Q122 40 178 70z', 'url(#horn)')}${bare('M150 120Q92 92 60 -20Q104 72 168 96z', '#1a0e12', 0.3)}
${p('M136 150Q60 140 4 62Q70 102 146 108z', 'url(#horn)')}${bare('M136 150Q60 140 4 62Q66 124 142 130z', '#1a0e12', 0.35)}
${p('M130 190L40 176L112 212L52 232L128 238z', '#4a3c42')}${bare('M130 190L40 176L118 200zM112 212L52 232L126 224z', '#7a6c70')}
${p('M172 66Q160 30 170 -22Q190 20 196 60z', 'url(#horn)')}`)}
${p('M200 44L246 66L276 118L282 176L262 226L240 258L226 300L200 314L174 300L160 258L138 226L118 176L124 118L154 66z', '#3a2e34')}
${both(`${bare('M200 44L154 66L124 118L150 128L178 112L200 130z', 'url(#top)')}${bare('M124 118L118 176L138 226L160 258L166 214L148 176L150 128z', '#241a20')}
${p('M122 136L188 172L184 190L150 184L126 162z', '#120a0c', 3)}${bare('M130 149L182 176L178 185L152 179z', 'url(#lava)')}${bare('M156 164L162 167L163 182L156 180z', '#1a0606')}
${p('M112 118L194 160L192 176L150 152L116 136z', '#7a6c72', 3)}${edge('M122 124L186 158')}
${p('M134 106L106 84L152 92zM160 76L146 46L182 70z', '#8a7c80', 3)}`)}
${bare('M200 130L222 180L232 250L222 296L200 308L178 296L168 250L178 180z', '#5c4e54')}${bare('M200 130L222 180L232 250L222 296L200 308z', '#2c2026', 0.75)}
${both(`${bare('M172 262L190 258L188 274L176 276z', '#0a0507')}${vein('M180 190L172 226L182 244M142 196L154 228', 3)}`)}
${p('M200 60L214 96L200 140L186 96z', '#1a0e10', 3)}${bare('M200 72L208 97L200 126L192 97z', 'url(#lava)')}
${both(`${fang(176, 298, 14, 42)}${fang(158, 262, 12, 26)}${fang(192, 310, 9, 20)}${fang(146, 236, 10, 18)}`)}`;
const CHIN = `
${bare('M142 226L258 226L236 300L200 330L164 300z', '#6a0e08')}${bare('M170 250L230 250L216 300L200 312L184 300z', 'url(#hot)')}
${both(`${[[152, 296, 10, -24], [168, 318, 12, -32], [188, 332, 9, -20]].map((a) => fang(...a)).join('')}`)}
${p('M132 222L150 290L174 322L200 336L226 322L250 290L268 222L282 244L262 318L236 352L220 356L200 398L180 356L164 352L138 318L118 244z', '#33272d')}
${bare('M132 222L150 290L174 322L200 336L200 398L180 356L164 352L138 318L118 244z', '#544850')}${vein('M150 316L176 340L200 350L224 340L250 316', 2.6)}`;
export const faceSvg = () => svg(400, 440, FACE, '0 -30 400 440');
export const chinSvg = () => svg(400, 440, CHIN, '0 -30 400 440');

/* ---------- Đốt cổ: mảnh giáp chữ V có gai lưng, khe hở cháy đỏ. Trục cổ chạy dọc, đầu ở trên ---------- */
export const neckSvg = () => svg(120, 90, `${bare('M18 40L102 40L96 88L24 88z', '#e8480e')}${bare('M30 62L90 62L88 82L32 82z', '#ffc04a')}
${p('M60 2L104 24L114 56L88 50L60 70L32 50L6 56L16 24z', '#3a2e34')}${bare('M60 2L16 24L6 56L32 50L60 70z', '#6e6066')}${bare('M60 2L104 24L92 30L60 16L28 30L16 24z', '#a0929a', 0.75)}
${p('M60 -2L72 26L60 44L48 26z', '#b4a49c', 3)}${bare('M60 -2L72 26L60 44z', '#4a3c40')}`);

/* ---------- Thân cuộn: ba vòng giáp, lõi nhật thực ở ngực ---------- */
const coil = (x, y, rx, ry, n, spin) => { // một khúc thân uốn vòm, ghép từ các phiến giáp chồng nhau
  let s = '';
  for (let i = 0; i < n; i++) {
    const a = Math.PI * (1 + (i + 0.5) / n), X = x + Math.cos(a) * rx, Y = y + Math.sin(a) * ry, d = (a * 180) / Math.PI + 90, k = 0.75 + 0.35 * Math.sin((Math.PI * (i + 0.5)) / n);
    s += `<g transform="translate(${X.toFixed(1)} ${Y.toFixed(1)}) rotate(${d.toFixed(1)}) scale(${(k * spin).toFixed(2)} ${k.toFixed(2)})">${p('M0 -74L18 -46L-8 -40z', '#b4a49c', 3)}${bare('M-34 -30H34V66H-34z', '#c8340a')}${p('M-36 -38L30 -44L46 -4L34 70L-22 74L-10 10z', i % 2 ? '#352930' : '#40333a')}${bare('M-36 -38L30 -44L46 -4L-10 10z', '#7c6e74')}${bare('M30 -44L46 -4L34 70L24 10z', '#1c1216', 0.7)}${edge('M-30 -36L28 -41')}</g>`;
  }
  return s;
};
export const bodySvg = () => svg(760, 400, `
${coil(170, 330, 130, 170, 8, 1)}<g transform="translate(760 0) scale(-1 1)">${coil(170, 330, 130, 170, 8, 1)}</g>
${coil(380, 380, 250, 190, 13, 1)}
<circle cx="380" cy="270" r="120" fill="url(#hot)"/>
${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<g transform="rotate(${i * 45 + 22.5} 380 270)">${p('M380 196L402 232L380 250L358 232z', i % 2 ? '#4a3c42' : '#5c4e54')}${bare('M380 196L402 232L380 250z', '#1c1216', 0.6)}</g>`).join('')}
<circle cx="380" cy="270" r="34" fill="${K}"/><circle cx="380" cy="270" r="30" fill="none" stroke="#ffb040" stroke-width="5"/><circle cx="380" cy="270" r="22" fill="#1a0406"/>${bare('M380 250L388 270L380 290L372 270z', 'url(#lava)')}`);

/* ---------- Chân dung vuông cho thanh lượt và biểu tượng ---------- */
export const bossPortrait = () => svg(300, 300, `<rect width="300" height="300" fill="#2a0c0c"/><circle cx="150" cy="140" r="170" fill="url(#hot)" opacity=".7"/><g transform="translate(-10 8) scale(.8)">${CHIN}${FACE}</g>`);

/* ---------- Nền: nhật thực treo trên miệng núi ---------- */
export const bossBackground = () => {
  const spire = (x, w, h, c) => `<path d="M${x - w} 1280L${x - w * 0.5} ${1280 - h * 0.6}L${x - w * 0.2} ${1280 - h}L${x + w * 0.1} ${1280 - h * 0.72}L${x + w * 0.6} ${1280 - h * 0.5}L${x + w} 1280z" fill="${c}"/>`;
  const rays = Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * 6.283, r = 300 + ((i * 97) % 170); return `<path d="M${360 + Math.cos(a - 0.05) * 205} ${330 + Math.sin(a - 0.05) * 205}L${360 + Math.cos(a) * r} ${330 + Math.sin(a) * r}L${360 + Math.cos(a + 0.05) * 205} ${330 + Math.sin(a + 0.05) * 205}z" fill="#ff7a1e" opacity="${0.16 + (i % 3) * 0.1}"/>`; }).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280"><defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14060c"/><stop offset=".3" stop-color="#4a0e10"/><stop offset=".5" stop-color="#8a2410"/><stop offset=".62" stop-color="#2a0c0e"/><stop offset="1" stop-color="#0c0507"/></linearGradient><radialGradient id="c"><stop offset=".5" stop-color="#ffd890"/><stop offset=".62" stop-color="#ff7a1e" stop-opacity=".8"/><stop offset="1" stop-color="#c81a08" stop-opacity="0"/></radialGradient></defs>
<rect width="720" height="1280" fill="url(#s)"/><circle cx="360" cy="330" r="400" fill="url(#c)" opacity=".75"/>${rays}<circle cx="360" cy="330" r="206" fill="#12060a"/><circle cx="360" cy="330" r="206" fill="none" stroke="#ffe0a0" stroke-width="5"/>
<g transform="translate(0 -640)">${spire(40, 120, 560, '#2a0d10')}${spire(680, 130, 600, '#2a0d10')}${spire(180, 90, 360, '#3a1212')}${spire(560, 90, 380, '#3a1212')}</g>
<path d="M0 560L90 600L210 575L330 612L450 580L590 606L720 566V1280H0z" fill="#1a0a0c"/><path d="M0 640L140 668L300 640L470 676L620 646L720 660V1280H0z" fill="#241012"/>
${[[60, 760, 5], [420, 720, 7], [250, 930, 8], [560, 1010, 6], [90, 1130, 7]].map(([x, y, n], k) => { let d = `M${x} ${y}`, X = x, Y = y; for (let i = 0; i < n; i++) { X += 26 + ((i * 37 + k * 13) % 22); Y += (i % 2 ? -1 : 1) * (14 + ((i * 17 + k * 7) % 18)); d += `L${X} ${Y}`; } return `<path d="${d}" fill="none" stroke="#a02408" stroke-width="9" opacity=".5"/><path d="${d}" fill="none" stroke="#ff8a2a" stroke-width="3"/>`; }).join('')}
${Array.from({ length: 34 }, (_, i) => { const x = (i * 211) % 720, y = 700 + ((i * 137) % 560), w = 14 + ((i * 29) % 30); return `<path d="M${x} ${y}l${w * 0.4} ${-w * 0.5}l${w * 0.7} ${w * 0.1}l${w * 0.2} ${w * 0.5}z" fill="${i % 2 ? '#3a1a1a' : '#120709'}"/>`; }).join('')}</svg>`;
};

/* ---------- Biểu tượng ba lối chơi ở sảnh ---------- */
const sword = (a) => `<g transform="rotate(${a} 60 60)">${p('M60 4L67 18L65 78H55L53 18z', '#eef4fa', 3)}${bare('M60 4L67 18L65 78H60z', '#7a90ac')}${p('M40 78L60 72L80 78L74 88H46z', '#e0a83a', 3)}${p('M55 88H65V106H55z', '#4a1a18', 3)}${p('M60 104L67 111L60 118L53 111z', '#ff5a2a', 2.5)}</g>`;
export const MODE_ICONS = {
  boss: () => svg(120, 120, `<g transform="translate(2 12) scale(.29)">${CHIN}${FACE}</g>`),
  arena: () => svg(120, 120, `${sword(-42)}${sword(42)}${p('M60 40L72 56L60 74L48 56z', '#d83a1a', 3)}${bare('M60 40L72 56L60 74z', '#7a1008')}`),
  errand: () => svg(120, 120, `${p('M22 24L86 14L98 92L34 104z', '#e8cf9a')}${bare('M60 18L86 14L98 92L68 98z', '#a8824a', 0.55)}${p('M14 18L88 6L92 20L18 32z', '#8a3a20')}${p('M28 98L102 86L106 100L32 112z', '#8a3a20')}<path d="M36 84L48 66L60 72L68 50L82 44" fill="none" stroke="#b8281a" stroke-width="5" stroke-dasharray="9 5"/>${p('M82 26L88 38L82 50L76 38z', '#d83a1a', 2.5)}<circle cx="36" cy="84" r="5" fill="#2a1410"/>`),
};
