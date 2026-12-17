// Dữ liệu tướng. Chỉ có số liệu và mô tả, không có code xử lý trận đấu.
// sect: môn phái, xem sects.js.
//
// Mỗi kỹ năng gồm: target (nhắm ai) và effects (làm gì). Combat Engine đọc và tự xử lý.
//   target : enemy | enemyFront | enemyBack | enemyRow | enemyColumn | enemyAll | enemyWeakest | enemyWeakest2 (hai địch yếu máu nhất) | enemyStrongest
//            enemyBackOne | enemyBackNear (hàng sau, gần làn nhất) | enemyRandom | self | allyWeakest | allyWeakest3 (ba người yếu máu nhất) | allyStrongest | allyFront | allyAll
//   repeat : đánh mấy nhát, mỗi nhát chọn lại mục tiêu
//   effects: { kind: 'damage', type: 'phys' | 'magic', power, pierce, crit }   crit: chắc chắn chí mạng; final: { ... } thay số liệu ở nhát cuối;
//                    execute: { below, power } mục tiêu dưới mức máu đó thì nhân sát thương; burnt: nhân sát thương lên kẻ đang bị thiêu đốt
//            { kind: 'heal', power, ratio }     hồi theo công phép, cộng thêm ratio x máu tối đa của người được hồi
//            { kind: 'status', id, turns, chance }   id nằm trong effects/statusEffects.js
//            { kind: 'energy', amount }  (số âm là rút bớt) | 'ready' (hồi chiêu ngay) | 'extraTurn' (đi ngay) | 'pull' (lôi lên hàng trước)
//            thêm target vào một hiệu ứng để nó nhắm chỗ khác với cả chiêu; thêm last: true thì chỉ nhát cuối mới có
// short: tên gọn in trên thẻ, không ghi thì dùng name.
// crit: tỷ lệ chí mạng riêng của tướng, không ghi thì dùng mức chung.
// passive.on: battleStart | turnStart | basicHit | kill (each: true thì tính từng mạng) | death (bất kỳ ai trên sân gục). Nội tại luôn bật thì dùng resist, reflect, execute,
//             prey (đánh kẻ đang trúng độc thì nhân sát thương), dodge (né đòn thường), riposte (né được thì phản công), healBoost (hồi máu mạnh hơn), revive (hồi sinh khi gục lần đầu),
//             onCrit / onHit (mỗi lần chí mạng / gây sát thương thì cộng một tầng trạng thái) và unleash (đủ tầng onCrit thì đòn kế xuyên bấy nhiêu thủ rồi mất hết tầng),
//             aura: { crit, critPower } (còn đứng trên sân thì cả đội được cộng bấy nhiêu chí mạng và sát thương chí mạng).

export const ROLES = {
  guard: { name: 'Hộ Vệ', color: 0xb08d57 },
  warrior: { name: 'Chiến Binh', color: 0xb5432e },
  assassin: { name: 'Thích Khách', color: 0x7d7a86 },
  mage: { name: 'Thuật Sĩ', color: 0x5f78b8 },
  ranger: { name: 'Xạ Thủ', color: 0x5d8a6a },
  support: { name: 'Tế Sư', color: 0xc06a7c },
};

const stats = (hp, atk, mag, def, mdef, spd) => ({ hp, atk, mag, def, mdef, spd });
const basic = (name, type = 'phys', text = 'Đánh một kẻ địch, ưu tiên hàng trước.', target = 'enemy') => ({
  name, text, target, effects: [{ kind: 'damage', type, power: 1 }],
});
const snipe = (name) => basic(name, 'phys', 'Đánh một kẻ địch, ưu tiên hàng sau.', 'enemyBackNear'); // kiểu Đường Môn

export const CHAMPIONS = [
  {
    id: 'thietson', sect: 'thieulam', name: 'Thiết Sơn', title: 'Người Gác Núi Lửa', role: 'guard', row: 'front',
    lore: 'Ngọn núi ông canh giữ đã nguội. Ông mang phần dung nham cuối cùng trong ngực mình.',
    stats: stats(1620, 100, 40, 72, 52, 74),
    passive: { name: 'Lõi Dung Nham', text: 'Vào trận với Thủ Thế trong 2 lượt.', on: 'battleStart', target: 'self', effects: [{ kind: 'status', id: 'guard', turns: 2 }] },
    basic: basic('Giáng Chuông'),
    active: { name: 'Hồi Chuông Đá', text: 'Gây 130% công lên hàng trước địch, 35% làm choáng 1 lượt.', cooldown: 3, target: 'enemyFront', effects: [{ kind: 'damage', type: 'phys', power: 1.3 }, { kind: 'status', id: 'stun', turns: 1, chance: 0.35 }] },
    ultimate: { name: 'Chuông Vỡ Núi', text: 'Nện mọi địch, gây 210% công và làm chậm 2 lượt.', target: 'enemyAll', effects: [{ kind: 'damage', type: 'phys', power: 2.1 }, { kind: 'status', id: 'slow', turns: 2 }] },
  },
  {
    id: 'thienco', sect: 'duongmon', name: 'Thiên Cơ', title: 'Chiếc Ô Nghìn Cơ Quan', role: 'ranger', row: 'back',
    lore: 'Chiếc ô của nàng có một nghìn cơ quan. Nàng chỉ nhớ cách mở chín trăm chín mươi chín cái.',
    stats: stats(950, 148, 40, 34, 34, 106),
    passive: { name: 'Kim Tẩm Độc', text: 'Đòn đánh thường có 40% gây Trúng Độc 2 lượt.', on: 'basicHit', target: 'hit', effects: [{ kind: 'status', id: 'poison', turns: 2, chance: 0.4 }] },
    basic: snipe('Kim Trong Ô'),
    active: { name: 'Ô Sắt Hồi Toàn', text: 'Ném ô xoay xuyên một cột địch rồi bay về, cắt mỗi địch hai lần, mỗi lần 110% công.', cooldown: 3, target: 'enemyColumn', repeat: 2, effects: [{ kind: 'damage', type: 'phys', power: 1.1 }] },
    ultimate: { name: 'Mưa Kim Hoa Lê', text: 'Chiếc ô bung nghìn mũi kim vào mọi địch, gây 180% công, bỏ qua 30% thủ, 50% Trúng Độc 2 lượt.', target: 'enemyAll', effects: [{ kind: 'damage', type: 'phys', power: 1.8, pierce: 0.3 }, { kind: 'status', id: 'poison', turns: 2, chance: 0.5 }] },
  },
  {
    id: 'vanhac', sect: 'vodang', name: 'Vân Hạc', title: 'Kiếm Khách Đợi Bình Minh', role: 'warrior', row: 'front',
    lore: 'Mỗi sáng anh múa một bài kiếm đón mặt trời. Mặt trời đã tắt, anh vẫn múa.',
    stats: stats(1300, 130, 40, 48, 44, 98),
    passive: { name: 'Kiếm Tâm', text: 'Đòn đánh thường trúng đích thì tích thêm 10 năng lượng.', on: 'basicHit', target: 'self', effects: [{ kind: 'energy', amount: 10 }] },
    basic: basic('Lưu Vân Kiếm'),
    active: { name: 'Viên Chuyển Như Ý', text: 'Quét hàng trước địch, gây 140% công và Suy Yếu 2 lượt. Bản thân Thủ Thế 1 lượt.', cooldown: 3, target: 'enemyFront', effects: [{ kind: 'damage', type: 'phys', power: 1.4 }, { kind: 'status', id: 'weaken', turns: 2 }, { kind: 'status', id: 'guard', turns: 1, target: 'self' }] },
    ultimate: { name: 'Vạn Kiếm Vây Trời', text: 'Mưa kiếm gây 190% công lên mọi địch, bỏ qua 25% thủ và gây Suy Yếu 1 lượt.', target: 'enemyAll', effects: [{ kind: 'damage', type: 'phys', power: 1.9, pierce: 0.25 }, { kind: 'status', id: 'weaken', turns: 1 }] },
  },
  {
    id: 'thanhhuyen', sect: 'vodang', name: 'Thanh Huyền', title: 'Thái Cực Chân Nhân', role: 'mage', row: 'back',
    lore: 'Ông ngồi thiền giữa ngày và đêm. Khi mặt trời tắt, chỉ mình ông nhận ra đêm cũng đang lệch.',
    stats: stats(1000, 50, 118, 38, 48, 86),
    passive: { name: 'Tá Lực', text: 'Có 20% tỷ lệ né tránh đòn đánh thường.', dodge: 0.2 },
    basic: { name: 'Tứ Lưỡng Bạt Thiên Cân', text: 'Gây 100% công và làm mục tiêu Mất Lực 2 lượt (giảm 10% công).', target: 'enemy', effects: [{ kind: 'damage', type: 'magic', power: 1 }, { kind: 'status', id: 'sap', turns: 2 }] },
    active: { name: 'Phất Vân Đoạt Khí', text: 'Quét hàng địch đông nhất, gây 110% công và rút 20 năng lượng của mỗi địch.', cooldown: 3, target: 'enemyRow', effects: [{ kind: 'damage', type: 'magic', power: 1.1 }, { kind: 'energy', amount: -20 }] },
    ultimate: { name: 'Âm Dương Nghịch Chuyển', text: 'Vòng Thái Cực quay ngược, gây 180% công lên mọi địch, mỗi địch 35% mất lượt tiếp theo.', target: 'enemyAll', effects: [{ kind: 'damage', type: 'magic', power: 1.8 }, { kind: 'status', id: 'stun', turns: 1, chance: 0.35 }] },
  },
  {
    id: 'tuhu', sect: 'vodang', name: 'Tử Hư', title: 'Vạn Kiếm Kiếm Tôn', role: 'mage', row: 'back', crit: 0.4,
    lore: 'Ông quên tên mọi người, nhưng nhớ tên từng thanh kiếm. Khi ông gọi, không thanh nào vắng mặt.',
    stats: stats(920, 40, 67, 32, 42, 108), // công thấp vì phần trăm của chiêu rất cao
    passive: { name: 'Kiếm Tâm Thông Minh', text: 'Chí mạng 40%. Mỗi lần hạ gục địch tăng 30% công, cộng dồn tối đa 3 lần.', on: 'kill', each: true, target: 'self', effects: [{ kind: 'status', id: 'swordheart', turns: 99 }] },
    basic: { name: 'Nhất Kiếm Hóa Ảnh', text: 'Gây 120% công lên một kẻ địch, ưu tiên hàng trước.', target: 'enemy', effects: [{ kind: 'damage', type: 'magic', power: 1.2 }] },
    active: { name: 'Kiếm Khí Vô Hình', text: 'Kiếm khí không ai nhìn thấy, gây 200% công lên hai địch yếu máu nhất.', cooldown: 3, target: 'enemyWeakest2', effects: [{ kind: 'damage', type: 'magic', power: 2 }] },
    ultimate: { name: 'Vạn Kiếm Quy Tông', text: 'Hàng nghìn kiếm ảnh đánh bốn đợt lên mọi địch, mỗi đợt 180% công. Đợt cuối bỏ qua 30% thủ.', target: 'enemyAll', repeat: 4, effects: [{ kind: 'damage', type: 'magic', power: 1.8, final: { pierce: 0.3 } }] },
  },
  {
    id: 'langtieu', sect: 'vodang', name: 'Lăng Tiêu', title: 'Phi Kiếm Khách', role: 'assassin', row: 'back',
    lore: 'Người ta chỉ thấy thanh kiếm bạc của anh hai lần: lúc tuốt ra, và lúc nó đã về vỏ.',
    stats: stats(1040, 170, 40, 36, 38, 116),
    passive: { name: 'Vô Ảnh', text: 'Hạ được địch thì tăng 30% tốc độ trong 1 lượt.', on: 'kill', target: 'self', effects: [{ kind: 'status', id: 'swift', turns: 1 }] },
    basic: { name: 'Lưu Quang Nhất Kiếm', text: 'Gây 130% công lên một kẻ địch, ưu tiên hàng trước.', target: 'enemy', effects: [{ kind: 'damage', type: 'phys', power: 1.3 }] },
    active: { name: 'Ảnh Nguyệt Tam Trảm', text: 'Ba bóng kiếm lần lượt chém địch yếu máu nhất, mỗi nhát 90% công.', cooldown: 3, target: 'enemyWeakest', repeat: 3, effects: [{ kind: 'damage', type: 'phys', power: 0.9 }] },
    ultimate: { name: 'Thiên Ngoại Phi Tiên', text: 'Biến mất rồi hiện ra sau lưng địch yếu máu nhất, tung một kiếm gây 390% công.', target: 'enemyWeakest', effects: [{ kind: 'damage', type: 'phys', power: 3.9 }] },
  },
  {
    id: 'macanh', sect: 'duongmon', name: 'Mặc Ảnh', title: 'Vệt Mực Không Tên', role: 'assassin', row: 'back',
    lore: 'Hắn viết tên nạn nhân trước khi gặp họ. Trang cuối trong sổ vẫn để trống.',
    stats: stats(930, 152, 40, 31, 32, 116),
    passive: { name: 'Gạch Tên', text: 'Hạ được địch thì Hăng Máu trong 2 lượt.', on: 'kill', target: 'self', effects: [{ kind: 'status', id: 'rally', turns: 2 }] },
    basic: snipe('Nét Phẩy'),
    active: { name: 'Vẩy Mực', text: 'Gây 140% công lên hàng sau địch, 30% làm chậm 2 lượt.', cooldown: 3, target: 'enemyBack', effects: [{ kind: 'damage', type: 'phys', power: 1.4 }, { kind: 'status', id: 'slow', turns: 2, chance: 0.3 }] },
    ultimate: { name: 'Nét Cuối', text: 'Kết liễu địch yếu máu nhất, gây 410% công, bỏ qua 35% thủ.', target: 'enemyWeakest', effects: [{ kind: 'damage', type: 'phys', power: 4.1, pierce: 0.35 }] },
  },
  {
    id: 'honglien', sect: 'ngami', name: 'Hồng Liên', title: 'Tế Sư Đầm Đỏ', role: 'support', row: 'back',
    lore: 'Hoa sen của bà chỉ nở trên đất từng đổ máu. Đầm nước quê bà đỏ rực quanh năm.',
    stats: stats(960, 40, 116, 34, 50, 84),
    passive: { name: 'Hương Sen', text: 'Đầu mỗi lượt, hồi máu cho đồng đội yếu nhất.', on: 'turnStart', target: 'allyWeakest', effects: [{ kind: 'heal', power: 0.15 }] },
    basic: basic('Cánh Sen Cắt', 'magic'),
    active: { name: 'Lá Chắn Sen', text: 'Đồng đội yếu nhất được hồi 95% công và Thủ Thế 2 lượt.', cooldown: 3, target: 'allyWeakest', effects: [{ kind: 'heal', power: 0.95 }, { kind: 'status', id: 'guard', turns: 2 }] },
    ultimate: { name: 'Đầm Đỏ Nở Hoa', text: 'Hồi cả đội 95% công và cho Hăng Máu 2 lượt.', target: 'allyAll', effects: [{ kind: 'heal', power: 0.95 }, { kind: 'status', id: 'rally', turns: 2 }] },
  },
  {
    id: 'nguyettam', sect: 'ngami', name: 'Nguyệt Tâm', title: 'Hàn Nguyệt Kiếm Cơ', role: 'warrior', row: 'front',
    lore: 'Nàng giữ lại trong đôi kiếm chút trăng cuối cùng. Vì thế chúng không bao giờ ấm lên.',
    stats: stats(1540, 172, 40, 54, 54, 106),
    passive: { name: 'Nguyệt Hoa', text: 'Có 20% né đòn đánh thường. Né được thì phản công ngay, gây 80% công.', dodge: 0.2, riposte: 0.8 },
    basic: { name: 'Nguyệt Ảnh Trảm', text: 'Gây 120% công lên một kẻ địch, ưu tiên hàng trước.', target: 'enemy', effects: [{ kind: 'damage', type: 'phys', power: 1.2 }] },
    active: { name: 'Song Nguyệt Hồi Phong', text: 'Đôi kiếm bay vòng, cắt hàng trước địch hai lần, mỗi lần 75% công. Bản thân Khinh Công 1 lượt.', cooldown: 3, target: 'enemyFront', repeat: 2, effects: [{ kind: 'damage', type: 'phys', power: 0.75 }, { kind: 'status', id: 'swift', turns: 1, target: 'self' }] },
    ultimate: { name: 'Thiên Nguyệt Vô Song', text: 'Bốn nhát kiếm liên tiếp, mỗi nhát 95% công. Nhát cuối có 30% Đóng Băng 1 lượt.', target: 'enemy', repeat: 4, effects: [{ kind: 'damage', type: 'phys', power: 0.95 }, { kind: 'status', id: 'freeze', turns: 1, chance: 0.3, last: true }] },
  },
  {
    id: 'tinhtam', sect: 'ngami', name: 'Tịnh Tâm', title: 'Dược Sư Tiên Tử', role: 'support', row: 'back',
    lore: 'Cô thổi sáo cho cây thuốc nghe. Cây nào chịu nở hoa thì cây đó mới được vào túi.',
    stats: stats(980, 40, 112, 34, 50, 88),
    passive: { name: 'Linh Dược', text: 'Mọi chiêu hồi máu của bản thân mạnh thêm 20%.', healBoost: 1.2 },
    basic: { name: 'Thanh Tâm Chú', text: 'Gây 90% công lên một kẻ địch, ưu tiên hàng trước.', target: 'enemy', effects: [{ kind: 'damage', type: 'magic', power: 0.9 }] },
    active: { name: 'Linh Điệp Dẫn Dược', text: 'Bướm ngọc mang thuốc tới đồng đội yếu nhất: hồi 110% công và thêm 15 năng lượng.', cooldown: 3, target: 'allyWeakest', effects: [{ kind: 'heal', power: 1.1 }, { kind: 'energy', amount: 15 }] },
    ultimate: { name: 'Vạn Mộc Hồi Xuân', text: 'Ba đồng đội yếu máu nhất được hồi 55% công cộng 20% máu tối đa của họ.', target: 'allyWeakest3', effects: [{ kind: 'heal', power: 0.55, ratio: 0.2 }] },
  },
  {
    id: 'thienlang', sect: 'duongmon', name: 'Thiên Lang', title: 'Thợ Săn Bầy Sao', role: 'support', row: 'back', crit: 0.3,
    lore: 'Mặt trời tắt, cô săn theo sao. Con sói già nhất bầy đã hóa thành chòm sao chỉ đường cho mũi tên của cô.',
    stats: stats(900, 98, 40, 30, 32, 102),
    passive: { name: 'Lang Tinh Chiếu Mệnh', text: 'Còn đứng trên sân thì cả đội thêm 15% chí mạng và 25% sát thương chí mạng. Vào trận, cả đội nhận Sát Nhãn 1 lượt.', aura: { crit: 0.15, critPower: 0.25 }, on: 'battleStart', target: 'allyAll', effects: [{ kind: 'status', id: 'sharp', turns: 1 }] },
    basic: snipe('Tinh Tiễn'),
    active: { name: 'Lang Nhãn Khai Phong', text: 'Cả đội nhận Sát Nhãn 2 lượt (thêm 25% chí mạng). Đồng đội mạnh nhất nhận 20 năng lượng.', cooldown: 3, target: 'allyAll', effects: [{ kind: 'status', id: 'sharp', turns: 2 }, { kind: 'energy', amount: 20, target: 'allyStrongest' }] },
    ultimate: { name: 'Thiên Lang Khiếu Nguyệt', text: 'Mưa tên sao gây 130% công lên mọi địch. Cả đội nhận Sát Nhãn và Phá Quân 2 lượt (thêm 25% chí mạng, 50% sát thương chí mạng).', target: 'enemyAll', effects: [{ kind: 'damage', type: 'phys', power: 1.3 }, { kind: 'status', id: 'sharp', turns: 2, target: 'allyAll' }, { kind: 'status', id: 'fierce', turns: 2, target: 'allyAll' }] },
  },
  {
    id: 'kinhngu', sect: 'vodang', name: 'Kình Ngư', title: 'Tay Lao Biển Cạn', role: 'warrior', row: 'front',
    lore: 'Biển rút đi sau khi mặt trời tắt. Ông vẫn vác lao đi tìm con cá cuối cùng.',
    stats: stats(1380, 120, 30, 50, 36, 80),
    passive: { name: 'Da Muối', text: 'Còn dưới nửa máu thì giảm 35% sát thương vật lý.', resist: { type: 'phys', below: 0.5, taken: 0.65 } },
    basic: basic('Phóng Lao'),
    active: { name: 'Kéo Dây', text: 'Đâm địch hàng sau yếu nhất, gây 210% công rồi lôi nó lên hàng trước.', cooldown: 3, target: 'enemyBackOne', effects: [{ kind: 'damage', type: 'phys', power: 2.1 }, { kind: 'pull' }] },
    ultimate: { name: 'Xương Cá Voi', text: 'Đâm xuyên một cột địch, cả trước lẫn sau, gây 320% công, bỏ qua 30% thủ.', target: 'enemyColumn', effects: [{ kind: 'damage', type: 'phys', power: 3.2, pierce: 0.3 }] },
  },
  {
    id: 'dongnhan', sect: 'thieulam', name: 'Đồng Nhân', title: 'Lính Trống Cổ Mộ', role: 'guard', row: 'front',
    lore: 'Được đúc để canh một ngôi mộ. Ngôi mộ trống từ đầu, nhưng không ai nói cho nó biết.',
    stats: stats(1480, 84, 50, 78, 54, 60),
    passive: { name: 'Vỏ Đồng', text: 'Phản lại 20% sát thương nhận vào.', reflect: 0.2 },
    basic: basic('Dộng Khiên'),
    active: { name: 'Hiệu Trống', text: 'Khiêu Khích mọi địch 1 lượt, bản thân Thủ Thế 2 lượt.', cooldown: 3, target: 'enemyAll', effects: [{ kind: 'status', id: 'taunt', turns: 1 }, { kind: 'status', id: 'guard', turns: 2, target: 'self' }] },
    ultimate: { name: 'Ngàn Năm Không Ngủ', text: 'Gây 230% công lên hàng trước, Khiêu Khích mọi địch và Bất Tử 1 lượt.', target: 'enemyFront', effects: [{ kind: 'damage', type: 'phys', power: 2.3 }, { kind: 'status', id: 'taunt', turns: 1, target: 'enemyAll' }, { kind: 'status', id: 'immortal', turns: 1, target: 'self' }] },
  },
  {
    id: 'bachhoa', sect: 'minhgiao', name: 'Bách Hỏa', title: 'Thợ Rèn Trăm Lò', role: 'warrior', row: 'front',
    lore: 'Chị rèn một trăm thanh kiếm để thắp lại mặt trời. Thanh nào cũng gãy, trừ cặp búa.',
    stats: stats(1360, 143, 40, 52, 42, 86),
    passive: { name: 'Thép Nóng', text: 'Mỗi lượt đánh mạnh thêm 7%, cộng dồn tối đa 6 lần.', on: 'turnStart', target: 'self', effects: [{ kind: 'status', id: 'heat', turns: 99 }] },
    basic: basic('Song Búa'),
    active: { name: 'Tôi Thép', text: 'Hàng trước đội mình Thủ Thế 2 lượt và thêm 15 năng lượng.', cooldown: 4, target: 'allyFront', effects: [{ kind: 'status', id: 'guard', turns: 2 }, { kind: 'energy', amount: 15 }] },
    ultimate: { name: 'Lò Thứ Một Trăm Lẻ Một', text: 'Nện liên tiếp năm nhát búa, mỗi nhát 95% công, địch gục thì nện kẻ kế bên.', target: 'enemy', repeat: 5, effects: [{ kind: 'damage', type: 'phys', power: 0.95 }] },
  },
  {
    id: 'daminh', sect: 'minhgiao', name: 'Dạ Minh', title: 'Minh Giáo Giáo Chủ', role: 'warrior', row: 'front',
    lore: 'Khi mặt trời tắt, cả giáo quỳ xuống khóc. Chỉ mình hắn đứng lên và nói: để ta thay nó.',
    stats: stats(1260, 112, 40, 46, 40, 84),
    passive: { name: 'Ma Tôn Chi Huyết', text: 'Hạ được địch thì hồi 15% máu tối đa và tăng 15% công trong 2 lượt.', on: 'kill', target: 'self', effects: [{ kind: 'heal', power: 0, ratio: 0.15 }, { kind: 'status', id: 'demon', turns: 2 }] },
    basic: { name: 'Ma Diệm Trảm', text: 'Gây 120% công và thiêu đốt 1 lượt.', target: 'enemy', effects: [{ kind: 'damage', type: 'phys', power: 1.2 }, { kind: 'status', id: 'burn', turns: 1 }] },
    active: { name: 'Hỏa Luân Trấn Ngục', text: 'Hỏa luân lăn qua một cột địch, gây 170% công, 50% gây Cháy 2 lượt.', cooldown: 3, target: 'enemyColumn', effects: [{ kind: 'damage', type: 'phys', power: 1.7 }, { kind: 'status', id: 'burn', turns: 2, chance: 0.5 }] },
    ultimate: { name: 'Phần Thiên Diệt Địa', text: 'Gọi biển lửa nuốt cả chiến trường, gây 250% công lên mọi địch và thiêu đốt 2 lượt.', target: 'enemyAll', effects: [{ kind: 'damage', type: 'phys', power: 2.5 }, { kind: 'status', id: 'burn', turns: 2 }] },
  },
  {
    id: 'hoalinh', sect: 'minhgiao', name: 'Hỏa Linh', title: 'Xích Diệm Yêu Cơ', role: 'mage', row: 'back',
    lore: 'Nàng đã chết một lần trong lửa. Lửa tiếc, nên trả nàng về.',
    stats: stats(900, 40, 126, 30, 42, 92),
    passive: { name: 'Niết Bàn Hỏa Thể', text: 'Lần đầu bị hạ gục, có 25% hồi sinh với 20% máu.', revive: { chance: 0.25, hp: 0.2 } },
    basic: { name: 'Hỏa Vũ', text: 'Gây 100% công lên một kẻ địch, ưu tiên hàng trước.', target: 'enemy', effects: [{ kind: 'damage', type: 'magic', power: 1 }] },
    active: { name: 'Phượng Phiến Liệt Phong', text: 'Một quạt lửa quét hàng sau địch, gây 120% công, 40% gây Cháy 2 lượt.', cooldown: 3, target: 'enemyBack', effects: [{ kind: 'damage', type: 'magic', power: 1.2 }, { kind: 'status', id: 'burn', turns: 2, chance: 0.4 }] },
    ultimate: { name: 'Phượng Vũ Cửu Thiên', text: 'Phượng hoàng lửa lao xuống mọi địch, gây 220% công và thiêu đốt 2 lượt.', target: 'enemyAll', effects: [{ kind: 'damage', type: 'magic', power: 2.2 }, { kind: 'status', id: 'burn', turns: 2 }] },
  },
  {
    id: 'xichhuyet', sect: 'minhgiao', name: 'Xích Huyết', title: 'Cuồng Đao Ma Quân', role: 'assassin', row: 'front',
    lore: 'Mỗi vết sẹo là một trận hắn đáng lẽ phải chết. Hắn đếm tới một trăm rồi thôi.',
    stats: stats(1380, 166, 40, 48, 42, 102),
    passive: { name: 'Sát Ý', text: 'Mỗi khi có người gục trên sân, dù bên nào, tăng 5% công, tối đa 5 lần.', on: 'death', target: 'self', effects: [{ kind: 'status', id: 'bloodlust', turns: 99 }] },
    basic: { name: 'Huyết Trảm', text: 'Gây 130% công lên một kẻ địch, ưu tiên hàng trước.', target: 'enemy', effects: [{ kind: 'damage', type: 'phys', power: 1.3 }] },
    active: { name: 'Phá Trận Đao', text: 'Nhảy bổ vào địch mạnh nhất, gây 220% công, bỏ qua 25% thủ.', cooldown: 3, target: 'enemyStrongest', effects: [{ kind: 'damage', type: 'phys', power: 2.2, pierce: 0.25 }] },
    ultimate: { name: 'Cuồng Ma Loạn Vũ', text: 'Chém 5 nhát vào địch yếu máu nhất, mỗi nhát 90% công. Địch gục thì chém sang kẻ khác.', target: 'enemyWeakest', repeat: 5, effects: [{ kind: 'damage', type: 'phys', power: 0.9 }] },
  },
  {
    id: 'voanh', sect: 'duongmon', name: 'Đường Vô Ảnh', title: 'Vạn Độc Quỷ Đế', role: 'assassin', row: 'back', crit: 0.5,
    lore: 'Hắn nuôi vạn loài độc trong một chiếc đỉnh. Con cuối cùng còn sống là chính hắn.',
    stats: stats(950, 86, 40, 32, 34, 120), // công thấp vì phần trăm của chiêu rất cao
    passive: { name: 'Quỷ Ảnh', text: 'Chí mạng 50%. Đánh kẻ đang trúng độc thì sát thương tăng 50%.', prey: 1.5 },
    basic: snipe('Vô Ảnh Châm'),
    active: { name: 'Đoạt Hồn Châm', text: 'Phóng 5 độc châm vào địch yếu máu nhất, mỗi châm 100% công. Địch gục thì châm bay sang kẻ khác.', cooldown: 3, target: 'enemyWeakest', repeat: 5, effects: [{ kind: 'damage', type: 'phys', power: 1 }] },
    ultimate: { name: 'Vạn Độc Quy Tông', text: 'Gây 250% công lên mọi địch và đóng Ấn Độc 3 lượt: mỗi lượt mất máu bằng 100% công, bỏ qua 30% thủ.', target: 'enemyAll', effects: [{ kind: 'damage', type: 'phys', power: 2.5 }, { kind: 'status', id: 'venom', turns: 3 }] },
  },
  {
    id: 'diettuyet', sect: 'ngami', name: 'Diệt Tuyết Sư Thái', short: 'Diệt Tuyết', title: 'Nhất Niệm Diệt Thiên', role: 'assassin', row: 'back', crit: 0.45,
    lore: 'Bà chôn cả sư môn dưới một trận tuyết. Từ đó, nơi bà đứng tuyết không tan nữa.',
    stats: stats(980, 82, 40, 36, 44, 114), // công thấp vì phần trăm của chiêu rất cao
    passive: { name: 'Tuyệt Tình Kiếm Tâm', text: 'Mỗi lần chí mạng tăng 15% công, tối đa 4 tầng. Đủ tầng thì đòn kế tiếp bỏ qua 50% thủ rồi mất hết tầng.', onCrit: 'coldheart', unleash: 0.5 },
    basic: { name: 'Đoạn Trần Kiếm', text: 'Gây 120% công lên một kẻ địch, ưu tiên hàng trước.', target: 'enemy', effects: [{ kind: 'damage', type: 'phys', power: 1.2 }] },
    active: { name: 'Hàn Nguyệt Trảm', text: 'Kiếm khí trăng khuyết gây 300% công lên địch yếu máu nhất. Địch dưới 50% máu thì sát thương tăng 100%.', cooldown: 3, target: 'enemyWeakest', effects: [{ kind: 'damage', type: 'phys', power: 3, execute: { below: 0.5, power: 2 } }] },
    ultimate: { name: 'Tuyết Tẫn Cửu Thiên', text: 'Chín đóa băng liên rơi vào địch ngẫu nhiên, mỗi đóa 180% công. Đóa cuối 400% công, chắc chắn chí mạng.', target: 'enemyRandom', repeat: 9, effects: [{ kind: 'damage', type: 'phys', power: 1.8, final: { power: 4, crit: true } }] },
  },
  {
    id: 'phanthien', sect: 'minhgiao', name: 'Phần Thiên Ma Tôn', short: 'Phần Thiên', title: 'Chúa Tể Cửu U', role: 'mage', row: 'front', crit: 0.4,
    lore: 'Chín tầng địa ngục từng có chín vị vua. Giờ chỉ còn một, và chín ngọn lửa trên vương miện của hắn.',
    stats: stats(1180, 30, 45, 44, 44, 88), // công thấp vì phần trăm của chiêu rất cao
    passive: { name: 'Bất Diệt Ma Hỏa', text: 'Mỗi lần gây sát thương tăng 3% công, tối đa 8 tầng. Đánh kẻ dưới 30% máu thì sát thương tăng 40%.', onHit: 'embers', execute: { below: 0.3, power: 1.4 } },
    basic: { name: 'U Minh Trảo', text: 'Gây 110% công lên một kẻ địch, ưu tiên hàng trước.', target: 'enemy', effects: [{ kind: 'damage', type: 'magic', power: 1.1 }] },
    active: { name: 'Ma Diễm Phệ Hồn', text: 'Chém một đường hỏa diễm, gây 280% công lên mọi địch và Ma Hỏa 2 lượt, mỗi lượt đốt 60% công.', cooldown: 3, target: 'enemyAll', effects: [{ kind: 'damage', type: 'magic', power: 2.8 }, { kind: 'status', id: 'hellfire', turns: 2 }] },
    ultimate: { name: 'Phần Thiên Diệt Thế', text: 'Hóa Ma Thần, biển lửa gây 650% công lên mọi địch, bỏ qua 35% thủ. Kẻ đang bị thiêu đốt nhận thêm 50% sát thương.', target: 'enemyAll', effects: [{ kind: 'damage', type: 'magic', power: 6.5, pierce: 0.35, burnt: 1.5 }] },
  },
];

export const championById = (id) => CHAMPIONS.find((c) => c.id === id);

// Hai đội thử nghiệm của giai đoạn 1. lane: 0 trái, 1 giữa, 2 phải.
export const TEST_TEAMS = {
  ally: [{ id: 'thietson', row: 'front', lane: 1 }, { id: 'thienco', row: 'back', lane: 0 }, { id: 'tinhtam', row: 'back', lane: 2 }],
  enemy: [{ id: 'bachhoa', row: 'front', lane: 1 }, { id: 'macanh', row: 'back', lane: 0 }, { id: 'honglien', row: 'back', lane: 2 }],
};
