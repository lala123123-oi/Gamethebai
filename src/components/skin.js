// Hình của tướng theo bậc tiến hóa. Chỉ nạp bậc đang cần, vì mỗi bậc là ba ảnh lớn: người, chân dung, đôi cánh.
import { spriteSvg, portraitSvg, shoulder } from '../assets/heroArt.js';
import { fusedPortrait, fusedSprite } from '../assets/fusionArt.js';
import { EVO_ART, twinWingsSvg, wingsSvg } from '../assets/evoArt.js';
import { ALL_GOD, DUO_KEYS, FUSION_KEYS, bigSvg, godKeys } from '../assets/godArt.js';
import { artUrl } from '../assets/artFiles.js';
import { championById, ROLES } from '../champions/champions.js';
import { duosIn } from '../champions/duos.js';
import { FUSIONS } from '../champions/fusions.js';
import { EVOLUTION, MAX_EVO } from '../champions/evolution.js';
import { THEMES } from '../animations/spectacle.js';
import { evoOf, save } from '../progress/save.js';

export const uri = (svg) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const keyOf = (kind, id, evo) => `${kind}-${id}+${evo}`;

const tintOf = (id) => ROLES[championById(id).role].color;
export const avatarUrl = (id, evo = 0) => artUrl(id, evo ? 'card_avatar_awake' : 'card_avatar') ?? uri(portraitSvg(id, tintOf(id), evo));

/* ---------- Tranh sảnh chờ và tranh tuyệt kỹ: nạp khi cần, tách hẳn khỏi hình dùng trong trận ---------- */
const queueArt = (scene, key, url) => { if (url && !scene.textures.exists(key)) scene.load.image(key, url); };
export const queueLobby = (scene, ...ids) => ids.forEach((id) => queueArt(scene, `lobby-${id}`, artUrl(id, 'lobby_model')));
export const queueUltimate = (scene, ...ids) => ids.forEach((id) => queueArt(scene, `ult-${id}`, artUrl(id, 'ultimate_art')));
// Lông vũ, tà áo chạm mép tranh thì nhạt dần ra ngoài, thay vì đứt thành vệt thẳng
function soften(scene, key) {
  if (!scene.textures.exists(key) || scene.textures.get(key).soft) return;
  const image = scene.textures.get(key).getSourceImage(), { width: w, height: h } = image, canvas = document.createElement('canvas'), ctx = canvas.getContext('2d');
  canvas.width = w; canvas.height = h; ctx.drawImage(image, 0, 0);
  const fade = ctx.createLinearGradient(0, 0, w, 0); [[0, 0], [0.075, 1], [0.925, 1], [1, 0]].forEach(([at, a]) => fade.addColorStop(at, `rgba(0,0,0,${a})`));
  ctx.globalCompositeOperation = 'destination-in'; ctx.fillStyle = fade; ctx.fillRect(0, 0, w, h);
  scene.textures.remove(key); scene.textures.addCanvas(key, canvas).soft = true;
}
// Tranh sảnh chờ vừa trong khung rộng w, cao w * 4/3. ready: gọi lại khi tranh đã lên (lần đầu phải chờ nạp một chút)
export function wearLobby(scene, hero, id, w, ready) {
  const key = `lobby-${id}`, h = (w * 4) / 3;
  const put = () => { if (!hero.scene) return; soften(scene, key); hero.setTexture(scene.textures.exists(key) ? key : `sprite-${id}`); hero.setDisplaySize((h * hero.frame.width) / hero.frame.height, h).setVisible(true); ready?.(); };
  hero.want = key;
  if (scene.textures.exists(key) || !artUrl(id, 'lobby_model')) return put();
  hero.setVisible(false);
  queueLobby(scene, id);
  scene.load.once('complete', () => { if (hero.want === key) put(); });
  scene.load.start();
}
export function lobbyImage(scene, x, y, w, id, ready) {
  const hero = scene.add.image(x, y, `sprite-${id}`).setOrigin(0.5, 0.985).setDisplaySize(w, (w * 4) / 3);
  wearLobby(scene, hero, id, w, ready);
  return hero;
}

// Gọi trong preload() của một màn
export function queueSkin(scene, id, evo) {
  if (!evo || scene.textures.exists(keyOf('sprite', id, evo))) return;
  scene.load.image(keyOf('sprite', id, evo), uri(spriteSvg(id, true, evo)));
  scene.load.image(keyOf('portrait', id, evo), avatarUrl(id, evo));
  scene.load.image(keyOf('wings', id, evo), uri(wingsSvg(id, evo)));
}
// Vật khổng lồ trong tuyệt kỹ của tướng đã tiến hóa: chỉ nạp khi sắp vào trận hay xem chiêu
const queueBig = (scene, keys) => { for (const key of keys) if (!scene.textures.exists(`fx-${key}`)) scene.load.image(`fx-${key}`, uri(bigSvg(key))); };
export function queueGod(scene, id, evo) { if (evo) queueBig(scene, godKeys(id, evo)); }
// Chiêu hợp kích của những cặp đủ hai người trong danh sách
export const queueDuos = (scene, ids) => duosIn(ids).forEach((d) => queueBig(scene, DUO_KEYS[d.id] ?? []));
// Hình và vật khổng lồ của người hợp thể. forms: lấy từ fusionsIn() hay FUSIONS
export function queueFusions(scene, forms) {
  for (const form of forms) {
    for (const id of form.pair) queueSkin(scene, id, MAX_EVO);
    queueBig(scene, FUSION_KEYS[form.id] ?? []);
    if (scene.textures.exists(keyOf('sprite', form.id, MAX_EVO))) continue;
    scene.load.image(keyOf('sprite', form.id, MAX_EVO), uri(fusedSprite(form)));
    scene.load.image(keyOf('portrait', form.id, MAX_EVO), uri(fusedPortrait(form)));
    scene.load.image(keyOf('wings', form.id, MAX_EVO), uri(twinWingsSvg(form.front, form.pair.find((id) => id !== form.front))));
  }
}
// Bỏ những bậc chỉ xem thử, để đỡ tốn bộ nhớ. Gọi trong init(), lúc chưa có hình nào trên màn. keep: những tướng sắp hiện
export function trimSkins(scene, ...keep) {
  const need = new Set([...[...keep, ...save.team].filter(Boolean).flatMap((id) => [1, 2, 3].flatMap((evo) => godKeys(id, evo))), ...[keep, save.team].flatMap(duosIn).flatMap((d) => [...(DUO_KEYS[d.id] ?? []), ...(FUSION_KEYS[d.id] ?? [])])]);
  for (const key of ALL_GOD) if (!need.has(key) && scene.textures.exists(`fx-${key}`)) scene.textures.remove(`fx-${key}`);
  for (const key of scene.textures.getTextureKeys()) {
    const [, id, evo] = key.match(/^(?:sprite|portrait|wings)-(\w+)\+(\d)$/) ?? [];
    const art = key.match(/^ult-(\w+)$/)?.[1];
    if (art && !keep.includes(art) && !save.team.includes(art)) scene.textures.remove(key);
    if (FUSIONS[id]) { if (![keep, save.team].some((list) => FUSIONS[id].pair.every((x) => list.includes(x)))) scene.textures.remove(key); continue; }
    if (id && !keep.includes(id) && !(save.owned.includes(id) && evoOf(id) === Number(evo))) scene.textures.remove(key);
  }
}
// kind: sprite | portrait. Chưa nạp thì dùng hình gốc
export const skinKey = (scene, kind, id, evo = evoOf(id)) => (evo && scene.textures.exists(keyOf(kind, id, evo)) ? keyOf(kind, id, evo) : `${kind}-${id}`);

// Đôi cánh, gốc ở giữa hai vai. unit: một đơn vị của hình tướng dài bao nhiêu điểm ảnh (bề rộng hiển thị / 600)
export function wingImage(scene, x, y, unit, id, evo) {
  const key = keyOf('wings', id, evo);
  return evo && scene.textures.exists(key) ? scene.add.image(x, y, key).setOrigin(0.5, 520 / 864).setScale((1080 * unit) / 780) : null;
}
// Sau lưng hình tướng đứng ở các màn ngoài trận. Bậc 1: cánh. Bậc 2: thêm ấn môn phái và binh khí bay vòng. Bậc 3: thêm nhật quang, vòng binh khí xòe và tàn vàng bay lên.
// hero: ảnh có gốc (0.5, 0.985)
export function regalia(scene, hero, id, evo = evoOf(id)) {
  const unit = hero.displayHeight / 800, s = shoulder(id), x = hero.x + (s.x - 300) * unit, y = hero.y + (s.y - 788) * unit, box = scene.add.container(x, y);
  const w = wingImage(scene, 0, 0, unit, id, evo);
  if (!w) return box;
  const light = scene.add.image(0, 0, 'glow').setDisplaySize(unit * 900, unit * 900).setTint(EVOLUTION[evo].color).setBlendMode('ADD').setAlpha(0.5), k = w.scaleX;
  if (evo > 1) {
    const t = THEMES[id], [name, , tint] = EVO_ART[id].wing, spin = (o, ms, dir = 1) => scene.tweens.add({ targets: o, angle: 360 * dir, duration: ms, repeat: -1 }), put = (key, size, color, alpha) => { const o = scene.add.image(0, 0, key).setDisplaySize(size, size).setTint(color).setBlendMode('ADD').setAlpha(alpha); box.add(o); return o; };
    if (evo > 2) { spin(put('fx-rays', unit * 1250, EVOLUTION[3].color, 0.55), 40000); spin(put(`fx-${t.seal}`, unit * 860, EVOLUTION[3].color, 0.75), 30000, -1); } else spin(put(`fx-${t.seal}`, unit * 760, EVOLUTION[2].color, 0.7), 26000);
    const arms = Array.from({ length: evo > 2 ? 12 : 6 }, () => { const o = scene.add.image(0, 0, `fx-${name}`); o.setScale((unit * (evo > 2 ? 190 : 170)) / o.height); if (tint) o.setTint(Number(tint.replace('#', '0x'))); box.add(o); return o; }), st = { a: 0 };
    const place = () => arms.forEach((o, i) => { const a = st.a + (i / arms.length) * Math.PI * 2, r = unit * 350; if (evo > 2) o.setPosition(Math.cos(a) * r, Math.sin(a) * r).setAngle(a * 57.2958 + 90); else o.setPosition(Math.cos(a) * r, Math.sin(a) * r * 0.5 + unit * 60).setAngle(Math.cos(a) * 26).setAlpha(0.65 + 0.35 * Math.sin(a)); });
    place(); const orbit = scene.tweens.add({ targets: st, a: Math.PI * 2, duration: evo > 2 ? 24000 : 9000, repeat: -1, onUpdate: place }); box.once('destroy', () => orbit.remove());
    if (evo > 2) box.add(scene.add.particles(0, unit * 330, 'spark', { x: { min: -unit * 300, max: unit * 300 }, speedY: { min: -unit * 420, max: -unit * 160 }, lifespan: 2200, frequency: 70, scale: { start: 0.9, end: 0 }, tint: [EVOLUTION[3].color, ...t.colors], blendMode: 'ADD' }));
  }
  box.add([light, w]);
  box.once('destroy', () => scene.tweens?.killTweensOf([...box.list])); // đổi tướng liên tục cũng không dồn hiệu ứng cũ lại
  scene.tweens.add({ targets: w, scaleX: k * 1.05, scaleY: k * 0.97, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  scene.tweens.add({ targets: light, alpha: 0.2, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return box;
}
