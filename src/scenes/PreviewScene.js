// Xem thử chiêu: dựng một sân tập với vài tướng đứng sẵn, rồi cho tướng được chọn tung chiêu thật.
// Mỗi lần đổi chiêu hoặc đổi tướng thì dựng lại cả màn, nên không phải dọn dẹp gì.
import Phaser from 'phaser';
import { COLOR, FONT, SIZE, frame, FOOT, HEAD, TOP } from '../config.js';
import { CombatEngine } from '../combat/CombatEngine.js';
import { CHAMPIONS, championById } from '../champions/champions.js';
import { duoOf, mateOf } from '../champions/duos.js';
import { FUSE, FUSIONS } from '../champions/fusions.js';
import { sectOf } from '../champions/sects.js';
import { ultimateOf } from '../champions/awakened.js';
import { EVOLUTION, MAX_EVO } from '../champions/evolution.js';
import { queueDuos, queueFusions, queueGod, queueSkin, queueUltimate, trimSkins } from '../components/skin.js';
import { evoOf } from '../progress/save.js';
import { UnitView } from '../components/UnitView.js';
import { backdrop, button, panel } from '../components/ui.js';
import { playSkill } from '../animations/battleAnimations.js';
import { fuseShow } from '../animations/fusionShow.js';
import { wait } from '../animations/fx.js';
import { lens } from '../animations/camera.js';
import { music } from '../audio/sound.js';

const KINDS = [['basic', 'Thường'], ['active', 'Chủ Động'], ['ultimate', 'Tuyệt Kỹ'], ['duo', 'Hợp Kích'], ['fuse', 'Hợp Thể']];

// Tướng tập chung sân. Đồng đội chỉ còn nửa máu để thấy chiêu hồi, địch thì máu dày để không gục
function teams(id, evo) {
  const me = championById(id), mate = championById(mateOf(id)), pick = (row, n) => CHAMPIONS.filter((c) => c.id !== id && c !== mate && c.row === row).slice(0, n);
  const side = (front, back, hp) => [...front.map((c, i) => [c, 'front', [0, 2, 1][i]]), ...back.map((c, i) => [c, 'back', [0, 2, 1][i]])].map(([c, row, lane]) => ({ id: c.id, row, lane, stats: { ...c.stats, hp: c.stats.hp * hp } }));
  const row = me.row === 'front' ? 'back' : 'front'; // bạn hợp kích đứng ngay trước hoặc sau lưng
  return [[{ id, row: me.row, lane: 1, evo }, { id: mate.id, row, lane: 1, evo }, ...side(pick('front', 2), pick('back', 2), 1).map((s, i) => ({ ...s, lane: i % 2 ? 2 : 0 }))], side(pick('front', 3), pick('back', 2), 4)];
}

export class PreviewScene extends Phaser.Scene {
  constructor() { super(frame('Preview')); this.tight = true; }

  // evo: bậc tiến hóa muốn xem, không ghi thì theo bậc đang có; back: màn quay về
  init({ id = CHAMPIONS[0].id, kind = 'ultimate', evo = evoOf(id), back = 'Collection' } = {}) { this.show = { id, kind, evo: kind === 'fuse' ? MAX_EVO : evo, back }; // hợp thể chỉ có ở bậc cuối
    trimSkins(this, id, mateOf(id)); }
  preload() {
    const { id, evo } = this.show, pair = [id, mateOf(id)];
    queueUltimate(this, ...pair); queueSkin(this, id, evo); queueSkin(this, pair[1], evo); queueGod(this, id, evo); queueDuos(this, pair);
    if (this.show.kind === 'fuse') queueFusions(this, [FUSIONS[duoOf(id).id]]);
  }

  create() {
    const { id, kind, evo, back } = this.show;
    const c = championById(id), form = FUSIONS[duoOf(id).id], skill = kind === 'fuse' ? { name: `${form.name}: ${form.ultimate.name}`, text: `${form.ultimate.text} Cần cả hai Phong Thánh, đeo thần binh, đã hợp kích trong trận, một người đầy nộ, không ai bị khống chế. Từ hiệp ${FUSE.from}, mỗi cặp một lần.` } : kind === 'duo' ? duoOf(id) : kind === 'ultimate' ? ultimateOf(c, evo) : c[kind], at = CHAMPIONS.indexOf(c), go = (next) => this.scene.restart({ id, kind, evo, back, ...next });
    music('home');
    backdrop(this, 'bg-battle');
    this.engine = new CombatEngine(...teams(id, evo), championById);
    for (const u of this.engine.team('ally')) if (![id, mateOf(id)].includes(u.champ.id)) u.hp = Math.round(u.hp / 2);
    this.views = new Map(this.engine.units.map((u) => [u.uid, new UnitView(this, u)]));
    for (const u of this.engine.units) this.views.get(u.uid).apply(this.engine.snapshot(u));

    const top = (o) => o.setDepth(2500);
    this.add.rectangle(0, TOP, SIZE.w, 92 + HEAD - TOP, COLOR.ink, 0.88).setOrigin(0).setDepth(2400);
    if (FOOT) this.add.rectangle(0, 1176 + FOOT, SIZE.w, 104, COLOR.ink, 0.94).setOrigin(0).setDepth(2400); // máy dài: nền tối cho hàng nút
    top(this.add.text(20, HEAD, c.name, FONT.title(38)));
    top(this.add.text(22, 58 + HEAD, `${c.title}, phái ${sectOf(c).name}`, FONT.text(20, '#d8b478', true)));
    [[-1, 'Trước', 528], [1, 'Sau', 646]].forEach(([step, label, x]) => top(button(this, x, 46 + HEAD, label, () => go({ id: CHAMPIONS[(at + step + CHAMPIONS.length) % CHAMPIONS.length].id }), { w: 108, h: 58, size: 26 })));
    panel(this, 12, 1022 + FOOT, 696, 154, { alpha: 0.95 }).setDepth(2400);
    const skillName = top(this.add.text(34, 1030 + FOOT, kind === 'duo' ? `${skill.name}, cùng ${championById(mateOf(id)).short ?? championById(mateOf(id)).name}` : skill.name, FONT.title(34, '#ffd27a')));
    skillName.setScale(Math.min(1, 440 / skillName.width));
    top(this.add.text(34, 1084 + FOOT, skill.text, { ...FONT.text(kind === 'fuse' ? 19 : 22), wordWrap: { width: 652 } }));
    // Chạm lại vào chiêu đang chọn là diễn lại
    const tier = EVOLUTION[evo], own = evoOf(id);
    top(button(this, 590, 1056 + FOOT, evo ? `Bậc ${evo}` : 'Chưa tiến hóa', () => go({ evo: (evo + 1) % (MAX_EVO + 1), ...(kind === 'fuse' && { kind: 'duo' }) }), { w: 206, h: 50, size: 23 })).label.setColor(tier.css);
    top(this.add.text(360, 130 + HEAD, evo === own ? tier.name : `Xem thử: ${tier.name}`, FONT.text(22, tier.css, true)).setOrigin(0.5).setStroke('#14090c', 5));
    KINDS.forEach(([k, label], i) => top(button(this, 64 + i * 118.4, 1228 + FOOT, label, () => go({ kind: k }), { w: 114, h: 72, size: 20, primary: k === kind })));
    top(button(this, 656, 1228 + FOOT, 'Trở Lại', () => this.scene.start(back, { id }), { w: 114, h: 72, size: 20 }));
    lens(this);
    this.cast(kind, skill);
  }

  async cast(kind, skill) {
    const u = this.engine.units[0];
    await wait(this, 350);
    if (kind === 'fuse') { // nhập thể rồi tung luôn tuyệt kỹ
      const mate = this.engine.units[1], ev = this.engine.merge(u, { mate, d: duoOf(u.champ.id) });
      await fuseShow(this, { me: this.views.get(u.uid), ev, swap: () => {
        const view = new UnitView(this, u); this.views.get(u.uid).leave(); this.views.get(mate.uid).leave(); this.views.set(u.uid, view); view.apply(ev.snap);
        return view;
      } });
      kind = 'ultimate'; skill = u.champ.ultimate; await wait(this, 300);
    }
    // Ghép thẳng hai người: engine.duo() theo luật trận, hiệp đầu chưa cho hợp kích nên ở sân tập sẽ không có gì
    const pair = kind === 'duo' && { mate: this.engine.units[1], d: skill }, results = pair ? this.engine.runSkill(u, this.engine.joint(u, pair), 1) : this.engine.runSkill(u, u.champ[kind]);
    await playSkill(this, this.views, u, { t: 'skill', ...(pair && { duo: skill.id, mate: pair.mate.uid }), uid: u.uid, kind, name: skill.name, results, snap: this.engine.snapshot(u) });
  }
}
