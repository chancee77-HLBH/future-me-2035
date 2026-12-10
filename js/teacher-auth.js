/* ==========================================================
   teacher-auth.js — 教師模式密碼
   ----------------------------------------------------------
   ・程式碼中不存放明文密碼，只存「鹽＋重複 SHA-256」後的雜湊值。
   ・更換密碼：node set-password.js 新密碼  → 會改寫下方 TEACHER_AUTH 並重建單檔版。
   ・限制說明：純前端網站無法做到真正的權限控管（懂開發者工具的人仍可繞過），
     此密碼的目的是避免學生「直接點一下」就進入教師模式。教師模式不含任何個人資料。
   ========================================================== */
(function (root) {
  'use strict';
  const FM = (root.FM = root.FM || {});

  // ↓ 由 set-password.js 產生，請勿手動修改
  const TEACHER_AUTH = { salt: 'fm2035-672f93d48710b58a', iter: 20000, hash: '2b89cfcd0f38dff65cdbd113dbadda7d069e6cccd82275b1815fcf4bfc72c787' };

  /* ---------- 純 JavaScript SHA-256（不依賴 crypto.subtle，file:// 也能用） ---------- */
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2]);

  function utf8(str) {
    const out = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c >= 0xd800 && c < 0xdc00 && i + 1 < str.length) { c = 0x10000 + ((c - 0xd800) << 10) + (str.charCodeAt(++i) - 0xdc00); }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }

  /** bytes（陣列）→ 32 bytes 的 SHA-256 */
  function sha256Bytes(bytes) {
    const len = bytes.length;
    const total = ((len + 9 + 63) >> 6) << 6;
    const m = new Uint8Array(total);
    m.set(bytes);
    m[len] = 0x80;
    const bits = len * 8;
    m[total - 4] = (bits >>> 24) & 255; m[total - 3] = (bits >>> 16) & 255; m[total - 2] = (bits >>> 8) & 255; m[total - 1] = bits & 255;
    m[total - 5] = Math.floor(bits / 4294967296) & 255;
    const H = new Uint32Array([0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19]);
    const W = new Uint32Array(64);
    for (let off = 0; off < total; off += 64) {
      for (let i = 0; i < 16; i++) W[i] = (m[off + i * 4] << 24) | (m[off + i * 4 + 1] << 16) | (m[off + i * 4 + 2] << 8) | m[off + i * 4 + 3];
      for (let i = 16; i < 64; i++) {
        const a = W[i - 15], b = W[i - 2];
        const s0 = ((a >>> 7) | (a << 25)) ^ ((a >>> 18) | (a << 14)) ^ (a >>> 3);
        const s1 = ((b >>> 17) | (b << 15)) ^ ((b >>> 19) | (b << 13)) ^ (b >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) >>> 0;
      }
      let a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (let i = 0; i < 64; i++) {
        const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        const ch = (e & f) ^ (~e & g);
        const t1 = (h + S1 + ch + K[i] + W[i]) >>> 0;
        const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        const mj = (a & b) ^ (a & c) ^ (b & c);
        const t2 = (S0 + mj) >>> 0;
        h = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      H[0] += a; H[1] += b; H[2] += c; H[3] += d; H[4] += e; H[5] += f; H[6] += g; H[7] += h;
    }
    const out = new Array(32);
    for (let i = 0; i < 8; i++) { out[i * 4] = H[i] >>> 24; out[i * 4 + 1] = (H[i] >>> 16) & 255; out[i * 4 + 2] = (H[i] >>> 8) & 255; out[i * 4 + 3] = H[i] & 255; }
    return out;
  }
  const hex = (bytes) => bytes.map((b) => (b < 16 ? '0' : '') + b.toString(16)).join('');
  FM.sha256 = (str) => hex(sha256Bytes(utf8(str)));

  /** 鹽＋密碼，重複雜湊 iter 次（拉長暴力猜測時間） */
  FM.hashPassword = function (pw, salt, iter) {
    const saltBytes = utf8(salt);
    let h = sha256Bytes(saltBytes.concat(utf8(String(pw))));
    for (let i = 1; i < iter; i++) h = sha256Bytes(h.concat(saltBytes));
    return hex(h);
  };

  /* ---------- 驗證與嘗試次數限制 ---------- */
  let fails = 0, lockUntil = 0;
  FM.teacherAuth = {
    config: TEACHER_AUTH,
    /** 回傳 { ok, locked, wait }（wait：剩餘鎖定秒數） */
    check(pw) {
      const now = Date.now();
      if (now < lockUntil) return { ok: false, locked: true, wait: Math.ceil((lockUntil - now) / 1000) };
      const ok = String(pw || '').length > 0 && FM.hashPassword(String(pw).trim(), TEACHER_AUTH.salt, TEACHER_AUTH.iter) === TEACHER_AUTH.hash;
      if (ok) { fails = 0; return { ok: true }; }
      fails += 1;
      if (fails >= 5) { lockUntil = now + 30000; fails = 0; return { ok: false, locked: true, wait: 30 }; }
      return { ok: false, left: 5 - fails };
    },
    _reset() { fails = 0; lockUntil = 0; }
  };
})(typeof window !== 'undefined' ? window : globalThis);
