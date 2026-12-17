// Hình của trạng thái trên thẻ tướng: cháy thì có lửa, trói thì có rễ...
// Mỗi mục nhận scene, trả về các vật sẽ nằm đè lên thẻ. Trạng thái không có ở đây thì chỉ hiện chữ.
const LEFT = -58, RIGHT = 58;
const sparks = (scene, cfg) => scene.add.particles(0, 0, 'spark', { x: { min: LEFT, max: RIGHT }, blendMode: 'ADD', ...cfg });

// Vòng khí hộ thể quanh thẻ
function barrier(scene, tint, width) {
  const g = scene.add.graphics().setBlendMode('ADD'), pts = [[-62, -90], [62, -90], [76, -76], [76, 76], [62, 90], [-62, 90], [-76, 76], [-76, -76]].map(([x, y]) => ({ x, y }));
  g.fillStyle(tint, 0.13).fillPoints(pts, true).lineStyle(width * 2.6, tint, 0.28).strokePoints(pts, true).lineStyle(width, tint, 0.95).strokePoints(pts, true);
  scene.tweens.add({ targets: g, alpha: 0.5, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  return g;
}

const LOOK = {
  burn: (s) => [sparks(s, { y: 66, speedY: { min: -170, max: -80 }, lifespan: 620, frequency: 32, scale: { start: 1.5, end: 0 }, tint: [0xff5a20, 0xff9a3c, 0xffd060] })],
  // Ma hỏa đỏ tím, cháy cao hơn lửa thường
  hellfire: (s) => [s.add.rectangle(0, 0, 126, 157, 0x7a0a3a, 0.2), s.add.particles(0, 0, 'fx-hellflame', { x: { min: LEFT, max: RIGHT }, y: 60, speedY: { min: -150, max: -70 }, lifespan: 620, frequency: 90, scale: { start: 0.42, end: 0 } }), sparks(s, { y: 66, speedY: { min: -240, max: -110 }, lifespan: 700, frequency: 46, scale: { start: 1.3, end: 0 }, tint: [0xff2a2a, 0xa040ff] })],
  // Bốn cánh băng bay chậm quanh thẻ
  coldheart: (s) => {
    const spin = s.add.container(0, 0, [0, 1, 2, 3].map((i) => s.add.image(Math.cos(i * 1.571) * 80, Math.sin(i * 1.571) * 80, 'fx-icepetal').setScale(0.46).setAngle(i * 90 + 90)));
    s.tweens.add({ targets: spin, angle: -360, duration: 3200, repeat: -1 });
    return [spin, sparks(s, { y: -60, speedY: { min: 20, max: 60 }, lifespan: 1300, frequency: 120, scale: { start: 0.7, end: 0 }, tint: 0xd8f6ff })];
  },
  embers: (s) => [sparks(s, { y: 70, speedY: { min: -130, max: -50 }, speedX: { min: -30, max: 30 }, lifespan: 1100, frequency: 60, scale: { start: 1.1, end: 0 }, tint: [0xff2a2a, 0xff8a3a, 0xa040ff] })],
  poison: (s) => [s.add.rectangle(0, 0, 126, 157, 0x3a8a1a, 0.22), sparks(s, { y: 64, speedY: { min: -80, max: -35 }, lifespan: 1100, frequency: 70, scale: { start: 0.5, end: 1.3 }, alpha: { start: 0.9, end: 0 }, tint: [0x7ae02a, 0xc8ff5a] })],
  // Ấn đầu lâu đóng ở góc thẻ, độc tím xanh sủi lên
  venom: (s) => {
    const m = s.add.image(42, 34, 'fx-venommark'); m.setScale(62 / m.width);
    s.tweens.add({ targets: m, alpha: 0.6, scale: m.scale * 1.15, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return [s.add.rectangle(0, 0, 126, 157, 0x3a0a5a, 0.18), m, sparks(s, { y: 66, speedY: { min: -130, max: -50 }, lifespan: 1000, frequency: 46, scale: { start: 0.5, end: 1.4 }, alpha: { start: 0.9, end: 0 }, tint: [0x9aff2a, 0xb05aff] })];
  },
  weaken: (s) => [sparks(s, { y: -60, speedY: { min: 60, max: 110 }, lifespan: 1000, frequency: 90, scale: { start: 0.9, end: 0 }, tint: 0x7a8aff })],
  slow: (s) => [s.add.rectangle(0, 0, 126, 157, 0x5a88d8, 0.28), sparks(s, { y: -62, speedY: { min: 22, max: 50 }, lifespan: 1700, frequency: 130, scale: { start: 0.7, end: 0.1 }, tint: 0xc8dcff })],
  rally: (s) => [...[LEFT - 8, RIGHT + 8].map((x) => sparks(s, { x: { min: x - 6, max: x + 6 }, y: 60, speedY: { min: -240, max: -150 }, lifespan: 560, frequency: 42, scale: { start: 1.1, end: 0 }, tint: 0xff4a3a }))],
  // Mắt sói vàng trên mép thẻ, sao li ti bay lên
  sharp: (s) => {
    const g = s.add.graphics({ y: -62 }).setBlendMode('ADD'); for (const d of [-1, 1]) g.fillStyle(0xffd45a, 0.4).fillPoints([[8, 9], [40, -14], [44, -2], [24, 13]].map(([x, y]) => ({ x: x * d, y })), true).fillStyle(0xfff4c0, 1).fillPoints([[13, 6], [35, -8], [25, 8]].map(([x, y]) => ({ x: x * d, y })), true);
    s.tweens.add({ targets: g, alpha: 0.45, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    return [g, s.add.particles(0, 0, 'fx-star', { x: { min: LEFT, max: RIGHT }, y: 64, speedY: { min: -110, max: -40 }, lifespan: 1000, frequency: 110, scale: { start: 0.22, end: 0 }, tint: [0xffd45a, 0xffffff], blendMode: 'ADD' })];
  },
  // Bốn mũi tên sao bay vòng quanh thẻ
  fierce: (s) => {
    const spin = s.add.container(0, 0, [0, 1, 2, 3].map((i) => s.add.image(Math.cos(i * 1.571 + 0.785) * 84, Math.sin(i * 1.571 + 0.785) * 84, 'fx-stararrow').setScale(0.24).setAngle(i * 90 + 135)));
    s.tweens.add({ targets: spin, angle: 360, duration: 2400, repeat: -1 });
    return [spin, ...[LEFT - 6, RIGHT + 6].map((x) => sparks(s, { x: { min: x - 5, max: x + 5 }, y: 62, speedY: { min: -260, max: -150 }, lifespan: 520, frequency: 60, scale: { start: 1, end: 0 }, tint: 0xff9a3a }))];
  },
  swift: (s) => [sparks(s, { y: 70, speedY: { min: -420, max: -280 }, lifespan: 420, frequency: 26, scaleX: 0.25, scaleY: { start: 3, end: 0 }, tint: [0xa8dcff, 0xffffff] })],
  root: (s) => [-1, 1].map((k) => {
    const r = s.add.image(k * 62, 86, 'fx-root').setOrigin(0.5, 1).setScale(0.48).setAngle(-k * 14).setFlipX(k > 0);
    s.tweens.add({ targets: r, scaleY: { from: 0, to: 0.48 }, duration: 260, ease: 'Back.out' });
    return r;
  }),
  stun: (s) => {
    const spin = s.add.container(0, 0, [0, 1, 2].map((i) => s.add.star(Math.cos(i * 2.094) * 52, Math.sin(i * 2.094) * 52, 5, 7, 16, 0xffe08a).setStrokeStyle(2, 0x5a3410)));
    s.tweens.add({ targets: spin, angle: 360, duration: 1300, repeat: -1 });
    return [s.add.container(0, -74, [spin]).setScale(1, 0.42)];
  },
  freeze: (s) => {
    const ice = s.add.image(0, 0, 'fx-iceblock').setDisplaySize(166, 200).setAlpha(0.8);
    s.tweens.add({ targets: ice, scaleX: { from: ice.scaleX * 1.4, to: ice.scaleX }, scaleY: { from: ice.scaleY * 1.4, to: ice.scaleY }, duration: 200, ease: 'Back.out' });
    return [ice, sparks(s, { y: -60, speedY: { min: 20, max: 60 }, lifespan: 1200, frequency: 110, scale: { start: 0.7, end: 0 }, tint: 0xe8fbff })];
  },
  demon: (s) => [sparks(s, { y: 72, speedY: { min: -300, max: -160 }, lifespan: 520, frequency: 30, scale: { start: 1.3, end: 0 }, tint: [0x8a0a1a, 0xff5a1a] })],
  // Ba thanh kiếm ảnh bay vòng quanh thẻ
  swordheart: (s) => {
    const spin = s.add.container(0, 0, [0, 1, 2].map((i) => s.add.image(Math.cos(i * 2.094) * 82, Math.sin(i * 2.094) * 82, 'fx-soul').setScale(0.2).setAngle(i * 120 + 180)));
    s.tweens.add({ targets: spin, angle: 360, duration: 2600, repeat: -1 });
    return [spin, sparks(s, { y: 66, speedY: { min: -120, max: -50 }, lifespan: 800, frequency: 70, scale: { start: 1, end: 0 }, tint: [0x8a4aff, 0xe6dcff] })];
  },
  bloodlust: (s) => [sparks(s, { y: 60, speedY: { min: -70, max: -20 }, lifespan: 900, frequency: 90, scale: { start: 1, end: 0 }, tint: 0xe01020 })],
  guard: (s) => [barrier(s, 0xe8b84a, 3)],
  shield: (s) => [barrier(s, 0x9ad8ff, 2)],
  immortal: (s) => [barrier(s, 0xffe08a, 7), sparks(s, { y: 70, speedY: { min: -110, max: -60 }, lifespan: 1100, frequency: 70, scale: { start: 0.9, end: 0 }, tint: 0xffe8a0 })],
  mark: (s) => [s.add.image(50, -66, 'fx-letter').setScale(0.46).setAngle(14)],
};

// Giữ các hình khớp với danh sách trạng thái hiện có
export class StatusLayer {
  constructor(scene) {
    this.scene = scene;
    this.box = scene.add.container();
    this.shown = new Map();
  }

  sync(ids) {
    for (const [id, objs] of this.shown) if (!ids.includes(id)) { objs.forEach((o) => this.drop(o)); this.shown.delete(id); }
    for (const id of ids) if (LOOK[id] && !this.shown.has(id)) { const objs = LOOK[id](this.scene); this.box.add(objs); this.shown.set(id, objs); }
  }

  drop(o) {
    o.list?.forEach((child) => this.drop(child));
    this.scene.tweens.killTweensOf(o);
    o.destroy();
  }
}
