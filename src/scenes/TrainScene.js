// Cường Hóa: dùng vàng để tăng cấp từng tướng.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SLACK } from '../config.js';
import { championById, ROLES } from '../champions/champions.js';
import { backdrop, button, notice, panel } from '../components/ui.js';
import { lobbyImage, queueLobby, regalia } from '../components/skin.js';
import { EVOLUTION } from '../champions/evolution.js';
import { navBar, playerBar } from '../components/hud.js';
import { chosenHero, heroRow } from '../components/heroPicker.js';
import { play } from '../audio/sound.js';
import { heroCost, MAX_HERO_LEVEL } from '../progress/items.js';
import { save, canPay, heroLevel, levelUp, evoOf, heroPower, statsOf } from '../progress/save.js';

const ROWS = [['hp', 'Máu'], ['atk', 'Công'], ['mag', 'Phép'], ['def', 'Thủ'], ['mdef', 'Kháng'], ['spd', 'Tốc']];

const GROW = Math.min(132, SLACK * 0.55), GAP = (SLACK - GROW) / 2, A = HEAD + GAP, B = A + GROW, STEP = 46 + GROW / 8;

export class TrainScene extends Phaser.Scene {
  constructor() { super(frame('Train')); }

  preload() { queueLobby(this, chosenHero()); }

  create() {
    backdrop(this, 'bg-home').setTint(0x8a6a5c);
    panel(this, 16, 358 + A, 688, 700 + GROW, { alpha: 0.88 });
    this.box = this.add.container();
    navBar(this);
    this.draw();
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  draw() {
    const b = this.box, id = chosenHero(), c = championById(id), lv = heroLevel(id), full = lv >= MAX_HERO_LEVEL;
    const now = statsOf(id), next = statsOf(id, full ? lv : lv + 1), cost = heroCost(lv);
    b.removeAll(true);
    const text = (x, y, value, style, ox = 0) => { const t = this.add.text(x, y, value, style).setOrigin(ox, 0); b.add(t); return t; };
    b.add(playerBar(this));
    text(360, 104 + HEAD, 'Cường Hóa', FONT.title(54), 0.5);
    heroRow(this, b, 270 + HEAD + GAP / 3, () => this.draw());

    b.add(this.add.image(180, 620 + (A + B) / 2, 'glow').setDisplaySize(360, 520).setTint(ROLES[c.role].color).setAlpha(0.35));
    this.hero = lobbyImage(this, 184, 860 + B, 318, id);
    b.add([regalia(this, this.hero, id).setScale(0.6), this.hero]);
    const name = text(368, 376 + A + GROW / 16, c.name, FONT.title(46));
    name.setScale(Math.min(1, 318 / name.width));
    text(370, 440 + A + GROW / 16, full ? `Cấp ${lv}, đã tối đa` : `Cấp ${lv} lên ${lv + 1}`, FONT.text(24, '#d8b478', true));
    ROWS.forEach(([key, label], i) => {
      const y = 490 + A + GROW / 8 + i * STEP, up = next[key] - now[key];
      text(370, y, label, FONT.text(23, '#e0c8a0')).setStroke('#1a0c0a', 6);
      text(470, y, String(now[key]), FONT.text(25, '#f6e0b0', true)).setStroke('#1a0c0a', 6);
      if (up > 0) text(570, y, `+${up}`, FONT.text(25, '#b8e07a', true));
    });
    text(370, 776 + B, 'Sức mạnh', FONT.text(23, '#b89c78'));
    text(490, 772 + B, String(heroPower(id)), FONT.text(30, '#ffd98a', true));

    const step = EVOLUTION[evoOf(id) + 1];
    if (step) text(370, 820 + B, lv >= step.level ? `Đã đủ cấp lên bậc ${step.name}` : `Cấp ${step.level} mở bậc ${step.name}`, FONT.text(21, step.css, true));
    const ok = !full && canPay(cost);
    b.add(button(this, 360, 918 + B, full ? 'Đã Tối Đa' : `Lên Cấp: ${cost} vàng`, () => this.up(1), { w: 560, h: 82, size: 38, primary: ok, enabled: ok }));
    b.add(button(this, 360, 1008 + B, save.rich ? 'Lên Thẳng Tối Đa' : 'Lên Hết Số Vàng', () => this.up(99), { w: 560, h: 62, size: 28, enabled: ok }));
    b.add(button(this, 215, 1120 + FOOT, 'Sang Trang Bị', () => this.scene.start('Gear'), { w: 270, h: 68, size: 28 })).add(button(this, 505, 1120 + FOOT, 'Sang Tiến Hóa', () => this.scene.start('Evolve'), { w: 270, h: 68, size: 28 }));
  }

  up(times) {
    const id = chosenHero();
    let n = 0;
    while (n < times && levelUp(id)) n++;
    if (!n) return notice(this, heroLevel(id) >= MAX_HERO_LEVEL ? 'Tướng này đã cấp tối đa.' : 'Chưa đủ vàng. Đi ải để kiếm thêm nhé.');
    play('levelup');
    this.draw();
    const p = this.add.particles(184, 660 + B, 'spark', { speed: { min: 80, max: 360 }, lifespan: 700, scale: { start: 1, end: 0 }, tint: 0xffb04a, blendMode: 'ADD', emitting: false });
    p.explode(40);
    this.time.delayedCall(900, () => p.destroy());
    this.hero.setTintFill(0xffe6c8);
    this.time.delayedCall(90, () => this.hero.active && this.hero.clearTint());
  }
}
