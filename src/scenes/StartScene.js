// Lần đầu vào game: chọn người dẫn đường.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SIZE } from '../config.js';
import { ROLES, championById } from '../champions/champions.js';
import { sectOf } from '../champions/sects.js';
import { backdrop, button, embers, panel, soundButton } from '../components/ui.js';
import { lobbyImage, queueLobby, wearLobby } from '../components/skin.js';
import { card, tappable } from '../components/Card.js';
import { music } from '../audio/sound.js';
import { STARTERS as CHOICES, begin } from '../progress/save.js';

const WIDE = 410 * Math.min(1.3, SIZE.h / 1280);

export class StartScene extends Phaser.Scene {
  constructor() { super(frame('Start')); }

  preload() { queueLobby(this, ...CHOICES); }

  create() {
    music('home');
    backdrop(this, 'bg-home');
    embers(this, { x: 0, y: 1000 + FOOT, w: 720 });
    this.add.text(360, 74 + HEAD, 'Tàn Lửa', FONT.title(104)).setOrigin(0.5);
    this.add.text(360, 150 + HEAD, 'Mặt trời đã tắt. Ai sẽ dẫn đường?', FONT.text(26, '#f0d8b0', true)).setOrigin(0.5).setStroke('#0d0708', 4);
    this.hero = lobbyImage(this, 360, 746 + FOOT, WIDE, CHOICES[0]);
    panel(this, 24, 752 + FOOT, 672, 202);
    this.name = this.add.text(50, 760 + FOOT, '', FONT.title(42));
    this.info = this.add.text(52, 820 + FOOT, '', { ...FONT.text(20), wordWrap: { width: 620 } });
    this.cards = CHOICES.map((id, i) => tappable(card(this, 150 + i * 210, 1058 + FOOT, championById(id), 138), () => this.pick(i)));
    this.mark = this.add.rectangle(0, 0, 156, 188).setStrokeStyle(5, 0xffd27a);
    button(this, 360, 1214 + FOOT, 'Lên Đường', () => { begin(CHOICES[this.index]); this.scene.start('Home'); }, { w: 420, h: 82, size: 40, primary: true });
    soundButton(this, 634, 34 + HEAD, { w: 150, h: 46, size: 20 });
    this.pick(0);
    this.cameras.main.fadeIn(350, 13, 7, 8);
  }

  pick(i) {
    this.index = i;
    const c = championById(CHOICES[i]);
    this.mark.setPosition(this.cards[i].x, this.cards[i].y + 2);
    this.tweens.killTweensOf(this.hero);
    wearLobby(this, this.hero, c.id, WIDE);
    this.hero.setAlpha(0).setX(330);
    this.tweens.add({ targets: this.hero, alpha: 1, x: 360, duration: 260 });
    this.name.setText(c.name);
    this.info.setText([
      `${ROLES[c.role].name}, phái ${sectOf(c).name}. Máu ${c.stats.hp}, công ${Math.max(c.stats.atk, c.stats.mag)}, tốc độ ${c.stats.spd}.`,
      `${c.ultimate.name}: ${c.ultimate.text}`,
      'Người dẫn đường mạnh thêm 15%. Hai người kia cũng đi cùng bạn.',
    ]);
  }
}
