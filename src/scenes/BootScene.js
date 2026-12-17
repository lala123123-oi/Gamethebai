// Nạp hình. Mọi ảnh trong game đều đi qua đây, nên muốn thay ảnh thì chỉ sửa ở màn này.
import Phaser from 'phaser';
import { frame } from '../config.js';
import { CHAMPIONS } from '../champions/champions.js';
import { spriteSvg } from '../assets/heroArt.js';
import { sectSvg } from '../assets/sectArt.js';
import { SECTS } from '../champions/sects.js';
import { homeBackground, battleBackground } from '../assets/backgrounds.js';
import { ITEM_KEYS, itemSvg } from '../assets/itemArt.js';
import { RELIC_ART, relicSvg } from '../assets/relicArt.js';
import { relicKey } from '../progress/items.js';
import { MODE_ICONS } from '../assets/bossArt.js';
import { FX_KEYS, fxSvg } from '../assets/fxArt.js';
import { SCENE_KEYS, sceneSvg } from '../assets/sceneArt.js';
import { save, evoOf } from '../progress/save.js';
import { avatarUrl, queueSkin, uri } from '../components/skin.js';

export class BootScene extends Phaser.Scene {
  constructor() { super(frame('Boot')); }

  preload() {
    const wait = this.add.text(360, 640, 'Đang nhóm lửa', { fontFamily: 'Charm', fontSize: '40px', color: '#d9a848', padding: { x: 10, y: 10 } }).setOrigin(0.5);
    this.load.on('progress', (v) => wait.setText(`Đang nhóm lửa ${Math.round(v * 100)}%`));
    this.load.image('bg-home', uri(homeBackground()));
    this.load.image('bg-battle', uri(battleBackground()));
    for (const c of CHAMPIONS) {
      this.load.image(`sprite-${c.id}`, uri(spriteSvg(c.id)));
      this.load.image(`portrait-${c.id}`, avatarUrl(c.id));
    }
    for (const id of save.owned) queueSkin(this, id, evoOf(id));
    for (const [id, s] of Object.entries(SECTS)) this.load.image(`sect-${id}`, uri(sectSvg(id, s.color)));
    for (const key of ITEM_KEYS) this.load.image(`item-${key}`, uri(itemSvg(key)));
    for (const id of Object.keys(RELIC_ART)) this.load.image(`item-${relicKey(id)}`, uri(relicSvg(id)));
    for (const [key, make] of Object.entries(MODE_ICONS)) this.load.image(`mode-${key}`, uri(make()));
    for (const key of FX_KEYS) this.load.image(`fx-${key}`, uri(fxSvg(key)));
    for (const key of SCENE_KEYS) this.load.image(`fx-${key}`, uri(sceneSvg(key)));
    this.load.image('fx-monk', uri(spriteSvg('dongnhan', false)));
    this.load.image('fx-ghost', uri(spriteSvg('langtieu', false)));
    this.load.on('loaderror', (file) => console.error('Không nạp được ảnh:', file.key));
  }

  create() {
    // Chấm sáng và quầng sáng cho hiệu ứng
    for (const [key, size] of [['spark', 16], ['glow', 128]]) {
      const t = this.textures.createCanvas(key, size, size), ctx = t.getContext(), r = size / 2;
      const g = ctx.createRadialGradient(r, r, 0, r, r, r);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, size, size); t.refresh();
    }
    // Tia lửa dài, bay theo hướng của nó
    const dash = this.textures.createCanvas('dash', 64, 8), d = dash.getContext(), tail = d.createLinearGradient(0, 0, 64, 0);
    [[0, 0], [0.75, 0.8], [1, 1]].forEach(([at, a]) => tail.addColorStop(at, `rgba(255,255,255,${a})`));
    d.fillStyle = tail; d.beginPath(); d.moveTo(0, 4); d.lineTo(56, 0); d.lineTo(64, 4); d.lineTo(56, 8); d.fill(); dash.refresh();
    const beam = this.textures.createCanvas('beam', 64, 256), b = beam.getContext(), across = b.createLinearGradient(0, 0, 64, 0), down = b.createLinearGradient(0, 0, 0, 256);
    [[0, 0], [0.3, 0.35], [0.5, 1], [0.7, 0.35], [1, 0]].forEach(([at, a]) => across.addColorStop(at, `rgba(255,255,255,${a})`));
    [[0, 0], [0.35, 0.7], [0.9, 1], [1, 0]].forEach(([at, a]) => down.addColorStop(at, `rgba(255,255,255,${a})`));
    b.fillStyle = across; b.fillRect(0, 0, 64, 256); b.globalCompositeOperation = 'destination-in'; b.fillStyle = down; b.fillRect(0, 0, 64, 256); beam.refresh();
    this.scene.start(save.captain ? 'Home' : 'Start');
  }
}
