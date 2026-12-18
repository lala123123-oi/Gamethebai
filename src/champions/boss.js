// Boss của màn Săn Boss: rồng tro chín đầu. Cùng cấu trúc với một tướng trong champions.js nên Combat Engine đọc được, thêm:
//   boss: { heads: số đầu (máu chia đều), turns: số lượt mỗi hiệp, drain: nộ mất khi bị chém một đầu }; gain: hệ số nạp nộ; trait: như đặc trưng môn phái
import { championById } from './champions.js';
import { DEMON } from './demon.js';

export const BOSS = {
  id: 'cuuthu', name: 'Cửu Thủ Tro Long', short: 'Cửu Thủ Tro Long', title: 'Rồng chín đầu ngủ dưới mặt trời tắt', role: 'warrior', sect: null, row: 'front',
  boss: { heads: 9, turns: 2, drain: 20 }, gain: 0.75, trait: { ramp: 0.07, rampMax: 1.4 },
  stats: { hp: 11000, atk: 120, mag: 120, def: 45, mdef: 45, spd: 88 },
  passive: { name: 'Cửu Mệnh', text: 'Miễn nhiễm choáng, đóng băng và trói. Chém được một đầu thì rồng mất 20 nộ. Càng đánh lâu rồng càng hung.', effects: [] },
  basic: { name: 'Loạn Thủ Phệ', target: 'enemyRandom', repeat: 3, effects: [{ kind: 'damage', type: 'phys', power: 0.6 }] },
  active: { name: 'Tro Tức Phần Thành', target: 'enemyRow', cooldown: 2, effects: [{ kind: 'damage', type: 'magic', power: 0.85 }, { kind: 'status', id: 'burn', turns: 2, chance: 0.5 }] },
  ultimate: { name: 'Cửu Long Diệt Nhật', target: 'enemyAll', effects: [{ kind: 'damage', type: 'magic', power: 1.5 }, { kind: 'status', id: 'weaken', turns: 1 }] },
};
// Tìm cả tướng lẫn Boss
export const fighterById = (id) => (id === BOSS.id ? BOSS : id === DEMON.id ? DEMON : championById(id));
