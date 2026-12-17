// Đấu Trường: hạng, cúp, chuỗi thắng và ba đối thủ do máy xếp.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SLACK } from '../config.js';
import { backdrop, button, panel, portrait } from '../components/ui.js';
import { navBar, playerBar } from '../components/hud.js';
import { music } from '../audio/sound.js';
import { queueSkin } from '../components/skin.js';
import { RANKS, TIERS, arenaGold, newRivals, rankAt, rivalPower, rivals, streakBonus } from '../progress/modes.js';
import { save, teamPower } from '../progress/save.js';

const n = (v) => v.toLocaleString('vi-VN');

export class ArenaScene extends Phaser.Scene {
  constructor() { super(frame('Arena')); }
  preload() { for (const r of rivals()) for (const { id, evo } of r.slots) queueSkin(this, id, evo); }

  create() {
    music('home');
    backdrop(this, 'bg-battle').setTint(0x7a84a8);
    playerBar(this);
    const { cups, streak, wins } = save.arena, rank = rankAt(cups), now = RANKS[rank], next = RANKS[rank + 1], gap = SLACK / 6, A = HEAD + gap, bonus = streakBonus(streak);
    const text = (x, y, value, style, ox = 0) => this.add.text(x, y, value, style).setOrigin(ox, 0);
    text(360, 100 + A, 'Đấu Trường', FONT.title(54), 0.5);

    panel(this, 16, 182 + A, 688, 172, { alpha: 0.92 });
    this.add.image(92, 268 + A, 'glow').setDisplaySize(190, 190).setTint(Number(now.css.replace('#', '0x'))).setBlendMode('ADD').setAlpha(0.6);
    this.add.image(92, 266 + A, 'mode-arena').setDisplaySize(124, 124);
    text(176, 186 + A, now.name, FONT.title(42, now.css));
    text(686, 198 + A, `${n(cups)} cúp`, FONT.title(34, '#ffd98a'), 1);
    const g = this.add.graphics(), k = next ? (cups - now.cups) / (next.cups - now.cups) : 1;
    g.fillStyle(0x0d0708).fillRect(176, 252 + A, 512, 22).fillStyle(0x3a4466).fillRect(178, 254 + A, 508, 18).fillStyle(0xffb040).fillRect(178, 254 + A, 508 * k, 18);
    text(176, 282 + A, next ? `Còn ${n(next.cups - cups)} cúp tới hạng ${next.name}, lên hạng được rương` : 'Không còn ai đứng trên bạn', FONT.text(20, '#f0d8b0', true));
    text(176, 312 + A, streak ? `Đang thắng liền ${streak} trận, trận sau thêm ${Math.round((bonus.gold - 1) * 100)}% vàng` : `Đã thắng ${n(wins)} trận. Thắng liền để thêm thưởng`, FONT.text(19, streak ? '#ffd27a' : '#b89c78', streak > 0));

    rivals().forEach((r, i) => {
      const y = 366 + A + gap + i * (226 + gap), t = TIERS[r.tier], power = rivalPower(r), color = ['#b8e07a', '#ffd98a', '#ff8a6a'][i];
      panel(this, 16, y, 688, 214, { alpha: 0.92 });
      text(40, y + 6, r.name, FONT.title(34));
      text(686, y + 14, t.name, FONT.text(23, color, true), 1);
      text(686, y + 44, `${n(r.cups)} cúp`, FONT.text(19, '#b89c78'), 1);
      text(42, y + 54, `Sức mạnh ${n(power)}, đội bạn ${n(teamPower())}`, FONT.text(20, power > teamPower() * 1.1 ? '#ff9a7a' : '#e6d6bc', true));
      r.slots.forEach((s, j) => portrait(this, 76 + j * 76, y + 124, s.id, 62, 0x7a86b0, s.evo));
      text(42, y + 174, `Thắng +${t.win + bonus.cups} cúp, ${n(Math.round(arenaGold(cups + t.off) * bonus.gold))} vàng. Thua mất ${Math.min(cups, t.lose)} cúp`, FONT.text(20, '#d8c8b0'));
      button(this, 602, y + 124, 'Đấu', () => this.scene.start('Battle', { mode: 'arena', rival: i }), { w: 164, h: 76, size: 38, primary: true });
    });
    text(360, 1050 + A + gap * 4, 'Đối thủ do máy xếp theo số cúp của bạn.', FONT.text(19, '#d8d0e0', true), 0.5).setStroke('#0d0708', 5);
    button(this, 190, 1136 + FOOT, 'Xếp Đội', () => this.scene.start('Formation', { back: 'Arena' }), { w: 300, h: 70, size: 30 });
    button(this, 530, 1136 + FOOT, 'Đổi Đối Thủ', () => { newRivals(); this.scene.restart(); }, { w: 300, h: 70, size: 30 });
    navBar(this);
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }
}
