// Thẻ tướng: một kiểu lá bài dùng ở mọi màn. Khung đồng góc vát, ngọc màu theo vai trò ở đỉnh, huy hiệu môn phái ở góc. Đã tiến hóa thì khung đổi màu, thêm ngọc bậc, nanh và vương miện.
import { COLOR, FONT } from '../config.js';
import { play } from '../audio/sound.js';
import { onPress } from './press.js';
import { ROLES } from '../champions/champions.js';
import { EVOLUTION } from '../champions/evolution.js';
import { evoOf } from '../progress/save.js';
import { skinKey } from './skin.js';

// Nanh và vương miện quanh khung của tướng bậc 2, bậc 3
function spikesOf(g, w, h, cut, metal, evo) {
  const L = w * (evo > 2 ? 0.09 : 0.066), fang = (s, v, len) => { const x0 = s * (w / 2 - 2), y0 = (v * h) / 2; return [[x0 - s * cut * 1.5, y0], [x0 + s * len, y0 + v * len], [x0, y0 - v * cut * 2.4]]; };
  const spikes = [[-1, -1, L], [1, -1, L], [-1, 1, L * 0.7], [1, 1, L * 0.7]].map((q) => fang(...q));
  if (evo > 2) for (const [x0, tip, half] of [[0, 0.095, 0.05], [-0.1, 0.075, 0.045], [0.1, 0.075, 0.045], [-0.2, 0.05, 0.04], [0.2, 0.05, 0.04]]) spikes.push([[(x0 - half) * w, -h / 2 + 4], [x0 * 1.5 * w, -h / 2 - tip * w], [(x0 + half) * w, -h / 2 + 4]]);
  for (const q of spikes) g.lineStyle(7, COLOR.ink).strokeTriangle(...q.flat()).fillStyle(metal).fillTriangle(...q.flat()).fillStyle(0xffffff, 0.55).fillTriangle(...q[0], ...q[1], (q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2);
}

// Mặt lá bài, vẽ theo cỡ chuẩn FIELD rồi phóng to thu nhỏ: tranh kín mặt, tên nằm trên dải tối ở chân bài.
// low: mép trên của dải tên; bars: chừa chỗ cho thanh máu và thanh nộ dưới tên; font: cỡ chữ tên
export const FIELD = { w: 138, h: 169, bar: 112, hp: 57, energy: 70 };
function face(scene, champ, { tint, evo, low, bars, font }) {
  const { w, h, bar } = FIELD, metal = evo ? EVOLUTION[evo].color : 0xd0a45a, role = ROLES[champ.role].color, box = scene.add.container(0, 0).setSize(w, h), top = -h / 2, cut = 12;
  const shape = (i) => { const x = w / 2 - i, y = h / 2 - i, c = Math.max(3, cut - i * 0.6); return [[-x + c, -y], [x - c, -y], [x, -y + c], [x, y - c], [x - c, y], [-x + c, y], [-x, y - c], [-x, -y + c]].map(([p, q]) => ({ x: p, y: q })); };
  const g = scene.add.graphics();
  g.fillStyle(COLOR.ink, 0.55).fillPoints(shape(0).map((p) => ({ x: p.x + 5, y: p.y + 7 })), true);
  if (evo > 1) spikesOf(g, w, h, cut, metal, evo);
  for (const [i, color] of [[-3, COLOR.ink], [0, metal], [2.5, evo ? 0xffffff : COLOR.bronzeDark], [5, COLOR.ink]]) g.fillStyle(color).fillPoints(shape(i), true);
  const pic = scene.add.image(0, top + w / 2, skinKey(scene, 'portrait', champ.id, evo)).setDisplaySize(w - 10, w - 10);
  if (tint) pic.setTint(tint);
  const over = scene.add.graphics(), r = 9, x = w / 2 - 6.5, y = h / 2 - 6.5;
  // Chân bài tối dần để chữ luôn rõ
  over.fillGradientStyle(COLOR.ink, COLOR.ink, COLOR.ink, COLOR.ink, 0, 0, 0.94, 0.94).fillRect(-x, low - 20, x * 2, 24).fillStyle(COLOR.ink, 0.94).fillRect(-x, low + 4, x * 2, y - low - 4);
  over.fillStyle(metal).fillPoints([[-x, low], [-30, low], [-24, low - 3], [24, low - 3], [30, low], [x, low], [x, low + 1.5], [-x, low + 1.5]].map(([p, q]) => ({ x: p, y: q })), true);
  over.fillStyle(COLOR.ink); for (const sx of [-1, 1]) for (const sy of [-1, 1]) over.fillTriangle(sx * (x + 1), sy * (y + 1), sx * (x - 9), sy * (y + 1), sx * (x + 1), sy * (y - 9));
  if (bars) over.fillStyle(COLOR.bronzeDark).fillRect(-bar / 2 - 2, FIELD.hp - 2, bar + 4, 23).fillStyle(0x0a0506).fillRect(-bar / 2, FIELD.hp, bar, 11).fillRect(-bar / 2, FIELD.energy, bar, 6);
  over.fillStyle(COLOR.ink).fillCircle(0, top + 2, r + 5).fillStyle(metal).fillCircle(0, top + 2, r + 3).fillStyle(role).fillCircle(0, top + 2, r).fillStyle(0xffffff, 0.45).fillCircle(-3, top - 1, 3);
  for (let i = 0; i < evo; i++) { // cột ngọc bậc tiến hóa ở góc phải
    const q = w * 0.06, gx = w / 2 - w * 0.1, gy = top + w * 0.15 + i * q * 2.3, gem = (k) => [[0, -k], [k * 0.8, 0], [0, k], [-k * 0.8, 0]].map(([p, o]) => ({ x: gx + p, y: gy + o }));
    over.fillStyle(COLOR.ink).fillPoints(gem(q + 4), true).fillStyle(metal).fillPoints(gem(q), true).fillStyle(0xffffff, 0.8).fillPoints(gem(q * 0.4), true);
  }
  const name = scene.add.text(0, (low + (bars ? FIELD.hp : y)) / 2, champ.short ?? champ.name, FONT.text(font, '#fff0cc', true)).setOrigin(0.5).setStroke('#0d0708', 4).setResolution(1.5);
  name.setScale(Math.min(1, (w - 16) / name.width)); // tên dài thì ép cho vừa khung
  box.add([g, pic, over, name, scene.add.image(-w / 2 + 15, top + 16, `sect-${champ.sect}`).setDisplaySize(33, 33)]);
  box.pic = pic;
  return box;
}

// Lá bài trong trận, có chỗ cho thanh máu. UnitView phóng to cả lá lên
export const fieldCard = (scene, champ, { tint, evo = 0 } = {}) => face(scene, champ, { tint, evo, low: 34, bars: true, font: 19 });

// Lá bài ở các màn ngoài trận. w: bề rộng; sub: dòng chữ nhỏ ngay trên tên
export function card(scene, x, y, champ, w = 148, { sub = '', tint, evo = evoOf(champ.id) } = {}) {
  const k = w / FIELD.w, font = Math.round(Math.max(20, 20 / k)), low = FIELD.h / 2 - 10 - font * 1.15; // thẻ nhỏ thì chữ tên vẫn giữ cỡ đọc được
  const inner = face(scene, champ, { tint, evo, low, font }).setScale(k), box = scene.add.container(x, y, [inner]).setSize(w, FIELD.h * k);
  if (sub) box.add(scene.add.text(w / 2 - 9, (low - 3) * k, sub, FONT.text(Math.max(13, Math.round(w * 0.12)), '#ffd27a', true)).setOrigin(1, 1).setStroke('#0d0708', 5));
  box.pic = inner.pic;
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
  box.setInteractive({ useHandCursor: true })
    .on('pointerdown', () => box.setScale(0.95))
    .on('pointerout', () => box.setScale(1));
  return onPress(box, () => { box.setScale(1); play('tap'); onTap(); });
}
