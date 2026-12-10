/* =========================================================
   Mission 08｜One Person AI Company — 一人 AI 創業公司
   AI 虛擬團隊為「教學模擬」，不代表真正自主運作的 AI Agent。
   企劃生成器使用本地模板，不是 AI 生成。
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const TEAM = [
    { id: 'ceo', n: 'CEO（你本人）', i: '🧑‍💼', job: '設定公司願景與目標、做最終決策、承擔法律與財務責任、帶領 AI 團隊。', tasks: '決定要解決什麼問題、分派任務給 AI 助理、審核所有對外內容、與客戶和合作夥伴建立信任', tools: '你自己的判斷力、所有 AI 工具的總指揮', review: '一切！你是唯一對結果負責的人。', prompt: '（CEO 不需要 Prompt，但需要清楚的目標：「本月目標是取得 20 位付費客戶，預算 1 萬元。」）' },
    { id: 'research', n: 'AI 市場研究助理', i: '🔎', job: '蒐集與整理市場、競爭者與消費者資訊。', tasks: '整理競爭者比較表、摘要產業報告、設計訪談問題、分析問卷結果', tools: '對話式 AI、AI 搜尋工具、試算表 AI', review: '資料來源是否真實可查、數據年份、是否有偏誤；AI 可能編造市場數字。', prompt: '請扮演市場研究員，針對「台中地區高中生的平價早餐需求」設計 8 題訪談問題，並說明每題想了解什麼。不要提供任何未經查證的統計數字。' },
    { id: 'marketing', n: 'AI 行銷企劃', i: '📣', job: '規劃行銷策略與產出宣傳內容。', tasks: '撰寫社群貼文、產生廣告文案多版本、規劃行銷活動時程', tools: '生成式 AI、社群排程工具', review: '是否誇大不實、是否符合品牌調性、是否侵害他人著作權或肖像權。', prompt: '請為一家主打「手作、低糖」的甜點店，撰寫 3 則 Instagram 貼文，語氣溫暖親切，每則 80 字內，不得出現「最健康」「醫學證實」等誇大用語。' },
    { id: 'finance', n: 'AI 財務分析助理', i: '💹', job: '協助成本試算、定價分析與財務規劃。', tasks: '計算損益兩平、比較定價方案、整理收支報表、預估現金流', tools: '試算表 AI、財務試算工具', review: '公式與數字是否正確（請自己驗算）、假設是否合理；重要財務決策應諮詢專業人士。', prompt: '請幫我建立一個試算表格式：輸入售價、單位成本、每月固定成本，算出損益兩平銷量。請列出公式並用一組範例數字示範計算過程。' },
    { id: 'web', n: 'AI 網站工程師', i: '👨‍💻', job: '透過 Vibe Coding 打造品牌網站與工具。', tasks: '建立品牌網站、製作預約或訂購表單原型、修正錯誤', tools: 'AI 程式助理、Vibe Coding 工具', review: '功能是否正常、是否有資安問題（例如蒐集不必要的個資）、手機版是否好用。', prompt: '請製作一個甜點店品牌網站（單一 HTML，繁體中文），包含品牌故事、商品介紹、營業時間與預約表單（表單僅示範，不實際送出資料）。' },
    { id: 'design', n: 'AI 視覺設計師', i: '🎨', job: '產生品牌視覺、商品圖與宣傳素材的草稿。', tasks: '產生 Logo 概念、商品情境圖、海報草稿、配色建議', tools: '圖像生成 AI、設計工具', review: '是否與他人作品過度相似、字體與素材授權、品牌一致性。', prompt: '請提供 3 種甜點店 Logo 的設計概念說明（文字描述即可），風格為手繪、溫暖、適合年輕族群，並說明配色理由。' },
    { id: 'cs', n: 'AI 客服助理', i: '💬', job: '回覆常見問題，並在需要時轉接真人。', tasks: '整理常見問答、草擬客訴回覆、分類顧客意見', tools: '客服機器人、對話式 AI', review: '不能亂承諾（退款、到貨時間）、敏感客訴要由真人處理、保護顧客個資。', prompt: '請根據以下營業資訊撰寫 10 題常見問答，若遇到退款或客訴問題，請回覆「將由專人與您聯繫」。不得承諾任何未列出的優惠。' },
    { id: 'pm', n: 'AI 專案管理助理', i: '📋', job: '規劃時程、追蹤進度與整理會議紀錄。', tasks: '拆解任務與時程、整理待辦清單、會議紀錄摘要、提醒截止日', tools: '專案管理工具、對話式 AI', review: '時程是否實際可行、優先順序是否正確、重要決策需由 CEO 確認。', prompt: '請把「一個月內推出甜點預購網站」拆解成每週任務清單，標示每項任務需要的時間與負責角色（CEO 或哪一位 AI 助理）。' }
  ];

  const PLAN_FIELDS = [
    ['company', '想創立的公司名稱', '例如：微甜手作工作室'], ['product', '商品或服務', '例如：低糖手作甜點與預購服務'],
    ['customers', '目標客群', '例如：重視健康的上班族與學生'], ['problem', '想解決的問題', '例如：市面甜點太甜、不容易買到少糖選擇'],
    ['capital', '初始資金（元，模擬）', '50000', 'num'], ['price', '商品售價（元）', '120', 'num'], ['cost', '每件預估成本（元）', '45', 'num'],
    ['fixed', '每月固定成本（元，模擬）', '15000', 'num'], ['brand', '品牌風格', '例如：溫暖、手作、自然']
  ];
  const DEMO_PLAN = { company: '微甜手作工作室', product: '低糖手作甜點與預購服務', customers: '重視健康的上班族與學生', problem: '市面甜點普遍太甜，想吃又怕負擔', capital: '50000', price: '120', cost: '45', fixed: '15000', brand: '溫暖、手作、自然' };

  /** 企劃書產生（本地模板） */
  function buildPlan(f) {
    const v = (k, d) => (f[k] && String(f[k]).trim()) || d;
    const price = Math.max(0, FM.num(f.price)), cost = Math.max(0, FM.num(f.cost)), fixed = Math.max(0, FM.num(f.fixed)), capital = Math.max(0, FM.num(f.capital));
    const margin = price - cost;
    const be = margin > 0 ? Math.ceil(fixed / margin) : null;
    const runway = fixed > 0 ? Math.floor(capital / fixed) : null;
    return {
      summary: '「' + v('company', '我的公司') + '」提供' + v('product', '（商品或服務）') + '，協助' + v('customers', '（目標客群）') + '解決「' + v('problem', '（問題）') + '」。品牌風格為' + v('brand', '（風格）') + '，由創辦人擔任 CEO，搭配多位 AI 助理完成研究、行銷、設計與網站開發。',
      model: ['價值主張：' + v('problem', '解決顧客的問題') + ' → 提供 ' + v('product', '商品'), '目標客群：' + v('customers', '（待定義）'), '收入來源：銷售商品，單價 ' + FM.money(price), '關鍵成本：每件成本 ' + FM.money(cost) + '、每月固定成本 ' + FM.money(fixed), '通路：品牌網站、社群平台、實體市集（可擴充）'],
      swot: [['S 優勢', '我們有什麼別人沒有的？（例如：' + v('brand', '品牌特色') + '）'], ['W 劣勢', '資源有限、知名度低，還有什麼弱點？'], ['O 機會', v('customers', '目標客群') + '的需求是否正在增加？有哪些趨勢？'], ['T 威脅', '競爭者、原料漲價、法規或 AI 帶來的新競爭？']],
      p4: [['Product 產品', v('product', '商品') + '：核心特色是什麼？如何確保品質？'], ['Price 價格', '售價 ' + FM.money(price) + '，邊際貢獻 ' + FM.money(margin) + '，和競爭者相比如何？'], ['Place 通路', '顧客在哪裡購買？線上、線下或預購？'], ['Promotion 推廣', '用什麼方式讓' + v('customers', '顧客') + '認識我們？']],
      numbers: { price, cost, fixed, capital, margin, be, runway, marginRate: price > 0 ? margin / price : 0 },
      webPrompt: '請扮演前端工程師與品牌設計師，為「' + v('company', '我的公司') + '」製作品牌網站（單一 HTML，繁體中文）。品牌風格：' + v('brand', '簡潔') + '。內容：品牌故事（解決「' + v('problem', '問題') + '」）、商品介紹（' + v('product', '商品') + '，售價 ' + price + ' 元）、目標客群為' + v('customers', '一般大眾') + '、常見問答、預購表單（僅示範，不實際送出、不蒐集個資）。需響應式設計，不使用付費 API，並附 5 個測試案例。',
      socialPrompt: '請扮演社群行銷企劃，為「' + v('company', '我的公司') + '」規劃一週 5 則社群貼文。目標客群：' + v('customers', '一般大眾') + '；品牌風格：' + v('brand', '親切') + '；主打：' + v('product', '商品') + '。每則包含標題、80 字內文案、圖片構想。不得使用誇大不實用語，不得捏造顧客評價。'
    };
  }
  FM.buildPlan = buildPlan;

  const CHALLENGES = [
    { t: '原料成本上漲 25%', d: '主要原料價格突然上漲，你的利潤被壓縮。', o: [
      ['全面漲價 25%', { cash: 0, rep: -8, know: 2 }, '部分老顧客覺得太貴而流失。漲價前先了解顧客的價格敏感度會更好。'],
      ['分析成本結構，調整配方與小幅漲價，並向顧客說明原因', { cash: 5, rep: 5, know: 8 }, '透明溝通加上成本優化，顧客大多能接受。這需要財務與產品專業知識。'],
      ['維持原價，自己吸收', { cash: -12, rep: 3, know: 0 }, '短期顧客滿意，但長期現金流吃緊。']] },
    { t: '廣告效果不佳', d: 'AI 產生的廣告投放一個月，點擊率很低。', o: [
      ['繼續用 AI 產生更多廣告', { cash: -8, rep: 0, know: 0 }, '數量不等於品質。沒有找出原因，問題依舊。'],
      ['訪談 5 位目標顧客，找出廣告沒打中的原因再修改', { cash: 3, rep: 4, know: 8 }, '你發現顧客在意的是「少糖」而非「手作」，調整後效果明顯提升。'],
      ['停止所有廣告', { cash: 4, rep: -5, know: 1 }, '省下費用，但新客戶來源也中斷了。']] },
    { t: '客戶留下負面評價', d: '一位顧客在網路上留下一星評價，抱怨商品破損。', o: [
      ['用 AI 自動回覆罐頭訊息', { cash: 0, rep: -6, know: 0 }, '顧客覺得沒被重視，評價更差了。'],
      ['親自誠懇道歉、提出補償，並改善包裝流程', { cash: -3, rep: 10, know: 5 }, '顧客更新了評價，還推薦給朋友。AI 可以協助草擬，但真誠需要人來表達。'],
      ['不理會', { cash: 0, rep: -10, know: 0 }, '其他潛在顧客看到後也猶豫了。']] },
    { t: '競爭者大幅降價', d: '附近新開一家店，同類商品便宜 30%。', o: [
      ['跟著降價 30%', { cash: -12, rep: 0, know: 1 }, '陷入價格戰，利潤大幅下降。'],
      ['強化差異化：強調少糖配方與手作故事，提供會員制度', { cash: 4, rep: 6, know: 6 }, '你的忠實顧客更清楚為什麼選擇你。'],
      ['推出平價新品線，同時保留招牌商品', { cash: 2, rep: 3, know: 5 }, '吸引價格敏感的顧客，但需要管理更多品項。']] },
    { t: 'AI 生成的廣告內容有錯誤', d: 'AI 寫的文案宣稱「零熱量」，但商品其實有熱量。', o: [
      ['趕快刪除並公開更正，建立「發布前人工審核」流程', { cash: 0, rep: 6, know: 8 }, '負責任的處理贏得信任。不實廣告可能違反法規，人工審核是必要的。'],
      ['偷偷刪掉就好', { cash: 0, rep: -6, know: 1 }, '已經有人截圖分享，信任受損。'],
      ['不處理，反正大家不會注意', { cash: 0, rep: -12, know: 0 }, '被檢舉不實廣告，品牌形象嚴重受損。']] },
    { t: '商品需求突然增加', d: '一位網紅推薦了你的商品，訂單暴增三倍。', o: [
      ['全部接單，熬夜趕工', { cash: 10, rep: -5, know: 2 }, '營收增加，但品質下降、出貨延遲，引來抱怨。'],
      ['設定每日接單上限，用 AI 專案助理規劃產能並誠實告知等待時間', { cash: 6, rep: 8, know: 7 }, '顧客理解並願意等待，品質維持穩定。'],
      ['暫停接單', { cash: -2, rep: -3, know: 1 }, '錯失了成長的機會。']] },
    { t: '網站發生問題', d: '預購網站的表單送出後，金額計算錯誤。', o: [
      ['立即暫停表單，測試並修正後再上線，主動通知受影響顧客', { cash: -2, rep: 6, know: 8 }, '你學到：上線前要用測試案例驗證，尤其是金額計算。'],
      ['請 AI 修好就直接上線，不再測試', { cash: 0, rep: -6, know: 1 }, 'AI 修了一個錯誤，卻產生另一個錯誤。'],
      ['先不管，等有人抱怨再說', { cash: -6, rep: -10, know: 0 }, '多筆訂單金額錯誤，處理退款花了很多時間。']] }
  ];

  let tab = 'team', member = 'research';

  function render(root) {
    const m = FM.mission('m8');
    root.innerHTML = FM.missionHead(m, '想像你在未來創立自己的公司，由你擔任 CEO，帶領一支「AI 虛擬團隊」。你會發現：AI 能大幅提升效率，但判斷、責任與執行仍然要靠你。') +
      '<div class="mt">' + FM.callout('warn', '🎭', 'AI 虛擬團隊是<b>教學模擬</b>，用來說明不同類型 AI 工具的用途，<b>不代表真正自主運作的 AI Agent</b>。企劃書由網站內建模板產生，不是 AI 生成。') + '</div>' +
      '<div class="tabs mt" role="tablist">' + [['team', '👥 AI 虛擬團隊'], ['plan', '📑 創業企劃生成器'], ['challenge', '⛈️ 創業挑戰']].map(([k, t]) => '<button class="tab" data-tab="' + k + '" aria-selected="' + (tab === k) + '">' + t + '</button>').join('') + '</div>' +
      '<div id="suArea" class="mt"></div>';
    draw(root);
    bind(root);
  }
  function draw(root) {
    const a = FM.$('#suArea', root);
    if (tab === 'team') a.innerHTML = teamHtml();
    else if (tab === 'plan') a.innerHTML = planHtml();
    else a.innerHTML = challengeHtml();
  }

  function teamHtml() {
    const t = TEAM.find((x) => x.id === member);
    return '<div class="grid auto-fill-sm">' + TEAM.map((x) => '<button class="tile' + (x.id === member ? ' active' : '') + '" data-member="' + x.id + '"><div class="ti">' + x.i + '</div><h4 class="small">' + esc(x.n) + '</h4></button>').join('') + '</div>' +
      '<div class="card glow mt"><div class="card-title"><span style="font-size:2rem">' + t.i + '</span><h3>' + esc(t.n) + '</h3></div><div class="grid g2">' +
      '<div class="detail-sec"><h4>💼 工作內容</h4><p class="small mb0">' + esc(t.job) + '</p></div><div class="detail-sec"><h4>🧰 可以協助的任務</h4>' + FM.ul(t.tasks) + '</div>' +
      '<div class="detail-sec"><h4>🤖 使用的 AI 工具類型</h4>' + FM.ul(t.tools) + '</div><div class="detail-sec" style="border-color:rgba(245,158,11,.5)"><h4>🧑‍⚖️ 人類需要審核的事項</h4><p class="small mb0">' + esc(t.review) + '</p></div>' +
      '<div class="detail-sec spanall"><h4>✍️ 範例 Prompt</h4><div class="prompt-box">' + esc(t.prompt) + '</div></div></div></div>';
  }

  function planHtml() {
    const f = Object.assign({}, FM.state.startup.plan);
    const p = buildPlan(f);
    const n = p.numbers;
    return '<div class="grid g2" style="align-items:start"><div class="card"><div class="row between"><h3 class="mb0">📝 我的創業點子</h3><button class="btn btn-sm" data-demo-plan>載入範例</button></div><form id="planForm" class="form-grid mt" onsubmit="return false">' +
      PLAN_FIELDS.map(([k, l, ph, t]) => '<div class="field' + (k === 'problem' || k === 'product' ? ' full' : '') + '"><label>' + l + '</label><input class="input" name="' + k + '" ' + (t === 'num' ? 'type="number" min="0"' : 'maxlength="80"') + ' placeholder="' + esc(ph) + '" value="' + esc(f[k] || '') + '"></div>').join('') +
      '</form><button class="btn btn-primary btn-block mt" data-gen-plan>✨ 產生創業企劃</button><p class="small faint mt mb0">所有金額為模擬數字。你可以在右側結果中自行修改文字。</p></div>' +
      '<div class="stack" id="planOut">' + (FM.state.startup.generated ? planResult(p, n) : '<div class="card center muted">填寫左側資料後，按「產生創業企劃」。</div>') + '</div></div>';
  }
  function planResult(p, n) {
    return '<div class="card glow"><div class="row between"><h3 class="mb0">📑 品牌企劃摘要</h3>' + FM.ruleTag('模板產生') + '</div><div class="textarea mt" contenteditable="true" role="textbox" aria-multiline="true" aria-label="可編輯的企劃摘要" style="min-height:auto">' + esc(p.summary) + '</div><p class="small faint mb0">👆 可以直接點選文字修改</p></div>' +
      '<div class="card"><h3>🧩 商業模式</h3>' + FM.ul(p.model) + '</div>' +
      '<div class="card"><h3>🔍 SWOT 分析引導</h3><div class="grid g2">' + p.swot.map(([h, q]) => '<div class="detail-sec"><h4>' + h + '</h4><p class="small">' + esc(q) + '</p><textarea class="textarea" maxlength="200" placeholder="寫下你的想法" style="min-height:60px"></textarea></div>').join('') + '</div></div>' +
      '<div class="card"><h3>🎯 4P 行銷策略引導</h3><div class="grid g2">' + p.p4.map(([h, q]) => '<div class="detail-sec"><h4>' + h + '</h4><p class="small mb0">' + esc(q) + '</p></div>').join('') + '</div></div>' +
      '<div class="card"><div class="row between"><h3 class="mb0">💰 定價與損益試算</h3>' + FM.simTag() + '</div><div class="grid g2 mt">' +
      '<div class="stat"><div class="k">每件邊際貢獻</div><div class="v">' + FM.money(n.margin) + '</div><div class="d">毛利率 ' + Math.round(n.marginRate * 100) + '%</div></div>' +
      '<div class="stat hl"><div class="k">每月損益兩平</div><div class="v">' + (n.be != null ? FM.fmt(n.be) + ' 件' : '無法達成') + '</div><div class="d">' + (n.be == null ? '售價需高於成本' : '約每天 ' + Math.ceil(n.be / 30) + ' 件') + '</div></div>' +
      '<div class="stat"><div class="k">資金可支撐</div><div class="v">' + (n.runway != null ? n.runway + ' 個月' : '—') + '</div><div class="d">若完全沒有營收時</div></div>' +
      '<div class="stat"><div class="k">賣 2 倍兩平量時月損益</div><div class="v">' + (n.be != null ? FM.money(n.be * 2 * n.margin - n.fixed) : '—') + '</div></div></div>' +
      (n.margin <= 0 ? FM.callout('bad', '⚠️', '售價沒有高於成本，賣越多虧越多！') : '') + '</div>' +
      '<div class="card"><h3>🌐 品牌網站開發 Prompt</h3><div class="prompt-box">' + esc(p.webPrompt) + '</div><button class="btn btn-sm mt" data-copy="web">📋 複製</button></div>' +
      '<div class="card"><h3>📱 社群行銷 Prompt</h3><div class="prompt-box">' + esc(p.socialPrompt) + '</div><button class="btn btn-sm mt" data-copy="social">📋 複製</button></div>';
  }

  function challengeHtml() {
    const ch = FM.state.startup.ch;
    const score = { cash: 50, rep: 50, know: 30 };
    Object.entries(ch).forEach(([i, j]) => { const fx = CHALLENGES[i].o[j][1]; score.cash += fx.cash; score.rep += fx.rep; score.know += fx.know; });
    const doneN = Object.keys(ch).length;
    const bar = (n, v, c) => '<div><div class="row between small"><span>' + n + '</span><b>' + FM.clamp(v, 0, 100) + '</b></div><div class="meter ' + c + '"><span style="width:' + FM.clamp(v, 0, 100) + '%"></span></div></div>';
    return '<div class="card"><div class="row between"><h3 class="mb0">🏢 公司狀態</h3>' + FM.simTag() + '</div><div class="grid g3 mt">' + bar('💵 現金流', score.cash, 'green') + bar('⭐ 品牌信任', score.rep, '') + bar('🧠 經營知識', score.know, 'orange') + '</div><p class="small muted mt mb0">完成 ' + doneN + ' / ' + CHALLENGES.length + ' 個挑戰。每個選擇都沒有絕對標準答案，重點是理解背後的取捨。</p></div>' +
      CHALLENGES.map((c, i) => {
        const picked = ch[i];
        return '<div class="card mt"><h3>⛈️ 挑戰 ' + (i + 1) + '：' + esc(c.t) + '</h3><p class="muted">' + esc(c.d) + '</p><div class="q-opts">' +
          c.o.map((o, j) => '<button class="q-opt' + (picked === j ? ' sel' : '') + '" data-ch="' + i + '" data-co="' + j + '"' + (picked !== undefined ? ' disabled' : '') + '><span class="k">' + 'ABC'[j] + '</span>' + esc(o[0]) + '</button>').join('') + '</div>' +
          (picked !== undefined ? '<div class="mt">' + FM.callout('info', '📖', '<p class="mb0">' + esc(c.o[picked][2]) + '</p>') + '</div>' : '') + '</div>';
      }).join('') +
      (doneN === CHALLENGES.length ? '<div class="card glow mt center"><h3>🎓 創業挑戰完成！</h3><p>你發現了嗎？AI 能協助產出內容與分析，但<b>判斷、責任、真誠溝通與實際執行</b>都需要創業者本人。</p></div>' : '') +
      '<div class="row mt"><button class="btn btn-sm btn-danger" data-reset-ch>重新挑戰</button></div>';
  }

  function bind(root) {
    root.addEventListener('click', (e) => {
      const t = e.target;
      const tb = t.closest('[data-tab]');
      if (tb) { tab = tb.dataset.tab; FM.$$('[data-tab]', root).forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab)); draw(root); return; }
      const mb = t.closest('[data-member]');
      if (mb) { member = mb.dataset.member; draw(root); FM.state.startup.seen = FM.state.startup.seen || {}; FM.state.startup.seen[member] = 1; if (Object.keys(FM.state.startup.seen).length >= 4) FM.award('m8_team', 20, '認識 4 位 AI 團隊成員'); FM.save(); return; }
      if (t.closest('[data-demo-plan]')) { FM.state.startup.plan = Object.assign({}, DEMO_PLAN); FM.save(); draw(root); return; }
      if (t.closest('[data-gen-plan]')) {
        const f = FM.readForm(FM.$('#planForm', root), 80);
        if (!f.company || !f.product) { FM.toast('請至少填寫公司名稱與商品／服務', 'warn'); return; }
        FM.state.startup.plan = f; FM.state.startup.generated = true;
        FM.award('m8_plan', 60, '完成創業企劃');
        FM.markDone('m8'); FM.unlockBadge('ai_entrepreneur');
        FM.save(); draw(root);
        return;
      }
      const cp = t.closest('[data-copy]');
      if (cp) { const p = buildPlan(FM.state.startup.plan); FM.copyText(cp.dataset.copy === 'web' ? p.webPrompt : p.socialPrompt).then((ok) => FM.toast(ok ? '已複製' : '複製失敗', ok ? 'ok' : 'warn')); return; }
      const ch = t.closest('[data-ch]');
      if (ch) {
        const i = +ch.dataset.ch;
        if (FM.state.startup.ch[i] !== undefined) return;
        FM.state.startup.ch[i] = +ch.dataset.co;
        FM.award('m8_ch' + i, 10, '完成創業挑戰');
        FM.save();
        const y = window.scrollY; draw(root); window.scrollTo(0, y);
        return;
      }
      if (t.closest('[data-reset-ch]')) { FM.state.startup.ch = {}; FM.save(); draw(root); }
    });
  }

  FM.register('m8', {
    render,
    demo() { FM.state.startup.plan = Object.assign({}, DEMO_PLAN); FM.state.startup.generated = true; tab = 'plan'; },
    resetSim() { FM.state.startup.ch = {}; }
  });
})();
