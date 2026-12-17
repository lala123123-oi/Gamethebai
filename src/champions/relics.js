// Thần binh: mỗi tướng một món, chỉ người đó dùng được. Combat Engine đọc và tự xử lý như nội tại.
//   on     : lúc phát động: battleStart | turnStart | basicHit (đòn thường trúng) | active | ultimate | skill (chủ động hoặc tuyệt kỹ)
//            | crit (trong lượt có chí mạng) | kill (hạ được địch) | hurt (bị đánh trúng) | death (bất kỳ ai gục)
//   target : như champions.js, thêm hit (những kẻ vừa trúng đòn), crit (những kẻ vừa trúng chí mạng), by (kẻ vừa đánh mình)
//   repeat : số lần, mỗi lần chọn lại mục tiêu; chance: tỷ lệ phát động; perRound: mỗi hiệp một lần
//   stats  : chỉ số của món, cách tính như trang bị thường; gear: chỉ số phụ lúc đánh, xem items.js; passive: thay số liệu nội tại
const hit = (type, power, more) => ({ kind: 'damage', type, power, ...more });
const put = (id, turns, more) => ({ kind: 'status', id, turns, ...more });

export const RELICS = {
  thietson: { name: 'Trấn Nhạc Chung', stats: { power: 8, hp: 10 }, text: 'Bị đánh trúng có 25% rung chuông, làm choáng kẻ vừa đánh 1 lượt.', on: 'hurt', chance: 0.25, target: 'by', effects: [put('stun', 1)] },
  thienco: { name: 'Thiên Cơ Thần Tán', stats: { power: 14 }, text: 'Dùng chiêu xong, ô bắn thêm 3 chùm kim vào địch ngẫu nhiên, mỗi chùm 50% công và Trúng Độc 2 lượt.', on: 'skill', target: 'enemyRandom', repeat: 3, effects: [hit('phys', 0.5), put('poison', 2)] },
  vanhac: { name: 'Bạch Hạc Lưu Vân Kiếm', stats: { power: 14 }, gear: { crit: 0.2 }, text: 'Thêm 20% chí mạng. Chí mạng thì phóng thêm một thanh kiếm vào địch yếu máu nhất, gây 100% công.', on: 'crit', target: 'enemyWeakest', effects: [hit('phys', 1)] },
  thanhhuyen: { name: 'Thái Cực Phất Trần', stats: { power: 12, hp: 4 }, text: 'Dùng chiêu xong thì nhận 12 nộ, mọi địch mất 6 nộ.', on: 'skill', target: 'enemyAll', effects: [{ kind: 'energy', amount: -6 }, { kind: 'energy', amount: 12, target: 'self' }] },
  tuhu: { name: 'Tử Tiêu Kiếm Hạp', stats: { power: 14 }, text: 'Dùng chiêu chủ động xong, hộp kiếm bắn 5 phi kiếm vào địch ngẫu nhiên, mỗi thanh 60% công.', on: 'active', target: 'enemyRandom', repeat: 5, effects: [hit('magic', 0.6)] },
  langtieu: { name: 'Thiên Nguyệt Phi Quang', stats: { power: 13, spd: 2 }, text: 'Hạ được địch thì nhận 50 nộ và đi thêm một lượt ngay, mỗi hiệp một lần.', on: 'kill', perRound: true, target: 'self', effects: [{ kind: 'energy', amount: 50 }, { kind: 'extraTurn' }] },
  macanh: { name: 'Phán Quan Bút', stats: { power: 14 }, text: 'Đầu lượt, bút khắc Dấu Tử lên địch yếu máu nhất 2 lượt: kẻ đó nhận thêm 35% sát thương.', on: 'turnStart', target: 'enemyWeakest', effects: [put('mark', 2)] },
  honglien: { name: 'Huyết Liên Đăng', stats: { power: 9, hp: 8 }, text: 'Đầu lượt, đèn sen tạo khiên cho đồng đội yếu nhất bằng 15% máu tối đa của người đó.', on: 'turnStart', target: 'allyWeakest', effects: [{ kind: 'shield', ratio: 0.15 }] },
  nguyettam: { name: 'Song Nguyệt Hàn Luân', stats: { power: 12, hp: 4 }, text: 'Đòn thường có 50% Đóng Băng mục tiêu 1 lượt.', on: 'basicHit', chance: 0.5, target: 'hit', effects: [put('freeze', 1)] },
  tinhtam: { name: 'Bích Ngọc Tiêu', stats: { power: 9, hp: 8 }, text: 'Dùng chiêu xong, tiếng sáo hồi cả đội 20% công và thêm 6 nộ.', on: 'skill', target: 'allyAll', effects: [{ kind: 'heal', power: 0.2 }, { kind: 'energy', amount: 6 }] },
  thienlang: { name: 'Tham Lang Thần Cung', stats: { power: 12, hp: 4 }, gear: { crit: 0.1 }, text: 'Thêm 10% chí mạng. Dùng chiêu xong, đồng đội mạnh nhất nhận Phá Quân 2 lượt và 20 nộ.', on: 'skill', target: 'allyStrongest', effects: [put('fierce', 2), { kind: 'energy', amount: 20 }] },
  kinhngu: { name: 'Trấn Hải Thần Xoa', stats: { power: 12, hp: 5 }, text: 'Dùng chiêu xong, sóng đánh vào hàng trước địch, gây 80% công và làm chậm 1 lượt.', on: 'skill', target: 'enemyFront', effects: [hit('phys', 0.8), put('slow', 1)] },
  dongnhan: { name: 'Kim Cang Phật Thuẫn', stats: { hp: 14, def: 5, mdef: 5 }, text: 'Đầu lượt, tự tạo khiên bằng 12% máu tối đa.', on: 'turnStart', target: 'self', effects: [{ kind: 'shield', ratio: 0.12 }] },
  bachhoa: { name: 'Thiên Công Thần Chùy', stats: { power: 11, hp: 6 }, text: 'Dùng tuyệt kỹ xong, cả đội nhận 20 nộ.', on: 'ultimate', target: 'allyAll', effects: [{ kind: 'energy', amount: 20 }] },
  daminh: { name: 'Phệ Nhật Ma Đao', stats: { power: 13, hp: 3 }, text: 'Hạ được địch thì lửa lan ra mọi địch còn lại, gây 120% công và Cháy 2 lượt.', on: 'kill', target: 'enemyAll', effects: [hit('phys', 1.2), put('burn', 2)] },
  hoalinh: { name: 'Phượng Linh Thần Phiến', stats: { power: 14 }, text: 'Niết bàn chắc tay hơn: 70% hồi sinh với 45% máu. Dùng chiêu xong thì nhận 15 nộ.', passive: { revive: { chance: 0.7, hp: 0.45 } }, on: 'skill', target: 'self', effects: [{ kind: 'energy', amount: 15 }] },
  xichhuyet: { name: 'Tu La Huyết Đao', stats: { power: 14 }, gear: { lifesteal: 0.2 }, text: 'Hút máu 20% sát thương gây ra. Hạ được địch thì Hăng Máu 2 lượt.', on: 'kill', target: 'self', effects: [put('rally', 2)] },
  voanh: { name: 'Vạn Cổ Độc Đỉnh', stats: { power: 14 }, text: 'Đầu lượt, đỉnh phun khói làm 2 địch yếu máu nhất Trúng Độc 2 lượt.', on: 'turnStart', target: 'enemyWeakest2', effects: [put('poison', 2)] },
  diettuyet: { name: 'Thiên Sương Tuyệt Tình Kiếm', stats: { power: 14 }, text: 'Kẻ trúng chí mạng có 25% Đóng Băng 1 lượt.', on: 'crit', target: 'crit', effects: [put('freeze', 1, { chance: 0.25 })] },
  phanthien: { name: 'Cửu U Ma Trượng', stats: { power: 13, hp: 4 }, text: 'Mỗi khi có người gục trên sân, dù bên nào, hút hồn hồi 10% máu tối đa và thêm 20 nộ.', on: 'death', target: 'self', effects: [{ kind: 'heal', power: 0, ratio: 0.1 }, { kind: 'energy', amount: 20 }] },
};
