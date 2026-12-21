// Tầm Bảo Các: quay bằng Ngọc Linh. Ngọc Linh chỉ kiếm trong game, không có nạp tiền.
// Bốn bậc quà: 0 Thường, 1 Hiếm, 2 Quý, 3 Tuyệt. Quay 10 lần chắc có ít nhất một món Quý; 50 lần chưa ra Tuyệt thì lần sau chắc chắn Tuyệt.
// Ra tướng chưa có thì nhận luôn; tướng đã có đổi thành Hồn Tướng, dùng thay vàng khi Tiến Hóa.
import { CHAMPIONS, championById } from '../champions/champions.js';
import { STAGES, rewardOf } from './stages.js';
import { DIVINE } from './items.js';
import { save, store, earn, loot, recruit } from './save.js';

export const PULL = 100, TEN = 900, PITY = 50;
export const TIERS = [
  { name: 'Thường', rate: 0.5, color: 0xd8d0c4, css: '#e8e0d4' },
  { name: 'Hiếm', rate: 0.35, color: 0x4aa8ff, css: '#8ac8ff' },
  { name: 'Quý', rate: 0.12, color: 0xb06aff, css: '#d8b0ff' },
  { name: 'Tuyệt', rate: 0.03, color: 0xffc83a, css: '#ffe08a' },
];
export const canPull = (n) => save.rich || save.jade >= (n === 10 ? TEN : PULL);
export const pityLeft = () => PITY - save.pity; // còn bao nhiêu lần nữa thì chắc chắn ra Tuyệt
const stage = () => Math.min(save.best, STAGES.length - 1);

function tierOf(r, floor) {
  if (save.pity >= PITY - 1) return 3;
  let t = r < 0.03 ? 3 : r < 0.15 ? 2 : r < 0.5 ? 1 : 0;
  return Math.max(t, floor);
}
// Một lần quay ra gì. Trả về { tier, kind: 'hero' | 'soul' | 'item' | 'gold' | 'xp', id?, n?, item?, sold? }
function prize(tier, rng) {
  const base = rewardOf(stage(), true), pick = (list) => list[Math.floor(rng() * list.length)];
  if (tier === 3) {
    const missing = CHAMPIONS.filter((c) => !save.owned.includes(c.id)).map((c) => c.id);
    if (rng() < 0.75) {
      const id = missing.length && rng() < 0.7 ? pick(missing) : pick(CHAMPIONS).id;
      return save.owned.includes(id) ? { tier, kind: 'soul', id, n: 2 } : { tier, kind: 'hero', id };
    }
    return { tier, kind: 'item', ...loot(stage(), rng, DIVINE) };
  }
  if (tier === 2) return rng() < 0.5 ? { tier, kind: 'soul', id: pick(save.owned), n: 1 } : { tier, kind: 'item', ...loot(stage(), rng, 2) };
  if (tier === 1) return rng() < 0.5 ? { tier, kind: 'item', ...loot(stage(), rng, 1) } : { tier, kind: 'gold', n: Math.round(base.gold * 3) };
  return rng() < 0.5 ? { tier, kind: 'gold', n: Math.round(base.gold * 1.2) } : { tier, kind: 'xp', n: Math.round(base.xp * 1.2) };
}

// Quay n lần (1 hoặc 10). Trả về danh sách quà theo thứ tự mở, hoặc null nếu không đủ Ngọc Linh
export function pull(n, rng = Math.random) {
  if (!canPull(n)) return null;
  if (!save.rich) save.jade -= n === 10 ? TEN : PULL;
  const tiers = [];
  for (let i = 0; i < n; i++) {
    const last = n === 10 && i === 9 && !tiers.some((t) => t >= 2);
    const t = tierOf(rng(), last ? 2 : 0);
    save.pity = t === 3 ? 0 : save.pity + 1;
    tiers.push(t);
  }
  const got = tiers.map((t) => prize(t, rng));
  let gold = 0, xp = 0;
  for (const g of got) {
    if (g.kind === 'hero') recruit(g.id);
    if (g.kind === 'soul') save.souls[g.id] = (save.souls[g.id] ?? 0) + g.n;
    if (g.kind === 'gold') gold += g.n;
    if (g.kind === 'xp') xp += g.n;
  }
  got.levels = earn({ gold, xp });
  save.pulls += n;
  store();
  return got;
}
export const prizeName = (g) => ({ hero: () => championById(g.id).name, soul: () => `Hồn ${championById(g.id).short ?? championById(g.id).name} ×${g.n}`, gold: () => `${g.n.toLocaleString('vi-VN')} vàng`, xp: () => `${g.n.toLocaleString('vi-VN')} kinh nghiệm` }[g.kind] ?? (() => ''))();
