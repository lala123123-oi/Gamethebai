// Hợp Kích: mười cặp tướng có duyên. Cả hai cùng ra trận thì từ hiệp 2, ai tới lượt trước mà chưa đủ nộ cho tuyệt kỹ sẽ cùng bạn tung chiêu chung.
//   power: phần góp của mỗi người, Combat Engine tự cộng công của cả hai. Mục tiêu và hiệu ứng ghi như champions.js
//   Cảnh diễn ở animations/duoShow.js, hình khổng lồ cần nạp thêm ở DUO_KEYS trong assets/godArt.js
export const DUO_FROM = 2; // hiệp sớm nhất được hợp kích
export const DUO_ENERGY = 45; // nộ mỗi người nhận sau khi hợp kích, cũng là bước dẫn tới hợp thể (fusions.js)
export const DUO_REST = 3; // mỗi cặp nghỉ bấy nhiêu hiệp rồi mới dùng lại được

const hit = (power, more) => ({ kind: 'damage', power, ...more });
const put = (id, turns, more) => ({ kind: 'status', id, turns, ...more });
export const DUOS = [
  { id: 'songkiem', pair: ['vanhac', 'langtieu'], name: 'Song Kiếm Hợp Bích', text: 'Hai dòng kiếm quấn vào nhau rồi chém chéo, gây 120% công của mỗi người lên mọi địch, bỏ qua 30% thủ và gây Suy Yếu 2 lượt.', target: 'enemyAll', effects: [hit(1.2, { pierce: 0.3 }), put('weaken', 2)] },
  { id: 'chungco', pair: ['thietson', 'dongnhan'], name: 'Chung Cổ Tề Minh', text: 'Chuông lớn úp xuống, hai người thay nhau nện cho tới khi chuông vỡ. Gây 120% công của mỗi người lên mọi địch, 30% làm choáng 1 lượt. Cả đội Thủ Thế 1 lượt.', target: 'enemyAll', effects: [hit(1.2), put('stun', 1, { chance: 0.3 }), put('guard', 1, { target: 'allyAll' })] },
  { id: 'phuongma', pair: ['hoalinh', 'phanthien'], name: 'Phượng Ma Phần Thế', text: 'Phượng hoàng nhập vào Ma Thần, mọc đôi cánh lửa rồi chém xuống. Gây 120% công của mỗi người lên mọi địch và thiêu đốt 2 lượt.', target: 'enemyAll', effects: [hit(1.2), put('burn', 2)] },
  { id: 'vanco', pair: ['thienco', 'voanh'], name: 'Vạn Cơ Đoạt Hồn', text: 'Nghìn mũi kim tẩm độc khép vòng quanh địch rồi cùng đâm vào. Gây 110% công của mỗi người lên mọi địch, bỏ qua 35% thủ và Trúng Độc 3 lượt.', target: 'enemyAll', effects: [hit(1.1, { pierce: 0.35 }), put('poison', 3)] },
  { id: 'langnguyet', pair: ['nguyettam', 'thienlang'], name: 'Lang Nguyệt Đồng Huy', text: 'Bầy sói sao nhảy từ vành trăng xuống, rồi vầng trăng hóa mũi tên. Gây 120% công của mỗi người lên mọi địch. Cả đội nhận Sát Nhãn 2 lượt.', target: 'enemyAll', effects: [hit(1.2), put('sharp', 2, { target: 'allyAll' })] },
  { id: 'banghai', pair: ['kinhngu', 'diettuyet'], name: 'Băng Hải Nộ Triều', text: 'Cá voi kéo sóng dữ ập tới, cả mặt biển đông cứng rồi vỡ tan. Gây 120% công của mỗi người lên mọi địch, 30% Đóng Băng 1 lượt.', target: 'enemyAll', effects: [hit(1.2), put('freeze', 1, { chance: 0.3 })] },
  { id: 'songlien', pair: ['honglien', 'tinhtam'], name: 'Song Liên Phổ Độ', text: 'Sen đỏ và sen ngọc cùng nở. Hồi cho cả đội 60% công của mỗi người, thêm khiên bằng 15% máu và Hăng Máu 2 lượt.', target: 'allyAll', effects: [{ kind: 'heal', power: 0.6 }, { kind: 'shield', ratio: 0.15 }, put('rally', 2)] },
  { id: 'luongnghi', pair: ['tuhu', 'thanhhuyen'], name: 'Lưỡng Nghi Vạn Kiếm', text: 'Kiếm đen kiếm trắng xoay ngược nhau trên Thái Cực đồ rồi trút xuống. Gây 120% công của mỗi người lên mọi địch, mỗi địch mất 20 nộ.', target: 'enemyAll', effects: [hit(1.2), { kind: 'energy', amount: -20 }] },
  { id: 'machoa', pair: ['macanh', 'daminh'], name: 'Mặc Hỏa Song Long', text: 'Rồng mực và rồng lửa quấn lấy địch rồi lao vào nhau. Gây 120% công của mỗi người lên mọi địch, làm chậm và thiêu đốt 2 lượt.', target: 'enemyAll', effects: [hit(1.2), put('slow', 2), put('burn', 2)] },
  { id: 'huyetluyen', pair: ['bachhoa', 'xichhuyet'], name: 'Huyết Luyện Cuồng Đao', text: 'Năm nhát búa rèn ra thanh đao khổng lồ, một nhát quét ngang trời. Gây 140% công của mỗi người lên mọi địch, bỏ qua 20% thủ.', target: 'enemyAll', effects: [hit(1.4, { pierce: 0.2 })] },
];
export const duoOf = (id) => DUOS.find((d) => d.pair.includes(id));
export const mateOf = (id) => duoOf(id)?.pair.find((x) => x !== id);
// Những cặp đủ cả hai người trong danh sách
export const duosIn = (ids) => DUOS.filter((d) => d.pair.every((id) => ids.includes(id)));
