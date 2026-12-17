// Cảnh thần binh phát động: bảy bóng món đồ xòe sau lưng tướng, rồi phóng vào địch hoặc xoay vòng truyền sức cho đồng đội.
import { relicKey } from '../progress/items.js';
import { play } from '../audio/sound.js';
import { THEMES } from './spectacle.js';
import { burst, fadeOut, fly, glow, impact, ring, tween, wait } from './fx.js';

export async function relicShow(scene, me, targets, id, strike) {
  const { colors } = THEMES[id], { x, y } = me.center, up = me.dir, n = 7, key = `item-${relicKey(id)}`;
  const item = (size, depth) => { const im = scene.add.image(x, y, key).setDepth(depth); return im.setScale(size / im.width); };
  glow(scene, { x, y }, colors[0], 360, 520);
  ring(scene, { x, y }, colors[0], 120, 420);
  play('equip');
  // Xòe quạt: món ở giữa to nhất
  const fan = Array.from({ length: n }, (_, i) => {
    const u = i - 3, a = u * 0.42, im = item(u ? 62 - Math.abs(u) * 5 : 104, 1700 - Math.abs(u)), full = im.scale;
    im.setScale(full * 0.2).setAngle(u * 24);
    scene.tweens.add({ targets: im, x: x + Math.sin(a) * 118, y: y + up * Math.cos(a) * 96, scale: full, duration: 190, delay: Math.abs(u) * 26, ease: 'Back.out' });
    return im;
  });
  await wait(scene, 330);
  const foes = targets.filter((v) => v.side !== me.side), seen = foes.length ? foes : targets;
  if (!seen.length || (seen.length === 1 && seen[0] === me)) { // cho chính mình: quay một vòng rồi nhập vào thẻ
    await Promise.all(fan.map((im, i) => tween(scene, { targets: im, x, y, angle: 360, scale: im.scale * 0.3, alpha: 0.2, duration: 240, delay: i * 16, ease: 'Quad.in' })));
    fan.forEach((im) => im.destroy());
    burst(scene, { x, y }, colors, 22, 1.1);
    return;
  }
  play('whoosh');
  await Promise.all(fan.map(async (im, i) => {
    const to = seen[i % seen.length].center, from = { x: im.x, y: im.y }, side = (i - 3) * 34;
    const trail = scene.add.particles(0, 0, 'spark', { follow: im, lifespan: 240, frequency: 14, scale: { start: 0.8, end: 0 }, tint: colors, blendMode: 'ADD' }).setDepth(1650);
    await wait(scene, i * 22);
    im.setScale(Math.min(im.scale, 70 / im.width));
    await fly(scene, im, from, { x: (from.x + to.x) / 2 + side, y: (from.y + to.y) / 2 + up * 40 }, to, strike ? 210 : 260, (k) => im.setAngle(im.angle + 14 + k * 10));
    if (strike) impact(scene, to, colors[0], 70); else burst(scene, to, colors, 6);
    trail.stop(); scene.time.delayedCall(260, () => trail.destroy());
    fadeOut(scene, im, 90);
  }));
}
