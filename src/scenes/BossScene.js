// Hang rồng: chọn cấp Boss, xem quà theo sát thương và vào trận.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SLACK } from '../config.js';
import { BOSS } from '../champions/boss.js';
import { backdrop, button, embers, panel } from '../components/ui.js';
import { BossView, queueBoss } from '../components/BossView.js';
import { navBar, playerBar } from '../components/hud.js';
import { music } from '../audio/sound.js';
import { BOSS_ROUNDS, BOSS_TRIES, bossHp, bossReward, bossTries } from '../progress/modes.js';
import { save, store, teamPower } from '../progress/save.js';

const n = (v) => v.toLocaleString('vi-VN');

export class BossScene extends Phaser.Scene {
  constructor() { super(frame('Boss')); }
  preload() { queueBoss(this); }

  create() {
    music('home');
    backdrop(this, 'bg-boss');
    embers(this, { x: 0, y: 760, w: 720 }, 90);
    // Con rồng thật của trận đấu, bỏ thanh máu, đang thở
    const y = 440 + HEAD * 0.6 + SLACK * 0.1;
    this.beast = new BossView(this, { uid: 'boss', side: 'enemy', champ: BOSS }, save.boss.level, y);
    this.beast.hud.setVisible(false);
    playerBar(this).setDepth(900);
    this.add.text(360, 138 + HEAD, BOSS.name, FONT.title(52, '#ffd0a0')).setOrigin(0.5).setStroke('#14090c', 10).setDepth(900);
    panel(this, 16, 700 + FOOT, 688, 484, { alpha: 0.93 }).setDepth(900);
    this.box = this.add.container().setDepth(901);
    navBar(this);
    this.draw();
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  draw() {
    const b = this.box, { level, best, top } = save.boss, y = FOOT, left = bossTries(), full = bossReward(level, bossHp(level));
    b.removeAll(true);
    const text = (x, at, value, style, ox = 0) => { const t = this.add.text(x, at, value, style).setOrigin(ox, 0); b.add(t); return t; };
    const turn = (d) => () => { save.boss.level += d; store(); this.draw(); };
    text(360, 708 + y, `Cấp ${level}`, FONT.title(44, '#ffd98a'), 0.5);
    if (level > 1) b.add(button(this, 120, 744 + y, 'Cấp Dưới', turn(-1), { w: 170, h: 54, size: 24 }));
    if (level < best) b.add(button(this, 600, 744 + y, 'Cấp Trên', turn(1), { w: 170, h: 54, size: 24 }));
    text(360, 778 + y, `Máu ${n(bossHp(level))}, đánh trong ${BOSS_ROUNDS} hiệp. Đội bạn ${n(teamPower())}`, FONT.text(21, '#f6e0b0', true), 0.5);
    text(360, 808 + y, BOSS.passive.text, { ...FONT.text(19, '#d8b8a0'), align: 'center', wordWrap: { width: 640 } }, 0.5);

    // Thang quà: chín đầu, mỗi ba đầu một món đồ
    const at = 886 + y, w = 640 / 9, g = this.add.graphics();
    b.add(g);
    for (let i = 0; i < 9; i++) {
      const prize = i % 3 === 2, x = 40 + i * w;
      g.fillStyle(0x0d0708).fillRect(x, at, w - 4, 22).fillStyle(prize ? 0xe8b84a : 0xb83a1a).fillRect(x + 2, at + 2, w - 8, 18);
      if (prize) b.add(this.add.image(x + w / 2 - 2, at + 11, `item-${['longqua', 'haitinh', 'timma'][(i - 2) / 3]}`).setDisplaySize(44, 44));
      text(x + w / 2 - 2, at + 34, `${i + 1} đầu`, FONT.text(17, prize ? '#ffd98a' : '#b89c78', prize), 0.5);
    }
    text(360, at + 64, `Chém đủ chín đầu: ${n(full.gold)} vàng, ${n(full.xp)} kinh nghiệm, 3 món đồ`, FONT.text(21, '#ffd98a', true), 0.5);
    text(360, at + 94, 'Chưa hạ được vẫn có quà, càng nhiều sát thương quà càng lớn.', FONT.text(19, '#cdb998'), 0.5);
    text(360, at + 124, top ? `Kỷ lục: ${n(top)} sát thương` : 'Chưa có kỷ lục', FONT.text(23, '#ffb080', true), 0.5);
    text(360, at + 158, left ? `Hôm nay còn ${left}/${BOSS_TRIES} lượt có quà` : 'Hết lượt có quà hôm nay, vẫn đánh thử được', FONT.text(20, left ? '#b8e07a' : '#b89c78', true), 0.5);
    b.add(button(this, 150, 1132 + y, 'Xếp Đội', () => this.scene.start('Formation', { back: 'Boss' }), { w: 230, h: 72, size: 30 }));
    b.add(button(this, 480, 1132 + y, left ? 'Săn Boss' : 'Đánh Thử', () => this.scene.start('Battle', { mode: 'boss' }), { w: 400, h: 72, size: 38, primary: true }));
  }
}
