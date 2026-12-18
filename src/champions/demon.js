// Boss sự kiện Ma Giáo Xâm Lấn: Huyết Ma Giáo Chủ. Cùng cấu trúc với Boss rồng (champions/boss.js) nên Combat Engine đọc được.
// Máu và sức mạnh không cố định: progress/modes.js đặt theo tầng ma công còn lại và theo sức người chơi lúc mở đợt.
export const DEMON = {
  id: 'huyetma', name: 'Huyết Ma Giáo Chủ', short: 'Huyết Ma', title: 'Kẻ dẫn Ma Giáo tràn xuống Trung Nguyên', role: 'mage', sect: null, row: 'front',
  boss: { heads: 1, turns: 2, drain: 0 }, gain: 0.8, trait: { ramp: 0.06, rampMax: 1.5 },
  stats: { hp: 10000, atk: 170, mag: 190, def: 42, mdef: 52, spd: 90 },
  passive: { name: 'Thập Trọng Ma Công', text: 'Miễn nhiễm choáng, đóng băng và trói. Thân hộ mười tầng ma công, cả giang hồ cùng đánh mới phá hết.', effects: [] },
  basic: { name: 'Huyết Thủ Ấn', target: 'enemyRandom', repeat: 3, effects: [{ kind: 'damage', type: 'magic', power: 0.55 }] },
  active: { name: 'Vạn Ma Triều Bái', target: 'enemyRow', cooldown: 2, effects: [{ kind: 'damage', type: 'phys', power: 0.8 }, { kind: 'status', id: 'hellfire', turns: 2, chance: 0.5 }] },
  ultimate: { name: 'Huyết Hải Phệ Thiên', target: 'enemyAll', effects: [{ kind: 'damage', type: 'magic', power: 1.35 }, { kind: 'status', id: 'weaken', turns: 1 }] },
};
