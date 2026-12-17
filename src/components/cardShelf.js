// Kệ thẻ cuộn được: vuốt lên xuống để xem thêm, chạm để chọn, giữ một nhịp (hay kéo ngang) để nhấc thẻ ra.
// Cả kệ chỉ có một vùng chạm, nên thẻ đang khuất dưới mép không bao giờ giành mất cú chạm của nút khác.
import { COLOR } from '../config.js';
import { play } from '../audio/sound.js';

const COLS = 5, STEP = { x: 130, y: 170 }, X0 = 88, HOLD = 220, SLOP = 12;

export class CardShelf {
  // top, bottom: mép trên, mép dưới. onTap(id), canLift(id), onMove(box), onDrop(box, id)
  constructor(scene, { top, bottom, onTap, canLift, onMove, onDrop }) {
    Object.assign(this, { scene, top, bottom, onTap, canLift, onMove, onDrop, scroll: 0, speed: 0, items: [], grip: null });
    const view = scene.make.graphics().fillStyle(0xffffff).fillRect(0, top, 720, bottom - top);
    this.box = scene.add.container().setDepth(1).setMask(view.createGeometryMask());
    this.bar = scene.add.graphics().setDepth(2);
    scene.add.zone(360, (top + bottom) / 2, 688, bottom - top).setInteractive().on('pointerdown', (p) => this.down(p));
    const on = { pointermove: (p) => this.move(p), pointerup: (p) => this.up(p), pointerupoutside: (p) => this.up(p), wheel: (p, _, dx, dy) => { if (p.worldY > top && p.worldY < bottom) this.to(this.scroll + dy * 0.6); } }, tick = (_, ms) => this.tick(ms);
    for (const [name, fn] of Object.entries(on)) scene.input.on(name, fn);
    scene.events.on('update', tick);
    scene.events.once('shutdown', () => { scene.events.off('update', tick); for (const [name, fn] of Object.entries(on)) scene.input.off(name, fn); view.destroy(); });
  }

  get most() { return Math.max(0, Math.ceil(this.items.length / COLS) * STEP.y + 12 - (this.bottom - this.top)); }

  // list: [{ id, box }], box đã dựng sẵn. Giữ nguyên chỗ đang cuộn tới
  fill(list) {
    this.box.removeAll(true); this.grip?.lifted?.destroy(); this.grip = null; this.items = list;
    list.forEach(({ box }, i) => { box.setPosition(X0 + (i % COLS) * STEP.x, 0); box.row = Math.floor(i / COLS); this.box.add(box); });
    this.to(this.scroll);
  }

  to(value) {
    this.scroll = Math.max(0, Math.min(this.most, value));
    for (const { box } of this.items) if (box !== this.grip?.lifted) { box.y = this.top + 92 + box.row * STEP.y - this.scroll; box.setVisible(box.y > this.top - 100 && box.y < this.bottom + 100); }
    const h = this.bottom - this.top - 12, part = h / (h + this.most), y = this.top + 6 + (h - h * part) * (this.most ? this.scroll / this.most : 0);
    this.bar.clear(); if (this.most) this.bar.fillStyle(COLOR.ink, 0.8).fillRect(684, this.top + 6, 8, h).fillStyle(0xd0a45a).fillRect(685, y, 6, h * part);
  }

  down(p) {
    if (this.grip) return;
    const item = this.items.find(({ box }) => Math.abs(p.worldX - box.x) < box.width / 2 && Math.abs(p.worldY - box.y) < box.height / 2);
    this.speed = 0;
    this.grip = { p, item, x: p.worldX, y: p.worldY, last: p.worldY, time: p.moveTime, from: this.scroll, held: 0, moved: false, lifted: null };
    item?.box.setScale(0.95);
  }

  lift() {
    const g = this.grip, { box } = g.item;
    this.to(g.from); g.lifted = box; g.off = { x: box.x - g.x, y: box.y - g.y };
    this.box.remove(box); this.scene.add.existing(box); box.setDepth(20).setScale(1.08).setAlpha(0.92); play('tap');
    this.follow();
  }
  follow() { const { lifted, off, p } = this.grip; lifted.setPosition(p.worldX + off.x, p.worldY + off.y); this.onMove(lifted); }

  move(p) {
    const g = this.grip;
    if (!g || g.p !== p) return;
    if (g.lifted) return this.follow();
    const dx = Math.abs(p.worldX - g.x), dy = Math.abs(p.worldY - g.y);
    if (!g.moved) {
      if (Math.max(dx, dy) < SLOP) return;
      g.moved = true;
      if (g.item && this.canLift(g.item.id) && (!this.most || dx > dy * 1.3)) return this.lift();
      g.item?.box.setScale(1); g.y = g.last = p.worldY; // tính lại từ đây để kệ không giật một nấc
    }
    const now = this.scene.time.now;
    this.speed = 0.6 * this.speed + 0.4 * ((g.last - p.worldY) / Math.max(8, now - (g.at ?? now - 16)));
    g.last = p.worldY; g.at = now;
    this.to(g.from + g.y - p.worldY);
  }

  up(p) {
    const g = this.grip;
    if (!g || g.p !== p) return;
    if (g.lifted) { this.follow(); this.grip = null; this.items = this.items.filter((x) => x !== g.item); this.onDrop(g.lifted, g.item.id); g.lifted.destroy(); return; }
    this.grip = null; g.item?.box.setScale(1);
    if (g.moved) { if (this.scene.time.now - (g.at ?? 0) > 90) this.speed = 0; return; } // dừng tay rồi mới nhấc thì không trôi tiếp
    if (g.item) { play('tap'); this.onTap(g.item.id); }
  }

  tick(ms) {
    const g = this.grip;
    if (g && !g.moved && !g.lifted && g.item && (g.held += ms) > HOLD && this.canLift(g.item.id)) { g.moved = true; this.lift(); }
    if (g || Math.abs(this.speed) < 0.02) return;
    this.to(this.scroll + this.speed * ms); this.speed *= Math.exp(-ms / 260);
  }
}
