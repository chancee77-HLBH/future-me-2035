/* =========================================================
   Mission 06｜Will AI Replace My Job? — 職業任務分析工具
   所有比例皆為「教學情境估計」，不是真實失業率或職業被取代機率。
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const CAT = {
    auto: { name: '可高度自動化', color: '#F59E0B', icon: '🤖', desc: '規則明確、重複性高、數位化程度高的任務。' },
    collab: { name: '人與 AI 協作', color: '#22D3EE', icon: '🤝', desc: 'AI 產生草稿或建議，人負責判斷、修改與確認。' },
    human: { name: '需人類判斷與責任', color: '#10B981', icon: '🧑', desc: '涉及專業責任、倫理、信任、同理或複雜情境的任務。' }
  };
  const DEFAULT_S = { maturity: 60, digital: 60, know: 50, ai: 40, comm: 50 };
  const SLIDERS = [
    ['maturity', 'AI 技術成熟程度', '情境：AI 技術越成熟，可自動化的任務越多'],
    ['digital', '工作流程數位化程度', '情境：資料與流程越數位化，越容易導入 AI'],
    ['know', '你的專業知識程度', '個人：決定你能否判斷與監督 AI'],
    ['ai', '你的 AI 應用能力', '個人：決定你能否設計並運用 AI 流程'],
    ['comm', '你的溝通與問題解決能力', '個人：AI 難以取代的人際與解決問題能力']
  ];

  /**
   * 依情境計算每項任務的分類（純函式，可測試）
   * 有效自動化潛力 = 基礎潛力 × 技術成熟度係數 × 數位化係數（以預設情境為基準正規化）
   */
  function classify(tasks, s) {
    const f = (m, d) => (0.55 + 0.45 * m / 100) * (0.6 + 0.4 * d / 100);
    const base = f(DEFAULT_S.maturity, DEFAULT_S.digital);
    const k = f(s.maturity, s.digital) / base;
    return tasks.map((t) => {
      const eff = FM.clamp(t.base * k, 0, 1);
      const cat = eff >= 0.68 ? 'auto' : eff >= 0.33 ? 'collab' : 'human';
      return { name: t.name, base: t.base, eff, cat };
    });
  }
  function summary(rows) {
    const n = rows.length || 1;
    const cnt = { auto: 0, collab: 0, human: 0 };
    rows.forEach((r) => cnt[r.cat]++);
    return { auto: cnt.auto / n, collab: cnt.collab / n, human: cnt.human / n, cnt };
  }
  /** 人機協作準備度（個人能力的加權平均） */
  function readiness(s) { return Math.round(s.know * 0.4 + s.ai * 0.35 + s.comm * 0.25); }

  FM.TaskAnalysis = { classify, summary, readiness, DEFAULT_S };

  function st() {
    if (!FM.state.task || !FM.careerById(FM.state.task.career)) FM.state.task = { career: 'accountant', s: Object.assign({}, DEFAULT_S) };
    return FM.state.task;
  }

  function render(root, params) {
    if (params && params[0] && FM.careerById(params[0])) st().career = params[0];
    const t = st();
    const m = FM.mission('m6');
    root.innerHTML = FM.missionHead(m, '把一個職業拆解成許多「任務」，觀察在不同 AI 發展情境下，哪些任務可能被自動化、哪些適合人機協作、哪些仍需要人類判斷與負責。') +
      '<div class="mt">' + FM.callout('violet', '💡', '<p class="mb0" style="font-size:1.1rem"><b>核心觀念：「AI 可能先改變職業中的某些任務，而不是直接消滅整個職業。」</b></p>') + '</div>' +
      '<div class="mt">' + FM.callout('warn', '⚗️', '圖中的比例是依網站內建規則計算的<b>教學情境估計</b>，用來幫助理解「任務拆解」的思考方式，<b>不是</b>真實的失業率或職業被取代的機率。') + '</div>' +
      FM.tnote('35–40 分鐘：任務分析', '<ul class="dots"><li>先用預設的「會計師」示範：哪些任務是 AI 擅長的？</li><li>把「AI 技術成熟程度」拉到 100，觀察任務分類如何改變——但「專業簽證責任」仍在人類這側。</li><li>再調整「你的 AI 應用能力」，說明：同樣情境下，你的角色從「被取代的人」變成「設計與監督 AI 的人」。</li></ul>') +
      '<div class="grid mt split" style="grid-template-columns:minmax(280px,1fr) minmax(0,2fr);align-items:start">' +
      '<div class="card" id="taCtl"><div class="field"><label for="taCareer"><b>選擇職業</b></label><select class="select" id="taCareer">' +
      Object.entries(FM.CATS).map(([k, v]) => '<optgroup label="' + v.name + '">' + FM.careers.filter((c) => c.cat === k).map((c) => '<option value="' + c.id + '"' + (c.id === t.career ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</optgroup>').join('') + '</select></div>' +
      '<h4 class="mt">🌐 外部情境</h4>' + SLIDERS.slice(0, 2).map(sliderHtml).join('') +
      '<h4 class="mt">🧑 你的能力（自我評估）</h4>' + SLIDERS.slice(2).map(sliderHtml).join('') +
      '<div class="row mt"><button class="btn btn-sm" data-preset="now">現在情境</button><button class="btn btn-sm" data-preset="future">高度成熟情境</button><button class="btn btn-sm" data-preset="reset">重設</button></div>' +
      '<button class="btn btn-primary btn-block mt" data-finish>✅ 完成分析，查看能力建議</button></div>' +
      '<div class="stack" id="taOut"></div></div>';
    update(root);
    bind(root);
  }
  function sliderHtml(r) {
    const v = st().s[r[0]];
    return '<div class="range-row" title="' + esc(r[2]) + '"><label for="ta_' + r[0] + '">' + r[1] + '</label><input type="range" id="ta_' + r[0] + '" data-s="' + r[0] + '" min="0" max="100" step="5" value="' + v + '"><output id="tao_' + r[0] + '">' + v + '</output></div>';
  }

  function update(root, showAdvice) {
    const t = st();
    const c = FM.careerById(t.career);
    const tasks = FM.parseTasks(c.tasks);
    const rows = classify(tasks, t.s);
    const base = classify(tasks, DEFAULT_S);
    const sum = summary(rows), sb = summary(base);
    const ready = readiness(t.s);
    const part = (x) => [{ name: CAT.auto.name, value: x.auto, color: CAT.auto.color }, { name: CAT.collab.name, value: x.collab, color: CAT.collab.color }, { name: CAT.human.name, value: x.human, color: CAT.human.color }];
    const role = ready >= 70 ? { t: 'AI 流程設計者與監督者', d: '你能設計 AI 工作流程、判斷結果品質，並把省下的時間投入更有價值的工作。' }
      : ready >= 45 ? { t: '人機協作者', d: '你能使用 AI 完成部分任務，但在專業判斷或 AI 應用上還可以更進一步。' }
        : { t: '容易受到任務自動化影響的位置', d: '當可自動化的任務增加時，若缺乏專業判斷或 AI 應用能力，工作內容可能被壓縮。好消息是：能力是可以培養的！' };
    FM.$('#taOut', root).innerHTML =
      '<div class="card"><div class="row between"><h3 class="mb0">' + c.icon + ' ' + esc(c.name) + '：任務分工</h3>' + FM.simTag('教學情境估計') + '</div>' +
      '<div class="grid g2 mt"><div>' + FM.charts.donut(part(sum), { center: Math.round(sum.human * 100 + sum.collab * 100) + '%', sub: '仍需要人參與', title: '任務分工圓環圖' }) + '</div>' +
      '<div>' + FM.charts.stacked([{ label: '預設情境', parts: part(sb) }, { label: '你調整的情境', parts: part(sum) }], { title: '情境比較堆疊長條圖' }) +
      '<p class="small muted mt">「仍需要人參與」＝協作任務＋人類判斷任務。即使在高度成熟情境中，專業責任類任務仍需要人。</p></div></div></div>' +
      '<div class="grid g3">' + ['auto', 'collab', 'human'].map((k) => '<div class="card" style="border-top:4px solid ' + CAT[k].color + '"><h4>' + CAT[k].icon + ' ' + CAT[k].name + '（' + sum.cnt[k] + '）</h4><p class="small muted">' + CAT[k].desc + '</p>' +
        (rows.filter((r) => r.cat === k).map((r) => '<div class="detail-sec" style="padding:8px 12px;margin-top:6px"><div class="row between small"><b>' + esc(r.name) + '</b><span class="faint">' + Math.round(r.eff * 100) + '%</span></div><div class="meter" style="height:6px"><span style="width:' + r.eff * 100 + '%;background:' + CAT[k].color + '"></span></div></div>').join('') || '<p class="small faint">（目前情境下沒有）</p>') + '</div>').join('') + '</div>' +
      '<div class="card"><div class="row between"><h3 class="mb0">🧑‍🚀 你在這個情境中的角色</h3><span class="chip chip-violet">人機協作準備度 ' + ready + '</span></div><div class="meter mt"><span style="width:' + ready + '%"></span></div>' +
      '<p class="mt"><b>' + role.t + '：</b>' + role.d + '</p><p class="small faint mb0">準備度＝專業知識 40% ＋ AI 應用能力 35% ＋ 溝通與問題解決 25%（教學用加權，非正式評量）。百分比為規則計算的情境估計。</p></div>' +
      '<div id="taAdvice">' + (showAdvice || FM.state.done.m6 ? adviceHtml(c, t.s, rows) : '') + '</div>';
  }

  function adviceHtml(c, s, rows) {
    const tips = [];
    const autoTasks = rows.filter((r) => r.cat === 'auto').map((r) => r.name);
    const humanTasks = rows.filter((r) => r.cat === 'human').map((r) => r.name);
    if (s.know < 60) tips.push('加強專業知識：「' + c.name + '」需要 ' + FM.split(c.know).slice(0, 3).join('、') + '。專業知識讓你能判斷 AI 的結果是否正確。');
    if (s.ai < 60) tips.push('提升 AI 應用能力：建議學習 ' + FM.split(c.aiSkills).slice(0, 3).join('、') + '。' + (autoTasks.length ? '像「' + autoTasks[0] + '」這類任務，你可以學會設計並監督 AI 來完成。' : ''));
    if (s.comm < 60) tips.push('培養溝通與問題解決能力：' + (humanTasks.length ? '「' + humanTasks.join('、') + '」' : '人際互動相關任務') + '是 AI 難以取代的核心價值。');
    tips.push('高中可以開始：' + FM.split(c.hs).slice(0, 2).join('、') + '。');
    tips.push('練習一個 Vibe Coding 專案：' + c.vibe + '。');
    return '<div class="card glow"><h3>🌱 個人能力提升建議 ' + FM.ruleTag('規則式建議') + '</h3>' + FM.ul(tips, 'checks') +
      '<div class="row mt"><a class="btn btn-sm" href="#/m4">前往技能樹</a><a class="btn btn-sm" href="#/m7">前往 Vibe Coding Lab</a></div></div>';
  }

  function bind(root) {
    root.addEventListener('input', (e) => {
      const r = e.target.closest('[data-s]');
      if (!r) return;
      st().s[r.dataset.s] = +r.value;
      FM.$('#tao_' + r.dataset.s, root).textContent = r.value;
      FM.save();
      update(root);
    });
    FM.$('#taCareer', root).addEventListener('change', (e) => { st().career = e.target.value; FM.save(); update(root); });
    root.addEventListener('click', (e) => {
      const p = e.target.closest('[data-preset]');
      if (p) {
        const s = st().s;
        if (p.dataset.preset === 'now') Object.assign(s, { maturity: 60, digital: 60 });
        if (p.dataset.preset === 'future') Object.assign(s, { maturity: 100, digital: 95 });
        if (p.dataset.preset === 'reset') Object.assign(s, DEFAULT_S);
        FM.$$('[data-s]', root).forEach((el) => { el.value = s[el.dataset.s]; FM.$('#tao_' + el.dataset.s, root).textContent = s[el.dataset.s]; });
        FM.save(); update(root); return;
      }
      if (e.target.closest('[data-finish]')) {
        FM.award('m6_done', 50, '完成職業任務分析');
        FM.markDone('m6'); FM.unlockBadge('task_analyst');
        update(root, true);
        const adv = FM.$('#taAdvice', root); if (adv) adv.scrollIntoView({ behavior: FM.reduced() ? 'auto' : 'smooth' });
      }
    });
  }

  FM.register('m6', {
    render,
    demo() { FM.state.task = { career: 'accountant', s: { maturity: 80, digital: 75, know: 55, ai: 45, comm: 60 } }; },
    resetSim() { FM.state.task = { career: 'accountant', s: Object.assign({}, DEFAULT_S) }; }
  });
})();
