/* =========================================================
   Mission 07｜Vibe Coding Lab — AI 程式開發實驗室
   - Vibe Coding 教學、Prompt 品質比較、Prompt Builder、模擬開發介面
   - Prompt Builder 使用「本地端模板與規則」產生，不呼叫任何 AI API
   - 模擬開發介面為「預製教學模擬」，不是真正的即時 AI 程式生成
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  let tab = 'learn';

  /* ---------------- 教學內容 ---------------- */
  const TOPICS = [
    ['什麼是 Vibe Coding？', '用自然語言（例如中文）描述你想要的功能與感覺，讓 AI 產生程式，再透過「測試 → 回饋 → 修改」反覆調整，直到做出可用的產品原型。重點不是背語法，而是把需求說清楚、會判斷結果。'],
    ['自然語言如何轉換為程式？', '大型語言模型從大量程式碼與說明文件中學到「需求描述」與「程式碼」之間的對應規律。你描述「做一個可以輸入售價並計算營業額的網頁」，它會預測出可能符合的 HTML、CSS、JavaScript 程式碼。它是在「預測」，所以可能出錯。'],
    ['傳統開發 vs AI 輔助開發', '傳統：學會語法 → 自己寫每一行 → 自己除錯。AI 輔助：描述需求 → AI 產生 → 人測試與審查 → 描述修改。AI 讓「寫」變快，但「定義問題、測試、判斷品質」更重要。'],
    ['什麼是 Prompt？', 'Prompt 是你給 AI 的指令。好的 Prompt 包含：AI 的角色、專案背景、目標、功能需求、使用者、限制條件、輸出格式與驗收標準。'],
    ['如何描述需求？', '用「誰 + 在什麼情境 + 想解決什麼問題 + 需要哪些功能 + 怎樣算完成」來描述。例如：「咖啡廳老闆（誰）每天收店後（情境）想知道今天有沒有賺錢（問題），需要輸入銷量與成本並看到損益（功能），數字改變時結果要立即更新（驗收）。」'],
    ['如何請 AI 修改網站？', '一次只提一到兩個具體修改，並說明「現在的狀況」與「希望的結果」。例如：「目前按下計算後沒有反應，請修正；另外請把主色改成深綠色。」避免只說「怪怪的，幫我改好」。'],
    ['如何測試程式？', '列出測試案例：正常輸入、邊界值（0、很大的數）、錯誤輸入（空白、負數、文字）。逐一操作，記錄「預期結果」與「實際結果」。發現問題就把錯誤現象描述給 AI。'],
    ['如何辨識 AI 生成的錯誤？', '檢查計算是否正確（自己手算一次）、按鈕是否都有作用、特殊情況是否會當機、是否顯示「NaN」或「undefined」、是否引用不存在的函式庫、是否把敏感資料寫進程式。'],
    ['為什麼仍需要程式與資安知識？', 'AI 可能產生有安全漏洞的程式（例如把 API Key 寫在前端、沒有檢查使用者輸入）。懂一點基礎，才能看懂 AI 在做什麼、判斷能不能上線，並和工程師有效溝通。']
  ];
  const FLOW = [
    ['💡', '想法', '我想解決什麼問題？例如：「社團每次算經費都很混亂。」先寫下一句話描述你的想法。'],
    ['🎯', '問題定義', '誰會使用？在什麼情境？現在的痛點是什麼？怎樣算成功？把模糊的想法變成具體的問題。'],
    ['✍️', 'Prompt', '把問題轉成結構化指令：角色、背景、功能、限制、驗收標準。可以使用下方的 Prompt Builder。'],
    ['🤖', 'AI 生成', '把 Prompt 貼到 Claude、ChatGPT 或 Gemini 等工具，讓 AI 產生網站程式碼與說明。'],
    ['🧪', '測試', '實際操作每個功能，用正常值、邊界值與錯誤輸入測試，記錄發現的問題。'],
    ['🔧', '修正', '把問題具體描述給 AI：「輸入 0 時出現 NaN，請改成顯示提示訊息」。一次修改一兩項。'],
    ['🚀', '完成產品', '通過驗收標準，並確認沒有敏感資料、沒有安全風險。分享給使用者並蒐集回饋，進入下一輪改進。']
  ];
  const BUG_CODE = [
    '// 咖啡廳每日損益計算（AI 生成）',
    'function calcProfit(price, cost, cups, rent) {',
    '  const revenue = price * cups;',
    '  const variable = cost * cups;',
    '  const profit = revenue - variable + rent;',
    '  return profit;',
    '}',
    '',
    'const result = calcProfit(80, 30, 100, 1500);',
    'console.log("今日損益：" + result);'
  ];
  const BUG_LINE = 4;

  /* ---------------- Prompt 比較 ---------------- */
  const LOW = '幫我做一個網站。';
  const HIGH = '請幫我製作一個咖啡廳營運試算網站，包含商品售價、原料成本、每日銷量、租金、人事成本、營業額及損益兩平分析，使用繁體中文，所有數值可以即時調整。';
  const UPGRADES = [
    ['role', '加入 AI 角色', '請你扮演一位熟悉餐飲經營的前端工程師。'],
    ['bg', '說明背景與使用者', '我是一位想開咖啡廳的高中生，使用者是準備創業的小店老闆。'],
    ['feat', '列出具體功能', '功能包含：售價、原料成本、每日銷量、租金、人事成本、營業額與損益兩平分析。'],
    ['limit', '加入限制條件', '使用繁體中文；只用 HTML、CSS、JavaScript 製作單一檔案；不需要登入，不蒐集個人資料。'],
    ['accept', '寫出驗收標準', '驗收標準：數值改變時結果立即更新；售價低於成本時顯示警告；輸入 0 或空白不會出現錯誤。']
  ];
  function scorePrompt(text) {
    const has = (re) => re.test(text);
    return {
      clarity: Math.min(100, 15 + (has(/咖啡|社團|老師|學生|網站/) ? 20 : 0) + (has(/扮演|角色/) ? 20 : 0) + (has(/使用者|我是/) ? 25 : 0) + (text.length > 60 ? 20 : 0)),
      features: Math.min(100, 10 + (text.match(/、/g) || []).length * 9 + (has(/功能/) ? 15 : 0)),
      limits: Math.min(100, 5 + (has(/繁體中文/) ? 30 : 0) + (has(/HTML|單一檔案/) ? 30 : 0) + (has(/個人資料|登入/) ? 30 : 0)),
      accept: Math.min(100, 5 + (has(/即時|立即/) ? 30 : 0) + (has(/驗收/) ? 35 : 0) + (has(/警告|錯誤|0/) ? 30 : 0))
    };
  }

  /* ---------------- Prompt Builder ---------------- */
  const PB_FIELDS = [
    ['career', '未來想從事的職業', 'input', '例如：咖啡廳經營者'],
    ['problem', '想解決的工作問題', 'textarea', '例如：每天收店後不知道今天到底有沒有賺錢'],
    ['users', '目標使用者', 'input', '例如：剛開店的小型咖啡廳老闆'],
    ['site', '想製作的網站', 'input', '例如：咖啡廳每日損益試算網站'],
    ['features', '希望具備的功能（用「、」或換行分隔）', 'textarea', '例如：輸入售價與成本、計算營業額、顯示損益兩平杯數、收支圖表'],
    ['style', '網站風格', 'select', ['簡潔專業', '活潑可愛', '科技未來感', '溫暖文青', '高對比易讀']],
    ['context', '使用情境', 'input', '例如：每天打烊後用手機快速輸入'],
    ['input', '資料輸入方式', 'select', ['表單欄位手動輸入', '滑桿即時調整', '從選單選擇', '混合使用表單與滑桿']],
    ['output', '預期輸出', 'input', '例如：今日營業額、總成本、損益與圖表'],
    ['limits', '限制條件', 'textarea', '例如：使用繁體中文；手機也要好操作；不需要登入']
  ];
  const PB_EXAMPLES = {
    cafe: { career: '咖啡廳經營者', problem: '每天收店後不知道今天到底有沒有賺錢，也不知道要賣幾杯才能打平成本', users: '剛開店的小型咖啡廳老闆', site: '咖啡廳每日損益試算網站', features: '輸入每杯售價與原料成本、輸入每日銷量與營業天數、輸入租金與人事成本、計算月營業額與損益、顯示損益兩平杯數、收入與成本圖表', style: '溫暖文青', context: '每天打烊後用手機快速輸入', input: '混合使用表單與滑桿', output: '月營業額、總成本、損益、損益兩平杯數與圖表', limits: '使用繁體中文；手機也要好操作；不需要登入；不蒐集個人資料' },
    nurse: { career: '護理師', problem: '交班時口頭說明容易遺漏重要事項', users: '同一病房的護理師（使用虛構病人資料練習）', site: '交班重點檢查清單網站', features: '建立交班項目清單、勾選完成狀態、標示優先等級、自動產生交班摘要、清除與重設', style: '高對比易讀', context: '交班前 5 分鐘在平板上快速確認', input: '從選單選擇', output: '交班摘要與未完成項目提醒', limits: '只使用虛構資料；不得輸入真實病人姓名或病歷號碼；繁體中文' },
    teacher: { career: '國中數學老師', problem: '想快速知道全班哪一題錯最多', users: '任課老師', site: '小考錯題統計網站', features: '輸入每位學生各題對錯、計算每題答對率、找出錯最多的題目、長條圖呈現', style: '簡潔專業', context: '小考改完後在電腦上輸入', input: '表單欄位手動輸入', output: '每題答對率與錯題排行', limits: '學生以座號代替姓名；繁體中文；資料不上傳' }
  };

  function list(s) { return String(s || '').split(/[、,，\n]/).map((x) => x.trim()).filter(Boolean); }

  /** 產生結構化 Prompt（純函式；variant 0=完整版、1=精簡版） */
  function buildPrompt(f, variant) {
    const v = (k, d) => (f[k] && String(f[k]).trim()) || d;
    const career = v('career', '（未填寫職業）');
    const feats = list(f.features);
    const lim = list(f.limits);
    const L = [];
    if (variant === 1) {
      L.push('你是資深前端工程師，也熟悉「' + career + '」的工作。請幫我做一個「' + v('site', '網站') + '」。');
      L.push('問題：' + v('problem', '（請描述）') + '。使用者：' + v('users', '（請描述）') + '。情境：' + v('context', '一般使用') + '。');
      L.push('功能：' + (feats.length ? feats.join('、') : '（請列出）') + '。');
      L.push('風格：' + v('style', '簡潔專業') + '；輸入方式：' + v('input', '表單') + '；輸出：' + v('output', '計算結果') + '。');
      L.push('技術：單一 HTML 檔（HTML/CSS/JavaScript），不需後端、不使用付費 API、響應式設計、繁體中文。');
      L.push('安全：不蒐集真實個資、不寫入 API Key、不使用 eval、所有輸入需驗證。' + (lim.length ? '其他限制：' + lim.join('；') + '。' : ''));
      L.push('完成後請附上 5 個測試案例與驗收清單。');
      return L.join('\n');
    }
    L.push('# 角色設定');
    L.push('請你扮演一位資深前端工程師與 UI/UX 設計師，同時熟悉「' + career + '」的實際工作流程。');
    L.push('');
    L.push('# 專案背景');
    L.push('我未來想成為「' + career + '」。在這個工作中，我發現一個問題：' + v('problem', '（請描述你想解決的問題）') + '。');
    L.push('目標使用者是：' + v('users', '（請描述目標使用者）') + '。');
    L.push('使用情境：' + v('context', '（請描述使用情境）') + '。');
    L.push('');
    L.push('# 開發目標');
    L.push('請製作一個「' + v('site', '（網站名稱）') + '」，幫助使用者解決上述問題，並且是可以實際操作的網站原型。');
    L.push('');
    L.push('# 功能需求');
    (feats.length ? feats : ['（請列出至少 3 項功能）']).forEach((x, i) => L.push((i + 1) + '. ' + x));
    L.push('- 資料輸入方式：' + v('input', '表單欄位手動輸入'));
    L.push('- 預期輸出：' + v('output', '（請描述輸出結果）'));
    L.push('');
    L.push('# UI/UX 需求');
    L.push('- 網站風格：' + v('style', '簡潔專業') + '，配色一致、文字清楚易讀。');
    L.push('- 使用繁體中文介面，按鈕與欄位要有清楚的標籤與提示。');
    L.push('- 支援手機、平板與電腦（響應式設計），按鈕大小適合觸控。');
    L.push('- 數值改變時，結果應即時更新；重要結果以大字或圖表呈現。');
    L.push('');
    L.push('# 技術規格');
    L.push('- 使用 HTML、CSS、JavaScript 製作「單一 HTML 檔案」，可直接用 Chrome 開啟。');
    L.push('- 不需要後端伺服器與資料庫，不使用任何付費 API。');
    L.push('- 程式碼要有清楚的中文註解，變數命名有意義。');
    L.push('');
    L.push('# 資料安全要求');
    L.push('- 不要求、不蒐集任何真實個人資料（姓名、電話、身分證字號、地址等）。');
    L.push('- 不得在程式中寫入任何 API Key 或密碼。');
    L.push('- 不使用 eval()；所有使用者輸入在顯示前都要處理，避免直接插入 HTML。');
    L.push('- 若需要範例資料，請使用明確標示為「虛構」的資料。');
    if (lim.length) { L.push(''); L.push('# 其他限制條件'); lim.forEach((x) => L.push('- ' + x)); }
    L.push('');
    L.push('# 測試要求');
    L.push('請在程式完成後，列出至少 5 個測試案例（包含正常輸入、0、空白、負數或極大值等特殊情況），說明每個案例的預期結果。');
    L.push('');
    L.push('# 驗收標準');
    L.push('1. 所有按鈕與輸入欄位都具有實際功能，沒有無作用的按鈕。');
    L.push('2. 計算結果正確，特殊輸入不會出現 NaN、undefined 或當機。');
    L.push('3. 在手機與電腦上版面都正常、容易操作。');
    L.push('4. 符合上述資料安全要求。');
    L.push('5. 附上簡短的使用說明，以及之後可以擴充的 3 個功能建議。');
    L.push('');
    L.push('請先簡要說明你的設計規劃，再提供完整程式碼。');
    return L.join('\n');
  }
  FM.buildPrompt = buildPrompt;
  FM.scorePrompt = scorePrompt;

  /* ---------------- 模擬開發介面（預製） ---------------- */
  function demoSite(opts) {
    const c = opts.green ? '#166534' : '#6D28D9';
    const c2 = opts.green ? '#DCFCE7' : '#EDE9FE';
    const be = opts.breakeven;
    return '<!DOCTYPE html>\n<html lang="zh-Hant">\n<head>\n<meta charset="UTF-8">\n<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; script-src \'unsafe-inline\'">\n<title>咖啡廳每日損益</title>\n<style>\n  body { font-family: sans-serif; margin: 0; background: ' + c2 + '; color: #111; }\n  header { background: ' + c + '; color: #fff; padding: 16px; font-size: 20px; font-weight: bold; }\n  main { padding: 16px; display: grid; gap: 10px; max-width: 420px; }\n  label { display: grid; gap: 4px; font-size: 14px; }\n  input { padding: 8px; font-size: 16px; border: 1px solid #ccc; border-radius: 8px; }\n  .out { background: #fff; padding: 12px; border-radius: 10px; border-left: 6px solid ' + c + '; }\n  .warn { color: #B91C1C; font-weight: bold; }\n</style>\n</head>\n<body>\n<header>☕ 咖啡廳每日損益</header>\n<main>\n  <label>每杯售價（元）<input id="price" type="number" value="80" min="0"></label>\n  <label>每杯原料成本（元）<input id="cost" type="number" value="30" min="0"></label>\n  <label>今日銷售杯數<input id="cups" type="number" value="120" min="0"></label>\n  <label>每日固定成本（租金＋人事，元）<input id="fixed" type="number" value="4000" min="0"></label>\n  <div class="out" id="out"></div>\n</main>\n<script>\n  // 讀取欄位數值；空白或非數字時視為 0\n  const n = (id) => Math.max(0, Number(document.getElementById(id).value) || 0);\n  function update() {\n    const price = n("price"), cost = n("cost"), cups = n("cups"), fixed = n("fixed");\n    const revenue = price * cups;\n    const profit = revenue - cost * cups - fixed;\n    let html = "營業額：" + revenue + " 元<br>今日損益：" + profit + " 元";\n' +
      (be ? '    // 新增功能：損益兩平杯數\n    const margin = price - cost;\n    if (margin <= 0) {\n      html += "<br><span class=\\"warn\\">⚠ 售價不高於成本，每賣一杯都會虧損！</span>";\n    } else {\n      html += "<br>損益兩平：每天需賣 " + Math.ceil(fixed / margin) + " 杯";\n    }\n' : '') +
      '    document.getElementById("out").innerHTML = html;\n  }\n  document.querySelectorAll("input").forEach((el) => el.addEventListener("input", update));\n  update();\n</script>\n</body>\n</html>';
  }
  const IDE_STEPS = [
    { user: '請幫我做一個咖啡廳每日損益網站：可以輸入售價、原料成本、今日杯數和固定成本，算出營業額和損益。使用繁體中文。', ai: '好的！我會建立一個單一 HTML 檔案，包含四個輸入欄位與即時計算的結果區塊。', site: null, tests: [] },
    { ai: '✅ 已產生網站初版：輸入任何數字，結果都會立即更新。', site: { green: false, breakeven: false }, tests: [] },
    { user: '可以把顏色改成深綠色嗎？比較像咖啡廳的感覺。', ai: '沒問題，我把主色從紫色改成深綠色（#166534），背景改為淺綠色。', site: { green: true, breakeven: false }, tests: [] },
    { user: '請增加「損益兩平杯數」的功能，並在售價低於成本時顯示警告。', ai: '已新增：損益兩平杯數＝固定成本 ÷（售價 − 成本），無條件進位；當售價 ≤ 成本時顯示紅色警告，避免除以 0 或負數。', site: { green: true, breakeven: true }, tests: [] },
    { user: '幫我測試看看。', ai: '以下是測試結果，你也可以在右側預覽中自己輸入數字驗證：', site: { green: true, breakeven: true }, tests: [
      ['售價 80、成本 30、杯數 120、固定 4000', '損益 2000；兩平 80 杯', true],
      ['杯數輸入 0', '損益 −4000，不出現錯誤', true],
      ['售價 30、成本 30', '顯示「售價不高於成本」警告', true],
      ['欄位清空', '視為 0，不出現 NaN', true],
      ['輸入負數 −50', '視為 0（已使用 Math.max 處理）', true]] },
    { ai: '🎉 產品完成！你可以把這個流程套用到自己的職業點子上。記得：真實開發時，要親自測試並檢查 AI 產生的每一段程式。', site: { green: true, breakeven: true }, tests: 'keep', done: true }
  ];
  let ideStep = -1, ideView = 'preview';

  /* ---------------- 版面 ---------------- */
  function render(root, params) {
    if (params && params[0]) tab = ['learn', 'compare', 'builder', 'ide', 'projects'].indexOf(params[0]) >= 0 ? params[0] : tab;
    const m = FM.mission('m7');
    root.innerHTML = FM.missionHead(m, '即使沒有程式設計基礎，也能透過自然語言與 AI 協作，把想法變成可以操作的數位產品原型。這裡你會學會怎麼寫好 Prompt、怎麼測試 AI 的作品，以及為什麼仍需要人類把關。') +
      '<div class="tabs mt" role="tablist" aria-label="Vibe Coding Lab 分頁">' +
      [['learn', '📘 Vibe Coding 教學'], ['compare', '⚖️ Prompt 品質比較'], ['builder', '🛠️ Prompt Builder'], ['ide', '🖥️ 模擬開發介面'], ['projects', '🧪 8 個實作專案']].map(([k, t]) => '<button class="tab" role="tab" data-tab="' + k + '" aria-selected="' + (tab === k) + '">' + t + '</button>').join('') +
      '</div><div id="vcArea" class="mt"></div>';
    draw(root);
    bind(root);
  }

  function draw(root) {
    const a = FM.$('#vcArea', root);
    if (tab === 'learn') a.innerHTML = learnHtml();
    else if (tab === 'compare') a.innerHTML = compareHtml();
    else if (tab === 'builder') { a.innerHTML = builderHtml(); updatePrompt(root); }
    else if (tab === 'ide') { a.innerHTML = ideHtml(); drawIde(root); }
    else if (tab === 'projects') { a.innerHTML = '<div id="projRoot"></div>'; FM.Projects.render(FM.$('#projRoot', root)); }
  }

  function learnHtml() {
    return FM.tnote('第二節 0–10 分鐘', '<ul class="dots"><li>先點流程圖每個步驟講解（約 4 分鐘）。</li><li>進行「找出 AI 的錯誤」活動，讓學生體會「AI 會出錯，所以要測試」。</li><li>接著切換到「模擬開發介面」展示完整流程，再到「8 個實作專案」示範咖啡廳模擬器。</li><li>現場示範：請學生提出修改需求，教師把需求輸入 Claude 等 AI 工具，展示真正的 AI 輔助開發。</li></ul>') +
      '<div class="card"><h3>🔄 Vibe Coding 開發流程（點選每個階段）</h3><div class="flow mt" role="tablist">' +
      FLOW.map((f, i) => '<button class="flow-step' + (i === 0 ? ' active' : '') + '" data-flow="' + i + '" role="tab"><span class="fi" aria-hidden="true">' + f[0] + '</span><span class="fn">' + (i + 1) + '. ' + f[1] + '</span></button>').join('') +
      '</div><div id="flowDetail" class="mt">' + flowDetail(0) + '</div></div>' +
      '<div class="grid g2 mt">' + TOPICS.map((t, i) => '<details class="acc"' + (i < 2 ? ' open' : '') + '><summary>' + esc(t[0]) + '</summary><div class="acc-body"><p class="mb0">' + esc(t[1]) + '</p></div></details>').join('') + '</div>' +
      '<div class="card mt"><h3>🕵️ 小挑戰：找出 AI 程式中的錯誤</h3><p class="muted">AI 產生了下面這段計算損益的程式。售價 80、成本 30、賣 100 杯、租金 1500，正確損益應該是 3500，但程式算出來是 6500。<b>請點選你認為有錯的那一行。</b></p>' +
      '<pre class="code" id="bugCode" style="max-height:none">' + BUG_CODE.map((l, i) => '<span class="code-line" data-bug="' + i + '" role="button" tabindex="0"><span class="ln">' + (i + 1) + '</span>' + esc(l) + '</span>').join('\n') + '</pre><div id="bugMsg" class="mt"></div></div>' +
      '<div class="card mt"><h3>📋 傳統開發 vs AI 輔助開發</h3><div class="table-wrap"><table class="table"><thead><tr><th>面向</th><th>傳統程式開發</th><th>AI 輔助開發（Vibe Coding）</th></tr></thead><tbody>' +
      [['起點', '先學會程式語言語法', '先想清楚問題與需求'], ['產出速度', '較慢，每一行自己寫', '很快，數分鐘就有原型'], ['主要能力', '語法、演算法、除錯', '需求描述、測試、判斷品質'], ['風險', '開發時間長', 'AI 可能產生錯誤或安全漏洞'], ['人的角色', '撰寫者', '需求定義者、審查者、負責人']].map((r) => '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') +
      '</tbody></table></div><p class="small faint mt mb0">兩者不是對立的：專業工程師也大量使用 AI，而懂基礎程式的人更能用好 AI。</p></div>';
  }
  function flowDetail(i) {
    const f = FLOW[i];
    return FM.callout('info', f[0], '<p class="mb0"><b>' + (i + 1) + '. ' + f[1] + '：</b>' + esc(f[2]) + '</p>');
  }

  function compareHtml() {
    const cur = FM.state.prompt.upg || {};
    let up = LOW;
    const parts = UPGRADES.filter((u) => cur[u[0]]).map((u) => u[2]);
    if (parts.length) up = parts.join('') + '請幫我製作一個咖啡廳營運試算網站。';
    const bars = (s) => [['需求明確度', s.clarity], ['功能完整度', s.features], ['限制條件', s.limits], ['驗收標準', s.accept]].map(([n, v]) => '<div class="score-bar"><span>' + n + '</span><div class="meter"><span style="width:' + v + '%"></span></div><b>' + v + '</b></div>').join('');
    return '<div class="grid g2"><div class="card"><div class="row between"><h3 class="mb0">😕 低品質 Prompt</h3><span class="chip chip-orange">模糊</span></div><div class="prompt-box mt">' + esc(LOW) + '</div><div class="mt">' + bars(scorePrompt(LOW)) + '</div>' +
      '<p class="small muted mt mb0">AI 只能猜：什麼網站？給誰用？要什麼功能？結果常常不是你想要的。</p></div>' +
      '<div class="card"><div class="row between"><h3 class="mb0">🤩 高品質 Prompt</h3><span class="chip chip-green">明確</span></div><div class="prompt-box mt">' + esc(HIGH) + '</div><div class="mt">' + bars(scorePrompt(HIGH)) + '</div>' +
      '<p class="small muted mt mb0">清楚說明主題、功能、語言與互動方式，AI 更可能一次做出接近需求的網站。</p></div></div>' +
      '<div class="card mt"><h3>🧩 動手升級：把低品質 Prompt 變好</h3><p class="muted small">勾選要加入的元素，觀察 Prompt 與各項分數的變化。' + FM.ruleTag('規則式評分') + '</p><div class="grid g2"><div>' +
      UPGRADES.map((u) => '<label class="check" style="display:flex;margin:8px 0"><input type="checkbox" data-upg="' + u[0] + '"' + (cur[u[0]] ? ' checked' : '') + '> <span><b>' + u[1] + '</b><br><span class="small muted">' + esc(u[2]) + '</span></span></label>').join('') +
      '</div><div><div class="prompt-box">' + esc(up) + '</div><div class="mt">' + bars(scorePrompt(up)) + '</div></div></div>' +
      '<p class="small faint mt mb0">分數由簡單的關鍵字規則計算，只是幫助比較的教學工具，不代表 AI 實際輸出的品質。</p></div>' +
      '<div class="card mt"><h3>🔎 比較重點</h3><div class="table-wrap"><table class="table"><thead><tr><th>面向</th><th>「幫我做一個網站。」</th><th>高品質 Prompt</th></tr></thead><tbody>' +
      [['需求明確度', '不知道主題與使用者', '明確：咖啡廳營運試算'], ['功能完整度', '沒有任何功能描述', '列出 7 項具體計算項目'], ['限制條件', '沒有語言、技術限制', '指定繁體中文'], ['驗收標準', '無法判斷怎樣算完成', '「所有數值可以即時調整」可驗證']].map((r) => '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>').join('') +
      '</tbody></table></div></div>';
  }

  function builderHtml() {
    const f = FM.state.prompt.fields || {};
    return FM.tnote('第二節 20–35 分鐘：學生實作', '<ol class="small"><li>選擇職業並找出工作問題。</li><li>填寫 Prompt Builder（可先載入範例再修改）。</li><li>複製 Prompt 到 AI 工具（Claude、ChatGPT 或 Gemini）。</li><li>生成網站原型，測試至少一項功能。</li><li>提出至少一項修改需求，並記錄在「課堂任務」頁面。</li></ol>') +
      FM.callout('info', '⚙️', '此 Prompt Builder 使用<b>網站內建的模板與規則</b>產生 Prompt，不會呼叫任何 AI，也不會傳送你的資料。真正的程式生成需要你把 Prompt 複製到外部 AI 工具。<b>請勿在欄位中填寫任何真實個人資料。</b>') +
      '<div class="grid g2 mt" style="align-items:start"><div class="card"><div class="row between"><h3 class="mb0">📝 填寫你的專案需求</h3><select class="select" id="pbEx" style="width:auto"><option value="">載入範例…</option><option value="cafe">☕ 咖啡廳經營者</option><option value="nurse">💉 護理師</option><option value="teacher">👩‍🏫 數學老師</option></select></div>' +
      '<form id="pbForm" class="stack mt" onsubmit="return false">' + PB_FIELDS.map(([k, label, type, ph]) => {
        const val = f[k] || '';
        let input;
        if (type === 'textarea') input = '<textarea class="textarea" name="' + k + '" maxlength="400" placeholder="' + esc(ph) + '" style="min-height:70px">' + esc(val) + '</textarea>';
        else if (type === 'select') input = '<select class="select" name="' + k + '">' + ph.map((o) => '<option' + (o === val ? ' selected' : '') + '>' + esc(o) + '</option>').join('') + '</select>';
        else input = '<input class="input" name="' + k + '" maxlength="120" placeholder="' + esc(ph) + '" value="' + esc(val) + '">';
        return '<div class="field"><label>' + label + '</label>' + input + '</div>';
      }).join('') + '</form></div>' +
      '<div class="card" style="position:sticky;top:80px"><div class="row between"><h3 class="mb0">👀 即時 Prompt 預覽</h3><span class="chip" id="pbVar"></span></div>' +
      '<div id="pbCheck" class="row mt"></div>' +
      '<div class="prompt-box mt" id="pbOut" aria-live="polite"></div>' +
      '<div class="row mt"><button class="btn btn-primary" data-pb="copy">📋 一鍵複製</button><button class="btn" data-pb="regen">🔄 重新生成（切換版本）</button><button class="btn" data-pb="dl">⬇️ 下載文字檔</button><button class="btn btn-ghost btn-sm" data-pb="clear">清空</button></div>' +
      '<div class="row mt small"><span class="muted">前往 AI 工具官方網站：</span><a class="chip" href="https://claude.ai" target="_blank" rel="noopener noreferrer">Claude ↗</a><a class="chip" href="https://chatgpt.com" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a><a class="chip" href="https://gemini.google.com" target="_blank" rel="noopener noreferrer">Gemini ↗</a></div>' +
      '<p class="small faint mt mb0">使用外部 AI 工具前，請確認符合學校規範與工具的年齡限制；不要輸入個人或敏感資料。</p></div></div>';
  }
  function updatePrompt(root) {
    const form = FM.$('#pbForm', root);
    if (!form) return;
    const f = FM.readForm(form, 400);
    FM.state.prompt.fields = f;
    const variant = FM.state.prompt.variant || 0;
    const text = buildPrompt(f, variant);
    FM.$('#pbOut', root).textContent = text;
    FM.$('#pbVar', root).textContent = variant ? '精簡版' : '完整結構版';
    const need = [['career', '職業'], ['problem', '問題'], ['users', '使用者'], ['site', '網站'], ['features', '功能']];
    FM.$('#pbCheck', root).innerHTML = need.map(([k, n]) => '<span class="chip ' + (f[k] ? 'chip-green' : 'chip-orange') + '">' + (f[k] ? '✓ ' : '○ ') + n + '</span>').join('');
    FM.save();
  }
  function promptReady() { const f = FM.state.prompt.fields || {}; return f.career && f.problem && f.features; }
  function rewardPrompt() {
    if (!promptReady()) { FM.toast('請至少填寫職業、問題與功能，才算完成第一份 Prompt', 'warn'); return; }
    FM.award('m7_prompt', 50, '完成第一份 Prompt');
    FM.unlockBadge('prompt_engineer');
    checkM7Done();
  }
  function checkM7Done() { if (FM.state.badges.prompt_engineer && FM.state.badges.vibe_coder) FM.markDone('m7'); }
  FM.checkM7Done = checkM7Done;

  function ideHtml() {
    return FM.callout('warn', '🎬', '<b>這是預製的教學模擬，不是真正的即時 AI 程式生成。</b>所有對話、程式碼與網站都是事先準備好的，用來展示 Vibe Coding 的完整流程。真正的 AI 開發請使用 Prompt Builder 搭配外部 AI 工具。') +
      '<div class="ide mt"><div class="ide-left"><div class="ide-head"><span class="ide-dots"><i style="background:#F43F5E"></i><i style="background:#F59E0B"></i><i style="background:#10B981"></i></span>AI 開發對話（模擬）</div>' +
      '<div class="chat" id="ideChat" aria-live="polite"></div>' +
      '<div style="padding:12px;border-top:1px solid var(--border)"><div class="small muted" style="margin-bottom:6px">需求修改選項：</div><div class="row" id="ideOpts"></div>' +
      '<div class="row mt"><button class="btn btn-primary btn-sm" data-ide="next">▶ 下一步</button><button class="btn btn-sm" data-ide="restart">⟲ 重新播放</button><span class="small faint" id="ideStepLbl"></span></div></div></div>' +
      '<div class="ide-right"><div class="tabs" role="tablist"><button class="tab" data-iv="preview" aria-selected="' + (ideView === 'preview') + '">🌐 網站即時預覽</button><button class="tab" data-iv="code" aria-selected="' + (ideView === 'code') + '">{ } 程式碼</button><button class="tab" data-iv="tests" aria-selected="' + (ideView === 'tests') + '">🧪 測試結果</button></div><div id="ideBody" style="flex:1;display:flex;flex-direction:column"></div></div></div>';
  }
  function siteAt(step) { for (let i = step; i >= 0; i--) if (IDE_STEPS[i].site) return IDE_STEPS[i].site; return null; }
  function testsAt(step) { for (let i = step; i >= 0; i--) if (Array.isArray(IDE_STEPS[i].tests) && IDE_STEPS[i].tests.length) return IDE_STEPS[i].tests; return []; }
  function drawIde(root) {
    const chat = FM.$('#ideChat', root);
    let html = '<div class="msg sys">⚗ 預製教學模擬｜按「下一步」開始</div>';
    for (let i = 0; i <= ideStep; i++) {
      const s = IDE_STEPS[i];
      if (s.user) html += '<div class="msg user">' + esc(s.user) + '</div>';
      if (s.ai) html += '<div class="msg ai">🤖 ' + esc(s.ai) + '</div>';
    }
    chat.innerHTML = html;
    chat.scrollTop = chat.scrollHeight;
    const nextUser = IDE_STEPS[ideStep + 1] && IDE_STEPS[ideStep + 1].user;
    FM.$('#ideOpts', root).innerHTML = nextUser ? '<button class="chip" data-ide="next">💬 ' + esc(nextUser.slice(0, 22)) + '…</button>' : '<span class="small faint">' + (ideStep >= IDE_STEPS.length - 1 ? '流程完成 🎉' : '等待 AI 回應…') + '</span>';
    FM.$('#ideStepLbl', root).textContent = '步驟 ' + Math.max(0, ideStep + 1) + ' / ' + IDE_STEPS.length;
    const nb = FM.$('[data-ide="next"].btn', root); if (nb) nb.disabled = ideStep >= IDE_STEPS.length - 1;
    const body = FM.$('#ideBody', root);
    const site = siteAt(ideStep);
    if (ideView === 'preview') {
      if (!site) body.innerHTML = '<div class="center muted" style="padding:60px 20px">尚未產生網站。按「下一步」讓 AI 開始生成。</div>';
      else {
        body.innerHTML = '<iframe class="preview-frame" title="模擬網站預覽" sandbox="allow-scripts" referrerpolicy="no-referrer"></iframe>';
        FM.$('iframe', body).srcdoc = demoSite(site);
      }
    } else if (ideView === 'code') {
      body.innerHTML = site ? '<pre class="code">' + esc(demoSite(site)) + '</pre>' : '<div class="center muted" style="padding:60px 20px">尚未產生程式碼。</div>';
      if (site && ideStep === 1 && !FM.reduced()) typeCode(FM.$('pre', body), demoSite(site));
    } else {
      const tests = testsAt(ideStep);
      body.innerHTML = tests.length ? '<div style="padding:14px"><div class="table-wrap"><table class="table"><thead><tr><th>測試案例</th><th>預期結果</th><th>結果</th></tr></thead><tbody>' + tests.map((t) => '<tr><td>' + esc(t[0]) + '</td><td>' + esc(t[1]) + '</td><td>' + (t[2] ? '✅ 通過' : '❌') + '</td></tr>').join('') + '</tbody></table></div><p class="small faint mt">這些是預製的測試紀錄。請在「網站即時預覽」中自己輸入數字驗證。</p></div>' : '<div class="center muted" style="padding:60px 20px">尚未執行測試。</div>';
    }
  }
  let typingTimer = null;
  function typeCode(pre, text) {
    clearInterval(typingTimer);
    let i = 0;
    pre.classList.add('typing');
    typingTimer = setInterval(() => {
      i += 28;
      pre.textContent = text.slice(0, i);
      if (i >= text.length || !document.body.contains(pre)) { clearInterval(typingTimer); pre.classList.remove('typing'); pre.textContent = text; }
    }, 16);
  }

  function bind(root) {
    root.addEventListener('click', (e) => {
      const t = e.target;
      const tb = t.closest('[data-tab]');
      if (tb) { tab = tb.dataset.tab; FM.$$('[data-tab]', root).forEach((b) => b.setAttribute('aria-selected', b.dataset.tab === tab)); draw(root); return; }
      const fl = t.closest('[data-flow]');
      if (fl) { const i = +fl.dataset.flow; FM.$$('[data-flow]', root).forEach((b, j) => b.classList.toggle('active', j === i)); FM.$('#flowDetail', root).innerHTML = flowDetail(i); return; }
      const bug = t.closest('[data-bug]');
      if (bug) { pickBug(root, +bug.dataset.bug); return; }
      const pb = t.closest('[data-pb]');
      if (pb) {
        const text = FM.$('#pbOut', root).textContent;
        if (pb.dataset.pb === 'copy') { FM.copyText(text).then((ok) => { FM.toast(ok ? '已複製 Prompt！可以貼到 AI 工具了' : '複製失敗，請手動選取文字複製', ok ? 'ok' : 'warn'); if (ok) rewardPrompt(); }); }
        else if (pb.dataset.pb === 'dl') { FM.download('my-vibe-coding-prompt.txt', text); FM.toast('已下載 Prompt 文字檔', 'ok'); rewardPrompt(); }
        else if (pb.dataset.pb === 'regen') { FM.state.prompt.variant = FM.state.prompt.variant ? 0 : 1; updatePrompt(root); FM.toast('已切換為' + (FM.state.prompt.variant ? '精簡版' : '完整結構版')); }
        else if (pb.dataset.pb === 'clear') { FM.state.prompt.fields = {}; FM.save(); draw(root); }
        return;
      }
      const ide = t.closest('[data-ide]');
      if (ide) {
        if (ide.dataset.ide === 'next' && ideStep < IDE_STEPS.length - 1) {
          ideStep++;
          if (IDE_STEPS[ideStep].tests && IDE_STEPS[ideStep].tests.length) ideView = 'tests';
          else if (IDE_STEPS[ideStep].site && ideStep === 1) ideView = 'code';
          else if (IDE_STEPS[ideStep].site) ideView = 'preview';
          if (IDE_STEPS[ideStep].done) FM.award('m7_ide', 30, '看完 Vibe Coding 模擬流程');
        } else if (ide.dataset.ide === 'restart') { ideStep = -1; ideView = 'preview'; }
        FM.$$('[data-iv]', root).forEach((b) => b.setAttribute('aria-selected', b.dataset.iv === ideView));
        drawIde(root); return;
      }
      const iv = t.closest('[data-iv]');
      if (iv) { ideView = iv.dataset.iv; FM.$$('[data-iv]', root).forEach((b) => b.setAttribute('aria-selected', b.dataset.iv === ideView)); drawIde(root); }
    });
    root.addEventListener('keydown', (e) => { const b = e.target.closest('[data-bug]'); if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); pickBug(root, +b.dataset.bug); } });
    root.addEventListener('input', (e) => { if (e.target.closest('#pbForm')) updatePrompt(root); });
    root.addEventListener('change', (e) => {
      if (e.target.id === 'pbEx' && PB_EXAMPLES[e.target.value]) { FM.state.prompt.fields = Object.assign({}, PB_EXAMPLES[e.target.value]); FM.save(); draw(root); return; }
      const u = e.target.closest('[data-upg]');
      if (u) { FM.state.prompt.upg = FM.state.prompt.upg || {}; FM.state.prompt.upg[u.dataset.upg] = u.checked; FM.save(); const y = window.scrollY; draw(root); window.scrollTo(0, y); if (Object.values(FM.state.prompt.upg).filter(Boolean).length === 5) FM.award('m7_upg', 20, '把 Prompt 升級到滿分'); }
    });
  }
  function pickBug(root, i) {
    FM.$$('[data-bug]', root).forEach((el) => el.classList.remove('picked-bad', 'picked-wrong'));
    const el = FM.$('[data-bug="' + i + '"]', root);
    const msg = FM.$('#bugMsg', root);
    if (i === BUG_LINE) {
      el.classList.add('picked-bad');
      msg.innerHTML = FM.callout('ok', '🎯', '<p><b>找到了！</b>第 5 行把租金「加」上去了，應該是 <code>revenue - variable - rent</code>。</p><p class="small mb0">這種錯誤程式不會當機，只是答案錯了——所以一定要用手算的測試案例驗證 AI 的程式。</p>');
      FM.award('m7_bug', 20, '找出 AI 程式的錯誤');
    } else {
      el.classList.add('picked-wrong');
      msg.innerHTML = FM.callout('warn', '🤔', '這一行看起來沒有問題。提示：損益＝營業額 − 變動成本 − 固定成本，檢查「＋」「－」符號。');
    }
  }

  FM.register('m7', {
    render,
    demo() { FM.state.prompt.fields = Object.assign({}, PB_EXAMPLES.cafe); FM.state.prompt.variant = 0; tab = 'learn'; },
    resetSim() { ideStep = -1; ideView = 'preview'; FM.state.prompt.upg = {}; },
    setTab(t) { tab = t; }
  });
})();
