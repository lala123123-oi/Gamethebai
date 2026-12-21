// Tầm Bảo Các: quay rương bằng Ngọc Linh. Rương đồng rung, nứt sáng theo món quý nhất, vỡ ra rồi lật từng ô quà.
import Phaser from 'phaser';
import { COLOR, FONT, frame, FOOT, HEAD, SIZE, TOP } from '../config.js';
import { backdrop, button, embers, notice, panel } from '../components/ui.js';
import { card } from '../components/Card.js';
import { itemBox } from '../components/heroPicker.js';
import { lobbyImage } from '../components/skin.js';
import { navBar, playerBar } from '../components/hud.js';
import { music, play } from '../audio/sound.js';
import { CHAMPIONS, championById } from '../champions/champions.js';
import { ITEMS, RARITY, itemName } from '../progress/items.js';
import { PULL, TEN, PITY, TIERS, canPull, pityLeft, prizeName, pull } from '../progress/gacha.js';
import { save } from '../progress/save.js';

const n = (v) => v.toLocaleString('vi-VN');
// Viên Ngọc Linh: lục giác xanh ngọc, mặt cắt sáng
export function jade(scene, x, y, r = 14) {
  const g = scene.add.graphics({ x, y }), hex = (k) => Array.from({ length: 6 }, (_, i) => ({ x: Math.cos((i * Math.PI) / 3 + Math.PI / 6) * r * k, y: Math.sin((i * Math.PI) / 3 + Math.PI / 6) * r * k }));
  g.fillStyle(0x0d0708).fillPoints(hex(1.25), true).fillStyle(0x2fae84).fillPoints(hex(1), true).fillStyle(0x8af0c8).fillPoints(hex(0.55), true).fillStyle(0xffffff, 0.8).fillTriangle(-r * 0.4, -r * 0.5, 0, -r * 0.7, -r * 0.1, -r * 0.1);
  return g;
}
// Rương đồng góc vát, khóa ngọc. lid: nắp riêng để bật lên
function chest(scene, x, y, k = 1) {
  const box = scene.add.container(x, y).setScale(k), g = scene.add.graphics(), lid = scene.add.graphics();
  const P = (pts) => pts.map(([a, b]) => ({ x: a, y: b }));
  g.fillStyle(0x0d0708).fillPoints(P([[-128, -8], [128, -8], [118, 96], [-118, 96]]), true);
  g.fillStyle(0x6a3a1c).fillPoints(P([[-120, -2], [120, -2], [111, 88], [-111, 88]]), true);
  for (const sx of [-1, 1]) g.fillStyle(0xd0a45a).fillPoints(P([[sx * 120, -2], [sx * 86, -2], [sx * 80, 88], [sx * 111, 88]]), true);
  g.fillStyle(0xd0a45a).fillRect(-120, 40, 240, 12).fillStyle(0xffe08a, 0.5).fillRect(-120, 40, 240, 3);
  for (const sx of [-1, 1]) for (const [px, py] of [[100, 14], [96, 70]]) g.fillStyle(0x0d0708).fillCircle(sx * px, py, 5).fillStyle(0xffe08a).fillCircle(sx * px, py, 3);
  lid.fillStyle(0x0d0708).fillPoints(P([[-134, 0], [134, 0], [112, -62], [-112, -62]]), true);
  lid.fillStyle(0x7a4422).fillPoints(P([[-126, -6], [126, -6], [106, -56], [-106, -56]]), true);
  for (const sx of [-1, 1]) lid.fillStyle(0xd0a45a).fillPoints(P([[sx * 126, -6], [sx * 92, -6], [sx * 76, -56], [sx * 106, -56]]), true);
  lid.fillStyle(0xd0a45a).fillPoints(P([[-40, -6], [40, -6], [30, -62], [-30, -62]]), true).fillStyle(0xffe08a, 0.45).fillRect(-112, -60, 224, 4);
  const lock = scene.add.graphics();
  lock.fillStyle(0x0d0708).fillPoints(P([[0, -30], [26, 0], [0, 34], [-26, 0]]), true).fillStyle(0xd0a45a).fillPoints(P([[0, -24], [20, 0], [0, 28], [-20, 0]]), true);
  lock.fillStyle(0x2fae84).fillPoints(P([[0, -14], [11, 0], [0, 16], [-11, 0]]), true).fillStyle(0xffffff, 0.7).fillCircle(-3, -4, 3);
  lock.y = 6;
  box.add([g, lid, lock]);
  Object.assign(box, { lid, lock });
  return box;
}

export class GachaScene extends Phaser.Scene {
  constructor() { super(frame('Gacha')); }
  init(data) { this.again = data?.again; this.busy = false; }

  create() {
    music('home');
    backdrop(this, 'bg-home').setTint(0x6a7a9a);
    embers(this, { x: 0, y: 760, w: 720 }, 110);
    const y = HEAD;
    // Kỳ Ngộ: tranh một tướng có thể gặp trong rương, ưu tiên người chưa có
    const missing = CHAMPIONS.filter((c) => !save.owned.includes(c.id)), show = (missing.length ? missing : CHAMPIONS)[Math.floor(Math.random() * (missing.length || CHAMPIONS.length))];
    this.add.image(360, 470 + y, 'glow').setTint(0xffc83a).setBlendMode('ADD').setDisplaySize(760, 760).setAlpha(0.35);
    const hero = lobbyImage(this, 360, 700 + y, 380, show.id).setAlpha(0.92);
    this.tweens.add({ targets: hero, y: hero.y - 8, duration: 2200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.add.text(360, 222 + y, `Có thể gặp: ${show.name}${save.owned.includes(show.id) ? '' : ' (chưa có)'}`, FONT.text(22, '#ffe08a', true)).setOrigin(0.5).setStroke('#0d0708', 6);
    this.chest = chest(this, 360, 640 + y, 0.9);
    this.tweens.add({ targets: this.chest, y: this.chest.y - 6, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    this.add.particles(360, 640 + y, 'spark', { x: { min: -130, max: 130 }, speedY: { min: -120, max: -40 }, lifespan: 1400, frequency: 90, scale: { start: 0.9, end: 0 }, tint: [0xffc83a, 0x8af0c8], blendMode: 'ADD' });
    playerBar(this).setDepth(900);
    this.add.text(360, 134 + y, 'Tầm Bảo Các', FONT.title(56, '#ffe08a')).setOrigin(0.5).setDepth(900);
    const have = this.add.container(360, 182 + y).setDepth(900), label = this.add.text(4, 0, save.rich ? 'Ngọc Linh: vô hạn' : `Ngọc Linh: ${n(save.jade)}`, FONT.text(26, '#8af0c8', true)).setOrigin(0, 0.5).setStroke('#0d0708', 6);
    have.add([jade(this, -label.width / 2 - 14, 0, 13), label]); label.x = -label.width / 2 + 10;

    const p = 720 + FOOT;
    panel(this, 16, p, 688, 392, { alpha: 0.94 }).setDepth(900);
    const box = this.add.container().setDepth(901), text = (x, at, value, style, ox = 0) => { const t = this.add.text(x, at, value, style).setOrigin(ox, 0); box.add(t); return t; };
    text(40, p + 16, 'Tỉ lệ', FONT.title(30, '#f0d49a'));
    const what = ['Vàng, kinh nghiệm', 'Đồ Tinh, nhiều vàng', 'Đồ Cổ, Hồn Tướng', 'Tướng, đồ Thần'];
    TIERS.forEach((t, i) => {
      const at = p + 62 + i * 40, g = this.add.graphics(); box.add(g);
      g.fillStyle(t.color).fillPoints([{ x: 50, y: at + 4 }, { x: 60, y: at + 14 }, { x: 50, y: at + 24 }, { x: 40, y: at + 14 }], true);
      text(72, at, t.name, FONT.text(22, t.css, true)); text(170, at, `${Math.round(t.rate * 100)}%`, FONT.text(22, '#f6e0b0', true)); text(248, at, what[i], FONT.text(21, '#d8c4a0'));
    });
    text(40, p + 222, `Quay 10 lần chắc có một món Quý trở lên. Còn ${pityLeft()} lần chắc ra Tuyệt`, FONT.text(19, '#b8e07a', true)).setScale(1);
    text(40, p + 250, 'Tướng đã có thành Hồn Tướng, Tiến Hóa dùng hồn thay vàng', FONT.text(19, '#b89c78'));
    box.add(button(this, 190, p + 334, `Quay 1   ${PULL}`, () => this.spin(1), { w: 300, h: 72, size: 32, enabled: canPull(1) }));
    box.add(button(this, 520, p + 334, `Quay 10   ${TEN}`, () => this.spin(10), { w: 330, h: 72, size: 32, primary: true, enabled: canPull(10) }));
    for (const [bx, w] of [[190, 300], [520, 330]]) box.add(jade(this, bx + w / 2 - 34, p + 334, 11)); // viên ngọc cạnh giá
    navBar(this);
    this.cameras.main.fadeIn(250, 13, 7, 8);
    if (this.again) this.time.delayedCall(250, () => this.spin(this.again));
  }

  async spin(count) {
    if (this.busy) return;
    const got = pull(count);
    if (!got) return notice(this, 'Chưa đủ Ngọc Linh. Đi ải, Săn Boss, Ma Giáo để kiếm thêm nhé.');
    this.busy = true;
    play('tap');
    const D = 3000, top = Math.max(...got.map((g) => g.tier)), t = TIERS[top], wait = (ms) => new Promise((r) => this.time.delayedCall(ms, r));
    const tw = (cfg) => new Promise((r) => this.tweens.add({ ...cfg, onComplete: r }));
    const shade = this.add.rectangle(0, TOP, SIZE.w, SIZE.h, 0x07040a, 0.96).setOrigin(0).setDepth(D).setAlpha(0).setInteractive();
    await tw({ targets: shade, alpha: 1, duration: 200 });
    // Rương lên giữa, rung ba nhịp; khe nắp hắt ánh màu món quý nhất
    const c = chest(this, 360, 640, 1.2).setDepth(D + 2), halo = this.add.image(360, 620, 'glow').setTint(t.color).setBlendMode('ADD').setDepth(D + 1).setDisplaySize(200, 200).setAlpha(0);
    const crack = this.add.graphics({ x: 360, y: 640 }).setDepth(D + 3).setBlendMode('ADD').setScale(1.2).setAlpha(0);
    crack.fillStyle(t.color).fillRect(-126, -10, 252, 8).fillStyle(0xffffff).fillRect(-110, -8, 220, 3);
    for (let i = 0; i < 3; i++) {
      play('clang');
      this.tweens.add({ targets: c, angle: { from: -4 - i * 2, to: 4 + i * 2 }, duration: 60, yoyo: true, repeat: 1 });
      this.tweens.add({ targets: [halo], alpha: 0.3 + i * 0.25, displayWidth: 260 + i * 120, displayHeight: 260 + i * 120, duration: 200 });
      this.tweens.add({ targets: crack, alpha: 0.4 + i * 0.3, duration: 120 });
      this.cameras.main.shake(120, 0.003 + i * 0.002);
      await wait(top >= 3 ? 420 : 300);
    }
    // Bật nắp: tia sáng xòe quạt, tia lửa bắn
    play(top >= 3 ? 'ascended' : top >= 2 ? 'levelup' : 'stamp');
    tw({ targets: c.lid, y: -90, angle: -18, x: -30, duration: 220, ease: 'Back.out' });
    const rays = this.add.graphics({ x: 360, y: 600 }).setDepth(D + 1).setBlendMode('ADD').setAlpha(0);
    for (let i = 0; i < 14; i++) { const a = -Math.PI / 2 + (i - 6.5) * 0.19, w = 0.035; rays.fillStyle(i % 2 ? t.color : 0xffffff, 0.3).fillTriangle(0, 0, Math.cos(a - w) * 900, Math.sin(a - w) * 900, Math.cos(a + w) * 900, Math.sin(a + w) * 900); }
    this.tweens.add({ targets: rays, alpha: 1, duration: 160 });
    this.tweens.add({ targets: rays, angle: 8, duration: 2400 });
    const sparks = this.add.particles(360, 600, 'spark', { speed: { min: 200, max: 620 }, angle: { min: 200, max: 340 }, gravityY: 600, lifespan: 1100, quantity: top >= 3 ? 90 : 50, scale: { start: 1.4, end: 0 }, tint: [t.color, 0xffffff], blendMode: 'ADD', emitting: false }).setDepth(D + 4);
    sparks.explode();
    this.cameras.main.flash(260, ...[t.color >> 16 & 255, t.color >> 8 & 255, t.color & 255]);
    await wait(700);
    tw({ targets: [c, crack, halo], alpha: 0, duration: 300 });
    tw({ targets: rays, alpha: 0.25, duration: 300 });

    // Lật ô quà: mặt sau là lá đồng viền màu bậc, lật ra là thẻ tướng, món đồ hay túi vàng
    const one = count === 1, size = one ? 230 : 120, spots = got.map((_, i) => one ? { x: 360, y: 600 } : { x: 360 + ((i % 5) - 2) * 132, y: 470 + Math.floor(i / 5) * 250 }), layer = [];
    for (const [i, g] of got.entries()) {
      const { x, y } = spots[i], tier = TIERS[g.tier], back = this.add.container(x, y - 40).setDepth(D + 5).setAlpha(0);
      const bg = this.add.graphics(); bg.fillStyle(0x0d0708).fillRect(-size / 2 - 4, -size * 0.62 - 4, size + 8, size * 1.24 + 8).fillStyle(tier.color).fillRect(-size / 2, -size * 0.62, size, size * 1.24).fillStyle(0x3a2016).fillRect(-size / 2 + 6, -size * 0.62 + 6, size - 12, size * 1.24 - 12);
      bg.fillStyle(tier.color, 0.5).fillPoints([{ x: 0, y: -size * 0.3 }, { x: size * 0.22, y: 0 }, { x: 0, y: size * 0.3 }, { x: -size * 0.22, y: 0 }], true);
      back.add(bg); layer.push(back);
      this.tweens.add({ targets: back, alpha: 1, y, duration: 180, delay: i * 50, ease: 'Back.out' });
    }
    await wait(300 + got.length * 50);
    for (const [i, g] of got.entries()) {
      const back = layer[i], { x, y } = spots[i], tier = TIERS[g.tier];
      await tw({ targets: back, scaleX: 0, duration: 90 });
      back.destroy();
      const face = this.add.container(x, y).setDepth(D + 5).setScale(0, 1), glow = this.add.image(0, 0, 'glow').setTint(tier.color).setBlendMode('ADD').setDisplaySize(size * 1.7, size * 1.7).setAlpha(g.tier >= 2 ? 0.9 : 0.4);
      face.add(glow);
      if (g.kind === 'hero' || g.kind === 'soul') {
        const champ = championById(g.id), k = card(this, 0, -8, champ, size * 0.92, { sub: g.kind === 'soul' ? `Hồn ×${g.n}` : 'Mới!', tint: g.kind === 'soul' ? 0xb8a0ff : undefined, evo: 0 });
        face.add(k);
      } else if (g.kind === 'item') face.add(itemBox(this, 0, -10, size * 0.8, g.item));
      else {
        const icon = this.add.graphics();
        if (g.kind === 'gold') for (const [dx, dy] of [[-18, 10], [16, 12], [0, -10]]) icon.fillStyle(0x0d0708).fillCircle(dx, dy, size * 0.17).fillStyle(0xe8b84a).fillCircle(dx, dy, size * 0.14).fillStyle(0x8a6222).fillCircle(dx, dy, size * 0.08);
        else icon.fillStyle(0x0d0708).fillRect(-size * 0.3, -size * 0.22, size * 0.6, size * 0.44).fillStyle(0xe8dcc0).fillRect(-size * 0.27, -size * 0.19, size * 0.54, size * 0.38).fillStyle(0x8a3a1c).fillRect(-size * 0.34, -size * 0.25, size * 0.08, size * 0.5).fillRect(size * 0.26, -size * 0.25, size * 0.08, size * 0.5);
        face.add(icon);
      }
      const name = g.kind === 'item' ? itemName(g.item) : prizeName(g), label = this.add.text(0, size * 0.62 + 4, name, FONT.text(one ? 26 : 17, g.kind === 'item' ? RARITY[g.item.rarity].css : tier.css, true)).setOrigin(0.5, 0).setStroke('#0d0708', 5);
      label.setScale(Math.min(1, (size + 10) / label.width));
      face.add(label);
      if (g.kind === 'item' && g.sold) face.add(this.add.text(0, size * 0.62 + 30, `Túi đầy, đổi ${n(g.sold)} vàng`, FONT.text(15, '#b89c78')).setOrigin(0.5, 0));
      layer[i] = face;
      play(g.tier >= 3 ? 'crit' : g.tier >= 2 ? 'equip' : 'coin');
      if (g.tier >= 2) this.tweens.add({ targets: glow, alpha: { from: 1, to: 0.4 }, duration: 700, yoyo: true, repeat: -1 });
      await tw({ targets: face, scaleX: 1, duration: 110, ease: 'Back.out' });
      if (g.tier >= 3) { this.cameras.main.shake(160, 0.006); await wait(250); }
    }
    // Tướng mới: hiện tranh toàn thân
    for (const g of got.filter((x) => x.kind === 'hero')) await this.welcome(g.id, D + 20);
    const done = [];
    const close = (again) => this.scene.restart({ again });
    done.push(button(this, 190, 1060 + FOOT, 'Xong', () => close(), { w: 300, h: 72, size: 32 }).setDepth(D + 6));
    done.push(button(this, 520, 1060 + FOOT, count === 1 ? 'Quay 1 nữa' : 'Quay 10 nữa', () => close(count), { w: 330, h: 72, size: 30, primary: true, enabled: canPull(count) }).setDepth(D + 6));
    if (got.levels) done.push(this.add.text(360, 990 + FOOT, `Lên cấp ${save.level}!`, FONT.title(36, '#ffd27a')).setOrigin(0.5).setDepth(D + 6));
  }

  // Tướng mới gia nhập: tranh toàn thân từ dưới lên, tên đóng xuống. Chạm để tiếp
  welcome(id, D) {
    return new Promise((resolve) => {
      const champ = championById(id), all = [];
      const bg = this.add.rectangle(0, TOP, SIZE.w, SIZE.h, 0x07040a, 0.94).setOrigin(0).setDepth(D).setInteractive(); all.push(bg);
      all.push(this.add.image(360, 560, 'glow').setTint(0xffc83a).setBlendMode('ADD').setDepth(D).setDisplaySize(820, 820).setAlpha(0.6));
      const art = lobbyImage(this, 360, 1000, 520, id).setDepth(D + 1).setAlpha(0); all.push(art);
      this.tweens.add({ targets: art, alpha: 1, y: 960, duration: 500, ease: 'Cubic.out' });
      const title = this.add.text(360, 200, champ.name, FONT.title(70, '#ffe08a')).setOrigin(0.5).setDepth(D + 2).setScale(2).setAlpha(0); all.push(title);
      all.push(this.add.text(360, 262, champ.title ?? '', FONT.text(24, '#f6e0b0', true)).setOrigin(0.5).setDepth(D + 2));
      all.push(this.add.text(360, 1040, 'Tướng mới gia nhập! Chạm để tiếp', FONT.text(26, '#b8e07a', true)).setOrigin(0.5).setDepth(D + 2).setStroke('#0d0708', 6));
      this.tweens.add({ targets: title, scale: 1, alpha: 1, duration: 200, delay: 300, ease: 'Cubic.in', onComplete: () => { play('stamp'); this.cameras.main.shake(140, 0.006); } });
      play('win');
      this.time.delayedCall(700, () => bg.once('pointerup', () => { all.forEach((o) => o.destroy()); resolve(); }));
    });
  }
}
