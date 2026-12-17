// Chiêu hợp kích: màn mở chia đôi hai gương mặt, rồi mỗi cặp một cảnh riêng (duoScenes.js). Dữ liệu cặp ở champions/duos.js.
import { FONT, SIZE, TOP } from '../config.js';
import { duoOf } from '../champions/duos.js';
import { play } from '../audio/sound.js';
import { flash, tween, wait } from './fx.js';
import { lens } from './camera.js';
import { THEMES } from './spectacle.js';
import { cssOf, makeStage, title } from './godStage.js';
import { DUO_SCENES } from './duoScenes.js';

const X = SIZE.w / 2, WIDE = SIZE.w + 120;
// Bảng màu và hình hạt của từng cặp, cùng kiểu với THEMES
export const DUO_LOOK = {
  songkiem: { colors: [0x3aa8ff, 0xf0fbff, 0x6affd8], seal: 'seal-sword', shape: 'blade', own: true },
  chungco: { colors: [0xffa41e, 0xffe890, 0xff5a1a], seal: 'seal-coin', shape: 'coin' },
  phuongma: { colors: [0xff5a14, 0xffd060, 0xe0183a], seal: 'seal-phoenix', shape: 'phfeather', own: true },
  vanco: { colors: [0x5ae01a, 0xe8ffa0, 0x9a3aff], seal: 'seal-gear', shape: 'needle' },
  langnguyet: { colors: [0x8ac8ff, 0xfff0b0, 0xffc83a], seal: 'seal-wolf', shape: 'crescent2' },
  banghai: { colors: [0x2ab0ff, 0xeafcff, 0x3a7aff], seal: 'seal-icelotus', shape: 'icepetal', own: true },
  songlien: { colors: [0xff5a92, 0xd8ffe8, 0x2ad090], seal: 'seal-petal', shape: 'petal' },
  luongnghi: { colors: [0x9a7aff, 0xffffff, 0x4a5ab0], seal: 'seal-sword', shape: 'soul', own: true },
  machoa: { colors: [0xe8301a, 0x2a0a14, 0xff9a3a], seal: 'seal-brush', shape: 'shard' },
  huyetluyen: { colors: [0xff3a14, 0xffc84a, 0xc00a1a], seal: 'seal-fang', shape: 'flame' },
};

// Cắt tranh tuyệt kỹ (960x540, mặt ở 36% ngang, 44% dọc) thành nửa trên hoặc nửa dưới, mép cắt chéo
function half(scene, key, id, low, color, H, tilt) {
  const c = document.createElement('canvas'), x = c.getContext('2d'), W = SIZE.w;
  c.width = W; c.height = H;
  x.beginPath();
  (low ? [[0, tilt], [W, 0], [W, H], [0, H]] : [[0, 0], [W, 0], [W, H - tilt], [0, H]]).forEach(([a, b]) => x.lineTo(a, b));
  x.clip();
  x.fillStyle = '#0a0408'; x.fillRect(0, 0, W, H);
  if (scene.textures.exists(`ult-${id}`)) {
    const S = (H / 540) * 1.12, w = 960 * S;
    x.save();
    if (low) { x.translate(W, 0); x.scale(-1, 1); }
    x.drawImage(scene.textures.get(`ult-${id}`).getSourceImage(), 290 - 0.36 * w, (low ? 0.02 : -0.08) * H, w, 540 * S);
    x.restore();
  }
  const g = x.createLinearGradient(0, low ? 0 : H, 0, H * 0.5);
  g.addColorStop(0, cssOf(color)); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.globalAlpha = 0.55; x.fillStyle = g; x.fillRect(0, 0, W, H);
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addCanvas(key, c);
}

async function unveilPair(scene, pair, name, look) {
  const D = 2900, all = [], add = (o, d = 0) => { all.push(o); return o.setDepth(D + d); };
  const mid = TOP + SIZE.h / 2, tilt = 170, H = Math.round(SIZE.h / 2 + tilt / 2), lean = -Math.atan2(tilt, SIZE.w) * 57.3;
  const shade = add(scene.add.rectangle(-60, TOP - 60, WIDE, SIZE.h + 120, 0x030106).setOrigin(0)).setAlpha(0);
  pair.forEach((p, i) => half(scene, `duo-${i}`, p.id, i === 1, THEMES[p.id].colors[0], H, tilt));
  const top = add(scene.add.image(X - 800, TOP, 'duo-0').setOrigin(0.5, 0), 1), low = add(scene.add.image(X + 800, TOP + SIZE.h, 'duo-1').setOrigin(0.5, 1), 1);
  play(`${pair[0].id}.call`); play('duo.open');
  scene.tweens.add({ targets: shade, alpha: 1, duration: 120 });
  scene.tweens.add({ targets: top, x: X, duration: 230, ease: 'Expo.out' });
  await wait(scene, 130);
  play(`${pair[1].id}.call`);
  await tween(scene, { targets: low, x: X, duration: 230, ease: 'Expo.out' });
  // Hai nửa chạm nhau: đường nối lóe sáng
  flash(scene, 0xffffff, 0.7, 260); scene.cameras.main.shake(160, 0.016); lens(scene).shock({ x: X, y: mid }, 0.8, 600, 700);
  for (const [h, color, alpha] of [[26, look.colors[0], 0.5], [12, look.colors[1], 1], [5, 0xffffff, 1]]) add(scene.add.rectangle(X, mid, 900, h, color, alpha).setAngle(lean).setBlendMode('ADD'), 2);
  scene.tweens.add({ targets: top, y: TOP - 14, duration: 1400 }); scene.tweens.add({ targets: low, y: TOP + SIZE.h + 14, duration: 1400 });
  const band = add(scene.add.rectangle(X, mid, 940, 136, 0x0a0408, 0.88).setAngle(lean).setScale(1, 0), 3), rims = [-1, 1].map((s) => add(scene.add.rectangle(X, mid + s * 72, 940, 4, look.colors[1]).setAngle(lean).setAlpha(0), 4));
  scene.tweens.add({ targets: band, scaleY: 1, duration: 130 }); scene.tweens.add({ targets: rims, alpha: 1, duration: 130 });
  await title(scene, (o, d) => add(o, d).setAngle(lean), name, mid, 100, '#fff8e0', cssOf(look.colors[0]));
  pair.forEach((p, i) => {
    const o = add(scene.add.text(i ? X + 344 : X - 344, mid + (i ? 42 : -42), p.name, FONT.title(44, '#ffffff')).setOrigin(i, 0.5).setStroke('#0d0508', 10).setAngle(lean).setAlpha(0), 8);
    scene.tweens.add({ targets: o, alpha: 1, x: o.x + (i ? -14 : 14), duration: 200 });
  });
  await wait(scene, 620);
  return async () => { // xé đôi theo đường nối rồi mở ra cảnh chiêu
    flash(scene, look.colors[1], 0.8, 260);
    scene.tweens.killTweensOf([top, low]);
    scene.tweens.add({ targets: top, x: X - 500, y: TOP - 560, duration: 240, ease: 'Cubic.in' }); scene.tweens.add({ targets: low, x: X + 500, y: TOP + SIZE.h + 560, duration: 240, ease: 'Cubic.in' });
    await tween(scene, { targets: all, alpha: 0, duration: 250, ease: 'Cubic.in' });
    all.forEach((o) => { scene.tweens.killTweensOf(o); o.destroy(); });
    for (const i of [0, 1]) scene.textures.remove(`duo-${i}`);
  };
}

// Diễn trọn chiêu. mate: thẻ của người bạn; show(list): hiện sát thương lên thẻ
export async function duoSkill(scene, { me, mate, targets, unit, ev, show }) {
  const d = duoOf(unit.champ.id), look = DUO_LOOK[d.id];
  const both = [{ id: unit.champ.id, evo: unit.evo, name: unit.champ.name }, { id: mate.heroId, evo: mate.evo, name: mate.heroName }], pair = d.pair.map((id) => both.find((p) => p.id === id));
  const inside = new Set(targets.map((v) => v.uid)), outside = ev.results.filter((r) => !inside.has(r.uid));
  const open = await unveilPair(scene, pair, ev.name, look);
  lens(scene).mood(0.35, 0.5);
  const k = makeStage(scene, { me, targets: [...targets], unit, id: d.id, t: look });
  k.form();
  const heroes = pair.map((p) => (x, y, h, depth, flip = false) => k.cast(p.id, p.evo, x, y, h, depth).setFlipX(flip));
  const run = DUO_SCENES[d.id](k, ...heroes).catch((e) => console.error('Cảnh hợp kích lỗi', d.id, e)); // cảnh lỗi thì trận vẫn đi tiếp
  await open(); await run; await show(ev.results.filter((r) => inside.has(r.uid)));
  await wait(scene, 380);
  await k.close();
  await show(outside);
}
