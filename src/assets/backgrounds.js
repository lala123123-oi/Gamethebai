// Bối cảnh vẽ bằng SVG, 720x1280.
const wrap = (defs, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280"><defs>${defs}</defs>${body}</svg>`;
const grad = (id, stops) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
const halo = (id, color) => `<radialGradient id="${id}"><stop offset="0" stop-color="${color}" stop-opacity=".9"/><stop offset=".4" stop-color="${color}" stop-opacity=".3"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const CRACK = 'M-96 -20L-58 -8L-34 -44L-4 -20L18 -62L34 -94M-34 -44L-46 -84M-4 -20L-12 26L-50 48L-62 78M-12 26L30 44L44 88M30 44L70 24L99 8M18 -62L62 -50';
// Tháp mái cong nhiều tầng, đáy ở (x, y)
const pagoda = (x, y, w, tiers, fill, lit = '#ffb45a') => Array.from({ length: tiers }, (_, i) => {
  const k = 1 - i * 0.13, half = (w / 2) * k, h = w * 0.42 * k, top = y - Array.from({ length: i + 1 }, (_, n) => w * 0.62 * (1 - n * 0.13)).reduce((a, b) => a + b, 0);
  return `<path d="M${x - half * 0.72} ${top + h * 1.6}V${top + h * 0.5}H${x + half * 0.72}V${top + h * 1.6}z" fill="${fill}"/><path d="M${x - half * 0.3} ${top + h * 1.42}v${-h * 0.5}h${half * 0.6}v${h * 0.5}z" fill="${lit}" opacity=".85"/><path d="M${x} ${top + h * 1.42}v${-h * 0.5}" stroke="${fill}" stroke-width="3"/><path d="M${x - half * 1.35} ${top + h * 0.5}Q${x - half * 0.8} ${top + h * 0.45} ${x - half * 0.42} ${top}H${x + half * 0.42}Q${x + half * 0.8} ${top + h * 0.45} ${x + half * 1.35} ${top + h * 0.5}Q${x + half * 1.25} ${top + h * 0.72} ${x + half} ${top + h * 0.7}H${x - half}Q${x - half * 1.25} ${top + h * 0.72} ${x - half * 1.35} ${top + h * 0.5}z" fill="${fill}" stroke="#d9804a" stroke-opacity=".45" stroke-width="2"/>` +
    (i === tiers - 1 ? `<path d="M${x - 4} ${top}L${x} ${top - h * 1.1}L${x + 4} ${top}z" fill="${fill}"/>` : '');
}).join('');
const pine = (t) => `<g transform="${t}"><path d="M-30 260Q-10 160 30 110Q70 70 150 60M22 120Q-10 80 -20 30M70 78Q90 40 130 14" fill="none" stroke="#1c0f12" stroke-width="15" stroke-linecap="round"/>${[[150, 52, 1], [110, 8, 0.8], [-22, 22, 0.9], [60, 66, 0.7], [190, 78, 0.6]].map(([x, y, k]) => `<path transform="translate(${x} ${y}) scale(${k})" d="M-70 14Q-60 -8 -38 -6Q-26 -28 0 -22Q28 -30 40 -8Q64 -8 72 14Q40 22 0 18T-70 14z" fill="#24171a"/>`).join('')}</g>`;
const mist = (y, o) => `<path d="M0 ${y}Q120 ${y - 26} 260 ${y}T520 ${y - 6}T720 ${y - 14}V${y + 40}Q560 ${y + 22} 400 ${y + 36}T0 ${y + 30}z" fill="#ffd8b0" opacity="${o}"/>`;

// Sơn môn dưới mặt trời tắt
export const homeBackground = () => wrap(
  grad('sky', [[0, '#241016'], [0.35, '#7a2a22'], [0.6, '#c4582e'], [1, '#e08a48']]) + halo('g', '#e2582a') + grad('low', [[0, '#12090b', 0], [0.5, '#12090b', 0.75], [1, '#12090b']]) + grad('m1', [[0, '#8a3a2c'], [1, '#c4684a']]) + grad('m2', [[0, '#4e2024'], [1, '#8a4034']]),
  `<path d="M0 0H720V1280H0z" fill="url(#sky)"/><circle cx="360" cy="330" r="400" fill="url(#g)"/><circle cx="360" cy="330" r="170" fill="#1d0f10" stroke="#ff9a4a" stroke-width="4"/>
  <g transform="translate(360 330) scale(1.7)" fill="none" stroke-linejoin="round"><path d="${CRACK}" stroke="#c2401c" stroke-width="7"/><path d="${CRACK}" stroke="#ffb45a" stroke-width="2"/></g>
  <path d="M0 620Q30 560 50 470Q62 430 78 470Q96 560 130 590Q160 520 178 400Q190 360 204 402Q220 520 262 600Q320 640 420 610Q480 560 498 430Q510 384 526 430Q540 530 580 580Q612 520 630 440Q642 410 656 446Q676 540 720 600V800H0z" fill="url(#m1)" opacity=".8"/>${mist(600, 0.28)}
  <path d="M0 720Q50 690 76 600Q88 570 104 604Q130 690 200 710Q300 740 420 716Q520 700 560 620Q574 590 590 622Q620 690 720 700V900H0z" fill="url(#m2)"/>${mist(690, 0.2)}
  ${pagoda(112, 800, 120, 4, '#2b1216')}${pagoda(226, 806, 74, 2, '#34161a')}${pagoda(612, 806, 136, 3, '#2b1216')}${pagoda(498, 806, 70, 2, '#34161a')}${mist(776, 0.16)}
  <path d="M0 790Q360 730 720 790V1280H0z" fill="#2a1614"/><ellipse cx="360" cy="800" rx="230" ry="38" fill="#4a281e" stroke="#b98a3c" stroke-width="4"/>${pine('translate(0 560) scale(.95)')}${pine('translate(720 500) scale(-.8 .8)')}<path d="M0 700H720V1280H0z" fill="url(#low)"/>`);

// Sân đá cháy dở nhìn từ trên xuống, giữa sân khảm hình mặt trời
export function battleBackground() {
  let n = 7;
  const rnd = () => (n = (n * 16807) % 2147483647) / 2147483647;
  const tones = ['#4d3630', '#573c33', '#463029', '#5f4337', '#3d2a26'];
  let slabs = '';
  for (let y = -10; y < 1290; y += 78) {
    for (let x = -30 - rnd() * 70; x < 740;) {
      const w = 80 + rnd() * 70, j = () => rnd() * 5;
      slabs += `<path d="M${x + 3 + j()} ${y + 3 + j()}H${x + w - 3 - j()}L${x + w - 3} ${y + 74 - j()}H${x + 3}z" fill="${tones[Math.floor(rnd() * 5)]}"/>`;
      x += w;
    }
  }
  const pillar = (x, y, r) => `<ellipse cx="${x + 10}" cy="${y + 14}" rx="${r * 1.1}" ry="${r * 1.05}" fill="#000" opacity=".45"/><circle cx="${x}" cy="${y}" r="${r}" fill="#6e5348" stroke="#1a0f0e" stroke-width="5"/><circle cx="${x - 3}" cy="${y - 4}" r="${r * 0.74}" fill="#8a6a5a"/><path d="M${x - r * 0.7} ${y}L${x - 4} ${y - 8}L${x + r * 0.3} ${y + r * 0.5}M${x - 4} ${y - 8}L${x + 8} ${y - r * 0.7}" stroke="#2a1a18" stroke-width="4" fill="none"/>`;
  const rubble = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})" stroke="#1a0f0e" stroke-width="4"><path d="M-40 20L-30 -18L4 -26L22 6L-4 30z" fill="#7a5c4e"/><path d="M14 26L26 -2L52 6L46 32z" fill="#604438"/><path d="M-8 44L-2 28L20 32L14 48z" fill="#8a6a5a"/></g>`;
  const fissure = (d) => `<path d="${d}" stroke="#7a2410" stroke-width="16" fill="none" stroke-linejoin="round" opacity=".55"/><path d="${d}" stroke="#e2581e" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="#ffc45a" stroke-width="2.5" fill="none" stroke-linejoin="round"/>`;
  // Bát quái: tám quẻ, mỗi quẻ ba vạch liền (1) hoặc đứt (0)
  const rays = ['111', '011', '101', '001', '000', '100', '010', '110'].map((q, i) => `<g transform="rotate(${i * 45})">${[...q].map((v, n) => (v === '1' ? `<path d="M-34 ${-146 - n * 17}h68v9h-68z"/>` : `<path d="M-34 ${-146 - n * 17}h28v9h-28zM6 ${-146 - n * 17}h28v9h-28z"/>`)).join('')}</g>`).join('');
  const octagon = (r) => Array.from({ length: 8 }, (_, i) => `${(r * Math.cos((i + 0.5) * Math.PI / 4)).toFixed(0)},${(r * Math.sin((i + 0.5) * Math.PI / 4)).toFixed(0)}`).join(' ');
  return wrap(
    `<radialGradient id="v" cx=".5" cy=".44" r=".75"><stop offset=".45" stop-color="#0a0506" stop-opacity="0"/><stop offset="1" stop-color="#0a0506" stop-opacity=".85"/></radialGradient>` + halo('g', '#e2582a'),
    `<path d="M0 0H720V1280H0z" fill="#1e1311"/>${slabs}
    <circle cx="360" cy="560" r="260" fill="url(#g)" opacity=".55"/><g transform="translate(360 560)"><polygon points="${octagon(218)}" fill="#2a1916" fill-opacity=".75" stroke="#b98a3c" stroke-width="6"/><g fill="#c99a48" opacity=".85">${rays}</g><circle r="120" fill="#231514" stroke="#b98a3c" stroke-width="7"/><path d="${CRACK}" transform="scale(1.18)" stroke="#e2581e" stroke-width="5" fill="none"/></g>
    ${fissure('M0 392L52 420L70 470L132 498L160 540')}${fissure('M720 716L660 694L640 646L580 628L556 590')}${fissure('M300 1000L330 1040L310 1090L352 1130')}
    ${pillar(22, 150, 44)}${pillar(700, 150, 44)}${pillar(14, 610, 40)}${pillar(708, 500, 40)}${pillar(20, 960, 44)}${pillar(702, 960, 44)}${rubble(40, 300, 0.8)}${rubble(676, 330, 0.9)}${rubble(674, 850, 0.8)}${rubble(44, 800, 0.9)}
    <path d="M0 0H720V1280H0z" fill="url(#v)"/>`);
}
