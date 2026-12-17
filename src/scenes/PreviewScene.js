// Xem thử chiêu: dựng một sân tập với vài tướng đứng sẵn, rồi cho tướng được chọn tung chiêu thật.
// Mỗi lần đổi chiêu hoặc đổi tướng thì dựng lại cả màn, nên không phải dọn dẹp gì.
import Phaser from 'phaser';
import { COLOR, FONT, SIZE, frame, FOOT, HEAD, TOP } from '../config.js';
import { CombatEngine } from '../combat/CombatEngine.js';
import { CHAMPIONS, championById } from '../champions/champions.js';
import { sectOf } from '../champions/sects.js';
import { ultimateOf } from '../champions/awakened.js';
import { EVOLUTION, MAX_EVO } from '../champions/evolution.js';
import { queueGod, queueSkin, queueUltimate, trimSkins } from '../components/skin.js';
import { evoOf } from '../progress/save.js';
import { UnitView } from '../components/UnitView.js';
import { backdrop, button, panel } from '../components/ui.js';
import { playSkill } from '../animations/battleAnimations.js';
import { wait } from '../animations/fx.js';
import { lens } from '../animations/camera.js';
import { music } from '../audio/sound.js';

const KINDS = [['basic', 'Đánh Thường'], ['active', 'Chủ Động'], ['ultimate', 'Tuyệt Kỹ']];

// Tướng tập chung sân. Đồng đội chỉ còn nửa máu để thấy chiêu hồi, địch thì máu dày để không gục
function teams(id, evo) {
  const me = championById(id), pick = (row, n) => CHAMPIONS.filter((c) => c.id !== id && c.row === row).slice(0, n);
  const side = (front, back, hp) => [...front.map((c, i) => [c, 'front', [0, 2, 1][i]]), ...back.map((c, i) => [c, 'back', [0, 2, 1][i]])].map(([c, row, lane]) => ({ id: c.id, row, lane, stats: { ...c.stats, hp: c.stats.hp * hp } }));
  return [[{ id, row: me.row, lane: 1, evo }, ...side(pick('front', 2), pick('back', 2), 1)], side(pick('front', 3), pick('back', 2), 4)];
}

export class PreviewScene extends Phaser.Scene {
  constructor() { super(frame('Preview')); }

  // evo: bậc tiến hóa muốn xem, không ghi thì theo bậc đang có; back: màn quay về
  init({ id = CHAMPIONS[0].id, kind = 'ultimate', evo = evoOf(id), back = 'Collection' } = {}) { this.show = { id, kind, evo, back }; trimSkins(this, id); }
  preload() { queueUltimate(this, this.show.id); queueSkin(this, this.show.id, this.show.evo); queueGod(this, this.show.id, this.show.evo); }

  create() {
    const { id, kind, evo, back } = this.show;
    const c = championById(id), skill = kind === 'ultimate' ? ultimateOf(c, evo) : c[kind], at = CHAMPIONS.indexOf(c), go = (next) => this.scene.restart({ id, kind, evo, back, ...next });
    music('home');
    backdrop(this, 'bg-battle');
    this.engine = new CombatEngine(...teams(id, evo), championById);
    for (const u of this.engine.team('ally')) if (u.champ.id !== id) u.hp = Math.round(u.hp / 2);
    this.views = new Map(this.engine.units.map((u) => [u.uid, new UnitView(this, u)]));
    for (const u of this.engine.units) this.views.get(u.uid).apply(this.engine.snapshot(u));

    const top = (o) => o.setDepth(2500);
    this.add.rectangle(0, TOP, SIZE.w, 92 + HEAD - TOP, COLOR.ink, 0.88).setOrigin(0).setDepth(2400);
    if (FOOT) this.add.rectangle(0, 1176 + FOOT, SIZE.w, 104, COLOR.ink, 0.94).setOrigin(0).setDepth(2400); // máy dài: nền tối cho hàng nút
    top(this.add.text(20, HEAD, c.name, FONT.title(38)));
    top(this.add.text(22, 58 + HEAD, `${c.title}, phái ${sectOf(c).name}`, FONT.text(20, '#d8b478', true)));
    [[-1, 'Trước', 528], [1, 'Sau', 646]].forEach(([step, label, x]) => top(button(this, x, 46 + HEAD, label, () => go({ id: CHAMPIONS[(at + step + CHAMPIONS.length) % CHAMPIONS.length].id }), { w: 108, h: 58, size: 26 })));
    panel(this, 12, 1022 + FOOT, 696, 154, { alpha: 0.95 }).setDepth(2400);
    const skillName = top(this.add.text(34, 1030 + FOOT, skill.name, FONT.title(34, '#ffd27a')));
    skillName.setScale(Math.min(1, 440 / skillName.width));
    top(this.add.text(34, 1084 + FOOT, skill.text, { ...FONT.text(22), wordWrap: { width: 652 } }));
    // Chạm lại vào chiêu đang chọn là diễn lại
    const tier = EVOLUTION[evo], own = evoOf(id);
    top(button(this, 590, 1056 + FOOT, evo ? `Bậc ${evo}` : 'Chưa tiến hóa', () => go({ evo: (evo + 1) % (MAX_EVO + 1) }), { w: 206, h: 50, size: 23 })).label.setColor(tier.css);
    top(this.add.text(700, 112 + HEAD, evo === own ? tier.name : `Xem thử: ${tier.name}`, FONT.text(22, tier.css, true)).setOrigin(1, 0.5).setStroke('#14090c', 5));
    KINDS.forEach(([k, label], i) => top(button(this, 97 + i * 175, 1228 + FOOT, label, () => go({ kind: k }), { w: 168, h: 72, size: 25, primary: k === kind })));
    top(button(this, 622, 1228 + FOOT, 'Trở Lại', () => this.scene.start(back, { id }), { w: 168, h: 72, size: 25 }));
    lens(this);
    this.cast(kind, skill);
  }

  async cast(kind, skill) {
    const u = this.engine.units[0];
    await wait(this, 350);
    const results = this.engine.runSkill(u, u.champ[kind]);
    await playSkill(this, this.views, u, { t: 'skill', uid: u.uid, kind, name: skill.name, results, snap: this.engine.snapshot(u) });
  }
}
