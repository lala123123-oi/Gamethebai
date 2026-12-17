// Trang Bị: mặc, tháo, rèn, bán đồ, xem bộ và đúc thần binh.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SLACK } from '../config.js';
import { championById } from '../champions/champions.js';
import { backdrop, button, notice, panel } from '../components/ui.js';
import { navBar, playerBar } from '../components/hud.js';
import { chosenHero, heroRow, itemBox } from '../components/heroPicker.js';
import { play } from '../audio/sound.js';
import { BAG_SIZE, DIVINE, ITEMS, MAX_PLUS, RARITY, RELIC_COST, RELIC_LEVEL, SETS, SLOTS, itemCost, itemName, itemPrice, itemText, makeRelic, setsOf } from '../progress/items.js';
import { RELICS } from '../champions/relics.js';
import { save, canCraft, canPay, canWear, craft, equip, forge, forgePlan, giveBest, quickForge, heroLevel, heroPower, junk, quickEquip, relicOf, sell, sellJunk, spare, unequip, worn, wornBy } from '../progress/save.js';

const ROWS = Math.min(2, Math.floor(SLACK / 112)), MORE = ROWS * 112, PER_PAGE = 12 + ROWS * 6, GAP = (SLACK - MORE) / 3;
const A = HEAD + GAP, B = A + GAP; // dời khung đồ đang mặc và túi đồ
const SLOT_X = 74;

export class GearScene extends Phaser.Scene {
  constructor() { super(frame('Gear')); }

  create() {
    backdrop(this, 'bg-home').setTint(0x8a6a5c);
    panel(this, 16, 352 + A, 688, 172, { alpha: 0.88 });
    panel(this, 16, 534 + B, 688, 324 + MORE, { alpha: 0.88 });
    panel(this, 16, 868 + FOOT, 688, 312, { alpha: 0.94 });
    this.box = this.add.container();
    this.page = 0;
    this.picked = null;
    this.sure = false;
    navBar(this);
    this.draw();
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  // Chạm lại món đang xem thì quay về thần binh của tướng
  pick(item) { this.picked = this.picked === item ? null : item; this.draw(); }
  // Đổi tướng thì bỏ chọn món cũ
  turn() { this.picked = null; this.page = 0; this.draw(); }

  draw() {
    const b = this.box, id = chosenHero();
    b.removeAll(true);
    const text = (x, y, value, style, ox = 0) => { const t = this.add.text(x, y, value, style).setOrigin(ox, 0); b.add(t); return t; };
    b.add(playerBar(this));
    text(360, 104 + HEAD, 'Trang Bị', FONT.title(54), 0.5);
    b.add(button(this, 602, 138 + HEAD, 'Phát Trọn Bộ', () => this.giveAll(), { w: 196, h: 54, size: 24, primary: true }));
    heroRow(this, b, 270 + HEAD + GAP / 2, () => this.turn());

    // Đồ đang mặc
    Object.entries(SLOTS).forEach(([slot, label], i) => {
      const x = SLOT_X + i * 98, item = worn(id, slot), relic = slot === 'relic'; // ô thần binh trống: hiện bóng món đồ, chạm để xem cách đúc
      b.add(itemBox(this, x, 420 + A, 88, item, item || relic ? () => this.pick(item ?? null) : null, item && item === this.picked));
      if (relic && !item) b.add(this.add.image(x, 420 + A, `item-${makeRelic(id).base}`).setDisplaySize(72, 72).setTint(0x6a5a78).setAlpha(0.5));
      text(x, 474 + A, label, FONT.text(19, relic ? '#e2a8ff' : '#d8b478', true), 0.5);
    });
    const { name, short } = championById(id), sets = setsOf(wornBy(id)).filter((x) => x.n > 1);
    text(446, 360 + A, short ?? name, FONT.title(32));
    text(448, 408 + A, 'Sức mạnh', FONT.text(20, '#b89c78'));
    text(690, 396 + A, String(heroPower(id)), FONT.title(32, '#ffd98a'), 1);
    if (sets.length) sets.slice(0, 2).forEach(({ key, n }, i) => text(i ? 690 : 448, 438 + A, `${SETS[key].name} ${n}/3`, FONT.text(20, SETS[key].css, true), i));
    else text(448, 438 + A, 'Chưa đủ bộ nào', FONT.text(19, '#8d7a60'));
    b.add(button(this, 506, 492 + A, 'Mặc Nhanh', () => this.quick(id), { w: 122, h: 50, size: 21, primary: true }));
    b.add(button(this, 634, 492 + A, 'Rèn Nhanh', () => this.forgeAll(id), { w: 122, h: 50, size: 21, primary: true }));

    // Túi đồ: hiếm trước, rèn cao trước
    const bag = [...save.bag].sort((m, n) => n.rarity - m.rarity || n.plus - m.plus || m.uid - n.uid);
    const pages = Math.max(1, Math.ceil(bag.length / PER_PAGE));
    this.page = Math.min(this.page, pages - 1);
    text(40, 546 + B, `Túi đồ ${spare()}/${BAG_SIZE}`, FONT.text(23, '#d8b478', true));
    const trash = junk().length;
    if (trash) b.add(button(this, 336, 566 + B, this.sure ? `Bán ${trash} Món?` : 'Bán Đồ Thô', () => this.clear(), { w: 176, h: 50, size: 22, primary: this.sure }));
    if (pages > 1) {
      b.add(button(this, 500, 566 + B, 'Trước', () => { this.page = (this.page + pages - 1) % pages; this.draw(); }, { w: 130, h: 50, size: 22 }));
      b.add(button(this, 626, 566 + B, `${this.page + 1}/${pages}`, () => { this.page = (this.page + 1) % pages; this.draw(); }, { w: 100, h: 50, size: 22 }));
    }
    bag.slice(this.page * PER_PAGE, (this.page + 1) * PER_PAGE).forEach((item, i) => {
      b.add(itemBox(this, 84 + (i % 6) * 110, 650 + B + Math.floor(i / 6) * 112, 98, item, () => this.pick(item), item === this.picked));
    });
    if (!bag.length) text(360, 680 + B + MORE / 2, 'Túi còn trống. Thắng ải để nhặt đồ.', FONT.text(24, '#cdb998'), 0.5);

    this.drawDetail(id, text);
  }

  drawDetail(id, text) {
    const b = this.box, own = relicOf(id), item = this.picked ?? own ?? makeRelic(id), real = item === this.picked || item === own;
    const { hero, slot, set } = ITEMS[item.base], mine = item.by === id, full = item.plus >= MAX_PLUS, cost = itemCost(item), rare = RARITY[item.rarity], y = FOOT;
    const wrap = (x, at, value, style, width) => { const t = text(x, at, value, { ...style, wordWrap: { width } }); return at + t.height; };
    b.add(itemBox(this, 92, 946 + y, 112, item));
    const title = text(170, 880 + y, itemName(item), FONT.title(34));
    title.setScale(Math.min(1, 516 / title.width));
    const who = hero ? `Thần binh của ${championById(hero).name}` : `${rare.name}, ${SLOTS[slot].toLowerCase()}${item.by ? `. ${championById(item.by).name} đang mặc` : ''}`;
    text(172, 930 + y, who, FONT.text(21, rare.css, true));
    text(172, 958 + y, `${itemText(item)}${hero && RELICS[hero].gear?.crit ? `, Chí mạng +${RELICS[hero].gear.crit * 100}%` : ''}`, FONT.text(23, '#f6e0b0', true));
    if (real && !full) text(172, 988 + y, `Rèn xong: ${itemText({ ...item, plus: item.plus + 1 })}`, FONT.text(18, '#b8e07a'));
    if (hero) {
      const end = wrap(40, 1018 + y, RELICS[hero].text, FONT.text(20, '#f0d8ff'), 644);
      text(40, end + 2, 'Có ô riêng, mang cùng một bộ đủ ba món.', FONT.text(18, '#b89c78'));
    } else { // hai dòng của bộ, sáng lên khi tướng này đang đủ món
      const n = setsOf(wornBy(id)).find((x) => x.key === set)?.n ?? 0, info = SETS[set];
      text(40, 1016 + y, `Bộ ${info.name} (${Math.min(3, n)}/3)`, FONT.text(20, info.css, true));
      info.bonus.forEach((x, k) => text(40, 1041 + k * 25 + y, `${k + 2} món: ${x.text}`, FONT.text(19, n >= k + 2 ? '#ffe7a8' : '#8d7a60', n >= k + 2)));
    }

    const at = 1136 + y, size = { h: 62, size: 26 };
    if (!real) {
      const lv = heroLevel(id) >= RELIC_LEVEL;
      b.add(button(this, 360, at, lv ? `Đúc Thần Binh: ${RELIC_COST} vàng` : `Cần tướng cấp ${RELIC_LEVEL} để đúc`, () => this.craftRelic(id), { ...size, w: 560, size: 30, primary: canCraft(id), enabled: canCraft(id) }));
      return;
    }
    const can = canWear(item, id);
    b.add(button(this, hero ? 200 : 134, at, mine ? 'Tháo' : can ? 'Mặc' : 'Của Người Khác', () => { if (!can) return notice(this, `Chỉ ${championById(hero).name} cầm được món này.`); if (mine) unequip(item); else equip(item, id); play('equip'); this.draw(); }, { ...size, w: hero ? 310 : 200, primary: can && !mine, enabled: can }));
    b.add(button(this, hero ? 520 : 358, at, full ? 'Rèn Tối Đa' : `Rèn: ${cost} vàng`, () => this.forge(item), { ...size, w: hero ? 310 : 236, size: 25, enabled: !full && canPay(cost) }));
    if (!hero) b.add(button(this, 586, at, item.by ? 'Đang mặc' : `Bán: ${itemPrice(item)} vàng`, () => this.sell(item), { ...size, w: 204, size: 23, enabled: !item.by }));
  }

  giveAll() {
    const n = giveBest(), own = save.owned.length;
    if (!n) return notice(this, 'Cả đội đã mặc trọn bộ mạnh nhất rồi.');
    this.picked = null; this.page = 0;
    play('forge'); play('ascended');
    this.draw();
    Object.keys(SLOTS).forEach((_, i) => { const p = this.add.particles(SLOT_X + i * 98, 420 + A, 'spark', { speed: { min: 80, max: 360 }, lifespan: 750, scale: { start: 1.1, end: 0 }, tint: [RARITY[DIVINE].color, 0xffc83a], blendMode: 'ADD', emitting: false }); this.time.delayedCall(i * 90, () => p.explode(30)); this.time.delayedCall(1300, () => p.destroy()); });
    notice(this, n === own ? `Cả ${own} tướng đã mặc trọn bộ Thần +${MAX_PLUS}.` : `${n} tướng vừa nhận trọn bộ Thần +${MAX_PLUS}.`);
  }

  quick(id) {
    const n = quickEquip(id);
    if (n) play('equip');
    this.draw();
    notice(this, n ? `Đã đổi ${n} món, hợp nhất cho tướng này.` : 'Đồ đang mặc đã là tốt nhất.');
  }

  // Bảng Rèn Nhanh: rèn cả bộ đang mặc, xem trước giá và sức mạnh rồi mới trả vàng
  forgeAll(id) {
    const items = forgePlan(id).steps.map((x) => x.item);
    if (!items.length) return notice(this, 'Tướng này chưa mặc món nào. Bấm Mặc Nhanh trước nhé.');
    if (items.every((it) => it.plus >= MAX_PLUS)) return notice(this, 'Đồ đang mặc đã rèn tối đa.');
    if (!forgePlan(id).count) return notice(this, 'Chưa đủ vàng. Đi ải để kiếm thêm nhé.');
    const veil = this.add.rectangle(360, 640, 720, 2000, 0x0d0708, 0.8).setDepth(3000).setInteractive(), box = this.add.container(360, 620).setDepth(3001), n = (v) => v.toLocaleString('vi-VN'), h = 590;
    const close = () => { veil.destroy(); box.destroy(); this.draw(); };
    const draw = (flash = []) => {
      box.removeAll(true);
      const one = forgePlan(id, true), all = forgePlan(id), full = items.every((it) => it.plus >= MAX_PLUS), say = (x, y, value, style) => { const t = this.add.text(x, y, value, style).setOrigin(0.5); t.setScale(Math.min(1, 600 / t.width)); box.add(t); return t; };
      box.add(panel(this, -330, -h / 2, 660, h, { alpha: 1 }));
      say(0, -h / 2 + 54, 'Rèn Nhanh', FONT.title(54, '#ffd27a'));
      items.forEach((item, k) => {
        const x = (k - (items.length - 1) / 2) * 148, to = all.steps[k].plus;
        box.add(itemBox(this, x, -h / 2 + 158, 104, item));
        say(x, -h / 2 + 230, item.plus >= MAX_PLUS ? 'Tối đa' : to > item.plus ? `+${item.plus} lên +${to}` : `+${item.plus}`, FONT.text(22, to > item.plus ? '#b8e07a' : '#d8b478', true));
        if (flash.includes(item)) { const p = this.add.particles(x, -h / 2 + 158, 'spark', { speed: { min: 60, max: 280 }, lifespan: 600, scale: { start: 1, end: 0 }, tint: 0xffb04a, blendMode: 'ADD', emitting: false }); box.add(p); p.explode(22); }
      });
      const now = heroPower(id), then = heroPower(id, { items: all.steps.map((x) => ({ ...x.item, plus: x.plus })) });
      say(0, -h / 2 + 284, all.count ? `Sức mạnh ${n(now)} lên ${n(then)} nếu rèn hết cỡ` : `Sức mạnh ${n(now)}`, FONT.text(25, '#f6e0b0', true));
      if (!all.count) say(0, -h / 2 + 318, full ? 'Cả bộ đã rèn tối đa.' : 'Hết vàng để rèn tiếp.', FONT.text(21, '#b89c78'));
      const go = (once) => { const before = items.map((it) => it.plus), got = quickForge(id, once); if (!got.count) return; play('forge'); this.draw(); draw(items.filter((it, k) => it.plus > before[k])); };
      box.add(button(this, 0, h / 2 - 222, one.count ? `Mỗi món một bậc: ${n(one.cost)} vàng` : 'Mỗi món một bậc', () => go(true), { w: 560, h: 66, size: 28, enabled: one.count > 0 }));
      box.add(button(this, 0, h / 2 - 142, all.count ? `Rèn hết cỡ: ${n(all.cost)} vàng` : 'Rèn hết cỡ', () => go(false), { w: 560, h: 66, size: 28, primary: all.count > 0, enabled: all.count > 0 }));
      box.add(button(this, 0, h / 2 - 60, 'Đóng', close, { w: 240, h: 60, size: 28 }));
    };
    draw();
  }

  // Bấm hai lần mới bán, lỡ tay thì ba giây sau nút trở lại như cũ
  clear() {
    if (!this.sure) {
      this.sure = true; this.draw();
      this.time.delayedCall(3000, () => { if (this.sure) { this.sure = false; this.draw(); } });
      return;
    }
    const n = junk().length, gold = sellJunk();
    this.sure = false; this.picked = null;
    play('coin'); this.draw();
    notice(this, `Bán ${n} món, được ${gold} vàng.`);
  }

  craftRelic(id) {
    if (!canCraft(id)) return notice(this, heroLevel(id) < RELIC_LEVEL ? `Cường hóa tướng tới cấp ${RELIC_LEVEL} đã nhé.` : 'Chưa đủ vàng để đúc.');
    const item = craft(id);
    this.picked = null;
    play('forge'); play('ascended');
    this.draw();
    // Thần binh bay từ lò về ô của nó
    const tint = RARITY[DIVINE].color, veil = this.add.rectangle(360, 640, 720, 2000, 0x0d0708, 0.8).setDepth(3000), im = this.add.image(360, 600, `item-${item.base}`).setDepth(3002).setScale(0.1), halo = this.add.image(360, 600, 'glow').setDepth(3001).setTint(tint).setBlendMode('ADD').setDisplaySize(100, 100);
    const name = this.add.text(360, 830, itemName(item), FONT.title(50, '#f0c8ff')).setOrigin(0.5).setDepth(3003).setAlpha(0), p = this.add.particles(360, 600, 'spark', { speed: { min: 120, max: 620 }, lifespan: 900, scale: { start: 1.3, end: 0 }, tint: [tint, 0xffe0ff, 0xffc83a], blendMode: 'ADD', emitting: false }).setDepth(3001);
    name.setScale(Math.min(1, 640 / name.width));
    p.explode(70);
    this.tweens.add({ targets: halo, displayWidth: 760, displayHeight: 760, duration: 420, ease: 'Cubic.out' });
    this.tweens.add({ targets: im, scale: 1.45, angle: 360, duration: 480, ease: 'Back.out' });
    this.tweens.add({ targets: name, alpha: 1, delay: 380, duration: 220 });
    this.tweens.add({ targets: im, x: SLOT_X + 3 * 98, y: 420 + A, scale: 0.35, delay: 1500, duration: 380, ease: 'Cubic.in', onComplete: () => play('equip') });
    this.tweens.add({ targets: [veil, halo, name], alpha: 0, delay: 1600, duration: 280 });
    this.time.delayedCall(1920, () => { for (const o of [veil, halo, name, im, p]) o.destroy(); });
  }

  forge(item) {
    if (!forge(item)) return notice(this, item.plus >= MAX_PLUS ? 'Món này đã rèn tối đa.' : 'Chưa đủ vàng. Đi ải để kiếm thêm nhé.');
    play('forge');
    this.draw();
    const p = this.add.particles(92, 946 + FOOT, 'spark', { speed: { min: 60, max: 260 }, lifespan: 600, scale: { start: 1, end: 0 }, tint: 0xffb04a, blendMode: 'ADD', emitting: false });
    p.explode(26);
    this.time.delayedCall(800, () => p.destroy());
  }

  sell(item) {
    if (item.by) return notice(this, 'Tháo món này ra trước đã.');
    sell(item);
    play('coin');
    this.picked = null;
    this.draw();
  }
}
