// Xếp đội trước trận: kéo thả thẻ tướng, hoặc chạm lần lượt hai chỗ để đổi.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SLACK } from '../config.js';
import { championById } from '../champions/champions.js';
import { duosIn, mateOf } from '../champions/duos.js';
import { fusionsIn } from '../champions/fusions.js';
import { backdrop, button, notice, panel } from '../components/ui.js';
import { card, emptySlot, tappable } from '../components/Card.js';
import { CardShelf } from '../components/cardShelf.js';
import { navBar, playerBar } from '../components/hud.js';
import { music, play } from '../audio/sound.js';
import { STAGES } from '../progress/stages.js';
import { allySlots, save, store, isAway } from '../progress/save.js';

// Tâm của ô i trên bàn xếp: 0-2 hàng trước, 3-5 hàng sau. Máy dài thì phần lớn chỗ thừa dành cho danh sách nghỉ
const MORE = SLACK * 0.7, GAP = (SLACK - MORE) / 3;
const A = HEAD + GAP, B = FOOT - MORE - GAP; // dời bàn xếp và danh sách nghỉ
const slotAt = (i) => ({ x: 150 + (i % 3) * 210, y: (i < 3 ? 304 : 527) + A });

export class FormationScene extends Phaser.Scene {
  constructor() { super(frame('Formation')); }

  // back: màn gọi tới (Boss, Arena); trống thì là đi ải
  init({ back = null } = {}) { this.sys.settings.data = {}; this.back = back; }

  create() {
    music('home');
    backdrop(this, 'bg-battle').setTint(0x8a7a74);
    playerBar(this);
    this.add.text(360, 134 + HEAD + GAP / 2, this.back ? { Boss: 'Đội Săn Boss', Arena: 'Đội Đấu Trường', Invade: 'Đội Diệt Ma', Tower: 'Đội Đại Hội' }[this.back] : `Ải ${save.stage + 1}: ${STAGES[save.stage].name}`, FONT.title(46)).setOrigin(0.5);
    panel(this, 30, 172 + A, 660, 456, { alpha: 0.85 });
    this.add.text(360, 177 + A, 'Hàng trước đỡ đòn', FONT.text(19, '#d8b478', true)).setOrigin(0.5, 0).setDepth(5).setStroke('#14090c', 5);
    this.add.text(360, 395 + A, 'Hàng sau đánh từ xa', FONT.text(19, '#d8b478', true)).setOrigin(0.5, 0).setDepth(5).setStroke('#14090c', 5);
    panel(this, 16, 640 + B, 688, 410 + MORE, { alpha: 0.85 });
    this.hint = this.add.text(360, 1052 + B + MORE, 'Kéo thẻ để đổi vị trí. Kéo xuống dưới để cho nghỉ.', FONT.text(19, '#f0d8b0', true)).setOrigin(0.5, 0).setStroke('#0d0708', 4);
    this.input.dragDistanceThreshold = 12;
    this.board = this.add.container();
    this.selected = -1;
    this.shelf = new CardShelf(this, {
      top: 682 + B, bottom: 1042 + B + MORE, canLift: (id) => !isAway(id), onTap: (id) => this.tapHero(id), onMove: (box) => this.aim(box),
      onDrop: (box, id) => { const to = this.slotUnder(box); if (to >= 0) this.place(id, to); else this.draw(); },
    });
    button(this, 190, 1118 + FOOT, 'Cho Nghỉ', () => this.rest(), { w: 290, h: 76, size: 32 });
    button(this, 530, 1118 + FOOT, this.back ? 'Xong' : 'Vào Trận', () => (this.back ? this.scene.start(this.back) : this.scene.start('Battle', {})), { w: 290, h: 76, size: 36, primary: true });
    navBar(this);
    this.draw();
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  draw() {
    this.board.removeAll(true).setDepth(0);
    this.target = this.add.graphics(); // khung sáng ở ô sắp thả vào
    this.board.add(this.target);
    // Cặp hợp kích đủ hai người trong đội: nối bằng sợi dây sáng, tên chiêu hiện ở dòng dưới cùng
    const pairs = duosIn(save.team), thread = this.add.graphics();
    pairs.forEach(({ pair }, i) => { const [a, b] = pair.map((id) => slotAt(save.team.indexOf(id))); for (const [w, color, alpha] of [[20, 0xff8a1a, 0.35], [9, 0xffb04a, 1], [3, 0xffffff, 1]]) thread.lineStyle(w, color, alpha).lineBetween(a.x, a.y + i * 14 - 14, b.x, b.y + i * 14 - 14); });
    this.board.add(thread);
    const forms = fusionsIn(allySlots()); // cặp đã đủ bậc và thần binh để hợp thể
    this.hint.setText(pairs.length ? `Hợp kích: ${pairs.map((d) => d.name).join(', ')}${forms.length ? `. Hợp thể được: ${forms.map((f) => f.name).join(', ')}` : ''}` : 'Kéo thẻ để đổi vị trí. Kéo xuống dưới để cho nghỉ.').setColor(pairs.length ? '#ffc860' : '#f0d8b0');
    this.hint.setScale(Math.min(1, 680 / this.hint.width));
    save.team.forEach((id, i) => {
      const { x, y } = slotAt(i);
      const box = id ? card(this, x, y, championById(id), 143, { sub: id === save.captain ? 'Dẫn đường' : '' }) : emptySlot(this, x, y, 143);
      this.board.add(tappable(box, () => this.tapSlot(i)));
      if (id) this.draggable(box, id);
      if (i === this.selected) this.board.add(this.add.rectangle(x, y, 157, 189).setStrokeStyle(5, 0xffd27a));
    });
    // Dưới là những người đang nghỉ. Ai đã ra trận thì không lặp lại ở đây, nhờ vậy thẻ đủ to để đọc tên
    const idle = save.owned.filter((id) => !save.team.includes(id)).sort((a, b) => isAway(a) - isAway(b));
    this.board.add(this.add.text(360, 650 + B, idle.length ? `Đang nghỉ: ${idle.length} tướng${idle.length > 10 ? '. Vuốt để xem thêm, giữ thẻ để kéo' : ''}` : 'Mọi tướng đều đã ra trận', FONT.text(21, '#d8b478', true)).setOrigin(0.5, 0));
    this.shelf.fill(idle.map((id) => {
      const box = card(this, 0, 0, championById(id), 122, isAway(id) ? { tint: 0x6a6470 } : { sub: save.team.includes(mateOf(id)) ? 'Hợp kích' : '' });
      if (isAway(id)) box.add(this.add.text(0, -14, 'Ủy thác', FONT.text(24, '#ffd98a', true)).setOrigin(0.5).setStroke('#0d0708', 7).setAngle(-14)); // đang đi, chưa về
      return { id, box };
    }));
  }

  slotUnder(box) { return save.team.findIndex((_, i) => Math.abs(box.x - slotAt(i).x) < 100 && Math.abs(box.y - slotAt(i).y) < 105); }
  // Khung sáng quanh ô sắp thả vào
  aim(box) {
    const i = this.slotUnder(box);
    this.target.clear();
    if (i >= 0) this.target.lineStyle(6, 0xffd27a).strokeRect(slotAt(i).x - 79, slotAt(i).y - 95, 158, 190);
  }

  // Kéo thẻ trong đội sang ô khác để đổi chỗ, kéo xuống danh sách để cho nghỉ
  draggable(box, id) {
    const home = { x: box.x, y: box.y };
    // Tính từ điểm nhấn xuống, để kéo nhanh thẻ vẫn bám đúng con trỏ
    const follow = (p) => box.setPosition(home.x + p.x - p.downX, home.y + p.y - p.downY);
    this.input.setDraggable(box);
    box.on('dragstart', () => { this.board.setDepth(8).bringToTop(box); box.setAlpha(0.9); });
    box.on('drag', (pointer) => {
      this.aim(follow(pointer).setScale(1.06));
    });
    box.on('dragend', (pointer) => {
      follow(pointer);
      const to = this.slotUnder(box), from = save.team.indexOf(id);
      if (to >= 0) this.place(id, to);
      else if (from >= 0 && box.y > 640 + B && home.y < 640 + B) this.bench(from);
      else this.draw();
    });
  }

  done() { play('drop'); this.selected = -1; store(); this.draw(); }

  // Đặt tướng vào ô; nếu tướng đang ở ô khác thì hai ô đổi chỗ
  place(id, to) {
    const from = save.team.indexOf(id);
    if (from >= 0) save.team[from] = save.team[to];
    save.team[to] = id;
    this.done();
  }

  bench(i) {
    if (save.team.filter(Boolean).length < 2) notice(this, 'Đội cần ít nhất một tướng.');
    else save.team[i] = null;
    this.done();
  }

  tapSlot(i) {
    if (this.selected < 0) { this.selected = i; this.draw(); return; }
    [save.team[i], save.team[this.selected]] = [save.team[this.selected], save.team[i]];
    this.done();
  }

  tapHero(id) {
    if (isAway(id)) return notice(this, `${championById(id).name} đang đi ủy thác, chưa về.`);
    const to = this.selected >= 0 ? this.selected : save.team.indexOf(null);
    if (to < 0) return notice(this, 'Đội đã đủ 6. Kéo tướng này vào ô muốn thay.');
    this.place(id, to);
  }

  rest() {
    if (this.selected < 0 || !save.team[this.selected]) return notice(this, 'Chọn một tướng trong đội trước.');
    this.bench(this.selected);
  }
}
