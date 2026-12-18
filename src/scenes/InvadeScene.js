// Ma Giáo Xâm Lấn: sự kiện cuối tuần. Xem Giáo Chủ, mười tầng ma công và quà từng tầng, rồi vào trận.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SLACK } from '../config.js';
import { backdrop, button, embers, panel } from '../components/ui.js';
import { lobbyImage } from '../components/skin.js';
import { queueDemon } from '../components/DemonView.js';
import { navBar, playerBar } from '../components/hud.js';
import { music } from '../audio/sound.js';
import { RARITY } from '../progress/items.js';
import { INVADE_ROUNDS, INVADE_TRIES, LAYERS, clockText, invadeState, layerMark, layerPrize, layersBroken } from '../progress/modes.js';
import { teamPower } from '../progress/save.js';

const n = (v) => v.toLocaleString('vi-VN');
// Thời gian còn lại: "1 ngày 03:12:44" hoặc "03:12:44"
const left = (ms) => { const d = Math.floor(ms / 864e5); return `${d ? `${d} ngày ` : ''}${clockText(ms % 864e5)}`; };

export class InvadeScene extends Phaser.Scene {
  constructor() { super(frame('Invade')); }
  preload() { queueDemon(this); }

  create() {
    music('home');
    backdrop(this, 'bg-battle').setTint(0x8a3440);
    embers(this, { x: 0, y: 760, w: 720 }, 90);
    const y = 690 + HEAD * 0.3 + SLACK * 0.25;
    this.add.image(360, y - 300, 'glow').setTint(0xc8102a).setBlendMode('ADD').setDisplaySize(720, 720).setAlpha(0.5);
    const man = lobbyImage(this, 360, y, 430, 'huyetma');
    this.tweens.add({ targets: man, scaleY: man.scaleY * 1.012, duration: 1800, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.add.particles(360, y - 20, 'spark', { x: { min: -240, max: 240 }, speedY: { min: -150, max: -50 }, lifespan: 1700, frequency: 80, scale: { start: 1, end: 0 }, tint: [0xff1a3a, 0xff7a8a], blendMode: 'ADD' });
    playerBar(this).setDepth(900);
    this.add.text(360, 132 + HEAD, 'Ma Giáo Xâm Lấn', FONT.title(54, '#ffb0b8')).setOrigin(0.5).setStroke('#14090c', 10).setDepth(900);
    this.clock = this.add.text(360, 182 + HEAD, '', FONT.text(22, '#ffd98a', true)).setOrigin(0.5).setStroke('#14090c', 6).setDepth(900);
    panel(this, 16, 700 + FOOT, 688, 484, { alpha: 0.93 }).setDepth(900);
    this.box = this.add.container().setDepth(901);
    navBar(this);
    this.draw();
    this.time.addEvent({ delay: 1000, loop: true, callback: () => this.tick() });
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  tick() {
    const st = invadeState();
    if (st.open !== this.open) return this.draw(); // vừa mở hay vừa đóng đợt
    this.clock.setText(st.open ? `Đang diễn ra, còn ${left(st.end - Date.now())}` : `Mở vào Thứ Bảy và Chủ Nhật, còn ${left(st.start - Date.now())}`);
  }

  draw() {
    const b = this.box, st = invadeState(), y = FOOT, mine = st.open, dealt = mine ? st.dealt : 0, done = layersBroken(st.force, dealt), over = done >= LAYERS;
    this.open = st.open; this.tick();
    b.removeAll(true);
    const text = (x, at, value, style, ox = 0) => { const t = this.add.text(x, at, value, style).setOrigin(ox, 0); b.add(t); return t; };
    text(360, 712 + y, mine ? `Đã gây ${n(dealt)} sát thương, phá ${done}/${LAYERS} tầng` : 'Đợt mới chưa mở', FONT.title(32, '#ffd98a'), 0.5);
    text(360, 754 + y, `Mỗi trận ${INVADE_ROUNDS} hiệp. Sát thương cộng dồn cả đợt, phá tầng nào nhận quà tầng đó. Đội bạn ${n(teamPower())}`, { ...FONT.text(19, '#d8b8a0'), align: 'center', wordWrap: { width: 650 } }, 0.5);

    // Mười tầng: hai hàng năm ô, ô đã phá tối lại, ô đang đánh có vạch tiến độ
    const g = this.add.graphics(); b.add(g);
    for (let i = 0; i < LAYERS; i++) {
      const x = 32 + (i % 5) * 132, top = 812 + y + Math.floor(i / 5) * 112, w = 124, h = 102, p = layerPrize(st.force, i), broke = i < done, now = i === done && mine;
      const into = now ? (dealt - layerMark(st.force, i)) / (layerMark(st.force, i + 1) - layerMark(st.force, i)) : 0;
      g.fillStyle(0x0d0708).fillRect(x - 3, top - 3, w + 6, h + 6).fillStyle(broke ? 0x2a1418 : now ? 0x5a1420 : 0x3a1a1e).fillRect(x, top, w, h);
      if (now) g.fillStyle(0xc8102a, 0.6).fillRect(x, top + h - 8, w * into, 8);
      if (now) g.lineStyle(3, 0xff5a6a).strokeRect(x, top, w, h);
      text(x + w / 2, top + 6, `Tầng ${i + 1}`, FONT.text(20, broke ? '#8a7a70' : '#ffd0c0', true), 0.5);
      text(x + w / 2, top + 34, `${n(p.gold)} vàng`, FONT.text(17, broke ? '#7a6a60' : '#ffd98a', true), 0.5);
      if (p.rarity !== null) text(x + w / 2, top + 60, `+ đồ ${RARITY[p.rarity].name}`, FONT.text(17, broke ? '#7a6a60' : RARITY[p.rarity].css, true), 0.5);
      if (broke) text(x + w / 2, top + 50, 'Đã phá', FONT.title(30, '#ff8a8a'), 0.5).setAngle(-12).setAlpha(0.85);
    }
    const tries = st.left, can = mine && !over && tries > 0;
    text(360, 1044 + y, !mine ? 'Ngoài đợt chỉ đánh thử, không tính sát thương' : over ? 'Giáo Chủ đã bại. Chờ đợt sau nhé!' : tries ? `Hôm nay còn ${tries}/${INVADE_TRIES} lượt tính sát thương` : 'Hết lượt hôm nay, mai quay lại. Vẫn đánh thử được', FONT.text(20, can ? '#b8e07a' : '#b89c78', true), 0.5);
    b.add(button(this, 150, 1132 + y, 'Xếp Đội', () => this.scene.start('Formation', { back: 'Invade' }), { w: 230, h: 72, size: 30 }));
    b.add(button(this, 480, 1132 + y, can ? 'Xuất Chiến' : 'Đánh Thử', () => this.scene.start('Battle', { mode: 'invade' }), { w: 400, h: 72, size: 38, primary: true }));
  }
}
