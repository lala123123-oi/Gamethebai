// Thanh người chơi phía trên và thanh chuyển màn phía dưới.
import { COLOR, FONT, SIZE, END, HEAD, TOP } from '../config.js';
import { soundButton } from './ui.js';
import { play } from '../audio/sound.js';
import { save, toggleRich } from '../progress/save.js';
import { xpNeeded } from '../progress/stages.js';
import { onPress } from './press.js';

export function playerBar(scene) {
  const box = scene.add.container(0, HEAD), g = scene.add.graphics(), need = xpNeeded(save.level);
  const text = (...a) => { const t = scene.add.text(...a); box.add(t); return t; };
  box.add(g);
  g.fillStyle(COLOR.ink, 0.9).fillRect(0, TOP - HEAD, SIZE.w, 92 + HEAD - TOP).fillStyle(COLOR.bronze).fillRect(0, 92, SIZE.w, 3);
  g.fillStyle(COLOR.bronze).fillCircle(54, 52, 42).fillStyle(0x5a1c16).fillCircle(54, 52, 37);
  text(54, 50, String(save.level), FONT.title(42)).setOrigin(0.5);
  text(112, 14, 'Người giữ lửa', FONT.text(22, '#f6e0b0', true));
  g.fillStyle(COLOR.bronzeDark).fillRect(112, 50, 284, 22).fillStyle(COLOR.ink).fillRect(114, 52, 280, 18).fillStyle(0xc4582e).fillRect(114, 52, (280 * save.xp) / need, 18);
  text(254, 60, `${save.xp}/${need}`, FONT.text(16, '#ffffff', true)).setOrigin(0.5);
  g.fillStyle(0xe8b84a).fillCircle(590, 48, 14).fillStyle(0x8a6222).fillCircle(590, 48, 8);
  text(614, 40, save.rich ? 'Vô hạn' : save.gold.toLocaleString('vi-VN'), FONT.text(24, '#ffd98a', true)).setOrigin(0, 0.5);
  text(614, 66, save.rich ? 'Chạm để tắt' : 'Chạm: vô hạn', FONT.text(15, '#b89c78')).setOrigin(0, 0.5);
  box.add(onPress(scene.add.zone(642, 46, 152, 84).setInteractive({ useHandCursor: true }), () => { toggleRich(); play('coin'); scene.scene.restart(); }));
  box.add(soundButton(scene, 484, 48, { w: 146, h: 52, size: 21 }));
  return box;
}

const TABS = [['Home', 'Thành'], ['Formation', 'Đội Hình'], ['Collection', 'Tướng']];

export function navBar(scene) {
  const y = END - 86, w = SIZE.w / TABS.length, g = scene.add.graphics();
  g.fillStyle(COLOR.ink).fillRect(0, y, SIZE.w, 86).fillStyle(COLOR.bronze).fillRect(0, y, SIZE.w, 3);
  TABS.forEach(([key, label], i) => {
    const on = scene.scene.key === key;
    if (on) g.fillStyle(COLOR.red).fillRect(i * w + 8, y + 10, w - 16, 68);
    scene.add.text(i * w + w / 2, y + 44, label, FONT.title(30, on ? '#ffe2a8' : '#b89c78')).setOrigin(0.5);
    onPress(scene.add.zone(i * w + w / 2, y + 43, w, 86).setInteractive({ useHandCursor: true }), () => { if (!on) { play('tap'); scene.scene.start(key); } });
  });
}
