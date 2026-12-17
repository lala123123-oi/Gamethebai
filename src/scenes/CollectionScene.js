// Danh sách tướng, chạm vào để xem chi tiết.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SLACK } from '../config.js';
import { CHAMPIONS, ROLES } from '../champions/champions.js';
import { mateOf } from '../champions/duos.js';
import { sectOf } from '../champions/sects.js';
import { backdrop, button, panel, portrait } from '../components/ui.js';
import { card, tappable } from '../components/Card.js';
import { lobbyImage, regalia } from '../components/skin.js';
import { navBar } from '../components/hud.js';
import { STAGES } from '../progress/stages.js';
import { save, evoOf } from '../progress/save.js';
import { ultimateOf } from '../champions/awakened.js';

const BIG = SLACK >= 215, GRID = BIG ? { n: 6, x: 76, dx: 113.6, y: 170 + HEAD, dy: 182, w: 108 } : { n: 7, x: 62, dx: 99.3, y: 160 + HEAD + SLACK / 6, dy: 174 + SLACK / 4, w: 94 };

export class CollectionScene extends Phaser.Scene {
  constructor() { super(frame('Collection')); }

  // id: tướng cần mở sẵn, khi quay về từ màn xem chiêu
  create({ id } = {}) {
    backdrop(this, 'bg-home').setTint(0x6a544c);
    this.add.text(20, 40 + HEAD, 'Những Người Giữ Lửa', FONT.title(42)).setOrigin(0, 0.5);
    button(this, 612, 40 + HEAD, 'Môn Phái', () => this.scene.start('Sect'), { w: 186, h: 58, size: 26 });
    this.cards = CHAMPIONS.map((c, i) => {
      const own = save.owned.includes(c.id), sub = own ? '' : 'Chưa gặp';
      const box = card(this, GRID.x + (i % GRID.n) * GRID.dx, GRID.y + Math.floor(i / GRID.n) * GRID.dy, c, GRID.w, { sub, tint: own ? undefined : 0x7a6a6a });
      return tappable(box, () => this.show(i));
    });
    this.mark = this.add.rectangle(0, 0, GRID.w * 1.106, GRID.w * 1.4).setStrokeStyle(5, 0xffd27a);
    panel(this, 12, 622 + FOOT, 696, 564);
    this.detail = this.add.container(12, 622 + FOOT);
    this.show(Math.max(0, CHAMPIONS.findIndex((c) => c.id === id)));
    navBar(this);
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  show(i) {
    const c = CHAMPIONS[i], d = this.detail, s = c.stats;
    this.mark.setPosition(this.cards[i].x, this.cards[i].y + 2);
    d.removeAll(true);
    const text = (x, y, value, style, width) => {
      const t = this.add.text(x, y, value, width ? { ...style, wordWrap: { width } } : style);
      d.add(t);
      return t;
    };
    const hero = lobbyImage(this, 112, 248, 174, c.id);
    d.add([regalia(this, hero, c.id).setScale(0.7), hero]);
    const name = text(212, 10, c.name, FONT.title(42));
    name.setScale(Math.min(1, 274 / name.width)); // tên dài thì ép lại, chừa chỗ cho nút
    d.add(button(this, 590, 38, 'Xem Chiêu', () => this.scene.start('Preview', { id: c.id }), { w: 190, h: 56, size: 26, primary: true }));
    text(214, 66, `${c.title}. ${ROLES[c.role].name}, phái ${sectOf(c).name}`, FONT.text(20, '#d8b478', true));
    text(214, 94, c.lore, FONT.text(17, '#cdb998'), 370);
    // Bạn hợp kích: chạm để xem chiêu chung
    const mate = mateOf(c.id), chip = tappable(portrait(this, 648, 124, mate, 54, 0xffb04a, evoOf(mate)), () => this.scene.start('Preview', { id: c.id, kind: 'duo' }));
    d.add(chip); text(0, 154, 'Hợp kích', FONT.text(17, '#ffb04a', true)).setX(648).setOrigin(0.5, 0);
    [['Máu', s.hp], ['Công', s.atk], ['Phép', s.mag], ['Thủ', s.def], ['Kháng', s.mdef], ['Tốc', s.spd]].forEach(([label, v], k) => {
      const x = 214 + (k % 3) * 156, y = 176 + Math.floor(k / 3) * 32;
      text(x, y, label, FONT.text(20, '#b89c78'));
      text(x + 66, y, String(v), FONT.text(21, '#f6e0b0', true));
    });
    let y = 258;
    for (const [kind, skill] of [['Nội tại', c.passive], ['Đánh thường', c.basic], ['Chủ động', c.active], ['Tuyệt kỹ', ultimateOf(c, evoOf(c.id))]]) {
      text(26, y, kind, FONT.text(19, kind === 'Tuyệt kỹ' ? '#ff9a6a' : '#b89c78', true));
      text(148, y, skill.name, FONT.text(20, '#f6e0b0', true));
      y += 28 + text(148, y + 23, skill.text, FONT.text(18, '#d6c4a4'), 530).height;
    }
    const at = STAGES.findIndex((x) => x.recruits.includes(c.id));
    if (!save.owned.includes(c.id)) text(214, 238, `Gặp ở ải ${at + 1}, ${STAGES[at].name}.`, FONT.text(18, '#ff9a6a', true));
  }
}
