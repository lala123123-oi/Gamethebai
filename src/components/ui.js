// Các mảnh giao diện dùng lại: khung, nút, khung chân dung, dòng thông báo.
import { COLOR, FONT, SIZE, END } from '../config.js';
import { skinKey } from './skin.js';
import { cycleMode, modeName, play } from '../audio/sound.js';
import { onPress } from './press.js';

// Phong cảnh phủ kín màn hình, máy dài thì phóng to ra
export const backdrop = (scene, key) => scene.add.image(360, 640, key).setScale(SIZE.h / 1280);

// Khung viền đồng có góc vát và đinh tán
export function panel(scene, x, y, w, h, { fill = COLOR.panel, alpha = 0.94, cut = 14 } = {}) {
  const g = scene.add.graphics({ x, y });
  const shape = (i, k) => [[i + k, i], [w - i - k, i], [w - i, i + k], [w - i, h - i - k], [w - i - k, h - i], [i + k, h - i], [i, h - i - k], [i, i + k]].map(([a, b]) => ({ x: a, y: b }));
  g.fillStyle(COLOR.ink, 1).fillPoints(shape(-3, cut), true);
  g.fillStyle(COLOR.bronze, 1).fillPoints(shape(0, cut), true);
  g.fillStyle(COLOR.bronzeDark, 1).fillPoints(shape(3, cut), true);
  g.fillStyle(fill, 1).fillPoints(shape(6, cut), true);
  g.setAlpha(alpha);
  return g;
}

export function button(scene, x, y, label, onClick, { w = 280, h = 60, size = 28, primary = false, enabled = true } = {}) {
  const box = scene.add.container(x, y);
  const base = primary ? COLOR.red : COLOR.panelLight;
  const normal = panel(scene, -w / 2, -h / 2, w, h, { fill: base, alpha: 1 });
  const hover = panel(scene, -w / 2, -h / 2, w, h, { fill: primary ? COLOR.redLight : 0x553226, alpha: 1 }).setVisible(false);
  const text = scene.add.text(0, -2, label, FONT.title(size, enabled ? '#f6e0b0' : '#8d7a60')).setOrigin(0.5);
  box.add([normal, hover, text]).setSize(w, h).setInteractive({ useHandCursor: true });
  box.on('pointerover', () => hover.setVisible(true)).on('pointerout', () => { hover.setVisible(false); box.setScale(1); });
  box.on('pointerdown', () => box.setScale(0.96));
  onPress(box, () => { box.setScale(1); play('tap'); onClick(); });
  box.label = text;
  return box;
}

// Nút đổi chế độ âm thanh
export function soundButton(scene, x, y, size) {
  const b = button(scene, x, y, modeName(), () => { cycleMode(); b.label.setText(modeName()); }, size);
  return b;
}

export function portrait(scene, x, y, id, size, frame = COLOR.bronze, evo = 0) {
  const box = scene.add.container(x, y);
  const g = scene.add.graphics();
  g.fillStyle(COLOR.ink).fillRect(-size / 2 - 5, -size / 2 - 5, size + 10, size + 10);
  g.fillStyle(frame).fillRect(-size / 2 - 3, -size / 2 - 3, size + 6, size + 6);
  box.add([g, scene.add.image(0, 0, skinKey(scene, 'portrait', id, evo)).setDisplaySize(size, size)]).setSize(size, size);
  return box;
}

let current = null;
export function notice(scene, message) {
  current?.destroy();
  const t = scene.add.text(0, 0, message, FONT.text(22, '#f6e0b0', true)).setOrigin(0.5);
  const box = current = scene.add.container(SIZE.w / 2, END - 130).setDepth(5000);
  box.add([panel(scene, -t.width / 2 - 28, -26, t.width + 56, 52, { alpha: 1 }), t]);
  box.once('destroy', () => { if (current === box) current = null; });
  scene.tweens.add({ targets: box, alpha: 0, delay: 1800, duration: 400, onComplete: () => box.destroy() });
}

// Tàn lửa bay lên
export function embers(scene, area, frequency = 130) {
  return scene.add.particles(0, 0, 'spark', {
    x: { min: area.x, max: area.x + area.w }, y: area.y, lifespan: { min: 3000, max: 6000 }, frequency,
    speedY: { min: -110, max: -45 }, speedX: { min: -25, max: 35 }, scale: { start: 0.5, end: 0 }, alpha: { start: 0.9, end: 0 }, blendMode: 'ADD',
  });
}
