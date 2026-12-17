// Âm thanh trong game, tạo bằng Web Audio nên không cần file nhạc.
//   play('tên')      : phát một tiếng trong SOUNDS; tiếng riêng của tướng là play('id.basic'), xem heroSounds.js
//   music('home')    : đổi nhạc nền ('home' | 'battle' | null)
//   cycleMode()      : đổi chế độ nhạc + tiếng, chỉ tiếng, tắt
import { BOSS_LEVEL, BOSS_SOUNDS } from './bossSounds.js';
import { DUO_LEVEL, DUO_SOUNDS } from './duoSounds.js';
import { FUSION_LEVEL, FUSION_SOUNDS } from './fusionSounds.js';
import { GOD_LEVEL, GOD_SOUNDS } from './godSounds.js';
import { HERO_LEVEL, HERO_SOUNDS, near } from './heroSounds.js';

const KEY = 'tanlua.sound';
export const MODES = ['Tắt tiếng', 'Chỉ tiếng', 'Nhạc bật'];

/* ---------- Bộ tạo tiếng ---------- */
export class Synth {
  constructor(ctx, out) {
    Object.assign(this, { ctx, out, level: 1 });
    const n = ctx.sampleRate * 2, d = (this.noiseBuffer = ctx.createBuffer(1, n, ctx.sampleRate)).getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  }

  // Âm lượng lên nhanh rồi tắt dần
  env(at, dur, gain, attack) {
    const g = this.ctx.createGain(), t = this.ctx.currentTime + at;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain * this.level, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(dur, attack + 0.02));
    g.connect(this.out);
    return [g, t];
  }

  filter(node, type, freq, q = 1) {
    const f = this.ctx.createBiquadFilter();
    f.type = type; f.frequency.value = freq; f.Q.value = q;
    f.connect(node);
    return f;
  }

  tone(freq, dur, { to = freq, type = 'sine', gain = 0.3, at = 0, attack = 0.005, cut } = {}) {
    const [g, t] = this.env(at, dur, gain, attack), o = this.ctx.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to !== freq) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    o.connect(cut ? this.filter(g, 'lowpass', cut) : g);
    o.start(t); o.stop(t + dur + 0.05);
  }

  noise(dur, { type = 'lowpass', from = 1000, to = from, q = 1, gain = 0.3, at = 0, attack = 0.005 } = {}) {
    const [g, t] = this.env(at, dur, gain, attack), s = this.ctx.createBufferSource(), f = this.filter(g, type, from, q);
    s.buffer = this.noiseBuffer; s.loop = true;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    s.connect(f);
    s.start(t, Math.random()); s.stop(t + dur + 0.05);
  }

  bell(freq, dur, gain = 0.3, at = 0) {
    [[0.5, 0.5, 1], [1, 1, 0.8], [1.19, 0.5, 0.6], [2, 0.45, 0.5], [2.74, 0.3, 0.35], [5.4, 0.15, 0.2]].forEach(([k, g, d]) => this.tone(freq * k, dur * d, { gain: gain * g, at }));
  }

  drum(freq, gain = 0.6, at = 0) {
    this.tone(freq * 2.4, 0.35, { to: freq, gain, at });
    this.noise(0.06, { from: 1800, to: 300, gain: gain * 0.5, at });
  }

  // Dây đàn tranh: mô phỏng dây gảy (Karplus-Strong), mỗi nốt chỉ tính một lần rồi giữ lại
  string(freq) {
    const key = Math.round(freq);
    this.strings ??= new Map();
    if (!this.strings.has(key)) {
      const sr = this.ctx.sampleRate, n = Math.max(2, Math.round(sr / freq)), len = Math.floor(sr * 2.4), b = this.ctx.createBuffer(1, len, sr), d = b.getChannelData(0), keep = freq > 500 ? 0.9985 : 0.996;
      let soft = 0;
      for (let i = 0; i < n; i++) d[i] = soft = soft * 0.35 + (Math.random() * 2 - 1) * 0.65;
      for (let i = n - 1, k = Math.floor(n / 7); i >= k; i--) d[i] -= d[i - k] * 0.8; // gảy gần đầu dây nên tiếng sắc
      for (let i = n; i < len; i++) d[i] = keep * 0.5 * (d[i - n] + d[i - n - 1 < 0 ? 0 : i - n - 1]);
      this.strings.set(key, { b, rate: (freq * (n + 0.5)) / sr });
    }
    return this.strings.get(key);
  }

  // Gảy một nốt. slide: trượt vào nốt từ cao độ khác (0.89 là nhấn dây từ dưới lên)
  pluck(freq, dur, gain = 0.2, at = 0, slide = 1) {
    const { b, rate } = this.string(freq), g = this.ctx.createGain(), o = this.ctx.createBufferSource(), t = this.ctx.currentTime + at;
    g.gain.setValueAtTime(gain * this.level * 1.5, t);
    g.gain.setValueAtTime(gain * this.level * 1.5, t + dur * 0.6);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.buffer = b;
    o.playbackRate.setValueAtTime(rate * slide, t);
    if (slide !== 1) o.playbackRate.exponentialRampToValueAtTime(rate, t + 0.12);
    o.connect(g); g.connect(this.out);
    o.start(t); o.stop(t + dur + 0.05);
  }

  // Nốt dài có rung: sáo trúc (bow = false) hoặc đàn nhị (bow = true)
  sing(freq, dur, gain = 0.1, at = 0, bow = false) {
    const { ctx } = this, t = ctx.currentTime + at, g = ctx.createGain(), vib = ctx.createOscillator(), depth = ctx.createGain(), top = gain * this.level;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(top, t + Math.min(0.1, dur * 0.3));
    g.gain.setValueAtTime(top * 0.85, t + dur * 0.75);
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    g.connect(this.out);
    vib.frequency.value = bow ? 6 : 5;
    depth.gain.setValueAtTime(0, t + 0.12); depth.gain.linearRampToValueAtTime(freq * (bow ? 0.014 : 0.009), t + Math.min(0.5, dur));
    vib.connect(depth); vib.start(t); vib.stop(t + dur);
    const body = bow ? this.filter(this.filter(g, 'lowpass', 2400), 'peaking', 1100, 1.5) : g;
    if (bow) body.gain.value = 8;
    for (const [k, type, vol] of bow ? [[1, 'sawtooth', 0.5]] : [[1, 'sine', 1], [2, 'sine', 0.28], [3, 'sine', 0.08]]) {
      const o = ctx.createOscillator(), v = ctx.createGain();
      o.type = type; v.gain.value = vol;
      o.frequency.setValueAtTime(freq * k * 0.94, t); o.frequency.exponentialRampToValueAtTime(freq * k, t + 0.07);
      depth.connect(o.frequency); o.connect(v); v.connect(body); o.start(t); o.stop(t + dur);
    }
    if (!bow) this.noise(dur, { type: 'bandpass', from: freq * 2, q: 5, gain: gain * 0.5, at, attack: 0.04 }); // hơi thở
  }

  // "Xoẹt": luồng gió vút lên rồi hạ xuống như lưỡi kiếm lướt qua tai
  swish(dur = 0.2, { low = 900, high = 6000, gain = 0.5, at = 0, q = 2.2 } = {}) {
    for (const [k, vol, sharp] of [[1, 1, q], [1.9, 0.5, q * 2.5]]) {
      const { ctx } = this, t = ctx.currentTime + at, g = ctx.createGain(), n = ctx.createBufferSource(), f = this.filter(g, 'bandpass', low * k, sharp), peak = t + dur * 0.38, top = Math.min(high * k, 15000);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(gain * vol * this.level, peak);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      f.frequency.setValueAtTime(low * k, t); f.frequency.exponentialRampToValueAtTime(top, peak); f.frequency.exponentialRampToValueAtTime(low * k * 1.3, t + dur);
      n.buffer = this.noiseBuffer; n.loop = true; n.connect(f); g.connect(this.out);
      n.start(t, Math.random()); n.stop(t + dur + 0.02);
    }
  }

  // "Xoeng": lưỡi thép mỏng. Không có nốt chính (có nốt là nghe thành gõ chén): tiếng lưỡi mài gió, chùm âm cao lệch nhau tắt rất nhanh, và chút xì của thép rung.
  // freq thấp là đao to, cao là kiếm mảnh; dur dài thì phần xì kéo dài hơn
  steel(freq, dur, gain = 0.1, at = 0) {
    const mid = Math.min(6200, Math.max(1500, 900 + freq * 1.25)), tail = Math.min(0.55, 0.1 + dur * 0.22);
    this.noise(0.014, { type: 'highpass', from: mid * 0.8, gain: gain * 4, at, attack: 0.001 });
    this.noise(0.05 + tail * 0.6, { type: 'bandpass', from: mid * 0.75, to: Math.min(12500, mid * 1.9), q: 3.2, gain: gain * 5, at, attack: 0.006 });
    for (const k of [1, 1.37, 1.93]) this.noise(tail * (1.25 - k * 0.3), { type: 'bandpass', from: Math.min(13000, mid * k), q: 24, gain: (gain * 5) / k, at, attack: 0.003 });
    for (let n = 0; n < 12; n++) { const k = mid * (0.7 + n * 0.135 + Math.random() * 0.12); if (k < 14000) this.tone(k, tail * (0.2 + Math.random() * 0.45), { to: k * 0.985, gain: gain * (0.16 + Math.random() * 0.14), at: at + Math.random() * 0.006, attack: 0.001 }); }
  }
  // Nhát chém trúng: lưỡi lướt vào, xé vải, rồi lực đục phía sau. sharp: 1 là kiếm mảnh, 0 là đao nặng
  slice(sharp = 0.7, gain = 0.5, at = 0) {
    const top = 4200 + sharp * 6500;
    this.noise(0.05, { type: 'bandpass', from: top * 0.45, to: top, q: 1.6, gain: gain * 0.9, at, attack: 0.03 });
    this.noise(0.11, { type: 'bandpass', from: top * 0.8, to: 700 + sharp * 700, q: 1.1, gain: gain * 1.1, at: at + 0.045, attack: 0.002 });
    this.crackle(4, 0.07, { from: 2200 + sharp * 1400, q: 1.2, gain: gain * 0.6, at: at + 0.05 });
    this.tone(near(150 - sharp * 50), 0.11, { to: 48, gain: gain * (1 - sharp * 0.45), at: at + 0.05, attack: 0.002 });
  }

  /* Chất liệu riêng cho tiếng của tướng (heroSounds.js) */
  // Nguồn tiếng bị ngắt quãng rất nhanh: rate lần mỗi giây, deep là độ sâu
  pulse(node, rate, deep, at, dur) {
    const g = this.ctx.createGain(), o = this.ctx.createOscillator(), d = this.ctx.createGain(), t = this.ctx.currentTime + at;
    g.gain.value = 1 - deep / 2; d.gain.value = deep / 2;
    o.frequency.value = rate; o.connect(d); d.connect(g.gain); g.connect(node);
    o.start(t); o.stop(t + dur + 0.05);
    return g;
  }
  growl(freq, dur, { to = freq, gain = 0.5, rough = 24, cut = 900, at = 0 } = {}) {
    const [g, t] = this.env(at, dur, gain, dur * 0.18), p = this.pulse(this.filter(g, 'lowpass', cut, 2), rough, 0.9, at, dur);
    for (const k of [1, 1.013, 2.02]) { const o = this.ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(freq * k, t); o.frequency.exponentialRampToValueAtTime(to * k, t + dur); o.connect(p); o.start(t); o.stop(t + dur + 0.05); }
  }
  // Cánh đập
  flutter(dur, rate, { from = 1000, gain = 0.4, at = 0 } = {}) {
    const [g, t] = this.env(at, dur, gain, dur * 0.25), n = this.ctx.createBufferSource(), f = this.filter(this.pulse(g, rate, 1, at, dur), 'bandpass', from, 1.2);
    n.buffer = this.noiseBuffer; n.loop = true; n.connect(f); n.start(t, Math.random()); n.stop(t + dur + 0.05);
  }
  crackle(n, dur, { from = 1000, q = 2, gain = 0.4, at = 0 } = {}) { for (let i = 0; i < n; i++) this.noise(0.03 + Math.random() * 0.03, { type: 'bandpass', from: near(from, 0.4), q, gain: gain * near(0.8, 0.3), at: at + (i + Math.random() * 0.8) * (dur / n), attack: 0.001 }); }
  // Bánh răng ăn khớp
  gears(n, dur, gain, at = 0) { for (let i = 0; i < n; i++) { const t = at + (i * dur) / n; this.tone(near(i % 2 ? 2300 : 1750, 0.04), 0.025, { type: 'square', gain: gain * 0.35, at: t, attack: 0.001 }); this.noise(0.02, { type: 'bandpass', from: 3800, q: 4, gain, at: t, attack: 0.001 }); } }
  // Gió hú
  howl(freq, dur, { to = freq, gain = 0.4, at = 0 } = {}) { for (const k of [1, 1.5]) this.noise(dur, { type: 'bandpass', from: freq * k, to: to * k, q: 14, gain: (gain * 3) / k, at, attack: dur * 0.4 }); }
  // Lò xo bật
  twang(freq, gain = 0.4, at = 0) { this.tone(freq * 1.5, 0.16, { to: freq * 0.8, type: 'triangle', gain, at, attack: 0.001 }); this.noise(0.025, { type: 'bandpass', from: 1800, q: 1, gain: gain * 1.2, at, attack: 0.001 }); }
  glass(n, dur, { gain = 0.05, at = 0 } = {}) { for (let i = 0; i < n; i++) this.tone(near(4200, 0.4), 0.22, { gain, at: at + Math.random() * dur, attack: 0.001 }); }
  // Mực văng
  wet(dur, gain = 0.4, at = 0) { this.noise(dur, { from: 1100, to: 180, q: 5, gain, at }); for (let i = 0; i < 3; i++) this.droplet(near(330, 0.3), gain * 0.5, at + Math.random() * dur * 0.6); }
  droplet(freq, gain = 0.3, at = 0) { this.tone(freq, 0.09, { to: freq * 2.1, gain, at, attack: 0.002 }); }
  splash(dur, gain = 0.5, at = 0) { this.noise(dur, { type: 'bandpass', from: 2600, to: 420, q: 0.6, gain, at, attack: 0.015 }); for (let i = 0; i < 4; i++) this.droplet(near(700, 0.4), gain * 0.25, at + 0.06 + Math.random() * dur * 0.7); }
  // Chuông xoay: ngân êm, có phách
  bowl(freq, dur, gain = 0.2, at = 0) { [[1, 1], [1.006, 0.8], [2.71, 0.35], [5.1, 0.12]].forEach(([k, g]) => this.tone(freq * k, dur / Math.sqrt(k), { gain: gain * g, at, attack: 0.04 })); }
  // Gỗ cọt kẹt: chuỗi tiếng giật chậm dần
  creak(freq, dur, gain = 0.4, at = 0) {
    const [g, t] = this.env(at, dur, gain, dur * 0.3), o = this.ctx.createOscillator(), a = this.filter(g, 'bandpass', freq * 5.2, 6), b = this.filter(g, 'bandpass', freq * 9.5, 8);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(freq * 0.35, t); o.frequency.linearRampToValueAtTime(freq * 0.62, t + dur * 0.5); o.frequency.linearRampToValueAtTime(freq * 0.28, t + dur);
    const loud = this.ctx.createGain(); loud.gain.value = 5; o.connect(loud); loud.connect(a); loud.connect(b); o.start(t); o.stop(t + dur + 0.05);
  }
  // Cá voi hát: lượn lên rồi xuống
  whale(freq, dur, gain = 0.3, at = 0) {
    const [g, t] = this.env(at, dur, gain, dur * 0.3);
    for (const [k, v] of [[1, 1], [2, 0.35], [3.01, 0.15]]) { const o = this.ctx.createOscillator(), w = this.ctx.createGain(); w.gain.value = v; o.frequency.setValueAtTime(freq * k, t); o.frequency.linearRampToValueAtTime(freq * k * 2.1, t + dur * 0.45); o.frequency.linearRampToValueAtTime(freq * k * 0.8, t + dur); o.connect(w); w.connect(g); o.start(t); o.stop(t + dur + 0.05); }
  }
  // Tiếng hô "Ha!": dây thanh qua hai hốc cộng hưởng
  shout(freq, dur, gain = 0.5, at = 0) {
    const [g, t] = this.env(at, dur, gain, 0.02), o = this.ctx.createOscillator(), loud = this.ctx.createGain();
    o.type = 'sawtooth'; o.frequency.setValueAtTime(freq * 1.15, t); o.frequency.exponentialRampToValueAtTime(freq * 0.75, t + dur); loud.gain.value = 1.6; o.connect(loud);
    for (const [f, q] of [[760, 6], [1180, 8], [2600, 9]]) loud.connect(this.filter(g, 'bandpass', f, q));
    o.start(t); o.stop(t + dur + 0.05);
    this.noise(dur * 0.6, { type: 'bandpass', from: 1300, q: 1, gain: gain * 0.35, at });
  }
  // Quạ kêu
  caw(freq, dur, gain = 0.3, at = 0) {
    const [g, t] = this.env(at, dur, gain, 0.02), o = this.ctx.createOscillator(), p = this.pulse(this.filter(g, 'bandpass', 1500, 1.6), 62, 0.9, at, dur);
    o.type = 'sawtooth'; o.frequency.setValueAtTime(freq * 0.85, t); o.frequency.linearRampToValueAtTime(freq, t + dur * 0.25); o.frequency.linearRampToValueAtTime(freq * 0.6, t + dur); o.connect(p); o.start(t); o.stop(t + dur + 0.05);
    this.noise(dur, { type: 'bandpass', from: 1700, to: 1000, q: 2, gain: gain * 0.5, at });
  }
  fire(dur, gain = 0.5, at = 0) { this.noise(dur, { from: 500, to: 1900, gain, at, attack: dur * 0.2 }); this.crackle(Math.round(dur * 14), dur, { from: 4200, q: 1, gain: gain * 0.6, at }); }
  anvil(freq, gain = 0.4, at = 0) { [1, 1.51, 2.43, 3.77].forEach((k, i) => this.tone(freq * k, 0.5 - i * 0.09, { type: 'triangle', gain: gain / (i + 1.3), at, attack: 0.001 })); this.noise(0.03, { type: 'highpass', from: 4000, gain: gain * 0.8, at, attack: 0.001 }); }

  // Mõ gỗ
  wood(freq, gain = 0.3, at = 0) { this.tone(freq, 0.09, { to: freq * 0.82, gain, at, attack: 0.001 }); this.tone(freq * 2.6, 0.03, { gain: gain * 0.4, at, attack: 0.001 }); }
}

/* ---------- Các tiếng ---------- */
const clang = (s, f, gain, at = 0) => { s.steel(f, 0.9, gain * 0.7, at); s.steel(f * 1.42, 0.6, gain * 0.4, at + 0.006); s.noise(0.03, { type: 'highpass', from: 5000, gain: gain * 1.2, at }); };

export const SOUNDS = {
  tap: (s) => s.wood(780, 0.3),
  drop: (s) => { s.wood(420, 0.35); s.drum(110, 0.2); },
  whoosh: (s) => s.swish(0.3, { low: 240, high: 1300, q: 0.9, gain: 0.5 }),
  hit: (s) => { s.drum(near(78), 0.55); s.noise(0.09, { type: 'bandpass', from: 1900, to: 500, q: 1.2, gain: 0.5 }); s.noise(0.14, { from: 700, to: 160, gain: 0.35, at: 0.02 }); },
  crit: (s) => { s.drum(44, 0.9); s.noise(0.25, { from: 900, to: 90, gain: 0.5 }); },
  clang: (s) => { clang(s, near(1480), 0.26); clang(s, near(1900), 0.12, 0.07); },
  heal: (s) => { s.tone(392, 0.5, { to: 587, gain: 0.14, attack: 0.12 }); s.tone(784, 0.5, { to: 1175, gain: 0.06, attack: 0.15 }); },
  buff: (s) => { s.swish(0.3, { low: 300, high: 1500, q: 1, gain: 0.3 }); s.tone(196, 0.35, { to: 294, gain: 0.16, attack: 0.08 }); },
  debuff: (s) => { s.tone(240, 0.35, { to: 110, gain: 0.2, attack: 0.02 }); s.noise(0.3, { from: 900, to: 200, gain: 0.2 }); },
  burn: (s) => { s.noise(0.4, { from: 900, to: 2600, gain: 0.22, attack: 0.05 }); for (let i = 0; i < 4; i++) s.noise(0.02, { type: 'highpass', from: 3500, gain: 0.2, at: 0.05 + i * 0.07 }); },
  stun: (s) => { s.wood(900, 0.3); s.wood(760, 0.25, 0.09); s.steel(1250, 0.7, 0.06, 0.02); },
  death: (s) => { s.noise(0.8, { from: 1500, to: 110, gain: 0.4 }); s.drum(46, 0.7, 0.18); },
  stamp: (s) => { s.drum(62, 0.9); s.noise(0.05, { type: 'bandpass', from: 2600, to: 900, q: 1, gain: 0.5 }); s.steel(1700, 0.35, 0.05, 0.01); }, // chữ Liên Sát đóng xuống
  levelup: (s) => [294, 349, 440, 523, 587, 698, 880].forEach((f, i) => s.pluck(f, 1, 0.16, i * 0.05)),
  // Tiến hóa: tim đập dồn, khí dâng lên cao dần, rồi nổ tung và chuông ngân
  ascend: (s) => { [0.1, 0.7, 1.2, 1.6, 1.9].forEach((t, i) => { s.drum(44 + i * 4, 0.7 + i * 0.08, t); s.drum(40, 0.4, t + 0.13); }); s.noise(2.2, { type: 'bandpass', from: 180, to: 5200, q: 1.6, gain: 0.5, attack: 2 }); s.tone(70, 2.2, { to: 560, gain: 0.14, attack: 1.9 }); s.tone(105, 2.2, { to: 845, gain: 0.08, attack: 1.9 }); },
  ascended: (s) => { s.drum(30, 1.2); s.noise(1.6, { from: 6000, to: 90, gain: 0.8, attack: 0.004 }); s.bell(110, 3, 0.4, 0.02); s.bell(165, 2.6, 0.2, 0.08); s.glass(14, 1.1, { gain: 0.05, at: 0.1 }); },
  forge: (s) => { clang(s, 880, 0.3); clang(s, 900, 0.2, 0.16); },
  equip: (s) => { clang(s, 420, 0.16); s.noise(0.1, { from: 1500, gain: 0.15 }); },
  coin: (s) => [1320, 1760].forEach((f, i) => s.tone(f, 0.3, { type: 'triangle', gain: 0.13, at: i * 0.07 })),
  win: (s) => { [[294, 0], [440, 0.16], [523, 0.32], [587, 0.5]].forEach(([f, t]) => { s.pluck(f, 1.6, 0.22, t); s.pluck(f / 2, 1.4, 0.14, t); }); s.sing(587, 1.5, 0.12, 0.5); s.drum(60, 0.7, 0.5); s.drum(60, 0.5, 0.68); s.bell(147, 2.4, 0.2, 0.5); },
  lose: (s) => { [294, 262, 220, 147].forEach((f, i) => s.sing(f, i === 3 ? 1.6 : 0.34, 0.14, i * 0.32, true)); s.pluck(147, 2, 0.2, 0.96, 1.12); s.bell(98, 2.6, 0.2, 0.96); },
};
for (const set of [HERO_SOUNDS, GOD_SOUNDS, DUO_SOUNDS, FUSION_SOUNDS, BOSS_SOUNDS]) for (const [id, list] of Object.entries(set)) for (const [k, fn] of Object.entries(list)) SOUNDS[`${id}.${k}`] = fn;

// Cân độ to: tiếng nào vốn nhỏ thì nâng lên
const LEVEL = { tap: 2, drop: 2.3, whoosh: 1.4, hit: 2.1, crit: 1, clang: 2.5, heal: 1, buff: 1, debuff: 1.8, burn: 2.3, stun: 1.5, death: 0.5, win: 0.7, equip: 2.2, coin: 1.9, forge: 1.4, ascended: 0.8 };
export function emit(synth, name) {
  synth.level = LEVEL[name] ?? HERO_LEVEL[name] ?? GOD_LEVEL[name] ?? DUO_LEVEL[name] ?? FUSION_LEVEL[name] ?? BOSS_LEVEL[name] ?? 1;
  SOUNDS[name](synth);
}

/* ---------- Nhạc nền: mỗi bài là một hàm chơi một bước ---------- */
// Ngũ cung Rê: Rê Fa Sol La Đô. "_" là nghỉ
const D = { D2: 73.4, F2: 87.3, G2: 98, A2: 110, C3: 130.8, D3: 146.8, F3: 174.6, G3: 196, A3: 220, C4: 261.6, D4: 293.7, F4: 349.2, G4: 392, A4: 440, C5: 523.3, D5: 587.3, F5: 698.5, _: 0 };
const notes = (text) => text.split(' ').map((n) => D[n]);
// Nốt kéo dài tới nốt kế tiếp
const hold = (line, i) => { let n = 1; while (n < 8 && !line[(i + n) % line.length]) n++; return n; };
const HOME_ZITHER = notes('D4 _ A4 G4 F4 _ D4 _ C4 _ D4 F4 G4 _ _ _ A4 _ C5 A4 G4 _ F4 _ D4 _ C4 A3 D4 _ _ _');
const HOME_FLUTE = notes('A4 _ _ C5 D5 _ _ _ C5 _ A4 _ G4 _ _ _ F4 _ G4 _ A4 _ G4 F4 D4 _ _ _ _ _ _ _');
const HOME_BASS = notes('D2 F2 G2 A2');
const FIGHT_LEAD = notes('D5 _ C5 A4 _ _ G4 A4 C5 _ _ A4 G4 _ F4 _ D4 _ F4 G4 A4 _ _ G4 F4 _ D4 _ _ _ _ _');
export const TRACKS = {
  // Sảnh: đàn tranh thong thả, sáo trúc đáp lời
  home: { step: 0.4, play(s, i, at) {
    const k = i % 32, part = Math.floor(i / 32) % 3, z = HOME_ZITHER[k], f = HOME_FLUTE[k];
    if (z && part !== 1) s.pluck(z, 2, part ? 0.08 : 0.13, at, k % 8 === 0 ? 0.89 : 1);
    if (f && part) s.sing(f, hold(HOME_FLUTE, k) * 0.4, 0.07, at);
    if (i % 8 === 0) { const b = HOME_BASS[(i / 8) % 4]; [1, 1.5, 2].forEach((m, j) => s.pluck(b * m, 2.2, 0.12, at + j * 0.1)); }
    if (k === 30 && part === 0) [0, 1, 2, 3, 4, 5].forEach((j) => s.pluck([293.7, 349.2, 392, 440, 523.3, 587.3][j], 1.2, 0.05 + j * 0.008, at + j * 0.07)); // vuốt dây
    if (k === 0) s.bell(146.8, 4, 0.06, at);
  } },
  // Trận: trống, mõ và tiếng tù và trầm, thỉnh thoảng có sáo. Không dùng đàn để nghe rõ chiêu của tướng
  battle: { step: 0.165, vol: 0.7, play(s, i, at) {
    const k = i % 16, bar = Math.floor(i / 16) % 16, j = (i >> 1) % 32, n = FIGHT_LEAD[j];
    if ([0, 3, 6, 8, 11, 14].includes(k)) s.drum(k === 0 || k === 8 ? 50 : 72, k === 0 ? 0.55 : k === 8 ? 0.42 : 0.22, at);
    if (bar % 4 === 3 && k > 9) s.drum(84, 0.14 + (k - 10) * 0.05, at);
    if (bar % 2 && k % 4 === 2) s.wood(620, 0.08, at);
    if (i % 32 === 0) [73.4, 110].forEach((f) => s.tone(f, 5, { type: 'sawtooth', gain: 0.07, at, attack: 1.2, cut: 260 }));
    if (n && i % 2 === 0 && bar >= 12) s.sing(n / 2, hold(FIGHT_LEAD, j) * 0.33, 0.06, at);
  } },
};

/* ---------- Bộ phát ---------- */
let mode = 2, ctx, sfx, musicBus, track = null, playing = null;
const last = {};
try { mode = Number(globalThis.localStorage?.getItem(KEY) ?? 2); } catch { /* dùng mặc định */ }

// Nối: nguồn -> bus -> (khô + vang) -> nén -> loa
export function connectMaster(c) {
  const comp = c.createDynamicsCompressor(), wet = c.createConvolver(), wetGain = c.createGain(), input = c.createGain();
  const len = c.sampleRate * 1.6, ir = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
  wet.buffer = ir; wetGain.gain.value = 0.22; input.gain.value = 1;
  comp.threshold.value = -16; comp.ratio.value = 6;
  input.connect(comp); input.connect(wet); wet.connect(wetGain); wetGain.connect(comp); comp.connect(c.destination);
  return input;
}

// Trình duyệt chỉ cho phát tiếng sau cú chạm đầu tiên
function unlock() {
  if (!ctx) {
    const Ctx = window.AudioContext ?? window.webkitAudioContext;
    if (!Ctx) return;
    ctx = new Ctx();
    const master = connectMaster(ctx), bus = (v) => { const g = ctx.createGain(); g.gain.value = v; g.connect(master); return g; };
    sfx = new Synth(ctx, bus(0.8));
    musicBus = bus(0.75);
    setInterval(schedule, 200);
    startTrack();
  }
  if (ctx.state !== 'running' && !document.hidden) ctx.resume();
}
if (typeof window !== 'undefined') {
  for (const ev of ['pointerdown', 'pointerup', 'keydown']) window.addEventListener(ev, unlock, true);
  document.addEventListener('visibilitychange', () => { if (ctx) document.hidden ? ctx.suspend() : ctx.resume(); });
}

export function play(name) {
  if (!ctx || ctx.state !== 'running' || !mode) return;
  if (!SOUNDS[name]) return console.warn('Thiếu tiếng', name); // thiếu tiếng thì im, không làm đứng trận
  if (ctx.currentTime - (last[name] ?? -1) < 0.05) return; // nhiều mục tiêu cùng lúc chỉ kêu một lần
  last[name] = ctx.currentTime;
  emit(sfx, name);
}

function startTrack() {
  if (playing) {
    const old = playing.synth.out;
    old.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
    setTimeout(() => old.disconnect(), 1500);
    playing = null;
  }
  if (!track || mode < 2) return;
  const g = ctx.createGain();
  g.gain.value = TRACKS[track].vol ?? 1;
  g.connect(musicBus);
  playing = { ...TRACKS[track], synth: new Synth(ctx, g), i: 0, next: ctx.currentTime + 0.3 };
}

// Xếp sẵn các nốt trong 1,3 giây tới
function schedule() {
  if (!playing || ctx.state !== 'running') return;
  while (playing.next < ctx.currentTime + 1.3) {
    const at = playing.next - ctx.currentTime;
    if (at >= 0) playing.play(playing.synth, playing.i, at);
    playing.i++;
    playing.next += playing.step;
  }
}

export function music(name) {
  if (track === name) return;
  track = name;
  if (ctx) startTrack();
}

export const modeName = () => MODES[mode];
export function cycleMode() {
  mode = (mode + 2) % 3;
  try { localStorage.setItem(KEY, mode); } catch { /* không lưu được vẫn đổi được */ }
  if (ctx) startTrack();
}
