/* =========================================================
   Mission 05｜Life Simulator 2035 — 未來人生模擬器
   所有數值皆為「教學模擬」，不代表真實人生、薪資或預測。
   收入高低不等於人生成功；本模擬也不以職業別設定收入高低。
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const esc = FM.esc;

  const PATHS = {
    uni: { name: '就讀大學', label: '就讀大學', studyUntil: 22, studyInc: 6000, startInc: 34000, skill: 25, opp: 55 },
    tech: { name: '就讀科技大學', label: '就讀科技大學', studyUntil: 22, studyInc: 8000, startInc: 33000, skill: 30, opp: 55 },
    work: { name: '直接就業', label: '直接就業', studyUntil: 18, studyInc: 0, startInc: 27000, skill: 30, opp: 45 },
    train: { name: '接受職業訓練', label: '接受職業訓練', studyUntil: 19, studyInc: 4000, startInc: 30000, skill: 30, opp: 50 },
    startup: { name: '創業', label: '創業', studyUntil: 18, studyInc: 0, startInc: 18000, skill: 25, opp: 60, volatile: true },
    explore: { name: '先探索再決定', label: '尚未決定，先進行探索', studyUntil: 19, studyInc: 12000, startInc: 29000, skill: 25, opp: 50 }
  };
  const REGIONS = { metro: { name: '都會區', exp: 1.25, inc: 1.1 }, city: { name: '中型城市', exp: 1, inc: 1 }, rural: { name: '鄉村地區', exp: 0.85, inc: 0.92 } };
  const STYLES = { frugal: { name: '簡約節省', exp: 0.82, life: -3 }, balance: { name: '平衡生活', exp: 1, life: 0 }, enjoy: { name: '享受生活', exp: 1.28, life: 5 } };
  const STUDY = { none: { name: '不額外進修', ai: 0, skill: 0, stress: 0 }, online: { name: '持續線上自學（AI 與專業）', ai: 3, skill: 1, stress: 2 }, grad: { name: '未來考慮研究所', ai: 1, skill: 2, stress: 1 } };

  const W = (s) => !s.studying; // 已工作
  const S = (s) => s.studying;
  /* 事件：cond(state) 決定是否可能出現；選項 tag：learn（學習投入）、stay（維持現狀）、other */
  const EVENTS = [
    { id: 'ai_adopt', t: '公司開始導入 AI 系統', d: '公司宣布導入 AI 系統處理部分日常工作，主管徵求同仁參與導入小組。', c: W, o: [
      { t: '主動加入導入小組，學習新系統', tag: 'learn', fx: { ai: 8, opp: 6, stress: 6 }, n: '你花了不少下班時間學習，但成為部門裡最懂新系統的人。' },
      { t: '等公司正式規定後再學', tag: 'stay', fx: { ai: 2 }, n: '你跟著大家的步調學習，工作節奏沒有太大變化。' },
      { t: '覺得麻煩，盡量維持原本做法', tag: 'other', fx: { sat: -4, opp: -5 }, n: '原本流程逐漸被淘汰，你需要花更多力氣跟上。' }] },
    { id: 'ai_train', t: '公司提供 AI 教育訓練', d: '公司提供免費的 AI 應用課程，但需要利用週六上課。', c: W, o: [
      { t: '參加並在工作中實際應用', tag: 'learn', fx: { ai: 10, skill: 3, stress: 3, life: -2 }, n: '你把課程學到的方法用在報告整理上，效率明顯提升。' },
      { t: '參加但沒有實際應用', tag: 'other', fx: { ai: 3, life: -2 }, n: '上完課沒多久就忘了大半。' },
      { t: '婉拒，把週末留給家人朋友', tag: 'stay', fx: { life: 5 }, n: '你的週末很充實，生活品質提升。' }] },
    { id: 'new_job', t: '出現新的職業機會', d: '一家公司正在招募「懂 AI 工具的專業人員」，待遇比現在好。', c: W, o: [
      { t: '投遞履歷並準備作品', tag: 'learn', fx: (s, r) => r() < 0.3 + s.ai / 150 ? { inc: 15, opp: 8, sat: 6, stress: 4, _n: '錄取了！新工作更有挑戰，也更能發揮。' } : { sat: -3, skill: 2, _n: '這次沒錄取，但你從面試中知道自己還缺什麼能力。' } },
      { t: '留在原本熟悉的工作', tag: 'stay', fx: { life: 2 }, n: '你選擇穩定，持續累積原本領域的經驗。' }] },
    { id: 'routine_auto', t: '原本的例行工作被自動化', d: '你每天花兩小時處理的例行工作，現在系統可以自動完成。', c: W, o: [
      { t: '學習自動化工具，重新設計自己的工作內容', tag: 'learn', fx: (s) => ({ ai: 8, skill: 4, stress: 5, opp: s.ai > 40 ? 8 : 3, _n: s.ai > 40 ? '你已有 AI 基礎，很快轉型為「設計與監督自動化流程」的角色。' : '轉型過程辛苦，但你逐步找到新的工作重心。' }) },
      { t: '申請調到其他部門', tag: 'stay', fx: { inc: -4, sat: -3, opp: -2 }, n: '新部門需要重新適應，短期收入略降。' },
      { t: '轉換到不同產業重新開始', tag: 'other', fx: { inc: -8, skill: -5, opp: 6, stress: 5, sat: 4 }, n: '新產業讓你重新燃起熱情，但一切都要重頭學起。' }] },
    { id: 'offer', t: '收到轉職邀請', d: '前同事邀請你到他的新公司，薪水較高，但工作量也較大。', c: W, o: [
      { t: '接受，挑戰新環境', tag: 'learn', fx: { inc: 12, stress: 10, opp: 5, life: -3 }, n: '收入提高了，但需要更多時間適應高強度的節奏。' },
      { t: '婉拒，留在原公司', tag: 'stay', fx: { life: 3, sat: 1 }, n: '你維持熟悉的環境與人際關係。' }] },
    { id: 'promote', t: '有機會升遷', d: '主管希望你接下小組長職務，需要帶領團隊並承擔更多責任。', c: (s) => W(s) && s.skill > 45, o: [
      { t: '接受升遷', tag: 'learn', fx: { inc: 12, stress: 10, opp: 6, sat: 3 }, n: '你開始學習帶人，壓力增加，但成長很快。' },
      { t: '婉拒，專注在專業工作', tag: 'stay', fx: { life: 5, skill: 3 }, n: '你更專注在自己擅長的專業領域。' }] },
    { id: 'recession', t: '遇到經濟衰退', d: '景氣變差，公司凍結加薪，許多人擔心工作不保。', c: W, o: [
      { t: '減少開支，增加儲蓄', tag: 'stay', fx: { exp: -10, life: -3, stress: 2 }, n: '生活變得比較節省，但財務比較安心。' },
      { t: '利用時間進修，準備景氣回升', tag: 'learn', fx: { skill: 5, ai: 4, stress: 4, sav: -15000 }, n: '你花錢上課，短期儲蓄減少，但能力提升。' },
      { t: '兼職增加收入', tag: 'other', fx: { inc: 6, stress: 9, life: -4 }, n: '收入增加了，但休息時間大幅減少。' }] },
    { id: 'startup_fail', t: '創業計畫遇到重大挫折', d: '你的產品沒有達到預期銷量，資金只剩下幾個月。', c: (s) => s.path === 'startup' || s.flags.side, o: [
      { t: '訪談客戶，調整產品方向', tag: 'learn', fx: (s, r) => r() < 0.5 ? { inc: 10, opp: 8, skill: 5, _n: '調整後的產品找到真正需要的客群！' } : { sav: -40000, stress: 8, skill: 6, _n: '調整後仍不理想，但你學到大量寶貴經驗。' } },
      { t: '暫停創業，先找一份工作', tag: 'stay', fx: { inc: 20, stress: -6, opp: -3, sat: -2 }, n: '收入穩定下來，你把創業經驗寫進履歷。' }] },
    { id: 'startup_client', t: '創業獲得新客戶', d: '一位大客戶對你的服務很有興趣，但希望你大幅降價。', c: (s) => s.path === 'startup' || s.flags.side, o: [
      { t: '用 AI 工具優化流程，在不虧本的前提下議價', tag: 'learn', fx: { inc: 12, ai: 5, stress: 5 }, n: '你降低了成本，成功拿下合約。' },
      { t: '堅持原價，專注原本的客戶', tag: 'stay', fx: { sat: 3 }, n: '你維持品牌定位，營收沒有大幅變化。' },
      { t: '大幅降價接下訂單', tag: 'other', fx: { inc: 3, stress: 8, sat: -4 }, n: '訂單量增加，但利潤很薄，非常忙碌。' }] },
    { id: 'stress_up', t: '工作壓力增加', d: '最近專案很多，連續加班好幾週，你覺得很疲憊。', c: W, o: [
      { t: '和主管討論工作分配', tag: 'other', fx: { stress: -8, sat: 2 }, n: '主管調整了你的工作量，壓力減輕。' },
      { t: '咬牙撐過去', tag: 'stay', fx: { stress: 8, inc: 2, life: -4 }, n: '專案完成了，但你的身心都很疲憊。' },
      { t: '用 AI 工具整理重複工作，減少加班', tag: 'learn', fx: { ai: 6, stress: -4 }, n: '你把部分整理工作交給 AI 並仔細檢查，節省了不少時間。' }] },
    { id: 'grad_school', t: '考慮進修研究所', d: '你對專業領域有更深入的興趣，考慮報考在職專班或研究所。', c: (s) => W(s) && s.age >= 23 && s.age <= 30, o: [
      { t: '報考在職專班，邊工作邊進修', tag: 'learn', fx: { skill: 12, opp: 6, stress: 10, sav: -100000, life: -4 }, n: '學費與時間成本不低，但專業能力大幅提升。' },
      { t: '暫時不進修，累積實務經驗', tag: 'stay', fx: { skill: 3, life: 2 }, n: '你在工作中持續累積經驗。' }] },
    { id: 'learn_skill', t: '學習新技能的機會', d: '你看到一門線上課程，可以學習資料分析與 AI 應用。', c: () => true, o: [
      { t: '報名並完成課程', tag: 'learn', fx: { ai: 7, skill: 4, sav: -6000, stress: 3 }, n: '你完成了課程，並做出一份小作品。' },
      { t: '先收藏，以後再說', tag: 'stay', fx: {}, n: '這門課一直留在收藏清單裡。' }] },
    { id: 'vibe_tool', t: '利用 Vibe Coding 製作工作工具', d: '你發現每週都要手動整理同樣的表格，想用 AI 做一個小工具。', c: W, o: [
      { t: '做出工具，並仔細測試後才使用', tag: 'learn', fx: { ai: 8, sat: 5, opp: 4, stress: 2 }, n: '工具每週幫你省下兩小時，主管請你分享給全組。' },
      { t: '快速做好就直接使用', tag: 'other', fx: (s, r) => r() < 0.5 ? { ai: 5, sat: 3, _n: '運氣不錯，工具運作正常。' } : { sat: -5, stress: 6, ai: 3, _n: '工具算錯了數字，你花了一整天修正報表。測試真的很重要！' } },
      { t: '維持手動整理', tag: 'stay', fx: {}, n: '雖然費時，但你很熟悉這個流程。' }] },
    { id: 'ai_error', t: 'AI 生成內容出現錯誤', d: '你用 AI 產生的報告中，有一個數字和原始資料不符，差點交給客戶。', c: W, o: [
      { t: '修正錯誤，並建立檢查清單', tag: 'learn', fx: { skill: 4, sat: 2, stress: 2, ai: 3 }, n: '你的檢查流程讓團隊減少了很多錯誤。' },
      { t: '修正後繼續照舊使用', tag: 'stay', fx: { stress: 2 }, n: '問題解決了，但類似錯誤之後可能再發生。' },
      { t: '從此完全不用 AI', tag: 'other', fx: { ai: -4, stress: 3 }, n: '你避開了風險，但工作效率也下降了。' }] },
    { id: 'cross', t: '公司要求具備跨領域能力', d: '公司希望每位員工都能理解數據與 AI 工具，並與其他部門合作。', c: W, o: [
      { t: '主動參與跨部門專案', tag: 'learn', fx: { skill: 5, ai: 4, opp: 6, stress: 5 }, n: '你認識了不同部門的同事，視野更開闊。' },
      { t: '做好自己的本分即可', tag: 'stay', fx: { opp: -3 }, n: '你的工作穩定，但錯過了一些合作機會。' }] },
    { id: 'health', t: '健康檢查的提醒', d: '健康檢查顯示你作息不正常、運動不足。', c: () => true, o: [
      { t: '開始規律運動與調整作息', tag: 'other', fx: { stress: -8, life: 7, sav: -5000 }, n: '你感覺精神變好，工作也更有效率。' },
      { t: '太忙了，以後再說', tag: 'stay', fx: { stress: 4, life: -4 }, n: '身體的疲勞逐漸累積。' }] },
    { id: 'family', t: '家人需要協助', d: '家人生病需要照顧與醫療費用。', c: (s) => s.age >= 21, o: [
      { t: '提供經濟支援', tag: 'other', fx: { sav: -60000, life: 2, stress: 4 }, n: '儲蓄減少了，但能幫上家人讓你安心。' },
      { t: '申請彈性工時陪伴家人', tag: 'stay', fx: { inc: -5, life: 4, sat: -1 }, n: '收入略減，但你有更多時間陪伴家人。' }] },
    { id: 'move', t: '有機會到其他城市工作', d: '一個外地的職缺很適合你，但需要搬家。', c: W, o: [
      { t: '搬家，挑戰新環境', tag: 'learn', fx: { inc: 8, opp: 6, stress: 6, sav: -30000 }, n: '新城市帶來新的機會，也需要時間建立人際關係。' },
      { t: '留在熟悉的城市', tag: 'stay', fx: { life: 3 }, n: '你和朋友家人保持密切聯繫。' }] },
    { id: 'side', t: '朋友邀請你一起做副業', d: '朋友想利用週末開設線上課程或網路商店，邀請你加入。', c: (s) => W(s) && !s.flags.side, o: [
      { t: '加入，用 AI 工具快速做出網站', tag: 'learn', set: 'side', fx: { ai: 6, stress: 6, inc: 4, life: -3 }, n: '副業開始有少量收入，你也學到很多經營知識。' },
      { t: '婉拒，保留休息時間', tag: 'stay', fx: { life: 3 }, n: '你保留了充足的休息時間。' }] },
    { id: 'mentor', t: '遇到願意指導你的前輩', d: '一位資深前輩願意每月和你聊聊職涯發展。', c: () => true, o: [
      { t: '把握機會，定期請教', tag: 'learn', fx: { skill: 4, opp: 5, sat: 4 }, n: '前輩的經驗讓你少走了很多冤枉路。' },
      { t: '有問題再問就好', tag: 'stay', fx: { sat: 1 }, n: '你偶爾向前輩請教。' }] },
    { id: 'restructure', t: '公司組織重整', d: '公司重新調整部門，部分職位被合併或取消。', c: W, o: [
      { t: '展現自己跨領域與 AI 應用的能力', tag: 'learn', fx: (s) => s.skill + s.ai > 110 ? { opp: 6, inc: 5, _n: '你的能力被看見，被安排到新的重點專案。' } : { stress: 8, sat: -4, _n: '你努力爭取，但還需要更多可以證明的成果。' } },
      { t: '低調等待結果', tag: 'stay', fx: (s, r) => r() < 0.65 ? { stress: 4, _n: '你的職位保留了下來，但工作內容有些調整。' } : { inc: -15, stress: 10, sat: -6, _n: '你的職位被合併，必須接受薪資較低的職務。' } }] },
    { id: 'remote', t: '公司開放遠距工作', d: '公司開放每週可以在家工作兩天。', c: W, o: [
      { t: '申請遠距，並學習數位協作工具', tag: 'learn', fx: { life: 5, ai: 3, stress: -3 }, n: '通勤時間減少，你也更熟悉數位協作。' },
      { t: '維持進辦公室', tag: 'stay', fx: { sat: 1 }, n: '你喜歡和同事面對面討論。' }] },
    { id: 'volunteer', t: '社區志工的邀請', d: '社區需要志工協助長輩學習使用手機與防詐騙知識。', c: () => true, o: [
      { t: '報名擔任志工', tag: 'other', fx: { sat: 6, life: 4, stress: -2 }, n: '幫助別人讓你很有成就感，也練習了溝通能力。' },
      { t: '時間不夠，先婉拒', tag: 'stay', fx: {}, n: '你把時間留給其他安排。' }] },
    { id: 'contest', t: '創新競賽', d: '有一個用 AI 解決社會問題的創新競賽正在徵件。', c: () => true, o: [
      { t: '組隊參賽，用 Vibe Coding 做出原型', tag: 'learn', fx: (s, r) => r() < 0.35 + s.ai / 200 ? { opp: 10, ai: 6, sat: 6, sav: 20000, _n: '你的團隊獲獎了！作品也被媒體報導。' } : { ai: 6, skill: 3, stress: 4, _n: '沒有得獎，但你們做出了完整的原型與簡報。' } },
      { t: '這次先不參加', tag: 'stay', fx: {}, n: '你把心力放在既有的工作與課業。' }] },
    { id: 'scam', t: '「保證獲利」的投資邀約', d: '有人在網路上推薦「AI 自動交易，保證每月獲利 20%」的投資方案。', c: (s) => s.age >= 20, o: [
      { t: '查證後發現疑似詐騙，拒絕並提醒朋友', tag: 'learn', fx: { sat: 2, skill: 1 }, n: '保證高獲利是常見的詐騙話術，你成功避開了。' },
      { t: '投入一筆錢試試看', tag: 'other', fx: (s) => ({ sav: -Math.min(80000, Math.max(10000, s.sav * 0.4)), stress: 10, sat: -6, _n: '對方失聯了。這是本模擬的反詐騙教育情境。' }) }] },
    { id: 'burnout', t: '倦怠感出現', d: '你對工作失去熱情，每天都很疲倦。', c: (s) => W(s) && s.stress > 60, o: [
      { t: '請假休息，並尋求專業協助', tag: 'other', fx: { stress: -18, life: 6, inc: -3 }, n: '休息與支持讓你慢慢恢復動力。' },
      { t: '繼續撐著', tag: 'stay', fx: { stress: 6, sat: -6, life: -6 }, n: '倦怠感越來越嚴重，工作表現也受到影響。' }] },
    { id: 'leak', t: '同事把客戶資料貼到公開 AI 工具', d: '你發現同事把含有客戶姓名與電話的資料，貼到公開的 AI 聊天工具整理。', c: W, o: [
      { t: '立即提醒並向主管提出資料保護規範建議', tag: 'learn', fx: { opp: 4, sat: 2, ai: 3 }, n: '公司因此建立了 AI 使用規範，你也被肯定具有資安意識。' },
      { t: '不關我的事', tag: 'stay', fx: (s, r) => r() < 0.4 ? { stress: 6, sat: -4, _n: '後來發生資料外洩事件，整個部門都受到影響。' } : { _n: '這次沒有發生問題，但風險仍然存在。' } }] },
    { id: 'policy', t: '協助制定 AI 使用規範', d: '主管請你協助整理部門的 AI 使用規範與查證流程。', c: (s) => W(s) && s.ai > 45, o: [
      { t: '接下任務，研究並撰寫規範', tag: 'learn', fx: { opp: 7, skill: 4, stress: 4 }, n: '你成為部門的 AI 應用窗口。' },
      { t: '推薦其他同事負責', tag: 'stay', fx: {}, n: '你專注在原本的工作。' }] },
    { id: 'overrely', t: '過度依賴 AI 被退件', d: '你交出的企劃大部分由 AI 產生，主管認為內容空泛、不符合公司實際狀況。', c: (s) => W(s) && s.ai > 35, o: [
      { t: '重新研究需求，用 AI 當助手而不是代筆', tag: 'learn', fx: { skill: 5, sat: 2, stress: 3 }, n: '修改後的企劃結合了你的專業判斷，獲得好評。' },
      { t: '換一個 AI 工具重新產生', tag: 'other', fx: { sat: -4, stress: 4 }, n: '換了工具，問題依舊。關鍵是你的專業理解。' }] },
    { id: 'customer', t: '客戶抱怨 AI 客服', d: '客戶抱怨 AI 客服答非所問，態度冷漠。', c: W, o: [
      { t: '親自致歉，並提出 AI 轉真人客服的流程', tag: 'learn', fx: { sat: 4, opp: 4, stress: 3 }, n: '客戶感受到誠意，改善後的流程也減少了抱怨。' },
      { t: '請客戶再試一次 AI 客服', tag: 'stay', fx: { sat: -4 }, n: '客戶不太滿意，留下了負評。' }] },
    { id: 'parttime', t: '打工與課業的時間衝突', d: '打工排班越來越多，開始影響課業與睡眠。', c: S, o: [
      { t: '減少打工時數，專心課業', tag: 'learn', fx: { skill: 4, inc: -20, stress: -4 }, n: '收入減少，但成績與精神都變好了。' },
      { t: '維持打工，增加收入', tag: 'stay', fx: { inc: 10, stress: 6, skill: -2 }, n: '收入增加，但課業有些落後。' }] },
    { id: 'intern', t: '獲得實習機會', d: '一家公司提供暑期實習，可以接觸真實的工作流程。', c: S, o: [
      { t: '參加實習', tag: 'learn', fx: { skill: 6, opp: 8, ai: 3, stress: 3 }, n: '你了解了真實職場，也建立了第一份人脈。' },
      { t: '暑假好好休息', tag: 'stay', fx: { life: 5, stress: -4 }, n: '你充分休息，為下學期充電。' }] },
    { id: 'project', t: '專題課的選擇', d: '專題課可以選擇「與 AI 結合的跨領域專題」或熟悉的傳統題目。', c: S, o: [
      { t: '選擇跨領域 AI 專題', tag: 'learn', fx: { ai: 8, skill: 4, stress: 5 }, n: '過程很燒腦，但做出了可以放進作品集的成果。' },
      { t: '選擇熟悉的題目', tag: 'stay', fx: { skill: 3, life: 2 }, n: '你穩穩地完成專題，並取得不錯的成績。' }] },
    { id: 'club', t: '社團幹部邀請', d: '社團邀請你擔任幹部，負責活動企劃與宣傳。', c: S, o: [
      { t: '接下幹部，學習帶領團隊', tag: 'learn', fx: { skill: 3, opp: 5, stress: 4, sat: 4 }, n: '你學會溝通協調，也交到很多好朋友。' },
      { t: '專心在課業上', tag: 'stay', fx: { skill: 2 }, n: '你的課業表現穩定。' }] },
    { id: 'rent', t: '房租上漲', d: '房東通知明年房租將調漲 15%。', c: (s) => s.age >= 20, o: [
      { t: '搬到較遠但便宜的地方', tag: 'stay', fx: { exp: -5, stress: 3, life: -2 }, n: '通勤時間變長，但每月支出降低。' },
      { t: '接受調漲', tag: 'other', fx: { exp: 6 }, n: '生活不變，但每月支出增加。' }] },
    { id: 'gap', t: '想休息一段時間去探索', d: '你想暫停工作幾個月，去旅行或學習自己有興趣的事物。', c: (s) => W(s) && s.age >= 25, o: [
      { t: '安排三個月的探索假期', tag: 'other', fx: { sav: -80000, stress: -15, sat: 6, life: 8, inc: -3 }, n: '你帶著新的想法與能量回到職場。' },
      { t: '繼續工作，存更多錢', tag: 'stay', fx: { stress: 3 }, n: '你持續穩定地累積儲蓄。' }] }
  ];

  const clamp = (v) => FM.clamp(v, 0, 100);

  /** 建立初始狀態 */
  function initState(cfg) {
    const p = PATHS[cfg.path] || PATHS.uni;
    return {
      age: 18, path: cfg.path, studying: p.studyUntil > 18,
      inc: (p.studyUntil > 18 ? p.studyInc : p.startInc) * REGIONS[cfg.region].inc,
      expMul: 1, sav: 30000,
      skill: p.skill, ai: 20, sat: 55, life: 60, stress: 35, opp: p.opp,
      flags: {}, used: {}
    };
  }
  function expense(s, cfg) {
    const base = s.studying ? 13000 : 19000;
    return base * REGIONS[cfg.region].exp * STYLES[cfg.style].exp * s.expMul * Math.pow(1.02, s.age - 18);
  }
  function snapshot(s, cfg, ev, opt, note) {
    return { age: s.age, inc: Math.round(s.inc), exp: Math.round(expense(s, cfg)), sav: Math.round(s.sav), skill: Math.round(s.skill), ai: Math.round(s.ai), sat: Math.round(s.sat), life: Math.round(s.life), stress: Math.round(s.stress), opp: Math.round(s.opp), ev: ev ? ev.t : '', choice: opt ? opt.t : '', tag: opt ? opt.tag : '', note: note || '' };
  }
  function pickEvent(s, rng) {
    const pool = EVENTS.filter((e) => !s.used[e.id] && e.c(s));
    if (!pool.length) return null;
    return pool[Math.floor(rng() * pool.length)];
  }
  /** 套用選項效果；回傳說明文字 */
  function applyOption(s, opt, rng) {
    let fx = typeof opt.fx === 'function' ? opt.fx(s, rng) : opt.fx;
    fx = fx || {};
    if (fx.inc) s.inc *= 1 + fx.inc / 100;
    if (fx.exp) s.expMul *= 1 + fx.exp / 100;
    if (fx.sav) s.sav += fx.sav;
    ['skill', 'ai', 'sat', 'life', 'stress', 'opp'].forEach((k) => { if (fx[k]) s[k] = clamp(s[k] + fx[k]); });
    if (opt.set) s.flags[opt.set] = true;
    return fx._n || opt.n || '';
  }
  /** 年度結算 */
  function yearEnd(s, cfg, rng) {
    const p = PATHS[cfg.path];
    const st = STUDY[cfg.study];
    const exp = expense(s, cfg);
    s.sav += (s.inc - exp) * 12;
    if (s.sav > 0) s.sav *= 1.01;
    s.age += 1;
    if (s.studying) {
      s.skill = clamp(s.skill + 5);
      if (s.age >= p.studyUntil) {
        s.studying = false;
        s.inc = p.startInc * REGIONS[cfg.region].inc * (1 + (s.skill - 40) / 250 + (s.ai - 30) / 400);
      }
    } else {
      let g = 0.012 + (s.skill - 40) * 0.0007 + (s.ai - 30) * 0.0005 + (s.opp - 50) * 0.0005;
      if (p.volatile) g += (rng() - 0.42) * 0.2;
      s.inc *= 1 + FM.clamp(g, -0.15, 0.15);
      s.skill = clamp(s.skill + 1 + st.skill);
    }
    s.ai = clamp(s.ai + st.ai);
    s.stress = clamp(s.stress - 3 + st.stress + (s.opp > 70 ? 2 : 0));
    const satT = 50 + (s.opp - 50) * 0.3 + (s.skill - 50) * 0.2 - (s.stress - 50) * 0.3;
    s.sat = clamp(s.sat + (satT - s.sat) * 0.2);
    const lifeT = 55 + STYLES[cfg.style].life + (s.sav > 0 ? 5 : -10) - (s.stress - 40) * 0.5 + (s.sat - 50) * 0.3;
    s.life = clamp(s.life + (lifeT - s.life) * 0.3);
  }

  /**
   * 完整模擬（用於示範角色與測試）
   * chooser(event, state) → 選項索引
   */
  function simulate(cfg, chooser, seed) {
    const rng = FM.rng(seed);
    const s = initState(cfg);
    const hist = [snapshot(s, cfg)];
    while (s.age < 35) {
      const ev = pickEvent(s, rng);
      let opt = null, note = '';
      if (ev) { s.used[ev.id] = true; opt = ev.o[FM.clamp(chooser(ev, s) | 0, 0, ev.o.length - 1)]; note = applyOption(s, opt, rng); }
      yearEnd(s, cfg, rng);
      hist.push(snapshot(s, cfg, ev, opt, note));
    }
    return hist;
  }
  const chooseTag = (tag) => (ev) => { const i = ev.o.findIndex((o) => o.tag === tag); return i >= 0 ? i : 0; };

  FM.LifeSim = { PATHS, REGIONS, STYLES, STUDY, EVENTS, simulate, chooseTag, initState, applyOption, yearEnd, expense };

  /* ---------------- 介面 ---------------- */
  let cfg = { path: 'uni', region: 'city', style: 'balance', study: 'online', career: 'swe', seed: 2035 };
  let game = null; // { s, rng, hist, ev, feedback }
  let mode = 'setup'; // setup | play | result | compare

  function render(root) { shell(root); bind(root); }
  function shell(root) {
    const m = FM.mission('m5');
    root.innerHTML = FM.missionHead(m, '從 18 歲開始，做出你的生涯選擇，模擬到 35 歲。每一個選擇都會影響收入、技能、滿意度與生活品質。') +
      '<div class="mt">' + FM.callout('warn', '⚗️', '<p><b>所有數值皆為教學模擬，不代表真實人生預測或實際薪資。</b>收入高不等於人生成功——請同時觀察工作滿意度、生活品質與壓力。本模擬也不會因為你選擇的職業而設定不同的收入高低，以避免職業刻板印象。</p>') + '</div>' +
      FM.tnote('35–45 分鐘：示範角色比較', '<ul class="dots"><li>先按「示範角色 A／B 比較」，兩者使用完全相同的隨機事件種子。</li><li>引導觀察：B 的技能與機會較高，但壓力也可能較大；A 的生活品質不一定較差。</li><li>提問：「如果你是 A，哪一個選擇最值得改變？」</li><li>強調：持續學習提高「選擇權」，不是保證成功。</li></ul>') +
      '<div class="tabs mt" role="tablist"><button class="tab" role="tab" data-mode="setup" aria-selected="' + (mode === 'setup' || mode === 'play' || mode === 'result') + '">🎮 我的人生模擬</button><button class="tab" role="tab" data-mode="compare" aria-selected="' + (mode === 'compare') + '">👥 示範角色 A／B 比較</button><button class="tab" role="tab" data-mode="history" aria-selected="' + (mode === 'history') + '">📚 我的模擬紀錄（' + FM.state.life.runs.length + '）</button></div>' +
      '<div id="lifeArea" class="mt"></div>';
    draw(root);
  }

  function draw(root) {
    const a = FM.$('#lifeArea', root);
    if (mode === 'setup') a.innerHTML = setupHtml();
    else if (mode === 'play') a.innerHTML = playHtml();
    else if (mode === 'result') a.innerHTML = resultHtml(game.hist, '我的模擬結果');
    else if (mode === 'compare') a.innerHTML = compareHtml();
    else if (mode === 'history') a.innerHTML = historyHtml();
  }

  function sel(name, obj, val, labelKey = 'name') {
    return '<select class="select" name="' + name + '">' + Object.entries(obj).map(([k, v]) => '<option value="' + k + '"' + (k === val ? ' selected' : '') + '>' + esc(v[labelKey] || v.name) + '</option>').join('') + '</select>';
  }
  function setupHtml() {
    return '<div class="card"><h3>🧑‍🚀 初始設定：18 歲的你</h3><form id="lifeForm" class="form-grid mt" onsubmit="return false">' +
      '<div class="field"><label>生涯方向</label>' + sel('path', PATHS, cfg.path, 'label') + '</div>' +
      '<div class="field"><label>目標職業（影響情境描述，不影響收入設定）</label><select class="select" name="career">' + FM.careers.map((c) => '<option value="' + c.id + '"' + (c.id === cfg.career ? ' selected' : '') + '>' + esc(c.name) + '</option>').join('') + '</select></div>' +
      '<div class="field"><label>生活地區</label>' + sel('region', REGIONS, cfg.region) + '</div>' +
      '<div class="field"><label>生活方式</label>' + sel('style', STYLES, cfg.style) + '</div>' +
      '<div class="field"><label>進修方向</label>' + sel('study', STUDY, cfg.study) + '</div>' +
      '<div class="field"><label>隨機種子（相同數字＝相同事件條件，可用來比較）</label><input class="input" name="seed" type="number" min="1" max="99999" value="' + cfg.seed + '"></div>' +
      '</form><div class="row mt"><button class="btn btn-primary btn-lg" data-act="start">開始模擬人生 →</button><button class="btn" data-act="random">🎲 隨機種子</button></div>' +
      '<p class="small faint mt mb0">共 ' + EVENTS.length + ' 種人生與職場事件，每年隨機出現一個，你的選擇會影響後續數值與可能出現的事件。</p></div>';
  }

  function hud(s) {
    const items = [['年齡', s.age + ' 歲', ''], ['月收入', FM.money(s.inc), 'hl'], ['月支出', FM.money(expense(s, cfg)), ''], ['儲蓄', FM.money(s.sav), s.sav >= 0 ? 'pos' : 'neg'], ['職涯機會', Math.round(s.opp), '']];
    const bars = [['專業技能', s.skill, ''], ['AI 應用能力', s.ai, ''], ['工作滿意度', s.sat, 'green'], ['生活品質', s.life, 'green'], ['工作壓力', s.stress, s.stress > 65 ? 'red' : 'orange']];
    return '<div class="life-hud">' + items.map((i) => '<div class="stat ' + i[2] + '"><div class="k">' + i[0] + '</div><div class="v" style="font-size:1.25rem">' + i[1] + '</div></div>').join('') + '</div>' +
      '<div class="grid g4 mt" style="grid-template-columns:repeat(auto-fit,minmax(160px,1fr))">' + bars.map((b) => '<div><div class="row between small"><span>' + b[0] + '</span><b>' + Math.round(b[1]) + '</b></div><div class="meter ' + b[2] + '"><span style="width:' + b[1] + '%"></span></div></div>').join('') + '</div>';
  }

  function playHtml() {
    const s = game.s;
    const career = FM.careerById(cfg.career);
    const track = '<div class="age-track" aria-label="年齡進度">' + Array.from({ length: 17 }, (_, i) => '<span class="' + (i + 18 < s.age ? 'past' : i + 18 === s.age ? 'now' : '') + '"></span>').join('') + '</div>';
    let main;
    if (game.feedback) {
      main = '<div class="event-card"><div class="eage">' + (s.age - 1) + ' 歲｜選擇結果</div><h3>' + esc(game.feedback.ev) + '</h3><p><b>你的選擇：</b>' + esc(game.feedback.choice) + '</p>' +
        FM.callout('info', '📖', '<p class="mb0">' + esc(game.feedback.note) + '</p>') +
        '<div class="row mt">' + game.feedback.deltas + '</div>' +
        '<button class="btn btn-primary mt" data-act="nextyear">' + (s.age >= 35 ? '查看 35 歲的人生結果 →' : '進入 ' + s.age + ' 歲 →') + '</button></div>';
    } else {
      const ev = game.ev;
      main = '<div class="event-card"><div class="eage">' + s.age + ' 歲｜' + (s.studying ? '求學中' : '職涯階段') + '｜目標：' + esc(career.name) + '</div><h3>📮 ' + esc(ev.t) + '</h3><p>' + esc(ev.d) + '</p>' +
        '<div class="event-opts">' + ev.o.map((o, i) => '<button class="q-opt" data-opt="' + i + '"><span class="k">' + (i + 1) + '</span>' + esc(o.t) + '</button>').join('') + '</div></div>';
    }
    return '<div class="card"><div class="row between"><b>🧭 ' + esc(PATHS[cfg.path].label) + '｜' + REGIONS[cfg.region].name + '｜' + STYLES[cfg.style].name + '</b>' + FM.simTag() + '</div>' + track + hud(s) + '</div><div class="mt">' + main + '</div>' +
      '<div class="row mt"><button class="btn btn-sm" data-act="auto">⏩ 剩餘年份自動完成（隨機選擇）</button><button class="btn btn-sm btn-danger" data-act="restart">重新設定</button></div>';
  }

  function deltaChips(before, after) {
    const keys = [['inc', '月收入', true], ['sav', '儲蓄', true], ['skill', '技能'], ['ai', 'AI 能力'], ['sat', '滿意度'], ['life', '生活品質'], ['stress', '壓力'], ['opp', '機會']];
    return keys.map(([k, n, money]) => {
      const d = Math.round(after[k] - before[k]);
      if (!d) return '';
      const good = k === 'stress' ? d < 0 : d > 0;
      return '<span class="chip">' + n + '<span class="delta ' + (good ? 'up' : 'down') + '">' + (d > 0 ? '+' : '') + (money ? FM.short(d) : d) + '</span></span>';
    }).join('');
  }

  function startGame() {
    const rng = FM.rng(cfg.seed);
    const s = initState(cfg);
    game = { s, rng, hist: [snapshot(s, cfg)], ev: null, feedback: null };
    nextEvent();
    mode = 'play';
  }
  function nextEvent() {
    const s = game.s;
    game.feedback = null;
    if (s.age >= 35) { finish(); return; }
    let ev = pickEvent(s, game.rng);
    if (!ev) { yearEnd(s, cfg, game.rng); game.hist.push(snapshot(s, cfg)); nextEvent(); return; }
    s.used[ev.id] = true;
    game.ev = ev;
  }
  function choose(i) {
    const s = game.s, ev = game.ev, opt = ev.o[i];
    const before = { inc: s.inc, sav: s.sav, skill: s.skill, ai: s.ai, sat: s.sat, life: s.life, stress: s.stress, opp: s.opp };
    const note = applyOption(s, opt, game.rng);
    yearEnd(s, cfg, game.rng);
    game.hist.push(snapshot(s, cfg, ev, opt, note));
    game.feedback = { ev: ev.t, choice: opt.t, note, deltas: deltaChips(before, s) };
  }
  function finish() {
    mode = 'result';
    const run = { id: FM.uid(), at: Date.now(), cfg: Object.assign({}, cfg), hist: game.hist };
    FM.state.life.runs.unshift(run);
    FM.state.life.runs = FM.state.life.runs.slice(0, 6);
    FM.award('m5_done', 60, '完成人生模擬');
    FM.markDone('m5'); FM.unlockBadge('life_strategist');
    FM.save();
  }

  function charts(hist, extra) {
    const labels = hist.map((h) => h.age + '歲');
    const series = (k, name, color, h = hist, dash) => ({ name, color, values: h.map((x) => x[k]), dash });
    return '<div class="grid g2">' +
      '<div class="card"><h3>💰 月收入與月支出 ' + FM.simTag() + '</h3>' + FM.charts.line([series('inc', '月收入', '#22D3EE'), series('exp', '月支出', '#F59E0B')].concat(extra ? [series('inc', extra.name + ' 月收入', '#8B5CF6', extra.hist, true)] : []), labels, { title: '收入與支出變化' }) + '</div>' +
      '<div class="card"><h3>🏦 儲蓄變化 ' + FM.simTag() + '</h3>' + FM.charts.line([series('sav', '儲蓄', '#10B981')].concat(extra ? [series('sav', extra.name + ' 儲蓄', '#8B5CF6', extra.hist, true)] : []), labels, { title: '儲蓄變化' }) + '</div>' +
      '<div class="card"><h3>📈 技能成長</h3>' + FM.charts.line([series('skill', '專業技能', '#F59E0B'), series('ai', 'AI 應用能力', '#22D3EE')], labels, { max: 100, min: 0, fmt: (v) => Math.round(v) }) + '</div>' +
      '<div class="card"><h3>😊 滿意度、生活品質與壓力</h3>' + FM.charts.line([series('sat', '工作滿意度', '#10B981'), series('life', '生活品質', '#3B82F6'), series('stress', '工作壓力', '#F43F5E')], labels, { max: 100, min: 0, fmt: (v) => Math.round(v) }) + '</div></div>';
  }

  function advice(h) {
    const last = h[h.length - 1];
    const tips = [];
    if (last.ai < 45) tips.push('AI 應用能力偏低：可以選擇「學習新技能」「參與導入」等選項，提升面對工作變化時的選擇權。');
    if (last.skill < 55) tips.push('專業技能還有成長空間：專業是判斷 AI 是否正確的基礎，可考慮進修或請教前輩。');
    if (last.stress > 60) tips.push('壓力偏高：學習與挑戰很重要，但也需要休息、運動與尋求支持。');
    if (last.life < 50) tips.push('生活品質偏低：試著在工作與生活間取得平衡，收入不是唯一的指標。');
    if (last.sav < 0) tips.push('儲蓄為負：檢視生活方式與支出，建立緊急預備金的觀念。');
    if (last.sat < 50) tips.push('工作滿意度偏低：思考哪些工作內容讓你有成就感，或嘗試跨領域機會。');
    if (!tips.length) tips.push('你在各項指標間取得了不錯的平衡！可以嘗試不同的生涯方向，比較看看有什麼差異。');
    return tips;
  }
  function aiStory(h) {
    const learn = h.filter((x) => x.tag === 'learn').length;
    const aiEv = h.filter((x) => /AI|Vibe|自動化|導入/.test(x.ev));
    return '<p>你在 ' + (h.length - 1) + ' 年中做了 <b>' + learn + '</b> 次「學習投入型」選擇，遇到 <b>' + aiEv.length + '</b> 個與 AI 相關的事件。AI 應用能力從 <b>' + h[0].ai + '</b> 變為 <b>' + h[h.length - 1].ai + '</b>。</p>' +
      '<p class="small muted mb0">AI 能力較高時，「工作被自動化」「組織重整」等事件比較容易轉為新機會；但學習也需要時間、金錢與體力，並不保證一定成功。</p>';
  }

  function resultHtml(hist, title) {
    const last = hist[hist.length - 1];
    const balance = Math.round((last.sat + last.life + (100 - last.stress)) / 3);
    return '<div class="card glow"><div class="row between"><h2 class="mb0">🎉 ' + esc(title) + '：35 歲的你</h2>' + FM.simTag() + '</div>' +
      '<div class="grid g4 mt">' +
      '<div class="stat hl"><div class="k">月收入（模擬）</div><div class="v">' + FM.money(last.inc) + '</div></div>' +
      '<div class="stat ' + (last.sav >= 0 ? 'pos' : 'neg') + '"><div class="k">累積儲蓄（模擬）</div><div class="v">' + FM.money(last.sav) + '</div></div>' +
      '<div class="stat"><div class="k">專業／AI 能力</div><div class="v">' + last.skill + ' / ' + last.ai + '</div></div>' +
      '<div class="stat pos"><div class="k">人生平衡指標</div><div class="v">' + balance + '</div><div class="d">滿意度、生活品質、低壓力的平均</div></div></div></div>' +
      '<div class="mt">' + charts(hist) + '</div>' +
      '<div class="grid g2 mt"><div class="card"><h3>🗓️ 人生發展時間軸與重要選擇</h3><div class="life-timeline" style="max-height:440px;overflow:auto">' +
      hist.slice(1).map((h) => '<div class="lt-item"><b>' + (h.age - 1) + ' 歲｜' + esc(h.ev || '平穩的一年') + '</b>' + (h.choice ? '<div class="small">➜ ' + esc(h.choice) + (h.tag === 'learn' ? ' <span class="chip chip-cyan small">學習投入</span>' : '') + '</div><div class="small muted">' + esc(h.note) + '</div>' : '') + '</div>').join('') +
      '</div></div><div class="stack"><div class="card"><h3>🤖 AI 技能如何影響你的工作方式</h3>' + aiStory(hist) + '</div>' +
      '<div class="card"><h3>🧭 可以改善的生涯策略 ' + FM.ruleTag('規則式建議') + '</h3>' + FM.ul(advice(hist), 'checks') + '</div></div></div>' +
      (mode === 'result' ? '<div class="row mt"><button class="btn btn-primary" data-act="restart">🔄 重新模擬（換個選擇）</button><button class="btn" data-mode="history">📚 比較我的模擬紀錄</button></div>' : '');
  }

  function compareHtml() {
    const ccfg = { path: 'uni', region: 'city', style: 'balance', study: 'none', career: cfg.career };
    const A = simulate(ccfg, chooseTag('stay'), cfg.seed);
    const B = simulate(Object.assign({}, ccfg, { study: 'online' }), chooseTag('learn'), cfg.seed);
    const a = A[A.length - 1], b = B[B.length - 1];
    const row = (k, n, money) => '<tr><th>' + n + '</th><td class="num">' + (money ? FM.money(a[k]) : a[k]) + '</td><td class="num">' + (money ? FM.money(b[k]) : b[k]) + '</td></tr>';
    const labels = A.map((h) => h.age + '歲');
    return '<div class="card"><div class="row between"><h3 class="mb0">👥 相同模擬條件下的兩種角色</h3>' + FM.simTag() + '</div>' +
      '<p class="muted small">兩位角色都就讀大學、住在中型城市、平衡生活，並使用<b>完全相同的隨機事件種子（' + cfg.seed + '）</b>。差別只在每次選擇的傾向與是否持續自學。</p>' +
      '<div class="grid g2"><div class="detail-sec"><h4>🙂 角色 A：維持原有工作方式</h4><p class="small mb0">較少學習新工具，遇到選擇時傾向維持現狀、保留休息時間。</p></div>' +
      '<div class="detail-sec"><h4>🚀 角色 B：持續學習專業與 AI</h4><p class="small mb0">持續線上自學，遇到選擇時傾向投入學習與挑戰。</p></div></div>' +
      '<div class="row mt"><label class="small">更換事件種子：</label><input class="input" style="width:120px" type="number" id="cmpSeed" value="' + cfg.seed + '"><button class="btn btn-sm" data-act="reseed">重新比較</button><button class="btn btn-sm" data-act="seedrand">🎲 隨機</button></div></div>' +
      '<div class="grid g2 mt"><div class="card"><h3>📊 35 歲時的結果</h3><div class="table-wrap"><table class="table"><thead><tr><th>指標</th><th class="num">角色 A</th><th class="num">角色 B</th></tr></thead><tbody>' +
      row('inc', '月收入（模擬）', true) + row('sav', '儲蓄（模擬）', true) + row('skill', '專業技能') + row('ai', 'AI 應用能力') + row('opp', '職涯機會') + row('sat', '工作滿意度') + row('life', '生活品質') + row('stress', '工作壓力') +
      '</tbody></table></div></div>' +
      '<div class="card"><h3>💡 怎麼解讀？</h3>' + FM.ul([
        'B 在技能與機會上通常較高，因為持續學習累積了「選擇權」。',
        '但 B 也付出了時間、金錢與壓力；A 可能擁有更多休息與生活品質。',
        '兩者的結果會受隨機事件影響——換一個種子，差異可能變大或變小。',
        '使用 AI 不保證成功，不使用也不代表失敗；關鍵是結合專業、持續學習並照顧自己。'
      ], 'checks') + '</div></div>' +
      '<div class="card mt"><h3>📈 收入與技能變化比較</h3><div class="grid g2">' +
      FM.charts.line([{ name: 'A 月收入', color: '#F59E0B', values: A.map((x) => x.inc) }, { name: 'B 月收入', color: '#22D3EE', values: B.map((x) => x.inc) }], labels, { title: '收入比較' }) +
      FM.charts.line([{ name: 'A AI 能力', color: '#F59E0B', values: A.map((x) => x.ai) }, { name: 'B AI 能力', color: '#22D3EE', values: B.map((x) => x.ai) }, { name: 'A 壓力', color: '#F43F5E', values: A.map((x) => x.stress), dash: true }, { name: 'B 壓力', color: '#8B5CF6', values: B.map((x) => x.stress), dash: true }], labels, { max: 100, min: 0, fmt: (v) => Math.round(v) }) +
      '</div></div>';
  }

  function historyHtml() {
    const runs = FM.state.life.runs;
    if (!runs.length) return '<div class="card center"><p>還沒有模擬紀錄。完成一次人生模擬後，結果會出現在這裡，方便比較不同選擇。</p><button class="btn btn-primary" data-mode="setup">開始模擬</button></div>';
    const k = (r) => r.hist[r.hist.length - 1];
    return '<div class="card"><h3>📚 我的模擬紀錄比較（最多保留 6 次）</h3><div class="table-wrap"><table class="table"><thead><tr><th>#</th><th>設定</th><th class="num">月收入</th><th class="num">儲蓄</th><th class="num">技能</th><th class="num">AI</th><th class="num">滿意度</th><th class="num">生活品質</th><th class="num">壓力</th><th></th></tr></thead><tbody>' +
      runs.map((r, i) => '<tr><td>' + (i + 1) + '</td><td class="small">' + esc(PATHS[r.cfg.path].label) + '｜' + REGIONS[r.cfg.region].name + '｜' + STYLES[r.cfg.style].name + '｜種子 ' + r.cfg.seed + '</td><td class="num">' + FM.money(k(r).inc) + '</td><td class="num">' + FM.money(k(r).sav) + '</td><td class="num">' + k(r).skill + '</td><td class="num">' + k(r).ai + '</td><td class="num">' + k(r).sat + '</td><td class="num">' + k(r).life + '</td><td class="num">' + k(r).stress + '</td><td><button class="btn btn-sm" data-view="' + r.id + '">檢視</button></td></tr>').join('') +
      '</tbody></table></div>' +
      (runs.length >= 2 ? '<h4 class="mt">儲蓄變化比較</h4>' + FM.charts.line(runs.slice(0, 4).map((r, i) => ({ name: '#' + (i + 1), color: FM.charts.colors[i], values: r.hist.map((h) => h.sav) })), runs[0].hist.map((h) => h.age + '歲')) : '') +
      '<div class="row mt"><button class="btn" data-mode="setup">再模擬一次</button><button class="btn btn-danger btn-sm" data-act="clearruns">清除紀錄</button></div></div><div id="runView" class="mt"></div>';
  }

  function bind(root) {
    root.addEventListener('click', (e) => {
      const t = e.target;
      const md = t.closest('[data-mode]');
      if (md) { mode = md.dataset.mode === 'setup' && game && game.s.age < 35 && game.hist.length > 1 ? 'play' : md.dataset.mode; shell(root); return; }
      const op = t.closest('[data-opt]');
      if (op && game && !game.feedback) { choose(+op.dataset.opt); draw(root); return; }
      const v = t.closest('[data-view]');
      if (v) { const r = FM.state.life.runs.find((x) => x.id === v.dataset.view); if (r) { FM.$('#runView', root).innerHTML = resultHtml(r.hist, '紀錄檢視'); FM.$('#runView', root).scrollIntoView({ behavior: 'smooth' }); } return; }
      const act = t.closest('[data-act]');
      if (!act) return;
      const a = act.dataset.act;
      if (a === 'start') {
        const f = FM.readForm(FM.$('#lifeForm', root));
        cfg = { path: PATHS[f.path] ? f.path : 'uni', region: REGIONS[f.region] ? f.region : 'city', style: STYLES[f.style] ? f.style : 'balance', study: STUDY[f.study] ? f.study : 'none', career: FM.careerById(f.career) ? f.career : 'swe', seed: FM.clamp(Math.round(FM.num(f.seed, 2035)), 1, 99999) };
        startGame();
      } else if (a === 'random') { cfg.seed = 1 + Math.floor(Math.random() * 99999); FM.$('[name=seed]', root).value = cfg.seed; return; }
      else if (a === 'nextyear') nextEvent();
      else if (a === 'auto') {
        const r = FM.rng(cfg.seed + 7);
        while (mode === 'play') { if (!game.feedback) choose(Math.floor(r() * game.ev.o.length)); nextEvent(); }
      } else if (a === 'restart') { game = null; mode = 'setup'; }
      else if (a === 'reseed') cfg.seed = FM.clamp(Math.round(FM.num(FM.$('#cmpSeed', root).value, 2035)), 1, 99999);
      else if (a === 'seedrand') cfg.seed = 1 + Math.floor(Math.random() * 99999);
      else if (a === 'clearruns') { FM.state.life.runs = []; FM.save(); shell(root); return; }
      draw(root);
      if (a === 'nextyear' || a === 'start') FM.$('#lifeArea', root).scrollIntoView({ behavior: FM.reduced() ? 'auto' : 'smooth', block: 'start' });
    });
  }

  FM.register('m5', {
    render,
    demo() { mode = 'compare'; cfg.career = 'cafe_owner'; cfg.seed = 2035; },
    resetSim() { game = null; mode = 'setup'; cfg = { path: 'uni', region: 'city', style: 'balance', study: 'online', career: 'swe', seed: 2035 }; }
  });
})();
