// Sân khấu cho tuyệt kỹ tiến hóa: che hẳn sân đấu, dựng thế giới riêng, xếp các thẻ trúng chiêu vào đó.
// Cảnh của từng tướng nằm ở godSkills.js, dùng bộ đồ nghề k dưới đây. Vật nào tạo qua k cũng tự dọn khi hạ màn.
// Độ sâu: nền 1400-1449, thẻ bài 1460, vật phía trước 1600 trở lên.
import { FONT, SIZE, TOP, PAD } from '../config.js';
import { skinKey, wingImage } from '../components/skin.js';
import { ultKey } from '../components/ultArt.js';
import { EVOLUTION } from '../champions/evolution.js';
import { EVO_ART } from '../assets/evoArt.js';
import { play } from '../audio/sound.js';
import { lens } from './camera.js';
import { burst, fadeOut, flash, glow, jagged, picture, ring, slash, tween, wait } from './fx.js';
import { THEMES, bloom } from './spectacle.js';
import { GODS } from './godSkills.js';
import { TIER2 } from './godTier2.js';
import { TIER3 } from './godTier3.js';

const SCENES = [null, GODS, TIER2, TIER3];

export const MID = { x: SIZE.w / 2, y: 558 };
const CARD = 1460;

// id, t: tên bộ tiếng và bảng màu; chiêu hợp kích dùng của riêng cặp thay vì của tướng
export function makeStage(scene, { me, targets, unit, blow, waveView, id = unit.champ.id, t = THEMES[id] }) {
  const props = [], clouds = [], timers = [], cam = lens(scene);
  const keep = (o) => { props.push(o); return o; };
  const black = keep(scene.add.rectangle(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120, 0x020104).setOrigin(0).setDepth(1400));
  scene.onStage?.(true);
  let order = [...targets];
  const k = {
    scene, me, id, t, targets, blow, waveView, cam, evo: unit.evo, keep,
    wait: (ms) => wait(scene, ms),
    play: (name) => play(`${id}.${name}`),
    after(ms, fn) { timers.push(scene.time.delayedCall(ms, fn)); },
    every(ms, fn) { timers.push(scene.time.addEvent({ delay: ms, loop: true, callback: fn })); },
    to: (o, cfg, duration = 300, ease = 'Cubic.out') => tween(scene, { targets: o, duration, ease, ...cfg }),
    loop: (o, cfg, duration = 600) => scene.tweens.add({ targets: o, duration, yoyo: true, repeat: -1, ease: 'Sine.inOut', ...cfg }),
    // Bầu trời chuyển màu từ trên xuống
    sky(top, bottom, depth = 1401) { const g = keep(scene.add.graphics().setDepth(depth)); return g.fillGradientStyle(top, top, bottom, bottom, 1).fillRect(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120); },
    // Đặt một hình. w: bề rộng; h thay cho w nếu muốn tính theo chiều cao
    put(key, x, y, w, { depth = 1410, h, alpha = 1, angle = 0, tint, add, origin, flipX = false, flipY = false } = {}) {
      const o = keep(picture(scene, key, x, y, w ?? 10, depth)).setAngle(angle).setAlpha(alpha).setFlip(flipX, flipY);
      if (h) o.setScale(h / o.height);
      if (origin) o.setOrigin(...origin);
      if (tint !== undefined) o.setTint(tint);
      if (add) o.setBlendMode('ADD');
      o.k0 = o.scaleX; o.k1 = o.scaleY;
      return o;
    },
    // Tướng đứng trong cảnh, (x, y) là chỗ chân đứng, h: chiều cao
    hero: (x, y, h, depth, wings) => k.cast(unit.champ.id, unit.evo, x, y, h, depth, wings),
    cast(who, evo, x, y, h, depth = 1430, wings = true) {
      const im = keep(scene.add.image(x, y, skinKey(scene, 'sprite', who, evo)).setOrigin(0.5, 0.985).setDisplaySize(h * 0.75, h).setDepth(depth));
      if (wings) { const w = wingImage(scene, x, y - h * 0.63, h / 800, who, evo); if (w) im.wings = keep(w.setDepth(depth - 0.5)); }
      return im;
    },
    weather(key, cfg, depth = 1440) { const p = scene.add.particles(0, 0, key, { x: { min: -40, max: SIZE.w + 40 }, y: TOP - 40, lifespan: 1600, frequency: 40, ...cfg }).setDepth(depth); clouds.push(p); return p; },
    // Xếp thẻ trúng chiêu thành đội hình có tâm (x, y). dur = 0 thì hiện ngay
    async form(y = MID.y, { dur = 0, size = 0.86, gapX = 206, gapY = 186, x = MID.x } = {}) {
      const list = order.filter((v) => !v.dead), rows = Math.ceil(list.length / 3);
      await Promise.all(list.map((v, i) => {
        const row = Math.floor(i / 3), inRow = Math.min(3, list.length - row * 3), spot = { x: x + ((i % 3) - (inRow - 1) / 2) * gapX, y: y + (row - (rows - 1) / 2) * gapY };
        v.spot = spot; v.root.setDepth(CARD + row); v.onStage?.(true);
        if (dur) return tween(scene, { targets: v.root, ...spot, scale: size, angle: 0, alpha: 1, duration: dur, ease: 'Cubic.out' });
        v.root.setPosition(spot.x, spot.y).setScale(size).setAngle(0).setAlpha(1);
      }));
    },
    hide() { targets.forEach((v) => v.root.setAlpha(0)); },
    cards: () => targets.filter((v) => !v.dead),
    // Thẻ rung bần bật trong ms
    tremble(ms, power = 5) { for (const v of k.cards()) scene.tweens.add({ targets: v.card, x: { from: -power, to: power }, duration: 36, yoyo: true, repeat: Math.round(ms / 72), onComplete: () => v.card.setX(0) }); },
    // Tia sáng thẳng từ a tới b, dày w
    beam(a, b, color = t.colors[0], w = 12, ms = 200, depth = 1680) {
      const g = keep(scene.add.graphics().setDepth(depth).setBlendMode('ADD'));
      for (const [m, col, o] of [[3.4, color, 0.3], [1, color, 1], [0.4, 0xffffff, 1]]) g.lineStyle(w * m, col, o).lineBetween(a.x, a.y, b.x, b.y);
      scene.tweens.add({ targets: g, alpha: 0, duration: ms, ease: 'Quad.in', onComplete: () => g.setVisible(false) });
      return g;
    },
    // Cú nổ chính. power 1 là đòn kết, 0.5 là đòn dọc đường
    boom(at = MID, power = 1, color = t.colors[0]) {
      scene.cameras.main.shake(260 + 340 * power, 0.008 + 0.016 * power);
      flash(scene, color, 0.35 + 0.35 * power, 160 + 160 * power);
      cam.shock(at, power, 520 + 300 * power, 500 + 400 * power).kick(0.05 + 0.09 * power, at).blur(at, 0.8 * power);
      for (let i = 0; i < 2 + 2 * power; i++) k.after(i * 70, () => ring(scene, at, t.colors[i % 3], (260 + i * 150) * (0.5 + power / 2), 560, 26 * power));
      burst(scene, at, t.colors, Math.round(50 * power), 1.2 + power);
      glow(scene, at, color, 900 * power, 520, 1590);
    },
    blossom: (power = 1) => k.cards().forEach((v) => bloom(scene, v.center, t, power)),
    slash: (at, angle, color, cfg) => slash(scene, at, angle, color, cfg),
    flash: (color, alpha, ms) => flash(scene, color, alpha, ms),
    ring: (at, color, r, ms, w) => ring(scene, at, color, r, ms, w),
    glow: (at, color, size, ms, depth) => glow(scene, at, color, size, ms, depth),
    shake: (ms, power) => scene.cameras.main.shake(ms, power),
    async close() {
      timers.forEach((e) => e.remove()); clouds.forEach((p) => p.stop()); cam.mood(0, 0);
      await Promise.all(targets.map((v) => v.dead || tween(scene, { targets: v.root, alpha: 0, duration: 140 })));
      for (const v of targets) { v.onStage?.(false); v.root.setPosition(v.home.x, v.home.y).setScale(1).setAngle(0).setDepth(v.home.y); v.card.setPosition(0, 0).setAngle(0).setScale(1); if (!v.dead) v.root.setAlpha(1); }
      for (const o of props) scene.tweens.killTweensOf(o);
      props.sort((a) => (a === black ? 1 : 0)); scene.onStage?.(false);
      await fadeOut(scene, props, 320);
      scene.time.delayedCall(1600, () => clouds.forEach((p) => p.destroy()));
    },
  };
  return k;
}

// Màn mở: khe sáng hé ra đôi mắt của tướng, tên chiêu đóng từng chữ như đóng ấn
async function unveil(scene, unit, name) {
  const id = unit.champ.id, t = THEMES[id], [a, b] = t.colors, tier = EVOLUTION[unit.evo], D = 2900, all = [], y = 400, H = 176;
  const add = (o, d = 0) => { all.push(o); return o.setDepth(D + d); };
  const shade = add(scene.add.rectangle(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120, 0x030106).setOrigin(0)).setAlpha(0);
  play(`${id}.call`);
  await tween(scene, { targets: shade, alpha: 1, duration: 130 });
  // Tranh tuyệt kỹ (960x540, mặt ở 36% ngang, 44% dọc): lúc đầu chỉ hé một khe ngang mắt, rồi mở ra cả bức
  const art = add(scene.add.image(MID.x, y, ultKey(scene, id, unit.evo)), 2), fw = art.frame.width, fh = art.frame.height, v = { W: 1500, H: 0, y, focus: 0 };
  const frame = () => { const S = v.W / fw, f = 0.44 + 0.06 * v.focus, h = v.H / S; art.setScale(S).setPosition(MID.x + 0.14 * v.W * (1 - v.focus), v.y + (0.5 - f) * fh * S).setCrop(0, f * fh - h / 2, fw, h); edges.forEach((o, i) => { o.y = v.y + (i ? 1 : -1) * (v.H / 2); }); };
  const edges = [-1, 1].map((s) => add(scene.add.rectangle(MID.x + s * 760, y + s * (H / 2), 760, 7, b), 4).setBlendMode('ADD'));
  const light = add(scene.add.image(MID.x, y, 'glow').setTint(a).setBlendMode('ADD').setDisplaySize(1100, 420), 0.5).setAlpha(0);
  frame();
  scene.tweens.add({ targets: edges, x: MID.x, duration: 200, ease: 'Cubic.out' });
  scene.tweens.add({ targets: light, alpha: 0.8, duration: 260 });
  scene.tweens.add({ targets: v, H, duration: 200, ease: 'Cubic.out', onUpdate: frame });
  await wait(scene, 300);
  flash(scene, b, 0.35, 200);
  scene.tweens.add({ targets: v, H: 470, W: 860, y: 320, focus: 1, duration: 280, ease: 'Cubic.out', onUpdate: frame, onComplete: () => scene.tweens.add({ targets: v, W: 900, duration: 1200, onUpdate: frame }) });
  await wait(scene, 180);
  // Chữ xếp một hoặc hai dòng
  const words = name.split(' '), half = words.length > 3 ? Math.ceil(words.length / 2) : words.length, lines = [words.slice(0, half), words.slice(half)].filter((x) => x.length);
  for (const [r, line] of lines.entries()) {
    const texts = line.map((w) => add(scene.add.text(0, 620 + r * 124 + (lines.length === 1 ? 50 : 0), w, FONT.title(104, '#fff8e0')).setOrigin(0.5).setShadow(0, 0, `#${a.toString(16).padStart(6, '0')}`, 26, true, true).setAlpha(0), 6));
    const wide = texts.reduce((s, o) => s + o.width + 14, 0), fit = Math.min(1, 660 / wide);
    let x = MID.x - (wide * fit) / 2;
    for (const o of texts) {
      const w = (o.width + 14) * fit; o.x = x + w / 2; x += w; o.setScale(fit * 2.4);
      scene.tweens.add({ targets: o, scale: fit, alpha: 1, duration: 110, ease: 'Cubic.in', onComplete: () => { scene.cameras.main.shake(90, 0.008); burst(scene, o, b, 8, 0.9); } });
      await wait(scene, 92);
    }
  }
  const who = add(scene.add.text(MID.x, 846, `${unit.champ.name}, ${tier.name}`, FONT.text(30, tier.css, true)).setOrigin(0.5).setAlpha(0), 6);
  scene.tweens.add({ targets: who, alpha: 1, duration: 160 });
  await wait(scene, 480);
  return async () => { // khép lại thành một khe rồi mở ra cảnh chiêu
    flash(scene, b, 0.7, 260);
    await tween(scene, { targets: all, alpha: 0, duration: 170 });
    scene.tweens.killTweensOf(v);
    all.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); });
  };
}

// Tên chiêu hiện cả cụm: từ nhỏ phóng tới, y là giữa dòng
export function title(scene, add, name, y, size, color, glowColor) {
  const o = add(scene.add.text(MID.x, y, name, FONT.title(size, color)).setOrigin(0.5).setShadow(0, 0, glowColor, 30, true, true), 8), full = Math.min(1, 630 / o.width);
  o.setScale(full * 3).setAlpha(0);
  return tween(scene, { targets: o, scale: full, alpha: 1, duration: 170, ease: 'Expo.in' }).then(() => { scene.cameras.main.shake(180, 0.014); burst(scene, o, [0xffffff], 26, 1.4); lens(scene).shock(o, 0.6, 500, 600); });
}
export const cssOf = (n) => `#${n.toString(16).padStart(6, '0')}`;

// Bậc 2: ba mảnh tranh xé dọc lao vào từ trên dưới, ghép lại thành tướng giữa sấm tím
async function unveilSlabs(scene, unit, name) {
  const id = unit.champ.id, [a, b] = THEMES[id].colors, tier = EVOLUTION[2], D = 2900, all = [], add = (o, d = 0) => { all.push(o); return o.setDepth(D + d); };
  const shade = add(scene.add.rectangle(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120, 0x08020f).setOrigin(0)).setAlpha(0); play(`${id}.call`); play('tier.two');
  await tween(scene, { targets: shade, alpha: 1, duration: 110 });
  const art = ultKey(scene, id, unit.evo), H = 900, fw = scene.textures.getFrame(art).width, fh = scene.textures.getFrame(art).height, S = H / fh, w = 252 / S, x0 = fw * 0.36 - w * 1.5; // ba dải quanh gương mặt
  for (const [n, i] of [0, 2, 1].entries()) {
    const im = add(scene.add.image(MID.x + (fw / 2 - x0 - w * 1.5) * S, i % 2 ? -900 : 1900, art), 2).setScale(S), bar = add(scene.add.rectangle(MID.x + (i - 1) * 252 + 126, 520, 6, H, b), 3).setBlendMode('ADD').setAlpha(0);
    im.setCrop(x0 + i * w, 0, w, fh); scene.tweens.add({ targets: im, y: 520, duration: 190, ease: 'Expo.out' });
    scene.time.delayedCall(110, () => { scene.cameras.main.shake(90, 0.012); flash(scene, tier.color, 0.25, 140); bar.setAlpha(i < 2 ? 1 : 0); }); await wait(scene, n < 2 ? 120 : 200);
  }
  for (let i = 0; i < 5; i++) scene.time.delayedCall(i * 90, () => { const x = 60 + Math.random() * 600; jagged(scene, { x, y: -40 }, { x: x + (Math.random() - 0.5) * 300, y: 1180 }, i % 2 ? tier.color : a, { width: 7, jitter: 60, hold: 50, fade: 160, depth: D + 5 }); });
  add(scene.add.rectangle(MID.x, 900, SIZE.w + 120, 190, 0x08020f, 0.86), 6); await title(scene, add, name, 880, 92, '#f6ecff', cssOf(tier.color));
  add(scene.add.text(MID.x, 958, `${unit.champ.name}, ${tier.name}`, FONT.text(30, tier.css, true)).setOrigin(0.5), 8); await wait(scene, 520);
  return async () => { flash(scene, tier.color, 0.8, 260); all.slice(1, 7).forEach((o, i) => scene.tweens.add({ targets: o, y: o.y + (i % 2 ? -900 : 900), duration: 220, ease: 'Cubic.in' })); await wait(scene, 130); await tween(scene, { targets: all, alpha: 0, duration: 130 }); all.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); }); };
}

// Bậc 3: cả màn hình là gương mặt tướng, nhật quang vàng xoay sau lưng, màn trắng nổ ra
async function unveilSky(scene, unit, name) {
  const id = unit.champ.id, [a, b] = THEMES[id].colors, tier = EVOLUTION[3], D = 2900, all = [], add = (o, d = 0) => { all.push(o); return o.setDepth(D + d); };
  const shade = add(scene.add.rectangle(-60, TOP - 60, SIZE.w + 120, SIZE.h + 120, 0xffffff).setOrigin(0)).setAlpha(0); play(`${id}.call`); play('tier.three');
  await tween(scene, { targets: shade, alpha: 1, duration: 150 }); shade.setFillStyle(0x140a02);
  const art = add(scene.add.image(0, 0, ultKey(scene, id, unit.evo)), 2), fw = art.frame.width, fh = art.frame.height, big = SIZE.h / 1280, v = { H: 2300 * big }, frame = () => { const S = v.H / fh; art.setScale(S).setPosition(MID.x + 0.14 * fw * S, 560 + 0.06 * v.H); }; frame();
  const rays = add(scene.add.image(MID.x, 520, 'fx-rays').setDisplaySize(1900, 1900).setTint(tier.color).setBlendMode('ADD').setAlpha(0.28), 3), rim = add(scene.add.graphics(), 5), seal = add(scene.add.image(MID.x, 520, `fx-${THEMES[id].seal}`).setDisplaySize(1500, 1500).setTint(tier.color).setBlendMode('ADD').setAlpha(0), 4);
  rim.lineStyle(10, tier.color).strokeRect(14, TOP + 14, SIZE.w - 28, SIZE.h - 28).lineStyle(3, 0xffffff, 0.8).strokeRect(30, TOP + 30, SIZE.w - 60, SIZE.h - 60);
  scene.tweens.add({ targets: rays, angle: 60, duration: 3000 }); scene.tweens.add({ targets: seal, alpha: 0.34, angle: -90, displayWidth: 780, displayHeight: 780, duration: 700, ease: 'Cubic.out' }); scene.tweens.add({ targets: v, H: 1330 * big, duration: 620, ease: 'Expo.out', onUpdate: frame, onComplete: () => scene.tweens.add({ targets: v, H: 1390 * big, duration: 1600, onUpdate: frame }) });
  flash(scene, 0xffffff, 1, 420); lens(scene).shock(MID, 1, 900, 900); await wait(scene, 560);
  const band = add(scene.add.graphics(), 6); band.fillGradientStyle(0x140a02, 0x140a02, 0x140a02, 0x140a02, 0, 0, 0.95, 0.95).fillRect(-60, 780, SIZE.w + 120, 170).fillStyle(0x140a02, 0.95).fillRect(-60, 950, SIZE.w + 120, 400 + PAD); rim.setDepth(D + 7);
  await title(scene, add, name, 1000, 108, '#fff4c8', cssOf(a)); const who = add(scene.add.text(MID.x, 1096, `${unit.champ.name}, ${tier.name}`, FONT.text(32, tier.css, true)).setOrigin(0.5), 8);
  for (let i = 0; i < 3; i++) ring(scene, who, i % 2 ? b : tier.color, 400 + i * 120, 500, 14); await wait(scene, 680);
  return async () => { scene.tweens.add({ targets: v, H: 3000 * big, duration: 260, ease: 'Cubic.in', onUpdate: frame }); await wait(scene, 140); flash(scene, 0xffffff, 1, 420); await tween(scene, { targets: all, alpha: 0, duration: 130 }); scene.tweens.killTweensOf(v); all.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); }); };
}

// Diễn trọn tuyệt kỹ. show(list): hiện sát thương của một nhóm kết quả lên thẻ
export async function godSkill(scene, { me, targets, unit, ev, show }) {
  const { id } = unit.champ, list = [...targets];
  // Kết quả rơi vào người ngoài cảnh (phe mình được tăng sức...) thì để tới lúc hạ màn mới hiện
  const inside = new Set(list.map((v) => v.uid)), outside = ev.results.filter((r) => !inside.has(r.uid));
  let left = ev.results.filter((r) => inside.has(r.uid));
  const first = (i) => ev.results.find((r) => r.kind === 'damage' && r.wave === i);
  // blow(i): hiện kết quả của đợt i; không ghi thì hiện hết phần còn lại
  const blow = async (i) => { const now = i === undefined ? left : left.filter((r) => r.wave === i); left = left.filter((r) => !now.includes(r)); if (now.length) await show(now); };
  const open = await [null, unveil, unveilSlabs, unveilSky][unit.evo](scene, unit, ev.name);
  lens(scene).mood(0.35, 0.5);
  const k = makeStage(scene, { me, targets: list, unit, blow, waveView: (i) => list.find((v) => v.uid === first(i)?.uid) });
  k.form();
  const run = SCENES[unit.evo][id](k).catch((e) => console.error('Cảnh tuyệt kỹ lỗi', id, unit.evo, e)); // dựng cảnh xong mới mở màn; cảnh lỗi thì trận vẫn đi tiếp
  await open(); await run; await blow();
  await wait(scene, 380);
  await k.close();
  await show(outside);
}

// Chiêu chủ động của tướng đã tiến hóa: bậc 1 xòe cánh, bậc 2 thêm binh khí bay vòng, bậc 3 thêm cột sáng và vầng hào quang. Trả về hàm để thu lại
export function unfold(scene, me, id, evo) {
  const w = wingImage(scene, me.home.x, me.home.y - 8, 0.36, id, evo);
  if (!w) return () => {};
  const k = w.scaleX;
  w.setDepth(7).setScale(k * 0.1).setAlpha(0);
  scene.tweens.add({ targets: w, scaleX: k, scaleY: k, alpha: 1, duration: 300, ease: 'Back.out' });
  const at = { x: me.home.x, y: me.home.y - 8 }, t = THEMES[id], extra = [], st = { a: 0, r: 20 };
  if (evo > 1) {
    const [key, , color] = EVO_ART[id].wing, n = evo > 2 ? 8 : 5;
    for (let i = 0; i < n; i++) { const o = picture(scene, key, at.x, at.y, 10, 8); o.setScale(92 / o.height); if (color) o.setTint(Number(color.replace('#', '0x'))); extra.push(o); }
    const orbit = [...extra]; scene.tweens.add({ targets: st, r: 148, duration: 320, ease: 'Back.out' });
    scene.tweens.add({ targets: st, a: 40, duration: 8000, onUpdate: () => orbit.forEach((o, i) => { const a = st.a + (i / n) * Math.PI * 2; o.setPosition(at.x + Math.cos(a) * st.r, at.y + Math.sin(a) * st.r).setAngle(a * 57.3 + 90); }) });
    ring(scene, at, EVOLUTION[evo].color, 240, 480, 16); lens(scene).shock(at, 0.35, 420, 420); play('tier.two');
  }
  if (evo > 2) {
    const pillar = scene.add.image(at.x, at.y + 90, 'beam').setOrigin(0.5, 1).setDisplaySize(230, 1100).setTint(EVOLUTION[3].color).setBlendMode('ADD').setDepth(6).setAlpha(0), sun = picture(scene, 'rays', at.x, at.y, 560, 5).setTint(t.colors[1]).setBlendMode('ADD').setAlpha(0);
    extra.push(pillar, sun); scene.tweens.add({ targets: [pillar, sun], alpha: 0.75, duration: 240 }); scene.tweens.add({ targets: sun, angle: 200, duration: 5000 }); burst(scene, at, [EVOLUTION[3].color, ...t.colors], 34, 1.6); lens(scene).kick(0.05, at);
  }
  return () => { scene.tweens.killTweensOf([w, st, ...extra]); fadeOut(scene, [w, ...extra], 260); };
}
