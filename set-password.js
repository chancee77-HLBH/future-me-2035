// 更換教師模式密碼：node set-password.js 新密碼
// 只會把「鹽＋雜湊值」寫入 js/teacher-auth.js（不存明文），並自動重建 index.html 與離線版。
const fs = require('fs'), path = require('path'), crypto = require('crypto'), vm = require('vm');
const pw = (process.argv[2] || '').trim();
if (pw.length < 4) { console.error('用法：node set-password.js 新密碼（至少 4 個字元）'); process.exit(1); }
const file = path.join(__dirname, 'js', 'teacher-auth.js');
let src = fs.readFileSync(file, 'utf8');
const ctx = { console }; ctx.globalThis = ctx; vm.createContext(ctx); vm.runInContext(src, ctx);
const salt = 'fm2035-' + crypto.randomBytes(8).toString('hex');
const iter = 20000;
const hash = ctx.FM.hashPassword(pw, salt, iter);
src = src.replace(/const TEACHER_AUTH = \{[^}]*\};/, `const TEACHER_AUTH = { salt: '${salt}', iter: ${iter}, hash: '${hash}' };`);
fs.writeFileSync(file, src);
console.log('已更新教師密碼（只儲存雜湊值）。');
require('./build-single.js');
