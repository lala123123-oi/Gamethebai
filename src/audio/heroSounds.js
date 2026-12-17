// Tiếng riêng của từng tướng trong trận. Mỗi tướng một chất liệu, không dùng đàn và không dùng chung tiếng.
//   call: lúc hô tuyệt kỹ; basic: đòn thường; active: chiêu chủ động; ult: lúc tuyệt kỹ nổ ra; hit: lúc đòn chạm địch
// s là bộ tạo tiếng (Synth trong sound.js). Gọi bằng play('thienco.basic').
export const near = (f, k = 0.08) => f * (1 + (Math.random() * 2 - 1) * k); // lệch cao độ một chút để các lần không giống hệt nhau

// Hơi sáo trúc: một âm thanh có hơi thở và rung nhẹ
const flute = (s, f, dur, at = 0, gain = 0.2) => { s.tone(f * 0.97, dur, { to: f, gain, at, attack: 0.07 }); s.tone(f * 2.005, dur * 0.8, { gain: gain * 0.22, at, attack: 0.09 }); s.noise(dur * 0.7, { type: 'bandpass', from: f * 2.2, to: f * 2, q: 5, gain: gain * 0.5, at, attack: 0.04 }); };

export const HERO_SOUNDS = {
  // Sói tru trong đêm, cánh cung kẽo kẹt, dây bật rồi tên xé gió
  thienlang: {
    call: (s) => { s.whale(near(300, 0.03), 1.5, 0.34); s.whale(near(392, 0.03), 1.2, 0.2, 0.25); s.noise(1.1, { type: 'bandpass', from: 500, to: 900, q: 2, gain: 0.12, attack: 0.5 }); },
    howl: (s) => { s.whale(near(270, 0.1), 1.1, 0.26); s.whale(near(360, 0.08), 0.9, 0.16, 0.18); },
    star: (s) => { s.tone(near(1180, 0.14), 0.4, { gain: 0.1, attack: 0.004 }); s.tone(near(2360, 0.14), 0.25, { gain: 0.04, attack: 0.004 }); },
    draw: (s) => { s.creak(120, 0.42, 0.4); s.noise(0.42, { type: 'bandpass', from: 320, to: 980, q: 5, gain: 0.2, attack: 0.36 }); },
    shot: (s) => { s.twang(96, 0.5); s.swish(0.22, { low: 900, high: 9800, gain: 0.7, q: 4, at: 0.01 }); s.drum(62, 0.5); },
    basic: (s) => { s.twang(near(128), 0.42); s.swish(0.15, { low: 1500, high: near(10500, 0.1), gain: 0.5, q: 5, at: 0.02 }); s.noise(0.05, { type: 'bandpass', from: 1500, to: 400, q: 1, gain: 0.5, at: 0.16, attack: 0.002 }); s.wood(near(230), 0.3, 0.16); },
    active: (s) => { s.growl(70, 0.8, { to: 96, gain: 0.35, rough: 26, cut: 700 }); s.whale(330, 0.9, 0.18, 0.1); [0.1, 0.22, 0.34, 0.46].forEach((at, i) => s.tone(880 * 1.189 ** i, 0.4, { gain: 0.06, at, attack: 0.01 })); },
    eyes: (s) => { s.growl(58, 0.45, { to: 88, gain: 0.45, rough: 30, cut: 900 }); s.noise(0.25, { type: 'bandpass', from: 2600, to: 7200, q: 3, gain: 0.25, attack: 0.12 }); },
    hit: (s) => { s.noise(0.04, { type: 'bandpass', from: 6200, to: 1400, q: 1.4, gain: 0.5, attack: 0.001 }); s.wood(near(210, 0.15), 0.35, 0.02); s.drum(near(88), 0.3, 0.02); },
    ult: (s) => { s.drum(44, 1); for (let i = 0; i < 18; i++) s.swish(0.12, { low: 1900, high: near(9800, 0.2), gain: 0.32, q: 5, at: i * 0.045 }); s.whale(240, 1.3, 0.2); s.noise(0.9, { from: 2400, to: 140, gain: 0.45, attack: 0.02 }); },
  },

  // Gió tuyết hú qua khe núi, kiếm rút chậm khỏi vỏ, tuyết lạo xạo
  diettuyet: {
    call: (s) => { s.howl(420, 1.3, { to: 760, gain: 0.3 }); s.howl(640, 1.1, { to: 380, gain: 0.18 }); s.noise(0.5, { type: 'bandpass', from: 1800, to: 5200, q: 9, gain: 0.35, attack: 0.4, at: 0.35 }); s.steel(2217, 1.2, 0.07, 0.84); },
    basic: (s) => { s.noise(0.12, { type: 'bandpass', from: 900, to: 4200, q: 2.4, gain: 0.4, attack: 0.1 }); s.swish(0.17, { low: 900, high: near(6400), gain: 0.6, q: 3, at: 0.09 }); s.howl(near(820), 0.3, { to: 520, gain: 0.12 }); },
    active: (s) => { s.howl(360, 0.7, { to: 900, gain: 0.3 }); s.noise(0.6, { type: 'bandpass', from: 700, to: 2600, q: 1.4, gain: 0.35, attack: 0.45 }); s.swish(0.34, { low: 500, high: 7200, gain: 0.7, q: 2, at: 0.6 }); },
    hit: (s) => { s.slice(near(0.8, 0.1), 0.5); s.crackle(5, 0.12, { from: 1900, q: 2.6, gain: 0.5, at: 0.04 }); },
    lotus: (s) => { [0, 0.05, 0.1, 0.15, 0.2].forEach((at, i) => s.tone(830 * 1.19 ** i, 0.5, { gain: 0.07, at, attack: 0.01 })); s.crackle(10, 0.3, { from: 1500, q: 2, gain: 0.6 }); s.drum(78, 0.4, 0.04); },
    ult: (s) => { s.drum(40, 1); s.swish(0.22, { low: 900, high: 9200, gain: 0.8, q: 2 }); s.howl(980, 1.5, { to: 260, gain: 0.35 }); s.noise(1.2, { from: 3600, to: 140, gain: 0.6, attack: 0.01 }); s.steel(1661, 1.8, 0.09, 0.05); },
  },

  // Quỷ gầm nhiều tầng giọng, oan hồn rên dưới vực, ma hỏa bùng lên
  phanthien: {
    call: (s) => { s.growl(48, 1.3, { to: 36, gain: 0.5, rough: 23, cut: 700 }); s.growl(72, 1.1, { to: 54, gain: 0.3, rough: 31, cut: 1200, at: 0.1 }); s.howl(190, 1.2, { to: 130, gain: 0.3 }); s.fire(0.8, 0.35, 0.2); },
    basic: (s) => { for (let i = 0; i < 4; i++) s.swish(0.13, { low: 260, high: near(2100, 0.15), gain: 0.45, q: 2, at: i * 0.028 }); s.growl(near(92), 0.22, { to: 60, gain: 0.35, rough: 27, cut: 900 }); s.fire(0.28, 0.5, 0.1); },
    active: (s) => { s.howl(120, 0.9, { to: 310, gain: 0.35 }); s.fire(0.9, 0.7, 0.15); s.swish(0.5, { low: 160, high: 1700, gain: 0.8, q: 0.9, at: 0.45 }); s.drum(46, 0.8, 0.5); },
    hit: (s) => { s.fire(0.2, 0.55); s.growl(near(110), 0.16, { to: 62, gain: 0.35, rough: 37, cut: 800 }); s.drum(near(64), 0.5); },
    roar: (s) => { [44, 59, 88].forEach((f, i) => s.growl(f, 1.2 - i * 0.15, { to: f * 0.7, gain: 0.6 - i * 0.13, rough: 19 + i * 8, cut: 800 + i * 500 })); s.shout(74, 1, 0.5); s.drum(36, 1); },
    ult: (s) => { s.fire(1.4, 0.9); s.noise(1.2, { type: 'bandpass', from: 220, to: 900, q: 0.7, gain: 0.8, attack: 0.15 }); s.howl(150, 1.3, { to: 420, gain: 0.3 }); s.growl(52, 1.3, { to: 70, gain: 0.5, rough: 21, cut: 900 }); },
    boom: (s) => { s.drum(30, 1.2); s.tone(56, 1.4, { to: 24, gain: 0.8 }); s.fire(1.3, 0.9); s.noise(1.1, { from: 1500, to: 70, gain: 0.7, attack: 0.005 }); },
  },

  // Chuông đồng và đá núi
  thietson: {
    call: (s) => { s.bell(82, 1.4, 0.4); s.growl(38, 0.9, { gain: 0.35, rough: 11, cut: 200 }); s.crackle(7, 0.7, { from: 500, q: 2, gain: 0.5, at: 0.1 }); },
    basic: (s) => { s.bell(near(147, 0.03), 0.9, 0.35); s.drum(48, 0.6); s.crackle(4, 0.15, { from: 700, q: 2, gain: 0.5 }); },
    active: (s) => { s.bell(110, 1.8, 0.4); s.bell(111.5, 1.8, 0.25); s.noise(0.7, { from: 500, to: 70, gain: 0.5, at: 0.05 }); },
    hit: (s) => { s.drum(near(52), 0.6); s.crackle(5, 0.14, { from: 620, q: 1.5, gain: 0.7 }); },
    ult: (s) => { s.bell(73, 3, 0.55); s.bell(98, 2.6, 0.3); s.drum(36, 1); s.noise(1.2, { from: 800, to: 50, gain: 0.6 }); s.crackle(14, 1, { from: 450, q: 2, gain: 0.6, at: 0.1 }); },
  },

  // Bánh răng lách cách, lò xo bật, kim bay vun vút
  thienco: {
    call: (s) => { s.gears(9, 0.6, 0.35); s.twang(180, 0.3, 0.62); s.swish(0.3, { low: 500, high: 2600, gain: 0.35, q: 1, at: 0.62 }); },
    basic: (s) => { s.gears(2, 0.06, 0.3); s.twang(near(240), 0.3, 0.05); for (let i = 0; i < 4; i++) s.swish(0.07, { low: 5200, high: near(12000, 0.1), gain: 0.35, q: 8, at: 0.14 + i * 0.03 }); },
    active: (s) => { s.twang(150, 0.35); s.flutter(0.5, 21, { from: 2400, gain: 0.5, at: 0.03 }); s.gears(6, 0.4, 0.18, 0.05); },
    hit: (s) => { s.tone(near(3400, 0.12), 0.05, { to: 2100, gain: 0.2, attack: 0.001 }); s.noise(0.035, { type: 'bandpass', from: 5200, to: 2600, q: 3, gain: 0.5, attack: 0.001 }); },
    ult: (s) => { s.gears(5, 0.16, 0.4); s.twang(95, 0.5, 0.16); for (let i = 0; i < 22; i++) s.swish(0.09, { low: 4200, high: near(11500, 0.2), gain: 0.4, q: 7, at: 0.2 + i * 0.034 }); s.flutter(1, 23, { from: 1800, gain: 0.5, at: 0.15 }); },
  },

  // Kiếm thép trong vắt: xoẹt rồi ngân
  vanhac: {
    call: (s) => { s.noise(0.42, { type: 'bandpass', from: 2400, to: 7800, q: 6, gain: 0.5, attack: 0.25 }); s.swish(0.2, { low: 1600, high: 9000, gain: 0.5, at: 0.34 }); s.steel(1975, 1.4, 0.16, 0.42); },
    basic: (s) => { s.swish(near(0.18, 0.2), { low: near(1400, 0.2), high: near(7600, 0.15), gain: 0.6 }); s.steel(near(2637, 0.06), 0.6, 0.05, 0.05); },
    active: (s) => { [0, 0.1, 0.18, 0.25, 0.31].forEach((at, i) => s.swish(0.15, { low: 800 + i * 200, high: 4200 + i * 1100, gain: 0.3 + i * 0.08, at })); s.steel(1760, 0.9, 0.06, 0.34); },
    hit: (s) => { s.slice(near(0.75, 0.15), 0.55); s.steel(near(3136, 0.08), 0.4, 0.06, 0.03); },
    ult: (s) => { [1319, 1568, 1760, 1975, 2349, 2637].forEach((f, i) => s.steel(f, 1.6 - i * 0.1, 0.07, i * 0.07)); s.swish(0.45, { low: 700, high: 8500, gain: 0.6, at: 0.5 }); },
  },

  // Hai luồng khí trầm đuổi nhau, phất trần quét gió, mõ đạo quán
  thanhhuyen: {
    call: (s) => { s.tone(110, 1.2, { gain: 0.3, attack: 0.5 }); s.tone(113, 1.2, { gain: 0.3, attack: 0.5 }); s.tone(165, 1.1, { to: 110, gain: 0.12, attack: 0.4 }); s.wood(520, 0.35); s.wood(520, 0.25, 0.28); },
    basic: (s) => { s.noise(0.34, { type: 'bandpass', from: 420, to: 1500, q: 0.6, gain: 0.5, attack: 0.16 }); s.tone(near(130), 0.34, { to: 82, gain: 0.3, attack: 0.03, at: 0.16 }); },
    active: (s) => { s.noise(0.5, { type: 'bandpass', from: 300, to: 1900, q: 0.6, gain: 0.5, attack: 0.24 }); for (let i = 0; i < 3; i++) s.tone(220 + i * 55, 0.4, { to: 440 + i * 110, gain: 0.1, at: 0.3 + i * 0.07, attack: 0.15 }); },
    hit: (s) => { s.tone(near(98), 0.24, { to: 49, gain: 0.6, attack: 0.004 }); s.noise(0.16, { type: 'bandpass', from: 900, to: 300, q: 0.7, gain: 0.4 }); },
    ult: (s) => { [[82, 41], [84.5, 42], [164, 55], [247, 62]].forEach(([f, to], i) => s.tone(f, 1.5, { to, gain: 0.35 / (1 + i * 0.5), attack: 0.6 })); s.noise(0.75, { type: 'bandpass', from: 200, to: 2600, q: 0.7, gain: 0.6, attack: 0.66 }); s.tone(55, 0.9, { to: 34, gain: 0.8, at: 0.64 }); s.wood(390, 0.5, 0.64); },
  },

  // Kiếm minh: tiếng ngân thủy tinh rung nhẹ, hàng nghìn thanh cùng hòa giọng
  tuhu: {
    call: (s) => { [147, 148.4, 220, 294.6].forEach((f) => s.tone(f, 1.3, { gain: 0.16, attack: 0.5 })); s.howl(700, 1.1, { to: 1400, gain: 0.12 }); s.steel(2960, 1.1, 0.05, 0.5); },
    basic: (s) => { s.swish(0.16, { low: 2400, high: near(11000), gain: 0.5, q: 3 }); s.howl(near(520), 0.4, { to: 980, gain: 0.16, at: 0.04 }); s.steel(near(2500, 0.1), 0.5, 0.05, 0.1); },
    active: (s) => { s.tone(6200, 0.3, { gain: 0.04, attack: 0.02 }); s.tone(6230, 0.3, { gain: 0.04, attack: 0.02 }); [0.4, 0.44, 0.5].forEach((at, i) => { s.swish(0.14, { low: 2200, high: 12500, gain: 0.6, q: 6, at }); s.steel(1480 + i * 370, 0.7, 0.06, at + 0.03); }); s.tone(98, 0.4, { to: 49, gain: 0.4, at: 0.42 }); },
    hit: (s) => { s.slice(near(0.6, 0.12), 0.5); s.howl(near(760), 0.28, { to: 420, gain: 0.16, at: 0.05 }); },
    rise: (s) => { s.howl(300, 1.3, { to: 1600, gain: 0.25 }); s.tone(73, 1.4, { to: 147, gain: 0.4, attack: 0.9 }); for (let i = 0; i < 22; i++) s.steel(near(2600, 0.45), 0.5, 0.025, i * 0.055); },
    rain: (s) => { for (let i = 0; i < 26; i++) s.swish(0.09, { low: 2600, high: near(10500, 0.25), gain: 0.35, q: 6, at: i * 0.018 }); s.drum(62, 0.5, 0.28); },
    dragon: (s) => { s.swish(0.75, { low: 420, high: 6200, gain: 0.7, q: 1.4 }); s.flutter(0.7, 34, { from: 3600, gain: 0.6 }); s.tone(196, 0.7, { to: 392, gain: 0.2, attack: 0.25 }); s.tone(197.5, 0.7, { to: 395, gain: 0.2, attack: 0.25 }); },
    earth: (s) => { s.drum(44, 0.9); s.crackle(10, 0.25, { from: 1100, q: 2, gain: 0.6 }); for (let i = 0; i < 6; i++) s.swish(0.12, { low: 900, high: near(8200, 0.2), gain: 0.4, q: 4, at: i * 0.022 }); },
    fuse: (s) => { s.noise(0.55, { type: 'bandpass', from: 700, to: 6500, q: 2, gain: 0.5, attack: 0.5 }); [294, 440, 588].forEach((f) => s.tone(f, 0.6, { to: f * 2, gain: 0.12, attack: 0.5 })); },
    ult: (s) => { s.drum(31, 1.1); s.tone(58, 1.6, { to: 27, gain: 0.7 }); s.noise(1.1, { from: 6000, to: 80, gain: 0.7, attack: 0.004 }); [587, 590, 880, 1174].forEach((f, i) => s.steel(f, 2.8 - i * 0.3, 0.1, 0.02)); s.glass(20, 0.9, { gain: 0.05 }); },
  },

  // Gần như im lặng: hơi thở lạnh, kiếm bạc rít một đường rồi ngân rất cao
  langtieu: {
    call: (s) => { s.noise(0.9, { type: 'bandpass', from: 900, to: 3600, q: 7, gain: 0.35, attack: 0.5 }); s.steel(3520, 1.6, 0.06, 0.45); },
    basic: (s) => { s.noise(0.06, { type: 'bandpass', from: 1500, to: 8000, q: 2, gain: 0.3, attack: 0.05 }); s.swish(0.13, { low: 3200, high: near(13000, 0.06), gain: 0.6, q: 7, at: 0.05 }); s.steel(near(4186, 0.03), 0.7, 0.04, 0.1); },
    active: (s) => { s.noise(0.5, { type: 'bandpass', from: 2600, to: 700, q: 6, gain: 0.35, attack: 0.1 }); s.tone(1760, 0.6, { to: 880, gain: 0.05, attack: 0.1 }); },
    hit: (s) => { s.slice(near(0.95, 0.06), 0.5); s.steel(near(4400, 0.06), 0.3, 0.045, 0.03); },
    ult: (s) => { s.swish(0.3, { low: 1200, high: 14000, gain: 0.9, q: 4 }); s.steel(2093, 2.4, 0.12, 0.1); s.steel(4186, 2, 0.06, 0.1); s.tone(52, 0.6, { to: 32, gain: 0.6, at: 0.1 }); },
  },

  // Mực: nhịp tim, hơi hút ngược, nhát cắt gần như không tiếng
  macanh: {
    call: (s) => { [0, 0.16, 0.5, 0.66].forEach((at, i) => s.tone(58, 0.14, { to: 38, gain: i % 2 ? 0.5 : 0.75, at })); s.noise(0.7, { type: 'bandpass', from: 250, to: 1400, q: 1, gain: 0.25, attack: 0.62 }); },
    basic: (s) => { s.noise(0.1, { type: 'bandpass', from: 600, to: 5000, q: 1.5, gain: 0.35, attack: 0.09 }); s.swish(0.08, { low: 4200, high: near(12500, 0.08), gain: 0.6, q: 5, at: 0.08 }); s.wet(0.14, 0.3, 0.13); },
    active: (s) => { s.noise(0.2, { type: 'bandpass', from: 300, to: 3000, q: 1.2, gain: 0.4, attack: 0.18 }); [0.18, 0.26].forEach((at) => s.swish(0.08, { low: 4000, high: near(12000), gain: 0.5, q: 5, at })); s.wet(0.25, 0.4, 0.28); },
    hit: (s) => { s.slice(near(0.85, 0.1), 0.45); s.wet(0.13, 0.4, 0.05); },
    ult: (s) => { s.swish(0.12, { low: 3500, high: 13000, gain: 0.7, q: 4 }); s.tone(70, 0.9, { to: 30, gain: 0.6, at: 0.07 }); s.wet(0.6, 0.6, 0.1); },
  },

  // Rắn khè, đuôi chuông rung, độc sôi lục bục
  voanh: {
    call: (s) => { s.noise(1, { type: 'bandpass', from: 5200, to: 7800, q: 1.4, gain: 0.3, attack: 0.3 }); s.flutter(0.8, 34, { from: 5600, gain: 0.4, at: 0.1 }); s.growl(74, 1, { to: 44, gain: 0.4, rough: 17, cut: 500 }); },
    basic: (s) => { s.noise(0.16, { type: 'bandpass', from: 4200, to: 8200, q: 1.6, gain: 0.35, attack: 0.1 }); s.swish(0.06, { low: 6200, high: near(13000), gain: 0.5, q: 7, at: 0.14 }); s.tone(near(2900), 0.05, { to: 1500, gain: 0.16, at: 0.19, attack: 0.001 }); },
    active: (s) => { s.flutter(0.5, 38, { from: 5000, gain: 0.5 }); for (let i = 0; i < 5; i++) s.tone(2100 + i * 260, 0.09, { gain: 0.12, at: 0.08 + i * 0.05, attack: 0.001 }); s.howl(240, 0.6, { to: 420, gain: 0.25 }); },
    hit: (s) => { s.tone(near(3100, 0.1), 0.04, { to: 1400, gain: 0.2, attack: 0.001 }); s.wet(0.12, 0.35); s.noise(0.16, { type: 'bandpass', from: 7000, to: 4200, q: 1.6, gain: 0.25 }); },
    boil: (s) => { for (let i = 0; i < 16; i++) s.droplet(near(230, 0.4), 0.3, i * 0.06 + Math.random() * 0.04); s.noise(1, { from: 260, to: 700, gain: 0.35, attack: 0.5 }); },
    ult: (s) => { s.drum(38, 1); s.growl(58, 1.4, { to: 36, gain: 0.7, rough: 13, cut: 800 }); s.noise(1.3, { type: 'bandpass', from: 8200, to: 3400, q: 1.1, gain: 0.4, attack: 0.08 }); s.wet(0.5, 0.5, 0.05); },
  },

  // Giọt nước, tay áo lụa, chuông xoay
  honglien: {
    call: (s) => { s.bowl(294, 1.5, 0.22); [0.05, 0.3, 0.48].forEach((at, i) => s.droplet(700 + i * 180, 0.3, at)); },
    basic: (s) => { s.swish(0.28, { low: 500, high: near(2400), gain: 0.5, q: 0.9 }); s.droplet(near(950, 0.2), 0.25, 0.14); },
    active: (s) => { s.bowl(392, 1.2, 0.18); [0, 0.08, 0.17, 0.25, 0.36].forEach((at) => s.droplet(near(1000, 0.35), 0.25, at)); },
    hit: (s) => { s.droplet(near(620, 0.2), 0.5); s.swish(0.12, { low: 700, high: 2600, gain: 0.35, q: 1 }); },
    ult: (s) => { s.bowl(196, 2.2, 0.3); s.bowl(294, 2, 0.2, 0.15); for (let i = 0; i < 12; i++) s.droplet(near(1000, 0.45), 0.22, i * 0.07); s.swish(0.7, { low: 300, high: 1800, gain: 0.4, q: 0.8, at: 0.1 }); },
  },

  // Sóng vỗ, dây thừng, tiếng cá voi
  kinhngu: {
    call: (s) => { s.whale(210, 1.1, 0.4); s.noise(1, { type: 'bandpass', from: 250, to: 700, q: 0.8, gain: 0.3, attack: 0.5 }); },
    basic: (s) => { s.swish(0.16, { low: 600, high: 2600, gain: 0.5, q: 1.4 }); s.creak(near(230), 0.12, 0.2, 0.05); s.splash(0.3, 0.4, 0.14); },
    active: (s) => { s.splash(0.6, 0.5, 0.1); s.whale(300, 0.6, 0.2); s.drum(58, 0.6, 0.15); },
    hit: (s) => { s.splash(0.28, 0.6); s.drum(near(74), 0.4); },
    ult: (s) => { s.whale(170, 1.5, 0.45); s.splash(1.1, 0.7, 0.12); s.splash(0.8, 0.5, 0.45); s.drum(44, 0.9, 0.15); },
  },

  // Trống trận, đồng hồ đồng và tiếng hô của võ tăng
  dongnhan: {
    call: (s) => { s.shout(150, 0.5, 0.6); s.shout(112, 0.5, 0.4, 0.02); s.drum(50, 0.9, 0.05); s.drum(50, 0.7, 0.4); },
    basic: (s) => { s.shout(near(170, 0.05), 0.16, 0.5); s.noise(0.14, { type: 'bandpass', from: 250, to: 900, q: 0.8, gain: 0.5 }); s.drum(56, 0.9, 0.08); },
    active: (s) => { s.drum(62, 1); s.drum(94, 0.4, 0.02); s.shout(near(140, 0.04), 0.14, 0.4, 0.01); },
    hit: (s) => { s.drum(near(60), 0.8); s.bell(near(392, 0.04), 0.3, 0.16); },
    ult: (s) => { s.shout(120, 0.7, 0.6); s.shout(90, 0.7, 0.5, 0.03); s.shout(182, 0.6, 0.35, 0.05); s.bell(69, 3, 0.5); s.bell(104, 2.4, 0.3); s.drum(44, 1); },
  },

  // Búa nện đe, lửa lò phì phì
  bachhoa: {
    call: (s) => { s.fire(0.8, 0.5); s.noise(0.5, { from: 200, to: 700, gain: 0.6, attack: 0.35 }); s.anvil(700, 0.35, 0.45); },
    basic: (s) => { s.anvil(near(780, 0.06), 0.45); s.drum(64, 0.6); },
    active: (s) => { s.anvil(720, 0.35); s.anvil(960, 0.3, 0.13); s.fire(0.5, 0.4, 0.05); },
    hit: (s) => { s.fire(0.22, 0.6); s.crackle(4, 0.15, { from: 4500, q: 1, gain: 0.6 }); s.drum(near(80), 0.4); },
    ult: (s) => { s.fire(1.2, 0.8); s.noise(1, { from: 120, to: 420, gain: 0.8, attack: 0.15 }); s.anvil(560, 0.35, 0.05); },
  },

  // Băng: rạn, vỡ, hai lưỡi kiếm lạnh chạm nhau
  nguyettam: {
    call: (s) => { s.noise(0.8, { type: 'bandpass', from: 5200, to: 1800, q: 5, gain: 0.3, attack: 0.3 }); s.glass(7, 0.6, { gain: 0.07 }); s.steel(2349, 1.2, 0.08, 0.35); s.steel(2489, 1.2, 0.05, 0.38); },
    basic: (s) => { s.swish(0.12, { low: 1800, high: near(10500), gain: 0.5, q: 4 }); s.crackle(4, 0.12, { from: 3800, q: 6, gain: 0.7, at: 0.05 }); s.steel(near(3322, 0.04), 0.35, 0.05, 0.04); },
    active: (s) => { s.flutter(0.42, 24, { from: 3200, gain: 0.35 }); s.swish(0.4, { low: 1200, high: 8200, gain: 0.45, q: 3 }); s.glass(5, 0.4, { gain: 0.05 }); },
    hit: (s) => { s.slice(near(0.9, 0.08), 0.45); s.crackle(6, 0.1, { from: 4200, q: 3, gain: 0.6, at: 0.04 }); s.glass(2, 0.06, { gain: 0.04, at: 0.05 }); },
    ice: (s) => { s.crackle(14, 0.35, { from: 2600, q: 7, gain: 0.8 }); s.tone(1480, 0.4, { to: 2960, gain: 0.06, attack: 0.2 }); s.drum(90, 0.35, 0.12); },
    ult: (s) => { s.glass(26, 0.7, { gain: 0.09 }); s.crackle(18, 0.5, { from: 3200, q: 4, gain: 0.8 }); s.noise(0.5, { type: 'highpass', from: 4200, gain: 0.4 }); s.drum(50, 0.9); s.steel(1975, 1.6, 0.07, 0.06); },
  },

  // Sáo trúc, cánh bướm, lá tre
  tinhtam: {
    call: (s) => { flute(s, 587, 0.35, 0); flute(s, 784, 0.3, 0.28); flute(s, 880, 0.75, 0.52, 0.24); },
    basic: (s) => { flute(s, near(988, 0.02), 0.16, 0, 0.22); flute(s, near(1318, 0.02), 0.2, 0.12, 0.2); s.flutter(0.25, 30, { from: 2400, gain: 0.3, at: 0.1 }); },
    active: (s) => { flute(s, 784, 0.22, 0); flute(s, 988, 0.2, 0.17); flute(s, 1175, 0.5, 0.33); s.flutter(0.6, 26, { from: 2600, gain: 0.25, at: 0.2 }); },
    hit: (s) => { flute(s, near(1568, 0.03), 0.16, 0, 0.14); s.droplet(near(1200, 0.2), 0.3, 0.04); s.noise(0.2, { type: 'bandpass', from: 3600, to: 5200, q: 1, gain: 0.25 }); },
    ult: (s) => { [[587, 0.34, 0], [659, 0.2, 0.3], [784, 0.36, 0.48], [988, 0.5, 0.8], [880, 0.26, 1.22], [1175, 0.9, 1.44]].forEach(([f, d, at]) => flute(s, f, d, at, 0.26)); s.noise(1.4, { type: 'bandpass', from: 900, to: 3600, q: 0.7, gain: 0.25, at: 0.6, attack: 0.5 }); s.flutter(1.2, 22, { from: 2400, gain: 0.25, at: 0.8 }); },
  },

  // Lửa ma ầm ì, bánh xe nặng nghiến, trống tế
  daminh: {
    call: (s) => { [0, 0.3, 0.52].forEach((at, i) => s.drum(44 + i * 4, 0.8, at)); s.growl(55, 1, { to: 41, gain: 0.4, rough: 9, cut: 500 }); s.fire(0.9, 0.4, 0.1); },
    basic: (s) => { s.swish(0.22, { low: 220, high: near(2600), gain: 0.6, q: 1.1 }); s.fire(0.32, 0.6, 0.08); s.drum(near(54), 0.6, 0.1); },
    active: (s) => { s.noise(0.7, { type: 'bandpass', from: 160, to: 480, q: 1.2, gain: 0.8, attack: 0.2 }); s.flutter(0.7, 12, { from: 500, gain: 0.5 }); s.fire(0.7, 0.5, 0.05); },
    dark: (s) => { s.tone(220, 0.75, { to: 34, gain: 0.45, attack: 0.1 }); s.noise(0.7, { type: 'bandpass', from: 3000, to: 160, q: 1, gain: 0.5, attack: 0.35 }); },
    hit: (s) => { s.drum(near(58), 0.6); s.fire(0.2, 0.6); },
    ult: (s) => { s.drum(34, 1.1); s.tone(62, 1.2, { to: 26, gain: 0.7 }); s.fire(1.6, 0.9); s.noise(1.3, { from: 900, to: 90, gain: 0.7, attack: 0.02 }); s.growl(46, 1.1, { to: 31, gain: 0.4, rough: 8, cut: 500 }); },
  },

  // Tiếng phượng hót cao vút, quạt phất phần phật
  hoalinh: {
    call: (s) => { s.tone(880, 0.5, { to: 1760, gain: 0.16, attack: 0.1 }); s.tone(1760, 0.5, { to: 1180, gain: 0.14, at: 0.42, attack: 0.04 }); s.tone(1775, 0.5, { to: 1190, gain: 0.08, at: 0.42, attack: 0.04 }); s.flutter(0.7, 14, { from: 1200, gain: 0.4, at: 0.1 }); },
    basic: (s) => { s.flutter(0.18, 16, { from: near(1500), gain: 0.6 }); s.swish(0.2, { low: 700, high: 3400, gain: 0.4, q: 1.2, at: 0.06 }); s.fire(0.2, 0.35, 0.14); },
    active: (s) => { s.swish(0.55, { low: 300, high: 2400, gain: 0.7, q: 0.8 }); s.flutter(0.6, 12, { from: 1000, gain: 0.5 }); s.fire(0.6, 0.45, 0.1); },
    cry: (s) => { s.tone(1320, 0.32, { to: 2640, gain: 0.2, attack: 0.05 }); s.tone(2640, 0.6, { to: 1480, gain: 0.2, at: 0.26, attack: 0.02 }); s.tone(2662, 0.6, { to: 1490, gain: 0.12, at: 0.26, attack: 0.02 }); },
    hit: (s) => { s.fire(0.22, 0.6); s.flutter(0.14, 24, { from: 1800, gain: 0.4 }); s.tone(near(150), 0.12, { to: 70, gain: 0.35 }); },
    revive: (s) => { s.fire(0.8, 0.5); [660, 880, 1320].forEach((f, i) => s.tone(f, 0.7, { to: f * 1.5, gain: 0.12, at: i * 0.12, attack: 0.15 })); s.flutter(0.7, 13, { from: 1200, gain: 0.5, at: 0.15 }); },
    ult: (s) => { s.drum(42, 1); s.fire(1.3, 0.9); s.noise(0.9, { from: 2600, to: 120, gain: 0.6, attack: 0.01 }); s.tone(1760, 0.9, { to: 590, gain: 0.14, attack: 0.02 }); s.flutter(0.9, 9, { from: 700, gain: 0.6 }); },
  },

  // Nhịp tim, thép nặng cào đá, tiếng gầm người
  xichhuyet: {
    call: (s) => { s.shout(96, 0.8, 0.6); s.growl(80, 0.9, { to: 58, gain: 0.5, rough: 29, cut: 1100 }); s.drum(52, 0.7, 0.05); },
    heart: (s) => { [0, 0.15, 0.48, 0.63].forEach((at, i) => s.drum(i % 2 ? 46 : 56, i % 2 ? 0.6 : 0.95, at)); },
    basic: (s) => { s.noise(0.16, { type: 'bandpass', from: 300, to: 2400, q: 1.6, gain: 0.7, attack: 0.1 }); s.steel(near(392, 0.06), 0.4, 0.12, 0.11); s.drum(near(66), 0.7, 0.12); s.crackle(5, 0.18, { from: 1400, q: 2, gain: 0.6, at: 0.12 }); },
    active: (s) => { s.drum(40, 1.1); s.steel(294, 0.9, 0.12); s.crackle(12, 0.5, { from: 900, q: 1.6, gain: 0.8 }); s.fire(0.6, 0.6); },
    hit: (s) => { s.slice(0.1, 0.7); s.wet(0.1, 0.3, 0.05); },
    ult: (s) => { s.shout(82, 1, 0.7); s.growl(62, 1.2, { to: 44, gain: 0.7, rough: 31, cut: 1500 }); s.shout(124, 0.9, 0.35, 0.04); s.drum(42, 1); },
  },
};

// Cân độ to cho từng tiếng (đo bằng máy, 1 là giữ nguyên)
export const HERO_LEVEL = {
  'diettuyet.call': 4.2, 'diettuyet.basic': 3.2, 'diettuyet.active': 2.2, 'diettuyet.hit': 2.6, 'diettuyet.lotus': 1.2, 'diettuyet.ult': 0.85,
  'phanthien.call': 0.9, 'phanthien.basic': 1.4, 'phanthien.active': 0.7, 'phanthien.hit': 1.1, 'phanthien.roar': 0.8, 'phanthien.ult': 1.3, 'phanthien.boom': 0.6,
  'thienlang.call': 1, 'thienlang.howl': 1, 'thienlang.star': 1.8, 'thienlang.draw': 1.6, 'thienlang.shot': 0.95, 'thienlang.basic': 1.6, 'thienlang.active': 1.4, 'thienlang.eyes': 1.1, 'thienlang.hit': 1.2, 'thienlang.ult': 0.75,
  'thietson.call': 1.4, 'thietson.basic': 1.1, 'thietson.active': 0.8, 'thietson.hit': 1.9, 'thietson.ult': 0.9,
  'thienco.call': 3, 'thienco.basic': 2.7, 'thienco.active': 2.4, 'thienco.hit': 2.5, 'thienco.ult': 1.8,
  'vanhac.call': 1.96, 'vanhac.basic': 2.7, 'vanhac.active': 2.1, 'vanhac.hit': 2.91, 'vanhac.ult': 2.8,
  'thanhhuyen.call': 1.7, 'thanhhuyen.basic': 1.5, 'thanhhuyen.active': 3, 'thanhhuyen.hit': 1.1, 'thanhhuyen.ult': 0.7,
  'tuhu.call': 1.17, 'tuhu.basic': 3.04, 'tuhu.active': 1.1, 'tuhu.hit': 2.2, 'tuhu.rise': 0.85, 'tuhu.rain': 1, 'tuhu.dragon': 1.4, 'tuhu.earth': 0.65, 'tuhu.fuse': 1.5, 'tuhu.ult': 0.7,
  'langtieu.call': 3, 'langtieu.basic': 3.5, 'langtieu.active': 5, 'langtieu.hit': 3.2, 'langtieu.ult': 0.9,
  'macanh.call': 1, 'macanh.basic': 2.5, 'macanh.active': 2.7, 'macanh.hit': 2.86, 'macanh.ult': 1.1,
  'voanh.call': 1.2, 'voanh.basic': 4.5, 'voanh.active': 3.5, 'voanh.hit': 2.6, 'voanh.boil': 2.2, 'voanh.ult': 0.9,
  'honglien.call': 1.5, 'honglien.basic': 2.2, 'honglien.active': 1.5, 'honglien.hit': 5.2, 'honglien.ult': 1.1,
  'kinhngu.call': 0.9, 'kinhngu.basic': 2.6, 'kinhngu.active': 0.7, 'kinhngu.hit': 2.4, 'kinhngu.ult': 0.8,
  'dongnhan.call': 0.8, 'dongnhan.basic': 0.5, 'dongnhan.active': 1.3, 'dongnhan.hit': 1.4, 'dongnhan.ult': 0.9,
  'bachhoa.call': 1.6, 'bachhoa.basic': 1.5, 'bachhoa.active': 1.7, 'bachhoa.hit': 2.4, 'bachhoa.ult': 2.9,
  'nguyettam.call': 2.5, 'nguyettam.basic': 3.3, 'nguyettam.active': 3.3, 'nguyettam.hit': 3, 'nguyettam.ice': 1.5, 'nguyettam.ult': 0.9,
  'tinhtam.call': 1.8, 'tinhtam.basic': 2.2, 'tinhtam.active': 2.2, 'tinhtam.hit': 3.2, 'tinhtam.ult': 2.2,
  'daminh.call': 0.8, 'daminh.basic': 0.8, 'daminh.active': 3.1, 'daminh.dark': 1.2, 'daminh.hit': 1.1, 'daminh.ult': 0.6,
  'hoalinh.call': 3.2, 'hoalinh.basic': 3.7, 'hoalinh.active': 1.7, 'hoalinh.cry': 2.2, 'hoalinh.hit': 2.7, 'hoalinh.revive': 2.4, 'hoalinh.ult': 0.9,
  'xichhuyet.call': 0.8, 'xichhuyet.heart': 0.8, 'xichhuyet.basic': 0.6, 'xichhuyet.active': 0.5, 'xichhuyet.hit': 1.4, 'xichhuyet.ult': 0.9,
};
