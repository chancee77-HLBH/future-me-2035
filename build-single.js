// 產生單檔離線版：node build-single.js → future-me-2035-offline.html
const fs = require('fs'), path = require('path');
let html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
html = html.replace(/<link[^>]+href="(css\/[^"?]+)(?:\?[^"]*)?"[^>]*>/g, (m, f) =>
  '<style>\n' + fs.readFileSync(path.join(__dirname, f), 'utf8') + '\n</style>');
html = html.replace(/<script src="(js\/[^"?]+)(?:\?[^"]*)?"><\/script>/g, (m, f) =>
  '<script>\n' + fs.readFileSync(path.join(__dirname, f), 'utf8').replace(/<\/script/gi, '<\\/script') + '\n</script>');
fs.writeFileSync(path.join(__dirname, 'future-me-2035-offline.html'), html);
console.log('OK', (html.length / 1024).toFixed(0) + ' KB', 'remaining external refs:', (html.match(/(src|href)="(css|js)\//g) || []).length);
