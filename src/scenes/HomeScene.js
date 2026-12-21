// Màn chính: người dẫn đường, đội hình hiện tại, ải kế tiếp.
import Phaser from 'phaser';
import { FONT, frame, FOOT, HEAD, SIZE } from '../config.js';
import { championById } from '../champions/champions.js';
import { backdrop, button, embers, panel } from '../components/ui.js';
import { card, emptySlot, tappable } from '../components/Card.js';
import { lobbyImage, queueLobby, regalia, wearLobby } from '../components/skin.js';
import { navBar, playerBar } from '../components/hud.js';
import { music, play } from '../audio/sound.js';
import { save, store, teamPower, enemyPower, hallHero, turnHall, canEvolve } from '../progress/save.js';
import { LAYERS, bossTries, errandReady, invadeState, layersBroken } from '../progress/modes.js';
import { artUrl } from '../assets/artFiles.js';
import { jade } from './GachaScene.js';
import { canPull } from '../progress/gacha.js';
import { pagoda } from './TowerScene.js';
import { FLOORS, towerState } from '../progress/tower.js';
import { STAGES } from '../progress/stages.js';

// Người đứng trên bệ đá trong phong cảnh; máy dài thì người cao theo, các khung bên dưới dời xuống đáy
const K = SIZE.h / 1280, STAND = 640 + 172 * K, WIDE = 466 * Math.min(1.22, K);

export class HomeScene extends Phaser.Scene {
  constructor() { super(frame('Home')); }

  preload() { queueLobby(this, hallHero()); if (!this.textures.exists('portrait-huyetma')) this.load.image('portrait-huyetma', artUrl('huyetma', 'card_avatar')); }

  create() {
    music('home');
    backdrop(this, 'bg-home');
    embers(this, { x: 0, y: 900 + FOOT, w: 720 });
    const hero = lobbyImage(this, 360, STAND, WIDE, hallHero());
    this.breathe(hero);
    this.back = regalia(this, hero, hallHero()); this.children.moveBelow(this.back, hero);
    playerBar(this);
    this.hallPicker(hero);

    const toFormation = () => this.scene.start('Formation');
    save.team.forEach((id, i) => {
      const x = 70 + i * 116;
      tappable(id ? card(this, x, 890 + FOOT, championById(id), 106) : emptySlot(this, x, 890 + FOOT, 106), toFormation);
    });

    button(this, 130, 1002 + FOOT, 'Cường Hóa', () => this.scene.start('Train'), { w: 220, h: 56, size: 27 });
    button(this, 360, 1002 + FOOT, 'Trang Bị', () => this.scene.start('Gear'), { w: 220, h: 56, size: 27 });
    button(this, 590, 1002 + FOOT, 'Tiến Hóa', () => this.scene.start('Evolve'), { w: 220, h: 56, size: 27 });
    const dot = (x, y) => this.tweens.add({ targets: this.add.circle(x, y, 11, 0xff4a2a).setStrokeStyle(3, 0xfff0d0), scale: 1.25, duration: 600, yoyo: true, repeat: -1 }); // chấm đỏ: có việc làm được ngay
    if (save.owned.some(canEvolve)) dot(692, 980 + FOOT);
    // Ba lối chơi ngoài ải, xếp dọc bên phải
    [['boss', 'Săn Boss', 'Boss', bossTries() > 0], ['arena', 'Đấu Trường', 'Arena', false], ['errand', 'Ủy Thác', 'Errand', errandReady()]].forEach(([key, label, scene, ready], i) => {
      const x = 656, y = [262 + HEAD, 384 + HEAD * 0.6, 616][i], box = this.add.container(x, y, [this.add.image(0, 0, 'glow').setDisplaySize(170, 170).setTint(0x14090c).setAlpha(0.9), this.add.image(0, -8, `mode-${key}`).setDisplaySize(86, 86), this.add.text(0, 46, label, FONT.text(21, '#ffe2a8', true)).setOrigin(0.5).setStroke('#14090c', 6)]).setSize(112, 112);
      tappable(box, () => this.scene.start(scene));
      if (ready) dot(x + 42, y - 44);
    });

    // Sự kiện cuối tuần ở bên trái: đang mở thì nhãn đỏ nhấp nháy
    {
      const st = invadeState(), x = 64, y = 262 + HEAD, ready = st.open && st.left > 0 && layersBroken(st.force, st.dealt) < LAYERS, g = this.add.graphics();
      g.fillStyle(0x14090c, 0.9).fillPoints([{ x: 0, y: -58 }, { x: 54, y: -4 }, { x: 0, y: 50 }, { x: -54, y: -4 }], true).lineStyle(4, st.open ? 0xff3a4a : 0x8a5a50).strokePoints([{ x: 0, y: -58 }, { x: 54, y: -4 }, { x: 0, y: 50 }, { x: -54, y: -4 }], true);
      const face = this.add.image(0, -4, 'portrait-huyetma').setDisplaySize(76, 76), cut = this.make.graphics().fillPoints([{ x: x, y: y - 50 }, { x: x + 46, y: y - 4 }, { x: x, y: y + 42 }, { x: x - 46, y: y - 4 }], true);
      face.setMask(cut.createGeometryMask());
      const tag = this.add.text(0, -66, st.open ? 'Sự Kiện' : 'Thứ Bảy', FONT.text(17, st.open ? '#ffffff' : '#d8b8a0', true)).setOrigin(0.5).setStroke(st.open ? '#a00a22' : '#14090c', 6);
      const box = this.add.container(x, y, [this.add.image(0, 0, 'glow').setDisplaySize(170, 170).setTint(st.open ? 0x8a0a1e : 0x14090c).setAlpha(0.9), g, face, tag, this.add.text(0, 60, 'Ma Giáo', FONT.text(21, '#ffe2a8', true)).setOrigin(0.5).setStroke('#14090c', 6)]).setSize(120, 130);
      tappable(box, () => this.scene.start('Invade'));
      if (st.open) this.tweens.add({ targets: tag, scale: 1.15, duration: 500, yoyo: true, repeat: -1 });
      if (ready) dot(x + 42, y - 44);
    }
    // Tầm Bảo Các ngay dưới: rương nhỏ, đủ Ngọc Linh quay 10 lần thì chấm đỏ
    {
      const x = 64, y = 384 + HEAD * 0.6, g = this.add.graphics(), P = (pts) => pts.map(([a, b]) => ({ x: a, y: b }));
      g.fillStyle(0x0d0708).fillPoints(P([[-40, -14], [40, -14], [36, 26], [-36, 26]]), true).fillStyle(0x6a3a1c).fillPoints(P([[-36, -10], [36, -10], [32, 22], [-32, 22]]), true).fillStyle(0xd0a45a).fillRect(-36, 2, 72, 5);
      g.fillStyle(0x0d0708).fillPoints(P([[-42, -12], [42, -12], [34, -34], [-34, -34]]), true).fillStyle(0x7a4422).fillPoints(P([[-38, -15], [38, -15], [31, -31], [-31, -31]]), true).fillStyle(0xd0a45a).fillPoints(P([[-12, -15], [12, -15], [9, -33], [-9, -33]]), true);
      const box = this.add.container(x, y, [this.add.image(0, -6, 'glow').setDisplaySize(170, 170).setTint(0x3a2a0c).setAlpha(0.9), this.add.image(0, -10, 'glow').setDisplaySize(90, 90).setTint(0xffc83a).setBlendMode('ADD').setAlpha(0.6), g, jade(this, 0, 0, 9), this.add.text(0, 46, 'Tầm Bảo', FONT.text(21, '#ffe2a8', true)).setOrigin(0.5).setStroke('#14090c', 6)]).setSize(112, 112);
      tappable(box, () => this.scene.start('Gacha'));
      if (canPull(10) && !save.rich) dot(x + 42, y - 44);
    }
    // Võ Lâm Đại Hội: tháp đổi mỗi tuần. Tuần mới chưa đánh thì chấm đỏ
    {
      const st = towerState(), x = 64, y = 616, box = this.add.container(x, y, [this.add.image(0, 0, 'glow').setDisplaySize(170, 170).setTint(0x14090c).setAlpha(0.9), pagoda(this, 0, 2, 1.25), this.add.text(0, 46, 'Đại Hội', FONT.text(21, '#ffe2a8', true)).setOrigin(0.5).setStroke('#14090c', 6)]).setSize(112, 112);
      tappable(box, () => this.scene.start('Tower'));
      if (!st.tries && st.floor < FLOORS) dot(x + 42, y - 44);
    }

    const s = STAGES[save.stage], fresh = s.recruits.filter((id) => !save.owned.includes(id)), prize = fresh.length ? `, thắng được ${fresh.map((id) => championById(id).name).join(' và ')}` : '';
    panel(this, 16, 1042 + FOOT, 688, 138);
    this.add.text(42, 1054 + FOOT, `Ải ${save.stage + 1} trên ${STAGES.length}`, FONT.text(21, '#d8b478', true));
    this.add.text(40, 1088 + FOOT, s.name, FONT.title(34));
    this.add.text(42, 1138 + FOOT, `Địch ${enemyPower(save.stage)}, đội bạn ${teamPower()}${prize}`, FONT.text(19));
    // Chọn lại ải đã qua để kiếm vàng và đồ
    const go = (d) => () => { save.stage += d; store(); this.scene.restart(); };
    if (save.stage > 0) button(this, 270, 1070 + FOOT, 'Lùi', go(-1), { w: 110, h: 42, size: 22 });
    if (save.stage < save.best) button(this, 392, 1070 + FOOT, 'Tới', go(1), { w: 110, h: 42, size: 22 });
    button(this, 572, 1098 + FOOT, 'Đi Ải', toFormation, { w: 220, h: 76, size: 40, primary: true });
    navBar(this);
    this.cameras.main.fadeIn(250, 13, 7, 8);
  }

  breathe(hero) {
    this.breath?.remove();
    this.breath = this.tweens.add({ targets: hero, scaleY: hero.scaleY * 1.015, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  }

  // Đổi tướng đứng ở sảnh: bấm mũi tên hoặc vuốt ngang qua người
  hallPicker(hero) {
    this.add.graphics().fillGradientStyle(0x14090c, 0x14090c, 0x14090c, 0x14090c, 0.85, 0.85, 0, 0).fillRect(0, 95 + HEAD, 720, 124); // nền tối cho tên rõ trên nền cánh
    const name = this.add.text(360, 124 + HEAD, '', FONT.title(40)).setOrigin(0.5).setStroke('#14090c', 8), title = this.add.text(360, 164 + HEAD, '', FONT.text(21, '#f0cf94', true)).setOrigin(0.5).setStroke('#14090c', 5);
    const label = () => { const c = championById(hallHero()); name.setText(c.name); title.setText(c.title); };
    const turn = (step) => {
      const id = turnHall(step);
      this.breath?.remove();
      wearLobby(this, hero.setPosition(360, STAND), id, WIDE, () => this.breathe(hero));
      this.back.destroy(); this.back = regalia(this, hero, id); this.children.moveBelow(this.back, hero);
      const home = this.back.x;
      hero.setX(360 + step * 90).setAlpha(0); this.back.setAlpha(0);
      label();
      this.tweens.killTweensOf(slide);
      Object.assign(slide, { x: hero.x, alpha: 0 });
      this.tweens.add({ targets: slide, x: 360, alpha: 1, duration: 240, ease: 'Cubic.out', onUpdate: () => { hero.setX(slide.x).setAlpha(slide.alpha); this.back.setPosition(home + slide.x - 360, this.back.y).setAlpha(slide.alpha); } });
    };
    const slide = { x: 360, alpha: 1 };
    label();
    if (save.owned.length < 2) return;
    const zone = this.add.zone(330, 500, 460, 600 * K).setInteractive();
    let from = null;
    zone.on('pointerdown', (p) => { from = p.x; });
    this.input.on('pointerup', (p) => {
      const d = from === null ? 0 : p.x - from;
      from = null;
      if (Math.abs(d) > 50) { play('tap'); turn(d < 0 ? 1 : -1); }
    });
    for (const [x, step, tri] of [[50, -1, [14, -18, 14, 18, -14, 0]], [670, 1, [-14, -18, -14, 18, 14, 0]]]) {
      button(this, x, 500, '', () => turn(step), { w: 68, h: 92 }).add(this.add.graphics().fillStyle(0xf6e0b0).fillTriangle(...tri));
    }
  }
}
