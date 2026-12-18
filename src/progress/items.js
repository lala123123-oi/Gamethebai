// Trang bị: loại đồ, bộ, độ hiếm, công thức chỉ số và giá. Thần binh riêng của từng tướng ở champions/relics.js.
//   power, hp: cộng theo % ; def, mdef, spd: cộng thẳng
import { RELICS } from '../champions/relics.js';

export const SLOTS = { weapon: 'Vũ khí', armor: 'Áo giáp', charm: 'Bùa', relic: 'Thần binh' }; // thần binh có ô riêng, không chiếm chỗ của bộ ba món
export const RARITY = [
  { name: 'Thô', color: 0x8d7a68, css: '#c9b59c', k: 1 },
  { name: 'Tinh', color: 0xc4582e, css: '#ff9a6a', k: 1.5 },
  { name: 'Cổ', color: 0xe8b84a, css: '#ffd98a', k: 2.1 },
  { name: 'Thần', color: 0xc04aff, css: '#e2a8ff', k: 3 },
];
export const DIVINE = 3; // bậc hiếm Thần
// Bộ: mặc đủ 2 món được dòng đầu, đủ 3 món được thêm dòng sau. Thần binh không thuộc bộ nào.
//   stats: cộng vào chỉ số; gear: crit, critPower, reflect, lifesteal cộng thêm; taken: nhân sát thương nhận; execute: đánh kẻ dưới mức máu đó mạnh hơn;
//   energy: nộ lúc vào trận; turnEnergy: nộ thêm sau mỗi lượt. worth: ước lượng giá trị khi tính sức mạnh
export const SETS = {
  thanhong: { name: 'Than Hồng', css: '#ff9a5a', bonus: [{ text: 'Công +12%', stats: { power: 12 } }, { text: 'Đánh kẻ dưới 40% máu mạnh thêm 30%', gear: { execute: { below: 0.4, power: 1.3 } }, worth: 0.12 }] },
  danha: { name: 'Dạ Nha', css: '#a8b4d8', bonus: [{ text: 'Tốc +10', stats: { spd: 10 } }, { text: 'Vào trận thêm 20 nộ, mỗi lượt thêm 7 nộ', gear: { energy: 20, turnEnergy: 7 }, worth: 0.12 }] },
  dongco: { name: 'Đồng Cổ', css: '#e0b060', bonus: [{ text: 'Nhận ít hơn 7% sát thương', gear: { taken: 0.93 }, worth: 0.06 }, { text: 'Phản lại 15% sát thương nhận vào', gear: { reflect: 0.15 }, worth: 0.1 }] },
  hantinh: { name: 'Hàn Tinh', css: '#8ad8ff', bonus: [{ text: 'Chí mạng +12%', gear: { crit: 0.12 }, worth: 0.06 }, { text: 'Đòn chí mạng mạnh thêm 50%', gear: { critPower: 0.5 }, worth: 0.12 }] },
  huyetma: { name: 'Huyết Ma', css: '#ff6a7a', bonus: [{ text: 'Máu +12%', stats: { hp: 12 } }, { text: 'Hút máu 15% sát thương gây ra', gear: { lifesteal: 0.15 }, worth: 0.12 }] },
};
export const ITEMS = {
  thankiem: { name: 'Gươm Than Hồng', slot: 'weapon', set: 'thanhong', stats: { power: 12 } },
  luoixuong: { name: 'Lưỡi Xương Cũ', slot: 'weapon', set: 'danha', stats: { power: 9, spd: 4 } },
  chuytro: { name: 'Chùy Nén Tro', slot: 'weapon', set: 'dongco', stats: { power: 8, hp: 5 } },
  aovay: { name: 'Áo Vảy Xỉ', slot: 'armor', set: 'thanhong', stats: { hp: 14 } },
  giapdong: { name: 'Giáp Đồng Rạn', slot: 'armor', set: 'dongco', stats: { hp: 6, def: 10, mdef: 10 } },
  choangmuoi: { name: 'Choàng Muội Khói', slot: 'armor', set: 'danha', stats: { hp: 8, spd: 5 } },
  longqua: { name: 'Lông Quạ Cháy', slot: 'charm', set: 'danha', stats: { spd: 8 } },
  manhtroi: { name: 'Mảnh Mặt Trời', slot: 'charm', set: 'thanhong', stats: { power: 7, hp: 5 } },
  chuongnho: { name: 'Chuông Đất Nhỏ', slot: 'charm', set: 'dongco', stats: { def: 8, mdef: 12 } },
  haitinh: { name: 'Hàn Tinh Song Nhận', slot: 'weapon', set: 'hantinh', stats: { power: 10, spd: 3 } },
  giapsuong: { name: 'Giáp Sương Sao', slot: 'armor', set: 'hantinh', stats: { hp: 10, mdef: 8 } },
  ngocsao: { name: 'Ngọc Sao Rơi', slot: 'charm', set: 'hantinh', stats: { power: 6, spd: 4 } },
  nanhma: { name: 'Nanh Huyết Ma', slot: 'weapon', set: 'huyetma', stats: { power: 10, hp: 3 } },
  giapma: { name: 'Giáp Huyết Ma', slot: 'armor', set: 'huyetma', stats: { hp: 11, def: 6 } },
  timma: { name: 'Huyết Ma Thạch', slot: 'charm', set: 'huyetma', stats: { power: 4, hp: 8 } },
};
// Bộ hợp nhất cho từng tướng: đo bằng trận tự động, cả hai bên mặc đồ Thần +10, mỗi bộ 1500 trận
export const BEST_SET = {
  thietson: 'thanhong', langtieu: 'thanhong', thienco: 'hantinh', vanhac: 'hantinh', macanh: 'hantinh', hoalinh: 'hantinh', dongnhan: 'danha', bachhoa: 'danha',
  thanhhuyen: 'dongco', honglien: 'dongco', nguyettam: 'dongco', tinhtam: 'dongco', thienlang: 'dongco',
  tuhu: 'huyetma', kinhngu: 'huyetma', daminh: 'huyetma', xichhuyet: 'huyetma', voanh: 'huyetma', diettuyet: 'huyetma', phanthien: 'huyetma',
};
const COMMON = Object.keys(ITEMS);
export const bestKit = (id) => [...COMMON.filter((k) => ITEMS[k].set === BEST_SET[id]), relicKey(id)]; // ba món của bộ và thần binh
export const relicKey = (id) => `tb-${id}`;
for (const [id, r] of Object.entries(RELICS)) ITEMS[relicKey(id)] = { name: r.name, slot: 'relic', hero: id, stats: r.stats };

export const STAT_NAME = { power: 'Công', hp: 'Máu', def: 'Thủ', mdef: 'Kháng', spd: 'Tốc' };
export const MAX_PLUS = 10, MAX_HERO_LEVEL = 30, BAG_SIZE = 72;
export const RELIC_LEVEL = 15, RELIC_COST = 3000; // cấp tướng và vàng để đúc thần binh

export const itemStats = (it) => Object.fromEntries(Object.entries(ITEMS[it.base].stats).map(([k, v]) => [k, Math.round(v * RARITY[it.rarity].k * (1 + 0.1 * it.plus))]));
export const itemText = (it) => Object.entries(itemStats(it)).map(([k, v]) => `${STAT_NAME[k]} +${v}${k === 'power' || k === 'hp' ? '%' : ''}`).join(', ');
export const itemName = (it) => `${ITEMS[it.base].name}${it.plus ? ` +${it.plus}` : ''}`;
export const itemCost = (it) => (30 + 25 * it.plus) * (it.rarity + 1);
export const itemPrice = (it) => (25 + 12 * it.plus) * (it.rarity + 1);
export const heroCost = (level) => 25 + 20 * level;
export const makeRelic = (id) => ({ base: relicKey(id), rarity: DIVINE, plus: 0, by: null });

// Các bộ mà mấy món này ghép được: [{ key, n }]. 
export function setsOf(items) {
  const count = {};
  for (const it of items) { const { set } = ITEMS[it.base]; if (set) count[set] = (count[set] ?? 0) + 1; }
  return Object.entries(count).map(([key, n]) => ({ key, n })).sort((a, b) => b.n - a.n);
}
export const bonusOf = (items) => setsOf(items).flatMap(({ key, n }) => SETS[key].bonus.slice(0, n - 1));

// Một món bộ ba ngẫu nhiên, độ hiếm cho sẵn (quà sự kiện)
export const rareItem = (rarity, rng = Math.random) => ({ base: COMMON[Math.floor(rng() * COMMON.length)], rarity, plus: 0, by: null });
// Ải càng xa càng dễ ra đồ hiếm. Đồ Thần chỉ có ở ba ải cuối; thần binh từ ải 13, rơi cho tướng chưa có (wanting)
export function rollItem(stage, rng = Math.random, wanting = []) {
  if (stage >= 12 && wanting.length && rng() < 0.15) return makeRelic(wanting[Math.floor(rng() * wanting.length)]);
  const r = rng(), divine = [0.06, 0.1, 0.15][stage - 15] ?? 0, ancient = divine + 0.03 + 0.02 * stage, fine = 0.25 + 0.04 * stage;
  return { base: COMMON[Math.floor(rng() * COMMON.length)], rarity: r < divine ? DIVINE : r < ancient ? 2 : r < ancient + fine ? 1 : 0, plus: 0, by: null };
}
