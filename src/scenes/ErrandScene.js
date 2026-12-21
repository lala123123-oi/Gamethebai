// Ủy Thác: cử tướng đang nghỉ đi vài giờ. Giờ về được lưu lại nên tắt game vẫn tính.
import Phaser from 'phaser';
import { FONT, frame, HEAD, SLACK } from '../config.js';
import { championById } from '../champions/champions.js';
import { SECTS } from '../champions/sects.js';
import { backdrop, button, notice, panel } from '../components/ui.js';
import { card, emptySlot, tappable } from '../components/Card.js';
import { itemBox } from '../components/heroPicker.js';
import { navBar, playerBar } from '../components/hud.js';
import { music, play } from '../audio/sound.js';
import { ERRANDS, clockText, errandInfo, errandLeft, errandPay, recallErrand, restingHeroes, sendErrand, takeErrand } from '../progress/modes.js';
import { heroLevel, save } from '../progress/save.js';
import { RARITY, itemName } from '../progress/items.js';

const n = (v) => v.toLocaleString('vi-VN'), GAP = SLACK / 5, A = HEAD + GAP;

export class ErrandScene extends Phaser.Scene {
  constructor() { super(frame('Errand')); }

  create() {
    music('home');
    backdrop(this, 'bg-home').setTint(0x8a7a6a);
    playerBar(this);
    this.add.text(360, 100 + A, 'Ủy Thác', FONT.title(54)).setOrigin(0.5, 0);
    this.add.text(360, 174 + A, 'Cử tướng đang nghỉ đi làm việc. Tắt game vẫn tính giờ.', FONT.text(21, '#f0d8b0', true)).setOrigin(0.5, 0).setStroke('#0d0708', 5);
    this.picks = ERRANDS.map(() => []); // người định cử, chưa đi
    this.sure = -1;
    this.box = this.add.container();
    this.time.addEvent({ delay: 500, loop: true, callback: () => this.tick() });
    navBar(this);
    this.draw();
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  draw() {
    const b = this.box;
    b.removeAll(true);
    this.clocks = [];
    const text = (x, y, value, style, ox = 0) => { const t = this.add.text(x, y, value, style).setOrigin(ox, 0); b.add(t); return t; };
    ERRANDS.forEach((_, i) => {
      const y = 214 + A + i * (324 + GAP), info = errandInfo(i), run = save.errands[i], sect = SECTS[info.sect], team = run?.team ?? this.picks[i], done = run && errandLeft(i) === 0, gain = run?.pay ?? (team.length ? errandPay(i, team) : null), gx = 472;
      b.add(panel(this, 16, y, 688, 312, { alpha: 0.92 }));
      text(40, y + 8, info.name, FONT.title(36));
      text(686, y + 16, `${info.hours} giờ`, FONT.title(28, '#ffd98a'), 1);
      b.add(this.add.image(58, y + 82, `sect-${info.sect}`).setDisplaySize(38, 38));
      text(86, y + 70, `Có người ${sect.name} thì thưởng thêm 30%`, FONT.text(20, gain?.match ? '#b8e07a' : '#c8b490', true));
      for (let k = 0; k < info.size; k++) {
        const x = 92 + k * 124, id = team[k], box = id ? card(this, x, y + 190, championById(id), 112, { sub: `Cấp ${heroLevel(id)}` }) : emptySlot(this, x, y + 190, 112);
        b.add(run ? box : tappable(box, () => this.choose(i)));
      }
      if (gain) {
        text(gx, y + 106, `${n(gain.gold)} vàng`, FONT.text(23, '#ffd98a', true));
        text(gx, y + 134, `${n(gain.xp)} kinh nghiệm`, FONT.text(21, '#e6d6bc', true));
        text(gx, y + 161, gain.items ? `${gain.items} món đồ` : 'Không có đồ', FONT.text(21, gain.items ? '#ff9a6a' : '#8d7a60', true));
      } else {
        text(gx, y + 112, `Cần ${info.size} tướng`, FONT.text(23, '#f0d8b0', true));
        text(gx, y + 142, `đang nghỉ`, FONT.text(21, '#b89c78'));
      }
      const size = { w: 216, h: 58, size: 27 };
      if (done) b.add(button(this, 580, y + 246, 'Nhận Thưởng', () => this.take(i), { ...size, primary: true }));
      else if (run) {
        this.clocks[i] = text(gx, y + 190, clockText(errandLeft(i)), FONT.title(34, '#ffe7a8'));
        b.add(button(this, 580, y + 272, this.sure === i ? 'Bỏ Thưởng?' : 'Gọi Về', () => this.recall(i), { w: 216, h: 48, size: 22, primary: this.sure === i }));
      } else {
        const ready = team.length === info.size;
        b.add(button(this, 580, y + 246, ready ? 'Lên Đường' : 'Chọn Người', () => (ready ? this.send(i) : this.choose(i)), { ...size, primary: ready }));
      }
    });
  }

  tick() {
    if (this.clocks.some((t, i) => t && errandLeft(i) === 0)) { play('levelup'); return this.draw(); } // có chuyến vừa về: vẽ lại cả bảng
    this.clocks.forEach((t, i) => t.setText(clockText(errandLeft(i))));
  }

  // Người còn chọn được cho chuyến i: đang nghỉ và chưa định cho chuyến khác
  free(i) { const busy = this.picks.flatMap((p, j) => (j === i ? [] : p)); return restingHeroes().filter((id) => !busy.includes(id)); }

  // Bảng chọn người, chạm để thêm hoặc bớt
  choose(i) {
    const list = this.free(i), { size, sect } = errandInfo(i);
    if (list.length < size) return notice(this, `Cần ${size} tướng đang nghỉ, giờ còn ${list.length}. Đi ải để có thêm tướng nhé.`);
    let page = 0;
    const per = 12, pages = Math.ceil(list.length / per), veil = this.add.rectangle(360, 640, 720, 2000, 0x0d0708, 0.8).setDepth(3000).setInteractive(), box = this.add.container(360, 600).setDepth(3001);
    const close = () => { veil.destroy(); box.destroy(); this.draw(); };
    const draw = () => {
      const picked = this.picks[i], rows = Math.ceil(Math.min(per, list.length) / 4), h = 210 + rows * 172;
      box.removeAll(true);
      box.add([panel(this, -330, -h / 2, 660, h, { alpha: 1 }), this.add.text(-300, -h / 2 + 12, `Chọn người: ${picked.length}/${size}`, FONT.title(38))]);
      if (pages > 1) box.add(button(this, 240, -h / 2 + 46, `${page + 1}/${pages}`, () => { page = (page + 1) % pages; draw(); }, { w: 120, h: 50, size: 24 }));
      list.slice(page * per, (page + 1) * per).forEach((id, k) => {
        const x = -231 + (k % 4) * 154, y = -h / 2 + 170 + Math.floor(k / 4) * 172, on = picked.includes(id), c = championById(id);
        box.add(tappable(card(this, x, y, c, 118, { sub: `Cấp ${heroLevel(id)}` }), () => {
          if (on) picked.splice(picked.indexOf(id), 1); else { if (picked.length >= size) picked.shift(); picked.push(id); }
          draw();
        }));
        if (on) box.add(this.add.rectangle(x, y + 2, 130, 160).setStrokeStyle(5, 0xffd27a));
        if (c.sect === sect) box.add(this.add.text(x + 30, y - 66, '+30%', FONT.text(20, '#c8ff8a', true)).setOrigin(0.5).setStroke('#0d0708', 7));
      });
      box.add(button(this, 0, h / 2 - 52, 'Xong', close, { w: 300, h: 70, size: 32, primary: picked.length === size }));
    };
    draw();
  }

  send(i) {
    if (!sendErrand(i, this.picks[i])) return notice(this, 'Có người không đi được. Chọn lại nhé.');
    this.picks[i] = [];
    play('whoosh'); play('equip');
    this.draw();
  }

  // Gọi về sớm thì mất thưởng, nên phải bấm hai lần
  recall(i) {
    if (this.sure !== i) {
      this.sure = i; this.draw();
      this.time.delayedCall(3000, () => { if (this.sure === i) { this.sure = -1; this.draw(); } });
      return;
    }
    this.sure = -1; recallErrand(i); this.draw();
  }

  take(i) {
    const got = takeErrand(i);
    if (!got) return;
    play('win'); play('coin');
    const h = 330 + got.loot.length * 84, veil = this.add.rectangle(360, 640, 720, 2000, 0x0d0708, 0.8).setDepth(3000).setInteractive(), box = this.add.container(360, 600).setDepth(3001).setScale(0.7).setAlpha(0);
    const pay = this.add.text(0, -h / 2 + 136, `Vàng +${n(got.gold)}    Kinh nghiệm +${n(got.xp)}    Ngọc Linh +${got.jade}${got.levels ? `    Lên cấp ${save.level}!` : ''}`, FONT.text(24, '#ffd98a', true)).setOrigin(0.5);
    box.add([panel(this, -300, -h / 2, 600, h, { alpha: 1 }), this.add.text(0, -h / 2 + 62, 'Đã Trở Về', FONT.title(64, '#ffd27a')).setOrigin(0.5), pay.setScale(Math.min(1, 560 / pay.width))]);
    got.loot.forEach(({ item, sold }, k) => {
      const y = -h / 2 + 206 + k * 84, t = this.add.text(-190, y, sold ? `${itemName(item)}: túi đầy, đổi lấy ${sold} vàng` : itemName(item), FONT.text(24, RARITY[item.rarity].css, true)).setOrigin(0, 0.5);
      box.add([itemBox(this, -240, y, 66, item), t.setScale(Math.min(1, 460 / t.width))]);
    });
    box.add(button(this, 0, h / 2 - 62, 'Nhận', () => { veil.destroy(); box.destroy(); this.scene.restart(); }, { w: 300, h: 74, size: 34, primary: true }));
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 240, ease: 'Back.out' });
  }
}
