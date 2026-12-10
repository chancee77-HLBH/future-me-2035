/* =========================================================
   ui.js — 共用工具：安全輸出、格式化、Toast、Modal、下載、圖表
   所有使用者輸入在插入 HTML 前都必須經過 FM.esc()
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});

  /* ---------- 安全與格式化 ---------- */
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  FM.esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ESC[c]);
  FM.$ = (s, r) => (r || document).querySelector(s);
  FM.$$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  FM.clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  /** 安全地把輸入轉成數字；非數字回傳預設值 */
  FM.num = (v, def = 0) => { const n = parseFloat(v); return Number.isFinite(n) ? n : def; };
  FM.fmt = (n, d = 0) => (Number.isFinite(n) ? n.toLocaleString('zh-TW', { maximumFractionDigits: d }) : '—');
  FM.money = (n) => (Number.isFinite(n) ? (n < 0 ? '-$' : '$') + FM.fmt(Math.abs(Math.round(n))) : '—');
  FM.short = (n) => {
    if (!Number.isFinite(n)) return '—';
    const a = Math.abs(n);
    if (a >= 1e8) return (n / 1e8).toFixed(1) + '億';
    if (a >= 1e4) return (n / 1e4).toFixed(a >= 1e5 ? 0 : 1) + '萬';
    return FM.fmt(Math.round(n));
  };
  FM.split = (s) => (Array.isArray(s) ? s : String(s || '').split('、').map((x) => x.trim()).filter(Boolean));
  FM.ul = (items, cls = 'dots') => '<ul class="' + cls + '">' + FM.split(items).map((i) => '<li>' + FM.esc(i) + '</li>').join('') + '</ul>';
  FM.chips = (items, cls = 'chip') => FM.split(items).map((i) => '<span class="' + cls + '">' + FM.esc(i) + '</span>').join('');
  FM.simTag = (t = '教學模擬') => '<span class="tag-sim" title="教學用途的模擬數值或情境，不代表真實數據或預測">⚗ ' + FM.esc(t) + '</span>';
  FM.ruleTag = (t = '規則式推薦') => '<span class="tag-rule" title="由網站內建規則計算，不是大型語言模型（LLM）生成">⚙ ' + FM.esc(t) + '</span>';
  FM.factTag = (t = '已發生的歷史') => '<span class="tag-fact">✓ ' + FM.esc(t) + '</span>';
  FM.futureTag = (t = '未來情境想像') => '<span class="tag-future">✦ ' + FM.esc(t) + '</span>';
  FM.reduced = () => document.body.classList.contains('reduce-motion') || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  FM.isTeacher = () => FM.state.mode === 'teacher';
  FM.uid = () => Math.random().toString(36).slice(2, 9);

  /** 確定性亂數（相同種子 → 相同結果），用於人生模擬的「相同條件」比較 */
  FM.rng = function (seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };


  /* ---------- 模組註冊與任務清單 ---------- */
  FM.modules = {};
  FM.register = (id, mod) => { FM.modules[id] = mod; };
  FM.MISSIONS = [
    { id: 'm1', num: '01', en: 'Welcome to the Future', zh: 'AI 時代的未來世界', icon: '🌐' },
    { id: 'm2', num: '02', en: 'Discover Yourself', zh: '探索自我與職涯方向', icon: '🧭' },
    { id: 'm3', num: '03', en: 'Future Career Encyclopedia', zh: '未來職業圖鑑', icon: '📚' },
    { id: 'm4', num: '04', en: 'Unlock Your Skills', zh: '未來職涯技能樹', icon: '🌳' },
    { id: 'm5', num: '05', en: 'Life Simulator 2035', zh: '未來人生模擬器', icon: '🎮' },
    { id: 'm6', num: '06', en: 'Will AI Replace My Job?', zh: '我的職業會被 AI 取代嗎？', icon: '🤖' },
    { id: 'm7', num: '07', en: 'Vibe Coding Lab', zh: 'AI 程式開發實驗室', icon: '⚡' },
    { id: 'm8', num: '08', en: 'One Person AI Company', zh: '一人 AI 創業公司', icon: '🚀' },
    { id: 'm9', num: '09', en: 'My Future Resume', zh: '打造 2035 年的自己', icon: '📄' },
    { id: 'm10', num: '10', en: 'Design Your Future', zh: '我的未來行動計畫', icon: '🎯' }
  ];
  FM.mission = (id) => FM.MISSIONS.find((m) => m.id === id);

  /* ---------- 共用版面片段 ---------- */
  FM.missionHead = function (m, goal, extra) {
    return '<header class="mission-head">' +
      '<div class="kicker">MISSION ' + FM.esc(m.num) + '</div>' +
      '<h1>' + FM.esc(m.en) + '</h1>' +
      '<div class="zh">' + FM.esc(m.zh) + '</div>' +
      '<p class="goal">' + goal + '</p>' + (extra || '') +
      '<div class="head-icon" aria-hidden="true">' + m.icon + '</div>' +
      '</header>';
  };
  FM.callout = (kind, icon, html) => '<div class="callout ' + kind + '"><span class="ci" aria-hidden="true">' + icon + '</span><div>' + html + '</div></div>';
  /** 教師備註區塊（學生模式不顯示） */
  FM.tnote = (title, html) => '<div class="tnote teacher-only"><h4>🎓 教師提示｜' + FM.esc(title) + '</h4>' + html + '</div>';

  /* ---------- Toast ---------- */
  FM.toast = function (msg, kind = 'info', ms = 2600) {
    const box = document.getElementById('toasts');
    if (!box) return;
    const el = document.createElement('div');
    el.className = 'toast toast-' + kind;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
  };

  /* ---------- Modal ---------- */
  let lastFocus = null;
  FM.modal = function (title, bodyHtml, opts = {}) {
    FM.closeModal();
    lastFocus = document.activeElement;
    const root = document.getElementById('modalRoot');
    root.innerHTML = '<div class="modal" role="dialog" aria-modal="true" aria-label="' + FM.esc(title) + '">' +
      '<div class="modal-box ' + (opts.size || '') + '">' +
      (title ? '<div class="modal-head"><h2>' + FM.esc(title) + '</h2><button class="icon-btn" data-close aria-label="關閉">✕</button></div>' : '') +
      '<div class="modal-body">' + bodyHtml + '</div></div></div>';
    const modal = root.firstChild;
    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-close]')) FM.closeModal();
    });
    const focusable = modal.querySelector('button, [href], input, select, textarea');
    if (focusable) focusable.focus();
    if (opts.onOpen) opts.onOpen(modal);
    return modal;
  };
  FM.closeModal = function () {
    const root = document.getElementById('modalRoot');
    if (root && root.firstChild) {
      root.innerHTML = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
  };
  if (typeof document !== 'undefined') document.addEventListener('keydown', (e) => { if (e.key === 'Escape') FM.closeModal(); });

  /** 徽章解鎖動畫 */
  FM.celebrate = function (b) {
    const colors = ['#8B5CF6', '#22D3EE', '#3B82F6', '#10B981', '#F59E0B', '#F472B6'];
    let confetti = '';
    if (!FM.reduced()) {
      for (let i = 0; i < 40; i++) {
        confetti += '<i style="left:' + Math.random() * 100 + '%;background:' + colors[i % 6] + ';animation-delay:' + (Math.random() * 0.6).toFixed(2) + 's"></i>';
      }
    }
    FM.modal('', '<div class="celebrate"><div class="confetti">' + confetti + '</div>' +
      '<div class="big" aria-hidden="true">' + b.icon + '</div>' +
      '<div class="kicker" style="color:var(--accent-text);letter-spacing:.2em;font-weight:800">ACHIEVEMENT UNLOCKED</div>' +
      '<h2 style="margin:6px 0">' + FM.esc(b.name) + '</h2><p class="muted">' + FM.esc(b.zh) + '</p>' +
      '<button class="btn btn-primary" data-close>太棒了！繼續探索</button></div>', { size: 'sm' });
  };

  /* ---------- 複製、下載、列印 ---------- */
  FM.copyText = async function (text) {
    try {
      if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
    } catch (e) { /* 改用備援方式 */ }
    try {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch (e) { return false; }
  };
  FM.download = function (name, text, mime = 'text/plain;charset=utf-8') {
    const blob = new Blob(['﻿' + text], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  };
  /** 只列印指定元素：複製到 #printArea，再呼叫瀏覽器列印（可另存 PDF） */
  FM.printEl = function (el) {
    let area = document.getElementById('printArea');
    if (!area) { area = document.createElement('div'); area.id = 'printArea'; document.body.appendChild(area); }
    area.innerHTML = '';
    area.appendChild(el.cloneNode(true));
    document.body.classList.add('printing');
    const done = () => { document.body.classList.remove('printing'); area.innerHTML = ''; window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(() => { window.print(); setTimeout(done, 500); }, 50);
  };

  /** 動態數字 */
  FM.countUp = function (el, to, dur = 900, fmt = FM.fmt) {
    if (!el) return;
    if (FM.reduced() || !Number.isFinite(to)) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(to * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /** 依 name 讀取表單欄位（字串已 trim，長度限制） */
  FM.readForm = function (root, max = 400) {
    const out = {};
    FM.$$('[name]', root).forEach((el) => {
      if (el.type === 'checkbox') {
        if (!out[el.name]) out[el.name] = [];
        if (el.checked) out[el.name].push(el.value);
      } else {
        out[el.name] = String(el.value || '').slice(0, max).trim();
      }
    });
    return out;
  };

  /* =========================================================
     SVG 圖表（無外部函式庫）
     ========================================================= */
  const C = (FM.charts = {});
  C.colors = ['#8B5CF6', '#22D3EE', '#3B82F6', '#10B981', '#F59E0B', '#F472B6', '#F43F5E'];
  function niceMax(v) {
    if (v <= 0) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(v)));
    const n = v / p;
    return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
  }
  function legend(items) {
    return '<div class="legend">' + items.map((s) => '<span><i style="background:' + s.color + '"></i>' + FM.esc(s.name) + '</span>').join('') + '</div>';
  }

  /** 折線圖：series=[{name,color,values}], labels=[...] */
  C.line = function (series, labels, o = {}) {
    const W = 640, H = o.h || 280, pl = 58, pr = 18, pt = 14, pb = 40;
    const all = series.flatMap((s) => s.values).filter(Number.isFinite);
    let max = Math.max(0, ...all), min = Math.min(0, ...all);
    if (o.max != null) max = o.max; else max = niceMax(max);
    if (o.min != null) min = o.min; else if (min < 0) min = -niceMax(-min);
    if (max === min) max = min + 1;
    const n = labels.length;
    const x = (i) => pl + (n <= 1 ? (W - pl - pr) / 2 : (i * (W - pl - pr)) / (n - 1));
    const y = (v) => pt + ((max - v) * (H - pt - pb)) / (max - min);
    const fmt = o.fmt || FM.short;
    let g = '';
    for (let k = 0; k <= 4; k++) {
      const v = min + ((max - min) * k) / 4;
      g += '<line class="gridline" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '"/>' +
        '<text x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + FM.esc(fmt(v)) + '</text>';
    }
    if (min < 0) g += '<line class="zero" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(0) + '" y2="' + y(0) + '"/>';
    const step = Math.max(1, Math.ceil(n / 9));
    labels.forEach((l, i) => {
      if (i % step === 0 || i === n - 1) g += '<text x="' + x(i) + '" y="' + (H - pb + 18) + '" text-anchor="middle">' + FM.esc(l) + '</text>';
    });
    const lines = series.map((s) => {
      const pts = s.values.map((v, i) => (Number.isFinite(v) ? x(i) + ',' + y(v) : null)).filter(Boolean).join(' ');
      const dash = s.dash ? ' stroke-dasharray="6 5"' : '';
      return '<polyline fill="none" stroke="' + s.color + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"' + dash + ' points="' + pts + '"/>' +
        (n <= 24 ? s.values.map((v, i) => (Number.isFinite(v) ? '<circle cx="' + x(i) + '" cy="' + y(v) + '" r="3.5" fill="' + s.color + '"><title>' + FM.esc(s.name + '｜' + labels[i] + '：' + fmt(v)) + '</title></circle>' : '')).join('') : '');
    }).join('');
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + FM.esc(o.title || '折線圖') + '">' +
      '<line class="axis" x1="' + pl + '" x2="' + pl + '" y1="' + pt + '" y2="' + (H - pb) + '"/>' + g + lines + '</svg>' + legend(series) + '</div>';
  };

  /** 直條圖：items=[{label,value,color}] */
  C.bars = function (items, o = {}) {
    const W = 640, H = o.h || 260, pl = 58, pr = 12, pt = 18, pb = 44;
    const vals = items.map((d) => d.value);
    let max = niceMax(Math.max(0, ...vals)), min = Math.min(0, ...vals);
    if (min < 0) min = -niceMax(-min);
    if (max === min) max = 1;
    const y = (v) => pt + ((max - v) * (H - pt - pb)) / (max - min);
    const bw = (W - pl - pr) / Math.max(1, items.length);
    const fmt = o.fmt || FM.short;
    let g = '';
    for (let k = 0; k <= 4; k++) {
      const v = min + ((max - min) * k) / 4;
      g += '<line class="gridline" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(v) + '" y2="' + y(v) + '"/><text x="' + (pl - 8) + '" y="' + (y(v) + 4) + '" text-anchor="end">' + FM.esc(fmt(v)) + '</text>';
    }
    items.forEach((d, i) => {
      const x0 = pl + i * bw + bw * 0.18, w = bw * 0.64;
      const y0 = y(Math.max(0, d.value)), h = Math.abs(y(d.value) - y(0));
      g += '<rect x="' + x0 + '" y="' + y0 + '" width="' + w + '" height="' + Math.max(1, h) + '" rx="6" fill="' + (d.color || C.colors[i % 7]) + '"><title>' + FM.esc(d.label + '：' + fmt(d.value)) + '</title></rect>' +
        '<text x="' + (x0 + w / 2) + '" y="' + (H - pb + 18) + '" text-anchor="middle">' + FM.esc(d.label) + '</text>' +
        '<text x="' + (x0 + w / 2) + '" y="' + (d.value >= 0 ? y0 - 6 : y0 + h + 14) + '" text-anchor="middle" style="fill:var(--text);font-weight:700">' + FM.esc(fmt(d.value)) + '</text>';
    });
    if (min < 0) g += '<line class="zero" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y(0) + '" y2="' + y(0) + '"/>';
    return '<div class="chart"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + FM.esc(o.title || '長條圖') + '">' + g + '</svg></div>';
  };

  /** 100% 堆疊長條：rows=[{label, parts:[{name,value,color}]}] */
  C.stacked = function (rows, o = {}) {
    const names = rows[0] ? rows[0].parts : [];
    return '<div class="chart" role="img" aria-label="' + FM.esc(o.title || '堆疊長條圖') + '">' + rows.map((r) => {
      const total = r.parts.reduce((a, p) => a + p.value, 0) || 1;
      return '<div class="stack-row"><span>' + FM.esc(r.label) + '</span><div class="stackbar">' + r.parts.map((p) => {
        const pct = (p.value / total) * 100;
        return '<span style="width:' + pct + '%;background:' + p.color + '" title="' + FM.esc(p.name + ' ' + Math.round(pct) + '%') + '">' + (pct >= 12 ? Math.round(pct) + '%' : '') + '</span>';
      }).join('') + '</div></div>';
    }).join('') + legend(names) + '</div>';
  };

  /** 圓環圖：parts=[{name,value,color}] */
  C.donut = function (parts, o = {}) {
    const total = parts.reduce((a, p) => a + p.value, 0) || 1;
    const R = 70, CIRC = 2 * Math.PI * R;
    let off = 0;
    const arcs = parts.map((p) => {
      const len = (p.value / total) * CIRC;
      const s = '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="' + p.color + '" stroke-width="26" stroke-dasharray="' + len + ' ' + (CIRC - len) + '" stroke-dashoffset="' + -off + '" transform="rotate(-90 100 100)"><title>' + FM.esc(p.name + '：' + Math.round((p.value / total) * 100) + '%') + '</title></circle>';
      off += len;
      return s;
    }).join('');
    return '<div class="chart"><svg viewBox="0 0 200 200" style="max-width:240px;margin:0 auto" role="img" aria-label="' + FM.esc(o.title || '圓環圖') + '">' +
      '<circle cx="100" cy="100" r="' + R + '" fill="none" stroke="var(--panel-2)" stroke-width="26"/>' + arcs +
      '<text x="100" y="96" text-anchor="middle" style="font-size:24px;font-weight:900;fill:var(--text)">' + FM.esc(o.center || '') + '</text>' +
      '<text x="100" y="118" text-anchor="middle" style="font-size:11px">' + FM.esc(o.sub || '') + '</text></svg>' +
      '<div class="legend">' + parts.map((p) => '<span><i style="background:' + p.color + '"></i>' + FM.esc(p.name) + ' ' + Math.round((p.value / total) * 100) + '%</span>').join('') + '</div></div>';
  };

  /** 雷達圖：labels=[...], values=[0..100] */
  C.radar = function (labels, values, o = {}) {
    const S = 340, c = S / 2, R = 120, n = labels.length;
    const pt = (i, r) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [c + r * Math.cos(a), c + r * Math.sin(a)]; };
    let g = '';
    [0.25, 0.5, 0.75, 1].forEach((k) => {
      g += '<polygon fill="none" class="gridline" points="' + labels.map((_, i) => pt(i, R * k).join(',')).join(' ') + '"/>';
    });
    labels.forEach((l, i) => {
      const [x, y] = pt(i, R), [tx, ty] = pt(i, R + 26);
      g += '<line class="gridline" x1="' + c + '" y1="' + c + '" x2="' + x + '" y2="' + y + '"/>' +
        '<text x="' + tx + '" y="' + (ty + 4) + '" text-anchor="middle" style="font-size:13px;font-weight:700;fill:var(--text)">' + FM.esc(l) + '</text>';
    });
    const poly = values.map((v, i) => pt(i, (R * FM.clamp(v, 0, 100)) / 100).join(',')).join(' ');
    const dots = values.map((v, i) => { const [x, y] = pt(i, (R * FM.clamp(v, 0, 100)) / 100); return '<circle cx="' + x + '" cy="' + y + '" r="4" fill="#22D3EE"><title>' + FM.esc(labels[i] + '：' + Math.round(v)) + '</title></circle>'; }).join('');
    return '<div class="chart"><svg viewBox="-20 -10 ' + (S + 40) + ' ' + (S + 20) + '" style="max-width:420px;margin:0 auto" role="img" aria-label="' + FM.esc(o.title || '雷達圖') + '">' + g +
      '<polygon points="' + poly + '" fill="rgba(139,92,246,.35)" stroke="#8B5CF6" stroke-width="2.5"/>' + dots + '</svg></div>';
  };
})();
