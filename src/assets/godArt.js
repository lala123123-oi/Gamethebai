// Vật khổng lồ trong tuyệt kỹ của tướng đã tiến hóa (animations/godSkills.js). Mỗi mục: [rộng, cao, nội dung SVG].
// Chỉ nạp khi có tướng cần tới, xem queueGod trong components/skin.js.
import { c, flat, l, p } from './svgKit.js';
import { FX_ART, fxSvg } from './fxArt.js';
import { SCENE_ART, sceneSvg } from './sceneArt.js';

const grad = (id, from, to, x = 'x1="0" y1="0" x2="0" y2="1"') => `<linearGradient id="${id}" ${x}><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
const ball = (id, ...stops) => `<radialGradient id="${id}">${stops.map(([at, col, o = 1]) => `<stop offset="${at}" stop-color="${col}" stop-opacity="${o}"/>`).join('')}</radialGradient>`;
const spin = (n, body) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(i * 360) / n})">${typeof body === 'function' ? body(i) : body}</g>`).join('');
const at = (x, y, body) => `<g transform="translate(${x} ${y})">${body}</g>`;
const mirror = (w, body) => body + `<g transform="translate(${w} 0) scale(-1 1)">${body}</g>`; // w: bề rộng của cả hình
const lava = (d, w = 9) => l(d, '#ff5a12', w) + l(d, '#ffe08a', w * 0.38);

export const GOD_ART = {
  // Nắm đấm đá dung nham, đốt ngón hướng sang phải
  stonefist: [900, 560, grad('a', '#8a6a5a', '#2c1c20') + grad('b', '#a98a74', '#3a2628') +
    p('M0 110L120 90L190 120L330 84L470 120L480 450L330 480L200 440L110 474L0 450z', 'url(#a)') + p('M0 300L200 300L330 340L480 330V450L330 480L200 440L110 474L0 450z', '#000', `${flat} opacity=".3"`) +
    lava('M0 210L90 240L150 200L240 260L330 220L430 270M150 200L170 130M240 260L220 360L280 440M90 240L60 380') +
    p('M440 90L600 50L700 74L720 470L600 510L450 470L420 280z', 'url(#b)') +
    [[70, 112], [176, 116], [286, 108], [388, 92]].map(([y, h], i) => p(`M640 ${y}L800 ${y - 8 + i * 2}L${868 - i * 12} ${y + h * 0.3}L${860 - i * 12} ${y + h * 0.78}L790 ${y + h}L640 ${y + h - 4}L610 ${y + h / 2}z`, 'url(#b)') + p(`M790 ${y + 4}L${868 - i * 12} ${y + h * 0.3}L${860 - i * 12} ${y + h * 0.5}L780 ${y + 34}z`, '#e8c8a8', `${flat} opacity=".5"`)).join('') +
    p('M470 250L600 220L740 270L770 330L730 384L600 372L480 400z', 'url(#b)') + p('M600 220L740 270L770 330L720 306L590 262z', '#e8c8a8', `${flat} opacity=".45"`) +
    lava('M500 110L540 170L520 230M640 180L700 178L760 190M640 292L690 290M520 420L580 440L640 420L700 440', 7) + lava('M560 300L620 320L690 316', 6)],

  // Lông công có mắt thần, gốc ở dưới
  eyefeather: [150, 640, grad('a', '#2affc0', '#08463e') + ball('b', [0, '#fff8c8'], [0.5, '#ffd24a'], [1, '#c06a10']) +
    l('M75 640V200', '#e8c860', 8) + Array.from({ length: 13 }, (_, i) => { const y = 600 - i * 30, w = 26 + i * 2.6; return p(`M75 ${y}L${75 - w} ${y - 44}L${75 - w + 12} ${y - 14}zM75 ${y}L${75 + w} ${y - 44}L${75 + w - 12} ${y - 14}z`, i % 2 ? '#0e8a72' : '#16b08e', 'stroke-width="2"'); }).join('') +
    p('M75 4Q150 70 140 150Q130 230 75 262Q20 230 10 150Q0 70 75 4z', 'url(#a)') + p('M75 40Q124 84 118 146Q112 206 75 230Q38 206 32 146Q26 84 75 40z', '#e8b83a') + p('M75 66Q108 98 104 146Q100 190 75 208Q50 190 46 146Q42 98 75 66z', '#2a1a6a') + c(75, 142, 27, 'url(#b)') + p('M75 114L84 142L75 170L66 142z', '#160a30', flat)],
  // Thân khổng tước máy, nhìn thẳng
  peacock: [420, 700, grad('a', '#3af0d0', '#0a3a5a') + grad('b', '#ffe89a', '#a86a18') +
    p('M210 150Q250 170 250 250Q250 330 300 400Q360 500 320 590Q280 680 210 690Q140 680 100 590Q60 500 120 400Q170 330 170 250Q170 170 210 150z', 'url(#a)') +
    Array.from({ length: 7 }, (_, r) => Array.from({ length: Math.min(r + 3, 7) }, (_, i) => { const x = 210 + (i - (Math.min(r + 3, 7) - 1) / 2) * 32, y = 370 + r * 40; return p(`M${x - 16} ${y}Q${x} ${y + 44} ${x + 16} ${y}L${x} ${y - 10}z`, r % 2 ? '#18c0a8' : '#0e7a9a', 'stroke-width="2.5"'); }).join('')).join('') +
    p('M168 250H252L258 276H162zM160 300H260L268 324H152z', 'url(#b)') + p('M100 590L40 640L120 640zM320 590L380 640L300 640z', 'url(#b)') +
    p('M210 70Q262 78 262 134Q258 190 210 210Q162 190 158 134Q158 78 210 70z', 'url(#a)') + p('M190 168H230L210 232z', 'url(#b)') +
    mirror(420, p('M172 124L204 138L176 152L164 140z', '#fff2a0') + c(184, 138, 6, '#c01020', flat) + p('M166 108L206 124L204 132L164 118z', '#0a2030')) +
    [-40, -20, 0, 20, 40].map((a) => `<g transform="rotate(${a} 210 90)">${l('M210 76V18', '#ffe08a', 5)}${p('M210 0L224 18L210 36L196 18z', 'url(#b)')}</g>`).join('')],

  // Hạc sải cánh, đầu quay sang phải
  crane: [560, 360, grad('a', '#ffffff', '#b8d0e8') +
    p('M60 330L180 236L250 220L240 250L130 320z', '#1c2634') + p('M250 190Q330 170 380 190L440 150Q490 110 520 112L552 116L520 130Q480 150 440 200Q390 250 300 250Q240 250 220 226z', 'url(#a)') +
    p('M506 104Q526 96 536 112L514 124z', '#e0202a') + c(520, 116, 3, '#111', flat) + p('M300 210L210 110L110 30L20 0L60 46L30 50L90 90L66 100L130 136L110 152L180 180L240 226z', 'url(#a)') + p('M20 0L110 30L170 76L90 60L60 46zM30 50L90 90L130 100zM66 100L130 136L170 140z', '#1c2634') +
    p('M320 204L330 100L380 26L420 0L412 50L440 46L416 92L436 98L396 146L370 200z', 'url(#a)') + p('M420 0L412 50L384 70L380 26zM440 46L416 92L394 104zM436 98L396 146L384 140z', '#1c2634')],
  // Dải mây lớn, mép trên cuộn sóng
  cloudsea: [1100, 520, grad('a', '#ffffff', '#86b4dc') + [[0, 150, 1], [60, 60, 0.8]].map(([y, dx, o]) => `<g opacity="${o}">` + p(`M0 520V${220 + y}Q40 ${140 + y} 110 ${170 + y}Q${130 + dx} ${50 + y} ${250 + dx / 2} ${90 + y}Q330 ${10 + y} 430 ${80 + y}Q540 ${y} 620 ${90 + y}Q740 ${30 + y} 800 ${130 + y}Q900 ${80 + y} 960 ${170 + y}Q1060 ${140 + y} 1100 ${220 + y}V520z`, 'url(#a)', 'stroke="#5a86b8" stroke-width="3"') + [[180, 200], [400, 150], [640, 190], [880, 230]].map(([x, cy]) => l(`M${x - 60} ${cy + y}Q${x - 50} ${cy - 50 + y} ${x} ${cy - 44 + y}Q${x + 44} ${cy - 36 + y} ${x + 30} ${cy + y}Q${x + 14} ${cy + 20 + y} ${x - 4} ${cy + 2 + y}`, '#5a86b8', 4)).join('') + '</g>').join('')],

  // Vầng nhật và vầng nguyệt chạm khắc
  sunwheel: [700, 700, ball('a', [0, '#fffbe0'], [0.55, '#ffd24a'], [1, '#e87a12']) + at(350, 350, spin(16, (i) => p(i % 2 ? 'M-20 -190L0 -300L20 -190z' : 'M-26 -190Q-34 -270 10 -344Q2 -270 30 -190z', i % 2 ? '#ffb02a' : '#ff7a1a')) + c(0, 0, 200, 'url(#a)') + c(0, 0, 172, 'none', 'stroke="#b8560a" stroke-width="5"') + spin(12, p('M0 -164L12 -136L0 -108L-12 -136z', '#b8560a', flat)) + c(0, 0, 96, 'none', 'stroke="#b8560a" stroke-width="4"') + spin(8, l('M0 -92Q30 -60 0 -30', '#b8560a', 5)))],
  moonwheel: [700, 700, ball('a', [0, '#ffffff'], [0.6, '#c8e0ff'], [1, '#6a8ad8']) + at(350, 350, spin(24, (i) => l(`M0 -216V-${i % 2 ? 262 : 320}`, '#a8c8ff', i % 2 ? 3 : 5)) + c(0, 0, 200, '#0c1430') + p('M-60 -190A200 200 0 1 0 190 60A160 160 0 1 1 -60 -190z', 'url(#a)') + spin(9, c(0, -236, 8, '#ffffff', flat)) + p('M40 -60L50 -24L86 -14L50 -4L40 32L30 -4L-6 -14L30 -24z', '#ffffff'))],

  // Trăng rằm đầy vết rỗ
  fullmoon: [760, 760, ball('a', [0, '#ffffff'], [0.7, '#dcecff'], [0.95, '#8ab4f0'], [1, '#6a94e0']) + c(380, 380, 370, 'url(#a)', 'stroke="#eaf6ff" stroke-width="6"') + [[260, 240, 78], [500, 190, 46], [540, 400, 92], [320, 500, 64], [190, 400, 34], [440, 600, 50], [400, 330, 28], [620, 560, 30]].map(([x, y, r]) => c(x, y, r, '#a8c4ea', `${flat} opacity=".7"`) + c(x + r * 0.14, y + r * 0.14, r * 0.8, '#c4daf6', `${flat} opacity=".8"`)).join('')],

  // Sổ Sinh Tử mở rộng, và cây bút phán quan
  deathbook: [960, 660, grad('a', '#f4e6c4', '#c8a878') + p('M10 60L470 20L480 40L490 20L950 60L940 640L490 600L480 624L470 600L20 640z', '#2a0a10') + p('M10 60L470 20L480 40L490 20L950 60L946 100L490 60L480 80L470 60L14 100z', '#8a1424') + mirror(960, p('M40 78L466 46Q478 60 478 80V588Q470 574 456 572L44 606z', 'url(#a)') + p('M466 46Q478 60 478 80V588Q470 574 456 572L420 576L430 50z', '#5a3018', `${flat} opacity=".35"`) + [110, 180, 250, 320, 390].map((x) => l(`M${x} 84V580`, '#b8342a', 2.5, 'opacity=".55"')).join('')) +
    mirror(960, p('M0 40L60 30L70 100L20 110zM10 590L70 580L70 650L20 660z', '#c8963a')) + p('M452 4H508V70L480 96L452 70z', '#c01830')],
  brushpen: [130, 700, grad('a', '#e8323a', '#5a0a14', 'x1="0" y1="0" x2="1" y2="0"') + p('M48 0H82L88 420H42z', 'url(#a)') + p('M40 20H90V44H40zM36 400H94V440H36z', '#e8b84a') + p('M34 440H96Q118 520 92 600Q80 660 64 700Q52 656 38 600Q12 520 34 440z', '#14080c') + l('M50 460Q40 540 58 640M80 460Q92 540 72 640M65 450V660', '#5a2a34', 4)],

  // Cánh sen khổng lồ có gân, gốc ở dưới
  budpetal: [320, 700, grad('a', '#ffd8e8', '#e01a5a') + p('M160 4Q300 190 312 400Q310 600 160 696Q10 600 8 400Q20 190 160 4z', 'url(#a)', 'stroke="#7a0a30"') + p('M160 4Q300 190 312 400Q310 600 160 696Q250 560 246 400Q240 200 160 4z', '#8a0838', `${flat} opacity=".35"`) + [-110, -74, -38, 0, 38, 74, 110].map((x) => l(`M160 680Q${160 + x * 1.2} 420 ${160 + x * 0.35} ${90 + Math.abs(x) * 1.1}`, '#ffeaf2', 3.5, 'opacity=".6"')).join('') + p('M160 4L182 70L160 100L138 70z', '#ffd24a')],

  // Gương băng sáu cạnh
  icemirror: [360, 520, grad('a', '#f4feff', '#4a9ae0', 'x1="0" y1="0" x2="1" y2="1"') + p('M180 4L340 110L356 360L210 516L40 420L10 130z', '#bfeaff') + p('M180 34L314 124L328 348L206 480L64 400L38 142z', 'url(#a)', 'opacity=".72"') + p('M180 34L314 124L120 440L64 400L50 250z', '#ffffff', `${flat} opacity=".35"`) + l('M180 4V34M340 110L314 124M356 360L328 348M210 516L206 480M40 420L64 400M10 130L38 142', '#4a8ac8', 5) + [[180, 30], [336, 112], [18, 132], [208, 490]].map(([x, y]) => p(`M${x} ${y - 26}L${x + 14} ${y}L${x} ${y + 26}L${x - 14} ${y}z`, '#ffffff')).join('')],

  // Linh lộc nhảy sang phải, gạc nở hoa
  deer: [760, 760, grad('a', '#f4fff4', '#4ac88a') +
    p('M220 470L120 560L40 660L20 720L52 724L90 660L170 600L280 540z', '#3aa878') + p('M470 500L560 560L680 560L740 590L736 566L690 530L580 516L520 450z', '#3aa878') +
    p('M180 400Q220 330 330 340Q430 350 480 300L520 220L560 196L610 190L690 230L700 252L660 268L610 270L590 340Q570 440 500 480Q420 510 320 500Q250 510 210 480Q170 450 180 400z', 'url(#a)') +
    p('M210 470L150 600L110 700L130 740L160 734L170 690L230 600L300 500zM500 470L570 500L650 470L716 490L726 466L650 430L580 440L540 400z', 'url(#a)') + p('M180 400Q130 380 120 330Q170 340 200 370z', '#ffffff') +
    p('M560 196L520 150L540 206z', '#8ae8b8') + c(628, 224, 7, '#10402a', flat) + l('M660 250L694 246', '#2a7a54', 4) +
    ['M575 190Q560 110 590 40M570 140Q520 110 500 60M580 100Q540 70 540 20M588 70Q620 50 630 10', 'M600 186Q620 120 680 90M628 130Q640 80 690 40M656 104Q700 110 740 80'].map((d) => l(d, '#1c6a48', 17) + l(d, '#c8ffd8', 10)).join('') +
    [[590, 34], [500, 54], [540, 30], [630, 28], [682, 88], [692, 36], [730, 76], [566, 128], [640, 90]].map(([x, y]) => at(x, y, spin(5, p('M0 0Q-13 -16 0 -27Q13 -16 0 0z', '#ff9ac0', 'stroke-width="2"')) + c(0, 0, 6, '#ffe08a', flat))).join('') +
    l('M260 400Q330 380 380 420M300 440Q360 430 400 460', '#ffffff', 5, 'opacity=".7"') + [[280, 380], [340, 370], [400, 380], [310, 420], [450, 400]].map(([x, y]) => c(x, y, 7, '#ffffff', flat)).join('')],

  // Hàm trên của quái ngư nuốt biển, răng chĩa xuống
  jaws: [1000, 620, grad('a', '#1a5a8a', '#04121f') + grad('b', '#ffffff', '#9ac8d8') + p('M0 0H1000V330Q900 440 830 380Q760 470 680 400Q600 500 500 420Q400 500 320 400Q240 470 170 380Q100 440 0 330z', '#8a1a3a') + p('M0 0H1000V270Q900 370 800 320Q660 400 500 360Q340 400 200 320Q100 370 0 270z', 'url(#a)') +
    Array.from({ length: 13 }, (_, i) => { const x = 20 + i * 80, h = 230 - Math.abs(i - 6) * 14 + (i % 2) * 50; return p(`M${x - 36} ${330 + Math.sin(i) * 14}L${x + 36} ${330 + Math.cos(i) * 14}L${x + 6} ${330 + h}z`, 'url(#b)') + p(`M${x + 8} 340L${x + 36} 336L${x + 6} ${330 + h}z`, '#4a8aa8', `${flat} opacity=".5"`); }).join('') +
    mirror(1000, p('M210 150L400 220L380 262L240 240z', '#020a12') + p('M236 176L372 226L362 246L256 226z', '#ffd02a') + p('M306 204L318 240L298 236z', '#100400', flat)) + p('M500 0L540 120L500 260L460 120zM360 0L390 90L360 170L330 90zM640 0L670 90L640 170L610 90z', '#0a3050') + l('M60 100Q200 60 300 110M940 100Q800 60 700 110M100 200Q160 180 200 210M900 200Q840 180 800 210', '#5ac8f0', 6, 'opacity=".6"')],
  vortex: [900, 900, ball('a', [0, '#000308'], [0.3, '#03243f'], [0.75, '#0a6aa8'], [1, '#0a6aa8', 0]) + c(450, 450, 450, 'url(#a)', flat) + at(450, 450, spin(6, p('M0 -60Q190 -90 250 -300Q290 -380 400 -380Q300 -340 280 -250Q230 -30 20 -20z', '#1ab4ff', `${flat} opacity=".5"`) + l('M10 -50Q170 -80 230 -270Q270 -360 370 -390M20 -100Q110 -140 140 -270', '#d8fbff', 7, 'opacity=".85"'))) + c(450, 450, 74, '#000204', flat)],

  // Tượng Phật đồng nhắm mắt
  buddha: [860, 960, grad('a', '#ffe08a', '#8a4a0e') + grad('b', '#ffd05a', '#6a3208') + at(430, 430, spin(24, (i) => p(i % 2 ? 'M-16 -330L0 -420L16 -330z' : 'M-24 -330Q0 -400 24 -330z', i % 2 ? '#ffb82a' : '#e8861a')) + c(0, 0, 336, '#c8761a') + c(0, 0, 300, '#4a1e08') + c(0, 0, 276, 'none', 'stroke="#ffd05a" stroke-width="6"')) +
    p('M0 960Q20 760 200 710L330 680H530L660 710Q840 760 860 960z', 'url(#b)') + p('M200 710L430 900L660 710L600 696L430 840L260 696z', '#a8520e') + l('M120 790Q240 860 260 960M740 790Q620 860 600 960', '#5a2606', 6) +
    p('M330 590H530V700Q430 770 330 700z', '#a86018') + l('M340 660Q430 700 520 660M340 684Q430 726 520 684', '#5a2606', 4) +
    mirror(860, p('M230 350Q190 360 196 440Q204 560 240 600Q262 560 256 440z', 'url(#a)') + l('M222 400Q214 480 236 560', '#7a3a08', 5)) +
    p('M430 150Q600 160 606 350Q610 500 540 590Q480 650 430 652Q380 650 320 590Q250 500 254 350Q260 160 430 150z', 'url(#a)') + p('M606 350Q610 500 540 590Q480 650 430 652Q520 560 530 400Q534 260 470 154Q600 170 606 350z', '#6a3208', `${flat} opacity=".3"`) +
    p('M340 140Q350 40 430 34Q510 40 520 140Q430 110 340 140z', '#2a3a6a') + p('M250 330Q240 150 430 120Q620 150 610 330Q560 240 430 236Q300 240 250 330z', '#2a3a6a') + Array.from({ length: 30 }, (_, i) => { const r = Math.floor(i / 10), k = (i % 10) - 4.5; return c(430 + k * (34 - r * 3), 208 - r * 30 + k * k * 2.6, 15, '#3a4e8a', 'stroke-width="3"'); }).join('') + [[385, 96], [430, 84], [475, 96], [406, 62], [454, 62]].map(([x, y]) => c(x, y, 15, '#3a4e8a', 'stroke-width="3"')).join('') +
    c(430, 296, 13, '#e8202a') + mirror(860, l('M290 344Q346 310 408 348', '#6a3208', 9) + l('M296 400Q350 430 404 402', '#4a1e06', 8) + l('M300 388Q350 376 402 392', '#8a4a12', 4)) +
    l('M424 350Q416 430 404 470Q430 492 456 470', '#7a3a08', 6) + p('M372 536Q402 520 430 530Q458 520 488 536Q460 572 430 572Q400 572 372 536z', '#b84a1a') + l('M372 536Q430 550 488 536', '#5a1e06', 4)],

  // Thanh gươm rèn từ mặt trời, mũi hướng xuống
  sunblade: [300, 1100, grad('a', '#ffffff', '#ff6a12', 'x1="0" y1="0" x2="1" y2="0"') + p('M84 250H216L206 900L150 1096L94 900z', 'url(#a)', 'stroke="#8a1e04" stroke-width="8"') + p('M138 270H162L156 1000L150 1030L144 1000z', '#fff8d0', flat) + [330, 450, 570, 690, 810].map((y) => l(`M100 ${y}L126 ${y + 30}L104 ${y + 66}M200 ${y + 20}L174 ${y + 50}L196 ${y + 86}`, '#ff3a0a', 6)).join('') + p('M4 190L96 210H204L296 190L260 262H40z', '#ffb02a') + at(150, 226, spin(12, p('M-9 -40L0 -78L9 -40z', '#ff7a1a')) + c(0, 0, 44, '#fff0a0') + c(0, 0, 24, '#ff5a12')) + p('M128 20H172V150H128z', '#4a1a10') + l('M128 44L172 64M128 84L172 104M128 120L172 140', '#ffb02a', 7) + c(150, 20, 18, '#ffb02a')],

  // Đầu và đốt thân hỏa long, hướng lên trên
  dragonhead: [420, 460, grad('a', '#ffd05a', '#c8200a') + mirror(420, p('M150 300L60 250L4 150L70 190L50 90L116 190L150 210z', '#ff8a1a') + l('M140 190Q60 130 70 16', '#3a0a06', 22) + l('M140 190Q60 130 70 16', '#ffd88a', 12) + l('M108 130L52 90', '#ffd88a', 10)) + p('M130 440L120 300L140 190L170 90L186 30L210 16L234 30L250 90L280 190L300 300L290 440L250 400L210 456L170 400z', 'url(#a)') + p('M186 30L210 16L234 30L242 70L210 90L178 70z', '#ffe89a') + mirror(420, p('M150 196L196 226L190 246L154 226z', '#fff') + c(178, 226, 8, '#c00010', flat) + p('M140 178L200 214L198 224L136 196z', '#5a0a06') + c(196, 46, 6, '#3a0a06', flat) + l('M172 96Q110 80 60 60Q40 40 30 60', '#ffe08a', 6)) + p('M210 100L228 180L210 280L192 180zM170 300L210 340L250 300L210 400z', '#8a1206', 'opacity=".75"') + mirror(420, p('M168 110L182 96L180 130zM158 146L174 130L172 166z', '#fff4d0', 'stroke-width="3"'))],
  dragonscale: [150, 130, grad('a', '#ffb83a', '#a8160a') + p('M75 4L110 34L146 40L118 70L112 112L75 126L38 112L32 70L4 40L40 34z', 'url(#a)') + p('M75 14L96 50L75 108L54 50z', '#ffe89a', 'stroke-width="3"') + l('M46 48L60 94M104 48L90 94', '#6a0a06', 4)],

  // Cây lửa nở hoa, gốc ở dưới
  firetree: [900, 980, grad('a', '#ff9a2a', '#3a0a0a') + ball('b', [0, '#fff8c0'], [0.4, '#ffc03a'], [1, '#ff4a1a', 0]) + p('M390 980Q420 820 400 700Q380 600 300 520L200 470L190 440L320 476Q400 520 430 600Q430 440 380 340L320 240L350 230L430 330Q460 400 466 480Q490 380 560 310L660 200L680 222L590 350Q520 450 516 580Q580 480 690 440L760 420L750 452L660 500Q540 580 520 720Q500 840 540 980z', 'url(#a)') + lava('M440 960Q470 820 450 700Q440 620 360 540M486 700Q480 560 560 420M470 620Q470 480 420 380M520 680Q560 570 680 480', 8) +
    [[190, 440, 150], [320, 230, 170], [670, 210, 170], [750, 420, 150], [450, 150, 150], [112, 320, 110], [786, 290, 112], [240, 112, 110], [600, 112, 112], [300, 390, 110], [620, 380, 110]].map(([x, y, r]) => c(x, y, r, 'url(#b)', flat) + at(x, y, spin(9, p(`M0 -${r * 0.14}Q-${r * 0.13} -${r * 0.4} 0 -${r * 0.62}Q${r * 0.13} -${r * 0.4} 0 -${r * 0.14}z`, '#ff5a2a', 'stroke="#7a0a0a" stroke-width="3"')) + spin(6, p(`M0 0Q-${r * 0.1} -${r * 0.2} 0 -${r * 0.34}Q${r * 0.1} -${r * 0.2} 0 0z`, '#ffd24a', 'stroke="#a82a0a" stroke-width="2.5"')) + c(0, 0, r * 0.08, '#fffbe0', flat))).join('')],

  // Tu La ba mặt, không vẽ tay
  asura: [760, 860, grad('a', '#c81a1a', '#2a0408') + grad('b', '#8a1420', '#180206') + mirror(760, p('M300 150L190 120L170 210L210 300L300 320z', 'url(#b)') + p('M190 170L232 186L228 200L188 190z', '#ffd02a') + p('M180 236L230 244L220 272L190 264z', '#14020a') + p('M190 238L200 258L208 240zM212 242L220 262L226 244z', '#fff', 'stroke-width="2"') + p('M200 120L150 30L240 110z', '#e8c070')) +
    p('M60 860Q50 560 180 460L300 400H460L580 460Q710 560 700 860z', 'url(#a)') + p('M180 460L380 560L580 460L540 640L380 700L220 640z', '#3a0610') + l('M380 560V860M250 660Q320 700 370 690M510 660Q440 700 390 690M270 760Q330 790 370 780M490 760Q430 790 390 780', '#14020a', 7) +
    Array.from({ length: 9 }, (_, i) => { const a = -1.1 + i * 0.275; return at(380 + Math.sin(a) * 210, 440 + Math.cos(a) * 150, c(0, 0, 25, '#e8dcc0') + p('M-13 -5L-3 1L-12 7zM13 -5L3 1L12 7zM-5 12H5V19H-5z', '#14020a', flat)); }).join('') +
    p('M280 110Q380 60 480 110L500 250L450 360L380 396L310 360L260 250z', 'url(#a)') + mirror(760, p('M290 190L366 226L356 246L296 226z', '#ffe04a') + c(334, 220, 7, '#fff', flat) + p('M276 160L370 206L364 222L276 184z', '#14020a') + p('M300 106L240 4L350 84z', '#e8c070')) + p('M310 290Q380 316 450 290L434 340Q380 360 326 340z', '#14020a') + mirror(760, p('M322 300L334 366L348 304zM326 330L316 270L346 300z', '#fff4d8', 'stroke-width="3"')) + p('M372 130H388L394 180L380 200L366 180z', '#ffd02a') + p('M330 72L350 4L380 50L410 4L430 72L380 92z', '#ff5a1a')],
  // Cánh tay Tu La cầm đao, vai ở dưới
  asuraarm: [300, 900, grad('a', '#c81a1a', '#4a060c') + grad('b', '#ffe0d0', '#8a1a1a', 'x1="0" y1="0" x2="1" y2="0"') + p('M110 896Q60 760 100 650L130 560L110 470L170 440L210 480L200 580Q230 700 190 896z', 'url(#a)') + l('M130 640Q160 680 150 780M120 540L190 552', '#1a0206', 6) + p('M96 590H206L200 630H104z', '#e8b04a') + p('M142 520L132 420H176L170 520z', '#1a0a0a') + p('M80 420H230L214 450H92z', '#e8b04a') + p('M124 420L96 260L70 190L110 200L100 110L150 24L220 4Q250 160 214 300L184 420z', 'url(#b)') + p('M150 24L220 4Q250 160 214 300L184 420L164 420Q200 220 180 90z', '#e81420', `${flat} opacity=".75"`) + p('M90 450L110 520L190 530L214 470L180 440z', 'url(#a)')],

  // Con mắt độc khổng lồ, và mí mắt trên
  venomeye: [620, 620, ball('a', [0, '#f4ff8a'], [0.45, '#8ae01a'], [0.8, '#1c6a1a'], [1, '#061a0a']) + c(310, 310, 302, 'url(#a)', 'stroke="#04120a" stroke-width="12"') + at(310, 310, spin(36, (i) => l(`M0 -${120 + (i % 3) * 18}L${i % 2 ? 8 : -8} -${236 + (i % 4) * 12}`, i % 2 ? '#e0ff8a' : '#0c3a10', i % 2 ? 4 : 7, 'opacity=".75"')) + c(0, 0, 286, 'none', 'stroke="#b03aff" stroke-width="10" opacity=".8"')) + p('M310 60Q372 310 310 560Q248 310 310 60z', '#05010a') + p('M310 120Q336 310 310 500Q284 310 310 120z', '#5a0a9a', `${flat} opacity=".6"`) + c(230, 190, 38, '#ffffff', `${flat} opacity=".85"`)],
  eyelid: [1100, 640, grad('a', '#0a0610', '#3a1450') + p('M0 0H1100V260Q820 540 550 548Q280 540 0 260z', 'url(#a)', 'stroke="#04020a" stroke-width="10"') + l('M60 310Q300 516 550 522Q800 516 1040 310', '#a04ae8', 12) + l('M40 220Q300 420 550 428Q800 420 1060 220M120 120Q330 300 550 306Q770 300 980 120', '#6a2a9a', 7) + Array.from({ length: 11 }, (_, i) => { const x = 150 + i * 80, y = 548 - ((x - 550) / 550) ** 2 * 270; return p(`M${x - 22} ${y - 22}L${x + (x - 550) * 0.12} ${y + 66 - Math.abs(i - 5) * 5}L${x + 22} ${y - 22}z`, '#14081c'); }).join('') + [[300, 180], [550, 150], [800, 180], [420, 340], [680, 340]].map(([x, y]) => p(`M${x} ${y - 30}L${x + 24} ${y}L${x} ${y + 30}L${x - 24} ${y}z`, '#8ae01a')).join('')],

  // Đầu sóng tuyết lở, đổ xuống dưới
  avalanche: [1100, 620, grad('a', '#7aa0d0', '#ffffff') + p('M0 0H1100V380L1040 470L980 430L920 560L840 480L770 610L680 500L600 590L520 480L430 606L350 490L270 570L190 460L110 530L50 420L0 450z', 'url(#a)', 'stroke="#4a6a9a"') + p('M0 0H1100V240L1000 340L900 270L800 400L690 290L590 410L480 290L370 400L260 280L150 370L60 260L0 300z', '#b8d4f0', `${flat} opacity=".75"`) + [[90, 440, 40], [240, 520, 54], [390, 540, 46], [560, 540, 58], [730, 540, 50], [880, 500, 44], [1010, 430, 46]].map(([x, y, r]) => p(`M${x - r} ${y}L${x - r * 0.4} ${y - r * 0.8}L${x + r * 0.5} ${y - r * 0.7}L${x + r} ${y + r * 0.1}L${x + r * 0.3} ${y + r * 0.8}L${x - r * 0.6} ${y + r * 0.6}z`, '#ffffff', 'stroke="#6a8ab8"') + p(`M${x + r * 0.5} ${y - r * 0.7}L${x + r} ${y + r * 0.1}L${x + r * 0.3} ${y + r * 0.8}L${x + r * 0.2} ${y}z`, '#9ab8dc', flat)).join('')],

  // Khung cổng quỷ, cánh cổng và bàn tay oan hồn
  hellgate: [1000, 1000, grad('a', '#5a2a4a', '#0e0410') + p('M60 1000V260L150 210V1000zM940 1000V260L850 210V1000z', 'url(#a)') + p('M150 1000V250H230V1000zM850 1000V250H770V1000z', '#241020') + p('M4 260L60 130L240 150L330 60L500 30L670 60L760 150L940 130L996 260L860 230L760 270H240L140 230z', 'url(#a)') + p('M4 260L60 130L20 60L110 120zM996 260L940 130L980 60L890 120z', '#e8c070') +
    at(500, 140, p('M-120 -60L-70 -110L0 -130L70 -110L120 -60L100 50L50 130H-50L-100 50z', '#e0d0b0') + mirror(0, p('M-76 -30L-18 -8L-30 30L-70 20z', '#14040a') + c(-46, 4, 11, '#ff3a1a', flat) + p('M-110 -70L-190 -134L-70 -110z', '#e8c070')) + p('M0 20L14 54H-14z', '#14040a') + [-36, -12, 12, 36].map((x) => p(`M${x - 11} 74H${x + 11}L${x} 120z`, '#fff8e0', 'stroke-width="3"')).join('')) +
    mirror(1000, [380, 560, 740, 900].map((y) => c(105, y, 30, '#d8c8a8') + p(`M91 ${y - 6}L102 ${y + 2}L92 ${y + 8}zM119 ${y - 6}L108 ${y + 2}L118 ${y + 8}z`, '#14040a', flat)).join('') + lava('M190 300L176 420L206 520L180 660L210 800L186 960', 7))],
  gateleaf: [300, 760, grad('a', '#7a1a2a', '#1a0410') + p('M3 3H297V757H3z', 'url(#a)') + p('M22 24H278V736H22z', 'none', 'stroke="#c88a3a" stroke-width="8"') + Array.from({ length: 24 }, (_, i) => c(70 + (i % 3) * 80, 70 + Math.floor(i / 3) * 88, 17, '#e0a84a')).join('') + p('M220 330L286 350V430L220 450L190 390z', '#e0a84a') + c(250, 390, 22, 'none', 'stroke="#14040a" stroke-width="9"')],
  ghosthand: [170, 560, grad('a', '#e8b0ff', '#3a0a5a') + p('M60 560Q50 400 62 280L24 200L10 120L26 112L56 180L48 60L64 52L80 168L84 20L102 18L104 168L124 50L140 56L130 190L152 160L166 170L132 260L112 300Q120 420 116 560z', 'url(#a)') + l('M70 300Q80 420 76 540M98 310Q104 420 98 540M62 240L112 236', '#1a0430', 5, 'opacity=".7"') + p('M10 120L26 112L14 92zM48 60L64 52L52 30zM84 20L102 18L92 2zM124 50L140 56L140 32zM152 160L166 170L166 148z', '#fff')],
};

// Hình dùng ở bậc 2, bậc 3
Object.assign(GOD_ART, {
  // Thiên hà xoắn ốc, mép tan dần
  galaxy: [1000, 1000, ball('a', [0, '#ffffff'], [0.08, '#fff2d0'], [0.22, '#8a7ad8', 0.75], [0.6, '#3a3a8a', 0.35], [1, '#0a0a2a', 0]) + c(500, 500, 496, 'url(#a)', flat) + at(500, 500, [0, 90, 180, 270].map((a) => `<g transform="rotate(${a})">` + [[90, 0.035, 34], [56, 0.045, 22], [26, 0.06, 12]].map(([w, o, d]) => l(`M10 -20Q${170 + d} -60 ${210 + d} -230Q${220 + d} -400 60 -${450 - d}`, a % 180 ? '#a8c8ff' : '#ffd8f0', w, `opacity="${o}"`)).join('') + '</g>').join('') +
    Array.from({ length: 280 }, (_, i) => { const u = (i * 0.618) % 1, r = 40 + 430 * u ** 0.8, arm = (i % 4) * 1.571, a = arm - r * 0.0052 + Math.sin(i * 7.3) * 0.34 + 1.2, s = 1.4 + ((i * 37) % 10) / 3; return c((Math.cos(a) * r).toFixed(1), (Math.sin(a) * r).toFixed(1), s.toFixed(1), ['#ffffff', '#d8e8ff', '#ffe8c0'][i % 3], `${flat} opacity="${(1 - u * 0.6).toFixed(2)}"`); }).join(''))],
  // Tinh cầu: đại lục, mây và nửa tối
  planet: [600, 600, ball('a', [0, '#a8d8f0'], [0.6, '#4a8ac0'], [1, '#1a3a6a']) + '<clipPath id="k"><circle cx="300" cy="300" r="290"/></clipPath>' + c(300, 300, 290, 'url(#a)', 'stroke="#0a1224" stroke-width="10"') + '<g clip-path="url(#k)">' +
    p('M40 180L120 110L230 100L280 150L240 200L270 250L200 300L170 270L110 300L60 260zM330 60L450 80L540 160L520 230L440 250L400 200L350 190zM250 340L360 320L430 380L410 470L340 560L270 520L290 450L230 400zM480 330L560 310L600 380L540 430zM60 380L140 400L160 480L110 520L50 450z', '#8a9a6a', 'stroke="#3a4a3a" stroke-width="5"') + p('M120 110L230 100L280 150L200 170zM450 80L540 160L460 170zM360 320L430 380L350 400z', '#c8c890', flat) +
    [[60, 220, 190], [300, 290, 230], [120, 440, 210], [360, 130, 170]].map(([x, y, w]) => p(`M${x} ${y}Q${x + w * 0.3} ${y - 34} ${x + w * 0.5} ${y - 6}Q${x + w * 0.8} ${y - 26} ${x + w} ${y + 6}Q${x + w * 0.6} ${y + 22} ${x} ${y}z`, '#ffffff', `${flat} opacity=".75"`)).join('') + p('M300 0A300 300 0 0 1 300 600A420 420 0 0 0 420 60z', '#040818', `${flat} opacity=".55"`) + '</g>'],
  // Đại hồng chung: quai rồng, bốn đai, núm gõ, chữ ấn và miệng chuông cánh sen
  greatbell: [760, 900, grad('a', '#ffe9a8', '#6a3a0c') + l('M300 110Q280 20 380 20Q480 20 460 110M340 110Q340 60 380 60Q420 60 420 110', '#c8882a', 26) + l('M300 110Q280 20 380 20Q480 20 460 110', '#fff0b8', 6) +
    p('M380 90Q540 100 570 250Q590 480 610 640Q630 730 720 800Q700 850 640 840Q600 880 550 846Q510 886 465 850Q425 890 380 852Q335 890 295 850Q250 886 210 846Q160 880 120 840Q60 850 40 800Q130 730 150 640Q170 480 190 250Q220 100 380 90z', 'url(#a)') +
    p('M380 90Q540 100 570 250Q590 480 610 640Q630 730 720 800Q700 850 640 840Q600 880 550 846Q520 876 490 862Q540 700 520 480Q500 180 380 90z', '#3a1a04', `${flat} opacity=".42"`) + p('M250 170Q220 400 200 640L176 760L250 780Q262 420 300 140z', '#fffbe0', `${flat} opacity=".5"`) +
    [[214, 206, 340, 26], [190, 360, 384, 18], [172, 520, 420, 18], [150, 660, 462, 34]].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#8a4a10"/><rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="5" fill="#ffe08a" stroke="none"/>`).join('') +
    [0, 1, 2].flatMap((r) => [0, 1, 2, 3, 4, 5].map((i) => c(232 + i * 59 - r * 4 + (i - 2.5) * r * 5, 260 + r * 36, 12, '#e0a840'))).join('') + l('M380 400L430 450L380 500L330 450zM240 400H300V490H240zM460 400H520V490H460z', '#6a3408', 9) + c(380, 450, 16, '#ff8a2a') +
    c(380, 596, 46, '#e8b040') + c(380, 596, 28, '#8a4a10') + c(380, 596, 12, '#fff0b0', flat) + [0, 1, 2, 3, 4, 5].map((i) => p(`M${140 + i * 84} 770Q${182 + i * 84} 700 ${224 + i * 84} 770Q${182 + i * 84} 830 ${140 + i * 84} 770z`, '#c8862a')).join('')],
  // Lò luyện: đỉnh đồng ba chân, miệng đầy sắt lỏng, mặt thú trước thân
  forge: [900, 820, grad('a', '#8a6a50', '#1c0f0c') + grad('b', '#fff8d0', '#ff5a0a') + mirror(900, p('M150 190L60 60Q50 10 110 10L190 30L200 80L130 70L220 190z', 'url(#a)') + p('M210 620L150 810H250L320 660z', 'url(#a)')) + p('M400 680L410 815H490L500 680z', 'url(#a)') +
    p('M90 180H810L790 250Q830 420 740 560Q640 690 450 690Q260 690 160 560Q70 420 110 250z', 'url(#a)') + p('M810 180L790 250Q830 420 740 560Q640 690 450 690Q690 600 690 400Q700 280 660 180z', '#000', `${flat} opacity=".4"`) + `<ellipse cx="450" cy="180" rx="372" ry="78" fill="#3a2018"/><ellipse cx="450" cy="184" rx="330" ry="58" fill="url(#b)"/>` + l('M180 190Q300 160 420 196T700 180', '#fffbe0', 9) +
    p('M104 270H796L802 320H98z', '#b8783a') + [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => c(140 + i * 78, 295, 13, '#ffd07a')).join('') +
    mirror(900, p('M440 380L330 350L250 390L300 400L290 450L400 470L440 440z', '#0c0504') + p('M430 420L340 396L320 432L400 452z', '#ffb02a') + p('M300 350L210 330L170 390L240 380z', '#b8783a') + l('M150 420Q120 500 190 570M190 400Q170 480 240 560', '#c8884a', 9)) + p('M340 500L450 480L560 500L540 600L450 640L360 600z', '#0c0504') + p('M360 512L540 512L520 590L450 620L380 590z', 'url(#b)') + [0, 1, 2, 3].map((i) => p(`M${362 + i * 46} 500H${400 + i * 46}L${381 + i * 46} 552z`, '#d8b080')).join('') + lava('M220 640L270 560L240 500M690 640L640 570L680 490M450 480V400', 7)],
  // Nanh đá dung nham, gốc ở dưới
  rockfang: [260, 700, grad('a', '#7a5a50', '#1a0e12') + p('M120 0L176 150L164 220L214 360L206 470L256 700H4L40 520L30 400L76 270L70 170z', 'url(#a)') + p('M120 0L176 150L164 220L214 360L206 470L256 700H150L170 480L130 340L146 180z', '#000', `${flat} opacity=".35"`) + p('M120 0L100 150L110 250L76 270L70 170z', '#c8a088', `${flat} opacity=".5"`) + lava('M118 60L128 180L104 280L140 390L96 500L120 620L90 700M140 390L190 450M104 280L60 350M120 620L190 700', 8)],
  // Đầu lâu Quỷ Đế, hàm dưới là hình riêng
  skulltop: [900, 900, grad('a', '#f0f4d0', '#4a6a3a') + mirror(900, p('M250 260Q120 220 90 60Q60 180 110 280Q150 350 230 370z', '#3a2a4a') + l('M100 110Q120 250 220 320', '#a06ad8', 6) + p('M300 190Q220 60 260 0Q290 110 360 160z', '#3a2a4a')) + p('M450 110Q700 110 730 350Q740 480 680 560L690 660L620 690L600 800L300 800L280 690L210 660L220 560Q160 480 170 350Q200 110 450 110z', 'url(#a)') +
    p('M450 110Q700 110 730 350Q740 480 680 560L690 660L620 690L600 800H500Q640 560 600 330Q570 170 450 110z', '#1a2a10', `${flat} opacity=".3"`) + mirror(900, p('M240 380L420 440L410 540L330 580L240 530z', '#0a1004') + p('M220 340L430 416L426 446L224 384z', '#2a3a1a')) + p('M450 520L490 640H410z', '#0a1004') + l('M450 110L440 190L470 240L446 300M560 150L590 210M320 170L300 240L326 280', '#2a3a1a', 7) +
    Array.from({ length: 8 }, (_, i) => p(`M${306 + i * 37} 700H${339 + i * 37}L${334 + i * 37} ${800 + (i === 1 || i === 6 ? 70 : 0)}L${322 + i * 37} ${816 + (i === 1 || i === 6 ? 84 : 0)}L${311 + i * 37} 800z`, '#f8ffe0')).join('') + p('M450 190L476 236L450 290L424 236z', '#a03aff') + c(450, 238, 9, '#ffffff', flat)],
  skulljaw: [620, 360, grad('a', '#c8d8a0', '#2a4a1a') + p('M10 10L90 30L120 130H500L530 30L610 10L580 220L470 340H150L40 220z', 'url(#a)') + p('M610 10L580 220L470 340H310Q520 260 530 30z', '#0a1a04', `${flat} opacity=".35"`) + Array.from({ length: 9 }, (_, i) => p(`M${128 + i * 40} 140H${164 + i * 40}L${156 + i * 40} ${50 - (i === 1 || i === 7 ? 50 : 0)}L${136 + i * 40} ${56 - (i === 1 || i === 7 ? 50 : 0)}z`, '#f8ffe0')).join('') + l('M200 240L230 300M420 240L390 300M310 230V320', '#1a3a0a', 7)],
});
// Tên có số ở cuối (bell3) là hình có sẵn phóng to bấy nhiêu lần cho khỏi vỡ nét
export const bigSvg = (key) => {
  const [, base, k] = key.match(/^(\D+)(\d)$/) ?? [];
  if (!base) return godSvg(key);
  return (FX_ART[base] ? fxSvg(base) : SCENE_ART[base] ? sceneSvg(base) : godSvg(base)).replace(/width="(\d+)" height="(\d+)"/, (_, w, h) => `width="${w * k}" height="${h * k}"`);
};
export const godSvg = (key) => { const [w, h, body] = GOD_ART[key]; return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><g stroke="#14080c" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`; };

// Mỗi tướng cần những hình nào ở bậc 1
export const GOD_KEYS = {
  thietson: ['stonefist'], thienco: ['eyefeather', 'peacock'], vanhac: ['crane', 'cloudsea'], thanhhuyen: ['sunwheel', 'moonwheel'], tuhu: [], langtieu: ['fullmoon'], macanh: ['deathbook', 'brushpen'],
  honglien: ['budpetal'], nguyettam: ['icemirror'], tinhtam: ['deer'], thienlang: [], kinhngu: ['jaws', 'vortex'], dongnhan: ['buddha'], bachhoa: ['sunblade'], daminh: ['dragonhead', 'dragonscale'], hoalinh: ['firetree'],
  xichhuyet: ['asura', 'asuraarm'], voanh: ['venomeye', 'eyelid'], diettuyet: ['avalanche'], phanthien: ['hellgate', 'gateleaf', 'ghosthand'],
};
// Hình cần thêm ở bậc 2 và bậc 3, ứng với animations/godTier2.js và godTier3.js
export const TIER_KEYS = {
  thietson: [['greatbell'], ['galaxy', 'planet', 'rockfang']], thienco: [['umbrella2'], ['galaxy', 'seal-gear2', 'needle5']], vanhac: [['cloudsea', 'sword3'], ['galaxy', 'cloudsea', 'sword3']],
  thanhhuyen: [['taiji2'], ['galaxy', 'taiji2']], tuhu: [[], ['galaxy', 'swordhalo2']], langtieu: [[], []], macanh: [['slash3'], []], honglien: [['lotus4'], ['galaxy', 'lotus4', 'ninelotus2']],
  nguyettam: [['icebloom2', 'icesword3'], ['icebloom2', 'iceblock4']], thienlang: [['fullmoon'], []], tinhtam: [['flute2'], ['galaxy', 'jadetree4', 'deer']], kinhngu: [['harpoon3'], ['whale2']], dongnhan: [['palm4'], ['palm2']],
  bachhoa: [['seal-gear2'], ['forge']], daminh: [['mablade3'], []], hoalinh: [['phfeather3'], ['phfeather3']], xichhuyet: [[], ['bigblade3']], voanh: [['spider3'], ['skulltop', 'skulljaw']],
  diettuyet: [[], ['galaxy', 'frostblade3', 'icelotus2']], phanthien: [['hellblade2'], ['galaxy', 'planet', 'demongod2']],
};
// Hình khổng lồ của chiêu hợp kích, ứng với animations/duoShow.js
export const DUO_KEYS = { chungco: ['greatbell'], phuongma: ['demongod2'], langnguyet: ['fullmoon'], machoa: ['dragonhead', 'dragonscale'], huyetluyen: ['bigblade3'] };
// Hình khổng lồ của tuyệt kỹ hợp thể, ứng với animations/fusionScenes.js
export const FUSION_KEYS = { chungco: ['rockfang'], phuongma: ['sunwheel'], langnguyet: ['fullmoon'], banghai: ['vortex', 'icepetal5'], songlien: ['budpetal'], luongnghi: ['galaxy'], machoa: ['deathbook', 'brushpen', 'dragonhead'] };
export const godKeys = (id, evo) => (evo < 2 ? GOD_KEYS[id] : TIER_KEYS[id][evo - 2]);
export const ALL_GOD = [...new Set([...Object.values(GOD_KEYS), ...Object.values(TIER_KEYS).flat(), ...Object.values(DUO_KEYS), ...Object.values(FUSION_KEYS)].flat())];
