// Diễn các sự kiện của Combat Engine thành chuyển động. Mỗi hàm trả về Promise.
import { FONT, HEAD, SIZE, TOP } from '../config.js';
import { STATUS } from '../effects/statusEffects.js';
import { play } from '../audio/sound.js';
import { ATTACKS, dash } from './attacks.js';
import { burst, fadeOut, flash, glow, impact, picture, ring, slash, tween, wait } from './fx.js';
import { THEMES, bloom, landActive, landUltimate, nameplate, openActive, openUltimate, splash, strike } from './spectacle.js';
import { CLIMAX } from './climax.js';
import { ACTIVES, ACTIVE_HITS } from './actives.js';
import { lens } from './camera.js';
import { fusedSkill } from './fusionShow.js';
import { DUO_LOOK, duoSkill } from './duoShow.js';
import { godSkill, unfold } from './godStage.js';
import { bossSkill } from './bossShow.js';
import { demonSkill } from './demonShow.js';
import { relicShow } from './relicShow.js';
import { PER_HIT, PER_WAVE, ULTIMATES } from './ultimates.js';

const TINT = { phys: 0xff9a4a, magic: 0x9db8ff };

export function floatText(scene, view, text, color, size = 28) {
  const t = scene.add.text(view.center.x + (Math.random() * 30 - 15), view.center.y - 20, text, FONT.title(size, color)).setOrigin(0.5).setDepth(2000).setScale(0.4);
  scene.tweens.add({ targets: t, scale: 1, duration: 140, ease: 'Back.out' });
  scene.tweens.add({ targets: t, y: t.y - 70, alpha: 0, duration: 750, delay: 260, onComplete: () => t.destroy() });
}

// Số sát thương: đập vào mắt rồi văng lên theo đường cong. crowd: nhiều mục tiêu đứng sát nhau, số nhỏ lại và bay thẳng để không đè lên nhau. nth: nhát thứ mấy lên cùng một mục tiêu, đứng so le
function damageText(scene, view, text, color, size, crit, crowd, nth = 0) {
  const side = nth % 2 ? 1 : -1, c = view.isBoss && !view.staged ? view.aim() : view.center, x = crowd ? c.x : c.x + side * (nth ? 34 : 8), y = c.y - 10 + [0, 44, -44, 88][nth % 4];
  const t = scene.add.text(x, y, text, FONT.title(crowd ? Math.min(crit ? 50 : 42, size) : size, color)).setOrigin(0.5).setDepth(crit ? 2001 : 2000).setScale(crowd ? 1.35 : crit ? 2.6 : 1.9).setAlpha(0.4).setAngle(side * (crit ? 8 : 3)).setStroke('#1a0806', 8);
  if (crit) { const s = picture(scene, 'star', x, y, crowd ? 130 : 190, 1999).setTint(0xffb020).setBlendMode('ADD'); scene.tweens.add({ targets: s, angle: 60, scale: s.scale * 1.5, alpha: 0, duration: 320, onComplete: () => s.destroy() }); }
  scene.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 120, ease: 'Cubic.in' });
  if (!crowd) scene.tweens.add({ targets: t, x: x + side * 46, duration: 900, delay: 160 });
  scene.tweens.add({ targets: t, y: y - (crowd ? 46 : 84), duration: 420, delay: 160, ease: 'Quad.out' });
  scene.tweens.add({ targets: t, alpha: 0, duration: 300, delay: 760, onComplete: () => t.destroy() });
}

// Bảng đếm liên kích cho chiêu đánh nhiều nhát: bên phải, sát dưới thanh trên khi đang lên sân khấu, còn lại thì ở khe giữa hai đội
function comboBoard(scene, total, staged) {
  if (total < 3) return { add() {}, close() {} };
  const n = scene.add.text(0, 0, '', FONT.title(34, '#ffe08a')).setOrigin(1, 0.5), sum = scene.add.text(0, 2, '', FONT.text(28, '#ffffff', true)).setOrigin(1, 0.5), plate = scene.add.graphics();
  const inner = scene.add.container(0, 0, [plate, n, sum]), box = scene.add.container(0, 0, [inner]).setDepth(2450).setAlpha(0), cam = scene.cameras.main, at = { x: SIZE.w - 14, y: staged ? 122 + HEAD : 608 };
  // Ống kính phóng to hay rung thì bảng vẫn đứng yên một chỗ trên màn hình
  const pin = () => { const z = cam.zoom, mx = cam.scrollX + SIZE.w / 2, my = cam.scrollY + SIZE.h / 2; box.setPosition(mx + (at.x - SIZE.w / 2) / z, my + (at.y - TOP - SIZE.h / 2) / z).setScale(1 / z); };
  pin(); scene.events.on('prerender', pin); box.once('destroy', () => scene.events.off('prerender', pin));
  let hits = 0, all = 0;
  return {
    add(amount) {
      hits++; all += amount; n.setText(`Liên kích ${hits}`); sum.setText(all.toLocaleString('vi-VN')).setX(-16); n.setX(-34 - sum.width);
      const w = n.width + sum.width + 64, p = [[-w, -25], [0, -25], [0, 25], [-w + 18, 25]].map(([x, y]) => ({ x, y }));
      plate.clear().fillStyle(0x120709, 0.9).fillPoints(p, true).lineStyle(3, 0xd0a45a).strokePoints(p, true);
      box.setAlpha(1); scene.tweens.killTweensOf(inner); inner.setScale(1.12); scene.tweens.add({ targets: inner, scale: 1, duration: 130, ease: 'Quad.out' });
    },
    close() { scene.tweens.add({ targets: box, alpha: 0, delay: 620, duration: 240, onComplete: () => box.destroy() }); },
  };
}

// Thẻ trúng đòn: chớp trắng, bật lùi, tóe lửa. Chí mạng thì rung sân.
function hitReact(scene, view, tint, crit) {
  if (view.isBoss) { // Boss to: mỗi đòn trúng một đầu, đầu đó giật lùi
    const c = view.aim();
    burst(scene, c, tint, crit ? 28 : 16, crit ? 1.5 : 1.1); impact(scene, c, tint, crit ? 150 : 100); view.react(crit);
    if (crit) { scene.cameras.main.shake(140, 0.007); lens(scene).shock(c, 0.4, 340, 260); }
    return;
  }
  burst(scene, view.center, tint, crit ? 28 : 16, crit ? 1.4 : 1);
  impact(scene, view.center, tint, crit ? 130 : 80);
  if (crit) { scene.cameras.main.shake(160, 0.009); lens(scene).shock(view.center, 0.45, 340, 260).kick(0.03, view.center); }
  const lit = scene.add.image(view.sprite.x, view.sprite.y, view.sprite.texture.key).setDisplaySize(view.sprite.displayWidth, view.sprite.displayHeight).setOrigin(view.sprite.originX, view.sprite.originY).setBlendMode('ADD');
  view.card.addAt(lit, view.card.getIndex(view.sprite) + 1);
  scene.tweens.add({ targets: lit, alpha: 0, duration: 190, ease: 'Quad.in', onComplete: () => lit.destroy() });
  scene.tweens.add({ targets: view.card, y: -view.dir * (crit ? 34 : 18), angle: (Math.random() < 0.5 ? -1 : 1) * (crit ? 12 : 6), scaleX: 0.93, scaleY: 1.06, duration: 70, yoyo: true, ease: 'Quad.out', onComplete: () => view.card.setPosition(0, 0).setAngle(0).setScale(1) });
}

async function projectile(scene, from, to, tint, big) {
  const a = from.center, b = to.center, orb = scene.add.image(a.x, a.y + from.dir * 60, 'glow').setTint(tint).setBlendMode('ADD').setDepth(1600).setDisplaySize(big ? 130 : 70, big ? 130 : 70);
  const trail = scene.add.particles(0, 0, 'spark', { follow: orb, lifespan: 260, frequency: 12, scale: { start: 0.9, end: 0 }, tint, blendMode: 'ADD' }).setDepth(1550);
  play('whoosh');
  await tween(scene, { targets: orb, x: b.x, y: b.y, duration: 230, ease: 'Quad.in' });
  orb.destroy(); trail.stop();
  scene.time.delayedCall(300, () => trail.destroy());
}

// id: tướng ra đòn. Đòn chạm kêu tiếng của tướng đó; hiệu ứng kèm theo thì im để không lấn tiếng chiêu
function playResult(r, id) {
  if (r.kind === 'damage') { play(id ? `${id}.hit` : 'hit'); if (r.crit) play('crit'); }
  else if (r.kind === 'reflect') play('clang');
  else if (r.kind === 'revive') play('hoalinh.revive');
  else if (r.kind === 'immune') play('clang');
  else if (r.id === 'freeze') play('nguyettam.ice');
  else if (r.kind === 'move' || r.kind === 'dodge') play('whoosh');
  else if (id && r.id !== 'stun') return;
  else if (r.kind === 'heal') play('heal');
  else if (r.kind === 'status' && STATUS[r.id].bad) play(r.id === 'stun' ? 'stun' : r.id === 'burn' ? 'burn' : 'debuff');
  else play('buff');
}

// Niết bàn: thẻ hóa tro, đôi cánh lửa bung ra từ tro rồi nâng thẻ dậy
async function rebirth(scene, v, r) {
  const { x, y } = v.center;
  await tween(scene, { targets: v.card, alpha: 0.12, scale: 0.8, duration: 260 });
  const wings = picture(scene, 'phwings', x, y - 10, 360, v.home.y - 1), w = wings.scaleX;
  wings.setScale(w * 0.15, w * 0.5);
  flash(scene, 0xff7a1a, 0.4, 300); glow(scene, v.center, 0xffb040, 420, 700); burst(scene, v.center, [0xffd060, 0xff4a1a], 40, 1.7); floatText(scene, v, r.name, '#ffd27a', 34);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 6.28, o = picture(scene, 'phfeather', x, y, 16, 1700).setAngle(a * 57.3 + 90); scene.tweens.add({ targets: o, x: x + Math.cos(a) * 190, y: y + Math.sin(a) * 190, alpha: 0, duration: 640, ease: 'Cubic.out', onComplete: () => o.destroy() }); }
  scene.tweens.add({ targets: v.card, alpha: 1, scale: 1, duration: 320, ease: 'Back.out' });
  await tween(scene, { targets: wings, scaleX: w, scaleY: w, y: y - 40, duration: 360, ease: 'Back.out' });
  await wait(scene, 320); fadeOut(scene, wings, 300);
}

// Hạ gục: khựng hình. Nếu là kẻ cuối cùng của đội thì quay chậm, tiến sát
function finish(scene, views, v, theme) {
  const cam = lens(scene), over = [...views.values()].every((o) => o.side !== v.side || o.dead);
  if (!over) return cam.hold(90).kick(0.05, v.center);
  cam.ink(theme?.colors[0] ?? 0xffb04a, 90).hold(900, 0.22).focus(v.center, 0.28, 700).shock(v.center, 1, 900, 700).blur(v.center, 0.7);
}

// Hiện kết quả từng hiệu ứng lên mục tiêu. theme: màu của tướng ra đòn; big: đang là tuyệt kỹ
async function showResults(scene, views, results, gap, { perHit, perWave, me, theme, big, id } = {}) {
  let n = 0, wave = -1;
  const blows = results.filter((r) => r.kind === 'damage'), foes = new Set(blows.map((r) => r.uid)).size, crowd = foes > 2 && blows.length === foes, board = comboBoard(scene, blows.length, views.get(blows[0]?.uid)?.staged), end = blows.at(-1);
  for (const r of results) {
    const v = views.get(r.uid);
    if (perWave && r.kind === 'damage') {
      if (r.wave !== wave) { wave = r.wave; await perWave(scene, [...new Set(results.filter((x) => x.kind === 'damage' && x.wave === wave).map((x) => views.get(x.uid)))], wave, me); }
      if (r === blows.find((x) => x.wave === wave)) { const hit = blows.filter((x) => x.wave === wave).map((x) => views.get(x.uid)); if (wave === end.wave) { strike(scene, hit, theme); } else lens(scene).shock({ x: 360, y: v.center.y }, 0.8, 520, 620).kick(0.05, v.center); }
      bloom(scene, v.center, theme, 0.8);
    }
    if (perHit && r.kind === 'damage') {
      await perHit(scene, v, n++, me);
      if (big && r === end) { await CLIMAX[id]?.(scene, { me, targets: [v], c: v.center }); strike(scene, [v], theme); }
      bloom(scene, v.center, theme, big ? 1 : 0.8);
    }
    v.apply(r.snap);
    playResult(r, id);
    if (r.kind === 'damage') { hitReact(scene, v, theme?.colors[0] ?? TINT[r.type], r.crit || big); damageText(scene, v, r.blocked === r.amount ? 'Khiên đỡ' : `-${r.amount - r.blocked}`, r.crit ? '#ffd24a' : big ? '#fff0c0' : '#ff8a6a', 36 + (r.crit ? 14 : 0) + (big ? 14 : 0), r.crit, crowd, blows.filter((x) => x.uid === r.uid).indexOf(r)); if (r.note) floatText(scene, me, r.note, '#c8f0ff', 30); board.add(r.amount); if (r.crit && !big) lens(scene).hold(55); if (r.dead) finish(scene, views, v, theme); if (gap) await wait(scene, gap); }
    if (r.kind === 'heal') { burst(scene, v.center, 0x9fd06a, 8); floatText(scene, v, `+${r.amount}`, '#b8e07a', 30); }
    if (r.kind === 'shield') { ring(scene, v.center, 0xffe9a0, 110, 360); floatText(scene, v, `Khiên ${r.amount}`, '#fff0c0', 24); }
    if (r.kind === 'cleanse') { burst(scene, v.center, 0xffffff, 14); floatText(scene, v, `Giải ${STATUS[r.id].name}`, '#ffffff', 24); }
    if (r.counter) { slash(scene, v.center, 30, 0x7ad0ff, { size: 260 }); floatText(scene, views.get(r.by), r.counter, '#a8e0ff', 28); }
    if (r.kind === 'reflect') { hitReact(scene, v, 0xe8b84a); floatText(scene, v, `-${r.amount}`, '#e8c07a', 28); }
    if (r.kind === 'energy') floatText(scene, v, `${r.amount > 0 ? '+' : ''}${r.amount} năng lượng`, r.amount > 0 ? '#ffd27a' : '#a8c8ff', 22);
    if (r.kind === 'dodge') { floatText(scene, v, 'Né', '#e8f4ff', 40); scene.tweens.add({ targets: v.card, x: 46, angle: 9, duration: 110, yoyo: true, hold: 120, ease: 'Quad.out', onComplete: () => v.card.setPosition(0, 0).setAngle(0) }); }
    if (r.kind === 'revive') await rebirth(scene, v, r);
    if (r.kind === 'immune') floatText(scene, v, 'Miễn nhiễm', '#ffd0a0', 30);
    if (r.kind === 'ready') floatText(scene, v, 'Hồi chiêu', '#c8d8ff', 24);
    if (r.kind === 'extraTurn') floatText(scene, v, 'Đi ngay', '#ffe08a', 30);
    if (r.kind === 'move') v.moveTo(r.row, r.lane);
    if (r.kind === 'status' && !r.quiet) floatText(scene, crowd ? { center: { x: v.center.x, y: v.center.y + 74 } } : v, STATUS[r.id].name, STATUS[r.id].color, 24); // đông mục tiêu: chữ nằm dưới con số
  }
  board.close();
}

export async function playSkill(scene, views, unit, ev) {
  const me = views.get(unit.uid), hits = ev.results.filter((r) => r.kind === 'damage'), ult = ev.kind === 'ultimate';
  if (unit.champ.boss) return (unit.champ.id === 'huyetma' ? demonSkill : bossSkill)(scene, { me, views, ev, show: (list) => showResults(scene, views, list, 0, { me, theme: THEMES[unit.champ.id], big: ult, id: unit.champ.id }) });
  if (unit.champ.fused) { // người hợp thể: đòn nào cũng có cảnh riêng
    const struck = ev.results.filter((r) => views.get(r.uid).side !== me.side), seen = [...new Set((struck.length ? struck : ev.results).map((r) => r.uid))].map((uid) => views.get(uid)), theme = DUO_LOOK[unit.champ.id];
    await fusedSkill(scene, { me, targets: seen, unit, ev, show: (list) => showResults(scene, views, list, list.filter((r) => r.kind === 'damage').length > 1 ? 40 : 0, { me, theme, big: ult, id: unit.champ.front }) });
    scene.events.emit('skill-end');
    me.apply(ev.snap);
    return wait(scene, 200);
  }
  const theme = THEMES[unit.champ.id], perHit = ult ? PER_HIT[unit.champ.id] : ev.kind === 'active' && ACTIVE_HITS[unit.champ.id], perWave = ult && PER_WAVE[unit.champ.id];
  const { evo, champ: { id } } = unit;
  if (ev.kind === 'duo') { // hai người cùng ra chiêu: luôn có sân khấu riêng, dù đã tiến hóa hay chưa
    const struck = ev.results.filter((r) => views.get(r.uid).side !== me.side), seen = [...new Set((struck.length ? struck : ev.results).map((r) => r.uid))].map((uid) => views.get(uid)), mate = views.get(ev.mate), theme = DUO_LOOK[ev.duo];
    await duoSkill(scene, { me, targets: seen, unit, mate, ev, show: (list) => showResults(scene, views, list, list.filter((r) => r.kind === 'damage').length > 1 ? 40 : 0, { me, theme, big: true, id }) });
    scene.events.emit('skill-end');
    me.apply(ev.snap);
    return wait(scene, 200);
  }
  const targets = [...new Set((hits.length ? hits : ev.results).map((r) => r.uid))].map((uid) => views.get(uid));
  if (ult && evo && targets.length) { // tướng đã tiến hóa có tuyệt kỹ và cảnh diễn riêng
    const struck = targets.filter((v) => v.side !== me.side), seen = struck.length ? struck : targets;
    await godSkill(scene, { me, targets: seen, unit, ev, show: (list) => showResults(scene, views, list, list.filter((r) => r.kind === 'damage').length > 1 ? 40 : 0, { me, theme, big: true, id }) });
    scene.events.emit('skill-end');
    me.apply(ev.snap);
    return wait(scene, 200);
  }
  let close = null, fold = null;
  if (ult) { play(`${unit.champ.id}.call`); await splash(scene, unit, ev.name, FONT); close = openUltimate(scene, unit.champ.id, me, targets, views); }
  else if (ev.kind === 'active') { nameplate(scene, me, ev.name, theme, FONT); close = openActive(scene, me, theme); }
  if (evo && close) fold = unfold(scene, me, id, evo);

  const melee = unit.champ.row === 'front' && hits.length, show = { basic: ATTACKS[unit.champ.id]?.basic, active: ACTIVES[unit.champ.id], ultimate: ULTIMATES[unit.champ.id] }[ev.kind];
  if (show) {
    if (targets.length) await show(scene, { me, targets });
  } else if (melee) {
    await dash(scene, me, targets[0].root.x, targets[0].root.y - me.dir * 120);
  } else {
    await tween(scene, { targets: me.root, y: me.home.y + me.dir * 24, duration: 130, yoyo: !hits.length });
    if (hits.length) await Promise.all([...new Set(hits.map((h) => h.uid))].map((uid) => projectile(scene, me, views.get(uid), TINT[hits[0].type], ult)));
  }
  if (ult && !perHit && !perWave && targets.length) await CLIMAX[unit.champ.id]?.(scene, { me, targets, c: { x: targets.reduce((s, v) => s + v.center.x, 0) / targets.length, y: targets.reduce((s, v) => s + v.center.y, 0) / targets.length } });
  if (close && !perHit && !perWave) (ult ? landUltimate : landActive)(scene, targets, theme, unit.champ.id, hits.length > 0);
  await showResults(scene, views, ev.results, hits.length > 1 && !perWave ? 70 : 0, { perHit, perWave, me, theme, big: ult, id });
  scene.events.emit('skill-end');
  close?.(); fold?.();
  me.apply(ev.snap);
  await wait(scene, 240);
  await tween(scene, { targets: me.root, x: me.home.x, y: me.home.y, ...(me.dead ? {} : { alpha: 1, scale: 1 }), duration: 200 });
  me.root.setDepth(me.home.y);
  await wait(scene, 120);
}

export async function playPassive(scene, views, ev) {
  if (ev.relic) { // thần binh: hiện hình món đồ rồi mới ra kết quả
    const me = views.get(ev.uid), seen = [...new Set(ev.results.map((r) => r.uid))].map((uid) => views.get(uid)), theme = THEMES[ev.relic];
    floatText(scene, { center: { x: Math.max(190, Math.min(530, me.center.x)), y: me.center.y + 62 } }, ev.name, '#f0c8ff', 28); // tên dài, đứng sát mép thì dời vào
    await relicShow(scene, me, seen, ev.relic, ev.results.some((r) => r.kind === 'damage'));
    await showResults(scene, views, ev.results, 0, { me, theme, id: ev.relic });
    return wait(scene, 160);
  }
  if (ev.results.some((r) => r.kind === 'shield')) floatText(scene, views.get(ev.uid), ev.name, '#ffd98a', 30);
  await showResults(scene, views, ev.results, 0);
  await wait(scene, 220);
}

export async function playDot(scene, views, ev) {
  const v = views.get(ev.uid);
  v.apply(ev.snap);
  play('burn');
  burst(scene, v.center, STATUS[ev.id].toxic ? 0x8ae03a : ev.id === 'hellfire' ? 0xff2a6a : 0xff7a2c, 12);
  floatText(scene, v, `-${ev.amount}`, STATUS[ev.id].color, 28);
  await wait(scene, 320);
}
