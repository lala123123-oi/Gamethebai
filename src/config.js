// Kích thước, màu và kiểu chữ dùng chung.
// Mọi màn dựng trên khung 720 x 1280. Điện thoại dài hơn thì khung cao thêm, chia đều: PAD ở trên, PAD ở dưới.
// Mép trên cùng là y = TOP, mép dưới cùng là y = END. HEAD, FOOT: dời thanh trên, thanh dưới đi bao nhiêu để sát mép
// (chừa lỗ camera, app Android báo qua #top=). SLACK: phần trống có thêm ở giữa.
const page = globalThis.window, wide = page?.innerWidth || 720;
const tall = Math.round(Math.max(1280, Math.min(1720, (720 * (page?.innerHeight || 1280)) / wide)) / 2) * 2;
const notch = (Number(page?.location?.hash.match(/top=([\d.]+)/)?.[1] ?? 0) * 720) / wide;
export const SIZE = { w: 720, h: tall };
export const PAD = (tall - 1280) / 2, TOP = -PAD, END = 1280 + PAD, HEAD = Math.min(0, notch - PAD), FOOT = PAD, SLACK = FOOT - HEAD;
// Cấu hình của một màn: máy quay nhìn từ mép trên
export const frame = (key) => ({ key, cameras: [{ scrollY: TOP }] });
export const COLOR = { bronze: 0xb98a3c, bronzeDark: 0x5e4320, panel: 0x1c1010, panelLight: 0x35201a, red: 0x8a2a20, redLight: 0xb23c2a, hp: 0x9c2f24, hpAlly: 0x6f8f3c, energy: 0xd99a3a, ink: 0x0d0708 };
// Phông dự phòng phải có đủ chữ tiếng Việt dựng sẵn (ấ, ầ, ố...), không thì dấu bị tách rời khỏi chữ
const body = '"Alegreya Sans", "Segoe UI", Arial, sans-serif';
export const FONT = {
  title: (size, color = '#f0d49a') => ({ fontFamily: 'Charm, "Alegreya Sans", "Times New Roman", serif', fontStyle: '700', fontSize: `${size}px`, color, stroke: '#0d0708', strokeThickness: Math.max(3, size / 12), padding: { top: 8, bottom: 4 } }),
  text: (size = 20, color = '#e6d6bc', bold = false) => ({ fontFamily: body, fontStyle: bold ? '700' : '500', fontSize: `${size}px`, color, padding: { top: 3 } }),
};
