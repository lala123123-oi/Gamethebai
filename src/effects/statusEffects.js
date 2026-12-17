// Hiệu ứng trạng thái. Muốn thêm trạng thái mới thì thêm một dòng ở đây.
//   speed / dealt / taken : hệ số nhân lên tốc độ, sát thương gây ra, sát thương nhận vào
//   skip                  : mất lượt
//   dot                   : mất máu đầu lượt, tính theo % công cao nhất của người gây ra
//   pierce                : có thì dot bị thủ cản lại, số này là phần thủ được bỏ qua; không có thì dot trừ thẳng
//   toxic                 : tính là đang trúng độc; fire: tính là đang bị thiêu đốt
//   basicOnly             : chỉ được đánh thường
//   taunt                 : đòn nhắm một mục tiêu phải đánh kẻ khiêu khích
//   immortal              : máu không xuống dưới 1
//   crit / critPower      : cộng thẳng vào tỷ lệ chí mạng và sát thương chí mạng
//   maxStacks             : cộng dồn, hệ số nhân theo số tầng; linear: cộng thẳng (5 tầng 5% là 25%)
export const STATUS = {
  stun: { name: 'Choáng', color: '#f0d9a0', skip: true, bad: true },
  freeze: { name: 'Đóng Băng', color: '#a8ecff', skip: true, bad: true },
  burn: { name: 'Cháy', color: '#ff8a4c', dot: 0.3, fire: true, bad: true },
  hellfire: { name: 'Ma Hỏa', color: '#ff5a8a', dot: 0.6, fire: true, bad: true },
  poison: { name: 'Trúng Độc', color: '#a8e05a', dot: 0.22, toxic: true, bad: true },
  venom: { name: 'Ấn Độc', color: '#b8ff4a', dot: 1, pierce: 0.3, toxic: true, bad: true },
  weaken: { name: 'Suy Yếu', color: '#b0b8e8', dealt: 0.85, bad: true },
  sap: { name: 'Mất Lực', color: '#c8d4e0', dealt: 0.9, bad: true },
  slow: { name: 'Chậm', color: '#9db4d8', speed: 0.75, bad: true },
  guard: { name: 'Thủ Thế', color: '#d9b36a', taken: 0.7 },
  rally: { name: 'Hăng Máu', color: '#ff6a55', dealt: 1.25 },
  demon: { name: 'Ma Huyết', color: '#ff5a3a', dealt: 1.15 },
  swift: { name: 'Khinh Công', color: '#a8dcff', speed: 1.3 },
  root: { name: 'Trói', color: '#a9c46a', basicOnly: true, bad: true },
  taunt: { name: 'Khiêu Khích', color: '#e8a05a', taunt: true, bad: true },
  mark: { name: 'Dấu Tử', color: '#d8c8ff', taken: 1.35, bad: true },
  immortal: { name: 'Bất Tử', color: '#ffe08a', immortal: true },
  sharp: { name: 'Sát Nhãn', color: '#ffd45a', crit: 0.25 },
  fierce: { name: 'Phá Quân', color: '#ff9a3a', critPower: 0.5 },
  heat: { name: 'Thép Nóng', color: '#ff9a4a', dealt: 1.07, maxStacks: 6 },
  swordheart: { name: 'Kiếm Ý', color: '#c8a0ff', dealt: 1.3, maxStacks: 3, linear: true },
  bloodlust: { name: 'Sát Ý', color: '#ff4a4a', dealt: 1.05, maxStacks: 5, linear: true },
  coldheart: { name: 'Tuyệt Tình', color: '#c8f0ff', dealt: 1.15, maxStacks: 4, linear: true },
  embers: { name: 'Ma Diễm', color: '#ff6a9a', dealt: 1.03, maxStacks: 8, linear: true },
};
