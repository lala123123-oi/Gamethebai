// Tranh của từng tướng trong src/art/<tướng>/: lobby_model (sảnh chờ, nền trong), card_avatar (ảnh thẻ), card_avatar_awake (ảnh thẻ khi đã tiến hóa), ultimate_art (tranh tuyệt kỹ 16:9).
// Muốn dùng tranh của mình thì thả file .png hoặc .jpg cùng tên vào thư mục của tướng: nó được ưu tiên hơn bản .webp có sẵn.
const ART = {};
for (const [path, url] of Object.entries(import.meta.glob('../art/*/*.{webp,jpg,png}', { eager: true, query: '?url', import: 'default' }))) {
  const [, id, kind, ext] = path.match(/art\/(\w+)\/(\w+)\.(\w+)$/), own = ext !== 'webp', key = `${id}/${kind}`;
  if (!ART[key] || own) ART[key] = { url, own };
}
export function artUrl(id, kind) {
  const base = ART[`${id}/card_avatar`];
  if (kind === 'card_avatar_awake' && base?.own && !ART[`${id}/${kind}`]?.own) return base.url; // đã thay ảnh thẻ thì không quay lại người cũ lúc tiến hóa
  return ART[`${id}/${kind}`]?.url;
}
