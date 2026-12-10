/* =========================================================
   storage.js — 學習狀態、同意儲存、XP／徽章（遊戲化）
   - 僅在使用者同意後，才寫入此瀏覽器的 LocalStorage
   - 不蒐集任何真實個資；不傳送任何資料到外部
   ========================================================= */
(function () {
  'use strict';
  const FM = (window.FM = window.FM || {});
  const KEY = 'fm2035.state.v1';
  const CKEY = 'fm2035.consent';

  /* ---------- 簡易事件匯流排 ---------- */
  const listeners = {};
  FM.on = (evt, fn) => { (listeners[evt] = listeners[evt] || []).push(fn); };
  FM.emit = (evt, data) => {
    (listeners[evt] || []).forEach((fn) => {
      try { fn(data); } catch (err) { console.error('[FM] listener error', err); }
    });
  };

  /* ---------- 預設狀態 ---------- */
  function defaults() {
    return {
      version: 1,
      mode: 'student',       // 'teacher' | 'student'（每次開啟皆為學生模式）
      theme: 'dark',
      fontScale: 1,
      sidebarCollapsed: false,
      showAnswers: false,    // 教師模式：顯示測驗答案
      xp: 0,
      awarded: {},           // 已給予 XP 的項目（避免重複累加）
      badges: {},            // 已取得徽章
      visited: {},
      done: {},              // 已完成的任務
      quiz1: {},             // Mission 01 測驗作答
      riasec: { answers: {}, done: false },
      favorites: [],
      viewed: [],
      skills: { career: null, owned: {} },
      life: { runs: [] },
      task: null,
      prompt: {},
      startup: { plan: {}, ch: {} },
      resume: { layout: 'side', color: 'violet' },
      plan: { refl: {}, goals: {} },
      assess: {},
      projects: {}
    };
  }

  function safeGet(k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } }
  function safeSet(k, v) { try { window.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function safeRemove(k) { try { window.localStorage.removeItem(k); } catch (e) { /* 忽略 */ } }

  FM.defaults = defaults;
  FM.consent = safeGet(CKEY); // 'yes' | 'no' | null（尚未選擇）
  FM.state = defaults();

  if (FM.consent === 'yes') {
    const raw = safeGet(KEY);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object' && parsed.version === 1) {
          FM.state = Object.assign(defaults(), parsed);
        }
      } catch (e) {
        console.warn('[FM] 儲存資料損毀，已改用預設值');
      }
    }
  }

  // 每次開啟網站一律從學生模式開始；教師模式需重新輸入密碼（不從儲存資料還原）
  FM.state.mode = 'student';
  FM.state.showAnswers = false;

  let timer = null;
  /** 儲存狀態（未同意時只保留在記憶體中） */
  FM.save = function () {
    FM.emit('change');
    if (FM.consent !== 'yes') return;
    clearTimeout(timer);
    timer = setTimeout(() => safeSet(KEY, JSON.stringify(FM.state)), 150);
  };

  FM.setConsent = function (yes) {
    FM.consent = yes ? 'yes' : 'no';
    safeSet(CKEY, FM.consent);
    if (yes) safeSet(KEY, JSON.stringify(FM.state));
    else safeRemove(KEY);
    FM.emit('change');
  };

  /** 清除所有學習資料（保留介面偏好） */
  FM.resetAll = function () {
    const keep = { theme: FM.state.theme, mode: FM.state.mode, fontScale: FM.state.fontScale };  // 保留目前模式，避免清除資料時教師被登出
    FM.state = Object.assign(defaults(), keep);
    safeRemove(KEY);
    FM.save();
  };

  /* ---------- 遊戲化：徽章 ---------- */
  FM.BADGES = [
    { id: 'ai_literacy', name: 'AI Literacy', zh: '完成 AI 基礎測驗', icon: '🧠', mission: 'm1' },
    { id: 'future_explorer', name: 'Future Explorer', zh: '完成自我探索', icon: '🧭', mission: 'm2' },
    { id: 'career_researcher', name: 'Career Researcher', zh: '探索五種職業', icon: '🔍', mission: 'm3' },
    { id: 'skill_architect', name: 'Skill Architect', zh: '完成個人技能樹', icon: '🌳', mission: 'm4' },
    { id: 'life_strategist', name: 'Life Strategist', zh: '完成人生模擬', icon: '♟️', mission: 'm5' },
    { id: 'task_analyst', name: 'Task Analyst', zh: '完成職業任務分析', icon: '📊', mission: 'm6' },
    { id: 'prompt_engineer', name: 'Prompt Engineer', zh: '完成第一份 Prompt', icon: '✍️', mission: 'm7' },
    { id: 'vibe_coder', name: 'Vibe Coder', zh: '完成專案展示任務', icon: '⚡', mission: 'm7' },
    { id: 'ai_entrepreneur', name: 'AI Entrepreneur', zh: '完成創業企劃', icon: '🚀', mission: 'm8' },
    { id: 'future_designer', name: 'Future Designer', zh: '完成個人職涯藍圖', icon: '🎯', mission: 'm10' }
  ];

  const LEVELS = ['未來新手', '好奇探索者', '職涯研究員', 'AI 協作者', '跨域整合者', '未來設計師', '2035 領航員'];
  FM.levelInfo = function () {
    const xp = FM.state.xp;
    const per = 200;
    const lv = Math.floor(xp / per) + 1;
    return { lv, title: LEVELS[Math.min(lv - 1, LEVELS.length - 1)], into: xp % per, per };
  };

  /** 給予 XP；同一個 key 只會給一次（避免重複累加） */
  FM.award = function (key, xp, label) {
    if (!key || FM.state.awarded[key]) return false;
    FM.state.awarded[key] = true;
    FM.state.xp += Math.max(0, xp | 0);
    if (FM.toast) FM.toast('+' + xp + ' XP｜' + label, 'xp');
    FM.save();
    return true;
  };

  FM.unlockBadge = function (id) {
    if (FM.state.badges[id]) return false;
    const b = FM.BADGES.find((x) => x.id === id);
    if (!b) return false;
    FM.state.badges[id] = Date.now();
    FM.save();
    if (FM.celebrate) FM.celebrate(b);
    return true;
  };

  FM.markDone = function (missionId) {
    if (FM.state.done[missionId]) return;
    FM.state.done[missionId] = true;
    FM.save();
  };

  FM.markVisited = function (id) {
    if (FM.state.visited[id]) return;
    FM.state.visited[id] = true;
    FM.award('visit_' + id, 10, '進入新任務');
  };
})();
