// Luật các lối chơi ngoài ải: Săn Boss, Đấu Trường, Ủy Thác, sự kiện Ma Giáo Xâm Lấn. Không biết gì về Phaser.
import { BOSS } from '../champions/boss.js';
import { DEMON } from '../champions/demon.js';
import { EVOLUTION } from '../champions/evolution.js';
import { DIVINE } from './items.js';
import { CHAMPIONS, championById } from '../champions/champions.js';
import { SECTS } from '../champions/sects.js';
import { STAGES, rewardOf } from './stages.js';
import { earn, evoOf, heroLevel, isAway, loot, powerOf, save, store } from './save.js';

const pick = (list, rng) => list[Math.floor(rng() * list.length)];
const shuffle = (list, rng) => list.map((x) => [rng(), x]).sort((a, b) => a[0] - b[0]).map(([, x]) => x);

/* ---------- Săn Boss ---------- */
export const BOSS_ROUNDS = 12, BOSS_TRIES = 3;
const GROW = 1.3;
export const bossScale = (level) => GROW ** (level - 1);
export const bossHp = (level) => Math.round(BOSS.stats.hp * bossScale(level));
export const bossSlots = (level) => [{ id: BOSS.id, row: 'front', lane: 1, scale: bossScale(level) }];
const today = (now) => { const d = new Date(now); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
// Số lượt có quà còn lại hôm nay. Sang ngày mới thì đầy lại
export function bossTries(now = Date.now()) {
  if (save.boss.day !== today(now)) Object.assign(save.boss, { day: today(now), left: BOSS_TRIES });
  return save.boss.left;
}
// Gọi lúc vào trận. Trả về: trận này có quà không (hết lượt thì vẫn đánh thử được)
export function enterBoss(now) {
  const paid = bossTries(now) > 0;
  if (paid) save.boss.left--;
  store();
  return paid;
}
const bossStage = (level) => Math.min(STAGES.length - 1, Math.round((level - 1) * 1.5) + 2); // đồ rơi ngang ải nào
// Quà theo phần máu đã đánh được; cứ ba đầu bị chém thì thêm một món đồ
export function bossReward(level, damage) {
  const k = Math.min(1, damage / bossHp(level)), heads = Math.floor(k * BOSS.boss.heads + 1e-9), full = 420 * bossScale(level);
  return { gold: Math.round(full * k), xp: Math.round(full * 0.8 * k), heads, items: Math.floor(heads / 3) };
}
export function finishBoss(level, damage, win, paid, rng = Math.random) {
  const got = { ...bossReward(level, damage), levels: 0, loot: [], record: damage > save.boss.top, unlocked: win && level === save.boss.best, paid };
  got.jade = paid ? 15 + (got.unlocked ? 15 : 0) : 0;
  if (!paid) Object.assign(got, { gold: 0, xp: 0, items: 0 });
  got.levels = earn(got);
  for (let i = 0; i < got.items; i++) got.loot.push(loot(bossStage(level), rng));
  if (got.record) save.boss.top = damage;
  if (got.unlocked) save.boss.level = ++save.boss.best;
  store();
  return got;
}

/* ---------- Đấu Trường ---------- */
export const RANKS = [
  { name: 'Tân Thủ', cups: 0, css: '#c9b59c' }, { name: 'Đệ Tử', cups: 150, css: '#e0b060' }, { name: 'Hiệp Khách', cups: 400, css: '#ff9a6a' }, { name: 'Cao Thủ', cups: 750, css: '#8ad8ff' },
  { name: 'Tông Sư', cups: 1200, css: '#7af0b8' }, { name: 'Võ Thánh', cups: 1700, css: '#ffd98a' }, { name: 'Thiên Hạ Đệ Nhất', cups: 2300, css: '#ff8ac8' },
];
export const rankAt = (cups) => RANKS.reduce((best, r, i) => (cups >= r.cups ? i : best), 0);
// Ba đối thủ: yếu hơn, ngang cúp, mạnh hơn. win / lose: cúp được và mất
export const TIERS = [{ name: 'Dễ', off: -160, win: 15, lose: 24 }, { name: 'Ngang Sức', off: 0, win: 26, lose: 18 }, { name: 'Khó', off: 200, win: 42, lose: 10 }];
const FAMILY = ['Lãnh', 'Độc Cô', 'Mộ Dung', 'Tư Đồ', 'Thượng Quan', 'Nam Cung', 'Âu Dương', 'Hoàng Phủ', 'Đoan Mộc', 'Bạch', 'Tiêu', 'Hạ Hầu'], GIVEN = ['Phong', 'Nguyệt', 'Sương', 'Vân', 'Hàn', 'Dạ', 'Tuyết', 'Trần', 'Kiếm', 'Ảnh', 'Lạc', 'Phi', 'Tịch', 'Uyên'];
// Sức của đội máy theo cúp: từ ngang ải 2 lên tới hơn ải cuối
const CURVE = [[0, 0.8, 0], [150, 1.2, 0], [400, 1.7, 0], [750, 2.5, 0], [1200, 3.6, 1], [1700, 6.5, 2], [2300, 12, 3], [3000, 17, 3]];
export function arenaForce(cups) {
  const i = Math.max(0, CURVE.findLastIndex(([c]) => cups >= c)), [c0, k0, evo] = CURVE[i], next = CURVE[i + 1];
  if (!next) return { k: k0 * 1.08 ** ((cups - c0) / 100), evo };
  const [c1, k1, up] = next, t = Math.max(-0.5, (cups - c0) / (c1 - c0)); // k là sức cả đội đã gồm bậc tiến hóa, nên lên bậc không bị nhảy vọt
  return { k: k0 * (k1 / k0) ** t, evo: t > 0.6 ? up : evo };
}
function makeRival(tier, rng) {
  const force = Math.max(0, save.arena.cups + TIERS[tier].off), { k, evo } = arenaForce(force), n = Math.min(6, 3 + Math.floor((save.arena.cups + 100) / 130));
  const line = (row, count) => shuffle(CHAMPIONS.filter((c) => c.row === row), rng).slice(0, count).map((c, i) => ({ id: c.id, row, lane: count === 1 ? 1 : count === 2 ? i * 2 : i }));
  const slots = [...line('front', Math.ceil(n / 2)), ...line('back', Math.floor(n / 2))].map((s) => ({ ...s, evo, scale: Number((k * (TIERS[tier].off < 0 && force === 0 ? 0.8 : 1) * (0.94 + rng() * 0.12)).toFixed(3)) }));
  return { tier, name: `${pick(FAMILY, rng)} ${pick(GIVEN, rng)}`, slots, cups: Math.max(0, force + Math.round(rng() * 30 - 15)) };
}
export function rivals(rng = Math.random) {
  if (save.arena.rivals.length !== TIERS.length || save.arena.rivals.some((r) => r.slots.some((s) => !championById(s.id)))) newRivals(rng);
  return save.arena.rivals;
}
export function newRivals(rng = Math.random) { save.arena.rivals = TIERS.map((_, i) => makeRival(i, rng)); store(); return save.arena.rivals; }
export const rivalPower = (r) => r.slots.reduce((sum, { id, scale: k }) => { const s = championById(id).stats; return sum + powerOf({ ...s, hp: s.hp * k, atk: s.atk * k, mag: s.mag * k }); }, 0);
// Thắng chuỗi: mỗi trận thắng liền trước đó thêm 20% vàng và 2 cúp, tính tối đa 5 trận
export const streakBonus = (streak) => ({ gold: 1 + 0.2 * Math.min(5, streak), cups: 2 * Math.min(5, streak) });
export const arenaGold = (cups) => Math.round(110 * arenaForce(Math.max(0, cups)).k ** 0.85);
export function finishArena(rival, win, rng = Math.random) {
  const a = save.arena, t = TIERS[rival.tier], before = a.cups, bonus = streakBonus(a.streak), base = arenaGold(a.cups + t.off) * (win ? bonus.gold : 0.25);
  const got = { gold: Math.round(base), xp: Math.round(base * 0.7), jade: win ? 10 : 0, levels: 0, loot: [], promoted: null, streak: win ? a.streak + 1 : 0 };
  a.streak = got.streak;
  a.cups = Math.max(0, a.cups + (win ? t.win + bonus.cups : -t.lose)); got.cups = a.cups - before;
  if (win) a.wins++;
  a.best = Math.max(a.best, a.cups);
  const rank = rankAt(a.cups), stage = Math.min(STAGES.length - 1, rank * 3);
  if (rank > a.claimed) { // lên hạng lần đầu: rương thưởng
    got.promoted = rank; a.claimed = rank;
    got.chest = 400 * rank * rank; got.gold += got.chest; got.jade = 100 * rank;
    got.loot.push(loot(stage, rng), loot(stage, rng));
  } else if (win && got.streak % 3 === 0) got.loot.push(loot(stage, rng)); // cứ ba trận thắng liền thì một món đồ
  got.levels = earn(got);
  newRivals(rng);
  return got;
}

/* ---------- Ủy Thác ---------- */
const HOUR = 3600e3;
// pay: thưởng tính theo số lần thắng ải hiện tại; items: số món chắc chắn có
export const ERRANDS = [
  { hours: 1, pay: 1, items: 0, size: 1, names: ['Đưa thư qua đèo', 'Canh lò rèn', 'Hái thuốc ven suối', 'Dò đường cổng bắc'] },
  { hours: 4, pay: 3, items: 1, size: 2, names: ['Áp tải hòm than', 'Lùng kẻ trộm kiếm phổ', 'Giữ trạm giữa đèo', 'Tìm giếng còn nước'] },
  { hours: 8, pay: 5.5, items: 2, size: 3, names: ['Thám hiểm mộ cổ', 'Hộ tống đoàn thương buôn', 'Trấn giữ ải biên', 'Truy dấu bóng tro'] },
];
// Mỗi chuyến cần một môn phái, có người đúng phái thì thưởng thêm 30%
export function errandInfo(i) {
  const old = save.errandNames[i];
  if (!old) { save.errandNames[i] = { name: pick(ERRANDS[i].names, Math.random), sect: pick(Object.keys(SECTS), Math.random) }; store(); }
  return { ...ERRANDS[i], ...save.errandNames[i] };
}
export const restingHeroes = () => save.owned.filter((id) => !save.team.includes(id) && !isAway(id));
// Sức của người đi: đủ người, cấp cao và đã tiến hóa thì được nhiều hơn
const worth = (id) => 0.7 + 0.015 * heroLevel(id) + 0.12 * evoOf(id);
export function errandPay(i, team) {
  const info = errandInfo(i), base = rewardOf(Math.min(save.best, STAGES.length - 1), true), match = team.some((id) => championById(id).sect === info.sect);
  const k = info.pay * (team.reduce((s, id) => s + worth(id), 0) / info.size) * (match ? 1.3 : 1);
  return { gold: Math.round(base.gold * k), xp: Math.round(base.xp * k * 0.7), items: info.items, match };
}
export function sendErrand(i, team, now = Date.now()) {
  if (save.errands[i] || team.length !== ERRANDS[i].size || !team.every((id) => restingHeroes().includes(id))) return false;
  save.errands[i] = { team: [...team], start: now, end: now + ERRANDS[i].hours * HOUR, pay: errandPay(i, team) };
  store();
  return true;
}
export const errandLeft = (i, now = Date.now()) => (save.errands[i] ? Math.max(0, Math.min(save.errands[i].end - now, ERRANDS[i].hours * HOUR)) : 0);
export const errandReady = (now) => save.errands.some((e, i) => e && errandLeft(i, now) === 0);
export function takeErrand(i, now, rng = Math.random) {
  const e = save.errands[i];
  if (!e || errandLeft(i, now) > 0) return null;
  const got = { ...e.pay, jade: 15, levels: earn({ ...e.pay, jade: 15 }), loot: Array.from({ length: e.pay.items }, () => loot(Math.min(save.best, STAGES.length - 1), rng)) };
  save.errands[i] = null; save.errandNames[i] = null;
  store();
  return got;
}
// Gọi về sớm: người về ngay, không có thưởng
export function recallErrand(i) { save.errands[i] = null; store(); }
export function clockText(ms) {
  const s = Math.ceil(ms / 1000), p = (n) => String(n).padStart(2, '0');
  return `${Math.floor(s / 3600)}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`;
}

/* ---------- Ma Giáo Xâm Lấn: sự kiện cuối tuần ---------- */
// Mở Thứ Bảy và Chủ Nhật theo giờ máy. Giáo Chủ thân hộ mười tầng ma công, máu cộng dồn qua mọi trận trong đợt:
// phá được tầng nào là nhận quà tầng đó. Mỗi ngày ba lượt tính sát thương; hết lượt hoặc ngoài đợt thì vẫn đánh thử được.
export const INVADE_TRIES = 3, INVADE_ROUNDS = 10, LAYERS = 10;
const LAYER0 = 2200, GROWTH = 1.32; // máu tầng đầu (nhân với sức đợt) và mỗi tầng sau dày hơn bao nhiêu
const dayStart = (d, add = 0) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + add);
// Đợt gần nhất: đang mở thì là đợt này, chưa mở thì là đợt sắp tới. id: ngày Thứ Bảy của đợt
export function invadeWindow(now = Date.now()) {
  const d = new Date(now), dow = d.getDay(), open = dow === 6 || dow === 0, sat = dayStart(d, dow === 6 ? 0 : dow === 0 ? -1 : 6 - dow);
  return { open, id: today(+sat), start: +sat, end: +dayStart(sat, 2) };
}
// Sức của đợt: chốt lúc mở đợt theo ải xa nhất đã tới, để Giáo Chủ ngang tầm người chơi
const forceNow = () => { const s = STAGES[Math.min(save.best, STAGES.length - 1)]; return Number((s.scale * EVOLUTION[s.evo ?? 0].stats).toFixed(3)); };
export function invadeState(now = Date.now()) {
  const w = invadeWindow(now), s = save.invade;
  if (w.open && s.id !== w.id) Object.assign(s, { id: w.id, force: forceNow(), dealt: 0, claimed: 0, day: '', left: 0, top: 0 });
  if (w.open && s.day !== today(now)) Object.assign(s, { day: today(now), left: INVADE_TRIES });
  if (!w.open && s.id !== w.id) s.force = forceNow(); // ngoài đợt: đánh thử theo sức hiện tại
  return { ...w, ...s, left: w.open && s.id === w.id ? s.left : 0 };
}
export const layerHp = (force, i) => Math.round(LAYER0 * force * GROWTH ** i);
// Mốc máu: tổng máu của n tầng đầu
export const layerMark = (force, n) => Array.from({ length: n }, (_, i) => layerHp(force, i)).reduce((a, b) => a + b, 0);
export const layersBroken = (force, dealt) => { let n = 0; while (n < LAYERS && dealt >= layerMark(force, n + 1)) n++; return n; };
// Quà từng tầng: vàng và kinh nghiệm tăng dần; tầng 3, 6, 9 thêm đồ Cổ, tầng 10 thêm đồ Thần
export function layerPrize(force, i) {
  const k = force ** 0.85 * (1 + i * 0.4);
  return { gold: Math.round(300 * k), xp: Math.round(240 * k), rarity: i === LAYERS - 1 ? DIVINE : i % 3 === 2 ? 2 : null };
}
export function invadeSlots(st = invadeState()) {
  const k = st.force, s = DEMON.stats, full = layerMark(k, LAYERS), dealt = st.open && st.id === save.invade.id && st.dealt < full ? st.dealt : 0, hp = full - dealt;
  return [{ id: DEMON.id, row: 'front', lane: 1, stats: { ...s, hp, atk: Math.round(s.atk * k), mag: Math.round(s.mag * k) } }];
}
// Gọi lúc vào trận. Trả về: trận này có tính không
export function enterInvade(now = Date.now()) {
  const st = invadeState(now), paid = st.open && st.left > 0 && st.dealt < layerMark(st.force, LAYERS);
  if (paid) save.invade.left--;
  store();
  return paid;
}
export function finishInvade(damage, paid, rng = Math.random) {
  const s = save.invade, before = layersBroken(s.force, s.dealt), got = { gold: 0, xp: 0, levels: 0, loot: [], layers: [], record: false, paid };
  if (paid) {
    s.dealt += damage;
    got.record = damage > s.top; s.top = Math.max(s.top, damage);
    const base = layerPrize(s.force, 0); // công đánh: mỗi trận có chút quà theo sát thương, tối đa bằng quà tầng đầu
    got.jade = 10;
    got.gold = Math.round(Math.min(1, damage / layerHp(s.force, 0)) * base.gold * 0.3); got.xp = Math.round(Math.min(1, damage / layerHp(s.force, 0)) * base.xp * 0.3);
    for (let i = before; i < layersBroken(s.force, s.dealt); i++) {
      const p = layerPrize(s.force, i);
      got.layers.push(i + 1); got.gold += p.gold; got.xp += p.xp; got.jade += 30;
      if (p.rarity !== null) got.loot.push(loot(Math.min(save.best, STAGES.length - 1), rng, p.rarity));
    }
    s.claimed = layersBroken(s.force, s.dealt);
    got.levels = earn(got);
  }
  store();
  return got;
}
