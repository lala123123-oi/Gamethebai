// Võ Lâm Đại Hội: tháp 30 tầng, đổi mỗi tuần (mở lại sáng Thứ Hai). Mỗi tầng một đội cao thủ và một luật lạ.
// Thắng thì lên tầng, đánh lại bao nhiêu lần cũng được. Tầng càng cao địch càng mạnh, quà càng to; tầng 5, 10... có Hồn Tướng và đồ hiếm.
import { CHAMPIONS, championById } from '../champions/champions.js';
import { EVOLUTION } from '../champions/evolution.js';
import { SECTS } from '../champions/sects.js';
import { STAGES, rewardOf } from './stages.js';
import { DIVINE } from './items.js';
import { save, store, earn, loot, allySlots } from './save.js';

export const FLOORS = 30;
// Luật lạ. foe: thêm vào trang bị của địch; front, back: nhân chỉ số hàng trước, hàng sau của địch; rounds: số hiệp tối đa
export const LAWS = {
  none: { name: 'Tỷ Thí', text: 'Đấu thường, không có luật lạ.' },
  rage: { name: 'Cuồng Nộ', text: 'Địch vào trận có thêm 50 nộ.', foe: { energy: 50 } },
  thorn: { name: 'Phản Chấn', text: 'Địch phản lại 15% sát thương nhận vào.', foe: { reflect: 0.15 } },
  leech: { name: 'Hút Huyết', text: 'Địch hút 25% sát thương gây ra thành máu.', foe: { lifesteal: 0.25 } },
  crit: { name: 'Sát Ý', text: 'Địch thêm 30% tỉ lệ chí mạng.', foe: { crit: 0.3 } },
  iron: { name: 'Kim Thân', text: 'Địch chịu ít hơn 20% sát thương.', foe: { taken: 0.8 } },
  rush: { name: 'Tốc Chiến', text: 'Chỉ có 8 hiệp. Hết giờ chưa thắng là thua.', rounds: 8 },
  wall: { name: 'Tiền Đồn', text: 'Hàng trước của địch có thêm 60% máu.', front: { hp: 1.6 } },
  snipe: { name: 'Ám Tiễn', text: 'Hàng sau của địch có thêm 40% công và phép.', back: { atk: 1.4, mag: 1.4 } },
  sect: { name: 'Môn Phái Hội', text: 'Tướng phái {sect} của ta mạnh thêm 30%.' },
  duel: { name: 'Tiền Phong Chiến', text: 'Chỉ hàng trước hai bên ra trận.' },
};
const DRAW = ['rage', 'thorn', 'leech', 'crit', 'iron', 'rush', 'wall', 'snipe', 'sect', 'duel'];

// Tuần bắt đầu từ 0 giờ Thứ Hai
export function towerWeek(now = Date.now()) {
  const d = new Date(now), back = (d.getDay() + 6) % 7, start = new Date(d.getFullYear(), d.getMonth(), d.getDate() - back);
  return { id: `${start.getFullYear()}-${start.getMonth() + 1}-${start.getDate()}`, start: +start, end: +new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7) };
}
const forceNow = () => { const s = STAGES[Math.min(save.best, STAGES.length - 1)]; return Number((s.scale * EVOLUTION[s.evo ?? 0].stats).toFixed(3)); };
// Sang tuần mới thì tháp mở lại từ tầng 1, sức địch tính theo ải xa nhất lúc đó
export function towerState(now = Date.now()) {
  const w = towerWeek(now), t = save.tower;
  if (t.id !== w.id) Object.assign(t, { id: w.id, force: forceNow(), floor: 0, tries: 0 });
  return { ...t, ...w };
}

// Số ngẫu nhiên cố định theo tuần và tầng: cả tuần tầng đó luôn là cùng đội, cùng luật
function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}
// Tầng f (1-30): luật, đội địch. Tầng 10, 20, 30 là Chưởng Môn: địch tiến hóa thêm một bậc
export function floorOf(f, st = towerState()) {
  const rng = seeded(`${st.id}:${f}`), law = f === 1 ? 'none' : DRAW[Math.floor(rng() * DRAW.length)], sects = Object.keys(SECTS);
  const sect = law === 'sect' ? sects[Math.floor(rng() * sects.length)] : null;
  const pool = [...CHAMPIONS].sort(() => rng() - 0.5), front = pool.filter((c) => c.row === 'front'), back = pool.filter((c) => c.row !== 'front');
  const chief = f % 10 === 0, evo = Math.min(3, Math.floor(f / 10)), k = st.force * (0.42 + 0.022 * f) * (chief ? 1.08 : 1);
  const L = LAWS[law], foes = [...front.slice(0, 3).map((c, lane) => ({ c, row: 'front', lane })), ...back.slice(0, 3).map((c, lane) => ({ c, row: 'back', lane }))]
    .filter((x) => law !== 'duel' || x.row === 'front')
    .map(({ c, row, lane }) => {
      const s = c.stats, m = { hp: 1, atk: 1, mag: 1, ...(row === 'front' ? L.front : L.back) };
      return { id: c.id, row, lane, evo, gear: L.foe, stats: { ...s, hp: Math.round(s.hp * k * m.hp), atk: Math.round(s.atk * k * m.atk), mag: Math.round(s.mag * k * m.mag) } };
    });
  return { f, law, sect, chief, evo, foes, name: L.name, text: L.text.replace('{sect}', sect ? SECTS[sect].name : ''), rounds: L.rounds };
}
// Đội ta theo luật tầng: Môn Phái Hội thì tướng phái đó mạnh thêm, Tiền Phong Chiến thì chỉ hàng trước
export function towerAllies(fl) {
  return allySlots().filter((x) => fl.law !== 'duel' || x.row === 'front').map((x) => {
    if (fl.law !== 'sect' || championById(x.id).sect !== fl.sect) return x;
    const s = x.stats; return { ...x, stats: { ...s, hp: Math.round(s.hp * 1.3), atk: Math.round(s.atk * 1.3), mag: Math.round(s.mag * 1.3) } };
  });
}
// Quà tầng f. Cứ 5 tầng: Hồn Tướng và đồ Cổ; 10, 20, 30: đồ Thần
export function floorPrize(f) {
  const base = rewardOf(Math.min(save.best, STAGES.length - 1), true), k = 1 + f * 0.1;
  return { gold: Math.round(base.gold * k), xp: Math.round(base.xp * k), jade: 15 + (f % 5 === 0 ? 35 : 0) + (f === FLOORS ? 200 : 0), souls: f % 5 === 0 ? (f === FLOORS ? 2 : 1) : 0, rarity: f % 10 === 0 ? DIVINE : f % 5 === 0 ? 2 : null };
}
export function finishTower(f, win, rng = Math.random) {
  const t = save.tower, got = { gold: 0, xp: 0, jade: 0, levels: 0, loot: [], souls: [], first: false };
  t.tries++;
  if (win && f === t.floor + 1) {
    const p = floorPrize(f), team = save.team.filter(Boolean);
    Object.assign(got, { gold: p.gold, xp: p.xp, jade: p.jade, first: true });
    for (let i = 0; i < p.souls; i++) { const id = team[Math.floor(rng() * team.length)]; save.souls[id] = (save.souls[id] ?? 0) + 1; got.souls.push(id); }
    if (p.rarity !== null) got.loot.push(loot(Math.min(save.best, STAGES.length - 1), rng, p.rarity));
    t.floor = f; t.best = Math.max(t.best ?? 0, f);
    got.levels = earn(got);
  }
  store();
  return got;
}
