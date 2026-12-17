// Một tướng trên sân, hiển thị dạng thẻ bài kèm thanh máu và năng lượng.
import { COLOR, FONT, FOOT, HEAD } from '../config.js';
import { STATUS } from '../effects/statusEffects.js';
import { play } from '../audio/sound.js';
import { THEMES } from '../animations/spectacle.js';
import { EVOLUTION } from '../champions/evolution.js';
import { card } from './Card.js';
import { wingImage } from './skin.js';
import { StatusLayer } from './statusLook.js';

const SIZE = 138, BAR = 124, ASH = 0xb0a4ac;

const LANE_X = [140, 360, 580];
// Máy dài thì các hàng giãn ra, tâm sân vẫn ở y = 558
const ROW_Y = { enemy: { back: 214 + HEAD * 0.85, front: 412 + HEAD * 0.5 }, ally: { front: 704 + FOOT * 0.35, back: 902 + FOOT * 0.75 } };

export class UnitView {
  // ash: địch là bóng tro (đi ải), hay là đội của người khác (đấu trường)
  constructor(scene, unit, ash = true) {
    const { fused } = unit.champ, W = fused ? 158 : SIZE, x = LANE_X[unit.lane], y = ROW_Y[unit.side][unit.row], mine = unit.side === 'ally';
    this.scene = scene;
    this.uid = unit.uid;
    this.heroId = unit.champ.id; this.heroName = unit.champ.name;
    this.side = unit.side;
    this.home = { x, y };
    this.dir = mine ? -1 : 1; // hướng tiến: ta đánh lên, địch đánh xuống
    this.color = fused ? EVOLUTION[unit.evo].color : THEMES[unit.champ.id].colors[0];
    this.base = mine || !ash ? null : ASH; // bóng tro thì ngả xám
    this.root = scene.add.container(x, y).setDepth(y);
    this.aura = scene.add.image(0, 0, 'glow').setDisplaySize(330, 350).setTint(this.color).setBlendMode('ADD').setVisible(false);
    scene.tweens.add({ targets: this.aura, alpha: { from: 1, to: 0.5 }, duration: 480, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.card = card(scene, 0, 0, unit.champ, W, { tint: this.base ?? undefined, evo: unit.evo });
    this.evo = unit.evo;
    this.wings = wingImage(scene, 0, 6, fused ? 0.3 : 0.235, unit.champ.id, unit.evo);
    this.sprite = this.card.pic;

    const top = W * 0.61 + 10, back = scene.add.graphics();
    back.fillStyle(COLOR.ink).fillRect(-BAR / 2 - 4, top - 4, BAR + 8, 27).fillStyle(COLOR.bronzeDark).fillRect(-BAR / 2 - 2, top - 2, BAR + 4, 23).fillStyle(COLOR.ink).fillRect(-BAR / 2, top, BAR, 11).fillRect(-BAR / 2, top + 13, BAR, 6);
    const bar = (dy, h, color) => scene.add.rectangle(-BAR / 2, top + dy, BAR, h, color).setOrigin(0);
    this.lag = bar(0, 11, 0xf0d9a0);
    this.hp = bar(0, 11, mine ? COLOR.hpAlly : COLOR.hp);
    this.shield = bar(0, 5, 0xfff6d8); // khiên nằm đè lên nửa trên thanh máu
    this.energy = bar(13, 6, COLOR.energy);
    this.shield.scaleX = this.energy.scaleX = 0;
    this.status = scene.add.text(0, 20, '', { ...FONT.text(18, '#ffffff', true), align: 'center' }).setOrigin(0.5, 1).setStroke('#0d0708', 5);
    this.looks = new StatusLayer(scene);
    if (this.wings) {
      const k = this.wings.scaleX, rim = scene.add.image(0, 0, 'glow').setDisplaySize(270, 300).setTint(EVOLUTION[unit.evo].color).setBlendMode('ADD').setAlpha(0.6);
      this.root.add([rim, this.wings]);
      scene.tweens.add({ targets: this.wings, scaleX: k * 1.06, scaleY: k * 0.95, duration: 1100 + unit.lane * 130, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    this.root.add([this.aura, this.card, this.looks.box, back, this.lag, this.hp, this.shield, this.energy, this.status]);
  }

  // Hợp thể: nhường chỗ cho thẻ mới, không diễn gục ngã
  leave() {
    this.dead = true;
    this.looks.sync([]);
    this.root.setVisible(false);
  }

  get center() { return { x: this.root.x, y: this.root.y - 10 }; }

  restoreTint() {
    this.sprite.clearTint();
    if (this.dead) this.sprite.setTint(0x3a3030);
    else if (this.base) this.sprite.setTint(this.base);
  }

  apply(snap) {
    const s = this.scene, ratio = snap.hp / snap.maxHp;
    s.tweens.add({ targets: this.hp, scaleX: ratio, duration: 120 });
    s.tweens.add({ targets: this.lag, scaleX: ratio, duration: 450, delay: 160 });
    s.tweens.add({ targets: this.shield, scaleX: Math.min(1, snap.shield / snap.maxHp), duration: 120 });
    s.tweens.add({ targets: this.energy, scaleX: snap.energy / 100, duration: 200 });
    this.status.setText(snap.status.map((x) => STATUS[x.id].name + (x.stacks ? ` x${x.stacks}` : '')).join('\n'));
    if (snap.status.length) this.status.setColor(STATUS[snap.status[0].id].color);
    this.looks.sync(snap.alive ? [...snap.status.map((x) => x.id), ...(snap.shield > 0 ? ['shield'] : [])] : []);
    this.aura.setVisible(snap.energy >= 100);
    this.energy.setFillStyle(snap.energy >= 100 ? 0xfff0a0 : COLOR.energy);
    if (!snap.alive && !this.dead) this.crumble();
  }

  // Bị lôi sang hàng khác
  moveTo(row, lane) {
    this.home = { x: LANE_X[lane], y: ROW_Y[this.side][row] };
    this.root.setDepth(this.home.y);
    this.scene.tweens.add({ targets: this.root, x: this.home.x, y: this.home.y, duration: 320, ease: 'Cubic.inOut' });
  }

  // Gục ngã: tấm thẻ vỡ thành mảnh văng đi, phần còn lại cháy thành tro
  crumble() {
    const s = this.scene;
    this.dead = true;
    play('death');
    const p = this.sprite, w = p.width / 4, h = p.height / 4, size = p.displayWidth;
    for (let i = 0; i < 16; i++) {
      const cx = (i % 4) + 0.5, cy = Math.floor(i / 4) + 0.5, dx = cx / 4 - 0.5, dy = cy / 4 - 0.5;
      const o = s.add.image(this.root.x + p.x + dx * size, this.root.y + p.y + dy * size, p.texture.key).setOrigin(cx / 4, cy / 4).setDisplaySize(size, size).setCrop((cx - 0.5) * w, (cy - 0.5) * h, w, h).setDepth(1750);
      if (this.base) o.setTint(this.base);
      const far = 1.6 + Math.random() * 2.6;
      s.tweens.add({ targets: o, x: o.x + dx * size * far, angle: (Math.random() - 0.5) * 500, duration: 800, ease: 'Quad.out' });
      s.tweens.add({ targets: o, y: o.y + dy * size * far - 40 * this.dir + 90, alpha: 0, duration: 800, ease: 'Quad.in', onComplete: () => o.destroy() });
    }
    this.restoreTint();
    const ash = s.add.particles(this.root.x, this.root.y, 'spark', { x: { min: -60, max: 60 }, y: { min: -70, max: 70 }, speedY: { min: -120, max: -30 }, lifespan: 900, scale: { start: 0.7, end: 0 }, tint: 0xff8a4c, blendMode: 'ADD', emitting: false }).setDepth(1500);
    ash.explode(36);
    s.time.delayedCall(1000, () => ash.destroy());
    s.tweens.add({ targets: this.root, alpha: 0, angle: this.dir * -8, scale: 0.85, duration: 260, ease: 'Quad.in' });
  }
}
