// Tiếng của Boss rồng chín đầu: gầm trầm, lửa phun, đầu rơi. Tham số là bộ tạo tiếng Synth.
export const BOSS_SOUNDS = { cuuthu: {
  call: (s) => { [[52, 0], [66, 0.12], [43, 0.3]].forEach(([f, at]) => s.growl(f, 1.9, { to: f * 1.7, gain: 0.4, rough: 15 + f / 8, cut: 1200, at })); s.drum(32, 1, 0.05); s.noise(1.6, { from: 1400, to: 120, gain: 0.3, at: 0.2, attack: 0.3 }); },
  lunge: (s) => { s.growl(110, 0.34, { to: 210, gain: 0.35, rough: 34, cut: 2000 }); s.swish(0.28, { low: 200, high: 1600, q: 0.9, gain: 0.35 }); },
  hit: (s) => { s.drum(54, 0.9); s.noise(0.07, { type: 'bandpass', from: 2400, to: 700, q: 1.4, gain: 0.7 }); s.noise(0.2, { from: 900, to: 120, gain: 0.45, at: 0.02 }); },
  inhale: (s) => { s.noise(0.6, { type: 'bandpass', from: 260, to: 2600, q: 1.2, gain: 0.5, attack: 0.5 }); s.growl(48, 0.7, { to: 90, gain: 0.35, rough: 20 }); },
  breath: (s) => { s.fire(1.5, 0.9); s.growl(60, 1.4, { to: 46, gain: 0.5, rough: 26, cut: 1300 }); s.noise(1.4, { from: 2600, to: 240, gain: 0.5, attack: 0.05 }); },
  gather: (s) => { s.noise(1.5, { type: 'bandpass', from: 150, to: 3600, q: 1.4, gain: 0.55, attack: 1.3 }); s.tone(48, 1.5, { to: 190, gain: 0.22, attack: 1.3 }); [0, 0.4, 0.72, 0.96, 1.14, 1.28].forEach((t, i) => s.drum(40 + i * 4, 0.6 + i * 0.07, t)); },
  burst: (s) => { s.drum(30, 1.2); s.noise(0.9, { from: 5200, to: 110, gain: 0.8, attack: 0.004 }); s.crackle(14, 0.9, { from: 3800, q: 1, gain: 0.4, at: 0.05 }); },
  boom: (s) => { s.drum(26, 1.4); s.noise(1.6, { from: 3200, to: 70, gain: 0.9, attack: 0.004 }); s.growl(40, 1.5, { to: 28, gain: 0.4, rough: 12, at: 0.1 }); },
  sever: (s) => { s.swish(0.22, { low: 900, high: 5200, q: 1.1, gain: 0.6 }); s.steel(2300, 0.7, 0.12, 0.05); s.noise(0.14, { type: 'bandpass', from: 1500, to: 300, q: 1, gain: 0.7, at: 0.09 }); s.growl(130, 0.8, { to: 56, gain: 0.5, rough: 30, cut: 1700, at: 0.12 }); },
  fall: (s) => { s.growl(90, 2.3, { to: 26, gain: 0.6, rough: 16, cut: 1300 }); [0.2, 0.42, 0.6, 0.85, 1.2].forEach((t, i) => s.drum(46 - i * 4, 1, t)); s.noise(2, { from: 1800, to: 60, gain: 0.6, at: 0.5, attack: 0.3 }); },
} };
// Huyết Ma Giáo Chủ: chưởng phong, kiếm rút khỏi vỏ, kiếm cắm đất, máu sôi
BOSS_SOUNDS.huyetma = {
  call: (s) => { s.growl(70, 1.4, { to: 52, gain: 0.35, rough: 18, cut: 1400 }); s.noise(1.2, { type: 'bandpass', from: 300, to: 2400, q: 1.4, gain: 0.35, attack: 0.6 }); s.drum(36, 0.9, 0.05); },
  palm: (s) => { s.swish(0.22, { low: 300, high: 2400, q: 1, gain: 0.45 }); s.drum(70, 0.5, 0.02); },
  hit: (s) => { s.drum(58, 0.7); s.noise(0.08, { type: 'bandpass', from: 2200, to: 600, q: 1.4, gain: 0.6 }); s.steel(1800, 0.25, 0.06, 0.01); },
  draw: (s) => { s.steel(2600, 0.5, 0.07); s.swish(0.18, { low: 1500, high: 7000, gain: 0.3 }); },
  rain: (s) => { [0, 0.07, 0.13, 0.2, 0.26, 0.33].forEach((t, i) => s.swish(0.16, { low: 900, high: 6400, gain: 0.32, at: t + i * 0.01 })); },
  rise: (s) => { s.noise(1.4, { type: 'bandpass', from: 120, to: 2200, q: 2, gain: 0.45, attack: 1.2 }); s.tone(55, 1.4, { to: 170, gain: 0.2, attack: 1.1 }); s.crackle(10, 1.2, { from: 2400, q: 1, gain: 0.2, at: 0.2 }); },
  burst: (s) => { s.drum(32, 1.1); s.noise(0.8, { from: 4800, to: 120, gain: 0.7, attack: 0.004 }); s.steel(3200, 0.6, 0.08, 0.04); },
  boom: (s) => { s.drum(28, 1.3); s.noise(1.4, { from: 3000, to: 80, gain: 0.8, attack: 0.004 }); s.growl(46, 1.2, { to: 30, gain: 0.35, rough: 14, at: 0.1 }); },
  break: (s) => { s.steel(1500, 1, 0.12); s.noise(0.3, { type: 'highpass', from: 3000, gain: 0.5 }); s.drum(44, 0.9, 0.03); s.crackle(12, 0.5, { from: 3600, q: 1, gain: 0.35, at: 0.05 }); },
  fall: (s) => { s.growl(84, 2.2, { to: 28, gain: 0.55, rough: 16, cut: 1300 }); [0.2, 0.45, 0.7, 1].forEach((t, i) => s.drum(44 - i * 4, 1, t)); s.noise(1.8, { from: 1800, to: 60, gain: 0.5, at: 0.4, attack: 0.3 }); },
};
export const BOSS_LEVEL = {};
