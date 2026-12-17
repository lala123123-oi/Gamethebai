// Máy quay của trận đấu: zoom, khựng hình, sóng méo không gian, chém lệch màn hình, khung tranh mực.
// Gọi lens(scene) để lấy máy quay của màn đang chạy. Mọi hiệu ứng tự tắt dần, không cần dọn.
import Phaser from 'phaser';
import { SIZE, TOP } from '../config.js';

const FRAG = `
precision highp float;
uniform sampler2D uMainSampler;
uniform vec2 uSize;
uniform vec4 uWave0, uWave1, uWave2; // tâm x, y, bán kính, độ mạnh
uniform vec4 uSplit;                 // tâm x, y, góc, độ lệch
uniform vec3 uBlur;                  // tâm x, y, độ nhòe
uniform vec4 uInk;                   // màu, độ đậm
uniform float uBloom, uDark;
varying vec2 outTexCoord;

vec3 look(vec2 p) { p = clamp(p, vec2(1.0), uSize - 1.0); return texture2D(uMainSampler, vec2(p.x / uSize.x, 1.0 - p.y / uSize.y)).rgb; }
float bend(inout vec2 p, vec4 w) {
  if (w.w < 0.01) return 0.0;
  vec2 v = p - w.xy; float l = max(length(v), 1.0), x = (l - w.z) / 62.0, k = exp(-x * x) * w.w;
  p -= v / l * k * 44.0;
  return k;
}
void main() {
  vec2 p = vec2(outTexCoord.x, 1.0 - outTexCoord.y) * uSize, here = p;
  float seam = 0.0;
  if (uSplit.w > 0.3) {
    vec2 along = vec2(cos(uSplit.z), sin(uSplit.z)), side = vec2(-along.y, along.x);
    float d = dot(p - uSplit.xy, side), gap = uSplit.w * 0.16;
    seam = exp(-d * d / (gap * gap + 2.0));
    p += sign(d) * along * uSplit.w;
  }
  float edge = bend(p, uWave0) + bend(p, uWave1) + bend(p, uWave2);
  vec2 out_ = p - uBlur.xy;
  float slip = edge * 9.0 + uBlur.z * 8.0;
  vec3 col;
  if (slip > 0.2) { vec2 s = normalize(out_ + 0.01) * slip; col = vec3(look(p + s).r, look(p).g, look(p - s).b); } else col = look(p);
  if (uBlur.z > 0.01) {
    vec3 sum = col;
    for (int i = 1; i < 9; i++) sum += look(p - out_ * uBlur.z * 0.3 * float(i) / 8.0);
    col = mix(col, sum / 9.0, min(1.0, uBlur.z * 2.0));
  }
  if (uBloom > 0.01) {
    vec3 sum = vec3(0.0);
    for (int i = 0; i < 14; i++) { float f = float(i), r = 5.0 + f * 2.6, a = f * 2.4; sum += max(look(p + vec2(cos(a), sin(a)) * r) - 0.62, 0.0); }
    col += sum / 14.0 * uBloom * 1.5;
  }
  col += edge * 0.14;
  if (uInk.a > 0.01) {
    float lum = dot(col, vec3(0.35, 0.5, 0.15)), cut = smoothstep(0.42, 0.56, lum);
    col = mix(col, mix(vec3(0.97, 0.95, 0.9), uInk.rgb * 0.22, cut), uInk.a);
  }
  col = mix(col, vec3(1.0), min(1.0, seam));
  vec2 q = here / uSize - 0.5;
  col *= 1.0 - uDark * smoothstep(0.32, 0.8, length(q));
  gl_FragColor = vec4(col, 1.0);
}`;

// Nhánh không có WebGL thì chỉ mất các hiệu ứng méo hình, zoom và khựng hình vẫn chạy
const pipeline = () => class extends Phaser.Renderer.WebGL.Pipelines.PostFXPipeline {
  constructor(game) { super({ game, name: 'Lens', fragShader: FRAG }); this.view = null; }
  onDraw(target) {
    const v = this.view ?? {}, w = v.waves ?? [], z = [0, 0, 0, 0], ink = v.ink ?? z;
    this.set2f('uSize', SIZE.w, SIZE.h);
    for (let i = 0; i < 3; i++) this.set4f(`uWave${i}`, ...(w[i] ?? z));
    this.set4f('uSplit', ...(v.split ?? z)); this.set3f('uBlur', ...(v.blur ?? [0, 0, 0])); this.set4f('uInk', ...ink);
    this.set1f('uBloom', v.bloom ?? 0); this.set1f('uDark', v.dark ?? 0);
    this.bindAndDraw(target);
  }
};

const MID = { x: SIZE.w / 2, y: 640 }, MAX_WAVES = 3;

// Mức động của màn hình, chỉnh một chỗ cho mọi chiêu. shake: độ rung nhân với, top: trần độ rung, ms: rung lâu nhất, rest: nghỉ giữa hai lần rung;
// kick: giật phóng to, focus: tiến gần, shock: sóng méo, blur: nhòe, split: màn bị chém lệch
const CALM = { shake: 0.2, top: 0.0025, ms: 180, rest: 700, kick: 0.3, kickTop: 0.035, focus: 0.5, shock: 0.4, blur: 0.45, split: 0.4 };

class Lens {
  constructor(scene) {
    this.scene = scene; this.cam = scene.cameras.main; this.still = 0;
    const shake = this.cam.shake;
    this.cam.shake = (ms = 100, power = 0.05) => { if (this.still > 0) return this.cam; this.still = CALM.rest; return shake.call(this.cam, Math.min(CALM.ms, ms), Math.min(CALM.top, power * CALM.shake)); };
    this.waves = []; this.zoom = 0; this.zoomTo = 0; this.zoomFor = 0; this.punch = 0; this.at = { ...MID };
    this.bloom = this.dark = this.bloomTo = this.darkTo = this.blurBy = 0; this.blurAt = MID;
    this.cut = null; this.inkFor = this.inkFade = 0; this.holdFor = 0; this.holding = false;
    if (scene.renderer.pipelines) {
      if (!scene.renderer.pipelines.postPipelineClasses.has('Lens')) scene.renderer.pipelines.addPostPipeline('Lens', pipeline());
      this.cam.setPostPipeline('Lens'); this.pipe = [this.cam.getPostPipeline('Lens')].flat()[0];
    }
    const step = (_, ms) => this.step(ms);
    scene.events.on('update', step);
    scene.events.once('shutdown', () => { scene.events.off('update', step); scene.lens = null; if (this.holding) this.pace(1); });
  }
  get speed() { return this.scene.speed ?? 1; }

  // Sóng méo không gian lan ra từ một điểm
  shock({ x, y }, power = 1, dur = 560, reach = 620) { this.waves.unshift({ x, y, power: power * CALM.shock, dur, reach, t: 0 }); this.waves.length = Math.min(this.waves.length, MAX_WAVES); return this; }
  // Giật ống kính về phía một điểm rồi nhả
  kick(amount, at = MID) { this.punch = Math.min(CALM.kickTop, Math.max(this.punch, amount * CALM.kick)); this.at = { x: at.x, y: at.y }; return this; }
  // Tiến lại gần một điểm trong ms
  focus(at, zoom, ms) { this.zoomTo = zoom * CALM.focus; this.zoomFor = ms; this.at = { x: at.x, y: at.y }; return this; }
  blur(at, power = 0.6) { this.blurBy = power * CALM.blur; this.blurAt = at; return this; }
  // Không khí khi vận tuyệt kỹ: sáng rực và tối rìa
  mood(bloom, dark) { this.bloomTo = bloom; this.darkTo = dark; return this; }
  // Một khung hình kiểu tranh mực, rồi trở lại như cũ
  ink(color, ms = 70) { this.inkColor = [(color >> 16) / 255, ((color >> 8) & 255) / 255, (color & 255) / 255]; this.inkFor = ms; this.inkFade = 1; return this; }
  // Màn hình bị chém lệch theo một đường. angle tính bằng độ
  split({ x, y }, angle, px = 34, hold = 150) { this.cut = { x, y, a: angle / 57.3, px: px * CALM.split, hold, t: 0 }; return this; }
  // Khựng hình (rate nhỏ) hoặc quay chậm (rate lớn hơn)
  hold(ms, rate = 0.04) { this.holdFor = Math.max(this.holdFor, ms / this.speed); this.rate = rate; this.pace(rate); this.holding = true; return this; }
  pace(rate) { this.scene.tweens.timeScale = this.scene.time.timeScale = this.speed * rate; }

  step(raw) {
    this.still -= raw;
    const ms = Math.min(raw, 50) * this.speed, near = (a, b, t) => a + (b - a) * Math.min(1, ms / t);
    if (this.holding && (this.holdFor -= raw) <= 0) { this.holding = false; this.holdFor = 0; this.pace(1); }
    if ((this.zoomFor -= ms) < 0) this.zoomTo = 0;
    this.zoom = near(this.zoom, this.zoomTo, 110); this.punch *= Math.exp(-ms / 120);
    this.bloom = near(this.bloom, this.bloomTo, 160); this.dark = near(this.dark, this.darkTo, 160); this.blurBy *= Math.exp(-ms / 90);
    this.waves = this.waves.filter((w) => (w.t += ms) < w.dur);

    const z = 1 + this.zoom + this.punch, room = (half) => half * (1 - 1 / z), pull = (v, mid) => Math.max(-room(mid), Math.min(room(mid), (v - mid) * 0.7)), cam = this.cam;
    const dx = z > 1.001 ? pull(this.at.x, MID.x) : 0, dy = z > 1.001 ? pull(this.at.y, MID.y) : 0;
    cam.setZoom(z > 1.001 ? z : 1).setScroll(dx, dy + TOP);
    if (!this.pipe) return;
    const see = ({ x, y }) => [(x - dx - MID.x) * z + MID.x, (y - dy - MID.y) * z + SIZE.h / 2];
    let split = 0;
    if (this.cut) { const c = this.cut; c.t += ms; split = c.t < 50 ? c.t / 50 : c.t < c.hold ? 1 : 1 - (c.t - c.hold) / 260; if (split <= 0) { this.cut = null; split = 0; } }
    if (this.inkFor > 0) this.inkFor -= raw; else this.inkFade = Math.max(0, this.inkFade - raw / 90);
    this.pipe.view = {
      waves: this.waves.map((w) => { const k = w.t / w.dur; return [...see(w), w.reach * (1 - (1 - k) ** 2) * z, w.power * (1 - k) ** 1.4]; }),
      split: split ? [...see(this.cut), this.cut.a, this.cut.px * split * split] : undefined,
      blur: [...see(this.blurAt), this.blurBy], ink: this.inkFade ? [...this.inkColor, this.inkFade] : undefined, bloom: this.bloom, dark: this.dark,
    };
  }
}

export const lens = (scene) => (scene.lens ??= new Lens(scene));
