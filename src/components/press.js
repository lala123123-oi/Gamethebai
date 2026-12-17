// Chạm: chỉ tính khi ngón tay nhấn xuống và nhấc lên trên cùng một vật.
// Phaser báo 'pointerup' cả khi ngón tay vuốt từ nơi khác tới rồi mới nhấc, dễ bấm nhầm lúc cuộn hay kéo thẻ
export function onPress(target, fn) {
  let held = false;
  return target.on('pointerdown', () => { held = true; }).on('pointerout', () => { held = false; }).on('pointerup', () => { if (held) { held = false; fn(); } });
}
