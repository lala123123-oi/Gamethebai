// Boss rồng chín đầu trên sân. Có cùng các trường với UnitView (root, card, sprite, center, apply...) nên mọi chiêu của tướng dùng được,
// còn con rồng là một khối riêng (beast) chạy theo root: thẻ bị hất, xoay thì rồng chỉ khựng nhẹ chứ không bay như thẻ.
import { COLOR, FONT, HEAD } from '../config.js';
import { STATUS } from '../effects/statusEffects.js';
import { play } from '../audio/sound.js';
import { THEMES } from '../animations/spectacle.js';
import { burst, flash, glow, ring, slash } from '../animations/fx.js';
import { lens } from '../animations/camera.js';
import { StatusLayer } from './statusLook.js';
import { bodySvg, bossBackground, bossPortrait, chinSvg, faceSvg, headSvg, jawSvg, neckSvg } from '../assets/bossArt.js';
import { uri } from './skin.js';

export function queueBoss(scene) {
  for (const [key, make] of Object.entries({ 'boss-head': headSvg, 'boss-jaw': jawSvg, 'boss-face': faceSvg, 'boss-chin': chinSvg, 'boss-neck': neckSvg, 'boss-body': bodySvg, 'portrait-cuuthu': bossPortrait, 'bg-boss': bossBackground })) {
    if (!scene.textures.exists(key)) scene.load.image(key, uri(make()));
  }
}

// Chỗ nối cổ của từng đầu, tính từ tâm rồng: [x, y, cỡ, độ chúc xuống, chân cổ x, chân cổ y]. Đầu giữa nhìn thẳng
const LEFT = [[-104, -138, 0.5, -4, -70, 60], [-190, -58, 0.54, 6, -130, 80], [-118, 18, 0.6, 14, -60, 90], [-196, 112, 0.64, 22, -170, 110]];
const SPOTS = [...LEFT, [0, -34, 0.64, 0, 0, 90], ...LEFT.map(([x, y, k, a, bx, by]) => [-x, y, k, a, -bx, by])];
const CUT_ORDER = [0, 5, 3, 8, 1, 6, 2, 7, 4], SEGS = 9, MID = 4, WIDE = 690;

export class BossView {
  constructor(scene, unit, level, y = 336 + HEAD * 0.45) {
    const x = 360, color = THEMES[unit.champ.id].colors[0];
    Object.assign(this, { scene, uid: unit.uid, side: unit.side, home: { x, y }, dir: 1, color, base: null, evo: 0, isBoss: true, staged: false, time: Math.random() * 9, rise: 0 });
    this.beast = scene.add.container(x, y);
    this.body = scene.add.image(0, 96, 'boss-body').setScale(0.8);
    this.core = scene.add.image(0, 96 - 0.8 * -70, 'glow').setTint(0xff9a2a).setBlendMode('ADD').setDisplaySize(190, 190);
    this.heads = SPOTS.map(([hx, hy, k, tilt, bx, by], i) => this.makeHead(i, hx, hy, k, tilt, bx, by));
    const byDepth = [0, 5, 1, 6, 2, 7].map((i) => this.heads[i]);
    this.beast.add([...byDepth.flatMap((h) => [...h.neck, h.box]), ...this.heads[MID].neck, this.body, this.core, ...[3, 8, MID].flatMap((i) => (i === MID ? [this.heads[i].box] : [...this.heads[i].neck, this.heads[i].box]))]);

    // Thẻ giả: vô hình, chỉ để hiệu ứng của tướng có chỗ bám
    this.root = scene.add.container(x, y).setDepth(y);
    this.card = scene.add.container();
    this.sprite = scene.add.image(0, 0, 'portrait-cuuthu').setDisplaySize(116, 116).setVisible(false);
    this.card.add(this.sprite);
    this.aura = scene.add.image(0, 0, 'glow').setDisplaySize(760, 620).setTint(color).setBlendMode('ADD').setAlpha(0.5).setVisible(false);
    this.looks = new StatusLayer(scene); this.looks.box.setPosition(0, -30).setScale(2);
    this.root.add([this.aura, this.card, this.looks.box]);
    this.smoke = scene.add.particles(x, y + 170, 'spark', { x: { min: -280, max: 280 }, speedY: { min: -150, max: -50 }, lifespan: 1800, frequency: 55, scale: { start: 1.1, end: 0 }, tint: [0xff5a1a, 0xffb040, 0x6a5a5a], blendMode: 'ADD' }).setDepth(y + 1);
    this.makeBar(level, unit.champ);
    const step = (_, ms) => this.step(ms * (scene.tweens.timeScale || 1));
    scene.events.on('update', step);
    scene.events.once('shutdown', () => scene.events.off('update', step));
    this.step(0);
  }

  makeHead(i, x, y, k, tilt, bx, by) {
    const s = this.scene, mid = i === MID, side = i < MID ? 1 : -1, box = s.add.container();
    const jaw = mid ? s.add.image(0, 0, 'boss-chin').setOrigin(0.5, 0.52) : s.add.image(-56, 18, 'boss-jaw').setOrigin(0.6, 0.738), skull = mid ? s.add.image(0, 0, 'boss-face').setOrigin(0.5, 0.52) : s.add.image(0, 0, 'boss-head').setOrigin(0.755, 0.669);
    const maw = s.add.image(mid ? 0 : -110, mid ? 96 : 26, 'glow').setTint(0xff7a1a).setBlendMode('ADD').setDisplaySize(170, 120).setAlpha(0);
    box.add([jaw, maw, skull]).setScale(k * side, k);
    const neck = Array.from({ length: SEGS }, (_, n) => s.add.image(0, 0, 'boss-neck').setScale((mid ? 1 : 0.92) * k * 1.5 * (1.15 - 0.45 * (n / SEGS))));
    return { i, mid, side, x, y, k, tilt, bx, by, box, jaw, skull, maw, neck, open: 0, dx: 0, dy: 0, turn: 0, len: 1, gone: false, beat: i * 1.7 };
  }

  makeBar(level, champ) {
    const s = this.scene, y = 108 + HEAD, x = (720 - WIDE) / 2, g = s.add.graphics(), box = this.hud = s.add.container(0, 0).setDepth(2390);
    g.fillStyle(COLOR.ink, 0.85).fillRect(0, y - 14, 720, 78).fillStyle(COLOR.bronzeDark).fillRect(x - 4, y + 20, WIDE + 8, 34).fillStyle(0x1a0a0a).fillRect(x, y + 24, WIDE, 18).fillRect(x, y + 45, WIDE, 6);
    const bar = (dy, h, tint) => s.add.rectangle(x, y + dy, WIDE, h, tint).setOrigin(0);
    this.lag = bar(24, 18, 0xf0d9a0); this.hp = bar(24, 18, 0xd8341a); this.shield = bar(24, 8, 0xfff6d8); this.energy = bar(45, 6, COLOR.energy);
    this.shield.scaleX = 0; this.energy.scaleX = 0.25;
    const marks = s.add.graphics().fillStyle(0x0d0708);
    for (let i = 1; i < 9; i++) marks.fillRect(x + (WIDE * i) / 9 - 2, y + 22, 4, 22);
    this.status = s.add.text(706, y + 4, '', { ...FONT.text(18, '#ffffff', true), align: 'right' }).setOrigin(1, 0.5).setStroke('#0d0708', 5);
    box.add([g, this.lag, this.hp, this.shield, this.energy, marks, s.add.text(x, y + 4, `${champ.name}, cấp ${level}`, FONT.title(26, '#ffd0a0')).setOrigin(0, 0.5), this.status]);
  }

  /* ---------- Cử động ---------- */
  step(ms) {
    if (this.over) return;
    this.time += ms / 1000;
    const b = this.beast, r = this.root, k = this.staged ? 0.72 : 1, f = this.staged ? 1 : 0.25, t = this.time;
    b.setPosition(this.home.x + (r.x - this.home.x) * f + this.card.x * 0.2, this.home.y + (r.y - this.home.y) * f + this.card.y * 0.2).setAlpha(r.alpha).setDepth(r.depth - 0.5).setAngle(r.angle * 0.15);
    b.setScale(this.staged ? r.scaleX * k : 1 + (r.scaleX - 1) * 0.3).setVisible(r.visible);
    this.body.setScale(0.8 + Math.sin(t * 1.3) * 0.006, 0.8 + Math.sin(t * 1.3) * 0.016);
    this.core.setAlpha(0.55 + 0.35 * Math.sin(t * 2.6));
    for (const h of this.heads) this.pose(h, t);
  }
  pose(h, t) {
    const sway = Math.sin(t * 1.1 + h.beat), bob = Math.sin(t * 1.7 + h.beat * 1.3), hx = h.x + h.dx + sway * (h.mid ? 7 : 11), hy = h.y + h.dy + bob * 8 - this.rise * (h.mid ? 24 : 34);
    const ex = h.bx + (hx - h.bx) * h.len, ey = h.by + (hy - h.by) * h.len, side = h.mid ? 0 : h.side;
    // Cổ là đường cong: từ thân vươn lên rồi gập về phía đầu
    const c1 = { x: h.bx - side * 20 * h.len, y: h.by - 120 * h.len }, c2 = h.mid ? { x: ex, y: ey + 60 } : { x: ex + side * 120 * h.len, y: ey - 20 * h.len };
    const at = (u) => { const v = 1 - u, p = (a, b, c, d) => v * v * v * a + 3 * v * v * u * b + 3 * v * u * u * c + u * u * u * d; return { x: p(h.bx, c1.x, c2.x, ex), y: p(h.by, c1.y, c2.y, ey) }; };
    let last = at(0);
    h.neck.forEach((o, n) => { const q = at((n + 0.9) / SEGS); o.setPosition(q.x, q.y).setRotation(Math.atan2(q.y - last.y, q.x - last.x) + Math.PI / 2); last = q; });
    if (h.gone) { h.fire?.setPosition(ex, ey); return; }
    h.box.setPosition(ex, ey).setAngle(h.mid ? sway * 2.5 + h.turn : h.side * -(h.tilt + h.turn) + sway * 3);
    if (h.mid) h.jaw.setY(h.open * 34 + (bob + 1) * 3); else h.jaw.setAngle(-(h.open * 34 + (bob + 1) * 2));
    h.maw.setAlpha(h.open);
  }
  // Hệ tọa độ sân của một điểm ngay miệng đầu h
  mouth(h) { const b = this.beast, x = h.box.x - (h.mid ? 0 : h.side * 125 * h.k), y = h.box.y + (h.mid ? 70 : 30) * h.k; return { x: b.x + x * b.scaleX, y: b.y + y * b.scaleY }; }
  get alive() { return this.heads.filter((h) => !h.gone); }
  get center() { const r = this.root; return { x: r.x, y: r.y - (this.staged ? 20 : 60) }; }
  // Mỗi đòn trúng vào một đầu khác nhau
  aim() { const list = this.alive; this.struck = list[Math.floor(Math.random() * list.length)] ?? this.heads[MID]; const b = this.beast, h = this.struck; return { x: b.x + (h.box.x - (h.mid ? 0 : h.side * 80 * h.k)) * b.scaleX, y: b.y + h.box.y * b.scaleY }; }
  react(crit) {
    const h = this.struck;
    if (!h || h.gone) return;
    for (const o of [h.skull, h.jaw]) { o.setTintFill(0xffe0b0); this.scene.time.delayedCall(70, () => o.clearTint()); }
    this.scene.tweens.add({ targets: h, dy: -(crit ? 34 : 18), dx: (h.side * (crit ? 24 : 12)) * (h.mid ? 0 : 1), turn: crit ? -20 : -10, open: 0.8, duration: 80, yoyo: true, ease: 'Quad.out', onComplete: () => Object.assign(h, { dx: 0, dy: 0, turn: 0, open: 0 }) });
  }
  onStage(on) { this.staged = on; this.hud.setVisible(!on); this.smoke.setVisible(!on); }
  restoreTint() { this.sprite.clearTint(); }
  moveTo() {}

  /* ---------- Máu và chém đầu ---------- */
  apply(snap) {
    const s = this.scene, ratio = snap.hp / snap.maxHp, left = Math.ceil(ratio * 9);
    s.tweens.add({ targets: this.hp, scaleX: ratio, duration: 120 });
    s.tweens.add({ targets: this.lag, scaleX: ratio, duration: 450, delay: 160 });
    s.tweens.add({ targets: this.shield, scaleX: Math.min(1, snap.shield / snap.maxHp), duration: 120 });
    s.tweens.add({ targets: this.energy, scaleX: snap.energy / 100, duration: 200 });
    this.status.setText(snap.status.map((x) => STATUS[x.id].name + (x.stacks ? ` x${x.stacks}` : '')).slice(0, 4).join(', '));
    if (snap.status.length) this.status.setColor(STATUS[snap.status[0].id].color);
    this.looks.sync(snap.alive ? snap.status.map((x) => x.id) : []);
    this.looks.box.list.forEach((o) => { if (o.type === 'Rectangle') o.setVisible(false); }); // mảng màu phủ chỉ hợp với thẻ
    this.aura.setVisible(snap.alive && snap.energy >= 100);
    const drop = this.alive.length - left;
    for (let n = 0; n < drop; n++) this.sever(this.heads[CUT_ORDER.find((i) => !this.heads[i].gone)], n * 130);
    if (!snap.alive && !this.dead) this.crumble();
  }
  // Một đầu bị chém: vệt chém ngang cổ, đầu văng ra rồi tan thành tro, khúc cổ còn lại rụt xuống và bốc cháy
  sever(h, delay = 0) {
    const s = this.scene, b = this.beast, k = b.scaleX;
    h.gone = true;
    const p = { x: b.x + h.box.x * k, y: b.y + h.box.y * k }, far = h.mid ? 0 : -h.side;
    s.time.delayedCall(delay, () => {
      play('cuuthu.sever');
      slash(s, p, h.mid ? 12 : h.side * 62, 0xfff0c0, { size: 420, bow: 50, width: 34, dur: 260 });
      flash(s, 0xffa040, 0.3, 160); burst(s, p, [0xff5a1a, 0xffd060, 0xffffff], 34, 1.6); ring(s, p, 0xff8a2a, 190, 420, 14);
      lens(s).shock(p, 0.6, 460, 460).hold(90);
      b.remove(h.box); h.box.setPosition(p.x, p.y).setScale(h.box.scaleX * k, h.box.scaleY * k).setDepth(1755); s.add.existing(h.box);
      h.jaw.setAngle(h.mid ? 0 : -36); h.maw.setAlpha(0);
      s.tweens.add({ targets: h.box, x: p.x + far * 130 + (h.mid ? 20 : 0), duration: 760, ease: 'Quad.out' });
      s.tweens.add({ targets: h.box, y: { value: p.y - 90, duration: 280, ease: 'Quad.out' }, angle: { value: (h.mid ? 40 : far * 210), duration: 760 } });
      s.tweens.add({ targets: h.box, y: p.y + 190, delay: 280, duration: 480, ease: 'Quad.in' });
      s.tweens.add({ targets: h.box, alpha: 0, delay: 520, duration: 260, onComplete: () => { burst(s, h.box, [0x8a7a7a, 0xff7a2a], 26, 1.3); h.box.destroy(); } });
      s.tweens.add({ targets: h, len: h.mid ? 0.3 : 0.42, duration: 520, ease: 'Back.in' });
      h.neck.forEach((o, n) => { if (n > 4) s.tweens.add({ targets: o, alpha: 0, delay: 120, duration: 260 }); else o.setTint(0x8a7a7a); });
      h.fire = s.add.particles(0, 0, 'fx-flame', { speedY: { min: -120, max: -50 }, speedX: { min: -20, max: 20 }, lifespan: 480, frequency: 70, scale: { start: 0.42, end: 0 }, tint: [0xff5a1a, 0xffb040], blendMode: 'ADD' });
      b.add(h.fire);
    });
  }
  crumble() {
    const s = this.scene, b = this.beast;
    this.dead = true;
    play('cuuthu.fall');
    this.smoke.stop();
    for (let i = 0; i < 9; i++) s.time.delayedCall(160 + i * 110, () => { const at = { x: this.home.x + (Math.random() - 0.5) * 480, y: this.home.y + (Math.random() - 0.3) * 260 }; burst(s, at, [0xff5a1a, 0xffd060], 26, 1.6); glow(s, at, 0xff8a2a, 360, 420, 1570); s.cameras.main.shake(120, 0.01); });
    s.tweens.add({ targets: b.list.filter((o) => o.setTint), alpha: 0, delay: 700, duration: 700 });
    s.time.delayedCall(1200, () => { flash(s, 0xffe0a0, 0.8, 500); ring(s, this.home, 0xffd060, 620, 800, 40); lens(s).shock(this.home, 1, 900, 900); });
    s.time.delayedCall(1500, () => { this.over = true; b.setVisible(false); this.hud.setVisible(false); });
  }
}
