// Một tướng trên sân, hiển thị dạng thẻ bài kèm thanh máu và năng lượng.
import { COLOR, FONT, FOOT, HEAD } from '../config.js';
import { STATUS } from '../effects/statusEffects.js';
import { play } from '../audio/sound.js';
import { THEMES } from '../animations/spectacle.js';
import { EVOLUTION } from '../champions/evolution.js';
import { FIELD, fieldCard } from './Card.js';
import { wingImage } from './skin.js';
import { StatusLayer } from './statusLook.js';

const ASH = 0xb0a4ac, BAR = FIELD.bar;

const LANE_X = [122, 360, 598];
// Máy dài thì các hàng giãn ra, tâm sân vẫn ở y = 558
const rows = (a, b, c, d) => ({ enemy: { back: a + HEAD * 0.85, front: b + HEAD * 0.5 }, ally: { front: c + FOOT * 0.35, back: d + FOOT * 0.75 } });
// Lá bài phóng to bao nhiêu. tight: màn Xem Chiêu có khung chữ to nên bài nhỏ hơn chút. STAGE: lúc lên sân khấu của tuyệt kỹ, bài xếp sát nhau
const ROOMY = { k: 1.42, y: rows(226, 470, 746, 990) }, TIGHT = { k: 1.29, y: rows(218, 440, 674, 896) }, STAGE = 1.2;

export class UnitView {
  // ash: địch là bóng tro (đi ải), hay là đội của người khác (đấu trường)
  constructor(scene, unit, ash = true) {
    const { fused } = unit.champ, plan = this.plan = scene.tight ? TIGHT : ROOMY, x = LANE_X[unit.lane], y = plan.y[unit.side][unit.row], mine = unit.side === 'ally';
    this.scene = scene;
    this.uid = unit.uid;
    this.heroId = unit.champ.id; this.heroName = unit.champ.name;
    this.side = unit.side;
    this.home = { x, y };
    this.dir = mine ? -1 : 1; // hướng tiến: ta đánh lên, địch đánh xuống
    this.color = fused ? EVOLUTION[unit.evo].color : THEMES[unit.champ.id].colors[0];
    this.base = mine || !ash ? null : ASH; // bóng tro thì ngả xám
    this.root = scene.add.container(x, y).setDepth(y);
    this.aura = scene.add.image(0, 0, 'glow').setDisplaySize(250, 280).setTint(this.color).setBlendMode('ADD').setVisible(false);
    scene.tweens.add({ targets: this.aura, alpha: { from: 1, to: 0.5 }, duration: 480, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.size = plan.k * (fused ? 1.08 : 1); // người hợp thể to hơn một chút
    this.body = scene.add.container().setScale(this.size);
    this.card = fieldCard(scene, unit.champ, { tint: this.base ?? undefined, evo: unit.evo });
    this.evo = unit.evo;
    this.wings = wingImage(scene, 0, 6, fused ? 0.23 : 0.2, unit.champ.id, unit.evo);
    this.sprite = this.card.pic;

    const bar = (y0, h, color) => scene.add.rectangle(-BAR / 2, y0, BAR, h, color).setOrigin(0);
    this.lag = bar(FIELD.hp, 11, 0xf0d9a0);
    this.hp = bar(FIELD.hp, 11, mine ? COLOR.hpAlly : COLOR.hp);
    this.shield = bar(FIELD.hp, 5, 0xfff6d8); // khiên nằm đè lên nửa trên thanh máu
    this.energy = bar(FIELD.energy, 6, COLOR.energy);
    this.shield.scaleX = this.energy.scaleX = 0;
    this.status = scene.add.text(0, 26, '', { ...FONT.text(15, '#ffffff', true), align: 'center' }).setResolution(1.5).setOrigin(0.5, 1).setStroke('#0d0708', 5);
    this.looks = new StatusLayer(scene);
    if (this.wings) {
      const k = this.wings.scaleX, rim = scene.add.image(0, 0, 'glow').setDisplaySize(230, 260).setTint(EVOLUTION[unit.evo].color).setBlendMode('ADD').setAlpha(0.6);
      this.body.add([rim, this.wings]);
      scene.tweens.add({ targets: this.wings, scaleX: k * 1.06, scaleY: k * 0.95, duration: 1100 + unit.lane * 130, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
    // Thanh máu nằm trong lá bài, nên bài nghiêng hay nảy thì chúng nghiêng theo
    this.card.add([this.lag, this.hp, this.shield, this.energy]);
    this.body.add([this.aura, this.card, this.looks.box, this.status]);
    this.root.add(this.body);
  }

  onStage(on) { this.staged = on; this.body.setScale(on ? STAGE : this.size); }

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
    this.home = { x: LANE_X[lane], y: this.plan.y[this.side][row] };
    this.root.setDepth(this.home.y);
    this.scene.tweens.add({ targets: this.root, x: this.home.x, y: this.home.y, duration: 320, ease: 'Cubic.inOut' });
  }

  // Gục ngã: tấm thẻ vỡ thành mảnh văng đi, phần còn lại cháy thành tro
  crumble() {
    const s = this.scene;
    this.dead = true;
    play('death');
    const p = this.sprite, k = this.body.scaleX, w = p.width / 4, h = p.height / 4, size = p.displayWidth * k;
    for (let i = 0; i < 16; i++) {
      const cx = (i % 4) + 0.5, cy = Math.floor(i / 4) + 0.5, dx = cx / 4 - 0.5, dy = cy / 4 - 0.5;
      const o = s.add.image(this.root.x + p.x * k + dx * size, this.root.y + p.y * k + dy * size, p.texture.key).setOrigin(cx / 4, cy / 4).setDisplaySize(size, size).setCrop((cx - 0.5) * w, (cy - 0.5) * h, w, h).setDepth(1750);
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
