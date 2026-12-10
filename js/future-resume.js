/* =========================================================
   Mission 09｜My Future Resume — 打造 2035 年的自己
   未來的學歷、證照與經歷一律標示為「目標」，不得偽裝成已取得的資格。
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const COLORS = { violet: ['#6D28D9', '#4C1D95'], ocean: ['#0369A1', '#0C4A6E'], forest: ['#15803D', '#14532D'], ember: ['#C2410C', '#7C2D12'], slate: ['#334155', '#0F172A'] };
  const FIELDS = [
    ['nick', '暱稱或虛構姓名', 'input', '例如：Alex Chen（虛構）'],
    ['career', '理想職業', 'input', '例如：UI/UX 設計師'],
    ['major', '想就讀的科系', 'input', '例如：數位媒體設計學系'],
    ['pro', '想具備的專業技能（用「、」分隔）', 'input', '例如：使用者研究、介面設計、心理學'],
    ['ai', '想具備的 AI 技能（用「、」分隔）', 'input', '例如：Vibe Coding、AI 圖像生成、資料查證'],
    ['env', '理想工作環境', 'input', '例如：重視團隊合作、可遠距的設計公司'],
    ['projects', '未來想完成的專案（每行一項）', 'textarea', '例如：為長輩設計的簡易醫療預約 App'],
    ['certs', '想取得的證照（用「、」分隔）', 'input', '例如：多益 800 分、設計相關認證'],
    ['life', '想達成的人生目標', 'textarea', '例如：設計出讓 100 萬人更方便的產品，並保有規律運動的生活']
  ];
  const DEMO = { nick: 'Alex（虛構）', career: 'UI/UX 設計師', major: '數位媒體設計學系', pro: '使用者研究、介面設計、心理學基礎、無障礙設計', ai: 'Vibe Coding、AI 圖像生成、資料查證、AI 倫理', env: '重視團隊合作、可部分遠距的產品設計團隊', projects: '為長輩設計的簡易醫療預約 App\n校園無障礙地圖網站\n個人作品集網站', certs: '多益 800 分（目標）、設計相關國際認證（目標）', life: '設計出讓更多人覺得「好用」的產品，同時保有規律運動與旅行的生活' };

  function data() { return Object.assign({}, FM.state.resume.f || {}); }
  function humanSkills() {
    const owned = FM.state.skills.owned || {};
    const hs = Object.keys(owned).filter((id) => id.indexOf('h_') === 0 && FM.SKILLS[id]).map((id) => FM.SKILLS[id].name);
    return hs.length ? hs : ['溝通能力', '批判性思考', '自主學習', '團隊合作'];
  }

  function resumeHtml(f) {
    const [c1, c2] = COLORS[FM.state.resume.color] || COLORS.violet;
    const layout = FM.state.resume.layout === 'classic' ? 'layout-classic' : 'layout-side';
    const v = (k, d) => (f[k] && String(f[k]).trim()) || d;
    const career = v('career', '理想職業');
    const pro = FM.split(v('pro', '專業技能 A、專業技能 B'));
    const ai = FM.split(v('ai', 'Prompt Engineering、資料查證'));
    const projects = String(v('projects', '未來專案')).split('\n').map((x) => x.trim()).filter(Boolean);
    const certs = FM.split(v('certs', '（尚未填寫）'));
    const goal = '<span class="r-goal">目標</span>';
    const sec = (title, body) => '<section><h3 style="color:' + c1 + '">' + title + '</h3>' + body + '</section>';
    const chips = (arr) => arr.map((x) => '<span class="r-chip">' + esc(x) + '</span>').join('');
    const left = sec('專業技能 ' + goal, chips(pro)) + sec('AI 應用能力 ' + goal, chips(ai)) + sec('人類核心能力', chips(humanSkills())) + sec('預計取得證照 ' + goal, '<ul>' + certs.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>');
    const right = sec('2035 年職涯定位', '<p style="margin:0">一位結合「' + esc(career) + '」專業與 AI 應用能力的工作者，期望在「' + esc(v('env', '理想的工作環境')) + '」中，' + esc(v('life', '實現自己的人生目標')) + '。</p>') +
      sec('理想作品集 ' + goal, '<ul>' + projects.map((x) => '<li>' + esc(x) + '</li>').join('') + '</ul>') +
      sec('學習里程碑 ' + goal, '<div class="r-path"><div><b>🏫 高中（現在）</b><br><span style="font-size:.82rem">探索興趣、完成第一個 Vibe Coding 作品、加強語文與數學</span></div><div><b>🎓 大學</b><br><span style="font-size:.82rem">就讀「' + esc(v('major', '相關科系')) + '」、實習、累積作品集</span></div><div><b>💼 職場</b><br><span style="font-size:.82rem">成為「' + esc(career) + '」，持續學習 AI 與專業新知</span></div></div>');
    const head = '<div class="r-head" style="background:linear-gradient(135deg,' + c1 + ',' + c2 + ')"><div style="font-size:.75rem;letter-spacing:.2em;opacity:.85">FUTURE RESUME · 2035</div><h1>' + esc(v('nick', '你的暱稱')) + '</h1><div class="r-role">' + esc(career) + ' ' + '<span style="font-size:.7rem;border:1px dashed #fff;border-radius:99px;padding:0 8px;margin-left:6px">2035 目標</span></div></div>';
    const foot = '<div class="r-foot">⚠ 這是一份「未來履歷」：標示為「目標」的學歷、證照、作品與經歷皆為規劃中的目標，並非已取得的資格。本頁不含任何真實個人資料。｜Future Me 2035 AI 未來職涯實驗室</div>';
    if (layout === 'layout-side') return '<article class="resume layout-side" id="resumeDoc">' + head + '<div class="r-wrap"><aside class="r-aside" style="display:grid;gap:16px;align-content:start">' + left + '</aside><div class="r-body">' + right + '</div></div>' + foot + '</article>';
    return '<article class="resume layout-classic" id="resumeDoc">' + head + '<div class="r-body">' + right + left + '</div>' + foot + '</article>';
  }

  function resumeText(f) {
    const v = (k, d) => (f[k] && String(f[k]).trim()) || d;
    return ['【Future Me 2035 未來履歷】（本文件中的學歷、證照與經歷皆為「目標」，非已取得資格）', '',
      '暱稱：' + v('nick', ''), '2035 理想職業：' + v('career', ''), '想就讀科系（目標）：' + v('major', ''), '',
      '專業技能（目標）：' + v('pro', ''), 'AI 應用能力（目標）：' + v('ai', ''), '人類核心能力：' + humanSkills().join('、'), '',
      '理想工作環境：' + v('env', ''), '想完成的專案（目標）：', String(v('projects', '')).split('\n').map((x) => '  - ' + x.trim()).join('\n'),
      '想取得的證照（目標）：' + v('certs', ''), '人生目標：' + v('life', ''), '',
      '發展路線：高中（探索與打基礎）→ 大學（' + v('major', '相關科系') + '）→ 職場（' + v('career', '理想職業') + '）'].join('\n');
  }

  function render(root) {
    const m = FM.mission('m9');
    const f = data();
    if (!f.career && FM.state.skills.career) { const c = FM.careerById(FM.state.skills.career); if (c) { f.career = c.name; f.major = FM.split(c.majors)[0]; } }
    root.innerHTML = FM.missionHead(m, '想像 2035 年的自己，設計一份「未來履歷」。它不是要你假裝已經擁有什麼，而是把目標具體寫下來，看見從現在到未來的路徑。') +
      '<div class="mt">' + FM.callout('warn', '🔒', '請使用<b>暱稱或虛構姓名</b>，不要填寫真實姓名、電話、地址或任何個人資料。所有未來的學歷、證照與經歷都會標示為「目標」。') + '</div>' +
      '<div class="grid g2 mt" style="align-items:start"><div class="card"><div class="row between"><h3 class="mb0">📝 填寫未來的我</h3><button class="btn btn-sm" data-rdemo>載入範例</button></div><form id="rForm" class="stack mt" onsubmit="return false">' +
      FIELDS.map(([k, l, t, ph]) => '<div class="field"><label>' + l + '</label>' + (t === 'textarea' ? '<textarea class="textarea" name="' + k + '" maxlength="300" placeholder="' + esc(ph) + '" style="min-height:66px">' + esc(f[k] || '') + '</textarea>' : '<input class="input" name="' + k + '" maxlength="80" placeholder="' + esc(ph) + '" value="' + esc(f[k] || '') + '">') + '</div>').join('') +
      '</form></div><div><div class="card" style="margin-bottom:12px"><div class="row"><span class="small muted">版面：</span>' +
      [['side', '側欄式'], ['classic', '經典單欄']].map(([k, n]) => '<button class="chip" data-layout="' + k + '" aria-pressed="' + (FM.state.resume.layout === k) + '">' + n + '</button>').join('') +
      '<span class="small muted" style="margin-left:8px">配色：</span>' + Object.entries(COLORS).map(([k, c]) => '<button class="chip" data-color="' + k + '" aria-pressed="' + (FM.state.resume.color === k) + '" aria-label="配色 ' + k + '"><i style="display:inline-block;width:14px;height:14px;border-radius:50%;background:' + c[0] + '"></i></button>').join('') +
      '</div><div class="row mt"><button class="btn btn-primary btn-sm" data-rprint>🖨️ 列印／另存 PDF</button><button class="btn btn-sm" data-rtxt>⬇️ 下載文字內容</button></div><p class="small faint mt mb0">列印時，在瀏覽器的目的地選擇「另存為 PDF」即可存成 PDF 檔。</p></div><div id="rPrev"></div></div></div>';
    const upd = () => {
      const nf = FM.readForm(FM.$('#rForm', root), 300);
      FM.state.resume.f = nf;
      FM.$('#rPrev', root).innerHTML = resumeHtml(nf);
      if (nf.nick && nf.career) { FM.award('m9_done', 60, '完成 2035 未來履歷'); FM.markDone('m9'); }
      FM.save();
    };
    root.addEventListener('input', (e) => { if (e.target.closest('#rForm')) upd(); });
    root.addEventListener('click', (e) => {
      const t = e.target;
      const l = t.closest('[data-layout]');
      if (l) { FM.state.resume.layout = l.dataset.layout; FM.$$('[data-layout]', root).forEach((b) => b.setAttribute('aria-pressed', b === l)); upd(); return; }
      const c = t.closest('[data-color]');
      if (c) { FM.state.resume.color = c.dataset.color; FM.$$('[data-color]', root).forEach((b) => b.setAttribute('aria-pressed', b === c)); upd(); return; }
      if (t.closest('[data-rdemo]')) { FM.$$('#rForm [name]', root).forEach((el) => { el.value = DEMO[el.name] || ''; }); upd(); return; }
      if (t.closest('[data-rprint]')) { const doc = FM.$('#resumeDoc', root); if (doc) FM.printEl(doc); return; }
      if (t.closest('[data-rtxt]')) { FM.download('future-resume-2035.txt', resumeText(FM.state.resume.f || {})); FM.toast('已下載文字內容', 'ok'); }
    });
    upd();
  }

  FM.register('m9', { render, demo() { FM.state.resume.f = Object.assign({}, DEMO); }, resumeText });
})();
