// Tranh tuyệt kỹ an toàn: tranh thật chưa có (máy yếu nạp hỏng, nạp chậm) thì ghép tạm một bức 960x540 từ hình người của tướng,
// mặt đặt ở 36% ngang như tranh thật, đồng thời nạp lại tranh thật cho lần sau. Không bao giờ để Phaser vẽ ô đen vạch xanh.
import { artUrl } from '../assets/artFiles.js';

const retried = new Set(); // đang nạp lại, đừng gọi chồng

export function ultKey(scene, id, evo = 0) {
  const key = `ult-${id}`;
  if (scene.textures.exists(key)) return key;
  const url = artUrl(id, 'ultimate_art');
  if (url && !retried.has(key) && !scene.load.isLoading()) { retried.add(key); scene.load.image(key, url); scene.load.once('complete', () => retried.delete(key)); scene.load.start(); }
  const temp = `ult-temp-${id}`;
  if (scene.textures.exists(temp)) return temp;
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = 960; c.height = 540;
  const sky = x.createRadialGradient(346, 230, 20, 346, 260, 620);
  sky.addColorStop(0, '#5a3a24'); sky.addColorStop(0.45, '#22140f'); sky.addColorStop(1, '#07040a');
  x.fillStyle = sky; x.fillRect(0, 0, 960, 540);
  const body = [`sprite-${id}+${evo}`, `sprite-${id}`, `portrait-${id}+${evo}`, `portrait-${id}`].find((k) => scene.textures.exists(k));
  if (body) {
    const im = scene.textures.get(body).getSourceImage(), tall = /^sprite/.test(body), h = tall ? 1300 : 600, w = (h * im.width) / im.height;
    x.drawImage(im, 346 - w / 2, tall ? 238 - h * 0.2 : -30, w, h); // sprite: mặt ở khoảng 20% chiều cao
  }
  const fade = x.createLinearGradient(0, 0, 960, 0);
  fade.addColorStop(0.55, 'rgba(7,4,10,0)'); fade.addColorStop(1, 'rgba(7,4,10,0.9)');
  x.fillStyle = fade; x.fillRect(0, 0, 960, 540);
  scene.textures.addCanvas(temp, c);
  return temp;
}
