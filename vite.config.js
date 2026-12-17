// Gói cả game (mã, kiểu, phông chữ) vào một file dist/index.html: chép sang điện thoại hay đặt lên mạng đều chạy.
const oneFile = {
  name: 'one-file', enforce: 'post',
  generateBundle(_, bundle) {
    const html = bundle['index.html'];
    for (const [key, file] of Object.entries(bundle)) {
      const tag = file.type === 'chunk' ? new RegExp(`<script[^>]*${file.fileName}[^>]*></script>`) : new RegExp(`<link[^>]*${file.fileName}[^>]*>`);
      if (key === 'index.html' || !tag.test(html.source)) continue;
      if (file.type === 'chunk') html.source = html.source.replace(tag, '').replace('</body>', () => `<script type="module">${file.code.replaceAll('</script', '<\\/script')}</script>\n</body>`);
      else html.source = html.source.replace(tag, () => `<style>${file.source}</style>`);
      delete bundle[key];
    }
  },
};
// es2022 vì main.js dùng top-level await.
export default { base: './', plugins: [oneFile], build: { target: 'es2022', chunkSizeWarningLimit: 2000, assetsInlineLimit: 1e8, cssCodeSplit: false, modulePreload: false } };
