// Điểm khởi động: tải phông chữ rồi tạo game Phaser.
import Phaser from 'phaser';
import '@fontsource/charm/700.css';
import '@fontsource/alegreya-sans/500.css';
import '@fontsource/alegreya-sans/700.css';
import { SIZE } from './config.js';
import { BootScene } from './scenes/BootScene.js';
import { StartScene } from './scenes/StartScene.js';
import { HomeScene } from './scenes/HomeScene.js';
import { FormationScene } from './scenes/FormationScene.js';
import { TrainScene } from './scenes/TrainScene.js';
import { EvolveScene } from './scenes/EvolveScene.js';
import { GearScene } from './scenes/GearScene.js';
import { CollectionScene } from './scenes/CollectionScene.js';
import { SectScene } from './scenes/SectScene.js';
import { PreviewScene } from './scenes/PreviewScene.js';
import { BattleScene } from './scenes/BattleScene.js';
import { BossScene } from './scenes/BossScene.js';
import { InvadeScene } from './scenes/InvadeScene.js';
import { GachaScene } from './scenes/GachaScene.js';
import { TowerScene } from './scenes/TowerScene.js';
import { ArenaScene } from './scenes/ArenaScene.js';
import { ErrandScene } from './scenes/ErrandScene.js';

// Phaser vẽ chữ lên canvas nên phông phải sẵn sàng trước
const sample = 'Tàn Lửa ẤỘỮỹđ';
await Promise.allSettled([
  // Nạp hết mọi phần của phông (Latin, tiếng Việt...), đừng đợi trình duyệt gặp chữ mới nạp: chữ vẽ trước lúc đó sẽ dùng phông dự phòng
  ...[...document.fonts].filter((f) => /Charm|Alegreya/.test(f.family) && !/0E01/.test(f.unicodeRange)).map((f) => f.load()),
  document.fonts.load('700 40px "Charm"', sample),
  document.fonts.load('500 20px "Alegreya Sans"', sample),
  document.fonts.load('700 20px "Alegreya Sans"', sample),
]);

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: SIZE.w,
  height: SIZE.h,
  backgroundColor: '#0d0708',
  loader: { imageLoadType: 'HTMLImageElement', maxParallelDownloads: 200 }, // hình là data URI, nạp bằng thẻ ảnh để chạy được cả khi mở file trực tiếp
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [BootScene, StartScene, HomeScene, FormationScene, TrainScene, EvolveScene, GearScene, CollectionScene, SectScene, PreviewScene, BattleScene, BossScene, ArenaScene, ErrandScene, InvadeScene, GachaScene, TowerScene],
});
if (import.meta.env.DEV) window.game = game; // tiện kiểm tra khi phát triển
