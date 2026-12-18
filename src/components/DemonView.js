// Huyết Ma Giáo Chủ trên sân (sự kiện Ma Giáo Xâm Lấn). Cùng các trường với UnitView và BossView (root, card, sprite, center, apply...) nên chiêu của tướng dùng được.
// Người là tranh sảnh chờ vẽ to, sau lưng vòng huyết kiếm xoay chậm. Thanh máu chia mười tầng ma công: phá tầng nào thì tầng đó vỡ.
import { COLOR, FONT, HEAD } from '../config.js';
import { STATUS } from '../effects/statusEffects.js';
import { play } from '../audio/sound.js';
import { burst, flash, glow, ring, slash } from '../animations/fx.js';
import { lens } from '../animations/camera.js';
import { StatusLayer } from './statusLook.js';
import { artUrl } from '../assets/artFiles.js';
import { uri } from './skin.js';
import { LAYERS, layerHp, layerMark, layersBroken } from '../progress/modes.js';

// Một thanh huyết kiếm nhỏ, mũi chĩa lên
const BLADE = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="160" viewBox="0 0 40 160"><path d="M20 2L27 22L25 120H15L13 22z" fill="#ff3a4a" stroke="#1a0408" stroke-width="3"/><path d="M20 2L27 22L25 120H20z" fill="#8a0a1e"/><path d="M20 10V116" stroke="#ffe0e0" stroke-width="2" opacity=".8"/><path d="M4 120L20 114L36 120L32 130H8z" fill="#e0b050" stroke="#1a0408" stroke-width="3"/><path d="M15 130H25V156H15z" fill="#3a0410" stroke="#1a0408" stroke-width="3"/></svg>`;
export function queueDemon(scene) {
  for (const [key, url] of [['lobby-huyetma', artUrl('huyetma', 'lobby_model')], ['portrait-huyetma', artUrl('huyetma', 'card_avatar')], ['ult-huyetma', artUrl('huyetma', 'ultimate_art')], ['demon-blade', uri(BLADE)]]) if (!scene.textures.exists(key)) scene.load.image(key, url);
}

const TALL = 470, ORBIT = 9, WIDE = 690;
export class DemonView {
  // run: { force, before }: sức đợt và sát thương đã gây trước trận này, để biết đang ở tầng nào
  constructor(scene, unit, run, y = 366 + HEAD * 0.45) {
    const x = 360, color = 0xff1a3a;
    Object.assign(this, { scene, uid: unit.uid, side: unit.side, home: { x, y }, dir: 1, color, base: null, evo: 0, isBoss: true, staged: false, time: 0, run, kick: 0 });
    this.max = unit.champ.stats.hp;
    this.broken = layersBroken(run.force, run.before);
    // Hình: trăng máu, vòng kiếm, người. Đứng trên chân ở dưới cùng
    this.body = scene.add.container(x, y);
    this.moon = scene.add.image(0, -10, 'glow').setTint(0xc8102a).setBlendMode('ADD').setDisplaySize(620, 620).setAlpha(0.55);
    this.blades = Array.from({ length: ORBIT }, (_, i) => scene.add.image(0, 0, 'demon-blade').setScale(0.62).setData('a', (i / ORBIT) * Math.PI * 2));
    this.man = scene.add.image(0, 282, 'lobby-huyetma').setOrigin(0.5, 1);
    this.man.setDisplaySize((TALL * this.man.frame.width) / this.man.frame.height, TALL);
    this.k = this.man.scaleY;
    this.body.add([this.moon, ...this.blades, this.man]);

    // Thẻ giả: vô hình, chỉ để hiệu ứng của tướng có chỗ bám
    this.root = scene.add.container(x, y).setDepth(y);
    this.card = scene.add.container();
    this.sprite = scene.add.image(0, 0, 'portrait-huyetma').setDisplaySize(116, 116).setVisible(false);
    this.card.add(this.sprite);
    this.aura = scene.add.image(0, 0, 'glow').setDisplaySize(700, 640).setTint(color).setBlendMode('ADD').setAlpha(0.45).setVisible(false);
    this.looks = new StatusLayer(scene); this.looks.box.setPosition(0, -30).setScale(2);
    this.root.add([this.aura, this.card, this.looks.box]);
    this.mist = scene.add.particles(x, y + 250, 'spark', { x: { min: -260, max: 260 }, speedY: { min: -170, max: -60 }, lifespan: 1700, frequency: 60, scale: { start: 1, end: 0 }, tint: [0xff1a3a, 0xff7a8a, 0x5a0818], blendMode: 'ADD' }).setDepth(y + 1);
    this.makeBar(unit.champ);
    const step = (_, ms) => this.step(ms * (scene.tweens.timeScale || 1));
    scene.events.on('update', step);
    scene.events.once('shutdown', () => scene.events.off('update', step));
    this.step(0);
  }

  makeBar(champ) {
    const s = this.scene, y = 108 + HEAD, x = (720 - WIDE) / 2, g = s.add.graphics(), box = this.hud = s.add.container(0, 0).setDepth(2390);
    g.fillStyle(COLOR.ink, 0.85).fillRect(0, y - 14, 720, 84).fillStyle(COLOR.bronzeDark).fillRect(x - 4, y + 20, WIDE + 8, 30).fillStyle(0x1a0a0a).fillRect(x, y + 24, WIDE, 18).fillRect(x, y + 45, WIDE, 4);
    const bar = (dy, h, tint) => s.add.rectangle(x, y + dy, WIDE, h, tint).setOrigin(0);
    this.lag = bar(24, 18, 0xf0d9a0); this.hp = bar(24, 18, 0xc8102a); this.shield = bar(24, 8, 0xfff6d8); this.energy = bar(45, 4, COLOR.energy);
    this.shield.scaleX = 0; this.energy.scaleX = 0.25;
    this.pips = s.add.graphics();
    this.layerText = s.add.text(x + WIDE, y + 4, '', FONT.text(19, '#ffb0b8', true)).setOrigin(1, 0.5).setStroke('#0d0708', 5);
    this.status = s.add.text(706, y + 62, '', { ...FONT.text(17, '#ffffff', true), align: 'right' }).setOrigin(1, 0.5).setStroke('#0d0708', 5);
    box.add([g, this.lag, this.hp, this.shield, this.energy, this.pips, s.add.text(x, y + 4, champ.name, FONT.title(26, '#ffb0b8')).setOrigin(0, 0.5), this.layerText, this.status]);
    this.drawLayers(this.run.before, true);
  }
  // Mười ô tầng dưới thanh máu: tầng đã phá tối và nứt, tầng đang đánh sáng
  drawLayers(dealt, instant) {
    const { force } = this.run, n = Math.min(LAYERS, layersBroken(force, dealt)), x0 = (720 - WIDE) / 2, y = 108 + HEAD + 58, w = 30, gap = 6, g = this.pips.clear();
    for (let i = 0; i < LAYERS; i++) {
      const x = x0 + i * (w + gap), done = i < n, now = i === n;
      g.fillStyle(COLOR.ink).fillRect(x - 2, y - 2, w + 4, 12).fillStyle(done ? 0x3a1018 : now ? 0xff3a4a : 0x6a1a26).fillRect(x, y, w, 8);
      if (done) g.lineStyle(2, 0xff8a8a, 0.7).lineBetween(x + 6, y, x + 14, y + 8).lineBetween(x + 14, y + 8, x + 22, y);
    }
    const left = n >= LAYERS ? 0 : (layerMark(force, n + 1) - dealt) / layerHp(force, n), s = this.scene;
    this.layerText.setText(n >= LAYERS ? 'Đã phá hết mười tầng' : `Tầng ma công ${n + 1}/${LAYERS}`);
    if (instant) { this.hp.scaleX = this.lag.scaleX = left; return; }
    s.tweens.add({ targets: this.hp, scaleX: left, duration: 120 });
    s.tweens.add({ targets: this.lag, scaleX: left, duration: 450, delay: 160 });
  }

  /* ---------- Cử động ---------- */
  step(ms) {
    if (this.over) return;
    this.time += ms / 1000;
    const b = this.body, r = this.root, t = this.time, f = this.staged ? 1 : 0.25;
    b.setPosition(this.home.x + (r.x - this.home.x) * f + this.card.x * 0.2, this.home.y + (r.y - this.home.y) * f + this.card.y * 0.2 - this.kick).setAlpha(r.alpha).setDepth(r.depth - 0.5).setAngle(r.angle * 0.15);
    b.setScale(this.staged ? r.scaleX * 0.72 : 1 + (r.scaleX - 1) * 0.3).setVisible(r.visible);
    this.man.setScale(this.k * (1 + Math.sin(t * 1.2) * 0.006), this.k * (1 + Math.sin(t * 1.2) * 0.014));
    this.moon.setAlpha(0.45 + 0.15 * Math.sin(t * 1.7));
    // Vòng kiếm: elip nghiêng sau lưng, kiếm phía trước vòng thì sáng hơn
    for (const o of this.blades) {
      const a = o.getData('a') + t * 0.45, cx = Math.cos(a), sy = Math.sin(a);
      o.setPosition(cx * 240, -96 + sy * 64).setRotation(Math.atan2(sy * 70, cx * 250) + Math.PI / 2).setAlpha(0.55 + 0.35 * (sy + 1) / 2).setScale(0.5 + 0.18 * (sy + 1) / 2);
    }
  }
  get alive() { return [this]; }
  get center() { const r = this.root; return { x: r.x, y: r.y - (this.staged ? 20 : 60) }; }
  // Mỗi đòn trúng một chỗ khác nhau trên người
  aim() { const b = this.body, s = b.scaleY; return { x: b.x + (Math.random() - 0.5) * 170 * s, y: b.y + (-120 + Math.random() * 260) * s }; }
  react(crit) {
    const s = this.scene;
    this.man.setTintFill(0xffd0d4); s.time.delayedCall(70, () => this.man.clearTint());
    s.tweens.add({ targets: this, kick: crit ? -22 : -10, duration: 70, yoyo: true, ease: 'Quad.out' });
  }
  onStage(on) { this.staged = on; this.hud.setVisible(!on); this.mist.setVisible(!on); }
  restoreTint() { this.sprite.clearTint(); }
  moveTo() {}

  /* ---------- Máu và phá tầng ---------- */
  apply(snap) {
    const s = this.scene, dealt = this.run.before + (this.max - snap.hp), n = layersBroken(this.run.force, dealt);
    this.drawLayers(dealt);
    s.tweens.add({ targets: this.shield, scaleX: Math.min(1, snap.shield / layerHp(this.run.force, Math.min(n, LAYERS - 1))), duration: 120 });
    s.tweens.add({ targets: this.energy, scaleX: snap.energy / 100, duration: 200 });
    this.status.setText(snap.status.map((x) => STATUS[x.id].name + (x.stacks ? ` x${x.stacks}` : '')).slice(0, 4).join(', '));
    if (snap.status.length) this.status.setColor(STATUS[snap.status[0].id].color);
    this.looks.sync(snap.alive ? snap.status.map((x) => x.id) : []);
    this.looks.box.list.forEach((o) => { if (o.type === 'Rectangle') o.setVisible(false); });
    this.aura.setVisible(snap.alive && snap.energy >= 100);
    for (let i = this.broken; i < n; i++) this.shatter((i - this.broken) * 160);
    this.broken = n;
    if (!snap.alive && !this.dead) this.crumble();
  }
  // Một tầng vỡ: vòng ấn đỏ hiện quanh người rồi nứt ra thành mảnh, kiếm sau lưng giật mạnh
  shatter(delay = 0) {
    const s = this.scene, c = { x: this.body.x, y: this.body.y - 120 };
    s.time.delayedCall(delay, () => {
      play('huyetma.break');
      const seal = s.add.graphics({ x: c.x, y: c.y }).setDepth(1760).setBlendMode('ADD');
      for (const [r, w] of [[230, 8], [200, 4], [170, 3]]) seal.lineStyle(w, 0xff3a4a, 0.9).strokeCircle(0, 0, r);
      for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; seal.lineStyle(3, 0xffc0c8).lineBetween(Math.cos(a) * 170, Math.sin(a) * 170, Math.cos(a) * 230, Math.sin(a) * 230); }
      seal.setScale(0.6).setAlpha(0);
      s.tweens.add({ targets: seal, scale: 1, alpha: 1, duration: 140, ease: 'Back.out', onComplete: () => {
        flash(s, 0xff4a5a, 0.3, 160); lens(s).shock(c, 0.5, 460, 420).hold(80);
        // Mảnh ấn văng ra
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2 + Math.random() * 0.3, shard = s.add.triangle(c.x + Math.cos(a) * 200, c.y + Math.sin(a) * 200, 0, 0, 22, 6, 4, 26, 0xff5a6a).setDepth(1761).setBlendMode('ADD');
          s.tweens.add({ targets: shard, x: shard.x + Math.cos(a) * 160, y: shard.y + Math.sin(a) * 160 + 60, angle: 200 * (Math.random() - 0.5), alpha: 0, duration: 620, ease: 'Cubic.out', onComplete: () => shard.destroy() });
        }
        burst(s, c, [0xff1a3a, 0xffd0d4], 30, 1.5); ring(s, c, 0xff5a6a, 300, 520, 12);
        s.tweens.add({ targets: seal, alpha: 0, scale: 1.25, duration: 360, onComplete: () => seal.destroy() });
      } });
      for (const o of this.blades) s.tweens.add({ targets: o, scale: 0.9, duration: 90, yoyo: true });
      this.react(true);
    });
  }
  crumble() {
    const s = this.scene;
    this.dead = true;
    play('huyetma.fall');
    this.mist.stop();
    for (let i = 0; i < 8; i++) s.time.delayedCall(160 + i * 120, () => { const at = { x: this.home.x + (Math.random() - 0.5) * 380, y: this.home.y + (Math.random() - 0.6) * 380 }; burst(s, at, [0xff1a3a, 0xffd0d4], 24, 1.5); glow(s, at, 0xff2a3a, 320, 420, 1570); s.cameras.main.shake(110, 0.008); });
    for (const o of this.blades) s.tweens.add({ targets: o, y: o.y + 400, angle: 180, alpha: 0, delay: 300 + Math.random() * 400, duration: 700, ease: 'Quad.in' });
    s.tweens.add({ targets: [this.man, this.moon], alpha: 0, delay: 700, duration: 800 });
    s.time.delayedCall(1200, () => { flash(s, 0xffd0d4, 0.7, 500); ring(s, this.home, 0xff4a5a, 620, 800, 40); lens(s).shock(this.home, 1, 900, 900); slash(s, { x: 360, y: this.home.y - 100 }, -30, 0xffe0e0, { size: 700, width: 40 }); });
    s.time.delayedCall(1500, () => { this.over = true; this.body.setVisible(false); this.hud.setVisible(false); });
  }
}
