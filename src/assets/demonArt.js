// Boss sự kiện Ma Giáo Xâm Lấn: Huyết Ma Giáo Chủ. Vẽ như một tướng (khung 600x800, ánh sáng từ trái), tools/ve-tuong.html tô thành tranh.
// Đứng sừng sững, tay trái nâng huyết cầu, tay phải chống ma đao chĩa xuống đất, áo choàng rách bay ra sau, mặt nạ quỷ che nửa mặt.
import { c, cloth, flat, flip, g, glow, hair, l, p } from './svgKit.js';
import { at, boot, drape, hand, head, mane, neck, torso, tube } from './figure.js';
import { face } from './face.js';
import { demonBlade, jian } from './gear.js';

const both = (body) => body + flip(body);
// Đốm máu: giọt nhọn đầu, lơ lửng
const drop = (x, y, k = 1, a = 0) => at(x, y, p('M0 -16Q9 -2 6 6Q0 13 -6 6Q-9 -2 0 -16z', '#ff2a3a', 'stroke="#ffd0d4" stroke-width="2"'), a, k);

export const DEMONS = {
  huyetma: () => {
    const S = '#dccac6', D = '#14060c', R = '#7a0a1e', T = '#e0b050', H = '#ece4ee', B = '#ff2a3a';
    const crack = (d, w = 3) => glow(l(d, B, w + 3) + l(d, '#ffd0c0', w * 0.5));
    // Giáp vai: vỏ đen ôm vai, ba gai đỏ chĩa lên
    const pad = cloth('M146 300Q120 214 210 204Q262 214 262 270Q224 322 146 300z', D, { folds: 'M152 296L208 262L262 254V320H152z', shine: 'M162 272Q170 226 210 218' }) + l('M148 298Q214 316 258 272', T, 6) +
      [[164, 238, -40, 1], [196, 214, -16, 1.15], [232, 210, 8, 0.9]].map(([x, y, a, k]) => at(x, y, p('M-12 10L-2 -66L12 6z', '#8a0a20', `stroke="${B}" stroke-width="3"`) + p('M-2 -66L12 6L3 8z', '#3a0410', flat), a, k)).join('') + glow(c(206, 262, 9, B));
    // Áo choàng rách, rộng gần kín khung
    const cape = drape([180, 284], [420, 284], [[20, 760], [70, 690], [84, 792], [150, 700], [180, 796], [236, 716], [300, 798], [364, 716], [420, 796], [452, 700], [516, 792], [530, 690], [580, 760]], '#2a0612', { trim: B, tw: 3, bow: 30 });
    const robe = drape([210, 444], [390, 444], [[168, 770], [210, 722], [232, 794], [278, 732], [300, 796], [322, 732], [368, 794], [390, 722], [432, 770]], R, { trim: T }) + drape([262, 452], [338, 452], [[250, 760], [276, 730], [300, 786], [324, 730], [350, 760]], D, { trim: B, tw: 4 });
    const legs = boot(256, 774, D, { k: 1.6, side: -1 }) + boot(346, 776, D, { k: 1.6 });
    // Tay trái giơ cao, móng vuốt nâng huyết cầu, máu xoay quanh
    const orb = glow(c(112, 150, 44, B, `${flat} opacity=".55"`) + c(112, 150, 30, '#ff5a5a', flat) + c(112, 150, 16, '#ffe0e0', flat)) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => drop(112 + 66 * Math.cos(i * 0.785), 150 + 40 * Math.sin(i * 0.785), 0.8, i * 45 + 90)).join('');
    const left = tube([[214, 288, 34], [146, 340, 34], [118, 258, 30]], R, { trim: T }) + tube([[124, 276, 24], [116, 226, 20]], S) + hand('claw', 116, 222, S, 176, 1.35, B) + orb;
    // Tay phải buông, nắm ma đao mũi chĩa xuống đất
    const right = tube([[386, 288, 34], [438, 380, 32], [452, 470, 28]], R, { trim: T }) + at(454, 506, demonBlade, 180, 0.78) + hand('fist', 452, 488, S, -12, 1.35);
    // Cổ áo dựng cao sau đầu như hai cánh dơi
    const collar = both(p('M300 256L236 244L186 132L226 160L222 110L262 190z', D) + l('M300 256L236 244L186 132L226 160L222 110L262 190', T, 3));
    const crown = glow(p('M-46 -74L-70 -150L-30 -100L-14 -176L0 -110L14 -176L30 -100L70 -150L46 -74L0 -92z', '#5a0616', `stroke="${B}" stroke-width="3"`)) + p('M0 -150L8 -118L0 -104L-8 -118z', '#ffd0d0', flat) + cloth('M-52 -64L0 -86L52 -64L46 -48L0 -66L-46 -48z', D, { shine: 'M-44 -62L-4 -78' }) + l('M-52 -64L0 -86L52 -64', T, 3);
    // Mặt nạ quỷ che nửa trái: gò má nhọn, sừng con, đường nứt đỏ
    const mask = p('M-4 -46L-30 -44L-50 -30L-56 2L-46 24L-30 16L-14 10L-6 -10z', '#8a0a1e', `stroke="${D}" stroke-width="3"`) + p('M-44 -2L-18 2L-34 8z', '#14060c', flat) + glow(p('M-42 -2L-20 1L-33 5z', '#ffd060', flat)) + p('M-46 -30L-70 -62L-38 -38z', D) + crack('M-24 -40L-18 -24M-40 14L-48 30', 2) + l('M14 -36L26 -16M30 -30L34 -12M20 30L34 22', B, 3);
    return cape + legs + robe + collar +
      torso({ x: 300, y: 252, sw: 118, ww: 66, h: 196, color: R, trim: T, inner: D, sash: D }) + crack('M300 300L286 330L302 356L290 388') + glow(p('M300 324L318 352L300 384L282 352z', B, 'stroke="#ffd0d0" stroke-width="3"')) +
      both(pad) + left + right + neck(300, 262, 18, 40, S) +
      head(300, 254, mane(H, [0, -60], [[-120, 60], [-150, 10], [-150, -60], [-110, -120]], 18) + mane(H, [0, -60], [[120, 70], [156, 10], [154, -60], [116, -120]], 18) +
        face({ skin: S, w: 42, jaw: 36, chin: 12, h: 68, eyes: 'hawk', iris: B, brow: [12, 22, 30], browColor: H, nose: 'hook', mouth: 'line', my: 47, gaunt: true, ears: false, rim: B }) + mask +
        hair('M-48 10L-56 -42Q-42 -90 0 -92Q44 -90 56 -42L48 16L42 -28L22 -58L0 -40L-22 -58L-42 -28z', H, ['M-18 -84L-44 -28', 'M18 -84L44 -28']) + crown, 0, 0.92);
  },
};

// Hào quang sau lưng: vầng trăng máu và vòng huyết kiếm lơ lửng chĩa mũi ra ngoài
export const DEMON_AURA = {
  huyetma: () => c(300, 210, 200, '#a00a22', `${flat} opacity=".55"`) + glow(c(300, 210, 130, '#ff3a4a', `${flat} opacity=".35"`)) +
    glow(Array.from({ length: 18 }, (_, i) => { const a = i * 20; return at(300 + 236 * Math.sin(a / 57.3), 214 - 236 * Math.cos(a / 57.3), jian('#ff4a5a', '#e0b050', '#3a0410'), a, 0.5); }).join('')) +
    glow(Array.from({ length: 12 }, (_, i) => drop(300 + 300 * Math.sin((i * 30 + 15) / 57.3), 214 - 300 * Math.cos((i * 30 + 15) / 57.3), 1.2, i * 30 + 15)).join('')),
};
export const DEMON_VIEW = { huyetma: [300, 196, 270, 0] };
export const DEMON_RIM = { huyetma: '#ff2a4a' };
