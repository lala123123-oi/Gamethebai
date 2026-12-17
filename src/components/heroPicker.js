// Hàng chọn tướng và ô trang bị, dùng chung cho màn Cường Hóa, Tiến Hóa và Trang Bị.
import { COLOR, FONT } from '../config.js';
import { championById } from '../champions/champions.js';
import { DIVINE, ITEMS, RARITY } from '../progress/items.js';
import { save, heroLevel } from '../progress/save.js';
import { button } from './ui.js';
import { skinKey } from './skin.js';
import { card, tappable } from './Card.js';

let page = 0;
let chosen = null; // nhớ tướng đang xem khi chuyển qua lại giữa các màn
export const chosenHero = () => (save.owned.includes(chosen) ? chosen : (chosen = save.captain));

export function pickHero(id) { const at = save.owned.indexOf(id); if (at >= 0) { chosen = id; page = Math.floor(at / 5); } }

export function heroRow(scene, box, y, onPick) {
  // Đủ chỗ cho 6 thẻ; đông hơn thì 5 thẻ và một nút sang trang
  const many = save.owned.length > 6, pages = Math.ceil(save.owned.length / 5);
  if (many) box.add(button(scene, 650, y, `${(page % pages) + 1}/${pages}`, () => { page = (page + 1) % pages; onPick(); }, { w: 100, h: 128, size: 34 }));
  (many ? save.owned.slice((page % pages) * 5, (page % pages) * 5 + 5) : save.owned).forEach((id, i) => {
    const x = 70 + i * 116;
    box.add(tappable(card(scene, x, y, championById(id), 106, { sub: `Cấp ${heroLevel(id)}` }), () => { chosen = id; onPick(); }));
    if (id === chosenHero()) box.add(scene.add.rectangle(x, y + 2, 116, 146).setStrokeStyle(4, 0xffd27a));
  });
}

// Ô vuông viền theo độ hiếm. item = null thì để trống.
export function itemBox(scene, x, y, size, item, onTap, selected = false) {
  const g = scene.add.graphics(), h = size / 2, edge = item ? RARITY[item.rarity].color : COLOR.bronzeDark;
  g.fillStyle(COLOR.ink).fillRect(-h - 2, -h - 2, size + 4, size + 4).fillStyle(edge).fillRect(-h, -h, size, size).fillStyle(0x21130f).fillRect(-h + 4, -h + 4, size - 8, size - 8);
  if (item) g.fillStyle(edge, 0.22).fillRect(-h + 4, -h + 4, size - 8, size - 8);
  if (selected) g.lineStyle(4, 0xffe7a8).strokeRect(-h - 4, -h - 4, size + 8, size + 8);
  const box = scene.add.container(x, y, [g]).setSize(size, size);
  if (item) {
    if (item.rarity === DIVINE) { // đồ Thần: hào quang thở sau món đồ, viền sáng kép
      const halo = scene.add.image(0, 0, 'glow').setDisplaySize(size * 0.96, size * 0.96).setTint(edge).setBlendMode('ADD'), beat = scene.tweens.add({ targets: halo, alpha: { from: 0.85, to: 0.3 }, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
      halo.once('destroy', () => beat.remove());
      box.add([halo, scene.add.rectangle(0, 0, size - 1, size - 1).setStrokeStyle(2, 0xffe0ff, 0.9)]);
    }
    box.add(scene.add.image(0, 0, `item-${item.base}`).setDisplaySize(size * (ITEMS[item.base].hero ? 0.92 : 0.76), size * (ITEMS[item.base].hero ? 0.92 : 0.76)));
    if (item.plus) box.add(scene.add.text(h - 6, h - 4, `+${item.plus}`, FONT.text(18, '#ffe7a8', true)).setOrigin(1).setStroke('#0d0708', 4));
    if (item.by) box.add(scene.add.image(-h + 18, -h + 18, skinKey(scene, 'portrait', item.by)).setDisplaySize(28, 28));
  }
  return onTap ? tappable(box, onTap) : box;
}
