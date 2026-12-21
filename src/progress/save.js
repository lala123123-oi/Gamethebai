// Tiến trình người chơi, lưu trong trình duyệt, và mọi thao tác làm thay đổi nó.
import { championById } from '../champions/champions.js';
import { EVOLUTION, MAX_EVO } from '../champions/evolution.js';
import { RELICS } from '../champions/relics.js';
import { STAGES, rewardOf, xpNeeded, levelScale, CAPTAIN_BONUS } from './stages.js';
import { DIVINE, ITEMS, SLOTS, MAX_PLUS, MAX_HERO_LEVEL, BAG_SIZE, RELIC_COST, RELIC_LEVEL, bestKit, bonusOf, heroCost, rareItem, itemCost, itemPrice, itemStats, makeRelic, relicKey, rollItem } from './items.js';

const KEY = 'tanlua.v1';
// rich: đang bật vàng vô hạn, tiêu không trừ vàng thật.
// boss: { level: cấp đang đánh, best: cấp cao nhất đã mở, top: sát thương kỷ lục, day, left: số lượt còn trong ngày }; arena: đấu trường; errands: ba chuyến ủy thác (xem progress/modes.js)
// hall: tướng đứng ở sảnh (chỉ để ngắm, trống thì là người dẫn đường); stage: ải đang chọn; best: ải xa nhất đã mở; heroLv: cấp cường hóa từng tướng; evo: bậc tiến hóa từng tướng; bag: túi đồ
const fresh = () => ({ captain: null, hall: null, owned: [], team: [null, null, null, null, null, null], level: 1, xp: 0, gold: 0, rich: false, stage: 0, best: 0, speed: 1, heroLv: {}, evo: {}, bag: [], nextUid: 1,
  boss: { level: 1, best: 1, top: 0, day: '', left: 0 }, arena: { cups: 0, best: 0, streak: 0, wins: 0, claimed: 0, rivals: [] }, errands: [null, null, null], errandNames: [],
  invade: { id: '', force: 1, dealt: 0, claimed: 0, day: '', left: 0, top: 0 }, // Ma Giáo Xâm Lấn, xem progress/modes.js
  jade: 1000, souls: {}, pity: 0, pulls: 0, // Tầm Bảo Các, xem progress/gacha.js. Bản lưu cũ cũng nhận 1000 Ngọc Linh làm quà mở
  tower: { id: '', force: 1, floor: 0, tries: 0, best: 0, hp: {}, boons: [], offer: null, lives: 3 } }); // Võ Lâm Đại Hội, xem progress/tower.js
export const save = fresh();
export const STARTERS = ['thietson', 'thienco', 'hoalinh']; // ba người đầu tiên, một trong số đó dẫn đường

// Bỏ khỏi bản lưu những tướng không còn trong game: trả lại vàng cường hóa và tiến hóa, tháo đồ, và đưa người đang nghỉ vào chỗ trống
function dropMissing() {
  const gone = (id) => id && !championById(id), lost = save.team.map(gone);
  for (const [id, lv] of Object.entries(save.heroLv)) if (gone(id)) { for (let i = 1; i < lv; i++) save.gold += heroCost(i); delete save.heroLv[id]; }
  for (const [id, evo] of Object.entries(save.evo)) if (gone(id)) { for (let i = 1; i <= evo; i++) save.gold += EVOLUTION[i].cost; delete save.evo[id]; }
  save.bag = save.bag.filter((it) => ITEMS[it.base]);
  for (const it of save.bag) if (gone(it.by)) it.by = null;
  save.owned = save.owned.filter((id) => !gone(id));
  if (gone(save.captain)) save.captain = 'hoalinh';
  if (gone(save.hall)) save.hall = null;
  save.team = save.team.map((id) => (gone(id) ? null : id));
  save.errands = save.errands.map((e) => e && { ...e, team: e.team.filter((id) => !gone(id)) });
  if (save.captain) for (const id of STARTERS) if (!save.owned.includes(id)) save.owned.push(id);
  lost.forEach((was, i) => {
    if (!was) return;
    const free = save.owned.filter((id) => !save.team.includes(id)), row = i < 3 ? 'front' : 'back';
    save.team[i] = free.find((id) => championById(id).row === row) ?? free[0] ?? null;
  });
}

try {
  // Phong Vũ đã được thay: bản lưu cũ giữ nguyên cấp, đồ và chỗ đứng, chỉ đổi sang tướng mới
  const text = (globalThis.localStorage?.getItem(KEY) ?? 'null').replaceAll('"phongvu"', '"thienco"');
  const raw = JSON.parse(text);
  if (raw) Object.assign(save, { best: raw.stage ?? 0 }, raw);
  // Bản lưu từ lúc game mới có 12 ải: đã thắng ải 12 thì mở luôn ải 13
  if (save.best === 11 && STAGES[11].recruits.some((id) => save.owned.includes(id))) { if (save.stage === 11) save.stage = 12; save.best = 12; }
  // Bản lưu cũ đã qua những ải nay mới có tướng gia nhập thì nhận bù. Ải cuối thì nhìn xem đã nhận ai ở đó chưa
  const beaten = STAGES.filter((x, i) => i < save.best || x.recruits.some((id) => save.owned.includes(id)));
  for (const id of beaten.flatMap((x) => x.recruits)) if (!save.owned.includes(id)) save.owned.push(id);
  dropMissing();
} catch { /* bản lưu hỏng thì chơi mới */ }
export function store() { try { globalThis.localStorage?.setItem(KEY, JSON.stringify(save)); } catch { /* không lưu được vẫn chơi bình thường */ } }

export function begin(captain) {
  Object.assign(save, fresh(), { captain, owned: [...STARTERS], team: [null, 'thietson', null, 'thienco', null, 'hoalinh'] });
  store();
}

export const hallHero = () => (save.owned.includes(save.hall) ? save.hall : save.captain);
// Đổi tướng ở sảnh sang người kế tiếp (1) hoặc trước đó (-1)
export function turnHall(step) {
  const n = save.owned.length;
  save.hall = save.owned[(save.owned.indexOf(hallHero()) + step + n) % n];
  store();
  return save.hall;
}

/* ---------- Chỉ số tướng ---------- */
export const heroLevel = (id) => save.heroLv[id] ?? 1;
export const evoOf = (id) => save.evo[id] ?? 0;
export const wornBy = (id) => save.bag.filter((it) => it.by === id);
export const worn = (id, slot) => save.bag.find((it) => it.by === id && ITEMS[it.base].slot === slot);

// Chỉ số cuối = gốc x (cấp người chơi, cường hóa, tiến hóa, dẫn đường, % đồ và bộ) + điểm cộng thẳng của đồ và bộ
export function statsOf(id, level = heroLevel(id), evo = evoOf(id), items = wornBy(id)) {
  const base = championById(id).stats, add = { power: 0, hp: 0, def: 0, mdef: 0, spd: 0 };
  for (const stats of [...items.map(itemStats), ...bonusOf(items).map((b) => b.stats ?? {})]) for (const [k, v] of Object.entries(stats)) add[k] += v;
  const k = levelScale(save.level) * (1 + 0.06 * (level - 1)) * EVOLUTION[evo].stats * (id === save.captain ? CAPTAIN_BONUS : 1);
  return {
    hp: Math.round(base.hp * k * (1 + add.hp / 100)), atk: Math.round(base.atk * k * (1 + add.power / 100)), mag: Math.round(base.mag * k * (1 + add.power / 100)),
    def: base.def + add.def, mdef: base.mdef + add.mdef, spd: base.spd + add.spd,
  };
}
export const powerOf = (s) => Math.round(s.hp / 6 + Math.max(s.atk, s.mag) * 2 + s.def + s.mdef + s.spd);
// Chỉ số phụ lúc đánh: cộng các bộ đang đủ món và thần binh
export function gearOf(id, items = wornBy(id)) {
  const relic = items.some((it) => ITEMS[it.base].hero === id), gear = { relic };
  for (const g of [...bonusOf(items).map((b) => b.gear ?? {}), (relic && RELICS[id].gear) || {}]) for (const [k, v] of Object.entries(g)) gear[k] = typeof v === 'number' && k !== 'taken' ? (gear[k] ?? 0) + v : v;
  return gear;
}
// Sức mạnh của tướng: chỉ số, nhân thêm phần ước lượng cho hiệu ứng bộ và thần binh
export const heroPower = (id, { level, evo, items = wornBy(id) } = {}) => Math.round(powerOf(statsOf(id, level, evo, items)) * (1 + bonusOf(items).reduce((s, b) => s + (b.worth ?? 0), 0) + (gearOf(id, items).relic ? 0.2 : 0)));
// Ai đang đi ủy thác thì không ra trận được, tới khi nhận thưởng chuyến đó
export const isAway = (id) => save.errands.some((e) => e?.team.includes(id));
export const teamPower = () => save.team.filter(Boolean).reduce((sum, id) => sum + heroPower(id), 0);

/* ---------- Cường hóa, tiến hóa và trang bị ---------- */
export const canPay = (cost) => save.rich || save.gold >= cost;
const pay = (cost) => { if (!save.rich) save.gold -= cost; };
export function toggleRich() { save.rich = !save.rich; store(); }
export function levelUp(id) {
  const lv = heroLevel(id), cost = heroCost(lv);
  if (lv >= MAX_HERO_LEVEL || !canPay(cost)) return false;
  pay(cost);
  save.heroLv[id] = lv + 1;
  store();
  return true;
}
// Đủ cấp và đủ vàng để lên bậc kế tiếp chưa
// Có Hồn Tướng thì Tiến Hóa dùng một hồn thay cho vàng
export const soulsOf = (id) => save.souls[id] ?? 0;
export const canEvolve = (id) => { const next = EVOLUTION[evoOf(id) + 1]; return !!next && heroLevel(id) >= next.level && (soulsOf(id) > 0 || canPay(next.cost)); };
export function evolve(id) {
  if (evoOf(id) >= MAX_EVO || !canEvolve(id)) return false;
  if (soulsOf(id) > 0) save.souls[id]--; else pay(EVOLUTION[evoOf(id) + 1].cost);
  save.evo[id] = evoOf(id) + 1;
  store();
  return true;
}
export const canWear = (item, id) => (ITEMS[item.base].hero ?? id) === id;
export function equip(item, id) {
  if (!canWear(item, id)) return false;
  const old = worn(id, ITEMS[item.base].slot);
  if (old) old.by = null;
  item.by = id;
  store();
  return true;
}
// Mặc Nhanh: thử mọi cách ghép từ đồ đang rảnh và đồ đang mặc, lấy cách mạnh nhất. Trả về số món đã đổi
export function bestGear(id) {
  const free = save.bag.filter((it) => (!it.by || it.by === id) && canWear(it, id)), seen = new Set();
  const pick = Object.keys(SLOTS).map((slot) => { const list = free.filter((it) => ITEMS[it.base].slot === slot).sort((a, b) => (b.by === id) - (a.by === id)).filter((it) => { const k = `${it.base}.${it.rarity}.${it.plus}`; return !seen.has(k) && seen.add(k); }); return list.length ? list : [null]; });
  let best = wornBy(id), top = heroPower(id);
  for (const a of pick[0]) for (const b of pick[1]) for (const c of pick[2]) { const items = [a, b, c, pick[3][0]].filter(Boolean), p = heroPower(id, { items }); if (p > top) { best = items; top = p; } }
  return best;
}
export function quickEquip(id) {
  const fresh = bestGear(id).filter((it) => it.by !== id);
  for (const it of fresh) equip(it, id);
  return fresh.length;
}
export const junk = () => save.bag.filter((it) => !it.rarity && !it.plus && !it.by); // đồ Thô chưa rèn, không ai mặc
export function sellJunk() {
  const gold = junk().reduce((s, it) => s + itemPrice(it), 0), out = new Set(junk());
  save.gold += gold;
  save.bag = save.bag.filter((it) => !out.has(it));
  store();
  return gold;
}
// Đúc thần binh cho tướng đủ cấp, mỗi tướng một món, đúc xong mặc luôn
export const relicOf = (id) => save.bag.find((it) => it.base === relicKey(id));
export const canCraft = (id) => !relicOf(id) && heroLevel(id) >= RELIC_LEVEL && canPay(RELIC_COST);
export function craft(id) {
  if (!canCraft(id)) return null;
  pay(RELIC_COST);
  const item = Object.assign(makeRelic(id), { uid: save.nextUid++ });
  save.bag.push(item);
  equip(item, id);
  return item;
}
// Phát Trọn Bộ: mỗi tướng đang có nhận ba món Thần của bộ hợp nhất và thần binh, tất cả rèn tối đa, mặc luôn. Đồ cũ tháo ra để trong túi.
// Món nào đã có (đang mặc, hay đồ Thần đang rảnh) thì dùng lại, nên bấm nhiều lần không sinh đồ thừa. Trả về số tướng vừa được đổi đồ
export function giveBest() {
  let heroes = 0;
  for (const id of save.owned) {
    let changed = false;
    for (const base of bestKit(id)) {
      let it = save.bag.find((x) => x.base === base && x.by === id) ?? save.bag.find((x) => x.base === base && !x.by && x.rarity === DIVINE);
      if (!it) save.bag.push(it = { base, rarity: DIVINE, plus: 0, by: null, uid: save.nextUid++ });
      if (it.by === id && it.rarity === DIVINE && it.plus === MAX_PLUS) continue;
      const old = worn(id, ITEMS[base].slot);
      if (old) old.by = null;
      Object.assign(it, { rarity: DIVINE, plus: MAX_PLUS, by: id });
      changed = true;
    }
    if (changed) heroes++;
  }
  store();
  return heroes;
}
export const spare = () => save.bag.filter((it) => !it.by).length; // đồ đang mặc không chiếm chỗ trong túi
export function unequip(item) { item.by = null; store(); }
export function forge(item) {
  const cost = itemCost(item);
  if (item.plus >= MAX_PLUS || !canPay(cost)) return false;
  pay(cost);
  item.plus++;
  store();
  return true;
}
// Rèn Nhanh: rèn đồ tướng đang mặc, luôn chọn món thấp nhất trước nên cả bộ lên đều. once: mỗi món chỉ lên một bậc
export function forgePlan(id, once = false) {
  const steps = Object.keys(SLOTS).map((slot) => worn(id, slot)).filter(Boolean).map((item) => ({ item, plus: item.plus })), from = new Map(steps.map((x) => [x, x.plus]));
  let cost = 0;
  for (;;) {
    const next = steps.filter((x) => x.plus < MAX_PLUS && !(once && x.plus > from.get(x))).map((x) => ({ x, cost: itemCost({ ...x.item, plus: x.plus }) }))
      .filter((s) => canPay(cost + s.cost)).sort((a, b) => a.x.plus - b.x.plus || a.cost - b.cost)[0];
    if (!next) return { steps, cost, count: steps.reduce((n, x) => n + x.plus - from.get(x), 0) };
    cost += next.cost; next.x.plus++;
  }
}
export function quickForge(id, once = false) {
  const plan = forgePlan(id, once);
  if (!plan.count) return plan;
  pay(plan.cost);
  for (const { item, plus } of plan.steps) item.plus = plus;
  store();
  return plan;
}
export function sell(item) {
  if (ITEMS[item.base].hero) return; // thần binh chỉ có một, không bán
  save.gold += itemPrice(item);
  save.bag = save.bag.filter((it) => it !== item);
  store();
}

/* ---------- Vào trận và nhận thưởng ---------- */
// team: ô 0-2 là hàng trước, 3-5 là hàng sau
const slotInfo = (i) => ({ row: i < 3 ? 'front' : 'back', lane: i % 3 });
export const allySlots = () => save.team.map((id, i) => id && { id, ...slotInfo(i), stats: statsOf(id), gear: gearOf(id), evo: evoOf(id) }).filter(Boolean);
// solo: địch trước ải 13 chưa biết hợp kích
export const enemySlots = (index) => { const { enemies, scale, evo: all = 0 } = STAGES[index]; return enemies.map(([id, row, lane, evo = all]) => ({ id, row, lane, evo, solo: index < 12, scale: scale * EVOLUTION[evo].stats })); };
export const enemyPower = (index) => enemySlots(index).reduce((sum, { id, scale: k }) => {
  const s = championById(id).stats;
  return sum + powerOf({ ...s, hp: s.hp * k, atk: s.atk * k, mag: s.mag * k });
}, 0);

// Cộng vàng và kinh nghiệm, trả về số cấp vừa lên
export function earn({ gold = 0, xp = 0, jade = 0 }) {
  let levels = 0;
  save.gold += gold; save.xp += xp; save.jade += jade;
  while (save.xp >= xpNeeded(save.level)) { save.xp -= xpNeeded(save.level); save.level++; levels++; }
  return levels;
}
// Nhặt một món như rơi ở ải index. Túi đầy thì đổi ra vàng: { item, sold }
export function loot(index, rng = Math.random, rarity) {
  const none = (id) => !relicOf(id), mates = save.team.filter((id) => id && none(id)); // thần binh ưu tiên người đang ra trận
  const item = rarity === undefined ? rollItem(index, rng, mates.length ? mates : save.owned.filter(none)) : rareItem(rarity, rng), full = spare() >= BAG_SIZE && !ITEMS[item.base].hero, sold = full ? itemPrice(item) : 0;
  if (full) save.gold += sold; else save.bag.push(Object.assign(item, { uid: save.nextUid++ }));
  return { item, sold };
}

// Nhận một tướng mới, đưa vào chỗ trống trong đội nếu có. Đã có rồi thì trả false
export function recruit(id) {
  if (save.owned.includes(id)) return false;
  save.owned.push(id);
  const empty = (championById(id).row === 'front' ? [0, 2, 1, 4, 3, 5] : [4, 3, 5, 0, 2, 1]).find((i) => !save.team[i]);
  if (empty !== undefined) save.team[empty] = id;
  return true;
}

export function finishStage(index, win, rng = Math.random) {
  const first = win && index === save.best, last = index === STAGES.length - 1;
  const got = { ...rewardOf(index, win), levels: 0, recruits: [], souls: [], item: null, sold: 0, end: win ? STAGES[index].end : undefined };
  if (win && !first) { got.gold = Math.round(got.gold * 0.6); got.xp = Math.round(got.xp * 0.6); }
  got.jade = win ? (first ? 60 + index * 5 : 5) : 0;
  got.levels = earn(got);
  if (win && (first || rng() < 0.6)) Object.assign(got, loot(index, rng));
  if (first) {
    for (const id of STAGES[index].recruits) if (recruit(id)) got.recruits.push(id); else { save.souls[id] = (save.souls[id] ?? 0) + 1; got.souls.push(id); } // đã có từ Tầm Bảo Các thì nhận một Hồn Tướng
    if (!last) save.stage = save.best = index + 1;
  }
  store();
  return got;
}
