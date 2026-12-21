// Võ Lâm Đại Hội: tháp 30 tầng đổi mỗi tuần. Xem các tầng quanh tầng đang leo, luật lạ, đội địch và quà, rồi khiêu chiến.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD } from '../config.js';
import { backdrop, button, embers, panel } from '../components/ui.js';
import { card } from '../components/Card.js';
import { navBar, playerBar } from '../components/hud.js';
import { music } from '../audio/sound.js';
import { championById } from '../champions/champions.js';
import { SECTS } from '../champions/sects.js';
import { RARITY } from '../progress/items.js';
import { clockText } from '../progress/modes.js';
import { FLOORS, floorOf, floorPrize, towerState } from '../progress/tower.js';
import { teamPower } from '../progress/save.js';

const n = (v) => v.toLocaleString('vi-VN');
const left = (ms) => { const d = Math.floor(ms / 864e5); return `${d ? `${d} ngày ` : ''}${clockText(ms % 864e5)}`; };
const prizeText = (p) => [`${n(p.gold)} vàng`, `${p.jade} Ngọc Linh`, p.souls && `${p.souls} Hồn Tướng`, p.rarity !== null && `đồ ${RARITY[p.rarity].name}`].filter(Boolean).join(', ');

// Biểu tượng tháp ba tầng mái cong, dùng ở đây và ở màn Thành
export function pagoda(scene, x, y, k = 1) {
  const g = scene.add.graphics({ x, y }).setScale(k), P = (pts) => pts.map(([a, b]) => ({ x: a, y: b }));
  [[34, 18], [26, 2], [19, -14]].forEach(([w, top], i) => {
    const h = 16 - i * 2;
    g.fillStyle(0x0d0708).fillRect(-w * 0.62 - 2, top - 2, w * 1.24 + 4, h + 4).fillStyle(0x8a2a20).fillRect(-w * 0.62, top, w * 1.24, h).fillStyle(0xffd27a, 0.8).fillRect(-3, top + 3, 6, h - 5);
    g.fillStyle(0x0d0708).fillPoints(P([[-w - 6, top + 2], [w + 6, top + 2], [w * 0.5, top - 9], [-w * 0.5, top - 9]]), true);
    g.fillStyle(0xd0a45a).fillPoints(P([[-w - 2, top], [w + 2, top], [w * 0.48, top - 7], [-w * 0.48, top - 7]]), true);
  });
  g.fillStyle(0x0d0708).fillTriangle(-7, -26, 7, -26, 0, -44).fillStyle(0xffd27a).fillTriangle(-4, -27, 4, -27, 0, -40);
  return g;
}

export class TowerScene extends Phaser.Scene {
  constructor() { super(frame('Tower')); }

  create() {
    music('home');
    backdrop(this, 'bg-home').setTint(0x9a8a70);
    embers(this, { x: 0, y: 760, w: 720 }, 140);
    const st = towerState(), now = Math.min(FLOORS, st.floor + 1), done = st.floor >= FLOORS, fl = floorOf(now, st), y = HEAD;
    playerBar(this).setDepth(900);
    this.add.text(360, 134 + y, 'Võ Lâm Đại Hội', FONT.title(54, '#ffe08a')).setOrigin(0.5);
    this.clock = this.add.text(360, 180 + y, '', FONT.text(21, '#d8c4a0', true)).setOrigin(0.5).setStroke('#0d0708', 6);
    const tick = () => this.clock.setText(`Tháp đổi đề sau ${left(st.end - Date.now())}   ·   Kỷ lục tuần: tầng ${st.floor}`);
    tick(); this.time.addEvent({ delay: 1000, loop: true, callback: tick });

    // Thang tầng: tầng đang leo ở giữa, trên là tầng cao hơn
    const mid = 456 + y + (FOOT - HEAD) * 0.15, g = this.add.graphics();
    for (let d = 3; d >= -2; d--) {
      const f = now + d;
      if (f < 1 || f > FLOORS) continue;
      const at = mid - d * 66, cur = d === 0 && !done, past = f <= st.floor, chief = f % 10 === 0, w = cur ? 640 : 560, x = 360 - w / 2, h = cur ? 60 : 50, info = floorOf(f, st), p = floorPrize(f);
      const fill = past ? 0x2a1c16 : cur ? 0x6a2418 : chief ? 0x4a3414 : 0x35201a, edge = cur ? 0xffd27a : chief ? 0xd0a45a : 0x5e4320;
      g.fillStyle(0x0d0708, 0.9).fillPoints([{ x: x - 4, y: at - h / 2 - 4 }, { x: x + w + 4, y: at - h / 2 - 4 }, { x: x + w + 18, y: at }, { x: x + w + 4, y: at + h / 2 + 4 }, { x: x - 4, y: at + h / 2 + 4 }, { x: x - 18, y: at }], true);
      g.fillStyle(edge).fillPoints([{ x, y: at - h / 2 }, { x: x + w, y: at - h / 2 }, { x: x + w + 13, y: at }, { x: x + w, y: at + h / 2 }, { x, y: at + h / 2 }, { x: x - 13, y: at }], true);
      g.fillStyle(fill).fillRect(x + 3, at - h / 2 + 3, w - 6, h - 6);
      const dim = past ? '#8a7a68' : '#f6e0b0';
      this.add.text(x + 16, at, `Tầng ${f}${chief ? ' · Chưởng Môn' : ''}`, FONT.title(cur ? 28 : 23, past ? '#8a7a68' : chief ? '#ffd27a' : '#f0d49a')).setOrigin(0, 0.5);
      this.add.text(x + w - 14, at - (cur ? 0 : 0), past ? 'Đã qua' : `${info.name}${p.rarity !== null ? `  ·  đồ ${RARITY[p.rarity].name}` : p.souls ? '  ·  Hồn Tướng' : ''}`, FONT.text(cur ? 21 : 18, past ? '#8a7a68' : p.rarity !== null ? RARITY[p.rarity].css : dim, true)).setOrigin(1, 0.5);
    }
    // Đội địch tầng đang leo
    const foeY = mid + 262 + (FOOT - HEAD) * 0.3;
    this.add.text(360, foeY - 84, done ? 'Đã đăng đỉnh! Đánh lại tầng 30 để luyện tay' : `Đối thủ tầng ${now}${fl.evo ? `, đã tiến hóa bậc ${fl.evo}` : ''}`, FONT.text(21, done ? '#b8e07a' : '#d8c4a0', true)).setOrigin(0.5).setStroke('#0d0708', 6);
    fl.foes.forEach((s, i) => card(this, 360 + (i - (fl.foes.length - 1) / 2) * 112, foeY, championById(s.id), 100, { evo: s.evo, sub: s.row === 'front' ? 'Trước' : 'Sau' }));

    const p = 862 + FOOT, prize = floorPrize(now);
    panel(this, 16, p, 688, 318, { alpha: 0.94 });
    const law = this.add.text(40, p + 18, `Luật: ${fl.name}`, FONT.title(32, fl.law === 'sect' ? `#${SECTS[fl.sect].color.toString(16).padStart(6, '0')}` : '#ff9a6a'));
    this.add.text(40, p + 66, fl.text, { ...FONT.text(22, '#f6e0b0', true), wordWrap: { width: 640 } });
    this.add.text(40, p + 108, done ? 'Tuần này đã nhận hết quà tháp.' : `Quà tầng ${now}: ${prizeText(prize)}`, { ...FONT.text(20, '#ffd98a', true), wordWrap: { width: 640 } });
    this.add.text(40, p + 162, `Đội bạn ${n(teamPower())}. Thua không mất gì, đánh lại bao nhiêu lần cũng được.`, FONT.text(18, '#b89c78'));
    law.setScale(Math.min(1, 640 / law.width));
    button(this, 150, p + 256, 'Xếp Đội', () => this.scene.start('Formation', { back: 'Tower' }), { w: 230, h: 72, size: 30 });
    button(this, 480, p + 256, done ? 'Luyện Tầng 30' : `Khiêu Chiến Tầng ${now}`, () => this.scene.start('Battle', { mode: 'tower' }), { w: 400, h: 72, size: 32, primary: true });
    navBar(this);
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }
}
