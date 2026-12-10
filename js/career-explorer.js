/* =========================================================
   Mission 03｜Future Career Encyclopedia — 未來職業圖鑑
   搜尋、分類、收藏、比較（2–3 種）
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  let q = '', cat = 'all', favOnly = false, compare = [];

  const SECTIONS = [
    ['intro', '📖', '職業介紹'], ['work', '🛠️', '主要工作內容'], ['know', '📘', '所需專業知識'], ['majors', '🎓', '建議探索的大學科系'],
    ['certs', '📜', '相關證照或資格'], ['ai', '🤖', 'AI 可以協助的工作'], ['human', '🧑', '人類仍需負責的工作'], ['challenge', '⛰️', '未來可能面臨的挑戰'],
    ['aiSkills', '⚡', '建議培養的 AI 技能'], ['hs', '🏫', '高中階段的準備方式'], ['vibe', '💡', '可以用 Vibe Coding 製作的專案'], ['scene', '🎯', '實際的職場問題情境']
  ];
  const LIST_FIELDS = ['work', 'know', 'majors', 'ai', 'human', 'aiSkills', 'hs'];

  function filtered() {
    const kw = q.trim().toLowerCase();
    return FM.careers.filter((c) => {
      if (cat !== 'all' && c.cat !== cat) return false;
      if (favOnly && FM.state.favorites.indexOf(c.id) < 0) return false;
      if (!kw) return true;
      return [c.name, c.intro, c.work, c.majors, c.know, FM.CATS[c.cat].name].join(' ').toLowerCase().indexOf(kw) >= 0;
    });
  }

  function render(root, params) {
    const m = FM.mission('m3');
    root.innerHTML = FM.missionHead(m, '探索 ' + FM.careers.length + ' 種職業：工作內容、科系、證照、AI 如何協助、人類仍需負責的事，以及高中可以怎麼準備。至少深入閱讀 5 種職業即可獲得徽章。') +
      FM.tnote('25–35 分鐘：職業圖鑑', '<ul class="dots"><li>請學生說出感興趣的職業，現場搜尋並打開詳細資料。</li><li>重點討論「AI 可以協助」vs「人類仍需負責」兩欄。</li><li>用「比較」功能並排 2–3 種職業，引導學生發現共通能力（例如溝通、查證）。</li><li>最後讀一則「職場問題情境」，請學生口頭回答。</li></ul>') +
      '<div class="card mt"><div class="row">' +
      '<input class="input" style="flex:1;min-width:200px" type="search" id="cSearch" placeholder="🔍 搜尋職業、科系或關鍵字（例如：設計、醫、資料）" value="' + esc(q) + '" aria-label="搜尋職業">' +
      '<label class="check"><input type="checkbox" id="cFav"' + (favOnly ? ' checked' : '') + '> 只看我的收藏 ⭐</label></div>' +
      '<div class="row mt" role="group" aria-label="產業分類"><button class="chip" data-cat="all" aria-pressed="' + (cat === 'all') + '">全部 ' + FM.careers.length + '</button>' +
      Object.entries(FM.CATS).map(([k, v]) => '<button class="chip" data-cat="' + k + '" aria-pressed="' + (cat === k) + '">' + v.icon + ' ' + v.name + '</button>').join('') + '</div>' +
      '<p class="small faint mt mb0">💰 本圖鑑刻意不列出薪資數字：薪資會因地區、年資、產業與統計方式而有很大差異。若需參考，請查詢勞動部「職類別薪資調查」等官方統計，並注意資料年份與統計範圍。</p></div>' +
      '<div class="row between mt"><span class="muted" id="cCount"></span><span class="small muted">已深入閱讀 <b id="cViewed">' + FM.state.viewed.length + '</b> 種職業</span></div>' +
      '<div id="cGrid" class="grid auto-fill mt"></div><div id="cTray"></div>';
    drawGrid(root);
    bind(root);
    if (params && params[0] && FM.careerById(params[0])) openDetail(params[0]);
  }

  function drawGrid(root) {
    const list = filtered();
    FM.$('#cCount', root).textContent = '找到 ' + list.length + ' 種職業';
    FM.$('#cGrid', root).innerHTML = list.length ? list.map((c) => {
      const fav = FM.state.favorites.indexOf(c.id) >= 0;
      const cmp = compare.indexOf(c.id) >= 0;
      const seen = FM.state.viewed.indexOf(c.id) >= 0;
      return '<div class="card career-card"><div class="cc-top"><span class="cc-icon" aria-hidden="true">' + c.icon + '</span><div style="flex:1;min-width:0"><h4>' + esc(c.name) + (seen ? ' <span class="small" style="color:var(--green)" title="已閱讀">✓</span>' : '') + '</h4><span class="cc-cat">' + FM.CATS[c.cat].icon + ' ' + FM.CATS[c.cat].name + '｜' + c.riasec + '</span></div></div>' +
        '<p class="small muted mb0">' + esc(c.intro) + '</p>' +
        '<div class="cc-actions"><button class="btn btn-sm btn-primary" data-open="' + c.id + '">查看詳情</button>' +
        '<button class="star-btn" data-fav="' + c.id + '" aria-pressed="' + fav + '" aria-label="收藏' + esc(c.name) + '">' + (fav ? '★ 已收藏' : '☆ 收藏') + '</button>' +
        '<label class="check small"><input type="checkbox" data-cmp="' + c.id + '"' + (cmp ? ' checked' : '') + '> 比較</label></div></div>';
    }).join('') : '<div class="card center spanall"><p>找不到符合的職業，試試其他關鍵字或分類。</p></div>';
    drawTray(root);
  }

  function drawTray(root) {
    const tray = FM.$('#cTray', root);
    if (!compare.length) { tray.innerHTML = ''; return; }
    tray.innerHTML = '<div class="compare-tray"><b>比較清單：</b>' + compare.map((id) => '<span class="chip chip-cyan">' + esc(FM.careerById(id).name) + ' <button class="star-btn" style="padding:0 6px" data-uncmp="' + id + '" aria-label="移除">✕</button></span>').join('') +
      '<span class="spacer" style="flex:1"></span><span class="small muted">' + (compare.length < 2 ? '再選 ' + (2 - compare.length) + ' 種即可比較' : '最多 3 種') + '</span>' +
      '<button class="btn btn-primary btn-sm" data-docmp' + (compare.length < 2 ? ' disabled' : '') + '>開始比較</button><button class="btn btn-sm" data-clrcmp>清除</button></div>';
  }

  function detailHtml(c) {
    const fav = FM.state.favorites.indexOf(c.id) >= 0;
    const tasks = FM.parseTasks(c.tasks);
    return '<div class="row"><span class="chip">' + FM.CATS[c.cat].icon + ' ' + FM.CATS[c.cat].name + '</span><span class="chip chip-violet">Holland 代碼 ' + c.riasec + '</span>' +
      '<button class="star-btn" data-fav="' + c.id + '" aria-pressed="' + fav + '">' + (fav ? '★ 已收藏' : '☆ 收藏') + '</button></div>' +
      '<div class="grid g2 mt">' + SECTIONS.map(([k, ic, t]) => {
        const v = c[k];
        const body = LIST_FIELDS.indexOf(k) >= 0 ? FM.ul(v) : '<p class="mb0">' + esc(v) + '</p>';
        const full = (k === 'intro' || k === 'scene' || k === 'challenge') ? ' spanall' : '';
        return '<div class="detail-sec' + full + '"' + (k === 'scene' ? ' style="border-color:rgba(245,158,11,.5)"' : '') + '><h4><span aria-hidden="true">' + ic + '</span>' + (SECTIONS.findIndex((s) => s[0] === k) + 1) + '. ' + t + '</h4>' + body + '</div>';
      }).join('') + '</div>' +
      '<div class="detail-sec mt"><h4>🧩 任務拆解預覽 ' + FM.simTag('教學情境估計') + '</h4><div class="row">' + tasks.map((t) => '<span class="chip ' + (t.base >= 0.7 ? 'chip-orange' : t.base >= 0.35 ? 'chip-cyan' : 'chip-green') + '">' + esc(t.name) + '</span>').join('') + '</div>' +
      '<p class="small faint mt mb0">橘：較可能被自動化｜藍：適合人機協作｜綠：仍需人類判斷。到 Mission 06 可以調整情境深入分析。</p></div>' +
      '<p class="small faint mt">證照與資格為一般性整理，實際規定請以考選部、勞動部及各主管機關最新公告為準。</p>' +
      '<div class="row mt"><button class="btn btn-primary" data-goskill="' + c.id + '">🌳 設為技能樹目標</button><a class="btn" href="#/m6/' + c.id + '" data-close>🤖 分析 AI 影響</a><button class="btn" data-close>關閉</button></div>';
  }

  function openDetail(id) {
    const c = FM.careerById(id);
    if (!c) return;
    if (FM.state.viewed.indexOf(id) < 0) {
      FM.state.viewed.push(id);
      FM.award('m3_view_' + id, 10, '閱讀職業：' + c.name);
      if (FM.state.viewed.length >= 5) { FM.markDone('m3'); FM.unlockBadge('career_researcher'); }
      FM.save();
      const v = document.getElementById('cViewed'); if (v) v.textContent = FM.state.viewed.length;
    }
    FM.modal(c.icon + ' ' + c.name, detailHtml(c));
  }

  function compareHtml() {
    const cs = compare.map(FM.careerById);
    const rows = [['類別', (c) => FM.CATS[c.cat].name], ['Holland 代碼', (c) => c.riasec], ['職業介紹', (c) => c.intro], ['主要工作', (c) => FM.split(c.work).join('、')],
      ['專業知識', (c) => FM.split(c.know).join('、')], ['建議科系', (c) => FM.split(c.majors).join('、')], ['證照資格', (c) => c.certs], ['AI 可協助', (c) => FM.split(c.ai).join('、')],
      ['人類負責', (c) => FM.split(c.human).join('、')], ['未來挑戰', (c) => c.challenge], ['AI 技能', (c) => FM.split(c.aiSkills).join('、')], ['高中準備', (c) => FM.split(c.hs).join('、')],
      ['Vibe 專案', (c) => c.vibe]];
    const avg = (c) => { const t = FM.parseTasks(c.tasks); return Math.round((t.reduce((a, x) => a + x.base, 0) / t.length) * 100); };
    const common = cs.map((c) => FM.careerSkills(c).all).reduce((a, b) => a.filter((x) => b.indexOf(x) >= 0));
    return '<div class="table-wrap"><table class="table"><thead><tr><th>項目</th>' + cs.map((c) => '<th>' + c.icon + ' ' + esc(c.name) + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map(([t, f]) => '<tr><th>' + t + '</th>' + cs.map((c) => '<td>' + esc(f(c)) + '</td>').join('') + '</tr>').join('') +
      '<tr><th>任務平均自動化潛力 ' + FM.simTag('估計') + '</th>' + cs.map((c) => '<td><div class="meter orange"><span style="width:' + avg(c) + '%"></span></div><span class="small">' + avg(c) + '%（教學情境估計）</span></td>').join('') + '</tr>' +
      '</tbody></table></div>' +
      '<div class="callout ok mt"><span class="ci">🔗</span><div><b>共同需要的能力：</b>' + common.map((id) => (FM.SKILLS && FM.SKILLS[id] ? FM.SKILLS[id].name : id)).map(esc).join('、') + '<p class="small mb0">不同職業之間其實有很多可以「帶著走」的能力，這就是跨領域能力的價值。</p></div></div>';
  }

  function bind(root) {
    FM.$('#cSearch', root).addEventListener('input', (e) => { q = e.target.value.slice(0, 40); drawGrid(root); });
    FM.$('#cFav', root).addEventListener('change', (e) => { favOnly = e.target.checked; drawGrid(root); });
    root.addEventListener('change', (e) => {
      const cb = e.target.closest('[data-cmp]');
      if (!cb) return;
      const id = cb.dataset.cmp;
      if (cb.checked) {
        if (compare.length >= 3) { cb.checked = false; FM.toast('最多比較 3 種職業', 'warn'); return; }
        compare.push(id);
      } else compare = compare.filter((x) => x !== id);
      drawTray(root);
    });
    root.addEventListener('click', (e) => {
      const t = e.target;
      const catB = t.closest('[data-cat]');
      if (catB) { cat = catB.dataset.cat; FM.$$('[data-cat]', root).forEach((b) => b.setAttribute('aria-pressed', b.dataset.cat === cat)); drawGrid(root); return; }
      const op = t.closest('[data-open]'); if (op) { openDetail(op.dataset.open); return; }
      const un = t.closest('[data-uncmp]'); if (un) { compare = compare.filter((x) => x !== un.dataset.uncmp); drawGrid(root); return; }
      if (t.closest('[data-clrcmp]')) { compare = []; drawGrid(root); return; }
      if (t.closest('[data-docmp]')) {
        FM.award('m3_compare', 30, '完成職業比較');
        FM.modal('職業比較', compareHtml());
        return;
      }
    });
  }

  /* 收藏與「設為目標」按鈕可能出現在 Modal 中，因此在 document 層級處理 */
  if (typeof document !== 'undefined') {
    document.addEventListener('click', (e) => {
      const f = e.target.closest('[data-fav]');
      if (f) {
        const id = f.dataset.fav;
        const i = FM.state.favorites.indexOf(id);
        if (i >= 0) FM.state.favorites.splice(i, 1); else { FM.state.favorites.push(id); FM.award('m3_fav', 10, '收藏第一個職業'); }
        FM.save();
        const on = FM.state.favorites.indexOf(id) >= 0;
        FM.$$('[data-fav="' + id + '"]').forEach((b) => { b.setAttribute('aria-pressed', on); b.textContent = on ? '★ 已收藏' : '☆ 收藏'; });
        return;
      }
      const g = e.target.closest('[data-goskill]');
      if (g) { FM.state.skills.career = g.dataset.goskill; FM.save(); FM.closeModal(); location.hash = '#/m4'; }
    });
  }

  FM.register('m3', {
    render,
    demo() {
      FM.state.favorites = ['cafe_owner', 'uiux', 'accountant'];
      ['cafe_owner', 'uiux', 'accountant', 'nurse', 'marketer'].forEach((id) => { if (FM.state.viewed.indexOf(id) < 0) FM.state.viewed.push(id); });
      compare = ['cafe_owner', 'uiux', 'accountant'];
    }
  });
})();
