// Tiếng của Hợp Thể. fusion: cảnh nhập thể, chung cho mọi cặp. Mỗi cặp: build dựng thế, beat từng nhịp, doom đòn hủy diệt.
import { near } from './heroSounds.js';

const quake = (s, low = 26) => { s.drum(low, 1.8); s.drum(low * 1.6, 1.1, 0.05); s.noise(1.8, { from: 2600, to: 40, gain: 0.9, attack: 0.004 }); s.crackle(26, 1.1, { from: 700, q: 1.2, gain: 0.7 }); };

export const FUSION_SOUNDS = {
  fusion: {
    rise: (s) => { s.growl(40, 1.1, { to: 64, gain: 0.45, rough: 14, cut: 600 }); s.crackle(30, 1, { from: 4200, q: 1.6, gain: 0.6 }); s.noise(1.1, { from: 200, to: 2600, gain: 0.35, attack: 0.9 }); },
    spin: (s) => { for (let i = 0; i < 16; i++) s.swish(0.15, { low: 300 + i * 70, high: 1800 + i * 560, gain: 0.3 + i * 0.025, q: 1.8, at: 1.1 * Math.sqrt(i / 16) }); s.tone(55, 1.15, { to: 220, gain: 0.35, attack: 0.8 }); },
    merge: (s) => { s.noise(0.28, { from: 6000, to: 200, gain: 0.5, attack: 0.2 }); s.drum(70, 0.5, 0.2); },
    born: (s) => { quake(s, 27); s.steel(587, 2.6, 0.12, 0.08); s.bell(98, 2.8, 0.35, 0.04); s.howl(420, 1.4, { to: 1100, gain: 0.25 }); },
    land: (s) => { s.drum(34, 1.4); s.noise(0.8, { from: 1600, to: 60, gain: 0.7, attack: 0.004 }); s.crackle(14, 0.5, { from: 900, q: 1.3, gain: 0.6 }); },
    open: (s) => { s.drum(30, 1.4); s.swish(0.35, { low: 200, high: 7000, gain: 0.8, q: 1.4 }); s.steel(440, 1.8, 0.12, 0.2); s.drum(44, 1, 0.42); },
    slash: (s) => { s.slice(0.5, 0.9, 0.1); s.slice(0.75, 0.9, 0.17); s.drum(60, 0.8, 0.16); },
  },
  songkiem: {
    build: (s) => { for (let i = 0; i < 30; i++) s.swish(0.1, { low: near(1800, 0.2), high: near(9000, 0.25), gain: 0.25, q: 3, at: i * 0.045 }); s.tone(73, 1.7, { to: 110, gain: 0.3, attack: 1.2 }); },
    beat: (s) => { s.swish(0.22, { low: 300, high: 12000, gain: 1, q: 1.2 }); s.slice(0.4, 0.8, 0.08); },
    doom: (s) => { quake(s, 28); s.slice(0.3, 1); s.steel(784, 3, 0.16, 0.05); s.steel(1175, 2.8, 0.12, 0.09); s.glass(30, 0.8, { gain: 0.05 }); },
  },
  chungco: {
    build: (s) => { s.bell(65, 2.6, 0.35); s.growl(36, 1.2, { gain: 0.35, rough: 8, cut: 260 }); },
    beat: (s) => { s.bell(near(98, 0.12), 1.6, 0.4); s.drum(50, 0.9); },
    doom: (s) => { s.bell(49, 3.4, 0.5); s.bell(73, 3, 0.4, 0.03); s.bell(110, 2.4, 0.3, 0.06); quake(s, 24); s.wood(near(180, 0.1), 0.6, 0.1); },
  },
  phuongma: {
    build: (s) => { s.fire(2, 0.8); s.growl(42, 1.8, { to: 66, gain: 0.5, rough: 16, cut: 700 }); },
    beat: (s) => { s.drum(near(46, 0.1), 1.1); s.fire(0.5, 0.8); s.noise(0.5, { from: 2400, to: 120, gain: 0.6, attack: 0.004 }); },
    doom: (s) => { quake(s, 24); s.fire(2, 1); s.howl(1500, 1.1, { to: 420, gain: 0.3 }); s.growl(44, 1.6, { to: 28, gain: 0.6, rough: 18, cut: 800 }); },
  },
  vanco: {
    build: (s) => { s.flutter(1.3, 26, { from: 3200, gain: 0.4 }); s.gears(30, 1.2, 0.4); s.creak(90, 1.1, 0.3); },
    beat: (s) => { s.creak(near(140, 0.15), 0.22, 0.6); s.gears(5, 0.14, 0.6); s.drum(64, 0.7); },
    doom: (s) => { quake(s, 29); for (let i = 0; i < 8; i++) s.slice(near(0.9, 0.2), 0.5, i * 0.03); s.noise(1.6, { type: 'bandpass', from: 4600, to: 700, q: 2, gain: 0.6, at: 0.1 }); },
  },
  langnguyet: {
    build: (s) => { s.whale(196, 1.8, 0.35); s.whale(294, 1.5, 0.22, 0.25); s.noise(1.6, { from: 300, to: 900, gain: 0.2, attack: 0.8 }); },
    beat: (s) => { s.growl(near(72, 0.1), 0.3, { to: 50, gain: 0.6, rough: 28, cut: 900 }); s.drum(52, 0.9); s.crackle(6, 0.14, { from: 1500, q: 1.6, gain: 0.8 }); },
    doom: (s) => { quake(s, 27); for (let i = 0; i < 9; i++) s.slice(near(0.7, 0.3), 0.6, i * 0.03); s.growl(80, 1.2, { to: 40, gain: 0.5, rough: 26, cut: 1000 }); s.steel(988, 2.4, 0.12, 0.1); },
  },
  banghai: {
    build: (s) => { s.noise(2, { from: 120, to: 900, gain: 0.7, attack: 1.4 }); s.whale(73, 1.9, 0.5); s.splash(1.6, 0.4, 0.2); },
    beat: (s) => { s.splash(0.7, 0.7); s.drum(44, 0.9); },
    doom: (s) => { quake(s, 26); s.glass(80, 1.2, { gain: 0.09 }); s.crackle(40, 1, { from: 2600, q: 2.2, gain: 0.9 }); s.creak(90, 0.5, 0.5); },
  },
  songlien: {
    build: (s) => { s.bowl(196, 2.2, 0.22); s.bowl(294, 2, 0.16, 0.15); s.flutter(1.8, 12, { from: 2200, gain: 0.3 }); },
    beat: (s) => { s.bowl(near(392, 0.12), 1.3, 0.2); s.drum(70, 0.5); s.noise(0.4, { type: 'bandpass', from: 700, to: 2600, q: 1, gain: 0.3, attack: 0.1 }); },
    close: (s) => { for (let i = 0; i < 10; i++) s.swish(0.2, { low: 200, high: near(2600, 0.2), gain: 0.4, q: 1.3, at: i * 0.035 }); s.drum(48, 1.1, 0.42); s.tone(98, 0.8, { to: 196, gain: 0.25, attack: 0.5, at: 0.3 }); },
    doom: (s) => { quake(s, 30); [196, 294, 392, 587].forEach((f, i) => s.bowl(f, 2.6, 0.18, i * 0.04)); s.noise(1.4, { type: 'bandpass', from: 500, to: 5200, q: 0.8, gain: 0.45, attack: 0.1 }); },
  },
  luongnghi: {
    build: (s) => { for (let i = 0; i < 34; i++) s.steel(near(1700, 0.4), 0.3, 0.035, i * 0.055); s.tone(49, 2, { to: 147, gain: 0.35, attack: 1.6 }); },
    beat: (s) => { s.swish(0.22, { low: 900, high: 6000, gain: 0.7, q: 2 }); s.drum(56, 0.8); },
    cut: (s) => { s.steel(2093, 1.6, 0.22); s.slice(1.2, 0.7); },
    doom: (s) => { quake(s, 25); for (let i = 0; i < 5; i++) s.slice(0.3 + i * 0.15, 0.8, i * 0.04); s.bowl(62, 3, 0.45); s.steel(698, 3, 0.14, 0.08); },
  },
  machoa: {
    build: (s) => { s.noise(0.7, { type: 'bandpass', from: 1200, to: 3600, q: 0.9, gain: 0.4, attack: 0.25 }); s.growl(50, 1.4, { to: 70, gain: 0.4, rough: 15, cut: 700 }); s.fire(1.4, 0.4); },
    beat: (s) => { s.wet(0.4, 0.8); s.swish(0.32, { low: 160, high: 2400, gain: 1, q: 1.1 }); s.drum(52, 1, 0.2); },
    burn: (s) => { s.fire(1.1, 1); s.crackle(30, 0.8, { from: 3000, q: 1.4, gain: 0.7 }); s.noise(0.7, { from: 300, to: 3000, gain: 0.5, attack: 0.4 }); },
    doom: (s) => { quake(s, 26); s.growl(86, 1.4, { to: 46, gain: 0.7, rough: 20, cut: 1500 }); s.fire(1.6, 1); s.slice(0.25, 0.9); },
  },
  huyetluyen: {
    build: (s) => { for (let i = 0; i < 22; i++) s.steel(near(520, 0.3), 0.5, 0.06, i * 0.05); s.wet(1, 0.4); s.growl(44, 1.5, { gain: 0.4, rough: 20, cut: 600 }); },
    beat: (s) => { s.noise(1.2, { type: 'bandpass', from: 500, to: 2200, q: 0.9, gain: 0.8, attack: 0.5 }); s.growl(58, 1.2, { to: 92, gain: 0.5, rough: 24, cut: 900 }); },
    doom: (s) => { quake(s, 27); for (let i = 0; i < 7; i++) s.slice(near(0.25, 0.3), 0.8, i * 0.035); s.wet(0.6, 0.8, 0.05); s.anvil(208, 0.7, 0.04); },
  },
};
export const FUSION_LEVEL = {
  'fusion.rise': 1.6, 'fusion.spin': 1.6, 'fusion.merge': 1.5, 'fusion.born': 0.8, 'songkiem.build': 1.4, 'songkiem.beat': 2, 'songkiem.doom': 0.8, 'chungco.beat': 0.8, 'chungco.doom': 0.58, 'phuongma.beat': 0.8, 'phuongma.doom': 0.8, 'vanco.build': 2, 'vanco.doom': 0.8,
  'langnguyet.doom': 0.8, 'banghai.doom': 0.82, 'songlien.beat': 1.2, 'songlien.doom': 0.8, 'luongnghi.cut': 1.8, 'luongnghi.doom': 0.78, 'machoa.build': 1.4, 'machoa.burn': 2.4, 'machoa.doom': 0.82, 'huyetluyen.build': 1.5, 'huyetluyen.beat': 1.3, 'huyetluyen.doom': 0.8,
};
