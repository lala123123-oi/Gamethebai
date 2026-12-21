// Kiểm tra luật chiến đấu: npm test
import assert from 'node:assert/strict';
import { CombatEngine, RULES } from '../src/combat/CombatEngine.js';
import { CHAMPIONS, TEST_TEAMS, championById } from '../src/champions/champions.js';
import { DUOS, DUO_ENERGY, DUO_REST } from '../src/champions/duos.js';

assert.equal(CHAMPIONS.length, 20);
assert.equal(new Set(CHAMPIONS.map((c) => c.id)).size, 20);

let win = 0, turns = 0;
const used = new Set(), N = 2000;
for (let i = 0; i < N; i++) {
  const e = new CombatEngine(TEST_TEAMS.ally, TEST_TEAMS.enemy, championById);
  e.start();
  while (!e.winner) {
    const before = new Map(e.units.map((u) => [u.uid, u.energy]));
    for (const ev of e.nextTurn()) {
      if (ev.t === 'turn') turns++;
      if (ev.t !== 'skill') continue;
      used.add(`${e.unit(ev.uid).champ.name}: ${ev.kind}`);
      assert.equal(ev.kind === 'ultimate', before.get(ev.uid) >= RULES.maxEnergy, 'đủ 100 năng lượng phải dùng tuyệt kỹ');
      if (ev.kind === 'basic') assert.equal(ev.snap.energy, Math.min(100, before.get(ev.uid) + RULES.basicEnergy));
    }
    for (const u of e.units) {
      assert.ok(u.hp >= 0 && u.hp <= u.champ.stats.hp && u.energy <= 100);
      assert.equal(u.alive, u.hp > 0);
    }
  }
  if (e.winner === 'ally') win++;
}
assert.equal(used.size, 18, 'cả 6 tướng phải dùng đủ 3 loại đòn');
console.log(`OK. ${N} trận, đội ta thắng ${((win / N) * 100).toFixed(1)}%, trung bình ${(turns / N).toFixed(1)} lượt mỗi trận.`);

// Từng chiêu mới
const at = (id, row, lane) => ({ id, row, lane });
const cast = (id, kind, enemies, mates = []) => {
  const e = new CombatEngine([at(id, championById(id).row, 0), ...mates], enemies, championById, () => 0.5);
  const u = e.units[0];
  return { e, u, r: e.runSkill(u, u.champ[kind]) };
};
{
  const { e, r } = cast('kinhngu', 'active', [at('thietson', 'front', 1), at('hoalinh', 'back', 1)]);
  assert.equal(e.units[2].row, 'front'); assert.equal(e.units[1].row, 'back'); assert.equal(r.filter((x) => x.kind === 'move').length, 2);
}
assert.equal(cast('kinhngu', 'ultimate', [at('thietson', 'front', 1), at('hoalinh', 'back', 1), at('daminh', 'front', 0)]).r.length, 2);
assert.equal(cast('bachhoa', 'ultimate', [at('thietson', 'front', 1)]).r.length, 5);
{
  const { e } = cast('dongnhan', 'ultimate', [at('thienco', 'back', 1)], [at('hoalinh', 'back', 1)]);
  const foe = e.units[2], tank = e.units[0];
  assert.equal(e.targets(foe, 'enemyWeakest')[0], tank, 'bị khiêu khích phải đánh Đồng Nhân');
  e.loseHp(tank, 99999); assert.equal(tank.hp, 1, 'bất tử');
  assert.ok(e.runSkill(foe, foe.champ.basic).some((x) => x.kind === 'reflect'));
}
{
  const { e, u } = cast('hoalinh', 'basic', [at('thietson', 'front', 1)], [at('thienco', 'back', 1)]), r = e.runSkill(u, { target: 'self', effects: [{ kind: 'extraTurn', target: 'allyStrongest' }] });
  assert.equal(e.queue[0].champ.id, 'thienco'); assert.ok(r.some((x) => x.kind === 'extraTurn'));
}
{
  const { e } = cast('thienco', 'basic', [at('thietson', 'front', 1)]);
  const foe = e.units[1]; foe.energy = 100; foe.cooldown = 0; foe.status.root = { turns: 1 };
  assert.equal(e.act(foe)[0].kind, 'basic', 'bị trói chỉ đánh thường');
}

{ // Thanh Huyền: giảm công, rút năng lượng, né đòn thường nhưng không né chiêu
  const { e, u, r } = cast('thanhhuyen', 'basic', [at('thietson', 'front', 1)]), foe = e.units[1];
  assert.ok(r.some((x) => x.id === 'sap')); assert.equal(e.factor(foe, 'dealt'), 0.9);
  foe.energy = 15; e.runSkill(u, u.champ.active); assert.equal(foe.energy, 10, 'trúng đòn +15 rồi bị rút 20');
  e.rng = () => 0.1; assert.deepEqual(e.runSkill(foe, foe.champ.basic).map((x) => x.kind), ['dodge']);
  assert.equal(e.runSkill(foe, foe.champ.ultimate)[0].kind, 'damage');
  u.status.stun = { turns: 1 }; assert.equal(e.runSkill(foe, foe.champ.basic)[0].kind, 'damage', 'choáng thì không né');
}
{ // Lăng Tiêu: nhắm địch yếu máu nhất, hạ gục thì nhanh thêm 30% tới hết lượt sau
  const { e, u } = cast('langtieu', 'basic', [at('thietson', 'front', 1), at('hoalinh', 'back', 1)]);
  e.units[2].hp = 5; u.energy = 100; e.queue = [u]; e.nextTurn();
  assert.ok(!e.units[2].alive && u.status.swift); assert.equal(e.speed(u), u.champ.stats.spd * 1.3);
  e.queue = [u]; e.nextTurn(); assert.ok(!u.status.swift);
}

{ // Nguyệt Tâm: bốn nhát, chỉ nhát cuối đóng băng; né được thì phản công
  const { e, u, r } = cast('nguyettam', 'ultimate', [at('thietson', 'front', 0)]), foe = e.units[1];
  assert.equal(r.filter((x) => x.kind === 'damage').length, 4);
  e.rng = () => 0.2; const again = e.runSkill(u, u.champ.ultimate).map((x) => x.kind + (x.id ?? ''));
  assert.equal(again.filter((x) => x === 'statusfreeze').length, 1); assert.equal(again.at(-1), 'statusfreeze');
  e.queue = [foe]; assert.ok(e.nextTurn().some((x) => x.t === 'skip'), 'đóng băng thì mất lượt');
  e.rng = () => 0.1; const hp = foe.hp, back = e.runSkill(foe, foe.champ.basic);
  assert.deepEqual(back.map((x) => x.kind), ['dodge', 'reflect']); assert.ok(foe.hp < hp);
}
{ // Tịnh Tâm: ba người yếu nhất, 55% công + 20% máu tối đa, nhân 1.2
  const { e, u } = cast('tinhtam', 'basic', [at('thietson', 'front', 0)], [at('daminh', 'front', 0), at('thietson', 'front', 1), at('hoalinh', 'back', 1)]);
  e.units[1].hp = 100; e.units[2].hp = 200; e.units[3].hp = 300;
  const r = e.runSkill(u, u.champ.ultimate).filter((x) => x.kind === 'heal');
  assert.equal(r.length, 3); assert.equal(r[0].amount, Math.round((u.champ.stats.mag * 0.55 + e.units[1].champ.stats.hp * 0.2) * 1.2));
}
{ // Dạ Minh: hạ gục thì hồi 15% máu và tăng 15% công
  const { e, u } = cast('daminh', 'basic', [at('thietson', 'front', 0), at('hoalinh', 'back', 1)]);
  u.hp = 100; e.units[2].hp = 5; u.energy = 100; e.queue = [u]; e.nextTurn();
  assert.equal(u.hp, 100 + Math.round(u.champ.stats.hp * 0.15)); assert.equal(e.factor(u, 'dealt'), 1.15); assert.ok(e.units[1].status.burn);
}
{ // Hỏa Linh: chỉ được xét hồi sinh ở lần gục đầu tiên
  const { e, u } = cast('hoalinh', 'basic', [at('thietson', 'front', 0)]), foe = e.units[1], max = u.champ.stats.hp;
  u.hp = 5; e.rng = () => 0.2; const r = e.runSkill(foe, foe.champ.basic);
  assert.equal(r[0].snap.hp, 0); assert.ok(r.some((x) => x.kind === 'revive' && x.snap.hp === Math.round(max * 0.2)) && u.alive);
  u.hp = 5; e.runSkill(foe, foe.champ.basic); assert.ok(!u.alive, 'mỗi trận một lần');
  const b = cast('hoalinh', 'basic', [at('thietson', 'front', 0)]); b.u.hp = 5; b.e.runSkill(b.e.units[1], b.e.units[1].champ.basic); assert.ok(!b.u.alive, 'trượt 25% thì gục');
  const d = cast('hoalinh', 'basic', [at('thietson', 'front', 0)]); d.u.hp = 5; d.u.status = { burn: { turns: 2, power: 100 }, poison: { turns: 2, power: 100 } }; d.e.rng = () => 0.2; d.e.queue = [d.u];
  assert.ok(d.e.nextTurn().some((x) => x.t === 'passive' && x.results[0].kind === 'revive') && d.u.alive, 'cháy chết cũng hồi sinh được');
}
{ // Xích Huyết: địch gục thì chém sang kẻ khác; ai gục cũng cộng Sát Ý, tối đa 25%
  const { e, u } = cast('xichhuyet', 'basic', [at('thietson', 'front', 0), at('hoalinh', 'back', 1), at('honglien', 'back', 2)]);
  e.units[2].hp = 5; const r = e.runSkill(u, u.champ.ultimate);
  assert.equal(r.filter((x) => x.kind === 'damage').length, 5); assert.ok(r[0].dead && new Set(r.map((x) => x.uid)).size > 1);
  e.queue = [u]; e.nextTurn(); assert.equal(u.status.bloodlust.stacks, 1); assert.equal(e.factor(u, 'dealt'), 1.05);
  u.status.bloodlust.stacks = 5; assert.ok(Math.abs(e.factor(u, 'dealt') - 1.25) < 1e-9);
}

{ // Tử Hư: bốn đợt trúng mọi địch, đợt cuối xuyên thủ; hai địch yếu nhất; mỗi mạng một tầng, tối đa 3; chí mạng 40%
  const foes = [at('thietson', 'front', 0), at('dongnhan', 'front', 1), at('honglien', 'back', 2), at('hoalinh', 'back', 1)], { e, u, r } = cast('tuhu', 'ultimate', foes), d = r.filter((x) => x.kind === 'damage');
  assert.deepEqual(d.map((x) => x.wave), [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]); assert.ok(d[12].amount > d[0].amount && d[8].amount === d[0].amount);
  for (const x of e.units.slice(1)) x.hp = x.champ.stats.hp;
  e.units[2].hp = 400; e.units[4].hp = 100; assert.deepEqual(e.targets(u, 'enemyWeakest2'), [e.units[4], e.units[2]]);
  for (const x of e.units.slice(2)) x.hp = 5;
  u.energy = 100; e.queue = [u]; e.nextTurn(); assert.equal(u.status.swordheart.stacks, 3); assert.ok(Math.abs(e.factor(u, 'dealt') - 1.9) < 1e-9);
  e.rng = () => 0.3; assert.ok(e.runSkill(u, u.champ.basic)[0].crit); assert.ok(!e.runSkill(e.units[1], e.units[1].champ.basic)[0].crit);
}

{ // Đường Vô Ảnh: năm châm, địch gục thì sang kẻ khác; đánh kẻ trúng độc mạnh hơn 50%; Ấn Độc ba lượt, bỏ qua 30% thủ
  const { e, u } = cast('voanh', 'basic', [at('thietson', 'front', 0), at('honglien', 'back', 2)]), [, tank, weak] = e.units;
  weak.hp = 5; const r = e.runSkill(u, u.champ.active).filter((x) => x.kind === 'damage');
  assert.equal(r.length, 5); assert.ok(r[0].dead && r[1].uid === tank.uid);
  tank.hp = tank.champ.stats.hp; tank.status = {}; const plain = e.runSkill(u, u.champ.basic)[0].amount;
  tank.status.poison = { turns: 2, power: 1 }; assert.ok(Math.abs(e.runSkill(u, u.champ.basic)[0].amount / plain - 1.5) < 0.03);
  tank.status = {}; tank.hp = tank.champ.stats.hp; e.runSkill(u, u.champ.ultimate); assert.equal(tank.status.venom.turns, 3);
  let ticks = 0;
  for (let i = 0; i < 4; i++) { e.queue = [tank]; for (const x of e.nextTurn()) if (x.t === 'dot') { ticks++; assert.equal(x.amount, Math.round((u.champ.stats.atk * 100) / (100 + tank.champ.stats.def * 0.7))); } }
  assert.equal(ticks, 3);
}

{ // Diệt Tuyết: trăng khuyết mạnh gấp đôi khi địch dưới nửa máu; chín đóa sen, đóa cuối 400% và luôn chí mạng; đủ 4 tầng thì xuyên nửa thủ rồi mất tầng
  const { e, u } = cast('diettuyet', 'basic', [at('thietson', 'front', 0)]), foe = e.units[1];
  foe.champ.stats.hp = foe.hp = 99999; const full = e.runSkill(u, u.champ.active)[0].amount; foe.hp = 40000; assert.ok(Math.abs(e.runSkill(u, u.champ.active)[0].amount / full - 2) < 0.02);
  foe.hp = 99999; u.status = {}; const nine = e.runSkill(u, u.champ.ultimate).filter((x) => x.kind === 'damage');
  assert.equal(nine.length, 9); assert.deepEqual(nine.map((x) => x.crit), [0, 0, 0, 0, 0, 0, 0, 0, 1].map(Boolean)); assert.ok(Math.abs(nine[8].amount / nine[0].amount - (4 / 1.8) * 1.5) < 0.05); assert.equal(u.status.coldheart.stacks, 1);
  e.rng = () => 0.4; u.status = {}; const five = Array.from({ length: 5 }, () => e.runSkill(u, u.champ.basic)[0]);
  assert.deepEqual(five.map((x) => Boolean(x.note)), [false, false, false, false, true]); assert.equal(u.status.coldheart.stacks, 1, 'xóa tầng rồi đòn chí mạng đó lại tính tầng đầu');
  const def = foe.champ.stats.def; assert.ok(Math.abs(five[4].amount / five[0].amount - (1.6 * (100 + def)) / (100 + def / 2)) < 0.04);
}
{ // Phần Thiên: mỗi mục tiêu trúng đòn là một tầng, tối đa 8; Ma Hỏa đốt 60% hai lượt; tuyệt kỹ thêm 50% lên kẻ đang cháy; dưới 30% máu thêm 40%
  const { e, u } = cast('phanthien', 'basic', [at('thietson', 'front', 0), at('dongnhan', 'front', 1), at('honglien', 'back', 2)]), [, a, b2] = e.units; u.status = {};
  for (const x of e.units.slice(1)) x.champ.stats.hp = x.hp = 99999;
  e.runSkill(u, u.champ.active); assert.equal(u.status.embers.stacks, 3); assert.ok(Math.abs(e.factor(u, 'dealt') - 1.09) < 1e-9); assert.equal(a.status.hellfire.turns, 2);
  for (let i = 0; i < 4; i++) e.runSkill(u, u.champ.active); assert.equal(u.status.embers.stacks, 8); assert.ok(Math.abs(e.factor(u, 'dealt') - 1.24) < 1e-9);
  const ult = () => e.runSkill(u, u.champ.ultimate)[0].amount, hot = ult(); a.status = { burn: { turns: 1, power: 1 } }; assert.equal(ult(), hot, 'cháy thường cũng tính'); a.status = {}; const cold = ult(); assert.ok(Math.abs(hot / cold - 1.5) < 0.02);
  a.hp = 29000; assert.ok(Math.abs(ult() / cold - 1.4) < 0.02);
  b2.status = {}; e.runSkill(u, u.champ.active); let t = 0; for (let i = 0; i < 3; i++) { e.queue = [b2]; for (const x of e.nextTurn()) if (x.t === 'dot' && x.id === 'hellfire') { t++; assert.equal(x.amount, Math.round(u.champ.stats.mag * 0.6)); } } assert.equal(t, 2);
}

{ // Thiên Lang: còn đứng thì cả đội thêm 15% chí mạng và 25% sát thương chí mạng; Sát Nhãn thêm 25%, Phá Quân thêm 50%; gục thì mất phần của nội tại
  const e = new CombatEngine([at('thienlang', 'back', 1), at('thietson', 'front', 1)], [at('dongnhan', 'front', 1)], championById, () => 0.5), [u, ally, foe] = e.units;
  assert.deepEqual([e.critBonus(ally, 'crit'), e.critBonus(ally, 'critPower'), e.critBonus(foe, 'crit')], [0.15, 0.25, 0]);
  e.start(); assert.ok(u.status.sharp && ally.status.sharp); assert.equal(e.critBonus(ally, 'crit'), 0.4);
  ally.energy = 0; ally.status = {}; e.runSkill(u, u.champ.active); assert.equal(ally.status.sharp.turns, 2); assert.equal(ally.energy, 20);
  foe.champ.stats.hp = foe.hp = 1e6; const hitBy = (crit) => e.runSkill(ally, { target: 'enemy', effects: [{ kind: 'damage', type: 'phys', power: 5, crit }] })[0].amount;
  ally.status = {}; const plain = hitBy(false); assert.ok(Math.abs(hitBy(true) / plain - 1.75) < 0.02);
  e.runSkill(u, u.champ.ultimate); assert.ok(ally.status.fierce && u.status.fierce); ally.status = { fierce: ally.status.fierce }; assert.ok(Math.abs(hitBy(true) / plain - 2.25) < 0.02);
  u.alive = false; ally.status = {}; assert.equal(e.critBonus(ally, 'crit'), 0); assert.ok(Math.abs(hitBy(true) / plain - 1.5) < 0.02);
}

// Môn phái
import { SECTS } from '../src/champions/sects.js';
for (const c of CHAMPIONS) assert.ok(SECTS[c.sect], c.id + ' chưa có môn phái');
const duel = (id, foe, rng) => { const e = new CombatEngine([at(id, championById(id).row, 1)], [at(foe, championById(foe).row, 1)], championById, rng); return { e, u: e.units[0], x: e.units[1] }; };
{ // Thiếu Lâm: khiên cho mình và người sau lưng, khiên đỡ trước máu
  const e = new CombatEngine([at('dongnhan', 'front', 1), at('hoalinh', 'back', 1), at('honglien', 'back', 0)], [at('bachhoa', 'front', 1)], championById, () => 0.5);
  e.start();
  assert.ok(e.units[0].shield > 0 && e.units[1].shield > 0); assert.equal(e.units[2].shield, 0);
  const t = e.units[0], before = t.hp + t.shield, r = e.runSkill(e.units[3], e.units[3].champ.basic)[0];
  assert.equal(before - t.hp - t.shield, r.amount); assert.ok(r.blocked > 0);
}
{ // Võ Đang: làm suy yếu, phản kích
  const b = duel('kinhngu', 'thietson', () => 0.01); b.u.cooldown = 9; b.e.act(b.u); assert.ok(b.x.status.weaken);
  assert.ok(b.e.runSkill(b.x, b.x.champ.ultimate).some((r) => r.counter), 'phản kích');
}
{ // Đường Môn: đánh hàng sau, chí mạng gây độc. Minh Giáo: gây cháy. Nga Mi: giải hiệu ứng xấu
  const e = new CombatEngine([at('thienco', 'back', 1)], [at('thietson', 'front', 1), at('honglien', 'back', 0)], championById, () => 0.05);
  const r = e.runSkill(e.units[0], e.units[0].champ.basic); assert.equal(r[0].uid, 'enemy-back-0'); assert.ok(r[0].crit && e.units[2].status.poison);
  const f = duel('bachhoa', 'thietson', () => 0.2); f.e.runSkill(f.u, f.u.champ.basic); assert.ok(f.x.status.burn);
  const h = duel('honglien', 'thietson', () => 0.5); h.u.status.burn = { turns: 2, power: 1 }; h.u.hp = 10;
  assert.ok(h.e.runSkill(h.u, h.u.champ.active).some((r) => r.kind === 'cleanse')); assert.equal(h.u.status.burn, undefined);
}

// Đội ngẫu nhiên đủ 6 người: tỉ lệ thắng của từng tướng
const score = Object.fromEntries(CHAMPIONS.map((c) => [c.id, [0, 0]])), seen = new Set(), M = 6000;
const draw = () => {
  const pick = (row) => CHAMPIONS.filter((c) => c.row === row).sort(() => Math.random() - 0.5).slice(0, 3).map((c, lane) => at(c.id, row, lane));
  return [...pick('front'), ...pick('back')];
};
let late = 0;
for (let i = 0; i < M; i++) {
  const A = draw(), B = draw(), e = new CombatEngine(A, B, championById);
  e.start();
  while (!e.winner) {
    for (const ev of e.nextTurn()) if (ev.t === 'skill') seen.add(e.unit(ev.uid).champ.id + ev.kind);
    for (const u of e.units) { assert.ok(u.hp >= 0 && u.hp <= u.champ.stats.hp && u.energy <= 100); assert.equal(u.alive, u.hp > 0); }
    const spots = e.units.filter((u) => u.alive).map((u) => u.side + u.row + u.lane);
    assert.equal(new Set(spots).size, spots.length, 'hai tướng trùng ô');
  }
  if (e.round > RULES.maxRounds) late++;
  for (const [team, won] of [[A, e.winner === 'ally'], [B, e.winner === 'enemy']]) for (const { id } of team) { score[id][1]++; if (won) score[id][0]++; }
}
assert.equal(seen.size, 80, 'mỗi tướng phải dùng đủ 3 loại đòn và chiêu hợp kích');
{ // Hợp kích: hai người cùng góp công, nghỉ đủ mới dùng lại
  const ids = CHAMPIONS.map((c) => c.id); assert.equal(DUOS.length, 10); assert.deepEqual(DUOS.flatMap((d) => d.pair).sort(), [...ids].sort()); assert.equal(new Set(DUOS.map((d) => d.id)).size, 10);
  for (const d of DUOS) {
    const set = (evo = 0) => { const e = new CombatEngine(d.pair.map((id, i) => ({ ...at(id, championById(id).row, i), evo })), [0, 1, 2].map((i) => at('thietson', 'front', i)), championById, () => 0.5), [u, m] = e.units; e.round = 5; u.energy = 0; u.cooldown = 2; return { e, u, m }; };
    { const { e, u, m } = set(), ev = e.act(u)[0]; assert.equal(ev.kind, 'duo'); assert.equal(ev.duo, d.id); assert.equal(ev.mate, m.uid); assert.equal(ev.name, d.name); assert.equal(u.energy, DUO_ENERGY); assert.ok(ev.results.length > 0 && ev.results.every((r) => Number.isFinite(r.amount ?? 0)), d.id);
      m.cooldown = 2; m.energy = 0; assert.equal(e.act(m)[0].kind, 'basic'); e.round += DUO_REST; assert.equal(e.act(m)[0].kind, 'duo'); } // vừa dùng thì cả hai đều phải chờ
    { const { e, u, m } = set(); m.alive = false; assert.equal(e.act(u)[0].kind, 'basic'); }
    { const { e, u, m } = set(); e.addStatus(u, m, 'stun', 2, []); assert.equal(e.act(u)[0].kind, 'basic'); }
    { const { e, u } = set(); e.addStatus(u, u, 'root', 2, []); assert.equal(e.act(u)[0].kind, 'basic'); }
    { const { e, u } = set(); u.energy = 100; assert.equal(e.act(u)[0].kind, 'ultimate'); u.cooldown = 0; e.round = 1; assert.equal(e.act(u)[0].kind, 'active'); }
    const sum = (evo) => { const { e, u } = set(evo); for (const x of e.team('ally')) x.hp = 1; return e.act(u)[0].results.filter((r) => r.kind === 'damage' || r.kind === 'heal').reduce((s, r) => s + r.amount, 0); }; assert.ok(sum(3) > sum(0) * 1.3, d.id); // tiến hóa thì chiêu chung cũng mạnh lên
  }
  console.log('Hợp kích OK.');

// Hợp thể: thiếu một điều kiện là không được; đủ thì máu đầy, miễn khống chế, bạn rời sân, mỗi cặp một lần
{
  const { FUSE, FUSIONS, fusionsIn } = await import('../src/champions/fusions.js');
  assert.equal(Object.keys(FUSIONS).length, DUOS.length);
  for (const d of DUOS) {
    const slots = (over = {}) => [...d.pair, 'thietson', 'thienco', 'vanhac', 'tuhu', 'hoalinh'].filter((id, i, l) => l.indexOf(id) === i).slice(0, 6).map((id, i) => ({ id, row: i < 3 ? 'front' : 'back', lane: i % 3, evo: 3, gear: { relic: true }, ...(i === 1 && over) }));
    const ready = (over, change = () => {}) => { const e = new CombatEngine(slots(over), slots(), championById), [u, m] = e.units; e.duoNext[`ally.${d.id}`] = 5; e.round = FUSE.from; u.energy = 100; change(e, u, m); return [e, u, m]; };
    const can = (...a) => { const [e, u] = ready(...a); return !!e.fusion(u); };
    assert.ok(can()); assert.ok(!can({ evo: 2 })); assert.ok(!can({ gear: {} }));
    assert.ok(!can({}, (e) => { e.duoNext = {}; })); assert.ok(!can({}, (e) => { e.round = FUSE.from - 1; })); assert.ok(!can({}, (e, u) => { u.energy = 99; })); assert.ok(!can({}, (e, u, m) => { m.status.stun = { turns: 1 }; })); 
    const [e, u, m] = ready(), hp = u.champ.stats.hp + m.champ.stats.hp, ev = e.merge(u, e.fusion(u));
    assert.equal(ev.t, 'fuse'); assert.ok(u.hp === u.champ.stats.hp && u.hp > hp * 1.4); assert.ok(!m.alive && !e.team('ally').includes(m)); assert.equal(u.energy, 100);
    for (const v of [...Object.values(u.champ.stats), ...Object.values(ev.snap)]) if (typeof v === 'number') assert.ok(Number.isFinite(v));
    const list = []; e.addStatus(e.team('enemy')[0], u, 'stun', 2, list); assert.ok(!u.status.stun && list[0].kind === 'immune');
    const hit = e.act(u)[0]; assert.equal(hit.kind, 'ultimate'); assert.ok(hit.results.filter((r) => r.kind === 'damage').length >= 6); assert.equal(e.fusion(u), null);
    assert.deepEqual(fusionsIn(slots()).some((x) => x.id === d.id), true); assert.ok(!fusionsIn(slots({ evo: 2 })).some((x) => x.id === d.id));
  }
  // Ba cặp trong một đội: cả ba đều hợp thể được, còn ba người trên sân
  const ids = DUOS.slice(0, 3).flatMap((d) => d.pair), full = () => ids.map((id, i) => ({ id, row: i < 3 ? 'front' : 'back', lane: i % 3, evo: 3, gear: { relic: true } })), e = new CombatEngine(full(), full(), championById);
  e.round = FUSE.from;
  for (const d of DUOS.slice(0, 3)) { e.duoNext[`ally.${d.id}`] = 5; const u = e.units.find((x) => x.side === 'ally' && x.champ.id === d.pair[0]); u.energy = 100; assert.equal(e.merge(u, e.fusion(u)).duo, d.id); }
  assert.equal(e.team('ally').length, 3); assert.ok(e.team('ally').every((x) => x.champ.fused)); assert.equal(e.winner ?? null, null);
  console.log('Hợp thể OK.');
}
}
console.log('Thắng: ' + CHAMPIONS.map((c) => `${c.name} ${((score[c.id][0] / score[c.id][1]) * 100).toFixed(0)}%`).join(', ') + `. Hết giờ: ${late}`);

// Mô phỏng người chơi đi hết các ải: mặc đồ tốt nhất, dồn vàng đều cho cả đội
import { STAGES } from '../src/progress/stages.js';
import { DIVINE, ITEMS, SETS, SLOTS, RELIC_COST, RELIC_LEVEL, bonusOf, heroCost, itemStats, makeRelic, rollItem, setsOf } from '../src/progress/items.js';
import { STARTERS, save, begin, allySlots, enemySlots, finishStage, levelUp, heroLevel, equip, worn, sell, statsOf, forge, evolve, canEvolve, evoOf, quickEquip, sellJunk, junk, craft, canCraft, gearOf, heroPower, relicOf, canWear } from '../src/progress/save.js';
import { EVOLUTION, MAX_EVO } from '../src/champions/evolution.js';
import { RELICS } from '../src/champions/relics.js';
import { AWAKENED } from '../src/champions/awakened.js';
const RUNS = 60, tries = STAGES.map(() => 0), levels = STAGES.map(() => 0), lost = STAGES.map(() => 0);
let endLevel = 0, seenBag = '';
function spend() {
  const team = save.team.filter(Boolean), look = save.nextUid + team.join();
  if (look !== seenBag) { for (const id of team) quickEquip(id); if (save.bag.length > 40) sellJunk(); seenBag = look; }
  for (;;) { // đủ cấp thì tiến hóa trước, chưa đủ vàng thì để dành; lên hết cấp rồi mới rèn đồ
    const ready = team.find((id) => heroLevel(id) >= (EVOLUTION[evoOf(id) + 1]?.level ?? 99));
    if (ready ? !evolve(ready) : !levelUp([...team].sort((a, b) => heroLevel(a) - heroLevel(b))[0])) break;
  }
  for (const id of team) craft(id);
  if (team.every((id) => evoOf(id) === MAX_EVO)) for (const it of save.bag) while (it.by && forge(it));
}
for (let r = 0; r < RUNS; r++) {
  begin(['thietson', 'thienco', 'hoalinh'][r % 3]);
  const fight = (i) => {
    spend();
    const e = new CombatEngine(allySlots(), enemySlots(i), championById);
    e.start(); while (!e.winner) e.nextTurn();
    tries[i]++; finishStage(i, e.winner === 'ally'); assert.ok(save.gold >= 0);
    return e.winner === 'ally';
  };
  // Từ ải 13, thua thì quay lại ải trước cày ba trận rồi thử tiếp
  for (let i = 0; i < STAGES.length; i++) {
    let win = false;
    for (let n = 0; !win && n < 100; n++) { win = fight(i); if (!win && i > 11) for (let k = 0; k < 3; k++) { const b = tries[i - 1]; fight(i - 1); tries[i - 1] = b; tries[i]++; } }
    if (win) levels[i] += heroLevel('thietson'); else lost[i]++;
  }
  endLevel += save.level;
}
STAGES.forEach((s, i) => console.log(`Ải ${i + 1} ${s.name}: ${(tries[i] / RUNS).toFixed(2)} trận, tướng cấp ${(levels[i] / RUNS).toFixed(1)}`));

// Tiến hóa
{ // Phải đủ cấp và đủ vàng, mỗi bậc mạnh hơn bậc trước
  begin('hoalinh'); save.gold = 0; assert.ok(!canEvolve('hoalinh'));
  for (let i = 1; i <= MAX_EVO; i++) {
    const { level, cost, stats } = EVOLUTION[i], raw = statsOf('hoalinh', level, 0).mag;
    save.heroLv.hoalinh = level - 1; save.gold = cost; assert.ok(!evolve('hoalinh'), 'thiếu một cấp');
    save.heroLv.hoalinh = level; save.gold = cost - 1; assert.ok(!evolve('hoalinh'), 'thiếu một vàng');
    save.gold = cost; assert.ok(evolve('hoalinh')); assert.equal(save.gold, 0); assert.equal(evoOf('hoalinh'), i); assert.ok(Math.abs(statsOf('hoalinh').mag - raw * stats) <= 2);
  }
  save.gold = 9999; assert.ok(!evolve('hoalinh')); assert.equal(allySlots().find((x) => x.id === 'hoalinh').evo, MAX_EVO);
}
for (const c of CHAMPIONS) { // Từ bậc 1 tuyệt kỹ là chiêu khác hẳn; đòn thường giữ nguyên; mỗi bậc chiêu mạnh thêm đúng hệ số
  const make = (evo) => { const e = new CombatEngine([{ ...at(c.id, c.row, 1), evo }, at('thietson', 'front', 0)], [at('thietson', 'front', 0), at('vanhac', 'front', 1), at('tuhu', 'back', 1)], championById, () => 0.5); for (const u of e.units) { u.champ.stats.hp = 1e6; u.hp = 5e5; } return e; };
  const value = (evo, kind) => { const e = make(evo); return e.runSkill(e.units[0], e.units[0].champ[kind]).filter((r) => ['damage', 'heal'].includes(r.kind) && !r.by).reduce((s, r) => s + r.amount, 0); };
  assert.equal(make(0).units[0].champ.ultimate, c.ultimate); assert.equal(make(1).units[0].champ.ultimate, AWAKENED[c.id]); assert.equal(new Set([0, 1, 2, 3].map((e) => make(e).units[0].champ.ultimate.name)).size, 4);
  assert.equal(value(0, 'basic'), value(3, 'basic')); assert.equal(make(2).units[0].energy, 50);
  for (let n = 2; n <= MAX_EVO; n++) assert.ok(Math.abs(value(n, 'ultimate') / value(1, 'ultimate') - EVOLUTION[n].skill / EVOLUTION[1].skill) < 0.05, c.id);
  assert.ok(value(1, 'ultimate') > value(0, 'ultimate'), `${c.id}: chiêu mới phải mạnh hơn chiêu cũ`);
}
console.log('Tiến hóa OK.');

console.log(`Bí ải: ${lost.join(' ')}. Cấp người chơi lúc xong: ${(endLevel / RUNS).toFixed(0)}`);
assert.ok(lost.every((n) => n === 0), 'ải nào cũng phải qua được');

// Mọi tướng đều có đường gia nhập
assert.deepEqual([...new Set([...STARTERS, ...STAGES.flatMap((x) => x.recruits)])].sort(), CHAMPIONS.map((c) => c.id).sort());
{ // Bản lưu cũ còn tướng đã bỏ: trả vàng, tháo đồ, lấp chỗ trống
  const old = { captain: 'dalam', hall: 'bare', owned: ['thietson', 'thienco', 'dalam', 'tula', 'bare', 'langtieu'], team: ['tula', 'thietson', null, 'thienco', 'bare', 'dalam'], gold: 10, best: 2, stage: 2, heroLv: { dalam: 3, langtieu: 2 }, bag: [{ uid: 1, base: 'thankiem', rarity: 0, plus: 0, by: 'dalam' }], nextUid: 2 };
  globalThis.localStorage = { getItem: () => JSON.stringify(old), setItem() {} };
  const { save: x } = await import('../src/progress/save.js?cu');
  assert.equal(x.captain, 'hoalinh'); assert.equal(x.hall, null); assert.equal(x.bag[0].by, null); assert.deepEqual(x.heroLv, { langtieu: 2 });
  assert.equal(x.gold, 10 + heroCost(1) + heroCost(2)); assert.ok([...x.owned, ...x.team.filter(Boolean)].every(championById));
  assert.equal(x.team[2], null); assert.ok(x.team[0] && x.team[4] && x.team[5] && new Set(x.team).size === 6);
  delete globalThis.localStorage;
}

for (const [owned, best, want] of [[['thietson', 'daminh'], 11, 12], [['thietson'], 11, 11], [['thietson', 'daminh'], 14, 14]]) { // Bản lưu từ lúc còn 12 ải: thắng ải 12 rồi thì mở ải 13
  globalThis.localStorage = { getItem: () => JSON.stringify({ captain: 'thietson', owned, best, stage: best, team: ['thietson', null, null, null, null, null] }), setItem() {} };
  const { save: x } = await import(`../src/progress/save.js?${owned.length}${best}`);
  assert.equal(x.best, want); assert.equal(x.stage, want); delete globalThis.localStorage;
}

// Mặc, đổi và bán đồ
begin('hoalinh');
const a = { uid: 1, base: 'thankiem', rarity: 2, plus: 0, by: null }, b = { uid: 2, base: 'luoixuong', rarity: 0, plus: 0, by: null };
save.bag.push(a, b);
const bare = statsOf('hoalinh').mag;
equip(a, 'hoalinh'); assert.ok(statsOf('hoalinh').mag > bare);
equip(b, 'hoalinh'); assert.equal(a.by, null); assert.equal(worn('hoalinh', 'weapon'), b);
equip(b, 'thienco'); assert.equal(statsOf('hoalinh').mag, bare);
sell(a); assert.equal(save.bag.length, 1); assert.ok(save.gold > 0);
save.gold = 5; save.rich = true; while (levelUp('hoalinh')); assert.equal(heroLevel('hoalinh'), 30); assert.equal(save.gold, 5, 'vàng vô hạn không trừ vàng thật');
save.rich = false; assert.ok(!levelUp('thienco'));
{ // Bộ: 2 món được một dòng, 3 món được hai dòng, thần binh không thuộc bộ nào và không chiếm chỗ của bộ
  const of = (...bases) => bases.map((base) => ({ base, rarity: 1, plus: 0 })), relic = makeRelic('vanhac');
  assert.deepEqual(setsOf(of('thankiem', 'aovay', 'longqua')), [{ key: 'thanhong', n: 2 }, { key: 'danha', n: 1 }]);
  assert.equal(bonusOf(of('thankiem')).length, 0); assert.equal(bonusOf(of('thankiem', 'aovay')).length, 1); assert.equal(bonusOf(of('thankiem', 'aovay', 'manhtroi')).length, 2);
  assert.equal(bonusOf([relic, ...of('aovay', 'manhtroi')]).length, 1); assert.equal(bonusOf([relic, ...of('thankiem', 'aovay', 'manhtroi')]).length, 2); assert.equal(bonusOf([relic]).length, 0);
  for (const key of Object.keys(SETS)) assert.deepEqual(Object.values(ITEMS).filter((x) => x.set === key).map((x) => x.slot).sort(), ['armor', 'charm', 'weapon']);
}
{ // Thần binh: đủ cấp, đủ vàng, mỗi tướng một món, người khác không cầm được, không bán được, không rơi trùng
  begin('hoalinh'); save.gold = RELIC_COST; save.heroLv.hoalinh = RELIC_LEVEL - 1; assert.equal(craft('hoalinh'), null);
  save.heroLv.hoalinh = RELIC_LEVEL; const before = heroPower('hoalinh'), it = craft('hoalinh'); assert.equal(save.gold, 0); assert.equal(it.by, 'hoalinh'); assert.ok(gearOf('hoalinh').relic && heroPower('hoalinh') > before);
  save.gold = 99999; assert.ok(!canCraft('hoalinh')); assert.ok(!canWear(it, 'thienco') && !equip(it, 'thienco') && it.by === 'hoalinh'); sell(it); assert.equal(relicOf('hoalinh'), it);
  assert.ok(allySlots().find((x) => x.id === 'hoalinh').gear.relic); assert.equal(rollItem(13, () => 0.1, ['vanhac']).base, 'tb-vanhac'); assert.notEqual(rollItem(11, () => 0.1, ['vanhac']).base, 'tb-vanhac');
  const rare = (stage) => Array.from({ length: 4000 }, () => rollItem(stage)).filter((x) => x.rarity === DIVINE).length; assert.equal(rare(14), 0); assert.ok(rare(17) > 400);
}
{ // Mặc Nhanh ghép đủ bộ khi có lợi và không lấy đồ của người khác; Bán Đồ Thô chừa đồ đã rèn, đang mặc
  begin('hoalinh'); let uid = 1; const add = (base, rarity, plus = 0, by = null) => { const it = { uid: uid++, base, rarity, plus, by }; save.bag.push(it); return it; };
  const taken = add('thankiem', 2, 5, 'thienco'), full = [add('haitinh', 2), add('giapsuong', 2), add('ngocsao', 2)]; add('aovay', 0); add('longqua', 0, 1); const held = add('longqua', 0, 0, 'thietson'); held.by = 'thietson';
  assert.equal(quickEquip('hoalinh'), 3); assert.ok(full.every((x) => x.by === 'hoalinh')); { const it = Object.assign(makeRelic('hoalinh'), { uid: uid++ }); save.bag.push(it); assert.equal(quickEquip('hoalinh'), 1); assert.ok(it.by && full.every((x) => x.by === 'hoalinh'), 'mang thần binh vẫn đủ bộ'); save.bag.pop(); } assert.equal(taken.by, 'thienco'); assert.equal(quickEquip('hoalinh'), 0);
  assert.equal(junk().length, 1); const gold = save.gold; sellJunk(); assert.ok(save.gold > gold); assert.equal(save.bag.length, 6);
}
{ // Từng thần binh phát động được, đúng điều kiện
  const arm = (id, foes, rng = 0.1, gear = { relic: true, ...RELICS[id].gear }) => { const e = new CombatEngine([{ ...at(id, championById(id).row, 1), gear }, at('thietson', 'front', 0)], foes ?? [at('thietson', 'front', 1), at('honglien', 'back', 1), at('dongnhan', 'front', 0)], championById, () => rng); for (const u of e.units) { u.champ.stats.hp = 1e6; u.hp = 5e5; } return { e, u: e.units[0], foes: e.units.slice(2) }; };
  const proc = (id, prepare = () => {}, rng) => { const x = arm(id, undefined, rng); prepare(x); x.e.queue = [x.u]; return x.e.nextTurn().filter((ev) => ev.relic === id); };
  const active = ({ u }) => { u.cooldown = 0; u.energy = 0; }, ult = ({ u }) => { u.energy = 100; }, basic = ({ u }) => { u.energy = 0; u.cooldown = 9; }, slay = (x) => { ult(x); for (const f of x.foes) f.hp = 5; x.foes[0].hp = 5e5; x.foes[0].champ.stats.hp = 5e5; };
  const when = { thienco: active, vanhac: basic, thanhhuyen: active, tuhu: active, langtieu: slay, macanh: basic, honglien: basic, nguyettam: basic, tinhtam: active, thienlang: active, kinhngu: active, dongnhan: basic, bachhoa: ult, daminh: slay, hoalinh: active, xichhuyet: slay, voanh: basic, diettuyet: ult, phanthien: slay };
  for (const [id, how] of Object.entries(when)) assert.ok(proc(id, how).length, 'thần binh không phát động: ' + id);
  for (const id of ['tuhu', 'bachhoa']) assert.equal(proc(id, basic).length, 0);
  { const { e, u, foes } = arm('thietson'); e.queue = [foes[0]]; foes[0].energy = 0; foes[0].cooldown = 9; const ev = e.nextTurn().find((x) => x.relic); assert.equal(ev.uid, u.uid); assert.ok(foes[0].status.stun, 'rung chuông làm choáng'); e.queue = [foes[0]]; assert.ok(e.nextTurn().some((x) => x.t === 'skip')); }
  { const { e, u } = arm('langtieu'); assert.equal(e.relic(u, 'kill').length, 1); assert.equal(e.relic(u, 'kill').length, 0, 'mỗi hiệp một lần'); e.round++; assert.equal(e.relic(u, 'kill').length, 1); }
  assert.deepEqual(arm('hoalinh').u.champ.passive.revive, { chance: 0.7, hp: 0.45 }); assert.equal(championById('hoalinh').passive.revive.chance, 0.25);
  // Hiệu ứng bộ
  const deal = (gear, ratio = 0.5) => { const { e, u, foes } = arm('langtieu', undefined, 0.5, gear); foes[0].hp = 1e6 * ratio; return e.runSkill(u, { target: 'enemyWeakest', effects: [{ kind: 'damage', type: 'phys', power: 1, crit: gear.critPower > 0 }] })[0].amount; };
  const plain = deal({}); assert.equal(deal({ execute: SETS.thanhong.bonus[1].gear.execute }), plain); assert.ok(Math.abs(deal({ execute: SETS.thanhong.bonus[1].gear.execute }, 0.3) / plain - 1.3) < 0.02); assert.ok(Math.abs(deal({ critPower: 0.5 }) / plain - 2) < 0.02);
  { const { e, u, foes } = arm('langtieu', undefined, 0.5, { lifesteal: 0.15, turnEnergy: 10, energy: 25 }); assert.equal(u.energy, 50); u.cooldown = 9; u.energy = 0; e.queue = [u]; const ev = e.nextTurn(), dealt = ev.find((x) => x.t === 'skill').results[0].amount; assert.equal(ev.find((x) => x.name === 'Hút Máu').results[0].amount, Math.round(dealt * 0.15)); assert.equal(u.energy, RULES.basicEnergy + 10); }
  { const { e, u, foes } = arm('langtieu', undefined, 0.5, { taken: 0.9, reflect: 0.18 }), r = e.runSkill(foes[0], foes[0].champ.ultimate), back = r.find((x) => x.kind === 'reflect'); assert.equal(back.uid, foes[0].uid); assert.equal(back.amount, Math.round(r.find((x) => x.uid === u.uid).amount * 0.18)); }
}
{ // Phát Trọn Bộ: ai cũng đủ bộ Thần +10 và thần binh; đồ cũ còn trong túi; bấm lại không sinh thêm; đồ đang mặc không chiếm chỗ
  const { giveBest, spare, wornBy } = await import('../src/progress/save.js'), { BEST_SET } = await import('../src/progress/items.js');
  begin('thietson'); save.owned = CHAMPIONS.map((c) => c.id); save.bag = [{ uid: 1, base: 'thankiem', rarity: 1, plus: 4, by: 'tuhu' }, { uid: 2, base: 'timma', rarity: 3, plus: 2, by: null }]; save.nextUid = 3;
  assert.deepEqual(Object.keys(BEST_SET).sort(), [...save.owned].sort()); assert.equal(giveBest(), 20); assert.equal(save.bag.length, 81); assert.equal(spare(), 1); assert.equal(new Set(save.bag.map((x) => x.uid)).size, 81);
  for (const id of save.owned) { const w = wornBy(id); assert.equal(w.length, 4); assert.ok(w.every((x) => x.rarity === 3 && x.plus === 10)); assert.deepEqual(setsOf(w), [{ key: BEST_SET[id], n: 3 }]); assert.ok(gearOf(id).relic); }
  assert.equal(giveBest(), 0); assert.equal(save.bag.length, 81); begin('thietson');
}
{ // Trận ngẫu nhiên đầy đủ bộ và thần binh: không lỗi, không kẹt. In mức mạnh thêm của từng thần binh
  const kinds = Object.keys(SETS), gain = {};
  for (const c of CHAMPIONS) for (const on of [false, true]) { let w = 0; const n = 250; for (let i = 0; i < n; i++) {
    const A = draw(), B = draw(), k = A.findIndex((x) => x.row === c.row); for (const x of A) if (x.id === c.id) x.id = A[k].id; A[k].id = c.id;
    for (const x of [...A, ...B]) x.gear = Object.assign({}, ...SETS[kinds[Math.floor(Math.random() * 5)]].bonus.map((b) => b.gear));
    if (on) Object.assign(A[k].gear, { relic: true, ...RELICS[c.id].gear }); const e = new CombatEngine(A, B, championById); e.start();
    while (!e.winner) { e.nextTurn(); for (const u of e.units) { assert.ok(u.hp >= 0 && u.hp <= u.champ.stats.hp && u.energy <= 100); assert.equal(u.alive, u.hp > 0); } }
    if (e.winner === 'ally') w++;
  } gain[c.name] = Math.round((w / n) * 100) - (on ? gain[c.name] : 0); }
  console.log('Thần binh thêm % thắng: ' + Object.entries(gain).map(([k, v]) => `${k} ${v}`).join(', '));
}
console.log('Trang bị OK.');

// Săn Boss, Đấu Trường, Ủy Thác
import { BOSS, fighterById } from '../src/champions/boss.js';
import * as MODES from '../src/progress/modes.js';
import { isAway } from '../src/progress/save.js';
{ // Boss: đi hai lượt mỗi hiệp, không bị khống chế, trúng đòn không nạp nộ, mất đầu thì mất nộ, hết hiệp thì thua
  const squad = ['vanhac', 'thietson', 'daminh', 'thienco', 'hoalinh', 'tuhu'].map((id, i) => at(id, i < 3 ? 'front' : 'back', i % 3));
  const e = new CombatEngine(squad, MODES.bossSlots(3), fighterById, () => 0.5, { rounds: MODES.BOSS_ROUNDS }), boss = e.units.find((u) => u.champ.boss), me = e.units[0];
  assert.equal(boss.champ.stats.hp, MODES.bossHp(3)); assert.equal(e.heads(boss), 9);
  e.start(); let turns = 0; while (e.round < 2) for (const ev of e.nextTurn()) if (ev.t === 'turn' && ev.uid === boss.uid && e.round === 1) turns++;
  assert.equal(turns, BOSS.boss.turns);
  const r = []; for (const id of ['stun', 'freeze', 'root']) e.addStatus(me, boss, id, 2, r); assert.deepEqual(r.map((x) => x.kind), ['immune', 'immune', 'immune']); assert.deepEqual(Object.keys(boss.status).filter((id) => ['stun', 'freeze', 'root'].includes(id)), []);
  boss.hp = boss.champ.stats.hp; boss.energy = 60; boss.shield = 0; e.applyEffect(me, boss, { kind: 'damage', type: 'phys', power: 0.01 }, []); assert.equal(boss.energy, 60);
  e.loseHp(boss, Math.ceil(boss.champ.stats.hp / 9) * 2); assert.equal(e.heads(boss), 7); assert.equal(boss.energy, 20);
  const weak = new CombatEngine([at('thietson', 'front', 1)], MODES.bossSlots(1), fighterById, () => 0.5, { rounds: 2 }); for (const u of weak.units) u.hp = u.champ.stats.hp = 1e7; weak.start(); while (!weak.winner) weak.nextTurn(); assert.equal(weak.round, 3); assert.equal(weak.winner, 'enemy');
}
{ // Quà Boss tăng theo sát thương, ba lượt mỗi ngày, hạ được thì mở cấp sau
  begin('hoalinh'); const day = new Date(2026, 0, 5, 12).getTime(), next = day + 24 * 3600e3;
  const pay = [0, 0.2, 0.5, 0.9, 1].map((k) => MODES.bossReward(2, MODES.bossHp(2) * k)); for (let i = 1; i < pay.length; i++) assert.ok(pay[i].gold > pay[i - 1].gold); assert.deepEqual(pay.map((x) => x.items), [0, 0, 1, 2, 3]);
  assert.deepEqual([1, 2, 3, 4].map(() => MODES.enterBoss(day)), [true, true, true, false]); assert.equal(MODES.bossTries(next), 3);
  const gold = save.gold, a = MODES.finishBoss(1, 5000, false, true); assert.ok(a.record && !a.unlocked && save.gold === gold + a.gold && a.loot.length === a.items); assert.equal(save.boss.best, 1);
  const b = MODES.finishBoss(1, MODES.bossHp(1), true, true); assert.ok(b.unlocked && save.boss.best === 2 && save.boss.level === 2 && b.loot.length === 3); assert.ok(!MODES.finishBoss(1, MODES.bossHp(1), true, true).unlocked);
  const before = save.gold, c = MODES.finishBoss(2, 9000, false, false); assert.equal(save.gold, before); assert.equal(c.loot.length, 0);
}
{ // Đấu trường: ba đối thủ hợp lệ ở mọi mức cúp, cúp không âm, chuỗi thắng thêm thưởng, lên hạng một lần một rương
  begin('hoalinh');
  for (const cups of [0, 60, 200, 700, 1500, 2600, 5000]) { save.arena.cups = cups; for (let i = 0; i < 30; i++) for (const r of MODES.newRivals()) { const spots = r.slots.map((s) => s.row + s.lane); assert.equal(new Set(spots).size, spots.length); assert.equal(new Set(r.slots.map((s) => s.id)).size, spots.length); assert.ok(r.slots.length >= 3 && r.slots.length <= 6 && r.slots.every((s) => s.scale > 0 && s.evo >= 0 && s.evo <= 3)); } }
  for (let c = 0; c < 4000; c += 25) assert.ok(MODES.arenaForce(c + 25).k >= MODES.arenaForce(c).k, 'cúp cao thì đối thủ không được yếu đi');
  save.arena.cups = 0; MODES.newRivals(); assert.equal(MODES.finishArena(save.arena.rivals[0], false).cups, 0); assert.equal(save.arena.streak, 0);
  let chest = 0, streak = 0; for (let i = 0; i < 8; i++) { const got = MODES.finishArena(save.arena.rivals[1], true); assert.equal(got.streak, ++streak); if (got.promoted) chest++; } assert.equal(chest, 1); assert.equal(save.arena.claimed, 1);
  assert.ok(MODES.finishArena(save.arena.rivals[1], false).cups < 0); assert.equal(save.arena.streak, 0); save.arena.cups = 149; const again = MODES.finishArena(save.arena.rivals[1], true); assert.equal(again.promoted, null, 'rương mỗi hạng một lần');
}
{ // Ủy thác: chỉ người đang nghỉ, đủ số, đúng giờ mới nhận, người đi không vào đội, đóng game vẫn tính
  begin('hoalinh'); const t0 = 1e12; save.owned = ['thietson', 'thienco', 'hoalinh', 'vanhac', 'macanh', 'honglien', 'tinhtam'];
  assert.ok(!MODES.sendErrand(0, ['thietson'], t0), 'người trong đội không đi được'); assert.ok(!MODES.sendErrand(1, ['vanhac'], t0), 'thiếu người'); assert.ok(MODES.sendErrand(1, ['vanhac', 'macanh'], t0)); assert.ok(isAway('vanhac') && !MODES.restingHeroes().includes('macanh')); assert.ok(!MODES.sendErrand(0, ['vanhac'], t0));
  assert.equal(MODES.takeErrand(1, t0 + 3.9 * 3600e3), null); assert.ok(!MODES.errandReady(t0)); assert.ok(MODES.errandLeft(1, t0 - 9e9) <= 4 * 3600e3, 'chỉnh giờ lùi không làm kẹt mãi');
  const raw = JSON.stringify(save); globalThis.localStorage = { getItem: () => raw, setItem() {} }; const { save: x } = await import('../src/progress/save.js?uythac'); assert.equal(x.errands[1].end, t0 + 4 * 3600e3); delete globalThis.localStorage;
  const pay = save.errands[1].pay, gold = save.gold, got = MODES.takeErrand(1, t0 + 4 * 3600e3); assert.equal(got.loot.length, 1); assert.ok(save.gold >= gold + pay.gold); assert.ok(!isAway('vanhac')); assert.equal(MODES.takeErrand(1, t0 + 9e9), null);
  for (let i = 0; i < 3; i++) { const s = MODES.errandInfo(i).sect, list = CHAMPIONS.filter((c) => c.sect === s).map((c) => c.id), other = CHAMPIONS.filter((c) => c.sect !== s).map((c) => c.id); assert.ok(MODES.errandPay(i, list.slice(0, 1)).gold > MODES.errandPay(i, other.slice(0, 1)).gold); }
  assert.equal(MODES.clockText(3723e3), '1:02:03');
}
{ // Rèn nhanh: chỉ rèn đồ đang mặc, lên đều, không tiêu quá số vàng, đúng bằng rèn tay
  const { quickForge, forgePlan, wornBy } = await import('../src/progress/save.js'), { itemCost, MAX_PLUS: top } = await import('../src/progress/items.js');
  begin('hoalinh'); const mk = (base, rarity, plus, by) => { const it = { base, rarity, plus, uid: save.nextUid++, by }; save.bag.push(it); return it; }, pick = (slot) => Object.keys(ITEMS).find((k) => ITEMS[k].slot === slot && !ITEMS[k].hero);
  const a = mk(pick('weapon'), 2, 3, 'hoalinh'), b = mk(pick('armor'), 0, 0, 'hoalinh'), spare = mk(pick('armor'), 1, 0, null);
  save.rich = false; save.gold = 100; const p = forgePlan('hoalinh'); assert.equal(b.plus, 0, 'xem trước không được rèn'); assert.equal(p.cost, 85); quickForge('hoalinh'); assert.equal(b.plus, 2); assert.equal(a.plus, 3); assert.equal(save.gold, 15); assert.equal(quickForge('hoalinh').count, 0); assert.equal(save.gold, 15);
  save.gold = 1e6; const cost = itemCost(a) + itemCost(b); quickForge('hoalinh', true); assert.deepEqual([a.plus, b.plus, 1e6 - save.gold], [4, 3, cost]);
  const want = [a, b].reduce((s, it) => { for (let k = it.plus; k < top; k++) s += itemCost({ ...it, plus: k }); return s; }, 0), had = save.gold; quickForge('hoalinh'); assert.deepEqual([a.plus, b.plus, spare.plus, had - save.gold], [top, top, 0, want]); assert.equal(wornBy('hoalinh').length, 2);
}
console.log('Boss, Đấu Trường, Ủy Thác OK.');

// Ma Giáo Xâm Lấn: chỉ mở Thứ Bảy, Chủ Nhật; ba lượt mỗi ngày; sát thương cộng dồn, phá tầng nào nhận quà tầng đó
{
  const sat = +new Date(2026, 11, 19, 10), mon = +new Date(2026, 11, 21, 10), sun = +new Date(2026, 11, 20, 9);
  assert.equal(MODES.invadeWindow(mon).open, false); assert.equal(MODES.invadeWindow(sat).open, true);
  assert.equal(MODES.invadeWindow(sat).id, MODES.invadeWindow(sun).id);
  save.invade = { id: '', force: 1, dealt: 0, claimed: 0, day: '', left: 0, top: 0 };
  const st = MODES.invadeState(sat); assert.equal(st.left, MODES.INVADE_TRIES); assert.ok(st.force > 0);
  for (let i = 1; i <= MODES.LAYERS; i++) assert.ok(MODES.layerMark(st.force, i) > MODES.layerMark(st.force, i - 1));
  assert.equal(MODES.layersBroken(st.force, MODES.layerMark(st.force, 3)), 3);
  const g0 = save.gold, p = MODES.enterInvade(sat); assert.equal(p, true); assert.equal(save.invade.left, MODES.INVADE_TRIES - 1);
  const got = MODES.finishInvade(MODES.layerMark(st.force, 2) + 1, p, () => 0.5);
  assert.deepEqual(got.layers, [1, 2]); assert.ok(save.gold > g0); assert.equal(save.invade.claimed, 2);
  const again = MODES.finishInvade(10, false); assert.equal(again.gold, 0); assert.equal(save.invade.claimed, 2);
  MODES.enterInvade(sat); MODES.enterInvade(sat); assert.equal(MODES.enterInvade(sat), false); // hết lượt
  assert.equal(MODES.invadeState(sun).left, MODES.INVADE_TRIES); // sang ngày mới có lượt
  const slots = MODES.invadeSlots(MODES.invadeState(sun)), e = new CombatEngine(['vanhac', 'thietson', 'daminh', 'thienco', 'hoalinh', 'tuhu'].map((id, i) => at(id, i < 3 ? 'front' : 'back', i % 3)), slots, fighterById, Math.random, { rounds: MODES.INVADE_ROUNDS });
  e.start(); let n = 0; while (!e.winner && n++ < 500) e.nextTurn(); assert.ok(e.winner);
}
console.log('Ma Giáo Xâm Lấn OK.');

// Mọi tiếng mà các cảnh tuyệt kỹ gọi tới đều phải có
import fs from 'node:fs';
import { SOUNDS } from '../src/audio/sound.js';
for (const f of ['godSkills', 'godTier2', 'godTier3']) {
  const parts = fs.readFileSync(new URL(`../src/animations/${f}.js`, import.meta.url), 'utf8').split(/\n  async /).slice(1);
  assert.equal(parts.length, CHAMPIONS.length, f);
  for (const part of parts) for (const [, args] of part.matchAll(/k\.play\(([^)]*)\)/g)) for (const [, name] of args.matchAll(/'(\w+)'/g)) assert.ok(SOUNDS[`${part.match(/^\w+/)[0]}.${name}`], `${f}: thiếu tiếng ${part.match(/^\w+/)[0]}.${name}`);
}
for (const f of ['components/BossView', 'animations/bossShow', 'components/DemonView', 'animations/demonShow', 'components/banner']) for (const [, name] of fs.readFileSync(new URL(`../src/${f}.js`, import.meta.url), 'utf8').matchAll(/play\('([\w.]+)'\)/g)) assert.ok(SOUNDS[name], `${f}: thiếu tiếng ${name}`);
console.log('Âm thanh OK.');

// Tầm Bảo Các: tỉ lệ, bảo hiểm 50 lần, quay 10 chắc có món Quý, tướng mới và Hồn Tướng
{
  const G = await import('../src/progress/gacha.js');
  save.jade = 0; save.rich = false; assert.equal(G.pull(1), null);
  save.jade = 1e7; save.pity = 0; save.souls = {};
  const count = [0, 0, 0, 0]; let maxGap = 0, gap = 0;
  for (let i = 0; i < 4000; i++) { const [g] = G.pull(1); count[g.tier]++; gap = g.tier === 3 ? 0 : gap + 1; maxGap = Math.max(maxGap, gap); }
  assert.ok(maxGap < G.PITY, `bảo hiểm: ${maxGap}`);
  assert.ok(count[3] / 4000 > 0.03 && count[3] / 4000 < 0.07, `Tuyệt ${count[3]}`);
  for (let i = 0; i < 300; i++) assert.ok(G.pull(10).some((g) => g.tier >= 2));
  assert.equal(save.jade, 1e7 - 4000 * G.PULL - 300 * G.TEN);
  const id = 'tuhu'; save.owned = save.owned.filter((x) => x !== id); let k = 0;
  const [h] = G.pull(1, () => (k++ < 3 ? 0.01 : 0.5)); assert.ok(h.kind === 'hero' && save.owned.includes(h.id));
  // Hồn Tướng: Tiến Hóa dùng một hồn thay vàng
  const who = save.owned[0]; save.heroLv[who] = 30; save.evo[who] = 0; save.souls[who] = 1; save.gold = 0;
  assert.ok(evolve(who)); assert.equal(save.souls[who], 0); assert.equal(save.gold, 0); assert.equal(evolve(who), false);
  console.log('Tầm Bảo Các OK:', count.map((c) => (c / 40).toFixed(1) + '%').join(' '));
}

// Võ Lâm Đại Hội: tuần đổi đề, đội và luật cố định trong tuần, máu giữ qua tầng, ba lượt thua, bí kíp
{
  const T = await import('../src/progress/tower.js');
  const mon = +new Date(2026, 11, 21, 9), sun = +new Date(2026, 11, 27, 22), next = +new Date(2026, 11, 28, 1);
  assert.equal(T.towerWeek(mon).id, T.towerWeek(sun).id); assert.notEqual(T.towerWeek(sun).id, T.towerWeek(next).id);
  save.tower = { id: '', force: 1, floor: 0, tries: 0, best: 0 };
  save.team = ['thietson', 'vanhac', 'macanh', 'thienco', 'hoalinh', 'tuhu']; for (const id of save.team) if (!save.owned.includes(id)) save.owned.push(id);
  const st = T.towerState(mon);
  assert.equal(save.tower.lives, T.LIVES);
  assert.deepEqual(T.floorOf(7, st), T.floorOf(7, st));
  for (let f = 1; f <= T.FLOORS; f++) { const fl = T.floorOf(f, st); assert.ok(T.LAWS[fl.law] && fl.foes.length >= 3 && new Set(fl.foes.map((x) => x.id)).size === fl.foes.length, `tầng ${f}`); }
  assert.equal(T.floorOf(1, st).law, 'none');
  const play = (f, force) => { const fl = T.floorOf(f, st), paid = T.enterTower(), e = new CombatEngine(T.towerAllies(fl), fl.foes, championById, Math.random, fl.rounds ? { rounds: fl.rounds } : {}); T.woundAllies(e); e.start(); let n = 0; while (!e.winner && n++ < 900) e.nextTurn(); if (force) e.winner = force; return T.finishTower(f, e.winner === 'ally', e, paid); };
  // Thắng: trả lại lượt, giữ máu, có ba bí kíp để chọn
  const g1 = play(1, 'ally'); assert.ok(g1.first); assert.equal(save.tower.lives, T.LIVES); assert.equal(save.tower.offer.length, 3);
  assert.ok(Object.values(save.tower.hp).every((v) => v >= 0 && v <= 1));
  const pickable = save.tower.offer.find((k) => !T.BOONS[k].now) ?? save.tower.offer[0]; assert.ok(T.chooseBoon(pickable)); assert.equal(save.tower.offer, null);
  // Bí kíp đổi chỉ số đội
  save.tower.boons = ['blade']; const fl2 = T.floorOf(2, st), plain = allySlots().find((x) => x.id === 'thietson'), boosted = T.towerAllies(fl2).find((x) => x.id === 'thietson');
  if (boosted) assert.equal(boosted.stats.atk, Math.round(plain.stats.atk * 1.08 * (fl2.law === 'sect' && championById('thietson').sect === fl2.sect ? 1.3 : 1)));
  // Máu vào trận đúng như đã ghi; người đã gục không ra trận
  save.tower.hp = { thietson: 0.5, vanhac: 0 };
  const e2 = new CombatEngine(T.towerAllies(fl2), fl2.foes, championById); T.woundAllies(e2);
  const ts = e2.units.find((u) => u.origin === 'thietson'); if (ts) assert.equal(ts.hp, Math.round(ts.champ.stats.hp * 0.5));
  assert.ok(!e2.units.some((u) => u.side === 'ally' && u.origin === 'vanhac'));
  // Thua ba lần là hết lượt tuần này
  for (let k = 0; k < T.LIVES; k++) play(2, 'enemy');
  assert.equal(save.tower.lives, 0); assert.equal(save.tower.floor, 1);
  // Đan dược: hồi máu và cứu người
  save.tower.offer = ['herb', 'soul', 'blade']; save.tower.hp = { thietson: 0.3, vanhac: 0 }; assert.ok(T.chooseBoon('herb')); assert.equal(save.tower.hp.thietson, 0.75); assert.equal(save.tower.hp.vanhac, 0);
  save.tower.offer = ['soul', 'herb', 'blade']; assert.ok(T.chooseBoon('soul')); assert.equal(save.tower.hp.vanhac, 0.6);
  // Tuần mới: leo lại, đủ lượt, hết vết thương, kỷ lục giữ
  T.towerState(next); assert.equal(save.tower.floor, 0); assert.equal(save.tower.lives, T.LIVES); assert.deepEqual(save.tower.hp, {}); assert.deepEqual(save.tower.boons, []); assert.equal(save.tower.best, 1);
  console.log('Võ Lâm Đại Hội OK.');
}
