// Võ Lâm Đại Hội: tháp 30 tầng đổi mỗi tuần. Xem các tầng quanh tầng đang leo, luật lạ, đội địch và quà, rồi khiêu chiến.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, TOP } from '../config.js';
import { backdrop, button, embers, notice, panel } from '../components/ui.js';
import { onPress } from '../components/press.js';
import { card } from '../components/Card.js';
import { navBar, playerBar } from '../components/hud.js';
import { music, play } from '../audio/sound.js';
import { championById } from '../champions/champions.js';
import { SECTS } from '../champions/sects.js';
import { RARITY } from '../progress/items.js';
import { clockText } from '../progress/modes.js';
import { BOONS, FLOORS, LIVES, chooseBoon, fighters, floorOf, floorPrize, hpOf, towerState } from '../progress/tower.js';
import { save } from '../progress/save.js';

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
    const st = towerState(), now = Math.min(FLOORS, st.floor + 1), done = st.floor >= FLOORS, fl = floorOf(now, st), y = HEAD, gap = (FOOT - HEAD) * 0.25;
    playerBar(this).setDepth(900);
    this.add.text(360, 134 + y, 'Võ Lâm Đại Hội', FONT.title(54, '#ffe08a')).setOrigin(0.5);
    this.clock = this.add.text(360, 180 + y, '', FONT.text(20, '#d8c4a0', true)).setOrigin(0.5).setStroke('#0d0708', 6);
    const tick = () => this.clock.setText(`Tháp đổi đề sau ${left(st.end - Date.now())}   ·   Kỷ lục tuần: tầng ${st.floor}`);
    tick(); this.time.addEvent({ delay: 1000, loop: true, callback: tick });

    // Thang tầng: tầng đang leo ở giữa, trên là tầng cao hơn
    const mid = 330 + y + gap * 0.5, g = this.add.graphics();
    for (let d = 2; d >= -1; d--) {
      const f = now + d;
      if (f < 1 || f > FLOORS) continue;
      const at = mid - d * 60, cur = d === 0 && !done, past = f <= st.floor, chief = f % 10 === 0, w = cur ? 640 : 560, x = 360 - w / 2, h = cur ? 58 : 46, info = floorOf(f, st), p = floorPrize(f);
      const fill = past ? 0x2a1c16 : cur ? 0x6a2418 : chief ? 0x4a3414 : 0x35201a, edge = cur ? 0xffd27a : chief ? 0xd0a45a : 0x5e4320;
      g.fillStyle(0x0d0708, 0.9).fillPoints([{ x: x - 4, y: at - h / 2 - 4 }, { x: x + w + 4, y: at - h / 2 - 4 }, { x: x + w + 18, y: at }, { x: x + w + 4, y: at + h / 2 + 4 }, { x: x - 4, y: at + h / 2 + 4 }, { x: x - 18, y: at }], true);
      g.fillStyle(edge).fillPoints([{ x, y: at - h / 2 }, { x: x + w, y: at - h / 2 }, { x: x + w + 13, y: at }, { x: x + w, y: at + h / 2 }, { x, y: at + h / 2 }, { x: x - 13, y: at }], true);
      g.fillStyle(fill).fillRect(x + 3, at - h / 2 + 3, w - 6, h - 6);
      this.add.text(x + 16, at, `Tầng ${f}${chief ? ' · Chưởng Môn' : ''}`, FONT.title(cur ? 28 : 22, past ? '#8a7a68' : chief ? '#ffd27a' : '#f0d49a')).setOrigin(0, 0.5);
      this.add.text(x + w - 14, at, past ? 'Đã qua' : `${info.name}${p.rarity !== null ? `  ·  đồ ${RARITY[p.rarity].name}` : p.souls ? '  ·  Hồn Tướng' : ''}`, FONT.text(cur ? 21 : 18, past ? '#8a7a68' : p.rarity !== null ? RARITY[p.rarity].css : '#f6e0b0', true)).setOrigin(1, 0.5);
    }
    // Đối thủ tầng đang leo, rồi đội ta với máu còn lại trong tuần
    const foeY = mid + 186 + gap * 0.5, meY = foeY + 192 + gap * 0.3;
    this.add.text(360, foeY - 74, done ? 'Đã đăng đỉnh! Đánh lại tầng 30 để luyện tay' : `Đối thủ tầng ${now}${fl.evo ? `, đã tiến hóa bậc ${fl.evo}` : ''}`, FONT.text(20, done ? '#b8e07a' : '#d8c4a0', true)).setOrigin(0.5).setStroke('#0d0708', 6);
    fl.foes.forEach((s, i) => card(this, 360 + (i - (fl.foes.length - 1) / 2) * 112, foeY, championById(s.id), 92, { evo: s.evo }));
    this.add.text(360, meY - 74, 'Đội của bạn: máu giữ qua các tầng, gục thì nghỉ hết tuần', FONT.text(20, '#d8c4a0', true)).setOrigin(0.5).setStroke('#0d0708', 6);
    const bars = this.add.graphics().setDepth(5);
    save.team.forEach((id, i) => {
      const x = 360 + (i - 2.5) * 112;
      if (!id) { this.add.text(x, meY, 'Trống', FONT.text(18, '#6a5a4a', true)).setOrigin(0.5); return; }
      const v = hpOf(id), dead = v === 0, c = card(this, x, meY, championById(id), 92, { tint: dead ? 0x555555 : undefined });
      bars.fillStyle(0x0d0708).fillRect(x - 44, meY + 62, 88, 12).fillStyle(dead ? 0x3a2a24 : v > 0.5 ? 0x6f8f3c : v > 0.25 ? 0xd99a3a : 0xc4442a).fillRect(x - 42, meY + 64, 84 * v, 8);
      if (dead) this.add.text(x, meY - 6, 'Gục', FONT.title(34, '#ff8a7a')).setOrigin(0.5).setAngle(-14).setDepth(6);
      if (fl.law === 'duel' && i >= 3) c.setAlpha(0.45);
    });

    const p = 880 + FOOT, prize = floorPrize(now), boons = (st.boons ?? []).map((k) => BOONS[k].name);
    panel(this, 16, p, 688, 300, { alpha: 0.94 });
    const law = this.add.text(40, p + 14, `Luật: ${fl.name}`, FONT.title(30, fl.law === 'sect' ? `#${SECTS[fl.sect].color.toString(16).padStart(6, '0')}` : '#ff9a6a'));
    law.setScale(Math.min(1, 420 / law.width));
    this.lives(st, 690, p + 34);
    this.add.text(40, p + 60, fl.text, { ...FONT.text(21, '#f6e0b0', true), wordWrap: { width: 640 } });
    this.add.text(40, p + 98, done ? 'Tuần này đã nhận hết quà tháp.' : `Quà tầng ${now}: ${prizeText(prize)}`, { ...FONT.text(19, '#ffd98a', true), wordWrap: { width: 640 } });
    this.add.text(40, p + 130, boons.length ? `Bí kíp: ${boons.join(', ')}` : 'Bí kíp: chưa có. Thắng một tầng để chọn.', { ...FONT.text(18, '#b8e07a', true), wordWrap: { width: 640 } });
    const ready = fighters(fl) > 0, alive = st.lives > 0 || done;
    button(this, 150, p + 240, 'Xếp Đội', () => this.scene.start('Formation', { back: 'Tower' }), { w: 230, h: 72, size: 30 });
    button(this, 480, p + 240, !alive ? 'Hết Lượt Tuần Này' : done ? 'Luyện Tầng 30' : `Khiêu Chiến Tầng ${now}`, () => {
      if (!ready) return notice(this, 'Đội không còn ai đánh được. Vào Xếp Đội thay người khỏe vào nhé.');
      this.scene.start('Battle', { mode: 'tower' });
    }, { w: 400, h: 72, size: 32, primary: true, enabled: alive });
    navBar(this);
    if (st.offer) this.pick(st.offer);
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  // Lượt thua còn lại: ba hạt ngọc, mất lượt thì tối
  lives(st, right, y) {
    const g = this.add.graphics();
    for (let i = 0; i < LIVES; i++) {
      const x = right - 22 - (LIVES - 1 - i) * 40, on = i < st.lives, P = (k) => [{ x, y: y - k }, { x: x + k * 0.8, y }, { x, y: y + k }, { x: x - k * 0.8, y }];
      g.fillStyle(0x0d0708).fillPoints(P(17), true).fillStyle(on ? 0xc4442a : 0x3a2a24).fillPoints(P(13), true);
      if (on) g.fillStyle(0xffffff, 0.6).fillPoints(P(5), true);
    }
    this.add.text(right - 22 - (LIVES - 1) * 40 - 28, y, 'Lượt thua', FONT.text(18, '#d8c4a0', true)).setOrigin(1, 0.5);
  }

  // Chọn một trong ba bí kíp sau khi thắng
  pick(keys) {
    const D = 3000, all = [];
    all.push(this.add.rectangle(0, TOP, 720, 4000, 0x07040a, 0.88).setOrigin(0).setDepth(D).setInteractive());
    all.push(this.add.text(360, 300, 'Chọn Bí Kíp', FONT.title(60, '#ffe08a')).setOrigin(0.5).setDepth(D + 1));
    all.push(this.add.text(360, 362, 'Bí kíp dùng tới hết tuần. Đan dược dùng ngay.', FONT.text(22, '#d8c4a0', true)).setOrigin(0.5).setDepth(D + 1));
    keys.forEach((k, i) => {
      const b = BOONS[k], y = 520 + i * 200, box = this.add.container(360, y).setDepth(D + 1).setAlpha(0).setScale(0.9), g = this.add.graphics();
      const tint = b.now ? 0x2fae84 : b.gear ? 0xb06aff : 0xd0a45a;
      g.fillStyle(0x0d0708).fillPoints([{ x: -310, y: -82 }, { x: 310, y: -82 }, { x: 326, y: 0 }, { x: 310, y: 82 }, { x: -310, y: 82 }, { x: -326, y: 0 }], true);
      g.fillStyle(tint).fillPoints([{ x: -304, y: -76 }, { x: 304, y: -76 }, { x: 318, y: 0 }, { x: 304, y: 76 }, { x: -304, y: 76 }, { x: -318, y: 0 }], true).fillStyle(0x2a1814).fillRect(-298, -70, 596, 140);
      g.fillStyle(tint, 0.25).fillPoints([{ x: -240, y: -46 }, { x: -200, y: 0 }, { x: -240, y: 46 }, { x: -280, y: 0 }], true).fillStyle(tint).fillPoints([{ x: -240, y: -26 }, { x: -217, y: 0 }, { x: -240, y: 26 }, { x: -263, y: 0 }], true);
      box.add([g, this.add.text(-180, -30, b.name, FONT.title(36, '#ffe08a')).setOrigin(0, 0.5), this.add.text(-180, 24, b.text, { ...FONT.text(21, '#f6e0b0', true), wordWrap: { width: 460 } }).setOrigin(0, 0.5)]);
      box.setSize(650, 164);
      onPress(box.setInteractive({ useHandCursor: true }), () => { if (chooseBoon(k)) { play('levelup'); this.scene.restart(); } });
      this.tweens.add({ targets: box, alpha: 1, scale: 1, delay: 120 + i * 120, duration: 220, ease: 'Back.out' });
      all.push(box);
    });
  }
}
