// Luật chiến đấu. Không biết gì về Phaser: mỗi lần gọi nextTurn() trả về danh sách sự kiện
// để BattleScene diễn lại. Nhờ vậy có thể kiểm tra luật bằng "npm test" mà không cần mở game.
import { STATUS } from '../effects/statusEffects.js';
import { EVOLUTION, MAX_EVO } from '../champions/evolution.js';
import { ultimateOf } from '../champions/awakened.js';
import { SECTS, sectOf } from '../champions/sects.js';
import { RELICS } from '../champions/relics.js';
import { DUO_ENERGY, DUO_FROM, DUO_REST, duoOf } from '../champions/duos.js';
import { FUSE, FUSIONS } from '../champions/fusions.js';

// Chỉ số phụ do trang bị mang lại, ý nghĩa từng mục ở progress/items.js. relic: đang cầm thần binh
const NO_GEAR = { crit: 0, critPower: 0, reflect: 0, lifesteal: 0, taken: 1, energy: 0, turnEnergy: 0, execute: null, relic: false };

// Nộ: startEnergy lúc vào trận, basicEnergy / activeEnergy sau mỗi đòn, hitEnergy mỗi lần trúng đòn
export const RULES = { maxEnergy: 100, startEnergy: 25, basicEnergy: 35, activeEnergy: 30, hitEnergy: 15, critChance: 0.1, critPower: 1.5, maxRounds: 40 };

// Chiêu của người hợp thể: loại đòn theo người dẫn
const typed = (skill, s) => ({ ...skill, effects: skill.effects.map((fx) => (fx.kind === 'damage' ? { ...fx, type: s.mag > s.atk ? 'magic' : 'phys' } : fx)) });

export class CombatEngine {
  // rounds: hết bấy nhiêu hiệp mà địch còn đứng thì thua
  constructor(allies, enemies, findChampion, rng = Math.random, { rounds = RULES.maxRounds } = {}) {
    this.rng = rng;
    this.rounds = rounds;
    this.round = 0;
    this.queue = [];
    this.winner = null;
    this.fused = {}; // đội nào đã hợp thể
    this.duoNext = {}; // cặp nào, hiệp mấy thì hợp kích lại được
    this.fallen = 0; // số người đã gục mà nội tại 'death' đã tính
    const build = (side) => (slot) => {
      const base = findChampion(slot.id), k = slot.scale ?? 1, s = base.stats, gear = { ...NO_GEAR, ...slot.gear }, relic = gear.relic ? RELICS[slot.id] : null;
      const champ = { ...base, passive: { ...base.passive, ...relic?.passive }, ultimate: ultimateOf(base, slot.evo), stats: slot.stats ?? { ...s, hp: Math.round(s.hp * k), atk: Math.round(s.atk * k), mag: Math.round(s.mag * k) } };
      return { uid: `${side}-${slot.row}-${slot.lane}`, side, origin: slot.id, row: slot.row, lane: slot.lane, champ, sect: sectOf(base) ?? { trait: base.trait ?? {} }, gear, relic, evo: slot.evo ?? 0, solo: slot.solo, shield: 0,
        hp: champ.stats.hp, energy: Math.min(RULES.maxEnergy, RULES.startEnergy + EVOLUTION[slot.evo ?? 0].energy + gear.energy), cooldown: 1, status: {}, alive: true };
    };
    this.units = [...allies.map(build('ally')), ...enemies.map(build('enemy'))];
  }

  /* ---------- Tra cứu ---------- */
  unit(uid) { return this.units.find((u) => u.uid === uid); }
  team(side) { return this.units.filter((u) => u.side === side && u.alive); }
  foesOf(u) { return this.team(u.side === 'ally' ? 'enemy' : 'ally'); }
  factor(u, key) {
    return Object.entries(u.status).reduce((k, [id, s]) => { const x = STATUS[id][key] ?? 1, n = s.stacks ?? 1; return k * (STATUS[id].linear ? 1 + (x - 1) * n : x ** n); }, 1);
  }
  // Phần chí mạng (crit hoặc critPower) cộng thêm từ trạng thái trên người và từ nội tại aura của đồng đội còn đứng
  critBonus(u, key) {
    return Object.keys(u.status).reduce((s, id) => s + (STATUS[id][key] ?? 0), 0) + this.team(u.side).reduce((s, m) => s + (m.champ.passive.aura?.[key] ?? 0), 0);
  }
  has(u, flag) { return Object.keys(u.status).some((id) => STATUS[id][flag]); }
  speed(u) { return u.champ.stats.spd * this.factor(u, 'speed'); }
  snapshot(u) {
    return { uid: u.uid, hp: u.reborn ? 0 : u.hp, maxHp: u.champ.stats.hp, shield: u.shield, energy: u.energy, alive: u.alive,
      status: Object.entries(u.status).map(([id, s]) => ({ id, turns: s.turns, stacks: s.stacks })) };
  }

  // Thứ tự hành động sắp tới, để vẽ thanh lượt
  upcoming(count = 8) {
    const alive = this.units.filter((u) => u.alive).sort((a, b) => this.speed(b) - this.speed(a));
    const list = this.queue.filter((u) => u.alive);
    while (alive.length && list.length < count) list.push(...alive);
    return list.slice(0, count).map((u) => u.uid);
  }

  /* ---------- Chọn mục tiêu ---------- */
  targets(u, rule) {
    const foes = this.foesOf(u), mates = this.team(u.side);
    const row = (name) => { const r = foes.filter((f) => f.row === name); return r.length ? r : foes; };
    const nearest = (list) => [...list].sort((a, b) => Math.abs(a.lane - u.lane) - Math.abs(b.lane - u.lane))[0];
    const byHp = (list) => [...list].sort((a, b) => a.hp / a.champ.stats.hp - b.hp / b.champ.stats.hp);
    const weakest = (list) => list.reduce((a, b) => (b.hp / b.champ.stats.hp < a.hp / a.champ.stats.hp ? b : a));
    const strongest = (list) => list.reduce((a, b) => (Math.max(b.champ.stats.atk, b.champ.stats.mag) > Math.max(a.champ.stats.atk, a.champ.stats.mag) ? b : a));
    const most = (key) => { // nhóm địch đông nhất theo hàng hoặc theo cột
      const groups = [...new Set(foes.map((f) => f[key]))].map((v) => foes.filter((f) => f[key] === v));
      return groups.reduce((a, b) => (b.length > a.length ? b : a));
    };
    if (!foes.length && rule.startsWith('enemy')) return [];
    if (u.status.taunt && ['enemy', 'enemyWeakest', 'enemyStrongest', 'enemyRandom', 'enemyBackOne', 'enemyBackNear'].includes(rule)) {
      const by = this.unit(u.status.taunt.by);
      if (by.alive) return [by];
    }
    switch (rule) {
      case 'self': return [u];
      case 'allyAll': return mates;
      case 'allyFront': { const r = mates.filter((m) => m.row === 'front'); return r.length ? r : mates; }
      case 'allyStrongest': return [mates.length > 1 ? strongest(mates.filter((m) => m !== u)) : u];
      case 'allyWeakest': return [weakest(mates)];
      case 'allyWeakest3': return byHp(mates).slice(0, 3);
      case 'enemyAll': return foes;
      case 'enemyFront': return row('front');
      case 'enemyBack': return row('back');
      case 'enemyRow': return most('row');
      case 'enemyColumn': return most('lane');
      case 'enemyBackOne': return [weakest(row('back'))];
      case 'enemyBackNear': return [nearest(row('back'))];
      case 'enemyWeakest2': return byHp(foes).slice(0, 2);
      case 'enemyStrongest': return [strongest(foes)];
      case 'enemyRandom': return [foes[Math.floor(this.rng() * foes.length)]];
      case 'enemyWeakest': return [weakest(foes)];
      default: // 'enemy': ưu tiên hàng trước, gần làn của mình nhất
        return [nearest(row('front'))];
    }
  }

  /* ---------- Áp hiệu ứng ---------- */
  // gain: hệ số nạp nộ riêng (chỉ Boss có)
  gainEnergy(u, n) { if (u.alive) u.energy = Math.max(0, Math.min(RULES.maxEnergy, u.energy + Math.round(n * (n > 0 ? u.champ.gain ?? 1 : 1)))); }
  // Boss nhiều đầu: máu chia đều cho các đầu, còn lại mấy đầu
  heads(u) { return Math.ceil((u.hp / u.champ.stats.hp) * u.champ.boss.heads); }

  loseHp(u, amount) {
    const heads = u.champ.boss && this.heads(u);
    u.hp = Math.max(this.has(u, 'immortal') ? 1 : 0, u.hp - amount);
    if (heads) this.gainEnergy(u, (this.heads(u) - heads) * u.champ.boss.drain); // mỗi đầu bị chém thì mất nộ
    if (u.hp > 0) return;
    u.energy = 0; u.shield = 0; u.status = {};
    const { revive } = u.champ.passive, first = !u.died;
    u.died = true;
    if (revive && first && this.rng() < revive.chance) { u.hp = Math.round(u.champ.stats.hp * revive.hp); u.reborn = true; } else u.alive = false;
  }
  // Gọi sau khi đã ghi kết quả đòn đánh: nếu vừa hồi sinh thì ghi thêm một sự kiện
  rebirth(u, results) {
    if (!u.reborn) return;
    u.reborn = false;
    results.push({ kind: 'revive', uid: u.uid, name: u.champ.passive.name, snap: this.snapshot(u) });
  }
  // Đánh trả ngay, không gây hiệu ứng gì thêm
  strikeBack(by, src, power, results, extra) {
    const s = by.champ.stats, amount = Math.max(1, Math.round(this.rawDamage(by, src, { type: s.mag > s.atk ? 'magic' : 'phys', power })));
    this.loseHp(src, amount);
    results.push({ kind: 'reflect', by: by.uid, uid: src.uid, amount, dead: !src.alive, snap: this.snapshot(src), ...extra });
    this.rebirth(src, results);
  }

  // Sát thương trước khi tính chí mạng và ngẫu nhiên
  rawDamage(src, dst, { type, power, pierce = 0 }) {
    const s = src.champ.stats, d = dst.champ.stats, magic = type === 'magic', { trait } = src.sect;
    const ramp = 1 + Math.min(trait.rampMax ?? 0, (trait.ramp ?? 0) * Math.max(0, this.round - 1));
    return (magic ? s.mag : s.atk) * power * (100 / (100 + (magic ? d.mdef : d.def) * (1 - pierce))) * ramp * this.factor(src, 'dealt') * this.factor(dst, 'taken') * dst.gear.taken;
  }

  // quiet: cộng tầng giữa chiêu, chỉ báo lên màn hình khi vừa đầy
  addStatus(src, dst, id, turns, results, quiet = false) {
    if ((dst.champ.boss || dst.champ.steady) && (STATUS[id].skip || STATUS[id].basicOnly)) { results.push({ kind: 'immune', uid: dst.uid, id, snap: this.snapshot(dst) }); return; } // Boss và người hợp thể không bị khống chế
    const old = dst.status[id], { maxStacks } = STATUS[id], s = src.champ.stats;
    dst.status[id] = { turns: Math.max(turns, old?.turns ?? 0), fresh: dst === src || dst === this.acting, power: Math.max(s.atk, s.mag), by: src.uid,
      stacks: maxStacks && Math.min(maxStacks, (old?.stacks ?? 0) + 1) };
    if (maxStacks && old?.stacks === maxStacks) return; // đầy tầng thì khỏi báo lại
    results.push({ kind: 'status', uid: dst.uid, id, quiet: quiet && dst.status[id].stacks < maxStacks, snap: this.snapshot(dst) });
  }

  applyEffect(src, dst, fx, results) {
    if (!dst.alive) return;
    const s = src.champ.stats, d = dst.champ.stats, { trait } = src.sect;
    if (fx.kind === 'damage') {
      const roll = this.rng() < (src.champ.crit ?? RULES.critChance) + src.gear.crit + this.critBonus(src, 'crit'), crit = fx.crit || roll;
      const { execute, prey, onCrit, onHit, unleash } = src.champ.passive, { resist } = dst.champ.passive, reflect = (dst.champ.passive.reflect ?? 0) + dst.gear.reflect, ratio = dst.hp / d.hp, last = src.gear.execute;
      const mod = (last && ratio < last.below ? last.power : 1) * (execute && ratio < execute.below ? execute.power : 1) * (resist?.type === fx.type && ratio < resist.below ? resist.taken : 1) * (prey && this.has(dst, 'toxic') ? prey : 1)
        * (fx.execute && ratio < fx.execute.below ? fx.execute.power : 1) * (fx.burnt && this.has(dst, 'fire') ? fx.burnt : 1);
      const full = unleash && src.status[onCrit]?.stacks === STATUS[onCrit].maxStacks; // đủ tầng: nhát này xuyên thủ rồi mất hết tầng
      const amount = Math.max(1, Math.round(this.rawDamage(src, dst, full ? { ...fx, pierce: Math.max(fx.pierce ?? 0, unleash) } : fx) * mod * (crit ? RULES.critPower + src.gear.critPower + this.critBonus(src, 'critPower') : 1) * (0.95 + this.rng() * 0.1)));
      const blocked = Math.min(dst.shield, amount); // khiên đỡ trước, còn lại mới trừ máu
      dst.shield -= blocked;
      this.loseHp(dst, amount - blocked);
      dst.hurt = true;
      if (!fx.relic && !dst.champ.boss) this.gainEnergy(dst, RULES.hitEnergy); // thần binh đánh thêm thì không nạp nộ cho địch
      results.push({ kind: 'damage', uid: dst.uid, type: fx.type, amount, blocked, crit, note: full ? src.champ.passive.name : undefined, dead: !dst.alive, snap: this.snapshot(dst) });
      if (full) delete src.status[onCrit];
      if (onCrit && crit) this.addStatus(src, src, onCrit, 99, results, true);
      if (onHit) this.addStatus(src, src, onHit, 99, results, true);
      this.rebirth(dst, results);
      if (reflect && dst.alive && src.alive) {
        const back = Math.max(1, Math.round(amount * reflect));
        this.loseHp(src, back);
        results.push({ kind: 'reflect', uid: src.uid, amount: back, dead: !src.alive, snap: this.snapshot(src) });
        this.rebirth(src, results);
      }
      // Đặc trưng môn phái: Đường Môn gây độc, Minh Giáo gây cháy, Võ Đang phản kích
      if (dst.alive && crit && trait.poison) this.addStatus(src, dst, 'poison', trait.poison, results);
      if (dst.alive && trait.burn && this.rng() < trait.burn.chance) this.addStatus(src, dst, 'burn', trait.burn.turns, results);
      const { counter } = dst.sect.trait;
      if (counter && dst.alive && src.alive && !this.has(dst, 'skip') && this.rng() < counter.chance) this.strikeBack(dst, src, counter.power, results, { counter: 'Phản kích' });
    } else if (fx.kind === 'energy') {
      this.gainEnergy(dst, fx.amount);
      results.push({ kind: 'energy', uid: dst.uid, amount: fx.amount, snap: this.snapshot(dst) });
    } else if (fx.kind === 'ready') {
      dst.cooldown = 0;
      results.push({ kind: 'ready', uid: dst.uid, snap: this.snapshot(dst) });
    } else if (fx.kind === 'extraTurn') {
      this.queue.unshift(dst);
      results.push({ kind: 'extraTurn', uid: dst.uid, snap: this.snapshot(dst) });
    } else if (fx.kind === 'pull') {
      if (dst.row !== 'back') return;
      // Ai đang đứng trước cùng làn thì bị đẩy ra sau
      const other = this.team(dst.side).find((m) => m.row === 'front' && m.lane === dst.lane);
      dst.row = 'front';
      if (other) other.row = 'back';
      for (const m of [dst, other]) if (m) results.push({ kind: 'move', uid: m.uid, row: m.row, lane: m.lane, snap: this.snapshot(m) });
    } else if (fx.kind === 'shield') {
      const amount = fx.amount ?? Math.round(d.hp * fx.ratio);
      dst.shield = Math.max(dst.shield, amount);
      results.push({ kind: 'shield', uid: dst.uid, amount, snap: this.snapshot(dst) });
    } else if (fx.kind === 'heal') {
      const bad = trait.cleanse && Object.keys(dst.status).find((id) => STATUS[id].bad);
      if (bad) { delete dst.status[bad]; results.push({ kind: 'cleanse', uid: dst.uid, id: bad, snap: this.snapshot(dst) }); }
      const amount = Math.min(d.hp - dst.hp, Math.round((s.mag * fx.power + d.hp * (fx.ratio ?? 0)) * (src.champ.passive.healBoost ?? 1)));
      if (amount <= 0) return;
      dst.hp += amount;
      results.push({ kind: 'heal', uid: dst.uid, amount, snap: this.snapshot(dst) });
    } else if (fx.kind === 'status') {
      if (fx.chance !== undefined && this.rng() >= fx.chance) return;
      this.addStatus(src, dst, fx.id, fx.turns, results);
    }
  }

  // Bậc tiến hóa nhân sức chiêu chủ động và tuyệt kỹ, không đụng tới đòn thường
  boosted(fx, k) {
    if (k === 1 || (fx.kind !== 'damage' && fx.kind !== 'heal')) return fx;
    return { ...fx, power: fx.power * k, ...(fx.ratio && { ratio: fx.ratio * k }), ...(fx.final?.power && { final: { ...fx.final, power: fx.final.power * k } }) };
  }
  runSkill(u, skill, k = skill === u.champ.basic ? 1 : EVOLUTION[u.evo].skill) {
    const results = [], effects = skill.effects.map((fx) => this.boosted(fx, k));
    // repeat: đánh nhiều nhát, mỗi nhát chọn lại mục tiêu. fx.target: hiệu ứng phụ nhắm chỗ khác, chạy một lần.
    const n = skill.repeat ?? 1;
    for (let i = 0, from = 0; i < n && u.alive; i++, from = results.length) {
      for (const t of this.targets(u, skill.target)) {
        const { dodge, riposte } = t.champ.passive;
        if (dodge && skill === u.champ.basic && !this.has(t, 'skip') && this.rng() < dodge) { // né trọn đòn thường, choáng thì không né được
          results.push({ kind: 'dodge', uid: t.uid, snap: this.snapshot(t) });
          if (riposte) this.strikeBack(t, u, riposte, results, { counter: 'Phản công' });
          continue;
        }
        for (const fx of effects) if (!fx.target && (!fx.last || i === n - 1)) this.applyEffect(u, t, i === n - 1 ? { ...fx, ...fx.final } : fx, results);
      }
      for (const r of results.slice(from)) r.wave = i; // đợt thứ mấy, để diễn cả đợt cùng lúc
    }
    for (const fx of effects) if (fx.target) for (const t of this.targets(u, fx.target)) this.applyEffect(u, t, fx, results);
    return results;
  }

  passive(u, trigger, hitUnits = []) {
    const p = u.champ.passive;
    if (p.on !== trigger || !u.alive || (p.when === 'unhurt' && u.hurt)) return [];
    const results = [];
    const list = p.target === 'hit' ? hitUnits : this.targets(u, p.target);
    for (const t of list) for (const fx of p.effects) this.applyEffect(u, t, fx, results);
    return results.length ? [{ t: 'passive', uid: u.uid, name: p.name, results }] : [];
  }

  // Thần binh phát động, báo ra như một nội tại có thêm relic. hit: những kẻ món đó nhắm tới nếu target là hit, crit hoặc by
  relic(u, trigger, hit = []) {
    const r = u.relic, results = [];
    if (!r || r.on !== trigger || !u.alive || (r.perRound && u.relicRound === this.round) || (r.chance !== undefined && this.rng() >= r.chance)) return [];
    for (let i = 0; i < (r.repeat ?? 1) && u.alive; i++) {
      for (const t of ['hit', 'crit', 'by'].includes(r.target) ? hit : this.targets(u, r.target)) for (const fx of r.effects) if (!fx.target) this.applyEffect(u, t, { ...fx, relic: true }, results);
    }
    for (const fx of r.effects) if (fx.target) for (const t of this.targets(u, fx.target)) this.applyEffect(u, t, fx, results);
    if (results.length) u.relicRound = this.round;
    return results.length ? [{ t: 'passive', uid: u.uid, name: r.name, relic: u.origin, results }] : [];
  }

  /* ---------- Vòng lặp trận ---------- */
  start() { return [...this.shieldUp(), ...this.units.flatMap((u) => [...this.passive(u, 'battleStart'), ...this.relic(u, 'battleStart')])]; }

  // Kim Cang Hộ Thể: khiên cho bản thân và người đứng sau lưng
  shieldUp() {
    return this.units.filter((u) => u.alive && u.sect.trait.shield).map((u) => {
      const results = [], amount = Math.round(u.champ.stats.hp * u.sect.trait.shield);
      for (const m of this.team(u.side)) if (m === u || (m.lane === u.lane && u.row === 'front')) this.applyEffect(u, m, { kind: 'shield', amount }, results);
      return { t: 'passive', uid: u.uid, name: u.sect.trait.name, results };
    });
  }

  checkEnd(events) {
    if (!this.team('enemy').length) this.winner = 'ally';
    else if (!this.team('ally').length) this.winner = 'enemy';
    if (this.winner) events.push({ t: 'end', winner: this.winner });
    return events;
  }

  nextTurn() {
    if (this.winner) return [];
    const events = [];
    this.queue = this.queue.filter((u) => u.alive);
    if (!this.queue.length) {
      this.round++;
      if (this.round > this.rounds) { this.winner = 'enemy'; return [{ t: 'end', winner: 'enemy' }]; }
      this.queue = this.units.filter((u) => u.alive).sort((a, b) => this.speed(b) - this.speed(a));
      for (const u of this.team('enemy')) if (u.champ.boss) for (let i = 1; i < u.champ.boss.turns; i++) this.queue.splice(Math.ceil((this.queue.length * (i + 0.5)) / u.champ.boss.turns), 0, u); // Boss đi nhiều lượt mỗi hiệp
      events.push({ t: 'round', n: this.round });
      if (this.round > 1 && (this.round - 1) % SECTS.thieulam.trait.every === 0) events.push(...this.shieldUp());
    }
    const u = this.acting = this.queue.shift();
    events.push({ t: 'turn', uid: u.uid });

    // Đầu lượt: cháy trừ máu trước, rồi tới nội tại
    for (const id of Object.keys(u.status)) {
      const def = STATUS[id];
      if (!def.dot || !u.status[id]) continue;
      const armor = def.pierce === undefined ? 1 : 100 / (100 + u.champ.stats.def * (1 - def.pierce)), amount = Math.round(u.status[id].power * def.dot * armor);
      this.loseHp(u, amount);
      events.push({ t: 'dot', uid: u.uid, id, amount, dead: !u.alive, snap: this.snapshot(u) });
      const back = [];
      this.rebirth(u, back);
      if (back.length) events.push({ t: 'passive', uid: u.uid, name: back[0].name, results: back });
      if (!u.alive) return this.checkEnd(events);
    }
    events.push(...this.passive(u, 'turnStart'), ...this.relic(u, 'turnStart'));
    if (u.cooldown > 0) u.cooldown--;

    if (this.has(u, 'skip')) events.push({ t: 'skip', uid: u.uid });
    else {
      const pair = this.fusion(u);
      if (pair) events.push(this.merge(u, pair)); // vừa nhập thể là tung tuyệt kỹ ngay
      events.push(...this.act(u));
    }

    // Có người gục thì nội tại 'death' của những ai còn đứng được kích hoạt, mỗi mạng một lần
    const dead = this.units.filter((x) => !x.alive && !x.merged).length;
    for (; this.fallen < dead; this.fallen++) for (const x of this.units) events.push(...this.passive(x, 'death'), ...this.relic(x, 'death'));

    // Cuối lượt: trừ thời gian trạng thái, chừa cái vừa tự nhận trong lượt này
    for (const [id, s] of Object.entries(u.status)) {
      if (s.fresh) s.fresh = false;
      else if (--s.turns <= 0) delete u.status[id];
    }
    u.hurt = false;
    events.push({ t: 'state', snap: this.snapshot(u) });
    return this.checkEnd(events);
  }

  // Hợp kích: cặp có duyên cùng đứng trên sân, bạn không mất lượt, và cặp đã nghỉ đủ. Trả về người bạn và chiêu chung
  duo(u) {
    const d = !u.solo && duoOf(u.champ.id), mate = d && this.team(u.side).find((m) => m !== u && d.pair.includes(m.champ.id));
    return mate && !this.has(mate, 'skip') && this.round >= (this.duoNext[`${u.side}.${d.id}`] ?? (this.fated(u, mate) ? 1 : DUO_FROM)) ? { mate, d } : null;
  }
  // Cả hai ở bậc cuối và đeo thần binh
  fated(...pair) { return pair.every((x) => x.evo === MAX_EVO && x.gear.relic); }
  // Công của cả hai cộng lại, mỗi người mạnh thêm theo bậc tiến hóa của mình; loại đòn theo người tung chiêu
  joint(u, { mate, d }) {
    const type = u.champ.stats.mag > u.champ.stats.atk ? 'magic' : 'phys', best = (x, heal) => (heal ? x.champ.stats.mag : Math.max(x.champ.stats.atk, x.champ.stats.mag)) * EVOLUTION[x.evo].skill;
    return { ...d, effects: d.effects.map((fx) => { if (!fx.power) return fx; const heal = fx.kind === 'heal', own = heal ? u.champ.stats.mag : Math.max(u.champ.stats.atk, u.champ.stats.mag); return { ...fx, type, power: (fx.power * (best(u, heal) + best(mate, heal))) / own }; }) };
  }

  bond(u) {
    const d = !u.solo && !u.champ.boss && duoOf(u.champ.id);
    return { d, mate: d && this.team(u.side).find((m) => m !== u && d.pair.includes(m.champ.id)) };
  }
  // Hợp thể được hay chưa: điều kiện ghi ở champions/fusions.js
  fusion(u) {
    const { d, mate } = this.bond(u);
    if (!mate || this.round < FUSE.from || this.fused[u.side] || this.duoNext[`${u.side}.${d.id}`] === undefined || u.energy < RULES.maxEnergy) return null;
    return this.fated(u, mate) && [u, mate].every((x) => !this.has(x, 'skip') && !this.has(x, 'basicOnly')) ? { mate, d } : null;
  }
  // u hóa thành chiến thần của cặp, bạn rời sân (không tính là gục)
  merge(u, { mate, d }) {
    const a = u.champ, b = mate.champ, s = a.stats, t = b.stats, sum = (k) => (u.gear[k] ?? 0) + (mate.gear[k] ?? 0), most = (k) => Math.max(s[k], t[k]), power = Math.max(s.atk, s.mag) + Math.max(t.atk, t.mag), aura = a.passive.aura ?? b.passive.aura, form = FUSIONS[d.id];
    u.champ = { ...form, sect: a.sect, crit: Math.max(a.crit ?? RULES.critChance, b.crit ?? RULES.critChance), passive: { ...form.passive, aura },
      basic: typed(form.basic, s), active: typed(form.active, s), ultimate: typed(form.ultimate, s),
      stats: { hp: Math.round((s.hp + t.hp) * FUSE.hp), atk: Math.round(s.mag > s.atk ? most('atk') : power), mag: Math.round(s.mag > s.atk ? power : most('mag')), def: Math.round(most('def') * FUSE.guard), mdef: Math.round(most('mdef') * FUSE.guard), spd: most('spd') } };
    if (form.active.target === 'allyAll') u.champ.stats.mag = Math.round(power);
    u.gear = { ...u.gear, crit: sum('crit'), critPower: sum('critPower'), reflect: Math.max(u.gear.reflect, mate.gear.reflect), lifesteal: Math.max(u.gear.lifesteal, mate.gear.lifesteal), turnEnergy: sum('turnEnergy'), execute: u.gear.execute ?? mate.gear.execute, taken: Math.min(u.gear.taken, mate.gear.taken) * FUSE.taken };
    Object.assign(u, { hp: u.champ.stats.hp, shield: Math.max(u.shield, mate.shield), energy: RULES.maxEnergy, cooldown: 0, died: true });
    for (const id of Object.keys(u.status)) if (STATUS[id].bad) delete u.status[id];
    Object.assign(mate, { alive: false, merged: true, hp: 0, energy: 0, shield: 0, status: {} });
    this.fused[u.side] = d.id;
    return { t: 'fuse', uid: u.uid, mate: mate.uid, duo: d.id, name: form.name, snap: this.snapshot(u) };
  }

  act(u) {
    const { basic, active, ultimate } = u.champ;
    let kind = 'basic', skill = basic, pair = null;
    if (this.has(u, 'basicOnly')) { /* bị trói: giữ nguyên đòn thường */ }
    else if (u.energy >= RULES.maxEnergy) { kind = 'ultimate'; skill = ultimate; u.energy = 0; }
    else if ((pair = this.duo(u))) { kind = 'duo'; skill = this.joint(u, pair); this.duoNext[`${u.side}.${pair.d.id}`] = this.round + DUO_REST; }
    else if (u.cooldown === 0) { kind = 'active'; skill = active; u.cooldown = active.cooldown; }
    const results = this.runSkill(u, skill, pair ? 1 : undefined);
    if (pair) for (const x of [u, pair.mate]) this.gainEnergy(x, this.fated(u, pair.mate) ? FUSE.energy : DUO_ENERGY);
    else if (kind !== 'ultimate') this.gainEnergy(u, RULES[`${kind}Energy`]);
    const events = [{ t: 'skill', uid: u.uid, kind, name: skill.name, ...(pair && { duo: pair.d.id, mate: pair.mate.uid }), results, snap: this.snapshot(u) }];
    const hit = results.filter((r) => r.kind === 'damage').map((r) => this.unit(r.uid));
    if (kind === 'basic' && u.sect.trait.weaken) for (const x of hit) if (x.alive) this.addStatus(u, x, 'weaken', u.sect.trait.weaken, results);
    if (kind === 'basic') events.push(...this.passive(u, 'basicHit', hit.filter((x) => x.alive)));
    const kills = results.filter((r) => r.kind === 'damage' && r.dead).length;
    for (let i = 0; i < (u.champ.passive.each ? kills : Math.min(1, kills)); i++) events.push(...this.passive(u, 'kill'));
    return [...events, ...this.gearTurn(u, kind, results, hit, kills)];
  }

  // Phần trang bị sau một lượt đánh: hút máu, nộ thêm, thần binh của người đánh rồi của những người bị đánh
  gearTurn(u, kind, results, hit, kills) {
    const events = [], foes = [...new Set(hit)].filter((x) => x.side !== u.side), alive = foes.filter((x) => x.alive), { lifesteal, turnEnergy } = u.gear;
    if (lifesteal && u.alive) { // mỗi lượt hút tối đa 20% máu
      const dealt = results.filter((r) => r.kind === 'damage').reduce((s, r) => s + r.amount, 0), max = u.champ.stats.hp, amount = Math.min(max - u.hp, Math.round(Math.min(dealt * lifesteal, max * 0.2)));
      if (amount > 0) { u.hp += amount; events.push({ t: 'passive', uid: u.uid, name: 'Hút Máu', results: [{ kind: 'heal', uid: u.uid, amount, snap: this.snapshot(u) }] }); }
    }
    if (turnEnergy) this.gainEnergy(u, turnEnergy);
    if (u.relic) {
      const crits = new Set(results.filter((r) => r.kind === 'damage' && r.crit).map((r) => r.uid));
      if (kind === 'basic') { if (alive.length) events.push(...this.relic(u, 'basicHit', alive)); } else events.push(...this.relic(u, kind), ...this.relic(u, 'skill'));
      if (crits.size) events.push(...this.relic(u, 'crit', alive.filter((x) => crits.has(x.uid))));
      if (kills) events.push(...this.relic(u, 'kill'));
    }
    for (const x of alive) if (u.alive) events.push(...this.relic(x, 'hurt', [u]));
    return events;
  }
}
