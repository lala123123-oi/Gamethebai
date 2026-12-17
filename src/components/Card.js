// Thẻ tướng (đã tiến hóa thì khung đổi màu, có thêm ngọc bậc ở góc phải và nanh, vương miện quanh khung): khung đồng đúc, góc vát, ngọc màu theo vai trò, huy hiệu môn phái ở góc, tên ở dưới. Dùng ở mọi màn hình.
import { COLOR, FONT } from '../config.js';
import { play } from '../audio/sound.js';
import { ROLES } from '../champions/champions.js';
import { EVOLUTION } from '../champions/evolution.js';
import { evoOf } from '../progress/save.js';
import { skinKey } from './skin.js';

// Nanh và vương miện quanh khung của tướng bậc 2, bậc 3. tall: nanh và vương miện dài bao nhiêu so với bình thường
function spikesOf(g, w, h, cut, low, metal, evo, tall = 1) {
  const L = w * (evo > 2 ? 0.15 : 0.11) * (0.2 + tall * 0.8), fang = (s, v, len) => { const x0 = s * (w / 2 - 2), y0 = v < 0 ? -h / 2 : h / 2 - low; return [[x0 - s * cut * 1.5, y0], [x0 + s * len, y0 + v * len], [x0, y0 - v * cut * 2.4]]; };
  const spikes = [[-1, -1, L], [1, -1, L], [-1, 1, L * 0.7], [1, 1, L * 0.7]].map((q) => fang(...q));
  if (evo > 2) for (const [x0, tip, half] of [[0, 0.19, 0.05], [-0.1, 0.15, 0.045], [0.1, 0.15, 0.045], [-0.2, 0.1, 0.04], [0.2, 0.1, 0.04]]) spikes.push([[(x0 - half) * w, -h / 2 + 4], [x0 * 1.5 * w, -h / 2 - tip * w * tall], [(x0 + half) * w, -h / 2 + 4]]);
  for (const q of spikes) g.lineStyle(7, COLOR.ink).strokeTriangle(...q.flat()).fillStyle(metal).fillTriangle(...q.flat()).fillStyle(0xffffff, 0.55).fillTriangle(...q[0], ...q[1], (q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2);
}
// Cột ngọc bậc tiến hóa ở góc phải
function gemsOf(g, w, top, metal, evo) {
  for (let i = 0; i < evo; i++) {
    const q = w * 0.06, gx = w / 2 - w * 0.1, gy = top + w * 0.15 + i * q * 2.3, gem = (k) => [[0, -k], [k * 0.8, 0], [0, k], [-k * 0.8, 0]].map(([a, b]) => ({ x: gx + a, y: gy + b }));
    g.fillStyle(COLOR.ink).fillPoints(gem(q + 4), true).fillStyle(metal).fillPoints(gem(q), true).fillStyle(0xffffff, 0.8).fillPoints(gem(q * 0.4), true);
  }
}

// Lá bài trong trận: tranh kín mặt bài, tên và thanh máu nằm ở chân bài. UnitView phóng to cả lá lên
export const FIELD = { w: 138, h: 169, bar: 112, hp: 57, energy: 70 };
export function fieldCard(scene, champ, { tint, evo = 0 } = {}) {
  const { w, h, bar } = FIELD, metal = evo ? EVOLUTION[evo].color : 0xd0a45a, role = ROLES[champ.role].color, box = scene.add.container(0, 0).setSize(w, h), top = -h / 2, cut = 12;
  const shape = (i) => { const x = w / 2 - i, y = h / 2 - i, c = Math.max(3, cut - i * 0.6); return [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]].map(([a, b]) => ({ x: a, y: b })); };
  const g = scene.add.graphics();
  g.fillStyle(COLOR.ink, 0.55).fillPoints(shape(0).map((p) => ({ x: p.x + 5, y: p.y + 7 })), true);
  if (evo > 1) spikesOf(g, w, h, cut, 0, metal, evo, 0.5);
  for (const [i, color] of [[-3, COLOR.ink], [0, metal], [2.5, evo ? 0xffffff : COLOR.bronzeDark], [5, COLOR.ink]]) g.fillStyle(color).fillPoints(shape(i), true);
  const pic = scene.add.image(0, top + w / 2, skinKey(scene, 'portrait', champ.id, evo)).setDisplaySize(w - 10, w - 10);
  if (tint) pic.setTint(tint);
  const over = scene.add.graphics(), r = 9, x = w / 2 - 6.5, y = h / 2 - 6.5;
  // Chân bài tối dần để chữ và thanh máu luôn rõ
  over.fillGradientStyle(COLOR.ink, COLOR.ink, COLOR.ink, COLOR.ink, 0, 0, 0.94, 0.94).fillRect(-x, 14, x * 2, 24).fillStyle(COLOR.ink, 0.94).fillRect(-x, 38, x * 2, y - 38);
  over.fillStyle(metal).fillPoints([[-x, 34], [-30, 34], [-24, 31], [24, 31], [30, 34], [x, 34], [x, 35.5], [-x, 35.5]].map(([a, b]) => ({ x: a, y: b })), true);
  over.fillStyle(COLOR.ink); for (const sx of [-1, 1]) for (const sy of [-1, 1]) over.fillTriangle(sx * (x + 1), sy * (y + 1), sx * (x - 9), sy * (y + 1), sx * (x + 1), sy * (y - 9));
  over.fillStyle(COLOR.bronzeDark).fillRect(-bar / 2 - 2, FIELD.hp - 2, bar + 4, 23).fillStyle(0x0a0506).fillRect(-bar / 2, FIELD.hp, bar, 11).fillRect(-bar / 2, FIELD.energy, bar, 6);
  over.fillStyle(COLOR.ink).fillCircle(0, top + 2, r + 5).fillStyle(metal).fillCircle(0, top + 2, r + 3).fillStyle(role).fillCircle(0, top + 2, r).fillStyle(0xffffff, 0.45).fillCircle(-3, top - 1, 3);
  gemsOf(over, w, top, metal, evo);
  const name = scene.add.text(0, 45.5, champ.short ?? champ.name, FONT.text(19, '#fff0cc', true)).setOrigin(0.5).setStroke('#0d0708', 4).setResolution(1.5);
  name.setScale(Math.min(1, (w - 18) / name.width));
  box.add([g, pic, over, name, scene.add.image(-w / 2 + 15, top + 16, `sect-${champ.sect}`).setDisplaySize(33, 33)]);
  box.pic = pic;
  return box;
}

export function card(scene, x, y, champ, w = 148, { sub = '', tint, evo = evoOf(champ.id) } = {}) {
  const h = w * 1.22, cut = w * 0.11, role = ROLES[champ.role].color, metal = evo ? EVOLUTION[evo].color : 0xd0a45a, box = scene.add.container(x, y).setSize(w, h);
  const shape = (i) => [
    [-w / 2 + cut + i / 2, -h / 2 + i], [w / 2 - cut - i / 2, -h / 2 + i], [w / 2 - i, -h / 2 + cut + i / 2], [w / 2 - i, h / 2 - cut * 1.6],
    [cut * 1.2, h / 2 - i], [0, h / 2 + cut * 0.5 - i], [-cut * 1.2, h / 2 - i], [-w / 2 + i, h / 2 - cut * 1.6], [-w / 2 + i, -h / 2 + cut + i / 2],
  ].map(([a, b]) => ({ x: a, y: b }));
  const g = scene.add.graphics();
  g.fillStyle(COLOR.ink, 0.5).fillEllipse(6, h / 2, w * 0.95, h * 0.2);
  if (evo > 1) spikesOf(g, w, h, cut, cut * 1.6, metal, evo);
  for (const [i, color] of [[-4, COLOR.ink], [0, metal], [3, evo ? 0xffffff : COLOR.bronzeDark], [7, COLOR.ink], [9, 0x2a1815]]) g.fillStyle(color).fillPoints(shape(i), true);

  const size = w - 22, top = -h / 2;
  const pic = scene.add.image(0, top + 11 + size / 2, skinKey(scene, 'portrait', champ.id, evo)).setDisplaySize(size, size);
  if (tint) pic.setTint(tint);

  const over = scene.add.graphics(), r = w * 0.075;
  over.fillStyle(0x2a1815).fillTriangle(-size / 2 - 1, top + 10, -size / 2 + cut, top + 10, -size / 2 - 1, top + 11 + cut).fillTriangle(size / 2 + 1, top + 10, size / 2 - cut, top + 10, size / 2 + 1, top + 11 + cut);
  over.fillStyle(COLOR.ink).fillCircle(0, top + 2, r + 5).fillStyle(metal).fillCircle(0, top + 2, r + 3).fillStyle(role).fillCircle(0, top + 2, r).fillStyle(0xffffff, 0.45).fillCircle(-r * 0.3, top + 2 - r * 0.35, r * 0.3);
  gemsOf(over, w, top, metal, evo);
  const name = scene.add.text(0, top + size + 11, champ.short ?? champ.name, FONT.text(Math.max(20, Math.round(w * 0.135)), '#f6e0b0', true)).setOrigin(0.5, 0);
  name.setScale(Math.min(1, (w - 16) / name.width)); // tên dài thì ép cho vừa khung
  const badge = scene.add.image(-w / 2 + w * 0.12, top + w * 0.12, `sect-${champ.sect}`).setDisplaySize(w * 0.27, w * 0.27);
  box.add([g, pic, over, name, badge]);
  if (sub) box.add(scene.add.text(w / 2 - 12, top + size + 8, sub, FONT.text(Math.round(w * 0.11), '#ffd27a', true)).setOrigin(1, 1).setStroke('#0d0708', 4));
  box.pic = pic;
  return box;
}

// Ô trống khi xếp đội
export function emptySlot(scene, x, y, w = 148) {
  const h = w * 1.22, g = scene.add.graphics();
  g.fillStyle(COLOR.ink, 0.6).fillRoundedRect(-w / 2, -h / 2, w, h, 12).lineStyle(3, COLOR.bronzeDark).strokeRoundedRect(-w / 2, -h / 2, w, h, 12).strokeCircle(0, 0, w * 0.2);
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4, c = Math.cos(a) * w, s = Math.sin(a) * w;
    g.lineBetween(c * 0.25, s * 0.25, c * 0.32, s * 0.32);
  }
  return scene.add.container(x, y, [g]).setSize(w, h);
}

export function tappable(box, onTap) {
  return box.setInteractive({ useHandCursor: true })
    .on('pointerdown', () => box.setScale(0.95))
    .on('pointerout', () => box.setScale(1))
    .on('pointerup', () => { box.setScale(1); play('tap'); onTap(); });
}
