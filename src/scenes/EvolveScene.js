// Tiến Hóa: tướng đủ cấp thì lên bậc, đổi ngoại hình và mạnh hẳn lên.
import Phaser from 'phaser';
import { FONT, SIZE, frame, FOOT, HEAD, SLACK, TOP } from '../config.js';
import { championById } from '../champions/champions.js';
import { ultimateOf } from '../champions/awakened.js';
import { EVOLUTION, MAX_EVO } from '../champions/evolution.js';
import { EVO_ART } from '../assets/evoArt.js';
import { backdrop, button, embers, notice, panel } from '../components/ui.js';
import { navBar, playerBar } from '../components/hud.js';
import { chosenHero, heroRow, pickHero } from '../components/heroPicker.js';
import { lobbyImage, queueLobby, queueSkin, regalia, trimSkins } from '../components/skin.js';
import { animate, burst, flash, picture, ring, tween, wait } from '../animations/fx.js';
import { swarm, steer, spinning, spray } from '../animations/swarm.js';
import { THEMES } from '../animations/spectacle.js';
import { lens } from '../animations/camera.js';
import { music, play } from '../audio/sound.js';
import { canEvolve, evoOf, evolve, heroLevel, heroPower, soulsOf, statsOf } from '../progress/save.js';

const perkOf = (id, evo) => (evo ? `${EVOLUTION[evo].perk}: ${ultimateOf(championById(id), evo).name}.` : '');

const K = 1 + Math.min(0.24, SLACK / 1000), MIDDLE = FOOT - SLACK * 0.35;

export class EvolveScene extends Phaser.Scene {
  constructor() { super(frame('Evolve')); }

  // id: tướng cần mở sẵn, khi quay về từ màn xem thử chiêu
  init({ id } = {}) { this.sys.settings.data = {}; /* Phaser nhớ dữ liệu cũ, không xóa thì lần nào mở lại cũng về tướng này */ if (id) pickHero(id); trimSkins(this, chosenHero()); this.busy = false; }
  preload() { const id = chosenHero(); queueLobby(this, id); queueSkin(this, id, evoOf(id)); queueSkin(this, id, Math.min(MAX_EVO, evoOf(id) + 1)); }

  create() {
    music('home');
    const id = chosenHero(), c = championById(id), evo = evoOf(id), next = EVOLUTION[evo + 1], now = EVOLUTION[evo], lv = heroLevel(id), reload = () => this.scene.restart();
    const text = (x, y, value, style, ox = 0) => this.add.text(x, y, value, style).setOrigin(ox, 0);
    backdrop(this, 'bg-home').setTint(0x5a4658);
    embers(this, { x: 0, y: 800 + FOOT, w: 720 });
    const row = this.add.container();

    // Trái: bây giờ. Phải: sau khi tiến hóa. Đã tới bậc cuối thì chỉ còn một hình ở giữa
    this.add.image(next ? 486 : 360, 590 + MIDDLE, 'fx-rays').setDisplaySize(900, 900).setTint((next ?? now).color).setBlendMode('ADD').setAlpha(0.3).setDepth(0);
    const stand = (x, w, tier) => {
      const hero = lobbyImage(this, x, 782 + FOOT - SLACK * 0.08, w * K, id), back = regalia(this, hero, id, tier);
      this.children.moveBelow(back, hero);
      return [hero, back];
    };
    this.old = stand(next ? 122 : 360, next ? 176 : 286, evo);
    if (next) {
      this.fresh = stand(486, 300, evo + 1);
      this.add.graphics().fillStyle(0x14090c).fillTriangle(226, 644, 226, 716, 278, 680).fillStyle(next.color).fillTriangle(232, 654, 232, 706, 270, 680).setY(MIDDLE);
    }
    playerBar(this);
    text(360, 96 + HEAD, 'Tiến Hóa', FONT.title(50), 0.5);
    heroRow(this, row, 254 + HEAD + SLACK * 0.04, reload);

    panel(this, 12, 790 + FOOT, 696, 398, { alpha: 0.95 });
    const title = text(34, 794 + FOOT, c.name, FONT.title(38));
    title.setScale(Math.min(1, 330 / title.width));
    // Ba viên ngọc mốc cấp
    EVOLUTION.slice(1).forEach((e, i) => {
      const x = 440 + i * 100, got = evo > i, g = this.add.graphics({ x, y: 818 + FOOT }), gem = (k) => [[0, -k], [k, 0], [0, k], [-k, 0]].map(([a, b]) => ({ x: a, y: b }));
      g.fillStyle(0x0d0708).fillPoints(gem(17), true).fillStyle(got ? e.color : 0x4a3a34).fillPoints(gem(13), true);
      if (got) g.fillStyle(0xffffff, 0.8).fillPoints(gem(5), true);
      text(x, 834 + FOOT, `Cấp ${e.level}`, FONT.text(17, got ? e.css : '#8d7a60', true), 0.5);
    });
    const a = statsOf(id), b = next ? statsOf(id, lv, evo + 1) : a, pct = (k) => `+${Math.round((k - 1) * 100)}%`;
    text(36, 852 + FOOT, next ? `${now.name} lên ${next.name}` : `${now.name}, bậc cao nhất`, FONT.text(22, (next ?? now).css, true));
    [['Máu', a.hp, b.hp], ['Công', a.atk, b.atk], ['Phép', a.mag, b.mag], ['Sức mạnh', heroPower(id, { evo }), heroPower(id, { evo: next ? evo + 1 : evo })], ['Sức chiêu', pct(now.skill), pct((next ?? now).skill)], ['Nộ đầu trận', 25 + now.energy, 25 + (next ?? now).energy]].forEach(([label, v, w], i) => {
      const x = 36 + (i % 3) * 226, y = 890 + FOOT + Math.floor(i / 3) * 52;
      text(x, y, label, FONT.text(18, '#b89c78'));
      const t = text(x, y + 19, String(v), FONT.text(23, '#f6e0b0', true));
      if (v !== w) text(x + t.width + 10, y + 19, `lên ${w}`, FONT.text(23, '#b8e07a', true));
    });
    text(36, 1000 + FOOT, perkOf(id, next ? evo + 1 : evo), { ...FONT.text(20, (next ?? now).css), wordWrap: { width: 650 } });

    const enough = next && lv >= next.level, ok = canEvolve(id);
    const label = !next ? 'Đã Tới Bậc Cao Nhất' : !enough ? `Cần Cấp ${next.level}, Đang Cấp ${lv}` : soulsOf(id) ? `Tiến Hóa: dùng 1 Hồn Tướng (có ${soulsOf(id)})` : `Tiến Hóa: ${next.cost.toLocaleString('vi-VN')} vàng`;
    button(this, 360, 1090 + FOOT, label, () => this.go(id, ok, enough), { w: 640, h: 66, size: 32, primary: ok, enabled: ok });
    button(this, 194, 1156 + FOOT, 'Cường Hóa', () => this.scene.start('Train'), { w: 308, h: 52, size: 25 });
    button(this, 526, 1156 + FOOT, 'Xem Thử Chiêu', () => this.scene.start('Preview', { id, evo: Math.min(MAX_EVO, evo + 1), back: 'Evolve' }), { w: 308, h: 52, size: 25 });
    navBar(this);
    lens(this);
    this.cameras.main.fadeIn(200, 13, 7, 8);
  }

  go(id, ok, enough) {
    if (this.busy) return;
    if (!ok) return notice(this, evoOf(id) >= MAX_EVO ? 'Tướng này đã ở bậc cao nhất.' : enough ? 'Chưa đủ vàng. Đi ải để kiếm thêm nhé.' : 'Chưa đủ cấp. Vào Cường Hóa để lên cấp trước đã.');
    if (!evolve(id)) return;
    this.busy = true;
    this.ascend(id, evoOf(id));
  }

  // Lột xác: vũ khí của tướng xoáy vào người, vỏ cũ nứt sáng rồi nổ tung, đôi cánh xòe ra
  async ascend(id, evo) {
    const t = THEMES[id], tier = EVOLUTION[evo], c = championById(id), at = { x: 360, y: 640 }, [key, , color] = EVO_ART[id].wing, D = 3000;
    const shade = this.add.rectangle(0, TOP, SIZE.w, SIZE.h, 0x07040a, 1).setOrigin(0).setDepth(D).setAlpha(0).setInteractive();
    const rays = this.add.image(at.x, at.y, 'fx-rays').setDisplaySize(1700, 1700).setTint(t.colors[0]).setBlendMode('ADD').setDepth(D + 1).setAlpha(0);
    const seal = picture(this, t.seal, at.x, 960, 620, D + 2).setTint(t.colors[0]).setBlendMode('ADD').setAlpha(0);
    seal.scaleY *= 0.36;
    const body = lobbyImage(this, at.x, 1000, 480, id).setDepth(D + 4).setAlpha(0);
    const core = this.add.image(at.x, at.y, 'glow').setDisplaySize(60, 60).setTint(t.colors[1]).setBlendMode('ADD').setDepth(D + 5).setAlpha(0);
    play('ascend'); lens(this).mood(0.5, 0.6);
    this.tweens.add({ targets: shade, alpha: 0.94, duration: 260 });
    this.tweens.add({ targets: [body, seal], alpha: 1, duration: 320, delay: 120 });
    this.tweens.add({ targets: rays, alpha: 0.55, duration: 1400 }); this.tweens.add({ targets: rays, angle: 220, duration: 9000 });
    this.tweens.add({ targets: core, alpha: 1, displayWidth: 720, displayHeight: 720, duration: 1900, ease: 'Cubic.in' });
    await wait(this, 420);
    swarm(this, key, 64, 1600, (k, i, o) => {
      const a = i * 2.4 + k * (6 + (i % 5)), r = 620 * (1 - k ** 2.4) * (0.55 + o.r1 * 0.45);
      steer(o, at.x + Math.cos(a) * r, at.y + Math.sin(a) * r * 1.1); o.setAlpha(Math.min(1, k * 5) * (r < 60 ? 0 : 1));
    }, { w: [16, 40], depth: D + 6, ...(color && { tint: [Number(color.replace('#', '0x'))] }) });
    animate(this, 1500, (k) => body.setX(at.x + (Math.random() - 0.5) * 16 * k).setTint(Phaser.Display.Color.GetColor(255, 255 - 40 * k, 255 - 90 * k)));
    for (let i = 0; i < 4; i++) { ring(this, at, t.colors[i % 3], 120, 420, 8); lens(this).kick(0.02 + i * 0.012, at).shock(at, 0.25 + i * 0.12, 420, 420); await wait(this, 380 - i * 40); }
    // Im một nhịp rồi nổ
    body.setTintFill(0xffffff); lens(this).hold(150); await wait(this, 60);
    play('ascended'); play(`${id}.call`);
    flash(this, 0xffffff, 1, 520); this.cameras.main.shake(620, 0.02); lens(this).shock(at, 1, 1000, 1000).kick(0.16, at).blur(at, 0.9);
    body.destroy(); core.destroy();
    const hero = lobbyImage(this, at.x, 1000, 480, id).setDepth(D + 4), back = regalia(this, hero, id, evo).setDepth(D + 3);
    const size = hero.scaleX;
    hero.setScale(size * 1.35); back.setScale(0.05).setAlpha(0);
    this.tweens.add({ targets: hero, scale: size, duration: 420, ease: 'Back.out' });
    this.tweens.add({ targets: back, scale: 1, alpha: 1, duration: 620, delay: 120, ease: 'Back.out' });
    rays.setTint(tier.color); rays.alpha = 0.9; seal.setTint(tier.color);
    t.colors.forEach((col, i) => this.time.delayedCall(i * 100, () => ring(this, at, col, 420 + i * 130, 800, 26)));
    burst(this, at, [...t.colors, tier.color], 60, 2.2);
    for (const o of this.children.list.slice(-12)) if (o.depth < D) o.setDepth(D + 7);
    spray(this, `fx-${t.shape}`, at, 260, { speed: { min: 200, max: 820 }, scale: { start: t.own ? 0.7 : 1, end: 0 }, rotate: spinning, quantity: 5, tint: t.own ? 0xffffff : t.colors, lifespan: 1200 }, D + 7);
    await wait(this, 520);
    const name = this.add.text(360, 176, c.name, FONT.title(62, '#fff6dc')).setOrigin(0.5).setDepth(D + 9), rank = this.add.text(360, 250, `Bậc ${evo}: ${tier.name}`, FONT.title(44, tier.css)).setOrigin(0.5).setDepth(D + 9);
    const perk = this.add.text(360, 1066, perkOf(id, evo), { ...FONT.text(24, '#fff0d0', true), align: 'center', wordWrap: { width: 620 } }).setOrigin(0.5, 0).setDepth(D + 9), tip = this.add.text(360, 1210, 'Chạm để tiếp tục', FONT.text(22, '#b89c78', true)).setOrigin(0.5).setDepth(D + 9);
    for (const [i, o] of [name, rank, perk, tip].entries()) { o.setAlpha(0); const full = i < 2 ? Math.min(1, 660 / o.width) : 1; o.setScale(full * (i < 2 ? 1.8 : 1)); this.tweens.add({ targets: o, alpha: 1, scale: full, duration: 260, delay: i * 180, ease: 'Cubic.out' }); }
    lens(this).mood(0.2, 0.4);
    await wait(this, 700);
    shade.once('pointerup', () => { play('tap'); this.scene.restart(); });
  }
}
