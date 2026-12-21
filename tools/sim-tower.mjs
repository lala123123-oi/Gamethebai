// Mô phỏng Võ Lâm Đại Hội: đi ải tới vài mốc, rồi leo tháp (mỗi tầng thử tối đa 5 lần), xem leo được tới đâu
import { CombatEngine } from '../src/combat/CombatEngine.js';
import { championById } from '../src/champions/champions.js';
import { STAGES } from '../src/progress/stages.js';
import { save, begin, allySlots, enemySlots, finishStage, levelUp, heroLevel, forge, evolve, evoOf, quickEquip, sellJunk, craft } from '../src/progress/save.js';
import { EVOLUTION, MAX_EVO } from '../src/champions/evolution.js';
import * as T from '../src/progress/tower.js';
const RUNS = +(process.argv[2] ?? 6), TRY = +(process.argv[3] ?? 5), CHECK = [2, 5, 8, 11, 13, 15, 17], out = {};
let seen = '';
function spend() {
  const team = save.team.filter(Boolean), look = save.nextUid + team.join();
  if (look !== seen) { for (const id of team) quickEquip(id); if (save.bag.length > 40) sellJunk(); seen = look; }
  for (;;) { const ready = team.find((id) => heroLevel(id) >= (EVOLUTION[evoOf(id) + 1]?.level ?? 99)); if (ready ? !evolve(ready) : !levelUp([...team].sort((a, b) => heroLevel(a) - heroLevel(b))[0])) break; }
  for (const id of team) craft(id);
  if (team.every((id) => evoOf(id) === MAX_EVO)) for (const it of save.bag) while (it.by && forge(it));
}
const laws = {};
for (let r = 0; r < RUNS; r++) {
  begin(['thietson', 'thienco', 'hoalinh'][r % 3]);
  const fight = (i) => { spend(); const e = new CombatEngine(allySlots(), enemySlots(i), championById); e.start(); while (!e.winner) e.nextTurn(); finishStage(i, e.winner === 'ally'); return e.winner === 'ally'; };
  for (let i = 0; i < STAGES.length; i++) {
    let win = false;
    for (let n = 0; !win && n < 100; n++) { win = fight(i); if (!win && i > 11) for (let k = 0; k < 3; k++) fight(i - 1); }
    if (!CHECK.includes(i)) continue;
    spend();
    const keep = JSON.stringify(save);
    for (const week of [new Date(2026, 11, 21), new Date(2026, 11, 28), new Date(2027, 0, 4)]) {
      save.tower = { id: '', force: 1, floor: 0, tries: 0, best: 0 };
      const st = T.towerState(+week); let f = 1;
      for (; f <= T.FLOORS; f++) {
        const fl = T.floorOf(f, st); let ok = false;
        for (let n = 0; n < TRY && !ok; n++) { const e = new CombatEngine(T.towerAllies(fl), fl.foes, championById, Math.random, fl.rounds ? { rounds: fl.rounds } : {}); e.start(); while (!e.winner) e.nextTurn(); ok = e.winner === 'ally'; }
        if (!ok) { (laws[fl.law] ??= [0])[0]++; break; }
      }
      (out[i] ??= []).push(f - 1);
    }
    Object.assign(save, JSON.parse(keep));
  }
}
for (const [i, list] of Object.entries(out)) console.log(`sau ải ${+i + 1}: leo được ${list.sort((a, b) => a - b).join(' ')} tầng`);
console.log('kẹt ở luật:', JSON.stringify(laws));
