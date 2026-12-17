// Chữ lớn giữa trận: Liên Sát khi hạ địch liên tiếp, Trảm Thủ khi chém đầu Boss. Dải mực vát chéo, chữ đóng xuống từng tiếng, mảnh vỡ văng ra.
import { FONT } from '../config.js';
import { play } from '../audio/sound.js';
import { lens } from '../animations/camera.js';
import { burst, flash, tween, wait } from '../animations/fx.js';

export const CHAIN = [null, null, 'Song Sát', 'Tam Sát', 'Tứ Sát', 'Ngũ Sát', 'Diệt Môn'];
const HEAT = [[0xff9a3a, 0xffe0a0], [0xff9a3a, 0xffe0a0], [0xffa02a, 0xffe8b0], [0xff6a1a, 0xffd080], [0xff3a1a, 0xffc060], [0xe01a3a, 0xffb0a0], [0xb02aff, 0xffd0ff]];
const css = (c) => `#${c.toString(16).padStart(6, '0')}`;

// power: 2 tới 6, càng cao càng dữ
export async function shout(scene, big, small, { power = 2, y = 558, tint } = {}) {
  const [a, b] = tint ?? HEAT[Math.min(6, power)], D = 2600, all = [], add = (o, d = 0) => { all.push(o); return o.setDepth(D + d); }, size = 104 + power * 7;
  const box = add(scene.add.container(360, y)).setAngle(-6), g = scene.add.graphics(), words = big.split(' ');
  // Dải mực: thân vát, hai mép răng cưa, viền sáng
  const half = 82 + power * 4, teeth = (s) => Array.from({ length: 15 }, (_, i) => ({ x: s * (480 - i * 68.5), y: s * (half + (i % 2 ? 16 + (i * 7) % 13 : 0)) }));
  const shape = [...teeth(-1), ...teeth(1)];
  g.fillStyle(a, 0.9).fillPoints(shape.map((q) => ({ x: q.x, y: q.y * 1.09 })), true).fillStyle(0x0d0508, 0.97).fillPoints(shape, true);
  for (const s of [-1, 1]) g.fillStyle(b).fillRect(-480, s * (half - 14) - 2, 960, 4).fillStyle(a, 0.8).fillRect(-480, s * (half - 24) - 1, 960, 2);
  for (let i = 0; i < 4 + power * 2; i++) { const x = -420 + ((i * 163) % 840), h = half - 26; g.lineStyle(2 + (i % 3), a, 0.35).lineBetween(x - 60, h, x + 60, -h); }
  box.add(g).setScale(1, 0.02);
  scene.tweens.add({ targets: box, scaleY: 1, duration: 120, ease: 'Back.out' });
  if (power > 3) flash(scene, a, 0.12 * power - 0.2, 200);
  await wait(scene, 70);
  const texts = words.map((w) => scene.add.text(0, 8, w, FONT.title(size, css(b))).setOrigin(0.5).setStroke('#2a0606', 12).setShadow(0, 0, css(a), 24, true, true).setAlpha(0)), wide = texts.reduce((s, o) => s + o.width + 6, 0), fit = Math.min(1, 660 / wide);
  let x = (-wide * fit) / 2;
  for (const o of texts) {
    o.x = x + ((o.width + 6) * fit) / 2; x += (o.width + 6) * fit; box.add(o.setScale(fit * 2.8));
    scene.tweens.add({ targets: o, scale: fit, alpha: 1, duration: 105, ease: 'Cubic.in', onComplete: () => { play('stamp'); scene.cameras.main.shake(110, 0.004 + power * 0.002); burst(scene, { x: 360 + o.x, y }, [a, b], 8 + power * 3, 0.9 + power * 0.1); } });
    await wait(scene, 120);
  }
  if (small) box.add(scene.add.text(0, half + 22, small, FONT.text(27, '#fff4dc', true)).setOrigin(0.5).setStroke('#0d0508', 8));
  lens(scene).shock({ x: 360, y }, 0.25 + power * 0.1, 500, 500).kick(0.015 * power, { x: 360, y });
  // Vệt sáng lướt qua chữ và mảnh vỡ văng hai bên
  const shine = scene.add.rectangle(-520, 0, 46, half * 1.7, 0xffffff, 0.5).setAngle(18).setBlendMode('ADD'); box.add(shine);
  scene.tweens.add({ targets: shine, x: 520, duration: 330, ease: 'Quad.in' });
  for (let i = 0; i < 6 + power * 3; i++) {
    const s = i % 2 ? 1 : -1, r = 9 + ((i * 7) % 16), o = add(scene.add.triangle(360 + s * 160, y, 0, -r, r * 0.8, r, -r * 0.6, r * 0.5, i % 3 ? a : b), 1);
    scene.tweens.add({ targets: o, x: 360 + s * (260 + ((i * 53) % 190)), y: y + (((i * 71) % 300) - 150), angle: s * 300, alpha: 0, duration: 520 + ((i * 31) % 260), ease: 'Cubic.out' });
  }
  await wait(scene, 380 + power * 50);
  tween(scene, { targets: box, x: 900, alpha: 0, duration: 190, ease: 'Cubic.in' });
  await wait(scene, 120);
  scene.time.delayedCall(500, () => all.forEach((o) => o.destroy()));
}
