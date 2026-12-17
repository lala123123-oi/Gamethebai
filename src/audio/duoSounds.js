// Tiếng của chiêu hợp kích: mỗi cặp trộn chất liệu của cả hai người. god: dựng cảnh; godhit: đòn kết; còn lại là tiếng dọc đường.
import { near } from './heroSounds.js';

const boom = (s, low = 32) => { s.drum(low, 1.2); s.noise(1, { from: 2200, to: 60, gain: 0.7, attack: 0.004 }); };

export const DUO_SOUNDS = {
  // Hai nửa tranh ập vào nhau
  duo: { open: (s) => { s.swish(0.2, { low: 500, high: 8000, gain: 0.6, q: 2 }); s.swish(0.2, { low: 700, high: 10000, gain: 0.6, q: 2, at: 0.16 }); s.drum(44, 1, 0.36); s.steel(880, 1.4, 0.1, 0.37); } },
  songkiem: {
    god: (s) => { for (let i = 0; i < 20; i++) s.swish(0.1, { low: near(i % 2 ? 1600 : 2600, 0.1), high: near(i % 2 ? 8000 : 13000, 0.1), gain: 0.22, q: 3, at: i * 0.065 }); s.howl(380, 1.4, { to: 760, gain: 0.15 }); },
    cut: (s) => { s.slice(0.4, 0.7); s.slice(0.9, 0.7, 0.07); s.steel(1568, 1.2, 0.08, 0.05); },
    godhit: (s) => { s.slice(0.5, 0.9); s.slice(0.95, 0.9, 0.05); s.steel(1319, 2.4, 0.12, 0.06); s.steel(1976, 2.2, 0.1, 0.1); boom(s, 36); },
  },
  chungco: {
    god: (s) => s.growl(38, 0.6, { gain: 0.3, rough: 8, cut: 300 }),
    drop: (s) => { boom(s, 30); s.bell(82, 2, 0.4, 0.02); },
    strike: (s) => { s.bell(near(110, 0.05), 1.3, 0.4); s.drum(58, 0.9); s.wood(near(300, 0.1), 0.4); },
    godhit: (s) => { s.bell(55, 3, 0.5); s.bell(139, 2, 0.35, 0.02); s.crackle(26, 0.7, { from: 800, q: 1.3, gain: 0.8 }); boom(s, 27); for (let i = 0; i < 9; i++) s.bell(near(700, 0.4), 0.5, 0.05, 0.1 + i * 0.06); },
  },
  phuongma: {
    god: (s) => { s.growl(46, 1.8, { to: 70, gain: 0.5, rough: 14, cut: 700 }); s.fire(1.8, 0.6); },
    cry: (s) => { s.howl(900, 0.9, { to: 1700, gain: 0.4 }); s.tone(740, 0.8, { to: 1480, gain: 0.12, attack: 0.1 }); s.growl(60, 0.8, { gain: 0.4, rough: 20, cut: 900 }); s.fire(0.8, 0.5); },
    pillar: (s) => { s.noise(0.45, { from: 300, to: 3000, gain: 0.6, attack: 0.02 }); s.drum(48, 0.9); s.crackle(8, 0.3, { from: 3600, q: 1, gain: 0.5 }); },
    godhit: (s) => { boom(s, 28); s.fire(1.3, 0.9); s.howl(1300, 0.8, { to: 500, gain: 0.25 }); s.growl(50, 1.1, { to: 34, gain: 0.5, rough: 18, cut: 800 }); },
  },
  vanco: {
    god: (s) => { s.gears(22, 0.8, 0.35); s.flutter(0.8, 20, { from: 2600, gain: 0.35 }); },
    click: (s) => { s.gears(4, 0.14, 0.6); s.anvil(near(260, 0.05), 0.4, 0.14); s.drum(70, 0.6, 0.14); },
    hit: (s) => { for (let i = 0; i < 16; i++) s.swish(0.06, { low: 4000, high: near(12500, 0.12), gain: 0.25, q: 4, at: i * 0.014 }); },
    godhit: (s) => { s.crackle(30, 0.3, { from: 5200, q: 2.5, gain: 0.8 }); s.drum(38, 1.1); s.noise(1.1, { type: 'bandpass', from: 4200, to: 900, q: 2, gain: 0.5, at: 0.08 }); s.creak(70, 0.6, 0.35, 0.1); },
  },
  langnguyet: {
    god: (s) => { s.whale(247, 1.3, 0.3); s.whale(330, 1.1, 0.2, 0.18); s.glass(8, 0.9, { gain: 0.03 }); },
    run: (s) => { for (let i = 0; i < 30; i++) s.drum(near(80, 0.2), 0.12 + i * 0.008, i * 0.055); s.growl(60, 1.6, { to: 96, gain: 0.3, rough: 26, cut: 700 }); },
    bite: (s) => { s.slice(0.6, 0.5); s.growl(70, 0.16, { gain: 0.4, rough: 30, cut: 1000 }); },
    godhit: (s) => { for (let i = 0; i < 5; i++) s.slice(0.8, 0.5, i * 0.035); s.steel(1480, 2, 0.1, 0.05); s.glass(26, 0.5, { gain: 0.05 }); boom(s, 34); },
  },
  banghai: {
    god: (s) => { s.whale(82, 1.6, 0.45); s.splash(1.2, 0.4); },
    wave: (s) => { s.noise(1, { from: 140, to: 1600, gain: 0.8, attack: 0.7 }); s.splash(0.9, 0.6, 0.15); },
    freeze: (s) => { s.crackle(34, 0.45, { from: 3000, q: 3, gain: 0.7 }); s.glass(26, 0.5, { gain: 0.06 }); s.noise(0.5, { type: 'highpass', from: 5000, gain: 0.3 }); },
    crack: (s) => { s.crackle(18, 0.3, { from: 900, q: 1.4, gain: 1 }); s.creak(120, 0.3, 0.5); s.drum(60, 0.8); },
    godhit: (s) => { boom(s, 30); s.glass(60, 0.8, { gain: 0.07 }); s.crackle(24, 0.6, { from: 2400, q: 2, gain: 0.8 }); s.splash(0.9, 0.5, 0.15); },
  },
  songlien: {
    god: (s) => { s.bowl(262, 1.8, 0.18); s.bowl(392, 1.6, 0.12, 0.12); s.splash(0.8, 0.15); },
    bud: (s) => { s.droplet(near(680, 0.2), 0.3); s.bowl(near(784, 0.12), 0.5, 0.06); },
    flow: (s) => { s.flutter(1.6, 11, { from: 2400, gain: 0.3 }); s.howl(500, 1.6, { to: 900, gain: 0.12 }); },
    godhit: (s) => { [262, 330, 392, 523, 659].forEach((f, i) => s.bowl(f, 2, 0.12, i * 0.06)); s.noise(0.9, { type: 'bandpass', from: 600, to: 4200, q: 0.9, gain: 0.35, attack: 0.2 }); },
  },
  luongnghi: {
    god: (s) => { s.bowl(98, 1.9, 0.3); for (let i = 0; i < 24; i++) s.steel(near(1800, 0.35), 0.25, 0.03, i * 0.038); },
    turn: (s) => { for (let i = 0; i < 14; i++) s.swish(0.14, { low: 500 + i * 60, high: 2600 + i * 520, gain: 0.3 + i * 0.02, q: 2, at: 1.05 * (1 - (1 - i / 14) ** 2) * 0.95 }); s.tone(60, 1, { to: 160, gain: 0.3, attack: 0.6 }); },
    rain: (s) => { for (let i = 0; i < 26; i++) s.swish(0.09, { low: 2400, high: near(11000, 0.2), gain: 0.24, q: 3, at: i * 0.032 }); },
    hit: (s) => { s.slice(0.8, 0.5); s.steel(near(1900, 0.15), 0.3, 0.05, 0.02); },
    godhit: (s) => { boom(s, 29); s.bowl(73, 2.6, 0.4); s.steel(1174, 2.4, 0.12, 0.04); s.slice(0.7, 0.8); },
  },
  machoa: {
    god: (s) => { s.wet(0.6, 0.5); s.growl(58, 1.8, { to: 84, gain: 0.4, rough: 16, cut: 800 }); s.fire(1.8, 0.5); s.noise(0.5, { type: 'bandpass', from: 900, to: 3000, q: 0.9, gain: 0.35, attack: 0.2 }); },
    roar: (s) => { s.growl(90, 0.6, { to: 140, gain: 0.6, rough: 22, cut: 1600 }); s.growl(62, 0.6, { to: 100, gain: 0.6, rough: 15, cut: 1000 }); },
    godhit: (s) => { boom(s, 31); s.wet(0.5, 0.7, 0.04); s.fire(1, 0.8, 0.05); s.growl(54, 0.9, { to: 36, gain: 0.5, rough: 16, cut: 900 }); },
  },
  huyetluyen: {
    god: (s) => { s.fire(1.2, 0.6); s.wet(0.8, 0.3, 0.3); },
    strike: (s) => { s.anvil(near(415, 0.06), 0.6); s.anvil(622, 0.3, 0.01); s.drum(56, 0.9); s.crackle(9, 0.25, { from: 3800, q: 1.4, gain: 0.5 }); },
    lift: (s) => { s.shout(92, 0.5, 0.4); s.steel(330, 1.2, 0.14); s.growl(44, 0.6, { to: 70, gain: 0.4, rough: 20, cut: 700 }); },
    cut: (s) => { s.swish(0.42, { low: 200, high: 5200, gain: 1, q: 1.3 }); s.fire(0.5, 0.5); },
    godhit: (s) => { s.slice(0.2, 0.9); s.wet(0.3, 0.5, 0.05); s.steel(440, 1.6, 0.12, 0.03); boom(s, 32); },
  },
};

export const DUO_LEVEL = {
  'songkiem.god': 7, 'chungco.drop': 0.8, 'chungco.strike': 0.8, 'chungco.godhit': 0.62, 'phuongma.cry': 1.4, 'vanco.god': 4, 'vanco.hit': 7, 'vanco.godhit': 1.1, 'langnguyet.run': 1.2, 'langnguyet.bite': 1.4,
  'banghai.wave': 2.4, 'banghai.freeze': 2.4, 'songlien.bud': 1.6, 'songlien.flow': 4.5, 'songlien.godhit': 2, 'luongnghi.god': 0.7, 'luongnghi.turn': 1.5, 'luongnghi.rain': 7, 'luongnghi.hit': 2, 'luongnghi.godhit': 0.85,
  'huyetluyen.god': 2.5, 'huyetluyen.lift': 1.4, 'huyetluyen.cut': 1.8, 'huyetluyen.godhit': 0.9,
};
