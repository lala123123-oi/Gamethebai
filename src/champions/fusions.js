// Hợp Thể: cặp hợp kích nhập làm một chiến thần cho tới hết trận. Điều kiện khắt khe, xem CombatEngine.fusion():
//   cả hai ở bậc cuối, cùng đeo thần binh, đã hợp kích trong trận, người tới lượt đủ 100 nộ và không ai bị khống chế; mỗi cặp một lần mỗi trận, một đội sáu người có thể có ba cặp.
// Công là tổng của hai người nên con số % dưới đây nhỏ mà đòn rất nặng. Cảnh diễn ở animations/fusionScenes.js, hình vẽ ở assets/fusionArt.js
import { championById } from './champions.js';
import { DUOS, duosIn } from './duos.js';
import { MAX_EVO } from './evolution.js';

// Cặp đã đủ bậc và thần binh thì hợp kích được từ hiệp 1, mỗi người nhận energy nộ, để kịp nhập thể. from: hiệp sớm nhất được nhập thể
export const FUSE = { from: 2, energy: 75, hp: 1.5, guard: 1.25, taken: 0.8 };
const hit = (power, more) => ({ kind: 'damage', power, ...more }), put = (id, turns, more) => ({ kind: 'status', id, turns, ...more });
const strike = (name, text, more = []) => ({ name, text: `Gây 400% công lên mọi địch, bỏ qua 50% thủ. ${text}`, target: 'enemyAll', effects: [hit(4, { pierce: 0.5 }), ...more] });

// front: hiện thân phía trước, người kia thành pháp tướng sau lưng
const LIST = {
  songkiem: { name: 'Vô Cực Kiếm Thần', title: 'Một kiếm mở trời', front: 'vanhac', active: 'Kiếm Khai Nhật Nguyệt', ultimate: strike('Nhất Kiếm Khai Thiên', 'Địch bị Suy Yếu 3 lượt.', [put('weaken', 3)]) },
  chungco: { name: 'Bất Động Minh Vương', title: 'Nghìn chuông trấn thế', front: 'thietson', active: 'Minh Vương Chấn Địa', ultimate: strike('Vạn Chung Trấn Thế', '50% làm choáng 1 lượt, cả đội Thủ Thế 2 lượt.', [put('stun', 1, { chance: 0.5 }), put('guard', 2, { target: 'allyAll' })]) },
  phuongma: { name: 'Niết Bàn Ma Đế', title: 'Chín mặt trời dưới một cánh', front: 'phanthien', active: 'Ma Phượng Liệt Dực', ultimate: strike('Cửu Nhật Phần Thiên', 'Địch dính Ma Hỏa 3 lượt.', [put('hellfire', 3)]) },
  vanco: { name: 'Thiên Thủ Độc Tôn', title: 'Lưới giăng không lối thoát', front: 'voanh', active: 'Thiên Thủ Phi Châm', ultimate: strike('Thiên La Địa Võng', 'Địch dính Ấn Độc 3 lượt.', [put('venom', 3)]) },
  langnguyet: { name: 'Nguyệt Lang Thần Cơ', title: 'Kẻ nuốt trăng', front: 'nguyettam', active: 'Lang Nguyệt Trảm', ultimate: strike('Thiên Cẩu Thực Nguyệt', 'Cả đội nhận Sát Nhãn và Phá Quân 2 lượt.', [put('sharp', 2, { target: 'allyAll' }), put('fierce', 2, { target: 'allyAll' })]) },
  banghai: { name: 'Huyền Băng Hải Đế', title: 'Biển đứng yên khi người thở', front: 'kinhngu', active: 'Băng Triều Phá Trận', ultimate: strike('Tuyệt Đối Linh Độ', '50% Đóng Băng 1 lượt.', [put('freeze', 1, { chance: 0.5 })]) },
  songlien: { name: 'Vạn Liên Thánh Mẫu', title: 'Vạn đóa sen trong một người', front: 'honglien', active: 'Thánh Liên Hồi Sinh', heal: true, ultimate: strike('Liên Hoa Tịnh Thế', 'Cả đội hồi 60% máu tối đa và Hăng Máu 2 lượt.', [{ kind: 'heal', power: 0, ratio: 0.4, target: 'allyAll' }, put('rally', 2, { target: 'allyAll' })]) },
  luongnghi: { name: 'Hỗn Nguyên Kiếm Tiên', title: 'Vạn kiếm về một', front: 'tuhu', active: 'Âm Dương Kiếm Luân', ultimate: strike('Quy Nguyên Nhất Kiếm', 'Mỗi địch mất 50 nộ.', [{ kind: 'energy', amount: -50 }]) },
  machoa: { name: 'Viêm Mặc Ma Quân', title: 'Nét bút gạch tên thiên hạ', front: 'daminh', active: 'Mặc Viêm Liệt Trảm', ultimate: strike('Nhất Bút Xóa Sổ', 'Địch bị Chậm và Cháy 3 lượt.', [put('slow', 3), put('burn', 3)]) },
  huyetluyen: { name: 'Huyết Luyện Đao Hoàng', title: 'Rừng đao giữa biển máu', front: 'xichhuyet', active: 'Huyết Đao Liên Trảm', ultimate: strike('Vạn Đao Huyết Hải', 'Bản thân hồi 30% máu tối đa.', [{ kind: 'heal', power: 0, ratio: 0.2, target: 'self' }]) },
};

export const FUSIONS = Object.fromEntries(DUOS.map(({ id, pair }) => {
  const f = LIST[id], front = championById(f.front);
  return [id, { id, pair, fused: true, steady: true, name: f.name, title: f.title, front: f.front, sect: front.sect, role: front.role, row: front.row,
    passive: { name: 'Nhất Thể', text: 'Miễn khống chế, chịu ít đi 20% sát thương. Đầu mỗi lượt hồi 6% máu và thêm 15 nộ.', on: 'turnStart', target: 'self', effects: [{ kind: 'heal', power: 0, ratio: 0.06 }, { kind: 'energy', amount: 15 }] },
    basic: { name: 'Song Thân Kích', text: 'Hai thân cùng đánh, gây 120% công lên hàng đông địch nhất.', target: 'enemyRow', effects: [hit(1.2)] },
    active: f.heal ? { name: f.active, text: 'Cả đội hồi 120% công và có khiên bằng 25% máu.', cooldown: 2, target: 'allyAll', effects: [{ kind: 'heal', power: 0.8 }, { kind: 'shield', ratio: 0.25 }] }
      : { name: f.active, text: 'Gây 270% công lên mọi địch, bỏ qua 25% thủ.', cooldown: 2, target: 'enemyAll', effects: [hit(1.8, { pierce: 0.25 })] },
    ultimate: { ...f.ultimate, text: f.ultimate.text.replace('400%', '600%') } }]; // đã tính uy lực bậc cuối (nhân 1,5)
}));
// Những cặp trong đội đã đủ điều kiện cố định: cả hai ở bậc cuối và đeo thần binh. slots: như đưa vào CombatEngine
export const fusionsIn = (slots) => { const fit = slots.filter((s) => s?.evo === MAX_EVO && s.gear?.relic).map((s) => s.id); return duosIn(fit).map((d) => FUSIONS[d.id]); };
