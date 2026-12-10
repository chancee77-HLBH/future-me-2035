// 產生單檔版：node build-single.js
// 以 source.html（開發用，引用 css/ 與 js/）為範本，把所有 CSS／JS 內嵌，輸出：
//   index.html                  → 線上版（GitHub Pages 只需載入 1 個檔案，課堂多人連線較穩定）
//   future-me-2035-offline.html → 離線版（可直接雙擊開啟）
const fs = require('fs'), path = require('path');
let html = fs.readFileSync(path.join(__dirname, 'source.html'), 'utf8');
html = html.replace(/<link[^>]+href="(css\/[^"?]+)(?:\?[^"]*)?"[^>]*>/g, (m, f) =>
  '<style>\n' + fs.readFileSync(path.join(__dirname, f), 'utf8') + '\n</style>');
html = html.replace(/<script src="(js\/[^"?]+)(?:\?[^"]*)?"><\/script>/g, (m, f) =>
  '<script>\n' + fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>');
const note = '<!-- 此檔案由 build-single.js 自動產生，請修改 source.html、css/、js/ 後重新執行 node build-single.js -->\n';
html = html.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n' + note);
for (const out of ['index.html', 'future-me-2035-offline.html']) fs.writeFileSync(path.join(__dirname, out), html);
console.log('OK', (html.length / 1024).toFixed(0) + ' KB', 'remaining external refs:', (html.match(/(src|href)="(css|js)\//g) || []).length);
