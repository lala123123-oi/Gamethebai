// Màn kết của tuyệt kỹ: cả trăm vật bay theo đội hình riêng của từng tướng, rồi dồn vào cú đánh cuối.
// Chạy sau ULTIMATES (hoặc sau nhát cuối của PER_HIT), ngay trước khi hiện sát thương.
//   targets: các thẻ trúng chiêu; c: điểm giữa của chúng; me: người ra chiêu
import { SIZE, TOP } from '../config.js';
import { play } from '../audio/sound.js';
import { lens } from './camera.js';
import { rip, streak } from './attacks.js';
import { burst, fadeOut as fade, flash, glow, jagged, picture, ring, slash, splat, tween, wait } from './fx.js';
import { props } from './ultimates.js';
import { TAU, clamp, into, mix, out, part, rand, spinning, spray, steer, swarm } from './swarm.js';

const shake = (scene, dur, power) => scene.cameras.main.shake(dur, power);
const MID = { x: SIZE.w / 2, y: 558 };

export const CLIMAX = {
  // Chòm sao vỡ ra thành trăm mũi tên, rơi chéo xuống từng địch như bầy sói lao
  async thienlang(scene, { targets, c }) {
    const { wolf, sky } = props.wolf ?? {}, from = { x: 360, y: 300 }; play('thienlang.ult'); flash(scene, 0xfff0b8, 0.7, 260); ring(scene, from, 0xffd45a, 620, 520, 26); lens(scene).shock(from, 0.7, 600, 620);
    if (wolf) { tween(scene, { targets: wolf, scale: wolf.scale * 1.5, alpha: 0, duration: 300 }); scene.tweens.add({ targets: sky.all, alpha: 0, duration: 200 }); }
    let n = 0; const beat = scene.time.addEvent({ delay: 90, repeat: 9, callback: () => { play('thienlang.hit'); const v = targets[n++ % targets.length]; burst(scene, v.center, 0xffd45a, 9); shake(scene, 70, 0.007); } });
    await swarm(scene, 'stararrow', 104, 1080, (k, i, o) => {
      const t = targets[i % targets.length].center, u = part(k, o.r1 * 0.55, o.r1 * 0.55 + 0.36), e = out(part(u, 0, 0.35)), f = into(part(u, 0.35, 1)), a = i * 2.4, px = from.x + Math.cos(a) * 330 * e, py = from.y + Math.sin(a) * 170 * e;
      steer(o, mix(px, t.x + (o.r2 - 0.5) * 110, f), mix(py, t.y + (o.r3 - 0.5) * 120, f)); o.setAlpha(u > 0 && u < 1 ? 1 : 0);
    }, { w: [20, 34] });
    beat.remove(); glow(scene, c, 0xffd45a, 760, 420, 1725);
  },

  // Cả trận tuyết quanh sân bị cuốn thành lốc cánh băng siết lại, rồi một thanh kiếm từ trời ghim xuống
  async diettuyet(scene, { c }) {
    play('diettuyet.active'); lens(scene).focus(c, 0.08, 900);
    const s = picture(scene, 'frostblade', c.x, -520, 170, 1722).setFlipY(true);
    swarm(scene, 'icepetal', 96, 720, (k, i, o) => {
      const lane = i / 96, a = i * 2.4 + k * (7 + lane * 4), r = (70 + lane * 440) * (1 - into(part(k, 0.35, 1)) * 0.94) * (0.5 + 0.5 * out(part(k, 0, 0.3)));
      steer(o, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.8); o.setAlpha(clamp(k * 6));
    }, { w: [16, 40] });
    await wait(scene, 560);
    await tween(scene, { targets: s, y: c.y - 190, duration: 150, ease: 'Cubic.in' });
    play('diettuyet.ult'); flash(scene, 0xf0fbff, 0.85, 320); scene.cameras.main.shake(420, 0.02);
    streak(scene, { x: c.x, y: -60 }, { x: c.x, y: 1340 }, 26, 520, [0x5ac8ff, 0xf0fbff]);
    for (let n = 0; n < 9; n++) { // hoa gai băng mọc quanh mũi kiếm
      const a = n * 40 - 160, o = picture(scene, 'icepetal', c.x, c.y + 70, 62, 1716 + (n % 2)).setOrigin(0.5, 1).setAngle(a * 0.62), tall = o.scaleY;
      o.scaleY = 0; scene.tweens.add({ targets: o, scaleY: tall * rand(2, 2.8), duration: 130, delay: n * 8, ease: 'Back.out', onComplete: () => scene.time.delayedCall(260, () => fade(scene, o, 320)) });
    }
    for (const r of [220, 400, 620]) ring(scene, c, 0xb8ecff, r, 600, 22);
    spray(scene, 'fx-icepetal', c, 60, { speed: { min: 260, max: 900 }, scale: { start: 0.8, end: 0 }, rotate: spinning, quantity: 9 });
    scene.time.delayedCall(420, () => fade(scene, s, 320));
  },

  // Ma Thần há miệng phun cột ma hỏa, lửa tràn qua cả đội địch; rồi chính nó lao xuyên qua màn hình
  async phanthien(scene, { me, targets, c }) {
    const d = props.demon, mouth = { x: MID.x, y: d ? d.y + d.displayHeight * 0.085 : MID.y }, n = targets.length;
    play('phanthien.ult'); lens(scene).focus(c, 0.07, 1300).blur(mouth, 0.4); glow(scene, mouth, 0xffb040, 420, 900, 1600);
    scene.cameras.main.shake(900, 0.011);
    await swarm(scene, 'hellflame', 110, 900, (k, i, o) => {
      const t = targets[i % n].center, lane = (i / 110) * 0.55, u = part(k, lane, lane + 0.42), e = u * u * 0.4 + u * 0.6, wide = Math.sin(u * 3.14) * 130 + u * 70;
      o.setPosition(mix(mouth.x, t.x, e) + (o.r1 - 0.5) * wide, mix(mouth.y, t.y + 40, e) + (o.r2 - 0.5) * wide * 0.8).setAngle((o.r3 - 0.5) * 70 + (me.dir > 0 ? 180 : 0)).setScale(o.size * (0.3 + u * 1.5)).setAlpha(u <= 0 || u >= 1 ? 0 : 1);
    }, { w: [44, 92], depth: 1690 });
    // Hai lớp biển lửa dâng qua đội địch
    const from = me.dir < 0 ? 760 : 300, to = me.dir < 0 ? 40 : 1160;
    [0x7a1a5a, 0xff7a5a].forEach((tint, i) => scene.time.delayedCall(i * 90, () => [0, 1].forEach((m) => { const s = picture(scene, 'firesea', MID.x + i * 60, from, 1120, 1700 + i).setOrigin(0.5, 1 - m).setFlip(i > 0, m === 1).setTint(tint); tween(scene, { targets: s, y: to, scaleY: s.scaleY * 1.6, duration: 430, ease: 'Sine.in' }).then(() => fade(scene, s, 180)); })));
    if (d?.active) {
      d.eyes.forEach((o) => scene.tweens.add({ targets: o, alpha: 0, duration: 90 })); d.setDepth(1718);
      tween(scene, { targets: d, scale: d.scale * 2.1, x: c.x, y: c.y + 60, alpha: 0, duration: 460, ease: 'Cubic.in' });
    }
    await wait(scene, 400);
    play('phanthien.boom'); flash(scene, 0xff4a1a, 0.7, 320); scene.cameras.main.shake(640, 0.024);
    for (const r of [280, 480, 700]) ring(scene, c, r === 480 ? 0xa040ff : 0xff3a2a, r, 640, 28);
    spray(scene, 'fx-hellflame', c, 70, { speed: { min: 260, max: 980 }, scale: { start: 1, end: 0 }, rotate: spinning, quantity: 8 });
    me.root.setPosition(me.home.x, me.home.y);
  },

  // Đất nứt, đá nóng bật khỏi mặt đất, lơ lửng một nhịp rồi dội xuống; dung nham phun lên từ chỗ trúng
  async thietson(scene, { targets, c }) {
    play('thietson.active'); lens(scene).focus(c, 0.06, 800);
    for (const v of targets) spray(scene, 'fx-flame', { x: v.center.x, y: v.center.y + 90 }, 1100, { x: { min: -40, max: 40 }, speedY: { min: -900, max: -420 }, speedX: { min: -90, max: 90 }, gravityY: 900, scale: { start: 0.8, end: 0 }, alpha: 0.75, tint: [0xff4a12, 0xffa02c, 0xff6a1a], blendMode: 'ADD', frequency: 26, quantity: 1 }, 1495);
    await swarm(scene, 'rock', 46, 760, (k, i, o) => {
      const t = targets[i % targets.length].center, a = i * 2.4, r = 90 + o.r1 * 330, x = MID.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r * 0.8, up = out(part(k, o.r2 * 0.15, 0.5)), down = into(part(k, 0.66 + o.r3 * 0.1, 1));
      o.setPosition(mix(x, t.x + (o.r1 - 0.5) * 110, down), mix(y + 320 * (1 - up), t.y + (o.r2 - 0.5) * 110, down) - Math.sin(up * 3.14) * 40).setAngle(a * 60 + k * 260).setAlpha(up);
    }, { w: [34, 96] });
    play('thietson.ult');
  },

  // Đuôi công bằng kim và lông xòe kín nửa trời, rồi nghìn mũi cùng phóng
  async thienco(scene, { me, targets, c }) {
    const hub = { x: MID.x, y: MID.y - me.dir * 170 }, up = me.dir < 0 ? -1 : 1, spread = (i, n) => (i / (n - 1) - 0.5) * 2.7 * -up + up * 1.571;
    play('thienco.active');
    swarm(scene, 'plume', 15, 900, (k, i, o) => { const open = out(part(k, 0, 0.35)), a = mix(up * 1.571, spread(i, 15), open); o.setPosition(hub.x + Math.cos(a) * 250 * open, hub.y + Math.sin(a) * 250 * open).setAngle(a * 57.3 + 90).setAlpha(open * (1 - part(k, 0.75, 1))); }, { w: [104, 104], depth: 1690 });
    await swarm(scene, 'needle', 108, 860, (k, i, o) => {
      const a = spread(i % 36, 36), r = 210 + Math.floor(i / 36) * 95, t = targets[i % targets.length].center, open = out(part(k, 0.04, 0.4)), go = into(part(k, 0.52 + (i % 36) * 0.006, 0.78 + (i % 36) * 0.006));
      const x = mix(hub.x + Math.cos(a) * r * open, t.x + (o.r1 - 0.5) * 90, go), y = mix(hub.y + Math.sin(a) * r * open, t.y + (o.r2 - 0.5) * 110, go);
      if (go) steer(o, x, y); else o.setPosition(x, y).setAngle(a * 57.3 + 90);
      o.setAlpha(open);
    }, { w: [20, 26], tint: [0xffe27a, 0x8affd8, 0xffffff] });
    for (const v of targets) spray(scene, 'fx-pear', v.center, 60, { speed: { min: 160, max: 520 }, scale: { start: 0.8, end: 0 }, rotate: spinning, quantity: 8 });
    play('thienco.ult');
  },

  // Dưới mỗi địch nở một đóa sen bằng kiếm, hai tầng cánh xoay ngược nhau, rồi khép lại như gọng kìm
  async vanhac(scene, { targets }) {
    play('vanhac.active');
    await Promise.all(targets.map((v, n) => swarm(scene, 'sword', 20, 680, (k, i, o) => {
      const inner = i % 2, a = (i / 20) * TAU + (inner ? -1 : 1) * k * 2.6 + n, open = out(part(k, 0, 0.45)), shut = into(part(k, 0.72, 1)), r = (inner ? 74 : 128) * open * (1 - shut * 0.85);
      o.setPosition(v.center.x + Math.cos(a) * r, v.center.y + Math.sin(a) * r).setAngle(a * 57.3 + 90 + shut * 180).setAlpha(open); o.setScale(o.size * (0.5 + 0.5 * open));
    }, { w: [30, 30], tint: [0xffffff, 0x9aeaff] })));
    play('vanhac.basic');
    for (let i = 0; i < 5; i++) streak(scene, { x: -40, y: 160 + i * 90 + rand(-30, 30) }, { x: 760, y: 120 + i * 100 + rand(-30, 30) }, 9, 420, [0x2ab8ff, 0xd8f8ff]);
  },

  // Hai dòng cá âm dương xoắn vào nhau quanh sân, bị hút về một điểm rồi bung ra
  async thanhhuyen(scene, { c }) {
    play('thanhhuyen.active');
    await swarm(scene, 'fish', 92, 880, (k, i, o) => {
      const pair = i % 2, lane = i >> 1, a = pair * Math.PI + lane * 0.16 + k * 6.6, r = (60 + lane * 8.4) * out(part(k, 0, 0.3)) * (1 - into(part(k, 0.6, 1)));
      o.setPosition(mix(MID.x, c.x, k) + Math.cos(a) * r, mix(MID.y, c.y, k) + Math.sin(a) * r * 0.86).setAngle(a * 57.3 + 180).setAlpha(clamp(k * 6));
    }, { w: [30, 58], tint: [0xffffff, 0x0c1220] });
    play('thanhhuyen.ult'); glow(scene, c, 0xffffff, 900, 420, 1725);
    spray(scene, 'fx-fish', c, 50, { speed: { min: 260, max: 900 }, scale: { start: 0.8, end: 0 }, rotate: spinning, tint: [0xffffff, 0x0c1220, 0xffd86a], quantity: 12 });
  },

  // Nhát chém đã xong mà giờ mới thấy: mười tám đường chỉ bạc hiện dần khắp trời, vầng trăng sau lưng đứt đôi
  async langtieu(scene, { targets: [t] }) {
    const c = t.center, moon = [0, 1].map((h) => { const o = picture(scene, 'moon', c.x, c.y - 30, 560, 5).setAlpha(0), q = o.height / 2; return o.setCrop(0, h * q, o.width, q).setAngle(-32); });
    scene.tweens.add({ targets: moon, alpha: 0.95, duration: 160 }); lens(scene).focus(c, 0.1, 620);
    const cuts = Array.from({ length: 18 }, (_, i) => { const a = i * 2.39 + rand(-0.15, 0.15), off = rand(-60, 60), p = { x: c.x - Math.sin(a) * off, y: c.y + Math.cos(a) * off }; return [{ x: p.x - Math.cos(a) * 900, y: p.y - Math.sin(a) * 900 }, { x: p.x + Math.cos(a) * 900, y: p.y + Math.sin(a) * 900 }]; });
    for (let i = 0; i < cuts.length; i++) { streak(scene, ...cuts[i], 1.6, 900 - i * 22); if (i % 4 === 0) play('langtieu.hit'); await wait(scene, 22); }
    await wait(scene, 190); // lặng
    play('langtieu.ult');
    cuts.forEach((q, i) => streak(scene, ...q, i % 3 ? 5 : 14, 380)); moon.forEach((o, h) => { tween(scene, { targets: o, x: o.x + (h ? -90 : 90), y: o.y + (h ? 62 : -62), alpha: 0, duration: 620, ease: 'Cubic.out' }).then(() => o.destroy()); });
    spray(scene, 'fx-shard', c, 60, { speed: { min: 220, max: 820 }, scale: { start: 0.9, end: 0 }, rotate: spinning, tint: [0xffffff, 0x9ac8ff], quantity: 9 });
  },

  // Vạn độc thành lốc xoáy giữa trời, rồi chia dòng đổ ập vào từng địch, độc sôi trào lên
  async voanh(scene, { targets }) {
    play('voanh.boil');
    await swarm(scene, 'skull', 120, 900, (k, i, o) => {
      const t = targets[i % targets.length].center, open = out(part(k, 0, 0.4)), go = into(part(k, 0.46 + (i % 20) * 0.011, 0.78 + (i % 20) * 0.011)), a = i * 2.4 + k * 9, r = (50 + (i % 12) * 24) * open;
      o.setPosition(mix(MID.x + Math.cos(a) * r, t.x + (o.r1 - 0.5) * 100, go), mix(MID.y + Math.sin(a) * r * 0.6, t.y + (o.r2 - 0.5) * 110, go)).setAlpha(open * 0.95).setAngle(Math.sin(i + k * 14) * 30);
    }, { w: [22, 46], tint: [0x9aff2a, 0xb06aff, 0xe0ff8a] });
    play('voanh.hit');
    for (const v of targets) spray(scene, 'fx-drop', { x: v.center.x, y: v.center.y + 60 }, 420, { x: { min: -46, max: 46 }, speedY: { min: -620, max: -240 }, speedX: { min: -110, max: 110 }, gravityY: 1100, scale: { start: 0.6, end: 0.1 }, tint: [0x9aff2a, 0x8a3ae0], frequency: 18 });
  },

  // Bút lông điên cuồng quệt kín trang giấy, mực đổ như mưa
  async macanh(scene, { targets: [t] }) {
    const c = t.center; lens(scene).focus(c, 0.12, 620);
    for (let i = 0; i < 10; i++) {
      const a = i * 73 + rand(-12, 12), q = { x: c.x + rand(-50, 50), y: c.y + rand(-60, 60) };
      play(i % 2 ? 'macanh.basic' : 'macanh.hit');
      slash(scene, q, a, i % 4 === 3 ? 0xd01838 : 0x0c090c, { size: 620 + i * 34, bow: rand(-60, 90), width: 40 + i * 4, ink: i % 4 !== 3, dur: 420 });
      splat(scene, { x: c.x + rand(-230, 230), y: c.y + rand(-240, 240) }, rand(110, 260));
      await wait(scene, 48);
    }
    spray(scene, 'fx-splat', c, 60, { speed: { min: 200, max: 760 }, gravityY: 700, scale: { start: 0.35, end: 0 }, rotate: spinning, quantity: 9 });
    await wait(scene, 70);
  },

  // Lốc cánh sen cuốn kín sân, đóa liên hoa khổng lồ nở sau lưng cả đội
  async honglien(scene, { targets, c }) {
    const big = picture(scene, 'blossom', c.x, c.y, 700, 5).setAlpha(0), full = big.scale, rays = picture(scene, 'rays', c.x, c.y, 1300, 4).setTint(0xffa6c8).setBlendMode('ADD').setAlpha(0);
    big.setScale(full * 0.1); play('honglien.active');
    scene.tweens.add({ targets: big, scale: full, alpha: 0.9, angle: 120, duration: 620, ease: 'Back.out' }); scene.tweens.add({ targets: rays, alpha: 0.7, angle: 70, duration: 900 });
    await swarm(scene, 'petal', 120, 900, (k, i, o) => {
      const a = i * 0.5 + k * 7, r = mix(430, 70 + o.r1 * 130, out(k)), t = targets[i % targets.length].center, go = into(part(k, 0.74, 1));
      o.setPosition(mix(c.x + Math.cos(a) * r, t.x, go), mix(c.y + Math.sin(a) * r * 0.75 + (0.5 - o.r2) * 120, t.y, go)).setAngle(a * 57.3 + 30).setAlpha(Math.min(1, k * 5)); o.setScale(o.size * (0.5 + 0.5 * Math.abs(Math.sin(i + k * 12))), o.size);
    }, { w: [22, 44] });
    fade(scene, [big, rays], 460); play('honglien.ult'); flash(scene, 0xffd0e0, 0.45, 360);
  },

  // Sóng thần ba lớp tràn qua cả sân, xoáy nước nuốt lấy kẻ địch rồi phun thành cột
  async kinhngu(scene, { me, targets, c }) {
    play('kinhngu.active'); const from = me.dir < 0 ? 1320 : -240, to = me.dir < 0 ? c.y - 420 : c.y + 420;
    [0, 1, 2].forEach((i) => scene.time.delayedCall(i * 90, () => {
      const body = scene.add.rectangle(MID.x, from, 1100, 520, [0x0a3a6a, 0x0f5a94, 0x1a86c0][i], 0.5).setDepth(1690 + i).setOrigin(0.5, me.dir < 0 ? 0 : 1), s = picture(scene, 'wave', MID.x + (i - 1) * 70, from, 1200, 1691 + i).setFlipY(me.dir > 0).setFlipX(i === 1).setAlpha(0.92);
      scene.tweens.add({ targets: s, x: `+=${i === 1 ? -120 : 120}`, duration: 760 });
      tween(scene, { targets: [s, body], y: to, duration: 720, ease: 'Sine.inOut' }).then(() => fade(scene, [s, body], 180));
    }));
    await swarm(scene, 'drop', 100, 800, (k, i, o) => {
      const a = i * 0.7 + k * 9, r = (40 + o.r1 * 260) * (1 - into(part(k, 0.5, 1)) * 0.9); steer(o, c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * 0.8); o.setAlpha(clamp(k * 5));
    }, { w: [16, 40], tint: [0x5ad0ff, 0xd8faff, 0x2a8aff], add: true, depth: 1705 });
    play('kinhngu.ult');
    for (const v of targets) spray(scene, 'fx-drop', { x: v.center.x, y: v.center.y + 70 }, 320, { x: { min: -46, max: 46 }, speedY: { min: -1100, max: -480 }, speedX: { min: -120, max: 120 }, gravityY: 1300, lifespan: 900, scale: { start: 1, end: 0.2 }, tint: [0x2a9aff, 0x8ae4ff, 0x5ad0ff], alpha: 0.85, frequency: 12, quantity: 2 });
  },

  // Mưa chưởng vàng: hai mươi bốn bàn tay giáng liên hồi, bàn tay cuối lớn nhất
  async dongnhan(scene, { me, targets, c }) {
    for (let i = 0; i < 24; i++) {
      const t = targets[i % targets.length].center, x = t.x + rand(-70, 70), y = t.y + rand(-80, 80), p = picture(scene, 'palm', x, y - me.dir * 260, rand(80, 130), 1700 + i).setFlipY(me.dir > 0).setAlpha(0), s = p.scale;
      p.setScale(s * 1.9);
      tween(scene, { targets: p, y, scale: s, alpha: 1, duration: 120, ease: 'Cubic.in' }).then(() => { ring(scene, { x, y }, i % 2 ? 0xffcf60 : 0xfff0b0, 120, 260, 12); if (i % 3 === 0) { play('dongnhan.hit'); scene.cameras.main.shake(60, 0.007); } fade(scene, p, 150); });
      await wait(scene, 27);
    }
    const all = picture(scene, 'palm', c.x, c.y - me.dir * 700, 520, 1740).setFlipY(me.dir > 0).setTint(0xfff0a0); glow(scene, c, 0xffd860, 900, 500, 1735);
    await tween(scene, { targets: all, y: c.y, duration: 150, ease: 'Cubic.in' }); play('dongnhan.ult'); fade(scene, all, 360);
    spray(scene, 'fx-coin', c, 60, { speed: { min: 260, max: 860 }, gravityY: 900, lifespan: 900, scale: { start: 0.7, end: 0.1 }, rotate: spinning, tint: [0xffd860, 0xfff0b0], quantity: 8 });
  },

  // Tám cây búa vây tròn, cùng nện một nhịp; kim loại chảy phun lên như đài phun
  async bachhoa(scene, { c }) {
    play('bachhoa.active'); lens(scene).focus(c, 0.08, 520);
    await swarm(scene, 'hammer', 8, 460, (k, i, o) => {
      const a = (i / 8) * TAU + out(part(k, 0, 0.55)) * 1.2, r = mix(330, 235, out(part(k, 0, 0.4))) - into(part(k, 0.72, 1)) * 110;
      o.setPosition(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r).setAngle(a * 57.3 - 90 - Math.sin(part(k, 0.55, 0.78) * 3.14) * 34).setAlpha(clamp(k * 5));
    }, { w: [118, 118], depth: 1745 });
    play('bachhoa.ult');
    for (const [key, n] of [['fx-flame', 4], ['spark', 7]]) spray(scene, key, c, 520, { angle: { min: -125, max: -55 }, speed: { min: 480, max: 1150 }, gravityY: 1500, lifespan: 1000, scale: { start: key === 'spark' ? 1.8 : 0.9, end: 0 }, tint: [0xffe070, 0xff8a1a, 0xff4a1a], blendMode: 'ADD', quantity: n, frequency: 16 }, 1750);
    for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; jagged(scene, c, { x: c.x + Math.cos(a) * 420, y: c.y + Math.sin(a) * 380 }, 0xff7a1a, { hold: 420, fade: 320, width: 10, jitter: 34, depth: 7 }); }
  },

  // Băng hoa khổng lồ nở, gai băng đâm ra từng vòng, rồi cả bầu trời vỡ thành tuyết
  async nguyettam(scene, { c }) {
    const f = picture(scene, 'icebloom', c.x, c.y, 620, 6).setAlpha(0), full = f.scale; f.setScale(full * 0.1);
    play('nguyettam.ice'); scene.tweens.add({ targets: f, scale: full, alpha: 0.95, angle: 60, duration: 420, ease: 'Back.out' });
    await swarm(scene, 'shard', 44, 560, (k, i, o) => {
      const row = i % 2, a = (i / 44) * TAU + row * 0.07, grow = out(part(k, row * 0.22, 0.4 + row * 0.22)), r = (row ? 240 : 130) * grow;
      o.setPosition(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r).setAngle(a * 57.3 + 90).setAlpha(grow).setScale(o.size, o.size * 1.9 * grow);
    }, { w: [38, 54], tint: [0xd8f8ff, 0x7ad0f8, 0xffffff], depth: 1480 });
    play('nguyettam.ult'); fade(scene, f, 460);
    spray(scene, 'fx-flake', c, 120, { speed: { min: 180, max: 900 }, lifespan: 1200, scale: { start: 0.75, end: 0 }, rotate: spinning, tint: [0xffffff, 0x9ae4ff], quantity: 8 });
    spray(scene, 'fx-crescent2', c, 60, { speed: { min: 240, max: 620 }, scale: { start: 0.8, end: 0 }, rotate: spinning, tint: [0xd8f8ff], quantity: 4 });
  },

  // Đàn bướm kết thành dải lụa uốn quanh cả đội, vòng hoa ngọc hạ xuống
  async tinhtam(scene, { targets, c }) {
    const w = picture(scene, 'wreath', c.x, c.y - 420, 620, 1480).setAlpha(0);
    play('tinhtam.active'); scene.tweens.add({ targets: w, y: c.y, alpha: 0.95, angle: 100, duration: 760, ease: 'Cubic.out' });
    [80, 220, 360, 500, 640].forEach((x, i) => { const b = scene.add.image(x, 1280, 'beam').setOrigin(0.5, 1).setTint(i % 2 ? 0xd8ffe8 : 0x2ad090).setBlendMode('ADD').setDepth(4).setDisplaySize(190, 1300).setAlpha(0); scene.tweens.add({ targets: b, alpha: 0.6, x: x + (i % 2 ? 60 : -60), duration: 480, yoyo: true, onComplete: () => b.destroy() }); });
    await swarm(scene, 'jadefly', 84, 980, (k, i, o) => {
      const u = k * 1.5 - i * 0.0062, a = u * 8.5, t = targets[i % targets.length].center, go = into(part(k, 0.78, 1)), x = MID.x + Math.sin(a) * 285, y = c.y + Math.cos(a * 0.5) * 250 + Math.sin(i) * 16;
      o.setPosition(mix(x, t.x, go), mix(y, t.y, go)).setAlpha(clamp(u * 9)).setAngle(Math.cos(a) * 34).setScale(o.size * (0.25 + 0.75 * Math.abs(Math.sin(i * 1.3 + k * 46))), o.size);
    }, { w: [30, 56] });
    play('tinhtam.ult'); flash(scene, 0xd8ffe8, 0.4, 360); fade(scene, w, 420);
    for (const v of targets) spray(scene, 'fx-jadefly', v.center, 60, { speed: { min: 80, max: 320 }, scale: { start: 0.4, end: 0 }, quantity: 4 });
  },

  // Mặt trời nổ rồi mưa thiên thạch, mỗi quả để lại một hố lửa
  async daminh(scene, { me, targets }) {
    play('daminh.active');
    for (let i = 0; i < 20; i++) {
      const t = targets[i % targets.length].center, q = { x: t.x + rand(-100, 100), y: t.y + rand(-90, 90) }, a = { x: q.x + 420, y: q.y - 900 }, size = rand(60, 130);
      const o = picture(scene, 'rock', a.x, a.y, size * 0.7, 1712), hot = scene.add.image(a.x, a.y, 'glow').setTint(0xff6a1a).setBlendMode('ADD').setDepth(1711).setDisplaySize(size * 2.4, size * 2.4);
      const tail = scene.add.particles(0, 0, 'fx-flame', { follow: o, lifespan: 320, frequency: 9, speed: { min: 0, max: 50 }, scale: { start: size / 70, end: 0 }, tint: [0xff4a12, 0xffb040, 0xffe080], blendMode: 'ADD' }).setDepth(1710);
      tween(scene, { targets: [o, hot], x: q.x, y: q.y, duration: 250, ease: 'Quad.in' }).then(() => {
        o.destroy(); hot.destroy(); tail.stop(); scene.time.delayedCall(330, () => tail.destroy());
        burst(scene, q, [0xff3a12, 0xffd060], 12, 1.5); glow(scene, q, 0xff5a1a, size * 3.4, 380); ring(scene, q, 0xffa040, size * 1.6, 300, 12); if (i % 3 === 0) { play('daminh.hit'); lens(scene).shock(q, 0.4, 320, 220); scene.cameras.main.shake(80, 0.009); }
      });
      await wait(scene, 34);
    }
    await wait(scene, 250); play('daminh.ult');
  },

  // Chín phượng con tách ra từ tro, lượn chín đường vòng rồi lần lượt bổ xuống
  async hoalinh(scene, { me, targets, c }) {
    play('hoalinh.cry');
    const tails = [];
    const birds = swarm(scene, 'phoenix', 9, 920, (k, i, o) => {
      const t = targets[i % targets.length].center, side = i % 2 ? 1 : -1, u = part(k, i * 0.035, 0.7 + i * 0.035), e = u * u * (3 - 2 * u), v = 1 - e;
      const m = { x: MID.x + side * (260 + i * 30), y: c.y + me.dir * (60 + i * 34) }, x = v * v * c.x + 2 * v * e * m.x * 1.1 + e * e * t.x, y = v * v * (c.y - me.dir * 330) + 2 * v * e * m.y + e * e * t.y;
      steer(o, x, y); o.setAlpha(u >= 1 ? 0 : clamp(u * 8)).setScale(o.size * (0.6 + 0.4 * Math.abs(Math.sin(k * 30 + i))), o.size);
      if (!tails[i]) tails[i] = scene.add.particles(0, 0, 'fx-flame', { follow: o, lifespan: 380, frequency: 12, speed: { min: 0, max: 40 }, scale: { start: 0.9, end: 0 }, tint: [0xff4a1a, 0xffd860], blendMode: 'ADD' }).setDepth(1695);
      if (u >= 1 && !o.done) { o.done = true; tails[i].stop(); play('hoalinh.hit'); burst(scene, t, [0xff6a1a, 0xffe080], 16, 1.5); ring(scene, t, 0xffb040, 190, 340, 14); }
    }, { w: [190, 190], depth: 1715 });
    await birds; scene.time.delayedCall(400, () => tails.forEach((p) => p.destroy()));
    const g = picture(scene, 'phwings', c.x, c.y - 10, 820, 1700), s = g.scaleX; g.setScale(s * 0.2, s * 0.6);
    tween(scene, { targets: g, scaleX: s, scaleY: s, duration: 200, ease: 'Back.out' }).then(() => tween(scene, { targets: g, scaleX: s * 1.3, alpha: 0, duration: 420 })).then(() => g.destroy());
    play('hoalinh.ult');
  },

  // Năm vuốt xé toạc cả màn hình cùng lúc, đất trời đỏ máu
  async xichhuyet(scene, { c }) {
    const shade = scene.add.rectangle(0, TOP, SIZE.w, SIZE.h, 0x1a0004, 0.78).setOrigin(0).setDepth(1462).setAlpha(0);
    scene.tweens.add({ targets: shade, alpha: 1, duration: 90 }); lens(scene).focus(c, 0.1, 420); await wait(scene, 170);
    play('xichhuyet.ult');
    const marks = [-2, -1, 0, 1, 2].map((i) => { const q = { x: c.x + i * 96, y: c.y + i * 34 }; slash(scene, q, -62, 0xff2a14, { size: 1150, bow: 60, width: 46, dur: 360 }); return rip(scene, q, -62, 1250 - Math.abs(i) * 190, 0, 1470); });
    await wait(scene, 130);
    spray(scene, 'fx-shard', c, 90, { speed: { min: 260, max: 980 }, gravityY: 700, lifespan: 900, scale: { start: 0.8, end: 0 }, rotate: spinning, tint: [0xe00c18, 0x8a0410, 0xff7a2a], quantity: 9 });
    for (const o of marks) { burst(scene, o, [0xff3a14, 0xffc040], 14, 1.9); tween(scene, { targets: o, scaleY: o.scaleY * 3, alpha: 0, delay: 160, duration: 420, ease: 'Cubic.out' }).then(() => o.destroy()); }
    fade(scene, shade, 480);
  },
};
