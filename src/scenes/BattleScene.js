// Trận đấu: hỏi Combat Engine lượt kế tiếp, rồi nhờ battleAnimations diễn lại.
// Mở bằng scene.start('Battle', {}) để đi ải, { mode: 'boss' } để săn Boss, { mode: 'arena', rival } để đấu trường, { mode: 'invade' } để đánh Ma Giáo.
import Phaser from 'phaser';
import { COLOR, FONT, SIZE, frame, FOOT, HEAD, TOP } from '../config.js';
import { CombatEngine } from '../combat/CombatEngine.js';
import { championById } from '../champions/champions.js';
import { fighterById } from '../champions/boss.js';
import { fusionsIn } from '../champions/fusions.js';
import { STATUS } from '../effects/statusEffects.js';
import { STAGES } from '../progress/stages.js';
import { save, store, allySlots, enemySlots, finishStage } from '../progress/save.js';
import { BOSS_ROUNDS, INVADE_ROUNDS, LAYERS, RANKS, bossHp, bossSlots, enterBoss, enterInvade, finishArena, finishBoss, finishInvade, invadeSlots, invadeState, layerMark, layersBroken, rankAt, rivals } from '../progress/modes.js';
import { itemName, ITEMS, RARITY } from '../progress/items.js';
import { BossView, queueBoss } from '../components/BossView.js';
import { DemonView, queueDemon } from '../components/DemonView.js';
import { FLOORS, enterTower, finishTower, floorOf, towerAllies, towerState, woundAllies } from '../progress/tower.js';
import { CHAIN, shout } from '../components/banner.js';
import { itemBox } from '../components/heroPicker.js';
import { queueDuos, queueFusions, queueGod, queueSkin, queueUltimate, trimSkins } from '../components/skin.js';
import { UnitView } from '../components/UnitView.js';
import { card } from '../components/Card.js';
import { backdrop, button, embers, notice, panel, portrait, soundButton } from '../components/ui.js';
import { playDot, playPassive, playSkill, floatText } from '../animations/battleAnimations.js';
import { fuseShow } from '../animations/fusionShow.js';
import { wait } from '../animations/fx.js';
import { lens } from '../animations/camera.js';
import { music, play } from '../audio/sound.js';

export class BattleScene extends Phaser.Scene {
  constructor() { super(frame('Battle')); }

  // Địch đã tiến hóa thì nạp hình bậc của chúng trước khi vào trận
  init({ mode = 'stage', rival = 0 } = {}) {
    this.sys.settings.data = {}; // lần sau vào trận mà không nói gì thì là đi ải
    this.stage = save.stage; this.mode = mode; this.over = this.sure = false; this.chain = { side: null, n: 0 }; this.counted = new Set();
    this.rival = mode === 'arena' ? rivals()[rival] : null;
    if (mode === 'invade') { const st = invadeState(); this.foes = invadeSlots(st); this.raid = { force: st.force, before: layerMark(st.force, LAYERS) - this.foes[0].stats.hp }; }
    else if (mode === 'tower') { const st = towerState(); this.floor = floorOf(Math.min(FLOORS, st.floor + 1), st); this.foes = this.floor.foes; }
    else this.foes = mode === 'boss' ? bossSlots(save.boss.level) : this.rival?.slots ?? enemySlots(this.stage);
    trimSkins(this, ...this.foes.map((x) => x.id).filter(championById));
  }
  preload() {
    const all = this.foes.filter((x) => championById(x.id)), foes = all.filter((x) => x.evo);
    if (this.mode === 'boss') queueBoss(this);
    if (this.mode === 'invade') queueDemon(this);
    queueUltimate(this, ...allySlots().map((x) => x.id), ...all.map((x) => x.id));
    for (const { id, evo } of [...allySlots(), ...foes]) queueGod(this, id, evo);
    queueDuos(this, allySlots().map((x) => x.id)); queueDuos(this, all.map((x) => x.id));
    queueFusions(this, [...fusionsIn(allySlots()), ...fusionsIn(this.foes)]);
    if (foes.length || this.load.list.size) this.add.text(360, 640, 'Đang vào trận', FONT.title(40)).setOrigin(0.5);
    for (const { id, evo } of foes) queueSkin(this, id, evo);
  }

  create() {
    music('battle');
    const boss = this.mode === 'boss', demon = this.mode === 'invade', title = boss ? 'Săn Boss' : demon ? 'Ma Giáo Xâm Lấn' : this.floor ? `Đại Hội tầng ${this.floor.f}` : this.rival ? `Đấu với ${this.rival.name}` : STAGES[this.stage].name;
    if (boss) { this.level = save.boss.level; this.paid = enterBoss(); }
    if (demon) { this.paid = enterInvade(); this.layers = layersBroken(this.raid.force, this.raid.before); }
    if (this.mode !== 'tower') this.floor = null;
    else this.paid = enterTower();
    this.limit = boss ? BOSS_ROUNDS : demon ? INVADE_ROUNDS : this.floor?.rounds ?? 0; // số hiệp tối đa, 0: theo luật thường
    backdrop(this, boss ? 'bg-boss' : 'bg-battle').setTint(boss ? 0xffffff : demon ? 0x8a3440 : this.floor ? 0xe0c89a : this.rival ? 0xc8d4ff : STAGES[this.stage].tint ?? 0xffffff);
    embers(this, { x: 0, y: 1020 + FOOT, w: 720 }, 200);
    this.engine = new CombatEngine(this.floor ? towerAllies(this.floor) : allySlots(), this.foes, fighterById, Math.random, this.limit ? { rounds: this.limit } : {});
    if (this.floor && this.paid) woundAllies(this.engine); // tháp sinh tồn: vào trận với máu còn lại trong tuần
    this.views = new Map(this.engine.units.map((u) => [u.uid, u.champ.id === 'huyetma' ? new DemonView(this, u, this.raid) : u.champ.boss ? new BossView(this, u, this.level) : new UnitView(this, u, this.mode === 'stage')]));
    this.heads = boss ? 9 : 0;

    this.add.rectangle(0, TOP, SIZE.w, 92 + HEAD - TOP, COLOR.ink, 0.88).setOrigin(0).setDepth(2400);
    if (FOOT) this.add.rectangle(0, 1176 + FOOT, SIZE.w, 104, COLOR.ink, 0.94).setOrigin(0).setDepth(2400); // máy dài: nền tối cho hàng nút
    this.add.text(20, 2 + HEAD, title, FONT.title(28)).setDepth(2500);
    this.roundText = this.add.text(22, 50 + HEAD, this.limit ? `Hiệp 1/${this.limit}` : 'Hiệp 1', FONT.text(22, '#d8b478', true)).setDepth(2500);
    this.order = this.add.container(0, 46 + HEAD).setDepth(2500);
    this.frames = [panel(this, 12, 1116 + FOOT, 696, 60, { alpha: 0.92 }), panel(this, 12, 1022 + FOOT, 696, 154, { alpha: 0.92 })].map((p) => p.setDepth(2400));
    this.lines = [];
    this.logText = this.add.text(34, 1032 + FOOT, '', { ...FONT.text(19), wordWrap: { width: 652 } }).setDepth(2500);
    this.onStage(false);

    this.speedButton = button(this, 130, 1228 + FOOT, '', () => { save.speed = (save.speed % 3) + 1; store(); this.applySpeed(); }, { w: 222, h: 72, size: 28 }).setDepth(2500);
    soundButton(this, 360, 1228 + FOOT, { w: 222, h: 72, size: 28 }).setDepth(2500);
    this.leaveButton = button(this, 590, 1228 + FOOT, { stage: 'Rời Trận', tower: 'Nhận Thua', boss: 'Thu Quân', invade: 'Thu Quân', arena: 'Nhận Thua' }[this.mode], () => this.leave(), { w: 222, h: 72, size: 28 }).setDepth(2500);
    this.applySpeed(); lens(this);
    this.cameras.main.fadeIn(350, 13, 7, 8);
    this.run();
  }

  // Boss và đấu trường: rời giữa chừng là kết thúc trận, nên phải bấm hai lần
  leave() {
    if (this.mode === 'stage') return this.scene.start('Home');
    if (this.over) return;
    if (this.sure) { this.engine.winner ??= 'enemy'; return this.showResult(this.engine.winner === 'ally'); }
    const { label } = this.leaveButton, old = label.text;
    this.sure = true; label.setText('Chắc Chưa?');
    notice(this, this.floor ? 'Bấm lần nữa để nhận thua, mất một lượt thua của tuần.' : this.limit ? 'Bấm lần nữa để thu quân, nhận quà theo sát thương.' : 'Bấm lần nữa để nhận thua.');
    this.time.delayedCall(2600 * this.speed, () => { this.sure = false; label.setText(old); });
  }

  applySpeed() {
    this.speed = save.speed; // máy quay cần biết để trả lại đúng tốc độ sau khi khựng hình
    this.tweens.timeScale = save.speed;
    this.time.timeScale = save.speed;
    this.speedButton.label.setText(`Tốc độ x${save.speed}`);
  }

  // Nhật ký: bỏ dòng cũ khi đầy khung
  log(line) {
    this.lines.push(line);
    if (this.lines.length > 6) this.lines.shift();
    this.showLog();
  }
  showLog() {
    const max = this.staged ? 136 : 52;
    let from = 0;
    do this.logText.setText(this.lines.slice(from)); while (this.logText.height > max && ++from < this.lines.length);
    // Một dòng thôi mà vẫn dài quá khung thì cắt bớt đuôi
    for (let words = (this.lines.at(-1) ?? '').split(' '); this.logText.height > max && words.length > 1;) { words = words.slice(0, -2); this.logText.setText(`${words.join(' ')}...`); }
  }
  // Khung nhật ký bình thường thấp để nhường chỗ cho bài; khi diễn tuyệt kỹ thì cao lên, che chân cảnh
  onStage(on) {
    this.staged = on;
    this.frames.forEach((p, i) => p.setVisible(on === !!i));
    this.logText.setY((on ? 1032 : 1121) + FOOT);
    this.showLog();
  }

  drawOrder(currentUid) {
    this.order.removeAll(true);
    [currentUid, ...this.engine.upcoming(6)].forEach((uid, i) => {
      const u = this.engine.unit(uid);
      this.order.add(portrait(this, i ? 302 + i * 56 : 290, 0, u.champ.id, i ? 46 : 66, u.side === 'ally' ? COLOR.hpAlly : COLOR.redLight, u.evo));
    });
  }

  describe(results) {
    const parts = results.map((r) => {
      const who = this.engine.unit(r.uid).champ.name;
      if (r.kind === 'immune') return `${who} miễn nhiễm ${STATUS[r.id].name}`;
      if (r.kind === 'damage') return `${who} -${r.amount}${r.blocked ? ` (khiên đỡ ${r.blocked})` : ''}${r.crit ? ' chí mạng' : ''}${r.dead ? ', gục ngã' : ''}`;
      switch (r.kind) {
        case 'heal': return `${who} +${r.amount}`;
        case 'reflect': return `${who} bị ${r.counter ? r.counter.toLowerCase() : 'phản'} -${r.amount}${r.dead ? ', gục ngã' : ''}`;
        case 'shield': return `${who} có khiên ${r.amount}`;
        case 'cleanse': return `${who} được giải ${STATUS[r.id].name}`;
        case 'energy': return `${who} ${r.amount > 0 ? '+' : ''}${r.amount} năng lượng`;
        case 'revive': return `${who} sống lại từ tro`;
        case 'dodge': return `${who} né được`;
        case 'ready': return `${who} hồi chiêu`;
        case 'extraTurn': return `${who} đi ngay`;
        case 'move': return `${who} ra hàng ${r.row === 'front' ? 'trước' : 'sau'}`;
        default: return `${who} ${STATUS[r.id].name}`;
      }
    });
    const shown = parts.slice(0, 4).join('; ');
    return parts.length > 4 ? `${shown}; ...` : shown || 'không trúng ai';
  }

  async play(ev) {
    const unit = ev.uid && this.engine.unit(ev.uid);
    const name = unit && (unit.side === 'ally' || this.mode !== 'stage' ? unit.champ.name : `Bóng ${unit.champ.name}`);
    switch (ev.t) {
      case 'round': this.roundText.setText(`Hiệp ${ev.n}${this.limit ? `/${this.limit}` : ''}`); break;
      case 'turn': this.drawOrder(ev.uid); break;
      case 'fuse': this.log(`Hợp Thể! ${ev.name} giáng thế`); this.drawOrder(ev.uid); await this.fuse(ev); break;
      case 'passive': this.log(`${name} [${ev.name}]: ${this.describe(ev.results)}`); await playPassive(this, this.views, ev); break;
      case 'skill': this.log(`${name}${ev.mate ? ` và ${this.engine.unit(ev.mate).champ.name}` : ''} dùng ${ev.name}: ${this.describe(ev.results)}`); await playSkill(this, this.views, unit, ev); break;
      case 'dot': this.log(`${name} bị ${STATUS[ev.id].name}, mất ${ev.amount} máu`); await playDot(this, this.views, ev); break;
      case 'skip': this.log(`${name} mất lượt`); play('stun'); floatText(this, this.views.get(ev.uid), 'Mất lượt', STATUS.stun.color, 26); await wait(this, 450); break;
      case 'state': this.views.get(ev.snap.uid).apply(ev.snap); break;
      case 'end': await wait(this, this.limit && ev.winner === 'ally' ? 900 : 500); this.showResult(ev.winner === 'ally'); break;
    }
    if (ev.t !== 'end') await this.cheer(ev, unit);
  }

  async fuse(ev) {
    await fuseShow(this, { me: this.views.get(ev.uid), ev, swap: () => {
      const old = this.views.get(ev.uid), view = new UnitView(this, this.engine.unit(ev.uid), this.mode === 'stage');
      old.leave(); this.views.get(ev.mate).leave(); this.views.set(ev.uid, view); view.apply(ev.snap);
      return view;
    } });
  }

  // Liên Sát: một bên hạ địch liên tiếp mà chưa mất ai. Trảm Thủ: Boss rụng thêm đầu
  async cheer(ev, unit) {
    if (this.over) return;
    if (this.mode === 'invade') { // Phá Tầng: ma công vỡ thêm một tầng
      const n = this.views.get(this.engine.units.find((u) => u.champ.boss).uid).broken;
      if (n <= this.layers) return;
      this.layers = n;
      await wait(this, n < LAYERS ? 350 : 1500);
      return shout(this, n < LAYERS ? 'Phá Tầng' : 'Diệt Ma', n < LAYERS ? `Ma công tầng ${n} đã vỡ` : 'Mười tầng ma công tan nát', { power: n < LAYERS ? Math.min(5, 1 + Math.ceil(n / 2)) : 6, y: n < LAYERS ? 620 : 500, tint: [0xff1a3a, 0xffd0d4] });
    }
    if (this.mode === 'boss') {
      const left = this.engine.heads(this.engine.units.find((u) => u.champ.boss)), cut = 9 - left;
      if (left >= this.heads) return;
      this.heads = left;
      await wait(this, left ? 350 : 1500);
      return shout(this, left ? 'Trảm Thủ' : 'Đồ Long', left ? `Chém được ${cut} trên 9 đầu` : 'Chín đầu đều rụng', { power: left ? Math.min(5, 1 + Math.ceil(cut / 2)) : 6, y: left ? 620 : 500, tint: left ? undefined : [0xff6a1a, 0xfff0b0] });
    }
    const fell = ev.t === 'dot' ? [ev.uid] : [...new Set((ev.results ?? []).map((r) => r.uid))];
    for (const uid of fell) {
      const { side, alive } = this.engine.unit(uid);
      if (alive || this.counted.has(uid)) continue;
      this.counted.add(uid);
      const by = side === 'ally' ? 'enemy' : 'ally';
      this.chain = { side: by, n: this.chain.side === by ? this.chain.n + 1 : 1, shown: false };
    }
    const { side, n, shown } = this.chain;
    if (n < 2 || shown) return;
    this.chain.shown = true;
    const who = unit?.side === side ? unit.champ.name : side === 'ally' ? 'Đội ta' : 'Đội địch', wiped = n >= 6;
    await shout(this, CHAIN[Math.min(6, n)], wiped ? `${who} quét sạch sân đấu` : `${who} hạ kẻ địch thứ ${n}`, { power: Math.min(6, n), tint: side === 'enemy' ? [0x7a1a2a, 0xd88a90] : undefined });
  }

  // Khi rời màn, Phaser hủy mọi tween và đồng hồ nên vòng lặp này tự dừng
  async run() {
    this.drawOrder(this.engine.upcoming(1)[0]);
    await wait(this, 600);
    for (const ev of this.engine.start()) await this.play(ev);
    while (!this.engine.winner) for (const ev of this.engine.nextTurn()) { if (this.over) return; await this.play(ev); }
  }

  showResult(win) {
    if (this.over) return;
    this.over = true;
    music(null);
    play(win ? 'win' : 'lose');
    if (this.mode === 'boss') return this.bossResult(win);
    if (this.mode === 'invade') return this.invadeResult(win);
    if (this.mode === 'arena') return this.arenaResult(win);
    if (this.mode === 'tower') return this.towerResult(win);
    const got = finishStage(this.stage, win);
    this.board({
      title: win ? 'Chiến Thắng' : 'Thất Bại', win, got, line: got.end ?? (win ? 'Bóng tro đã tan.' : 'Lửa lụi dần. Đổi đội hình rồi thử lại nhé.'), loot: got.item ? [got] : [], recruits: got.recruits, notes: got.souls.map((id) => [`${championById(id).name} đã có, nhận 1 Hồn Tướng`, '#d8b0ff']),
      main: [save.stage !== this.stage ? 'Ải Tiếp Theo' : 'Đấu Lại', () => this.scene.restart({})], left: ['Xếp Đội', () => this.scene.start('Formation', {})],
    });
  }

  bossResult(win) {
    const b = this.engine.units.find((u) => u.champ.boss), damage = b.champ.stats.hp - b.hp, got = finishBoss(this.level, damage, win, this.paid);
    this.board({
      title: win ? 'Đồ Long' : 'Thu Quân', win: win || got.heads > 0, got, loot: got.loot,
      line: `${damage.toLocaleString('vi-VN')} sát thương, chém ${9 - this.engine.heads(b)} trên 9 đầu`,
      notes: [got.record && ['Kỷ lục mới!', '#ffd27a'], got.unlocked && [`Mở Boss cấp ${save.boss.best}`, '#ff9a6a'], !got.paid && ['Trận đánh thử, không có quà', '#b89c78']].filter(Boolean),
      main: ['Về Hang Rồng', () => this.scene.start('Boss')], left: ['Xếp Đội', () => this.scene.start('Formation', { back: 'Boss' })],
    });
  }

  invadeResult(win) {
    const b = this.engine.units.find((u) => u.champ.boss), damage = b.champ.stats.hp - b.hp, got = finishInvade(damage, this.paid), total = layersBroken(this.raid.force, this.raid.before + damage);
    this.board({
      title: win ? 'Diệt Ma' : 'Thu Quân', win: win || got.layers.length > 0, got, loot: got.loot,
      line: `${damage.toLocaleString('vi-VN')} sát thương, ma công đã vỡ ${total}/${LAYERS} tầng`,
      notes: [got.layers.length && [`Phá tầng ${got.layers.join(', ')}, nhận quà tầng`, '#ff9aa4'], got.record && ['Kỷ lục mới trong đợt!', '#ffd27a'], !got.paid && ['Trận đánh thử, không tính sát thương', '#b89c78']].filter(Boolean),
      main: ['Về Ma Giáo', () => this.scene.start('Invade')], left: ['Xếp Đội', () => this.scene.start('Formation', { back: 'Invade' })],
    });
  }

  towerResult(win) {
    const f = this.floor.f, got = finishTower(f, win, this.engine, this.paid), top = f >= FLOORS, pick = win && got.paid && f < FLOORS;
    this.board({
      title: win ? (top && got.first ? 'Đăng Đỉnh' : `Qua Tầng ${f}`) : 'Bại Trận', win, got, loot: got.loot,
      line: win ? (got.first ? `Võ Lâm Đại Hội, luật ${this.floor.name}` : 'Tầng đã qua, đánh lại không có quà') : `Luật ${this.floor.name}: ${this.floor.text}`,
      notes: [...got.souls.map((id) => [`Nhận 1 Hồn Tướng của ${championById(id).name}`, '#d8b0ff']), got.fallen?.length && [`${got.fallen.map((id) => championById(id).name).join(', ')} gục, nghỉ tới hết tuần`, '#ff8a7a'], !win && got.paid && [got.lives ? `Mất một lượt thua, còn ${got.lives}` : 'Hết lượt thua, tuần này dừng ở đây', '#ff9a6a'], !got.paid && ['Đánh luyện tay, không tính gì', '#b89c78']].filter(Boolean),
      main: [pick ? 'Chọn Bí Kíp' : 'Về Đại Hội', () => this.scene.start('Tower')], left: ['Xếp Đội', () => this.scene.start('Formation', { back: 'Tower' })],
    });
  }

  arenaResult(win) {
    const got = finishArena(this.rival, win), rank = RANKS[rankAt(save.arena.cups)];
    this.board({
      title: win ? 'Chiến Thắng' : 'Bại Trận', win, got, loot: got.loot, line: `${got.cups > 0 ? '+' : ''}${got.cups} cúp, hiện có ${save.arena.cups}`,
      notes: [got.promoted ? [`Thăng hạng ${rank.name}, rương ${got.chest.toLocaleString('vi-VN')} vàng`, rank.css] : [`Hạng ${rank.name}`, rank.css], win && got.streak > 1 && [`Thắng liền ${got.streak} trận`, '#ffd27a']].filter(Boolean),
      main: ['Đối Thủ Khác', () => this.scene.start('Arena')], left: ['Xếp Đội', () => this.scene.start('Formation', { back: 'Arena' })],
    });
  }

  // Bảng kết quả. notes: [chữ, màu]; loot: [{ item, sold }]; main, left: [nhãn, việc làm]
  board({ title, line, win, got, notes = [], loot = [], recruits = [], main, left }) {
    const step = loot.length > 1 ? 76 : 92, h = 440 + notes.length * 34 + loot.length * step + (recruits.length ? 220 : 0), top = -h / 2, box = this.add.container(360, 600).setDepth(4100).setScale(0.7).setAlpha(0);
    const text = (y, value, style) => { const t = this.add.text(0, y, value, style).setOrigin(0.5); t.setScale(Math.min(1, 570 / t.width)); box.add(t); return t; };
    this.add.rectangle(0, TOP, SIZE.w, SIZE.h, 0x0d0708, 0.78).setOrigin(0).setDepth(4000).setInteractive();
    box.add(panel(this, -310, top, 620, h, { alpha: 1 }));
    text(top + 70, title, FONT.title(80, win ? '#ffd27a' : '#c4705c'));
    text(top + 138, line, FONT.text(24));
    text(top + 178, `Vàng +${got.gold.toLocaleString('vi-VN')}    Kinh nghiệm +${got.xp.toLocaleString('vi-VN')}${got.jade ? `    Ngọc Linh +${got.jade}` : ''}${got.levels ? `    Lên cấp ${save.level}!` : ''}`, FONT.text(24, '#ffd98a', true));
    let y = top + 200;
    for (const [value, color] of notes) { text(y + 18, value, FONT.text(24, color, true)); y += 34; }
    for (const { item, sold } of loot) {
      const { hero } = ITEMS[item.base], label = sold ? `Túi đầy, đổi ${itemName(item)} lấy ${sold} vàng` : `Nhặt được ${itemName(item)} (${hero ? `thần binh của ${championById(hero).name}` : RARITY[item.rarity].name})`;
      const t = this.add.text(38, y + step / 2, label, FONT.text(23, RARITY[item.rarity].css, true)).setOrigin(0.5);
      t.setScale(Math.min(1, 490 / t.width));
      box.add([t, itemBox(this, 38 - t.displayWidth / 2 - 46, y + step / 2, step - 22, item)]);
      y += step;
    }
    if (recruits.length) {
      const list = recruits.map(championById);
      text(y + 28, `${new Intl.ListFormat('vi').format(list.map((c) => c.short ?? c.name))} gia nhập đội`, FONT.title(34));
      box.add(list.map((c, i) => card(this, (i - (list.length - 1) / 2) * 164, y + 138, c, 130)));
    }
    box.add([
      button(this, 0, -top - 148, main[0], main[1], { w: 420, h: 78, size: 36, primary: true }),
      button(this, -108, -top - 58, left[0], left[1], { w: 204, h: 68, size: 28 }),
      button(this, 108, -top - 58, 'Về Thành', () => this.scene.start('Home'), { w: 204, h: 68, size: 28 }),
    ]);
    this.tweens.add({ targets: box, scale: 1, alpha: 1, duration: 260, ease: 'Back.out' });
  }
}
