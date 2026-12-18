// Mô phỏng: người chơi đi ải như test-combat, đến vài mốc thì đánh Giáo Chủ, xem mỗi trận được bao nhiêu sát thương
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { championById } from '../src/champions/champions.js';
import { fighterById } from '../src/champions/boss.js';
import { STAGES } from '../src/progress/stages.js';
import { save, begin, allySlots, enemySlots, finishStage, levelUp, heroLevel, forge, evolve, evoOf, quickEquip, sellJunk, craft } from '../src/progress/save.js';
import { EVOLUTION, MAX_EVO } from '../src/champions/evolution.js';
import * as M from '../src/progress/modes.js';
const RUNS = +(process.argv[2] ?? 12), CHECK = [1, 3, 5, 8, 11, 13, 15, 17], out = {};
let seen = '';
function spend() {
  const team = save.team.filter(Boolean), look = save.nextUid + team.join();
  if (look !== seen) { for (const id of team) quickEquip(id); if (save.bag.length > 40) sellJunk(); seen = look; }
  for (;;) { const ready = team.find((id) => heroLevel(id) >= (EVOLUTION[evoOf(id) + 1]?.level ?? 99)); if (ready ? !evolve(ready) : !levelUp([...team].sort((a, b) => heroLevel(a) - heroLevel(b))[0])) break; }
  for (const id of team) craft(id);
  if (team.every((id) => evoOf(id) === MAX_EVO)) for (const it of save.bag) while (it.by && forge(it));
}
for (let r = 0; r < RUNS; r++) {
  begin(['thietson', 'thienco', 'hoalinh'][r % 3]);
  const fight = (i) => { spend(); const e = new CombatEngine(allySlots(), enemySlots(i), championById); e.start(); while (!e.winner) e.nextTurn(); finishStage(i, e.winner === 'ally'); return e.winner === 'ally'; };
  for (let i = 0; i < STAGES.length; i++) {
    let win = false;
    for (let n = 0; !win && n < 100; n++) { win = fight(i); if (!win && i > 11) for (let k = 0; k < 3; k++) fight(i - 1); }
    if (!CHECK.includes(i)) continue;
    spend();
    const st = M.invadeState(new Date(2026, 11, 16).getTime()), k = st.force, o = (out[i] ??= { k, dmg: 0, n: 0, rounds: 0, wiped: 0 });
    for (let f = 0; f < 10; f++) {
      const e = new CombatEngine(allySlots(), M.invadeSlots(st), fighterById, Math.random, { rounds: M.INVADE_ROUNDS }), b = e.units.find((u) => u.champ.boss);
      e.start(); while (!e.winner) e.nextTurn();
      o.dmg += b.champ.stats.hp - b.hp; o.n++; o.rounds += e.round; if (e.team('ally').length === 0) o.wiped++;
    }
  }
}
for (const [i, o] of Object.entries(out)) {
  const d = o.dmg / o.n, l0 = M.layerHp(o.k, 0);
  let fights = []; for (const f of [1, 3, 6]) fights.push(M.layersBroken(o.k, d * f));
  console.log(`sau ải ${+i + 1}: sức ${o.k}, sát thương/trận ${Math.round(d)} = ${(d / l0).toFixed(2)} tầng đầu, sống ${(o.rounds / o.n).toFixed(1)} hiệp, chết hết ${Math.round((o.wiped / o.n) * 100)}%, tầng phá sau 1/3/6 trận: ${fights.join('/')}`);
}
