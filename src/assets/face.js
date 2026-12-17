// Khuôn mặt kiểu truyện tranh: góc cạnh, mày đè sát mắt, nửa mặt chìm trong bóng mực. Gốc (0, 0) ở giữa hai mắt, đỉnh đầu y = -76.
import { c, dark, flat, INK, l, light, mix, p } from './svgKit.js';
import { at } from './figure.js';

// a: nửa dài mắt, up/lo: cao trên dưới, tilt: đuôi mắt xếch lên, r: tròng, lash: mi dày, flick: đuôi mi
const EYES = {
  almond: { a: 18, up: 10, lo: 6, tilt: 6, r: 7.8, lash: 5.5, flick: 10 }, round: { a: 17, up: 13, lo: 8, tilt: 4, r: 9.4, lash: 5, flick: 8 },
  phoenix: { a: 21, up: 8, lo: 4.5, tilt: 11, r: 7, lash: 5.5, flick: 13 }, sleepy: { a: 20, up: 6, lo: 5, tilt: 6, r: 7, lash: 6, flick: 9, lid: 1 },
  hawk: { a: 18, up: 6, lo: 3.5, tilt: 7, r: 5.8, lash: 6, flick: 4 }, wild: { a: 19, up: 10, lo: 6, tilt: 9, r: 4, lash: 6, flick: 3 },
  glow: { a: 20, up: 6, lo: 4, tilt: 9, r: 0, lash: 6, flick: 5 }, small: { a: 15, up: 5.5, lo: 4, tilt: 5, r: 5, lash: 5.5, flick: 2 }, male: { a: 18, up: 8, lo: 4.5, tilt: 7, r: 6.6, lash: 5.5, flick: 5 },
};
let n = 0, awake = null;
// color: mắt rực sáng của tướng đã tiến hóa, không có thì mắt thường
export const resetEyes = (color = null) => { n = 0; awake = color; };
// Lửa mắt kéo dài ra sau đuôi mắt
const blaze = () => (awake ? `<g filter="url(#glow)" stroke="none">${p('M-16 3Q4 -12 30 -15Q52 -20 70 -40Q62 -8 30 0Q8 8 -16 3z', awake, 'opacity=".9"')}${p('M-12 2Q6 -7 28 -10Q8 6 -12 2z', '#ffffff')}</g>` : '');
function eye(kind, iris, look = 0) {
  if (kind === 'shut') return p('M-19 -3Q0 9 23 -11Q2 2 -19 -3z', INK, flat) + l('M9 3L14 7M16 -2L22 1', INK, 2);
  if (kind === 'none') return '';
  const { a, up, lo, tilt, r, lash, flick, lid } = EYES[kind], id = `y${n++}`, U = up * 1.3, L = lo * 1.3;
  const white = `M${-a} 5L${-a * 0.55} ${-U * 0.72}Q${a * 0.2} ${-U - tilt * 0.4} ${a} ${-tilt}Q${a * 0.55} ${L - tilt * 0.3} ${-a * 0.2} ${L}Q${-a * 0.7} ${L} ${-a} 5z`;
  const ball = r ? c(look, -1.5, r, dark(iris, 0.72)) + c(look, 0.6, r * 0.78, iris) + `<ellipse cx="${look}" cy="${r * 0.45}" rx="${r * 0.5}" ry="${r * 0.34}" fill="${light(iris, 0.7)}"/>` + c(look, -1.5, r * 0.36, '#0a0608') : '';
  return `<clipPath id="${id}"><path d="${white}"/></clipPath>` + p(white, r ? '#f4ece4' : iris, flat) + `<g clip-path="url(#${id})" stroke="none">${ball}${p(`M${-a} ${-U - 4}H${a + 4}V${-up * 0.2 - tilt * 0.4}L${-a} 3z`, '#2a1426', 'opacity=".5"')}${lid ? p(`M${-a - 2} ${-U - 4}H${a + 4}V${-3 - tilt * 0.5}L${-a} 2z`, '#4a2a3a') : ''}</g>` + (r > 4.5 ? c(look - r * 0.35, -r * 0.45, r * 0.26, '#fff', flat) : '') +
    p(`M${-a - 3} 7L${-a * 0.58} ${-U * 0.8 - 2}Q${a * 0.2} ${-U - tilt * 0.5 - 2} ${a + flick} ${-tilt - flick * 0.6}L${a} ${-tilt + 3}Q${a * 0.2} ${-U - tilt * 0.3 + lash} ${-a * 0.5} ${-U * 0.5 + lash * 0.5}z`, INK, flat) + l(`M${-a * 0.5} ${L + 2}Q${a * 0.3} ${L + 1} ${a * 0.9} ${-tilt + 5}`, INK, 1.6, 'opacity=".8"');
}
const NOSE = {
  small: (s) => p('M3 2L9 23L2 29L5 20z', s, flat) + l('M-5 30Q0 33 5 30', s, 2),
  straight: (s) => p('M2 -12L12 24L3 32L7 20z', s, flat) + p('M-8 30L-1 36L7 31L-1 32z', s, flat),
  hook: (s) => p('M1 -14L15 14L11 34L0 39L7 24z', s, flat) + l('M-9 30L-6 36L0 37', s, 2.4),
  broad: (s) => p('M4 -12L17 26L8 36L-8 34L3 31L8 22z', s, flat) + l('M-13 24L-14 32L-7 35', s, 2.6),
};
function mouth(kind, lips, skin) {
  const s = dark(skin, 0.75), full = (d1, d2) => p(d1, dark(lips, 0.3), flat) + p(d2, lips, flat), under = p('M-7 9L7 9L4 12H-4z', s, `${flat} opacity=".45"`);
  switch (kind) {
    case 'smirk': return (lips ? full('M-12 1Q-4 -5 2 -2Q8 -5 18 -7Q4 4 -12 1z', 'M-10 2Q4 5 14 -4Q8 11 -8 4z') : '') + p('M-15 1L4 2L21 -9L6 6z', s, flat) + (lips ? '' : under);
    case 'full': return full('M-14 0Q-7 -8 0 -4Q7 -8 14 0Q0 3 -14 0z', 'M-12 1Q0 4 12 1Q7 12 0 12Q-7 12 -12 1z') + l('M-15 0Q0 4 15 0', s, 2);
    case 'thin': return full('M-12 0Q-5 -4 0 -2Q5 -4 12 0Q0 2 -12 0z', 'M-9 1Q0 3 9 1Q0 8 -9 1z') + l('M-13 1Q0 3 13 1', s, 1.6);
    case 'frown': return p('M-19 7L-10 0L10 0L19 7L9 3L-9 3z', s, flat) + under;
    case 'line': return p('M-15 2L0 -1L15 1L0 3z', s, flat) + under;
    case 'fang': return p('M-26 -2L0 2L30 -12Q24 16 4 19Q-18 18 -26 -2z', '#2a060e') + p('M-23 0L0 5L27 -9L23 2L18 -1L15 13L9 2L3 5L-3 4L-8 14L-13 3L-18 5z', '#fff4e0', flat) + p('M-15 14L-10 8L-5 16L0 10L6 16L12 7L15 12Q2 22 -15 14z', '#e0ccb0', flat);
    case 'grit': return p('M-22 -3L20 -8L18 8L-18 11z', '#2a060e') + p('M-19 -1L17 -6L16 6L-16 9z', '#fff4e0', flat) + l('M-19 4L17 0M-12 -1V9M-4 -2V8M5 -3V7M12 -4V6', '#6a4a44', 1.6);
    default: return '';
  }
}
// w: nửa rộng gò má, jaw: nửa rộng hàm, chin: nửa rộng cằm, h: cằm dài tới đâu, soft: nét mềm (nữ), yaw: quay mặt (-1 trái, 1 phải)
// brow: [dày, đuôi nhướn, dài]; eyes: một kiểu hoặc [trái, phải]; rim: màu hắt lên nửa mặt tối
export function face({ skin, w = 44, jaw = 37, chin = 12, h = 64, soft, yaw = 0, eyes = 'male', iris = '#6a4a2a', gap = 22, brow = [7, 12, 26], browColor = INK, nose = 'straight', mouth: lip = 'line', lips, my = 46, ears = true, gaunt, old, look = 0, rim }) {
  const id = `h${n++}`, sh = dark(mix(skin, '#6a2a5a', 0.3), 0.34), deep = dark(mix(skin, '#3a1a4a', 0.5), 0.5), cx = yaw * 11, f = (v) => Math.round(v * 10) / 10, jy = soft ? 34 : 37;
  const side = (s) => (soft ? `Q${f(s * jaw * 0.82 + cx * 0.8)} ${jy + 14} ${f(cx + s * chin)} ${h}` : `L${f(cx + s * chin)} ${h}`);
  const back = `${f(-jaw + cx * 0.6)} ${jy}${soft ? `Q${f(-w)} 20 ${f(-w)} 0` : `L${f(-w)} 8L${f(-w)} 0`}`;
  const d = `M${f(-w)} 0C${f(-w - 2)} -54 ${f(-w * 0.62)} -76 0 -76C${f(w * 0.62)} -76 ${f(w + 2)} -54 ${f(w)} 0${soft ? `Q${f(w)} 20 ` : `L${f(w)} 8L`}${f(jaw + cx * 0.6)} ${jy}${side(1)}L${f(cx - chin)} ${h}${soft ? `Q${f(-jaw * 0.82 + cx * 0.8)} ${jy + 14} ` : 'L'}${back}z`;
  const ear = (s) => at(s * (w + 1) - cx * 0.3, 8, p('M0 -15Q14 -22 15 -4Q13 12 2 18z', s > 0 ? sh : skin) + l('M4 -9Q10 -9 8 0Q8 6 4 9', deep, 2), 0, 1, s);
  const [eL, eR] = Array.isArray(eyes) ? eyes : [eyes, eyes], far = 1 - Math.abs(yaw) * 0.18, [bt, ba, bl] = brow;
  const oneBrow = bt ? p(`M-20 5L-17 ${f(5 - bt)}L${f(bl * 0.5)} ${f(-ba * 0.75 - bt * 0.5)}L${bl} ${f(-ba * 0.7)}L${f(bl * 0.45)} ${f(-ba * 0.75 + bt * 0.6)}z`, browColor, flat) : '';
  const half = (s, kind) => at(s * gap + yaw * 10, 0, p('M-20 8Q-14 -14 2 -14L22 -12L14 8Q0 14 -20 8z', deep, `${flat} opacity="${s > 0 ? 0.5 : 0.28}"`) + eye(kind, iris, look * s) + (kind === 'none' ? '' : blaze()) + at(0, -(EYES[kind]?.up ?? 8) * 1.3 - 5, oneBrow), 0, 1, s * (s * yaw > 0 ? far : 1));
  return (ears ? ear(-1) + ear(1) : '') + p(d, skin) + `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})" stroke="none">` +
    p(`M${f(w * 0.2 + cx)} -80L${f(w * 0.42 + cx)} -30L${f(w * 0.36 + cx)} -10L${f(w * 0.68 + cx)} 14L${f(w * 0.5 + cx)} 24L${f(jaw * 0.56 + cx)} 40L${f(jaw * 0.3 + cx)} ${h - 8}L${f(cx - 2)} ${h + 8}H90V-80z`, sh) + p(`M${f(w * 0.66 + cx)} -80L${f(w * 0.84 + cx)} -20L${f(w * 0.74 + cx)} 6L${f(w * 0.9 + cx)} 18L${f(jaw * 0.74 + cx)} 42L${f(chin + cx)} ${h + 8}H90V-80z`, rim ? mix(deep, rim, 0.35) : deep) +
    p('M-70 -90H70V-30L40 -26L22 -36L4 -24L-16 -36L-34 -24L-70 -30z', deep, 'opacity=".62"') + (soft ? '' : p(`M${f(-w)} 16L${f(-jaw * 0.42 + cx)} 22L${f(-jaw * 0.62 + cx)} 34L${f(-jaw * 0.5 + cx)} 52L${f(-w)} 60z`, sh, `opacity="${gaunt ? 1 : 0.6}"`)) + p(`M${f(cx - chin)} ${h - 6}L${f(cx + chin)} ${h - 8}V${h + 6}H${f(cx - chin)}z`, sh, 'opacity=".7"') + '</g>' +
    (old ? l(`M${-gap - 12} 13L${-gap + 12} 17M${gap - 12} 17L${gap + 12} 13M-16 32L-25 50M16 32L25 50M-20 -42L0 -46L20 -42M-16 -51L0 -55L16 -51`, sh, 2.2) : '') +
    half(-1, eL) + half(1, eR) + at(yaw * 14, 0, NOSE[nose]?.(deep) ?? '') + at(yaw * 12, my, mouth(lip, lips, skin), 0, 0.92) + p(d, 'none');
}
