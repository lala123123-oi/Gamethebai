// Giới thiệu năm môn phái và các tướng trong từng phái.
import Phaser from 'phaser';
import { COLOR, FONT, frame, HEAD, SLACK } from '../config.js';
import { CHAMPIONS } from '../champions/champions.js';
import { SECTS } from '../champions/sects.js';
import { backdrop, button, panel, portrait } from '../components/ui.js';
import { navBar } from '../components/hud.js';
import { save } from '../progress/save.js';

const FIRST = 92 + HEAD, MORE = SLACK / 5, STEP = 219 + MORE;

export class SectScene extends Phaser.Scene {
  constructor() { super(frame('Sect')); }

  create() {
    backdrop(this, 'bg-home').setTint(0x6a544c);
    this.add.text(24, 46 + HEAD, 'Năm Môn Phái', FONT.title(46)).setOrigin(0, 0.5);
    button(this, 600, 46 + HEAD, 'Xem Tướng', () => this.scene.start('Collection'), { w: 200, h: 58, size: 26 });
    Object.entries(SECTS).forEach(([id, s], i) => this.row(id, s, FIRST + i * STEP));
    navBar(this);
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  row(id, s, y) {
    panel(this, 12, y, 696, STEP - 9);
    y += MORE / 2; // khung cao thêm thì nội dung vẫn ở giữa
    this.add.image(78, y + 78, 'glow').setTint(s.color).setBlendMode('ADD').setDisplaySize(230, 190).setAlpha(0.6);
    this.add.image(78, y + 78, `sect-${id}`).setDisplaySize(104, 104);
    this.add.text(146, y + 10, s.name, FONT.title(38));
    this.add.text(148, y + 66, s.style, FONT.text(21, '#d8b478', true));
    CHAMPIONS.filter((c) => c.sect === id).forEach((c, k, list) => {
      const gap = list.length > 5 ? 59 : list.length > 4 ? 66 : 72;
      const own = save.owned.includes(c.id), box = portrait(this, 662 - (list.length - 1 - k) * gap, y + 48, c.id, gap - 10, own ? s.color : COLOR.bronzeDark);
      if (!own) box.list[1].setTint(0x6a5a5a);
    });
    this.add.text(148, y + 98, s.trait.name, FONT.text(22, '#ffd98a', true));
    this.add.text(148, y + 125, s.trait.text, { ...FONT.text(19, '#e6d6b8'), wordWrap: { width: 536 } });
    this.add.text(148, y + 176, `Lối chơi: ${s.play}`, FONT.text(18, '#b89c78'));
  }
}
