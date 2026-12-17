// Tiến Hóa: đạt mốc cấp cường hóa thì lên một bậc. Muốn đổi mốc, giá hay sức mạnh thì sửa ở đây.
//   level: cấp tướng cần có; cost: vàng; stats: nhân máu, công, phép; skill: nhân sức chiêu chủ động và tuyệt kỹ
//   energy: nộ có thêm lúc vào trận. Từ bậc 1 mỗi bậc là một tuyệt kỹ khác, xem awakened.js
export const EVOLUTION = [
  { name: 'Phàm Thân', level: 1, cost: 0, stats: 1, skill: 1, energy: 0, color: 0xb98a3c, css: '#d8b478' },
  { name: 'Thức Tỉnh', level: 10, cost: 400, stats: 1.25, skill: 1.15, energy: 0, color: 0x4ad0c0, css: '#8af0e0', perk: 'Tuyệt kỹ đổi hẳn thành chiêu mới' },
  { name: 'Nhập Thần', level: 20, cost: 1500, stats: 1.6, skill: 1.3, energy: 25, color: 0xb06aff, css: '#d8b0ff', perk: 'Vào trận có thêm 25 nộ. Tuyệt kỹ đổi hẳn lần nữa' },
  { name: 'Phong Thánh', level: 30, cost: 4000, stats: 2.1, skill: 1.5, energy: 25, color: 0xffc83a, css: '#ffe08a', perk: 'Sức mạnh gấp đôi lúc đầu. Tuyệt kỹ cuối cùng' },
];
export const MAX_EVO = EVOLUTION.length - 1;
