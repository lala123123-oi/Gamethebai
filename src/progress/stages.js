// Các ải. Kẻ địch là bóng tro: bản sao cháy đen của những người giữ lửa.
// enemies: [id, hàng, làn, bậc tiến hóa riêng nếu khác cả ải]; scale: hệ số sức mạnh, chưa tính bậc; recruits: các tướng gia nhập khi qua ải lần đầu.
// evo: bậc tiến hóa của địch; bonus: nhân vàng và kinh nghiệm; tint: màu phủ lên sân; end: câu hiện khi thắng (chỉ ải kết một chương)
const f = 'front', b = 'back';
export const STAGES = [
  { name: 'Cổng Tro', enemies: [['vanhac', f, 1], ['macanh', b, 1]], scale: 0.7, recruits: ['vanhac'] },
  { name: 'Giếng Khô', enemies: [['thietson', f, 1], ['hoalinh', b, 0], ['macanh', b, 2]], scale: 0.9, recruits: ['macanh'] },
  { name: 'Chợ Không Người', enemies: [['vanhac', f, 0], ['thietson', f, 2], ['tinhtam', b, 1]], scale: 1.1, recruits: ['honglien', 'tinhtam'] },
  { name: 'Cầu Gãy', enemies: [['kinhngu', f, 0], ['hoalinh', b, 2], ['thanhhuyen', b, 1]], scale: 1.4, recruits: ['thanhhuyen'] },
  { name: 'Biển Cạn', enemies: [['kinhngu', f, 1], ['nguyettam', f, 0], ['macanh', b, 0], ['thienco', b, 2]], scale: 1.65, recruits: ['nguyettam'] },
  { name: 'Tháp Chuông Câm', enemies: [['thietson', f, 1], ['daminh', f, 0], ['langtieu', b, 0], ['thienco', b, 2], ['honglien', b, 1]], scale: 1.45, recruits: ['langtieu'] },
  { name: 'Đầm Than', enemies: [['xichhuyet', f, 0], ['kinhngu', f, 2], ['hoalinh', b, 0], ['thanhhuyen', b, 2], ['honglien', b, 1]], scale: 1.5, recruits: ['kinhngu', 'thienlang'] },
  { name: 'Mộ Trống', enemies: [['dongnhan', f, 1], ['daminh', f, 2], ['macanh', b, 0], ['hoalinh', b, 1], ['thienco', b, 2]], scale: 1.9, recruits: ['dongnhan'] },
  { name: 'Trăm Lò Nguội', enemies: [['bachhoa', f, 0], ['thietson', f, 1], ['xichhuyet', f, 2], ['hoalinh', b, 0], ['tinhtam', b, 2]], scale: 2.1, recruits: ['bachhoa'] },
  { name: 'Đồng Hồ Vỡ', enemies: [['dongnhan', f, 0], ['kinhngu', f, 2], ['tuhu', b, 1], ['macanh', b, 0], ['thanhhuyen', b, 2]], scale: 2.32, recruits: ['tuhu'] },
  { name: 'Bậc Thang Ngai', enemies: [['thietson', f, 0], ['daminh', f, 1], ['nguyettam', f, 2], ['macanh', b, 0], ['hoalinh', b, 1], ['langtieu', b, 2]], scale: 2.4, recruits: ['xichhuyet', 'voanh', 'diettuyet'] },
  { name: 'Dưới Mặt Trời Tắt', enemies: [['kinhngu', f, 0], ['dongnhan', f, 1], ['bachhoa', f, 2], ['voanh', b, 0], ['tuhu', b, 1], ['hoalinh', b, 2]], scale: 2.6, recruits: ['daminh', 'phanthien'], end: 'Mặt trời nứt ra một lối vào. Bên trong vẫn còn lửa.' },
  // Chương hai, bên trong mặt trời: bóng tro cũng tiến hóa
  { name: 'Khe Nứt Đầu Tiên', enemies: [['vanhac', f, 0], ['thietson', f, 1], ['daminh', f, 2], ['langtieu', b, 0], ['honglien', b, 1], ['thienco', b, 2]], scale: 2.8, evo: 1, bonus: 2.5, tint: 0xffc890, recruits: [] },
  { name: 'Hành Lang Lửa Trắng', enemies: [['bachhoa', f, 0], ['phanthien', f, 1], ['xichhuyet', f, 2], ['hoalinh', b, 0], ['tinhtam', b, 1], ['macanh', b, 2]], scale: 4.4, evo: 1, bonus: 3, tint: 0xffb0a0, recruits: [] },
  { name: 'Mộ Kiếm Treo Ngược', enemies: [['vanhac', f, 0], ['kinhngu', f, 1], ['nguyettam', f, 2], ['langtieu', b, 0], ['tuhu', b, 1], ['diettuyet', b, 2]], scale: 5.7, evo: 2, bonus: 4, tint: 0xb0b8ff, recruits: [] },
  { name: 'Đầm Độc Không Đáy', enemies: [['dongnhan', f, 0], ['thietson', f, 1], ['xichhuyet', f, 2], ['thienco', b, 0], ['voanh', b, 1], ['macanh', b, 2]], scale: 7.4, evo: 2, bonus: 5, tint: 0xb0e890, recruits: [] },
  { name: 'Điện Chín Vị Vua', enemies: [['daminh', f, 0], ['dongnhan', f, 1, 3], ['bachhoa', f, 2], ['hoalinh', b, 0], ['thanhhuyen', b, 1, 3], ['honglien', b, 2]], scale: 10, evo: 2, bonus: 6, tint: 0xd8a0ff, recruits: [] },
  { name: 'Tâm Mặt Trời', enemies: [['phanthien', f, 1], ['thietson', f, 0], ['dongnhan', f, 2], ['diettuyet', b, 0], ['tuhu', b, 1], ['voanh', b, 2]], scale: 12.2, evo: 3, bonus: 8, tint: 0xffe080, recruits: [], end: 'Tro rơi hết. Mặt trời thức dậy, và lửa về với mọi nhà.' },
];
export const rewardOf = (index, win) => {
  const k = win ? 1 : 0.35;
  return { gold: Math.round((80 + index * 35) * k * (STAGES[index].bonus ?? 1)), xp: Math.round((90 + index * 30) * k * (STAGES[index].bonus ?? 1)) };
};
export const xpNeeded = (level) => 80 + level * 45;
export const levelScale = (level) => 1 + 0.06 * (level - 1);
export const CAPTAIN_BONUS = 1.15;
