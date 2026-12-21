// Võ Lâm Đại Hội: tháp 30 tầng sinh tồn, đổi mỗi tuần (mở lại sáng Thứ Hai). Mỗi tầng một đội cao thủ và một luật lạ.
//   Máu giữ qua tầng: tướng mất máu ở tầng này mang sang tầng sau, gục thì nghỉ hết tuần (trừ khi có Hoàn Hồn Đan).
//   Bí kíp: thắng một tầng được chọn 1 trong 3 bí kíp, dùng tới hết tuần.
//   Mỗi tuần chỉ được thua LIVES lần. Vào trận là tính một lượt thua trước, thắng thì trả lại (tắt game giữa trận cũng mất lượt).
// Tầng càng cao địch càng mạnh, quà càng to; tầng 5, 10... có Hồn Tướng và đồ hiếm.
import { CHAMPIONS, championById } from '../champions/champions.js';
import { EVOLUTION } from '../champions/evolution.js';
import { SECTS } from '../champions/sects.js';
import { STAGES, rewardOf } from './stages.js';
import { DIVINE } from './items.js';
import { save, store, earn, loot, allySlots, heroPower } from './save.js';

export const FLOORS = 30, LIVES = 3;
// Bí kíp. stats: nhân chỉ số cả đội; gear: cộng vào trang bị; now: dùng ngay một lần (hồi máu, cứu người)
export const BOONS = {
  blade: { name: 'Kiếm Tâm Quyết', text: 'Cả đội thêm 8% công và phép.', stats: { atk: 1.08, mag: 1.08 } },
  body: { name: 'Thiết Bố Sam', text: 'Cả đội thêm 10% máu tối đa.', stats: { hp: 1.1 } },
  eye: { name: 'Ưng Nhãn Thuật', text: 'Cả đội thêm 8% chí mạng.', gear: { crit: 0.08 } },
  fury: { name: 'Nộ Hỏa Tâm Pháp', text: 'Cả đội vào trận thêm 20 nộ.', gear: { energy: 20 } },
  blood: { name: 'Huyết Ma Công', text: 'Cả đội hút 8% sát thương thành máu.', gear: { lifesteal: 0.08 } },
  bell: { name: 'Kim Chung Tráo', text: 'Cả đội phản 8% sát thương nhận vào.', gear: { reflect: 0.08 } },
  shell: { name: 'Quy Tức Công', text: 'Cả đội chịu ít hơn 7% sát thương.', gear: { taken: 0.93 } },
  wind: { name: 'Lăng Ba Vi Bộ', text: 'Cả đội thêm 8 tốc độ.', stats: { spd: 8 } },
  herb: { name: 'Hồi Xuân Đan', text: 'Ngay bây giờ: mọi tướng còn sống hồi 45% máu.', now: 'heal' },
  soul: { name: 'Hoàn Hồn Đan', text: 'Ngay bây giờ: cứu tướng mạnh nhất đã gục, sống lại với 60% máu.', now: 'revive' },
};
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
// Sức thật của người chơi: 6 tướng mạnh nhất đang có (tính cả cấp, tiến hóa, trang bị, bộ đồ), đổi ra hệ số nhân chỉ số gốc.
// Địch trong tháp lấy theo cái này, nên đồ xịn mang vào không đè bẹp được tháp
function forceOf() {
  const best = save.owned.map((id) => heroPower(id)).sort((a, b) => b - a).slice(0, 6);
  if (!best.length) return 0;
  const avg = best.reduce((a, b) => a + b, 0) / best.length, base = (k) => CHAMPIONS.reduce((x, c) => x + k(c.stats), 0) / CHAMPIONS.length;
  const grow = base((s) => s.hp / 6 + Math.max(s.atk, s.mag) * 2), still = base((s) => s.def + s.mdef + s.spd);
  return Math.max(0, (avg - still) / grow);
}
const VER = 2; // đổi số này khi đổi cách tính sức địch, để tuần đang chạy tính lại
export const towerForce = () => Number(Math.max(forceNow(), forceOf() * PUSH).toFixed(3));
const PUSH = 1;
// Sang tuần mới thì tháp mở lại từ tầng 1, sức địch tính theo sức đội lúc đó
export function towerState(now = Date.now()) {
  const w = towerWeek(now), t = save.tower;
  if (t.id !== w.id) Object.assign(t, { id: w.id, force: towerForce(), v: VER, floor: 0, tries: 0, hp: {}, boons: [], offer: null, lives: LIVES });
  // Bản lưu tính sức địch kiểu cũ: mở lại tuần này từ tầng 1 với sức địch mới để chơi được luật sinh tồn
  if (t.v !== VER) Object.assign(t, { force: towerForce(), v: VER, floor: 0, hp: {}, boons: [], offer: null, lives: LIVES });
  t.hp ??= {}; t.boons ??= []; t.offer ??= null; t.lives ??= LIVES; // bản lưu từ trước khi có luật sinh tồn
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
  const chief = f % 10 === 0, evo = Math.min(3, Math.floor(f / 10)), k = st.force * (0.4 + 0.027 * f + Math.max(0, f - 16) * 0.035) * (chief ? 1.08 : 1);
  const L = LAWS[law], foes = [...front.slice(0, 3).map((c, lane) => ({ c, row: 'front', lane })), ...back.slice(0, 3).map((c, lane) => ({ c, row: 'back', lane }))]
    .filter((x) => law !== 'duel' || x.row === 'front')
    .map(({ c, row, lane }) => {
      const s = c.stats, m = { hp: 1, atk: 1, mag: 1, ...(row === 'front' ? L.front : L.back) };
      return { id: c.id, row, lane, evo, gear: L.foe, stats: { ...s, hp: Math.round(s.hp * k * m.hp), atk: Math.round(s.atk * k * m.atk), mag: Math.round(s.mag * k * m.mag) } };
    });
  return { f, law, sect, chief, evo, foes, name: L.name, text: L.text.replace('{sect}', sect ? SECTS[sect].name : ''), rounds: L.rounds };
}
// Máu còn lại (0 đến 1) của một tướng trong tuần. 0 là đã gục
export const hpOf = (id) => save.tower.hp?.[id] ?? 1;
// Đội ta theo luật tầng và bí kíp: người đã gục ở lại; Môn Phái Hội thì tướng phái đó mạnh thêm, Tiền Phong Chiến thì chỉ hàng trước
export function towerAllies(fl) {
  const boons = (save.tower.boons ?? []).map((k) => BOONS[k]);
  return allySlots().filter((x) => hpOf(x.id) > 0 && (fl.law !== 'duel' || x.row === 'front')).map((x) => {
    const s = { ...x.stats }, gear = { ...x.gear };
    if (fl.law === 'sect' && championById(x.id).sect === fl.sect) for (const k of ['hp', 'atk', 'mag']) s[k] *= 1.3;
    for (const b of boons) {
      for (const [k, v] of Object.entries(b.stats ?? {})) s[k] = k === 'spd' ? s[k] + v : s[k] * v;
      for (const [k, v] of Object.entries(b.gear ?? {})) gear[k] = k === 'taken' ? (gear[k] ?? 1) * v : (gear[k] ?? 0) + v;
    }
    for (const k of ['hp', 'atk', 'mag']) s[k] = Math.round(s[k]);
    return { ...x, stats: s, gear };
  });
}
// Đặt máu đầu trận theo máu còn lại trong tuần. Gọi ngay sau khi tạo trận, trước khi vẽ
export function woundAllies(engine) {
  for (const u of engine.units) if (u.side === 'ally') u.hp = Math.max(1, Math.round(u.champ.stats.hp * hpOf(u.origin)));
}
// Ghi lại máu sau trận. Người đã hợp thể mang chung máu của chiến thần
function recordHp(engine) {
  const allies = engine.units.filter((u) => u.side === 'ally'), god = allies.find((u) => u.champ.fused), left = (u) => (u.alive ? Math.min(1, u.hp / u.champ.stats.hp) : 0);
  for (const u of allies) save.tower.hp[u.origin] = Number((u.merged ? (god ? left(god) : 0) : left(u)).toFixed(3));
}
// Đội còn ai ra trận được không
export const fighters = (fl) => towerAllies(fl).length;
// Vào trận: trừ trước một lượt thua (thắng thì trả). Đã lên đỉnh thì là luyện tay, không tính gì
export function enterTower() {
  const t = save.tower, practice = t.floor >= FLOORS;
  if (!practice) { t.lives--; store(); }
  return !practice;
}
// Ba bí kíp để chọn: mỗi bí kíp chỉ học được một lần mỗi tuần (đan dược thì dùng lại được); không mời Hoàn Hồn Đan khi chưa ai gục, Hồi Xuân Đan khi cả đội còn gần đầy máu
function offer(rng) {
  const team = save.team.filter(Boolean), down = save.owned.some((id) => hpOf(id) === 0), hurt = team.some((id) => hpOf(id) > 0 && hpOf(id) < 0.8);
  const pool = Object.keys(BOONS).filter((k) => !save.tower.boons.includes(k) && (k !== 'soul' || down) && (k !== 'herb' || hurt));
  const list = pool.sort(() => rng() - 0.5).slice(0, 3);
  return list.length ? list : null;
}
export function chooseBoon(key) {
  const t = save.tower, b = BOONS[key];
  if (!t.offer?.includes(key)) return false;
  if (b.now === 'heal') { for (const [id, v] of Object.entries(t.hp)) if (v > 0) t.hp[id] = Math.min(1, v + 0.45); }
  else if (b.now === 'revive') { const id = save.owned.filter((x) => hpOf(x) === 0).sort((a, c) => heroPower(c) - heroPower(a))[0]; if (id) { t.hp[id] = 0.6; t.revived = id; } }
  else t.boons.push(key);
  t.offer = null;
  store();
  return true;
}
// Quà tầng f. Cứ 5 tầng: Hồn Tướng và đồ Cổ; 10, 20, 30: đồ Thần
export function floorPrize(f) {
  const base = rewardOf(Math.min(save.best, STAGES.length - 1), true), k = 1 + f * 0.1;
  return { gold: Math.round(base.gold * k), xp: Math.round(base.xp * k), jade: 15 + (f % 5 === 0 ? 35 : 0) + (f === FLOORS ? 200 : 0), souls: f % 5 === 0 ? (f === FLOORS ? 2 : 1) : 0, rarity: f % 10 === 0 ? DIVINE : f % 5 === 0 ? 2 : null };
}
export function finishTower(f, win, engine, paid, rng = Math.random) {
  const t = save.tower, got = { gold: 0, xp: 0, jade: 0, levels: 0, loot: [], souls: [], first: false, paid };
  t.tries++;
  if (!paid) { store(); return got; }
  recordHp(engine);
  got.fallen = engine.units.filter((u) => u.side === 'ally' && !u.alive && !u.merged).map((u) => u.origin);
  if (win) { t.lives++; t.offer = f < FLOORS ? offer(rng) : null; }
  got.lives = t.lives;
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
