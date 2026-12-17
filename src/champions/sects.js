// Năm môn phái. Mỗi tướng trong champions.js thuộc một phái (trường sect).
//   trait : đặc trưng của phái, Combat Engine đọc các con số ở đây để xử lý
export const SECTS = {
  thieulam: {
    name: 'Thiếu Lâm', style: 'Phòng thủ, hộ vệ', color: 0xe0a030,
    play: 'Chống chịu, phản đòn, bảo vệ hàng sau.',
    trait: { name: 'Kim Cang Hộ Thể', text: 'Vào trận và sau mỗi 4 hiệp, tạo khiên bằng 10% máu tối đa cho bản thân và đồng đội sau lưng.', shield: 0.1, every: 4 },
  },
  vodang: {
    name: 'Võ Đang', style: 'Kiếm khí, khống chế', color: 0x4a9ad0,
    play: 'Tấn công ổn định, giảm công và phản đòn.',
    trait: { name: 'Thái Cực Kiếm Ý', text: 'Đòn thường làm địch Suy Yếu 1 lượt (giảm 15% sát thương). Bị đánh thì 25% phản kích.', weaken: 1, counter: { chance: 0.25, power: 0.6 } },
  },
  duongmon: {
    name: 'Đường Môn', style: 'Ám khí, sát thương', color: 0x8a5ad0,
    play: 'Sát thương lớn, ám sát và gây độc.',
    trait: { name: 'Bách Bộ Xuyên Tâm', text: 'Đòn thường bắn thẳng vào hàng sau. Đòn chí mạng gây Trúng Độc 2 lượt.', poison: 2 },
  },
  ngami: {
    name: 'Nga Mi', style: 'Hồi phục, hỗ trợ', color: 0xe87aa0,
    play: 'Hồi phục, bảo kê và duy trì đội hình.',
    trait: { name: 'Bạch Liên Tịnh Thế', text: 'Mỗi lần hồi máu cho ai thì giải luôn một hiệu ứng xấu cho người đó.', cleanse: true },
  },
  minhgiao: {
    name: 'Minh Giáo', style: 'Hỏa công, bộc phát', color: 0xe04a2a,
    play: 'Sát thương diện rộng, thiêu đốt và dồn sát thương.',
    trait: { name: 'Liệt Diệm Ma Công', text: 'Mỗi đòn trúng có 25% gây Cháy 2 lượt. Sau mỗi hiệp sát thương tăng 3%, tối đa 24%.', burn: { chance: 0.25, turns: 2 }, ramp: 0.03, rampMax: 0.24 },
  },
};

export const sectOf = (champ) => SECTS[champ.sect];
