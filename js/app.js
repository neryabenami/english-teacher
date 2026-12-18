/* UI layer: hash router, screens, actions. Plain JS, no build step. */
(function () {
  'use strict';
  const ET = window.ET;
  const D = window.APP_DATA;
  const S = ET.S;
  const esc = ET.esc;
  const Speech = ET.Speech;
  const $ = (s, r = document) => r.querySelector(s);
  const view = $('#view');
  const tabbarEl = $('#tabbar');
  const sheetRoot = $('#sheet-root');
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;

  const RT = {
    online: navigator.onLine, sheet: null, lastSheet: null, session: null, quiz: null, game: null, test: null,
    onb: { step: 'welcome', level: null, goal: 'all', interests: [], dailyMin: 10 },
    reading: false, rate: 1, chatBusy: false, rec: null, dictQ: '', dictF: 'all', myTab: 'all', readCat: 'all', readIdx: 0, wordsSec: 'topics', art: null, lastSessionIds: null,
    lastInput: Date.now(), confirmReset: false, after: null, swReg: null
  };

  /* ---------- icons ---------- */
  const I = {
    home: '<path d="M3 10.5L12 3l9 7.5"/><path d="M5 9.5V20h5v-6h4v6h5V9.5"/>',
    learn: '<rect x="3" y="7" width="14" height="14" rx="3"/><path d="M7 3h11a3 3 0 0 1 3 3v11"/>',
    book: '<path d="M12 6.5C10 5 7 4.5 3 4.5v14c4 0 7 .5 9 2 2-1.5 5-2 9-2v-14c-4 0-7 .5-9 2z"/><path d="M12 6.5V20"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-7 8-7s8 3 8 7"/>',
    back: '<path d="M9 5l7 7-7 7"/>',
    chev: '<path d="M15 5l-7 7 7 7"/>',
    speaker: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/><path d="M19 6a8.5 8.5 0 0 1 0 12"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/>',
    flag: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4L17 12H5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>',
    flame: '<path d="M12 22c4 0 7-2.7 7-6.6 0-3.2-2-5.6-3.7-7.4-.4 1.8-1.4 3-2.8 3.5.4-3.3-1-6.6-4-8.5.2 3-1.6 5.2-3.2 7.2C3.9 11.9 5 14 5 15.4 5 19.3 8 22 12 22z"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0"/><path d="M12 18v3"/>',
    send: '<path d="M4 12l16-8-6 16-3-6z"/><path d="M11 14l9-10"/>',
    play: '<path d="M7 4.5l12 7.5-12 7.5z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    chart: '<path d="M4 20V11M10 20V5M16 20v-6M21 20H3"/>',
    game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 10.5v4M5 12.5h4"/><circle cx="16" cy="11.5" r=".8"/><circle cx="18.5" cy="14" r=".8"/>',
    quiz: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14"/><path d="M12 17.5v.01"/>',
    download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    repeat: '<path d="M4 12a8 8 0 0 1 14-5.3L20 9"/><path d="M20 4v5h-5"/><path d="M20 12a8 8 0 0 1-14 5.3L4 15"/><path d="M4 20v-5h5"/>',
    bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
    cloud: '<path d="M7 18a5 5 0 0 1-.6-10A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9z"/>',
    bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21a2 2 0 0 0 4 0"/>',
    moon: '<path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/>',
    logo: '<path d="M20 11.5a7.5 7.5 0 0 1-10.9 6.7L4 19.5l1.3-4.4A7.5 7.5 0 1 1 20 11.5z"/><path d="M7.8 14l2.2-5.5 2.2 5.5M8.6 12.3h2.8"/><circle cx="15" cy="12.6" r="1.5"/><path d="M16.5 11v3"/>',
    del: '<path d="M21 5H9l-6 7 6 7h12z"/><path d="M17 9l-5 6M12 9l5 6"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    bubble: '<path d="M4 5h16v11H9l-5 4z"/><path d="M9 10.5h.01M12 10.5h.01M15 10.5h.01" stroke-width="3"/>'
  };
  const ic = (n, cls = '') => `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
  const icFill = (n) => `<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;

  /* ---------- helpers ---------- */
  const parse = () => { const h = location.hash.replace(/^#\/?/, ''); const [name, ...args] = h.split('/').map((x) => decodeURIComponent(x)); return { name: name || 'home', args }; };
  const go = (path) => { if (location.hash === '#/' + path) render(); else location.hash = '#/' + path; };
  let toastT;
  const toast = (msg) => { const el = $('#toast'); el.classList.remove('top'); el.textContent = msg; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 2400); };
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const bandHe = (cefr) => (ET.CEFR_INFO[cefr] || ET.CEFR_INFO.A2).he;
  const lvlBadge = (l) => `<span class="badge lvl">${l} · ${bandHe(l)}</span>`;
  const catOf = (id) => [...D.CATEGORIES, D.DATA_CAT].find((c) => c.id === id);
  const FORMAL = { 1: 'לא רשמי', 2: 'יומיומי', 3: 'רשמי' };
  const FREQ = { 1: 'פחות נפוץ', 2: 'נפוץ', 3: 'נפוץ מאוד' };
  /* isolates English runs inside Hebrew text so they display in the right order */
  const bidi = (s) => esc(s).replace(/([A-Za-z0-9][A-Za-z0-9&#;' ,/’.-]*[A-Za-z0-9])/g, '<bdi dir="ltr">$1</bdi>');
  const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const topbar = (title, back, extra = '') => `<header class="topbar">${back ? `<button class="icon-btn" data-act="go" data-arg="${back}" aria-label="חזרה">${ic('back')}</button>` : ''}<h1>${title}</h1>${RT.online ? '' : '<span class="offline-pill">לא מקוון</span>'}${extra}</header>`;
  const li = (icon, title, sub, path, end = '') => `<button class="li" data-act="go" data-arg="${path}"><span class="ico">${I[icon] ? ic(icon) : icon}</span><span class="main"><span class="t">${title}</span>${sub ? `<span class="s" style="display:block">${sub}</span>` : ''}</span><span class="end">${end}${ic('chev', 'chev')}</span></button>`;
  // how many items a list has, top left of its screen (1,235 with thousands commas)
  const countPill = (n, one, many) => `<span class="count-pill">${n === 1 ? one : n.toLocaleString('en-US') + ' ' + many}</span>`;
  const itemRow = (it, extra = '') => `<button class="li" data-act="item" data-arg="${esc(it.id)}">${it.emoji ? `<span class="ico">${it.emoji}</span>` : ''}<span class="main"><span class="t en" style="display:block">${esc(it.t)}</span><span class="s" style="display:block">${esc(it.he)}</span></span><span class="end">${extra}</span></button>`;
  const speakBtn = (text, id, label = '', cls = '') => `<button class="speak ${cls}" data-act="say" data-arg="${esc(text)}" ${id ? `data-id="${esc(id)}"` : ''} aria-label="השמעה">${ic('speaker')}${label ? ' ' + label : ''}</button>`;

  /* ---------- theme ---------- */
  const applyTheme = () => {
    const t = S.profile.theme;
    if (t === 'system') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = t;
    const meta = $('meta[name="theme-color"]');
    if (meta) meta.content = getComputedStyle(document.body).backgroundColor || '#F2F5F3';
  };

  /* ---------- tab bar ---------- */
  const TABS = [['home', 'home', 'בית'], ['words', 'learn', 'לימוד מילים'], ['reading', 'book', 'קריאה'], ['profile', 'user', 'פרופיל']];
  const TAB_OF = { libarticle: 'reading',  savedwords: 'words', dict: 'words', mywords: 'words', article: 'reading', stats: 'profile', storage: 'profile', reports: 'profile', placement: 'profile' };
  const renderTabbar = (name) => {
    const cur = TAB_OF[name] || name;
    tabbarEl.innerHTML = `<nav aria-label="ניווט ראשי">${TABS.map(([id, icon, label]) => `<button class="tab ${cur === id ? 'on' : ''}" data-act="go" data-arg="${id}" ${cur === id ? 'aria-current="page"' : ''}>${ic(icon)}<span>${label}</span></button>`).join('')}</nav>`;
  };

  /* ---------- render ---------- */
  const SCREENS = {};
  const preserve = () => {
    const vals = {};
    document.querySelectorAll('#view input[id], #view textarea[id], #sheet-root textarea[id], #sheet-root input[id]').forEach((el) => { if (el.type !== 'file') vals[el.id] = el.value; });
    const a = document.activeElement;
    return { vals, focus: a && a.id ? a.id : null };
  };
  const restore = (k) => {
    Object.entries(k.vals).forEach(([id, v]) => { const el = document.getElementById(id); if (el && !el.value && v) el.value = v; });
    if (k.focus) { const el = document.getElementById(k.focus); if (el) el.focus({ preventScroll: true }); }
  };
  function render(soft) {
    applyTheme();
    if (!S.onboarded) { tabbarEl.hidden = true; view.innerHTML = renderOnboarding(); renderSheet(); return; }
    const r = parse();
    const fn = SCREENS[r.name] || SCREENS.home;
    const html = fn(...r.args);
    if (!(soft === true && html === RT.lastHtml)) { const keep = preserve(); view.innerHTML = html; restore(keep); }
    RT.lastHtml = html;
    tabbarEl.hidden = ['session', 'quiz', 'game', 'placement'].includes(r.name);
    renderTabbar(r.name);
    renderSheet(soft === true);
    if (RT.after) { const f = RT.after; RT.after = null; f(); }
  }
  ET.render = render;
  // new data (words, meanings, audio list, articles) often arrives several at once: one quiet redraw for all of them
  let soonT = 0;
  // a short timer rather than requestAnimationFrame, which never fires while the page is hidden (that left screens on "loading")
  const soon = () => { if (!soonT) soonT = setTimeout(() => { soonT = 0; render(true); }, 16); };

  /* =========================================================
     ONBOARDING
     ========================================================= */
  const ONB_STEPS = ['welcome', 'level', 'goal', 'interests', 'daily'];
  function renderOnboarding() {
    const o = RT.onb;
    if (o.step === 'test') return testScreen('onb');
    const idx = ONB_STEPS.indexOf(o.step);
    const steps = `<div class="steps">${ONB_STEPS.slice(1).map((_, i) => `<i class="${i < idx ? 'on' : ''}"></i>`).join('')}</div>`;
    const back = `<button class="icon-btn" data-act="onb-back" aria-label="חזרה">${ic('back')}</button>`;
    if (o.step === 'welcome') {
      return `<div class="onb"><div class="welcome grow">
        <img class="logo" src="icons/icon.svg" alt="">
        <h1>מדברים אנגלית</h1>
        <p class="muted" style="max-width:340px">לומדים אנגלית אמיתית בקצב שלכם. חינם לגמרי, וגם בלי אינטרנט.</p>
        <div class="bullets">
          <div><span>🃏</span><span>כרטיסיות חכמות שזוכרות מתי לחזור על כל מילה</span></div>
          <div><span>📖</span><span>סיפורים עם תרגום בלחיצה על כל מילה</span></div>
          <div><span>🔥</span><span>סלנג ואנגלית של היום־יום</span></div>
          <div><span>💬</span><span>שיחה באנגלית עם תיקונים והסברים בעברית</span></div>
        </div></div>
        <div class="foot"><button class="btn block" data-act="onb-next">בואו נתחיל</button><p class="small muted" style="text-align:center">בלי הרשמה. הכול נשמר במכשיר שלך.</p></div></div>`;
    }
    if (o.step === 'level') {
      const opts = [...ET.LEVELS.map((l) => [l, ET.CEFR_INFO[l].emo, `${l} · ${ET.CEFR_INFO[l].he}`, ET.CEFR_INFO[l].desc]), ['unknown', '🤔', 'אני לא יודע', 'נעשה מבחן רמה קצר של 10 שאלות']];
      return `<div class="onb">${steps}<div class="row">${back}</div><div class="grow"><h1>מה רמת האנגלית שלך?</h1>
        <div class="options">${opts.map(([id, e, t, s]) => `<button class="opt ${o.level === id ? 'on' : ''}" data-act="onb-level" data-arg="${id}"><span class="emo">${e}</span><span class="grow"><b style="display:block">${t}</b><span class="small muted">${s}</span></span></button>`).join('')}</div></div></div>`;
    }
    if (o.step === 'goal') {
      return `<div class="onb">${steps}<div class="row">${back}</div><div class="grow"><h1>מה המטרה העיקרית שלך?</h1><p class="muted">נתאים לך את התוכן. אפשר לשנות בכל רגע בפרופיל.</p>
        <div class="chips wrap">${D.GOALS.map((g) => `<button class="chip ${o.goal === g.id ? 'on' : ''}" data-act="onb-goal" data-arg="${g.id}">${g.he}</button>`).join('')}</div></div>
        <div class="foot"><button class="btn block" data-act="onb-next">המשך</button></div></div>`;
    }
    if (o.step === 'interests') {
      return `<div class="onb">${steps}<div class="row">${back}</div><div class="grow"><h1>מה מעניין אותך?</h1><p class="muted">אפשר לבחור כמה נושאים. המילים והסיפורים יתחילו מהם.</p>
        <div class="chips wrap">${D.INTERESTS.map((g) => `<button class="chip ${o.interests.includes(g.id) ? 'on' : ''}" data-act="onb-int" data-arg="${g.id}">${g.he}</button>`).join('')}</div></div>
        <div class="foot"><button class="btn block" data-act="onb-next">${o.interests.length ? 'המשך' : 'דלג'}</button></div></div>`;
    }
    const mins = [[5, 'קליל', '8 כרטיסיות ביום'], [10, 'רגיל', '12 כרטיסיות ביום'], [15, 'רציני', '15 כרטיסיות ביום'], [20, 'אינטנסיבי', '20 כרטיסיות ביום'], [30, 'מקסימום', '25 כרטיסיות ביום']];
    return `<div class="onb">${steps}<div class="row">${back}</div><div class="grow"><h1>כמה זמן ביום מתאים לך?</h1>
      <div class="options">${mins.map(([m, t, s]) => `<button class="opt ${o.dailyMin === m ? 'on' : ''}" data-act="onb-daily" data-arg="${m}"><span class="emo tnum" style="font-family:var(--font-display);font-weight:600;min-width:2.2em">${m}</span><span class="grow"><b style="display:block">${m} דקות · ${t}</b><span class="small muted">${s}</span></span></button>`).join('')}</div></div>
      <div class="foot"><button class="btn block" data-act="onb-finish">סיימנו, מתחילים!</button></div></div>`;
  }

  /* ---------- placement test (onboarding + profile) ---------- */
  function testScreen(mode) {
    const t = RT.test || (RT.test = { i: 0, right: 0, picked: null, mode });
    const total = D.PLACEMENT.length;
    if (t.i >= total) {
      const cefr = t.right <= 3 ? 'A1' : t.right <= 5 ? 'A2' : t.right <= 7 ? 'B1' : t.right <= 8 ? 'B2' : 'C1';
      t.result = cefr;
      return `<div class="${mode === 'onb' ? 'onb' : 'screen no-tabs'}"><div class="result grow"><div class="big-emoji">🎯</div><h1>הרמה שלך: ${cefr} · ${bandHe(cefr)}</h1>
        <p class="muted">ענית נכון על ${t.right} מתוך ${total} שאלות.</p><p class="small muted">${ET.CEFR_INFO[cefr].desc}</p></div>
        <button class="btn block" data-act="test-done">המשך</button></div>`;
    }
    const q = D.PLACEMENT[t.i];
    const isEn = !/[֐-׿]/.test(q.q);
    return `<div class="${mode === 'onb' ? 'onb' : 'screen no-tabs'}">
      <header class="progress-top"><button class="icon-btn" data-act="test-exit" aria-label="סגירה">${ic('x')}</button><div class="bar"><i style="width:${(t.i / total) * 100}%"></i></div><span class="small muted tnum">${t.i + 1}/${total}</span></header>
      <div class="q-card"><div class="q-type">מבחן רמה · שאלה ${t.i + 1}</div><div class="q-prompt ${isEn ? 'en' : ''}">${esc(q.q)}</div>
      <div class="options">${q.o.map((o, i) => `<button class="opt" data-act="test-answer" data-arg="${i}"><span class="${/[֐-׿]/.test(o) ? '' : 'en'}">${esc(o)}</span></button>`).join('')}</div></div>
      <p class="small muted" style="text-align:center">לא בטוחים? בחרו את מה שנראה לכם הכי נכון.</p></div>`;
  }
  SCREENS.placement = () => testScreen('profile');

  /* =========================================================
     HOME
     ========================================================= */
  const readCat = (id) => D.READ_CATS.find((c) => c.id === id) || { he: '', icon: '📰' };
  const BAND_HE = { beginner: 'מתחילים', intermediate: 'בינוני', advanced: 'מתקדמים' };
  const SRC_IC = { 'The Conversation': ['C', 'conv'], 'Global Voices': ['GV', 'gv'], 'The White House': ['WH', 'wh'] };
  const srcIcon = (a) => { const [t, cls] = SRC_IC[a.source] || ['W', 'wiki']; return `<i class="src-ic ${cls}" aria-hidden="true">${t}</i>`; };
  const ago = (iso) => { const h = (Date.now() - new Date(iso)) / 36e5; return h < 1 ? 'עכשיו' : h < 24 ? `לפני ${Math.round(h)} שעות` : h < 48 ? 'אתמול' : `לפני ${Math.round(h / 24)} ימים`; };
  const subHe = (id) => (D.READ_SUBS.find((x) => x.id === id) || {}).he || '';
  const headline = (a) => (a.short && a.short.en) || a.title;
  /* card: photo · short title (tap → Hebrew title + short summary) · category · sources · time since · reading time · level · bookmark */
  const articleRow = (a) => {
    const read = S.stats.articles[a.id];
    const fav = ET.Articles.isSaved(a.id);
    const open = RT.openTitle === a.id;
    const pos = Math.round(((S.readPos || {})[a.id] || 0) * 100);
    const srcs = [...new Set((a.sources || []).map((s) => s.name))];
    const isNew = ET.Articles.isNew(a);
    return `<div class="card art-card" data-act="go" data-arg="article/${esc(a.id)}" role="link" tabindex="0">${artImage({ ...a, cat: a.category }, 'thumb art-thumb')}<span class="art-main">
      <span class="src">${readCat(a.category).he} · ${esc(srcs.slice(0, 2).join(', '))}${srcs.length > 2 ? ` +${srcs.length - 2}` : ''}</span>
      <button class="art-title" lang="en" dir="ltr" data-act="toggle-title" data-arg="${esc(a.id)}" aria-expanded="${open}">${esc(a.display_title)}</button>
      ${open ? `<span class="title-he">${a.display_title_he ? `<b>${esc(a.display_title_he)}</b>` : ''}</span>` : ''}
      <span class="row wrap" style="gap:6px">${isNew ? '<span class="badge new">חדש</span>' : ''}<span class="badge">${a.reading_time} דק׳ קריאה</span>${fav && pos > 3 && pos < 97 ? `<span class="badge sun">נקרא ${pos}%</span>` : ''}${read ? '<span class="badge good">נקרא ✓</span>' : ''}</span></span>
      <button class="star-btn ${fav ? 'on' : ''}" data-act="fav-article" data-arg="${esc(a.id)}" aria-label="${fav ? 'הסרה מהמועדפים' : 'שמירה למועדפים'}" aria-pressed="${fav}">${fav ? icFill('bookmark') : ic('bookmark')}</button>
      <button class="art-trash" data-act="hide-article" data-arg="${esc(a.id)}" aria-label="מחיקת הכתבה">${ic('trash')}</button></div>`;
  };
  const stat = (n, label) => `<div class="stat"><b>${n}</b><span>${label}</span></div>`;
  const ring = (pct, top, sub) => { const c = 2 * Math.PI * 38; return `<div class="ring" role="img" aria-label="${Math.round(pct * 100)}% מהיעד היומי"><svg viewBox="0 0 88 88"><circle cx="44" cy="44" r="38" stroke="currentColor" stroke-opacity=".25" stroke-width="8" fill="none"/><circle cx="44" cy="44" r="38" stroke="currentColor" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${(c * (1 - pct)).toFixed(1)}"/></svg><div class="ring-txt"><b class="tnum">${top}</b><span>${sub}</span></div></div>`; };
  const SEC_HE = { expr: 'ביטויים נפוצים', slang: 'סלנג אמריקאי' };
  const resumeInfo = () => {
    const r = S.resume;
    if (!r || !r.ids || r.i >= r.ids.length) return null;
    const label = r.kind === 'cat' ? 'נושא: ' + ((catOf(r.arg) || {}).he || '') : r.kind === 'sec' ? SEC_HE[r.arg] : r.kind === 'review' ? 'חזרה על מילים' : 'המסלול היומי';
    return { path: `session/${r.kind}${r.arg ? '/' + r.arg : ''}`, text: `${label} · כרטיס ${r.i + 1} מתוך ${r.ids.length}` };
  };
  const miniCard = (it, eyebrow) => `<button class="card mini-card" data-act="item" data-arg="${esc(it.id)}"><span class="eyebrow">${eyebrow}</span><span class="word">${esc(it.t)}</span><span class="small muted">${esc(it.he)}</span></button>`;

  const artImage = (a, cls) => (a.image ? `<span class="${cls}"><img src="${esc(a.image.url)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('noimg');this.remove()"><span class="img-credit" dir="ltr">${esc(a.image.credit)}</span></span>` : `<span class="${cls} noimg"><span class="img-emo">${readCat(a.cat).icon}</span></span>`);
  const dayCard = (it, label, cls, icon) => (!it && !ET.Vocab.ready ? `<div class="card day-card loading" aria-busy="true"><span class="dc-top"><span class="lbl">${label}</span><span class="dc-ic ${cls}">${ic(icon)}</span></span><span class="sk"></span><span class="sk short"></span></div>` : it ? `<button class="card day-card" data-act="item" data-arg="${esc(it.id)}"><span class="dc-top"><span class="lbl">${label}</span><span class="dc-ic ${cls}">${ic(icon)}</span></span><span class="w">${esc(it.t)}</span><span class="dc-row"><span class="he">${esc(it.he)}</span><span class="dc-say" data-act="say" data-arg="${esc(it.t)}" data-id="${esc(it.id)}" role="button" tabindex="0" aria-label="השמעת ${esc(it.t)}">${ic('speaker')}</span></span></button>` : '');

  // today's article on the home screen: picked at random from the library once a day; articles already opened are skipped until all were read
  const libOfDay = (d) => {
    const L = ET.Library;
    const all = L.all();
    if (!all.length) return null;
    if (d.libArt && L.meta(d.libArt)) return L.meta(d.libArt);
    let pool = all.filter((a) => !(S.libOpened || {})[a.id]);
    if (!pool.length) { S.libOpened = {}; pool = all; }
    d.libArt = pool[Math.floor(Math.random() * pool.length)].id;
    ET.save();
    return L.meta(d.libArt);
  };
  SCREENS.home = () => {
    const A = ET.Articles;
    if (!ET.Library.index && !ET.Library.loading) ET.Library.load().then(() => { if (parse().name === 'home') soon(); });
    const d = ET.daily();
    const lib = libOfDay(d);
    const h = new Date().getHours();
    const greet = h >= 5 && h < 12 ? 'בוקר טוב' : h >= 12 && h < 17 ? 'צהריים טובים' : 'ערב טוב';
    // today's learning = the new words added today in all topics (at the user's level)
    const fresh = [...D.CATEGORIES, D.DATA_CAT].reduce((n, c) => n + ET.wordsOf(c.id).filter((w) => ET.isNewToday(w) && !ET.isKnown(w.id)).length, 0);
    const art = d.article && A.meta(d.article);
    return `<div class="screen home">
      <div class="hello"><div><p class="muted small">${greet} 👋</p><h1>מוכנים ללמוד היום?</h1></div>
        </div>
      ${RT.online ? '' : '<div class="note">אין חיבור לאינטרנט. הלימוד ממשיך לעבוד כרגיל וההתקדמות נשמרת במכשיר.</div>'}
      <div class="home-cards">
        <button class="today-card" data-act="go" data-arg="words/topics">
          <span class="cards-art" aria-hidden="true"><span></span><span></span><span>Aa</span></span>
          <span class="tc-title">הלימוד של היום</span>
          <span class="sub">${fresh ? `${fresh} מילים חדשות היום, בכל הנושאים` : 'מילים לפי נושאים, ברמה שלך'}</span>
          <span class="tc-go">למילים לפי נושאים ${ic('chev', 'chev')}</span>
        </button>
        ${dayCard(ET.item(d.word), 'מילת היום', 'yellow', 'bulb')}
        ${dayCard(ET.item(d.slang), 'סלנג היום', 'pink', 'bubble')}
        ${lib ? `<button class="card day-card home-lib" data-act="go" data-arg="libarticle/${esc(lib.id)}/home"><span class="dc-top"><span class="lbl">כתבת היום</span><span class="dc-ic blue">📖</span></span><span class="hl-t" lang="en" dir="ltr">${esc(lib.title)}</span><span class="hl-row"><span class="badge">${(LIB_CATS.find((c) => c.id === lib.cat) || {}).icon || ''} ${esc((LIB_CATS.find((c) => c.id === lib.cat) || {}).he || '')}</span><span class="badge lvl">רמה ${lib.level}</span><span class="hl-go">לקריאה ${ic('chev', 'chev')}</span></span></button>` : ''}
        ${'' && art ? `<button class="card home-art" data-act="go" data-arg="article/${esc(art.id)}">${artImage({ ...art, cat: art.category }, 'ha-img')}<span class="ha-body"><span class="eye">קריאה מומלצת · ${readCat(art.category).he}</span><span class="t" lang="en" dir="ltr">${esc(art.display_title)}</span><span class="row wrap" style="gap:6px"><span class="badge lvl">${art.reading_time} דק׳ קריאה</span>${S.stats.articles[art.id] ? '<span class="badge good">נקרא ✓</span>' : ''}</span></span></button>`
          : ''}
      </div>
    </div>`;
  };

  /* =========================================================
     WORDS (topics · common expressions · American slang)
     ========================================================= */
  const WORD_SECS = [['mine', 'המילים שלי', '⭐', 'pink'], ['data', 'עולם הדאטה', '📊', 'green'], ['topics', 'מילים לפי נושאים', '📚', 'blue'], ['slang', 'סלנג אמריקאי', '😎', 'yellow'], ['phrases', 'ביטויים שימושיים', '💬', 'purple']];
  const fmtDate = (iso) => { if (!iso) return ''; const [y, m, d] = iso.split('-').map(Number); return `${d}.${m}.${y}`; };
  const newBadge = (it) => (ET.isNewToday(it) ? '<span class="badge new">חדש</span>' : '');
  const favEmpty = (what) => `<div class="card empty"><div class="emo">⭐</div><p>עוד אין כאן ${what} במועדפים. לחצו על הכוכבית בכרטיס כדי לשמור.</p></div>`;
  SCREENS.words = (sec, arg) => {
    if (!ET.Vocab.ready && !ET.Vocab.loading) ET.Vocab.load().then(() => { if (parse().name === 'words') soon(); });
    if (sec === 'expr') sec = ''; // common expressions were removed: old links open the hub
    if (sec === 'topic' && arg === 'favorites') sec = 'mine'; // favourites now live in My words
    /* hub: four big choices */
    if (!sec) {
      return `<div class="screen">
        <header class="topbar"><span class="grow"></span>${RT.online ? '' : '<span class="offline-pill">לא מקוון</span>'}</header>
        <div class="words-head"><h1 class="long">בחרו קטגוריה והתחילו ללמוד</h1></div>
        <div class="stack">${WORD_SECS.map(([id, he, emo, color]) => `<button class="big-card" data-act="go" data-arg="words/${id}"><span class="big-tile ${color}" aria-hidden="true">${emo}</span><span class="big-title">${he}</span>${ic('chev', 'chev')}</button>`).join('')}</div></div>`;
    }
    if (!ET.Vocab.ready) return `<div class="screen">${topbar('לימוד מילים', 'words')}<div class="card empty"><p>טוען מילים…</p></div></div>`;
    if (sec === 'topics') {
      return `<div class="screen">${topbar('מילים לפי נושאים', 'words')}
        <div class="list">${D.CATEGORIES.map((c) => `<button class="li" data-act="go" data-arg="words/topic/${c.id}"><span class="ico">${c.icon}</span><span class="main"><span class="t">${c.he}</span></span>${ic('chev', 'chev')}</button>`).join('')}</div></div>`;
    }
    if (sec === 'data') { sec = 'topic'; arg = 'data'; } // the Data world: the same screen as a topic, with its own place in the hub
    if (sec === 'topic') {
      const back = arg === 'data' ? 'words' : 'words/topics';
      const fav = arg === 'favorites';
      const c = fav ? { icon: '⭐', he: 'מועדפים' } : catOf(arg);
      if (!c) return SCREENS.words('topics');
      const all = ET.byNewest(fav ? ET.favorites('words') : ET.wordsOf(arg));
      const shown = RT.topicShown && RT.topicShown.id === arg ? RT.topicShown.n : 60;
      // same layout as the slang list: today's new words first, then all the others
      const fresh = all.filter(ET.isNewToday);
      const rest = all.filter((i) => !ET.isNewToday(i));
      if (!all.length) return `<div class="screen">${topbar(c.icon + ' ' + c.he, back)}${fav ? favEmpty('מילים') : `<div class="card empty"><p>${ET.hasPendingWords(arg) ? 'המילים החדשות בהכנה ויופיעו בקרוב.' : 'כל המילים בנושא הזה כבר מוכרות לך 🎉 מילים חדשות יתווספו מחר.'}</p></div>`}</div>`;
      return `<div class="screen">${topbar(c.icon + ' ' + c.he, back, fav ? '' : countPill(all.length, 'מילה אחת', 'מילים'))}
        <button class="btn block" data-act="go" data-arg="${fav ? 'session/fav/words' : 'session/cat/' + arg}">${ic('play')} התחל כרטיסיות</button>
        ${fresh.length ? `<h3 class="group-h">נוספו היום</h3><div class="list">${fresh.map((it) => itemRow(it, newBadge(it))).join('')}</div>` : ''}
        ${rest.length ? `<div class="list">${rest.slice(0, shown).map((it) => itemRow(it)).join('')}</div>` : ''}
        ${rest.length > shown ? `<button class="btn ghost block" data-act="more-words" data-arg="${arg}">הצג עוד מילים</button>` : ''}</div>`;
    }
    if (sec === 'mine') {
      const list = ET.favorites('all').map((it) => ({ it, at: (S.items[it.id] || {}).savedAt || (S.items[it.id] || {}).seen || 0 })).sort((x, y) => y.at - x.at).map((x) => x.it);
      if (!list.length) return `<div class="screen">${topbar('⭐ המילים שלי', 'words')}<div class="card empty"><div class="emo">⭐</div><h2>עוד לא שמרת מילים</h2><p>כל מילה שתשמרו בכוכבית, בכל חלקי לימוד מילים, וכל מילה שתשמרו מתוך כתבה, תופיע כאן.</p></div></div>`;
      return `<div class="screen">${topbar('⭐ המילים שלי', 'words', countPill(list.length, 'מילה אחת', 'מילים'))}
        <button class="btn block" data-act="go" data-arg="session/fav/all">${ic('play')} התחל כרטיסיות</button>
        <div class="sw-list">${list.map(mineCard).join('')}</div></div>`;
    }
    /* American slang (any level) and useful expressions (profile level): today's new ones first, then the rest */
    const isSlang = sec === 'slang';
    if (!isSlang && sec !== 'phrases') return SCREENS.words();
    const title = isSlang ? '😎 סלנג אמריקאי' : '💬 ביטויים שימושיים';
    const items = ET.byNewest(ET.sectionItems(sec));
    const fresh = items.filter(ET.isNewToday);
    const rest = items.filter((i) => !ET.isNewToday(i));
    if (!items.length) return `<div class="screen">${topbar(title, 'words')}<div class="card empty"><p>${isSlang ? 'כל הסלנג כבר מוכר לך 🎉' : 'ביטויים ברמה שלך יתווספו בעדכון הקרוב.'}</p></div></div>`;
    return `<div class="screen">${topbar(title, 'words', isSlang ? countPill(items.length, 'מילה אחת', 'מילים') : countPill(items.length, 'ביטוי אחד', 'ביטויים'))}
      <button class="btn block" data-act="go" data-arg="session/sec/${sec}">${ic('play')} התחל כרטיסיות</button>
      ${fresh.length ? `<h3 class="group-h">נוספו היום</h3><div class="list">${fresh.map((it) => itemRow(it, newBadge(it))).join('')}</div>` : ''}
      ${rest.length ? `<div class="list">${rest.map((it) => itemRow(it)).join('')}</div>` : ''}</div>`;
  };
  const mineCard = (it) => {
    const kind = it.type === 'expr' ? (ET.KINDS[it.kind] || {}).he : (it.pos && POS_HE[it.pos]) || '';
    const base = it.lemma && it.lemma.toLowerCase() !== it.t.toLowerCase() ? it.lemma : '';
    const art = it.art && ET.Articles.meta(it.art);
    return `<article class="card sw-card">
      <div class="sw-top"><button class="sw-term" lang="en" dir="ltr" data-act="item" data-arg="${esc(it.id)}">${esc(it.t)}</button>${speakBtn(it.t, it.id, '', 'sm')}<span class="grow"></span>
        <button class="icon-btn flat" data-act="unsave" data-arg="${esc(it.id)}" aria-label="הסרה מהמילים שלי">${ic('trash')}</button></div>
      <div class="sw-he">${it.he ? esc(it.he) : '<span class="muted">אין עדיין פירוש</span>'}</div>
      ${kind || base ? `<div class="sw-meta">${esc(kind)}${kind && base ? ' · ' : ''}${base ? `מתוך <span lang="en">${esc(base)}</span>` : ''}</div>` : ''}
      ${it.ex ? `<p class="sw-sent" dir="ltr" lang="en">${highlight(it.ex, it.t)}</p>` : ''}
      ${art ? `<button class="link small sw-link" data-act="go" data-arg="article/${esc(it.art)}">לכתבה ←</button>` : ''}
    </article>`;
  };



  /* ---------- flashcards ---------- */
  const exprDetails = (it) => `<dl class="kv">
      <dt>משמעות בפועל</dt><dd>${esc(it.real)}</dd>
      ${it.lit ? `<dt>מילולית</dt><dd>${esc(it.lit)}</dd>` : ''}
      ${it.ctx ? `<dt>הקשר שימוש</dt><dd>${esc(it.ctx)}</dd>` : ''}
      <dt>רשמיות</dt><dd>${FORMAL[it.formal] || ''}</dd>
      <dt>אזור</dt><dd>${esc(it.region)}</dd>
      <dt>נפוצות</dt><dd>${FREQ[it.freq] || ''}</dd></dl>`;
  const exSource = (it) => (it.src === 't' ? '<div class="ex-src">משפט לדוגמה · Tatoeba</div>' : it.src && it.src.s ? `<div class="ex-src">מתוך כתבה ב־<a href="${esc(it.src.u)}" target="_blank" rel="noopener">${esc(it.src.s)}</a>, ${esc(fmtDate(it.src.d))}</div>` : '');
  // the Hebrew translation of an example sentence shows only after a tap on "תרגום המשפט" (hidden again for the next word)
  const exTr = (id, he) => (!he ? '' : RT.exTr === id
    ? `<div class="tw-tr">${esc(he)}</div><button class="tr-btn" data-act="ex-tr" data-arg="${esc(id)}">הסתרת התרגום</button>`
    : `<button class="tr-btn" data-act="ex-tr" data-arg="${esc(id)}">🌐 תרגום המשפט</button>`);
  const exampleBox = (it) => (it.ex ? `<div class="example"><div class="row"><div class="en-line grow">${esc(it.ex)}</div>${speakBtn(it.ex, it.id, '', 'sm')}</div>${exTr(it.id, it.exHe)}${exSource(it)}</div>` : '');
  const flashcard = (it, rev) => {
    const r = ET.rec(it.id) || {};
    return `<article class="flash" ${rev ? '' : 'data-act="reveal"'}>
      <div class="top"><div class="row wrap" style="gap:6px">${lvlBadge(it.lvl)}${it.type === 'expr' ? `<span class="badge sun">${ET.KINDS[it.kind].he}</span>` : it.pos ? `<span class="badge">${ET.POS[it.pos] || ''}</span>` : ''}</div>
        <button class="icon-btn flat ${r.saved ? 'active' : ''}" data-act="save" data-arg="${esc(it.id)}" aria-label="${r.saved ? 'הסרה מהשמורים' : 'שמירה למילים שלי'}">${r.saved ? icFill('star') : ic('star')}</button></div>
      <div class="emoji" aria-hidden="true">${it.emoji || ''}</div>
      <div class="term">${esc(it.t)}</div>
      ${it.ipa ? `<div class="ipa">${esc(it.ipa)}</div>` : ''}
      <div class="speak-row">${speakBtn(it.t, it.id, 'השמע')}<button class="speak" data-act="say-slow" data-arg="${esc(it.t)}" data-id="${esc(it.id)}">🐢 לאט</button></div>
      ${rev ? `<div class="reveal"><div class="translation">${esc(it.he)}</div>${it.type === 'expr' ? exprDetails(it) : ''}${exampleBox(it)}
        <button class="link small" data-act="report" data-arg="${esc(it.id)}" style="justify-self:center">${'דיווח על טעות'}</button></div>` : '<p class="small muted" style="text-align:center;margin-top:auto">נסו להיזכר בתרגום, ואז לחצו על הכרטיס</p>'}
    </article>`;
  };
  SCREENS.session = (kind, arg = '') => {
    if (!ET.Vocab.ready) { ET.Vocab.load().then(() => { if (parse().name === 'session') render(); }); return '<div class="screen no-tabs"><div class="card empty" style="margin-top:40px"><p>טוען מילים…</p></div></div>'; }
    const key = kind + '/' + arg;
    if (!RT.session || RT.session.key !== key) {
      const r = S.resume;
      RT.session = r && r.key === key && r.i < r.ids.length
        ? { key, kind, arg, ids: r.ids.filter((id) => ET.item(id)), i: r.i, revealed: false, res: r.res || { 5: 0, 1: 0 } }
        : { key, kind, arg, ids: ET.buildSession(kind, arg), i: 0, revealed: false, res: { 5: 0, 1: 0 } };
    }
    const s = RT.session;
    const close = `<button class="icon-btn" data-act="exit-session" aria-label="סגירה">${ic('x')}</button>`;
    const browse = ['cat', 'sec', 'fav'].includes(s.kind); // Words-tab cards: previous / next, no grading
    if (!s.ids.length) {
      return `<div class="screen no-tabs"><header class="topbar">${close}<h1>${kind === 'review' ? 'חזרה' : 'כרטיסיות'}</h1></header><div class="empty card"><div class="emo">${kind === 'review' ? '🎉' : '📭'}</div><h2>${kind === 'review' ? 'אין מילים לחזרה כרגע' : 'אין כאן כרטיסיות כרגע'}</h2><p>${kind === 'review' ? 'כל הכבוד! המערכת תזכיר לך כשיגיע הזמן לחזור על מילים.' : 'נסו נושא אחר.'}</p><button class="btn" data-act="go" data-arg="words">ללימוד מילים</button></div></div>`;
    }
    if (s.i >= s.ids.length) {
      if (S.resume && S.resume.key === key) { S.resume = null; ET.save(); }
      RT.lastSessionIds = s.ids.slice();
      return `<div class="screen no-tabs"><header class="topbar">${close}<h1>סיימת סבב</h1></header>
        <div class="card result"><div class="big-emoji">🎉</div><h1>כל הכבוד!</h1><p class="muted">עברת על ${s.ids.length} כרטיסיות.${browse ? '' : ' המערכת תחזיר אליך כל מילה בדיוק בזמן הנכון.'}</p>
          ${browse ? '' : `<div class="grid2" style="width:100%">${stat(s.res[5], 'הכרתי')}${stat(s.res[1], 'לא הכרתי')}</div>`}</div>
        <button class="btn block" data-act="go" data-arg="quiz/session">${ic('quiz')} בחן את עצמי על המילים האלה</button>
        <button class="btn ghost block" data-act="restart-session">עוד סבב</button>
        <button class="link" data-act="go" data-arg="game/match" style="justify-self:center">או משחק התאמה קצר 🧩</button></div>`;
    }
    const it = ET.item(s.ids[s.i]);
    if (!it) { s.i++; return SCREENS.session(kind, arg); }
    if (!ET.rec(it.id) || !(ET.rec(it.id).p & 1)) ET.mark(it.id, 'exposed');
    return `<div class="screen no-tabs">
      <header class="topbar">${close}${browse ? `<button class="tw-trash" data-act="trash-card" aria-label="מחיקה לתמיד">${ic('trash')}</button>` : ''}<div class="progress-top grow"><div class="bar"><i style="width:${(s.i / s.ids.length) * 100}%"></i></div><span class="small muted tnum">${s.i + 1}/${s.ids.length}</span></div></header>
      ${flashcard(it, s.revealed)}
      ${s.revealed ? '' : '<button class="btn soft block" data-act="reveal">הצג תרגום</button>'}
      ${browse ? `<div class="tw-nav"><button class="btn ghost" data-act="card-next">הבא</button><button class="btn ghost" data-act="card-prev" ${s.i <= 0 ? 'disabled' : ''}>הקודם</button></div>`
        : `<div class="grade two">
        <button class="g-bad" data-act="grade" data-arg="1">לא הכרתי<small>${ET.preview(it.id, 1)}</small></button>
        <button class="g-good" data-act="grade" data-arg="5">הכרתי ✓<small>${ET.preview(it.id, 5)}</small></button>
      </div>`}</div>`;
  };
  const sessionExitPath = () => { const s = RT.session; if (!s) return 'home'; return s.kind === 'cat' ? (s.arg === 'data' ? 'words/data' : 'words/topic/' + s.arg) : s.kind === 'fav' ? (s.arg === 'words' ? 'words/topic/favorites' : 'words/' + s.arg + '/favorites') : s.kind === 'sec' ? 'words/' + s.arg : s.kind === 'list' ? 'mywords' : 'home'; };
  /* ---------- my words ---------- */
  const MY_TABS = [['all', 'הכול'], ['new', 'חדשות'], ['hard', 'קשות'], ['known', 'אני יודע'], ['saved', 'שמורות'], ['due', 'לחזרה']];
  SCREENS.mywords = () => {
    const ids = ET.myList(RT.myTab);
    const list = ids.map(ET.item).filter(Boolean).sort((a, b) => ((ET.rec(b.id) || {}).last || 0) - ((ET.rec(a.id) || {}).last || 0));
    return `<div class="screen">${topbar('המילים שלי', 'words')}
      <div class="chips">${MY_TABS.map(([id, he]) => `<button class="chip ${RT.myTab === id ? 'on' : ''}" data-act="my-tab" data-arg="${id}">${he} <span class="tnum" style="opacity:.7">${ET.myList(id).length}</span></button>`).join('')}</div>
      ${list.length ? `<button class="btn block" data-act="go" data-arg="session/list/${RT.myTab}">${ic('play')} תרגל את הרשימה</button><div class="list">${list.map((it) => itemRow(it)).join('')}</div>`
        : `<div class="card empty"><div class="emo">🗂️</div><h2>הרשימה ריקה</h2><p>מילים יופיעו כאן כשתלמדו כרטיסיות, או כשתשמרו מילים מכתבות ומהמילון.</p><button class="btn" data-act="go" data-arg="words">להתחיל ללמוד</button></div>`}</div>`;
  };

  /* ---------- dictionary ---------- */
  const DICT_F = [['all', 'הכול'], ['word', 'מילים'], ['slang', 'סלנג']];
  const dictResults = () => {
    const q = RT.dictQ.trim();
    if (!q) {
      const all = ET.ITEMS.filter((i) => RT.dictF === 'all' || (RT.dictF === 'word' ? i.type === 'word' : i.kind === RT.dictF)).slice().sort((a, b) => a.t.localeCompare(b.t));
      return `<p class="small muted">כל הערכים במילון המקומי (${all.length}). אפשר לחפש גם בעברית.</p><div class="list">${all.slice(0, 80).map((it) => itemRow(it)).join('')}</div>`;
    }
    const res = ET.search(q, RT.dictF);
    if (!res.length) return `<div class="card empty"><div class="emo">🔎</div><p>לא מצאנו את "${esc(q)}" במילון המקומי.</p>${/^[a-z' -]+$/i.test(q) ? `<button class="btn soft small" data-act="say" data-arg="${esc(q)}">${ic('speaker')} להשמיע בכל זאת</button>` : ''}</div>`;
    return `<div class="list">${res.map((it) => (it.type === 'lex' ? `<button class="li" data-act="lex" data-arg="${esc(it.t)}"><span class="ico">📗</span><span class="main"><span class="t en" style="display:block">${esc(it.t)}</span><span class="s" style="display:block">${esc(it.he)}</span></span><span class="end"><span class="badge">מילון כללי</span></span></button>` : itemRow(it, it.type === 'expr' ? `<span class="badge sun">${ET.KINDS[it.kind].he}</span>` : ''))).join('')}</div>`;
  };
  SCREENS.dict = () => `<div class="screen">${topbar('מילון', 'words')}
    <div class="search">${ic('search')}<input class="input" id="dict-q" type="search" placeholder="חפשו באנגלית או בעברית" value="${esc(RT.dictQ)}" data-input="dict" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="חיפוש במילון"></div>
    <div class="chips">${DICT_F.map(([id, he]) => `<button class="chip ${RT.dictF === id ? 'on' : ''}" data-act="dict-filter" data-arg="${id}">${he}</button>`).join('')}</div>
    <div id="dict-res">${dictResults()}</div></div>`;

  /* =========================================================
     QUIZ
     ========================================================= */
  const distractors = (it, k) => {
    const pool = ET.ITEMS.filter((x) => x.id !== it.id && x.type === it.type && x.he !== it.he && x.t.toLowerCase() !== it.t.toLowerCase() && !x.id.startsWith('c:'));
    const same = ET.shuffle(pool.filter((x) => x.cat === it.cat));
    const other = ET.shuffle(pool.filter((x) => x.cat !== it.cat));
    const out = [];
    for (const x of [...same, ...other]) { if (out.length >= k) break; if (!out.some((o) => o.he === x.he || o.t === x.t)) out.push(x); }
    return out;
  };
  const blankOf = (it) => { if (!it.ex) return null; const re = new RegExp(`\\b${escRe(it.t)}\\b`, 'i'); return re.test(it.ex) ? it.ex.replace(re, '_____') : null; };
  const quizPool = (n) => {
    let pool = ET.myList('all').map(ET.item).filter((i) => i && !i.id.startsWith('c:'));
    if (pool.length < n) {
      const max = Math.min(5, ET.lvlIdx(S.profile.cefr) + 1);
      const extra = ET.ITEMS.filter((i) => !i.id.startsWith('c:') && ET.lvlIdx(i.lvl) <= max && !pool.includes(i));
      pool = pool.concat(ET.sample(extra, n - pool.length));
    }
    return ET.sample(pool, n);
  };
  const makeQ = (it, mode) => {
    const types = mode === 'listen' ? ['listen'] : it.type === 'expr' ? ['mc_en', 'mc_he', 'context', 'listen'] : ['mc_en', 'mc_he', 'fill', 'listen', 'write', 'picture'];
    let type = types[Math.floor(Math.random() * types.length)];
    if (type === 'fill' && !blankOf(it)) type = 'mc_en';
    if (type === 'write' && it.t.length > 14) type = 'mc_he';
    if (type === 'context' && !it.ex) type = 'mc_en';
    const opts = ET.shuffle([it, ...distractors(it, 3)]);
    const heAns = type === 'mc_en' || type === 'context';
    return { type, id: it.id, options: type === 'write' ? null : opts.map((x) => (heAns ? x.he : x.t)), answer: heAns ? it.he : it.t, picked: null, ok: null };
  };
  const Q_LABEL = { mc_en: 'מה התרגום?', mc_he: 'איך אומרים באנגלית?', fill: 'השלימו את המשפט', listen: 'הקשיבו ובחרו את מה ששמעתם', write: 'כתבו באנגלית', picture: 'מה רואים בתמונה?', context: 'מה המשמעות בהקשר הזה?' };
  SCREENS.quiz = (mode = 'mixed') => {
    if (!RT.quiz || RT.quiz.mode !== mode || RT.quiz.restart) RT.quiz = { mode, qs: (mode === 'session' && RT.lastSessionIds ? ET.sample(RT.lastSessionIds.map(ET.item).filter(Boolean), 10) : quizPool(10)).map((it) => makeQ(it, mode === 'session' ? 'mixed' : mode)), i: 0, right: 0, done: false };
    const z = RT.quiz;
    const close = `<button class="icon-btn" data-act="quiz-exit" aria-label="סגירה">${ic('x')}</button>`;
    if (z.i >= z.qs.length) {
      if (!z.done) { z.done = true; S.stats.quizzes++; S.stats.qRight += z.right; S.stats.qTotal += z.qs.length; if (mode === 'listen') S.stats.games++; ET.activity(); }
      const pct = Math.round((z.right / z.qs.length) * 100);
      return `<div class="screen no-tabs"><header class="topbar">${close}<h1>תוצאות</h1></header>
        <div class="card result"><div class="score tnum">${pct}%</div><h2>${pct >= 80 ? 'מצוין! 🏆' : pct >= 50 ? 'יפה מאוד! 💪' : 'ממשיכים להתאמן 🌱'}</h2><p class="muted">ענית נכון על ${z.right} מתוך ${z.qs.length} שאלות. מילים שטעית בהן נוספו לחזרה.</p></div>
        <button class="btn block" data-act="quiz-again">מבחן נוסף</button><button class="btn ghost block" data-act="quiz-exit">סיום</button></div>`;
    }
    const q = z.qs[z.i];
    const it = ET.item(q.id);
    let prompt = '';
    if (q.type === 'mc_en') prompt = `<div class="row" style="justify-content:space-between"><div class="q-prompt en">${esc(it.t)}</div>${speakBtn(it.t, it.id)}</div>`;
    else if (q.type === 'mc_he') prompt = `<div class="q-prompt">${esc(it.he)}</div>`;
    else if (q.type === 'fill') prompt = `<div class="q-prompt en" style="font-size:1.15rem">${esc(blankOf(it))}</div><div class="small muted">${esc(it.exHe)}</div>`;
    else if (q.type === 'listen') prompt = `<div style="display:grid;place-items:center"><button class="btn" data-act="say" data-arg="${esc(it.t)}" data-id="${esc(it.id)}">${ic('speaker')} השמע שוב</button></div>`;
    else if (q.type === 'write') prompt = `<div class="row"><span style="font-size:2.2rem">${it.emoji || ''}</span><div class="q-prompt">${esc(it.he)}</div></div>`;
    else if (q.type === 'picture') prompt = `<div class="big-emoji">${it.emoji}</div>`;
    else if (q.type === 'context') prompt = `<div class="example"><div class="en-line">${esc(it.ex).replace(new RegExp(escRe(esc(it.t)), 'i'), (m) => `<mark style="background:var(--sun-soft);color:inherit;border-radius:4px;padding:0 3px">${m}</mark>`)}</div></div><div class="q-prompt en" style="font-size:1.1rem">${esc(it.t)}</div>`;
    const answered = q.picked !== null;
    const isHeOpt = q.type === 'mc_en' || q.type === 'context';
    const options = q.options ? `<div class="${isHeOpt ? 'options' : 'opts-grid'}">${q.options.map((o) => {
      const cls = answered ? (o === q.answer ? 'right' : o === q.picked ? 'wrong' : '') : '';
      return `<button class="opt ${cls}" data-act="answer" data-arg="${esc(o)}" ${answered ? 'disabled' : ''}><span class="${isHeOpt ? '' : 'en'}">${esc(o)}</span></button>`;
    }).join('')}</div>`
      : `<form data-form="write" class="stack"><input class="input" id="write-in" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Type in English" ${answered ? 'disabled' : ''} aria-label="תשובה באנגלית"><button class="btn block" ${answered ? 'disabled' : ''}>בדיקה</button></form>`;
    const fb = answered ? `<div class="feedback ${q.ok ? 'ok' : 'no'}">${q.ok ? 'נכון! ✓' : `לא בדיוק. התשובה הנכונה: <span class="en">${esc(q.answer)}</span>`}${q.type !== 'mc_en' && q.type !== 'context' ? ` · ${esc(it.he)}` : ''}</div><button class="btn block" data-act="next-q">${z.i + 1 < z.qs.length ? 'לשאלה הבאה' : 'לתוצאות'}</button>` : '';
    if (q.type === 'listen' && !answered && !q.played) { q.played = true; RT.after = () => Speech.speak(it.t); }
    return `<div class="screen no-tabs">
      <header class="topbar">${close}${browse ? `<button class="tw-trash" data-act="trash-card" aria-label="מחיקה לתמיד">${ic('trash')}</button>` : ''}<div class="progress-top grow"><div class="bar"><i style="width:${(z.i / z.qs.length) * 100}%"></i></div><span class="small muted tnum">${z.i + 1}/${z.qs.length}</span></div></header>
      <div class="q-card"><div class="q-type">${Q_LABEL[q.type]}</div>${prompt}${options}</div>${fb}</div>`;
  };
  const answerQ = (val) => {
    const z = RT.quiz; const q = z.qs[z.i]; if (!q || q.picked !== null) return;
    q.picked = val;
    q.ok = ET.norm(val).replace(/^to /, '') === ET.norm(q.answer).replace(/^to /, '');
    if (q.ok) { z.right++; if (ET.rec(q.id)) ET.mark(q.id, 'understood'); } else ET.grade(q.id, 1);
    ET.activity();
    render();
  };

  /* =========================================================
     GAMES
     ========================================================= */
  SCREENS.games = () => `<div class="screen">${topbar('משחקים', 'words')}
    <div class="tiles">
      <button class="tile" data-act="go" data-arg="game/match"><span class="emo">🧩</span><span class="name">התאמת זוגות</span><span class="sub">Word Match: חברו מילה לתרגום</span></button>
      <button class="tile" data-act="go" data-arg="game/guess"><span class="emo">🔤</span><span class="name">Guess the Word</span><span class="sub">בנו את המילה מהאותיות</span></button>
      <button class="tile" data-act="go" data-arg="game/speed"><span class="emo">⚡</span><span class="name">Speed Challenge</span><span class="sub">כמה תספיקו ב־60 שניות?${S.stats.bestSpeed ? ` שיא: ${S.stats.bestSpeed}` : ''}</span></button>
      <button class="tile" data-act="go" data-arg="quiz/listen"><span class="emo">🎧</span><span class="name">Listening Challenge</span><span class="sub">שומעים ומזהים</span></button>
    </div></div>`;
  const newGame = (id) => {
    if (id === 'match') { const items = quizPool(6).filter((i) => i.he.length < 28); return { id, items, he: ET.shuffle(items.map((i) => i.id)), en: ET.shuffle(items.map((i) => i.id)), selHe: null, selEn: null, done: [], errors: 0, err: null, t0: Date.now() }; }
    if (id === 'guess') {
      const pool = ET.ITEMS.filter((i) => i.type === 'word' && /^[a-z]{3,9}$/.test(i.t) && ET.lvlIdx(i.lvl) <= Math.min(5, ET.lvlIdx(S.profile.cefr) + 1));
      const items = ET.sample(pool, 8);
      return { id, items, i: 0, score: 0, picked: [], letters: ET.shuffle(items[0].t.split('')), wrong: false };
    }
    if (id === 'speed') return { id, end: 0, score: 0, q: null, started: false, over: false };
    return null;
  };
  SCREENS.game = (id) => {
    if (!RT.game || RT.game.id !== id) RT.game = newGame(id);
    const g = RT.game;
    if (!g) return SCREENS.games();
    const close = `<button class="icon-btn" data-act="game-exit" aria-label="סגירה">${ic('x')}</button>`;
    const again = `<button class="btn block" data-act="game-again">שחקו שוב</button><button class="btn ghost block" data-act="game-exit">חזרה למשחקים</button>`;
    if (id === 'match') {
      if (g.done.length === g.items.length) {
        if (!g.fin) { g.fin = Math.round((Date.now() - g.t0) / 1000); S.stats.games++; ET.activity(); }
        return `<div class="screen no-tabs"><header class="topbar">${close}<h1>התאמת זוגות</h1></header><div class="card result"><div class="big-emoji">🧩</div><h2>כל הזוגות הותאמו!</h2><p class="muted tnum">זמן: ${g.fin} שניות · טעויות: ${g.errors}</p></div>${again}</div>`;
      }
      const tile = (side, idd) => { const it = ET.item(idd); const done = g.done.includes(idd); const sel = (side === 'he' ? g.selHe : g.selEn) === idd; const err = g.err && g.err[side] === idd; return `<button class="mt ${done ? 'done' : ''} ${sel ? 'sel' : ''} ${err ? 'err' : ''} ${side === 'en' ? 'en' : ''}" data-act="m-pick" data-arg="${side}|${esc(idd)}">${esc(side === 'he' ? it.he : it.t)}</button>`; };
      return `<div class="screen no-tabs"><header class="topbar">${close}<h1>התאמת זוגות</h1><span class="badge tnum">${g.done.length}/${g.items.length}</span></header>
        <p class="muted">בחרו מילה בעברית ואת התרגום שלה באנגלית.</p>
        <div class="match"><div class="col">${g.he.map((x) => tile('he', x)).join('')}</div><div class="col">${g.en.map((x) => tile('en', x)).join('')}</div></div></div>`;
    }
    if (id === 'guess') {
      if (g.i >= g.items.length) {
        if (!g.fin) { g.fin = true; S.stats.games++; ET.activity(); }
        return `<div class="screen no-tabs"><header class="topbar">${close}<h1>Guess the Word</h1></header><div class="card result"><div class="score tnum">${g.score}/${g.items.length}</div><h2>${g.score >= 6 ? 'אלופים! 🏆' : 'יפה! ממשיכים 💪'}</h2></div>${again}</div>`;
      }
      const it = g.items[g.i];
      const typed = g.picked.map((k) => g.letters[k]);
      return `<div class="screen no-tabs"><header class="topbar">${close}<h1>Guess the Word</h1><span class="badge tnum">${g.i + 1}/${g.items.length}</span></header>
        <div class="q-card"><div class="big-emoji">${it.emoji}</div><div class="q-prompt" style="text-align:center">${esc(it.he)}</div>
          <div class="answer-slots" aria-label="התשובה שלך">${it.t.split('').map((_, i) => `<span class="slot">${esc(typed[i] || '')}</span>`).join('')}</div>
          ${g.wrong ? '<div class="feedback no" style="text-align:center">לא נכון, נסו שוב</div>' : ''}
          <div class="letters">${g.letters.map((l, i) => `<button class="letter ${g.picked.includes(i) ? 'used' : ''}" data-act="g-letter" data-arg="${i}">${esc(l)}</button>`).join('')}</div>
          <div class="grid2"><button class="btn ghost" data-act="g-del">${ic('del')} מחק</button><button class="btn ghost" data-act="g-skip">דלג</button></div></div></div>`;
    }
    if (id === 'speed') {
      if (!g.started) return `<div class="screen no-tabs"><header class="topbar">${close}<h1>Speed Challenge</h1></header><div class="card result"><div class="big-emoji">⚡</div><h2>60 שניות. כמה מילים תתרגמו?</h2><p class="muted">${S.stats.bestSpeed ? `השיא שלך: ${S.stats.bestSpeed}` : 'בחרו את התרגום הנכון כמה שיותר מהר.'}</p></div><button class="btn block" data-act="speed-start">${ic('play')} התחל</button></div>`;
      if (g.over) {
        return `<div class="screen no-tabs"><header class="topbar">${close}<h1>Speed Challenge</h1></header><div class="card result"><div class="score tnum">${g.score}</div><h2>${g.newBest ? 'שיא חדש! 🏆' : 'נגמר הזמן!'}</h2><p class="muted">תשובות נכונות ב־60 שניות</p></div>${again}</div>`;
      }
      const it = ET.item(g.q.id);
      return `<div class="screen no-tabs"><header class="topbar">${close}<h1>Speed</h1><span class="timer tnum" id="timer">${Math.max(0, Math.ceil((g.end - Date.now()) / 1000))}</span><span class="badge good tnum">${g.score}</span></header>
        <div class="q-card"><div class="q-type">מה התרגום?</div><div class="q-prompt en" style="text-align:center;font-size:1.8rem">${esc(it.t)}</div>
        <div class="options">${g.q.options.map((o) => `<button class="opt ${g.flash && g.flash.v === o ? (g.flash.ok ? 'right' : 'wrong') : ''}" data-act="speed-answer" data-arg="${esc(o)}">${esc(o)}</button>`).join('')}</div></div></div>`;
    }
    return SCREENS.games();
  };
  const speedNext = () => { const g = RT.game; const it = quizPool(1)[0]; g.q = { id: it.id, options: ET.shuffle([it, ...distractors(it, 3)]).map((x) => x.he), answer: it.he }; g.flash = null; };
  let speedTimer = null;
  const speedTick = () => {
    const g = RT.game;
    if (!g || g.id !== 'speed' || !g.started || g.over) { clearInterval(speedTimer); return; }
    const left = Math.ceil((g.end - Date.now()) / 1000);
    const el = $('#timer'); if (el) el.textContent = Math.max(0, left);
    if (left <= 0) { g.over = true; clearInterval(speedTimer); S.stats.games++; if (g.score > S.stats.bestSpeed) { S.stats.bestSpeed = g.score; g.newBest = true; } ET.activity(); if (parse().name === 'game') render(); }
  };

  /* =========================================================
     READING
     ========================================================= */
  /* Reading tab: the article library by topic (data/library/index.json: { articles: [{ id, title, cat, level }] }), level 4-9.
     For now it is the frame only: the library is empty until articles are added. */
  const LIB_CATS = [
    { id: 'business', he: 'עסקים ופוליטיקה', icon: '💼' }, { id: 'culture', he: 'תרבות וחברה', icon: '🎭' },
    { id: 'health', he: 'בריאות ואורח חיים', icon: '🍏' }, { id: 'science', he: 'מדע וטכנולוגיה', icon: '🔬' },
    { id: 'travel', he: 'טיולים וחוויות', icon: '✈️' }
  ];
  const LIB_LEVELS = [4, 5, 6, 7, 8, 9];
  // opened from the home screen (libarticle/<id>/home): Back returns home; otherwise to the article's topic list
  SCREENS.libarticle = (id, from) => {
    const back = from === 'home' ? 'home' : 'reading/' + (RT.libCat || 'business');
    if (!(S.libOpened || {})[id]) { S.libOpened = { ...(S.libOpened || {}), [id]: Date.now() }; ET.save(); }
    const st = RT.art && RT.art.id === id ? RT.art : (RT.art = { id, body: null, err: false, loading: false });
    if (!st.body && !st.err && !st.loading) {
      st.loading = true;
      ET.Library.body(id).then((b) => { st.body = { ...b, glossary: [] }; }).catch(() => { st.err = true; }).finally(() => { st.loading = false; if (parse().name === 'libarticle') render(); });
    }
    if (!st.body) return `<div class="screen">${topbar('קריאה', back)}${st.err ? '<div class="card empty"><div class="emo">📡</div><h2>הכתבה לא זמינה כרגע</h2><p>צריך חיבור לאינטרנט כדי לפתוח אותה בפעם הראשונה.</p></div>' : '<div class="card empty"><p>טוען את הכתבה…</p></div>'}</div>`;
    const a = st.body;
    const saved = ET.Library.isSaved(id);
    const c = LIB_CATS.find((x) => x.id === a.cat) || { icon: '', he: '' };
    let n = 0;
    const paras = a.paragraphs.map((p) => `<p>${splitSentences(p).map((s) => `<span class="sent" data-s="${n++}">${tokenize(s, [])}</span>`).join('')}</p>`).join('');
    return `<div class="screen lib-art">${topbar('', back, `<button class="icon-btn ${saved ? 'active' : ''}" data-act="lib-fav" data-arg="${esc(id)}" aria-label="${saved ? 'הסרה מהמועדפים' : 'שמירה במועדפים'}" aria-pressed="${saved}">${saved ? icFill('bookmark') : ic('bookmark')}</button>`)}
      <div class="src-line"><span>${c.icon} ${esc(c.he)} · רמה ${a.level}</span>${(ET.Library.meta(id) || {}).added ? `<span class="lib-date">נוספה ${ET.Library.meta(id).added.split('-').reverse().join('.')}</span>` : ''}</div>
      <h1 class="art-h" lang="en" dir="ltr" data-act="lib-title" role="button" tabindex="0">${esc(a.title)}</h1>
      ${st.titleOpen ? `<div class="he-title">${st.titleHe ? esc(st.titleHe) : st.titleErr ? 'אין כרגע תרגום (צריך אינטרנט)' : 'מתרגם…'}</div>` : ''}
      <article class="reader" lang="en">${paras}</article></div>`;
  };
  SCREENS.reading = (catArg) => {
    const L = ET.Library;
    if (!L.index && !L.loading) L.load().then(() => { if (parse().name === 'reading') soon(); });
    const cat = catArg || RT.libCat || 'business';
    RT.libCat = cat;
    const lvl = RT.libLevel || 'all';
    const tabs = [...LIB_CATS, { id: 'favorites', he: 'מועדפים', icon: '⭐' }];
    // how many articles each tab has (all levels; favourites = saved ones), counted every time the screen is drawn
    const tabCount = (id) => { const n = id === 'favorites' ? L.all().filter((a) => L.isSaved(a.id)).length : L.all().filter((a) => a.cat === id).length; return n ? `<span class="n">${n === 1 ? 'כתבה אחת' : n.toLocaleString('en-US') + ' כתבות'}</span>` : ''; };
    const all = cat === 'favorites' ? L.all().filter((a) => L.isSaved(a.id)).sort((x, y) => S.libSaved[y.id] - S.libSaved[x.id]) : L.all().filter((a) => a.cat === cat);
    // every list (topics and favourites, now and for articles added later) goes from the easiest level to the hardest
    const list = all.filter((a) => lvl === 'all' || a.level === lvl);
    list.sort((x, y) => x.level - y.level || x.title.localeCompare(y.title));
    const body = !L.index ? '<div class="card empty"><p>טוען כתבות…</p></div>'
      : list.length ? `<div class="stack">${list.map((a) => `<button class="card lib-row" data-act="go" data-arg="libarticle/${esc(a.id)}"><span class="lib-main"><span class="t" lang="en" dir="ltr">${esc(a.title)}</span>${S.libTitlesHe && a.titleHe ? `<span class="lib-he">${esc(a.titleHe)}</span>` : ''}</span>${L.isSaved(a.id) ? '<span class="lib-star">⭐</span>' : ''}<span class="badge lvl">רמה ${a.level}</span></button>`).join('')}</div>`
      : cat === 'favorites' ? '<div class="card empty"><div class="emo">⭐</div><p>עוד אין כתבות במועדפים</p></div>'
      : `<div class="card empty"><div class="emo">🗞️</div><p>אין כרגע כתבות ${lvl === 'all' ? 'בנושא הזה' : 'ברמה ' + lvl + ' בנושא הזה'}</p></div>`;
    return `<div class="screen">
      <header class="topbar read-head"><div class="grow"><h1>מה מעניין אותך היום?</h1></div>${RT.online ? '' : '<span class="offline-pill">לא מקוון</span>'}</header>
      <div class="lib-cats">${tabs.map((c) => `<button class="lib-cat ${c.id === cat ? 'on' : ''}" data-act="go" data-arg="reading/${c.id}"><span class="e">${c.icon}</span>${c.he}${tabCount(c.id)}</button>`).join('')}</div>
      <div class="lib-levels">${['all', ...LIB_LEVELS].map((l) => `<button class="chip ${l === lvl ? 'on' : ''}" data-act="lib-level" data-arg="${l}">${l === 'all' ? 'הכל' : l}</button>`).join('')}</div>
      ${list.length ? `<button class="lib-tr" data-act="lib-tr" role="switch" aria-checked="${!!S.libTitlesHe}"><span>🌐 תרגום לשמות הכתבות</span><span class="sw ${S.libTitlesHe ? 'on' : ''}"></span></button>` : ''}
      ${body}</div>`;
  };
  SCREENS.readingPaused = (catArg) => {
    const A = ET.Articles;
    if (!A.index && !A.failed && !A.loading) A.load().then(() => { if (parse().name === 'reading') soon(); });
    A.feedEnter();
    const cat = catArg === undefined ? RT.readCat || 'all' : catArg || 'all';
    RT.readCat = cat;
    const chip = (id, he) => `<button class="chip ${cat === id ? 'on' : ''}" data-act="go" data-arg="reading/${id}">${he}</button>`;
    const chips = `<div class="chips read-cats">${chip('all', 'הכל')}${D.READ_CATS.map((c) => chip(c.id, c.he)).join('')}</div>`;
    let body;
    if (cat === 'favorites') {
      const favs = Object.values(S.saved).filter((a) => a.display_title).sort((x, y) => (y.savedAt || 0) - (x.savedAt || 0));
      const fcat = RT.favCat || 'all';
      const shown = favs.filter((a) => fcat === 'all' || a.category === fcat);
      const cats = [...new Set(favs.map((a) => a.category))];
      body = favs.length
        ? `${cats.length > 1 && favs.length > 5 ? `<div class="chips subchips"><button class="chip ${fcat === 'all' ? 'on' : ''}" data-act="fav-cat" data-arg="all">הכל</button>${cats.map((c) => `<button class="chip ${fcat === c ? 'on' : ''}" data-act="fav-cat" data-arg="${c}">${readCat(c).he}</button>`).join('')}</div>` : ''}<div class="stack">${shown.map(articleRow).join('')}</div>`
        : '<div class="card empty"><div class="emo">🔖</div><h2>אין עדיין מועדפים</h2><p>לחצו על סימן השמירה בכתבה כדי לחזור אליה מאוחר יותר ולהמשיך מאותה נקודה.</p></div>';
    } else if (A.index) {
      const list = A.forUser(cat === 'all' ? undefined : cat);
      if (list.length) body = `<div class="stack">${list.slice(0, 60).map(articleRow).join('')}</div>`;
      else if (!A.forUser().length && A.all().length) body = `<div class="card empty"><div class="emo">✍️</div><h2>הכתבות נכתבות ברמה ${esc(S.profile.cefr)}</h2><p>כתבות הלימוד נכתבות לפי הרמה שלך. ${ET.LevelSync.connected() ? 'כתבות ברמה הזאת ייכתבו בדקות הקרובות.' : 'כדי שייכתבו כתבות ברמה הזאת, מחברים פעם אחת בפרופיל את "כתבות לפי הרמה שלך".'}</p></div>`;
      else if (!A.all().length) body = '<div class="card empty"><div class="emo">🗞️</div><h2>הכתבות הראשונות בדרך</h2><p>כתבות הלימוד נכתבות אוטומטית כל יום מתוך חדשות אמיתיות. הן יופיעו כאן אחרי העדכון הקרוב.</p></div>';
      else body = '<div class="card empty"><div class="emo">📭</div><p>אין כרגע כתבות חדשות בקטגוריה הזאת. כתבות מתווספות כל יום.</p></div>';
    } else if (A.failed) body = `<div class="card empty"><div class="emo">📡</div><h2>אין חיבור לאינטרנט</h2><p>כתבות חדשות ייטענו כשהחיבור יחזור. בינתיים אפשר לקרוא את המועדפים.</p><button class="btn" data-act="go" data-arg="reading/favorites">למועדפים</button></div>`;
    else body = '<div class="card empty"><p>טוען כתבות…</p></div>';
    return `<div class="screen">
      <header class="topbar read-head"><div class="grow"><h1>מה מעניין אותך היום?</h1></div>${RT.online ? '' : '<span class="offline-pill">לא מקוון</span>'}</header>
      <div class="read-tools"><button class="chip ${cat === 'favorites' ? 'on' : ''}" data-act="go" data-arg="reading/favorites">🔖 מועדפים</button></div>
      ${chips}${body}
      <p class="note">כתבות לימוד מקוריות באנגלית, שנכתבות כל יום על בסיס ידיעות אמיתיות ממקורות מוכרים (כמו BBC, The Guardian, NPR ו־CNBC), בדיוק ברמה שלך. המקורות מופיעים בסוף כל כתבה.</p></div>`;
  };

  /* "My words" saved while reading: the meaning in context, the sentence, and a way back to the article */
  SCREENS.savedwords = () => { location.hash = '#/words/mine'; return ''; }; // moved to the Words tab

  /* words & phrases inside the lesson: the lesson's own glossary first (meaning in context), then the offline dictionary */
  const POS_HE = { noun: 'שם עצם', verb: 'פועל', adjective: 'שם תואר', adverb: 'תואר הפועל', 'phrasal verb': 'פועל עם מילת יחס', idiom: 'ביטוי', compound: 'צירוף', name: 'שם פרטי', other: '' };
  const wordSpans = (seg) => seg.split(/([A-Za-z][A-Za-z'’]*(?:-[A-Za-z]+)*)/).map((part, i) => (i % 2 ? `<span class="w" data-act="word" data-arg="${esc(part)}">${esc(part)}</span>` : esc(part))).join('');
  const tokenize = (text, phrases) => {
    const ranges = [];
    for (const ph of phrases) {
      const re = new RegExp(`(^|[^A-Za-z'])(${escRe(ph)})(?=$|[^A-Za-z'])`, 'gi');
      let m;
      while ((m = re.exec(text))) {
        const st = m.index + m[1].length; const en = st + m[2].length;
        if (!ranges.some((r) => st < r.en && en > r.st)) ranges.push({ st, en });
      }
    }
    ranges.sort((a, b) => a.st - b.st);
    let out = ''; let pos = 0;
    for (const r of ranges) { out += wordSpans(text.slice(pos, r.st)); out += `<span class="ph" data-act="phrase" data-arg="${esc(text.slice(r.st, r.en))}">${esc(text.slice(r.st, r.en))}</span>`; pos = r.en; }
    return out + wordSpans(text.slice(pos));
  };
  const splitSentences = (text) => text.match(/[^.!?]+(?:[.!?]+["”’)\]]*\s*|$)/g) || [text];
  /* glossary entry for a clicked word: the longest entry that contains it and appears in the sentence */
  const glossFor = (word, sentence, phrase) => {
    const g = (RT.art && RT.art.body && RT.art.body.glossary) || [];
    const w = word.toLowerCase(); const s = (sentence || '').toLowerCase();
    if (phrase) { const p = phrase.toLowerCase(); return g.find((x) => x.text.toLowerCase() === p) || null; }
    const hits = g.filter((x) => { const t = x.text.toLowerCase(); return (t === w || (t.split(/\s+/).includes(w) && s.includes(t))); });
    return hits.sort((a, b) => b.text.length - a.text.length)[0] || null;
  };

  SCREENS.article = (id) => {
    Speech.article = id;
    const st = RT.art && RT.art.id === id ? RT.art : (RT.art = { id, body: null, err: false, loading: false });
    if (!st.body && !st.err && !st.loading) {
      st.loading = true;
      ET.Articles.body(id).then((b) => { st.body = b; ET.Articles.markOpened(id); }).catch(() => { st.err = true; }).finally(() => { st.loading = false; if (parse().name === 'article') render(); });
    }
    if (!st.body) {
      return `<div class="screen">${topbar('קריאה', 'reading')}${st.err ? '<div class="card empty"><div class="emo">📡</div><h2>הכתבה לא זמינה כרגע</h2><p>אין חיבור לאינטרנט והכתבה לא נשמרה במכשיר. כתבות במועדפים זמינות גם בלי אינטרנט.</p></div>' : '<div class="card empty"><p>טוען את הכתבה…</p></div>'}</div>`;
    }
    const a = st.body;
    if (!a.paragraphs || !a.display_title) return `<div class="screen">${topbar('קריאה', 'reading')}<div class="card empty"><p>הכתבה הזאת כבר לא זמינה.</p></div></div>`;
    const saved = ET.Articles.isSaved(id);
    const read = S.stats.articles[id];
    const pos = (S.readPos || {})[id] || 0;
    if (!st.restored) { st.restored = true; if (pos > 0.03 && pos < 0.97) RT.after = () => { const h = document.documentElement.scrollHeight - innerHeight; window.scrollTo(0, pos * h); toast('ממשיכים מאיפה שהפסקת 📖'); }; }
    const phrases = (a.glossary || []).map((g) => g.text).filter((t) => /\s/.test(t)).sort((x, y) => y.length - x.length);
    let n = 0;
    const paras = a.paragraphs.map((p) => `<p>${splitSentences(p).map((s) => `<span class="sent" data-s="${n++}">${tokenize(s, phrases)}</span>`).join('')}</p>`).join('');
    const srcNames = [...new Set(a.sources.map((s) => s.name))];
    return `<div class="screen">${topbar('', 'reading', `<button class="icon-btn ${saved ? 'active' : ''}" data-act="fav-article" data-arg="${esc(id)}" aria-label="${saved ? 'הסרה מהמועדפים' : 'שמירה למועדפים'}" aria-pressed="${saved}">${saved ? icFill('bookmark') : ic('bookmark')}</button>`)}
      ${a.image ? `<figure class="art-hero"><img src="${esc(a.image.url)}" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"><figcaption dir="ltr">${a.image.page ? `<a href="${esc(a.image.page)}" target="_blank" rel="noopener">${esc(a.image.credit)}</a>` : esc(a.image.credit)}</figcaption></figure>` : ''}
      <div class="src-line"><span>${readCat(a.category).icon} ${esc(readCat(a.category).he)} · ${a.reading_time} דק׳ קריאה · ${ago(a.published_at)}</span></div>
      <div><h1 class="art-h" lang="en" dir="ltr">${esc(a.display_title)}</h1>${a.display_title_he ? `<p class="art-he">${esc(a.display_title_he)}</p>` : ''}</div>
      <div class="player"><button class="play-btn" data-act="read-aloud" aria-label="${RT.reading ? 'עצירת ההקראה' : 'הקרא לי את הכתבה'}">${RT.reading ? ic('stop') : icFill('play')}</button><b class="small">${RT.reading ? 'מקריא…' : 'הקרא לי את הכתבה'}</b>
        <div class="seg" role="group" aria-label="מהירות הקראה">${[0.75, 1, 1.25, 1.5].map((r) => `<button class="${RT.rate === r ? 'on' : ''}" data-act="rate" data-arg="${r}">${r}x</button>`).join('')}</div></div>
      <p class="small muted">לחצו על מילה או על ביטוי מסומן כדי לראות את הפירוש בעברית לפי ההקשר ולשמוע הגייה.</p>
      <article class="reader" lang="en">${paras}</article>
      <div class="sources"><b>Based on reporting by ${esc(srcNames.join(', '))}</b>
        ${a.sources.map((s) => `<a href="${esc(s.url)}" target="_blank" rel="noopener" dir="ltr">${esc(s.name)}: ${esc(s.title)}</a>`).join('')}
        <span class="small muted">זו כתבת לימוד מקורית שנכתבה מהעובדות שדווחו. המקורות מוצגים לשקיפות, ואין צורך לפתוח אותם.</span></div>
      <button class="btn block ${read ? 'soft' : ''}" data-act="article-done">${read ? 'נקרא ✓' : 'סיימתי לקרוא'}</button></div>`;
  };
  const readAloud = (i = RT.readIdx || 0) => {
    const ss = document.querySelectorAll('.reader .sent');
    document.querySelectorAll('.reader .sent.cur').forEach((s) => s.classList.remove('cur'));
    if (!RT.reading || i >= ss.length) {
      if (i >= ss.length) RT.readIdx = 0;
      RT.reading = false;
      const b = $('[data-act="read-aloud"]'); if (b) { b.innerHTML = icFill('play'); b.nextElementSibling.textContent = 'הקרא לי את הכתבה'; }
      return;
    }
    RT.readIdx = i;
    ss[i].classList.add('cur');
    ss[i].scrollIntoView({ block: 'center', behavior: 'smooth' });
    const ok = Speech.speak(ss[i].textContent, { rate: RT.rate, onend: () => { if (RT.reading) readAloud(i + 1); } });
    if (!ok) { RT.reading = false; toast('ההקראה לא נתמכת בדפדפן הזה'); }
  };
  const sentenceOf = (el) => { const s = el.closest('.sent'); return s ? s.textContent.trim() : (el.closest('p') || el).textContent.trim(); };

  /* =========================================================
     PROFILE / STATS / STORAGE
     ========================================================= */
  const seg = (key, opts) => `<div class="seg full" role="group">${opts.map(([v, he]) => `<button class="${String(S.profile[key]) === String(v) ? 'on' : ''}" data-act="set" data-arg="${key}:${v}">${he}</button>`).join('')}</div>`;
  SCREENS.profile = () => {
    const p = S.profile;
    return `<div class="screen">${topbar('פרופיל')}
      <div class="card stack level-card">
        <div class="row between"><h2>רמת האנגלית שלי</h2><span class="badge lvl">${p.cefr}</span></div>
        <div class="seg full cefr-seg" role="group" aria-label="רמת האנגלית">${ET.LEVELS.map((l) => `<button class="${p.cefr === l ? 'on' : ''}" data-act="set-cefr" data-arg="${l}" lang="en">${l}</button>`).join('')}</div>
        <div class="cefr-info"><b>${p.cefr} · ${bandHe(p.cefr)}</b><p>${ET.CEFR_INFO[p.cefr] ? ET.CEFR_INFO[p.cefr].desc : ''}</p></div>
        <p class="small muted">הרמה קובעת את המילים, הביטויים, הכתבות והמבחנים בכל האפליקציה.</p>
        <button class="link small" data-act="go" data-arg="placement" style="justify-self:start">לא בטוחים? עשו מבחן רמה קצר</button></div>
      ${levelSyncCard()}
      <section class="section"><h2>לימוד</h2><div class="card stack">
        <div class="field"><label>יעד לימוד יומי (דקות)</label>${seg('dailyMin', [[5, '5'], [10, '10'], [15, '15'], [20, '20'], [30, '30']])}</div>
      </div></section>

      <section class="section"><h2>תצוגה</h2><div class="card stack"><div class="field"><label>ערכת נושא</label>${seg('theme', [['system', 'לפי המכשיר'], ['light', 'בהיר'], ['dark', 'כהה']])}</div></div></section>

      <section class="section"><h2>כללי</h2><div class="list">
        <div class="li"><span class="ico">${ic('bell')}</span><span class="main"><span class="t">תזכורת יומית</span><span class="s" style="display:block">תגיע בגרסה הבאה</span></span><span class="badge">בקרוב</span></div>
        ${li('download', 'הורדות ואחסון', 'תוכן Offline, גודל וניקוי Cache', 'storage')}
        ${li('flag', 'הדיווחים שלי', `${S.reports.length} דיווחים על טעויות`, 'reports')}
      </div></section>

      <section class="section"><h2>חשבון וסנכרון</h2><div class="card stack">
        <div class="row"><span class="ico" style="color:var(--accent)">${ic('cloud')}</span><div class="grow"><b>מצב אורח</b><div class="small muted">כל הנתונים נשמרים רק במכשיר הזה. התחברות (Apple, Google, אימייל) וסנכרון בין מכשירים יתווספו בגרסה הבאה. בינתיים אפשר לגבות לקובץ.</div></div></div>
        <div class="grid2"><button class="btn ghost" data-act="export">${ic('download')} ייצוא גיבוי</button><button class="btn ghost" data-act="import">ייבוא גיבוי</button></div>
        <input type="file" id="import-file" accept="application/json,.json" data-change="import" hidden>
      </div></section>

      <section class="section"><div class="card stack">
        ${RT.confirmReset ? `<p><b>למחוק את כל ההתקדמות?</b> הפעולה לא ניתנת לביטול.</p><div class="grid2"><button class="btn" style="background:var(--bad);color:#fff" data-act="reset-confirm">כן, למחוק</button><button class="btn ghost" data-act="reset-cancel">ביטול</button></div>`
          : `<button class="btn ghost block" style="color:var(--bad)" data-act="reset-ask">${ic('trash')} איפוס כל הנתונים</button>`}
      </div></section>
      <p class="small muted" style="text-align:center">גרסה 1.0 · חינמית לגמרי · בלי פרסומות ובלי מנויים</p></div>`;
  };

  /* level sync card: connects the app to the daily article writer, so articles are written at the level set here */
  const SYNC_ERR = {
    'bad-token': 'המפתח לא תקין או שפג תוקפו.',
    'no-permission': 'למפתח חסרות הרשאות. צריך לבחור את הפרויקט english-teacher, ולתת הרשאת Read and write ל־Variables ול־Actions.',
    offline: 'אין חיבור לאינטרנט. הרמה תישלח אוטומטית כשהחיבור יחזור.',
    'no-run': 'הרמה נשמרה, אבל הכתיבה לא הופעלה מיד (חסרה הרשאת Actions). הכתבות יגיעו בעדכון הקבוע הבא.',
    storage: 'לא הצלחנו לשמור את המפתח במכשיר.'
  };
  const levelSyncCard = () => {
    const st = ET.LevelSync.state();
    if (ET.LevelSync.connected()) {
      const ok = st.sent === S.profile.cefr;
      return `<div class="card stack">
        <div class="row"><span class="ico" style="color:var(--good)">${ic('cloud')}</span><div class="grow"><b>כתבות לפי הרמה שלך: מחובר</b>
          <div class="small muted">${ok ? `הכתבות נכתבות ברמה ${esc(st.sent)}. כששומרים רמה חדשה, כתבות ברמה הזאת מגיעות תוך כמה דקות.` : `הרמה ${esc(S.profile.cefr)} עוד לא נשלחה.`}</div></div></div>
        ${st.err && SYNC_ERR[st.err] ? `<p class="note">${SYNC_ERR[st.err]}</p>` : ''}
        <div class="grid2">${ok ? '' : `<button class="btn soft" data-act="sync-level">שליחה עכשיו</button>`}<button class="btn ghost" data-act="sync-off">ניתוק</button></div></div>`;
    }
    return `<div class="card stack">
      <div class="row"><span class="ico" style="color:var(--accent)">${ic('cloud')}</span><div class="grow"><b>כתבות לפי הרמה שלך</b>
        <div class="small muted">חיבור חד־פעמי, כדי שהכתבות היומיות ייכתבו תמיד ברמה שבחרת כאן.</div></div></div>
      ${RT.syncOpen ? `<ol class="steps small">
          <li>פותחים את <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">הדף ליצירת מפתח ב־GitHub</a>.</li>
          <li>בשדה Token name כותבים שם כלשהו, וב־Expiration בוחרים No expiration.</li>
          <li>בחלק Repository access בוחרים Only select repositories, ואז את english-teacher.</li>
          <li>בחלק Permissions לוחצים Add permissions, ומוסיפים Variables ו־Actions, שתיהן עם Read and write.</li>
          <li>לוחצים Generate token, מעתיקים את המפתח ומדביקים כאן.</li></ol>
        <p class="note">המפתח נשמר רק במכשיר הזה, לא נכלל בקובץ הגיבוי, ומאפשר רק לשנות את רמת הכתבות בפרויקט הזה.</p>
        <div class="field"><label for="gh-token">המפתח מ־GitHub</label><input class="input" id="gh-token" type="password" dir="ltr" autocomplete="off" placeholder="github_pat_…"></div>
        <button class="btn block" data-act="sync-connect" ${RT.syncBusy ? 'disabled' : ''}>${RT.syncBusy ? 'מתחבר…' : 'חיבור'}</button>`
        : `<button class="btn soft block" data-act="sync-open">לחיבור (פעם אחת, כ־2 דקות)</button>`}</div>`;
  };
  const syncLevel = () => {
    if (!ET.LevelSync.connected()) return;
    ET.LevelSync.push().then((r) => {
      if (r.ok && !r.same) toast(`כתבות ברמה ${S.profile.cefr} ייכתבו בדקות הקרובות`);
      if (parse().name === 'profile') render();
    });
  };

  const voiceOptions = () => {
    const list = Speech.list(S.profile.accent);
    const cur = S.profile.voiceName;
    return `<option value="" ${!cur ? 'selected' : ''}>אוטומטי: הקול הנשי הטבעי ביותר במכשיר</option>` + list.map((v) => `<option value="${esc(v.name)}" ${cur === v.name ? 'selected' : ''}>${esc(v.name.replace(/\s*\(.*?\)\s*/g, ' ').trim())}${/premium|enhanced|natural/i.test(v.name) ? ' ✨' : ''}</option>`).join('');
  };
  const DAYS_HE = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
  SCREENS.stats = () => {
    const st = S.stats;
    const week = [];
    for (let i = 6; i >= 0; i--) { const d = new Date(); d.setDate(d.getDate() - i); week.push({ d, m: Math.round(((S.days[ET.dayKey(d)] || {}).sec || 0) / 60) }); }
    const max = Math.max(5, ...week.map((w) => w.m));
    const pct = st.qTotal ? Math.round((st.qRight / st.qTotal) * 100) + '%' : '–';
    return `<div class="screen">${topbar('סטטיסטיקות', 'profile')}
      <div class="card stack"><div class="section-head"><h2>דקות לימוד השבוע</h2><span class="small muted tnum">${week.reduce((a, w) => a + w.m, 0)} דק׳</span></div>
        <div class="week">${week.map((w) => `<div class="d"><span class="small tnum">${w.m || ''}</span><div class="col-bar ${w.m ? '' : 'zero'}" style="height:${Math.max(4, (w.m / max) * 90)}px"></div><span class="lbl">${DAYS_HE[w.d.getDay()]}</span></div>`).join('')}</div></div>
      <div class="grid2">
        ${stat(ET.myList('all').length, 'מילים שנלמדו')}${stat(ET.myList('known').length, 'מילים שאני יודע')}
        ${stat(ET.myList('saved').length, 'מילים שמורות')}${stat(ET.myList('hard').length, 'מילים קשות')}
        ${stat(ET.totalMinutes(), 'דקות לימוד בסך הכול')}${stat(ET.streak() + ' 🔥', 'ימים ברצף (Streak)')}
        ${stat(st.bestStreak, 'שיא ימים ברצף')}${stat(Object.keys(st.articles || {}).length, 'כתבות שנקראו')}
        ${stat(st.quizzes, 'מבחנים')}${stat(pct, 'אחוז הצלחה במבחנים')}
      </div></div>`;
  };

  const sizeOf = (o) => new Blob([typeof o === 'string' ? o : JSON.stringify(o)]).size;
  const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB');
  SCREENS.storage = () => {
    const sw = 'serviceWorker' in navigator && navigator.serviceWorker.controller;
    const exprN = ET.ITEMS.filter((i) => i.type === 'expr').length;
    const packs = [['🗂️', 'כל הנושאים', `${D.CATEGORIES.length} נושאים · ${ET.ITEMS.filter((i) => i.type === 'word').length} מילים`, sizeOf(D.WORDS)],
      ['🔥', 'ביטויים וסלנג', `${exprN} ביטויים`, sizeOf(D.EXPRESSIONS)],
      ['📖', 'כתבות שמורות', `${Object.keys(S.saved).length} כתבות לקריאה בלי אינטרנט`, sizeOf(S.saved)],
      ['📗', 'מילון אנגלית־עברית', ET.DictionarySource.entries ? `${Object.keys(ET.DictionarySource.entries).length.toLocaleString('he-IL')} מילים · Wiktionary` : 'נטען בפתיחה הראשונה', ET.DictionarySource.entries ? 380000 : 0]];
    RT.after = () => {
      if (navigator.storage && navigator.storage.estimate) navigator.storage.estimate().then((e) => { const el = $('#st-size'); if (el) el.textContent = kb(e.usage || 0); }).catch(() => {});
    };
    return `<div class="screen">${topbar('הורדות ואחסון', 'profile')}
      <div class="card row"><span style="font-size:1.8rem">${sw ? '✅' : 'ℹ️'}</span><div class="grow"><b>${sw ? 'האפליקציה שמורה במכשיר' : 'שמירה למצב Offline'}</b><div class="small muted">${sw ? 'כל התוכן הורד ועובד גם בלי אינטרנט.' : 'התוכן נשמר אוטומטית בביקור הראשון. אם ההודעה לא מתחלפת, רעננו את הדף פעם אחת.'}</div></div></div>
      <div class="grid2">${stat('<span id="st-size">…</span>', 'נפח בשימוש במכשיר')}${stat(kb(sizeOf(S)), 'ההתקדמות שלך')}</div>
      <section class="section"><h2>תוכן זמין Offline</h2><div class="list">${packs.map(([e, t, s, n]) => `<div class="li"><span class="ico">${e}</span><span class="main"><span class="t">${t}</span><span class="s" style="display:block">${s} · ${kb(n)}</span></span><span class="badge good">שמור ✓</span></div>`).join('')}</div></section>
      <div class="card stack">
        <div class="row"><div class="grow"><b>הורדה אוטומטית ב־Wi‑Fi</b><div class="small muted">בודק ומוריד תכנים ועדכונים חדשים כשיש Wi‑Fi</div></div><label class="switch"><input type="checkbox" id="auto-wifi" data-change="autowifi" ${S.profile.autoWifi ? 'checked' : ''} aria-label="הורדה אוטומטית ב-Wi-Fi"><span></span></label></div>
        <button class="btn ghost block" data-act="check-update">${ic('refresh')} בדיקת עדכונים עכשיו</button>
        <button class="btn ghost block" data-act="clear-cache">${ic('trash')} ניקוי Cache והורדה מחדש</button>
      </div></div>`;
  };

  SCREENS.reports = () => `<div class="screen">${topbar('הדיווחים שלי', 'profile')}
    ${S.reports.length ? `<p class="note">הדיווחים נשמרים במכשיר. אפשר להעתיק אותם ולשלוח לנו. בגרסה הבאה הם יישלחו ישירות לצוות התוכן.</p>
      <button class="btn soft block" data-act="copy-reports">העתקת כל הדיווחים</button>
      <div class="list">${S.reports.map((r, i) => `<div class="li"><span class="ico">${ic('flag')}</span><span class="main"><span class="t"><span class="en">${esc(r.term)}</span> · ${esc(r.kind)}</span><span class="s" style="display:block">${esc(r.note || 'ללא הערה')} · ${new Date(r.at).toLocaleDateString('he-IL')}</span></span><button class="icon-btn flat" data-act="del-report" data-arg="${i}" aria-label="מחיקת דיווח">${ic('trash')}</button></div>`).join('')}</div>`
      : '<div class="card empty"><div class="emo">🙌</div><h2>אין דיווחים</h2><p>מצאתם טעות בתרגום, בהגייה או בדוגמה? לחצו על "דיווח על טעות" בכרטיס המילה.</p></div>'}</div>`;

  /* =========================================================
     SHEETS
     ========================================================= */
  const REPORT_KINDS = ['תרגום שגוי', 'משמעות שגויה', 'הגייה', 'סלנג מיושן', 'דוגמה לא נכונה', 'אחר'];
  // an expression split in the sentence ('take our health for granted'): mark each of its words
  const highlightPhrase = (sentence, phrase) => { const one = highlight(sentence, phrase); if (one !== esc(sentence)) return one; let out = esc(sentence); phrase.split(/\s+/).filter((w) => w.length > 2).forEach((w) => { out = out.replace(new RegExp(`\\b(${escRe(esc(w))})\\b`, 'i'), '<mark style="background:var(--accent-soft);color:inherit;border-radius:4px;padding:0 2px">$1</mark>'); }); return out; };
  const highlight = (sentence, word) => esc(sentence).replace(new RegExp(`\\b(${escRe(esc(word))})\\b`, 'i'), '<mark style="background:var(--accent-soft);color:inherit;border-radius:4px;padding:0 2px">$1</mark>');
  /* the word card (topic words, slang, useful expressions): big centred word, one tag, meaning, example */
  const REGISTER = { online: '📱 ברשתות', friends: '😎 בין חברים', daily: '🗣️ יומיומי', neutral: '👌 מתאים לכל מצב', work: '💼 בעבודה', formal: '🎩 רשמי' };
  const wordCard = (sh, it) => {
    const r = ET.rec(it.id) || {};
    const c = ET.Meanings.card(it) || {};
    const expr = it.type === 'expr';
    const tag = expr ? (REGISTER[c.f] ? `<span class="tw-fm ${c.f}">${REGISTER[c.f]}</span>` : '')
      : ((POS_HE[c.pos] || ET.POS[c.pos]) ? `<span class="tw-pos">${esc(POS_HE[c.pos] || ET.POS[c.pos])}</span>` : '');
    return `<div class="grab"></div>
        ${sheetTop(sh)}
        <div class="tw-word">
          <div class="tw-en ${it.t.length > 14 ? 'long' : ''}" lang="en" dir="ltr">${esc(it.t)}${speakBtn(it.t, it.id, '', 'sm tw-spk')}</div>
          <div class="tw-he">${esc(it.he)}</div>
          ${tag ? `<div class="tw-pills">${tag}</div>` : ''}
        </div>
        ${c.m ? `<div class="tw-box"><div class="tw-h">משמעות 📄</div><p>${esc(c.m)}</p></div>` : ''}
        ${c.ex ? `<div class="tw-box ex"><div class="tw-h">דוגמה במשפט 💬</div>
          <div class="tw-ex" lang="en" dir="ltr">${speakBtn(c.ex, it.id, '', 'sm tw-spk')}<span>${expr ? highlightPhrase(c.ex, it.t) : highlight(c.ex, it.t)}</span></div>
          ${exTr(it.id, c.exHe)}</div>` : ''}
        ${sheetGrade(sh, it)}
        <button class="btn tw-add ${r.saved ? 'soft' : ''}" data-act="save" data-arg="${esc(it.id)}">${r.saved ? 'נמצא במילים שלי ✓' : 'הוסף למילים שלי ⭐'}</button>
        <button class="link small tw-report" data-act="report" data-arg="${esc(it.id)}">דיווח על טעות ${ic('flag')}</button>`;
  };
  function sheetContent() {
    const sh = RT.sheet;
    if (sh.type === 'item') {
      const it = ET.item(sh.id);
      if (!it) return '';
      const r = ET.rec(it.id) || {};
      const ctx = sh.ctx || {};
      if ((ET.isTopicWord(it) || (it.type === 'expr' && (it.kind === 'slang' || it.kind === 'phrase'))) && !sh.ctx) return wordCard(sh, it);
      return `<div class="grab"></div>
        <div class="head"><div class="term">${esc(it.t)}</div>
          ${sh.list ? `<button class="icon-btn flat tw-trash" data-act="trash-item" aria-label="מחיקה לתמיד">${ic('trash')}</button>` : ''}<button class="icon-btn flat" data-act="close-sheet" aria-label="סגירה">${ic('x')}</button></div>
        <div class="row wrap" style="gap:6px">${it.ipa ? `<span class="muted en">${esc(it.ipa)}</span>` : ''}${it.lvl ? lvlBadge(it.lvl) : ''}${it.type === 'expr' ? `<span class="badge sun">${ET.KINDS[it.kind].he}</span>` : it.pos ? `<span class="badge">${ET.POS[it.pos] || ''}</span>` : ''}</div>
        <div class="row wrap">${speakBtn(it.t, it.id, 'השמע')}<button class="speak" data-act="say-slow" data-arg="${esc(it.t)}" data-id="${esc(it.id)}">🐢 לאט</button></div>
        <div class="translation" style="text-align:start">${it.emoji && it.type === 'word' ? it.emoji + ' ' : ''}${esc(it.he)}</div>
        ${ctx.phrase ? `<div class="ctx-box"><span class="lbl">משמעות בהקשר הזה</span><div>${esc(it.real || it.he)}</div>${it.lit ? `<div class="small muted">מילולית: ${esc(it.lit)}</div>` : ''}</div>` : ''}
        ${it.type === 'expr' && !ctx.phrase ? exprDetails(it) : ''}
        ${ctx.sentence ? `<div class="example"><div class="small muted">מתוך הטקסט</div><div class="en-line">${highlight(ctx.sentence, ctx.word || it.t)}</div>${sentTrHtml(sh)}</div>` : ''}
        ${exampleBox(it)}
        ${sheetGrade(sh, it)}
        <div class="grid2"><button class="btn ${r.saved ? 'soft' : ''}" data-act="save" data-arg="${esc(it.id)}">${r.saved ? 'נמצא במילים שלי ✓' : 'הוסף למילים שלי ⭐'}</button><button class="btn ghost" data-act="report" data-arg="${esc(it.id)}">${ic('flag')} דיווח על טעות</button></div>`;
    }
    if (sh.type === 'list-done') {
      return `<div class="grab"></div><div class="list-done"><div class="big-emoji">🎉</div><h2>סיימת את הרשימה</h2><p class="muted">עברת על כל המילים כאן.</p></div>
        <button class="btn block" data-act="close-sheet">חזרה לרשימה</button>`;
    }
    if (sh.type === 'pop') {
      const g = sh.gloss;
      const lk = ET.lookup(sh.phrase || sh.word);
      const it = lk.item;
      const label = sh.phrase || sh.word;
      const he = g ? g.he : lk.he || sh.wordTr;
      const lemma = g ? g.lemma : lk.t;
      const isName = g && (g.name || g.pos === 'name') && /^[A-Z]/.test(label); // the model sometimes marks ordinary words as names
      const pos = g && !isName ? g.pos : '';
      const saved = ET.isArticleWordSaved(label) || !!sh.savedNow;
      return `<div class="pop-head"><div class="term">${esc(label)}</div>${it && it.ipa ? `<span class="muted small" dir="ltr">${esc(it.ipa)}</span>` : ''}<span class="grow"></span>
          ${speakBtn(label, it ? it.id : '', '', '')}
          <button class="icon-btn flat" data-act="close-sheet" aria-label="סגירה">${ic('x')}</button></div>
        <div class="pop-tr">${he ? esc(he) : `<span class="muted small">${ET.DictionarySource.entries ? (RT.online ? 'מחפש תרגום…' : 'אין תרגום למילה הזאת במילון המקומי') : 'טוען מילון…'}</span>`}${isName ? ' <span class="badge">שם פרטי</span>' : ''}</div>
        ${(lemma && lemma.toLowerCase() !== label.toLowerCase()) || (pos && POS_HE[pos]) ? `<div class="small muted">${lemma && lemma.toLowerCase() !== label.toLowerCase() ? `צורת הבסיס: <span class="en">${esc(lemma)}</span>` : ''}${pos && POS_HE[pos] ? `${lemma && lemma.toLowerCase() !== label.toLowerCase() ? ' · ' : ''}${POS_HE[pos]}` : ''}</div>` : ''}
        <div class="ctx-box"><span class="lbl">במשפט</span><div class="en-line" dir="ltr">${highlight(sh.sentence, label)}</div>${g ? '' : sentTrHtml(sh)}</div>
        <div class="row wrap">${speakBtn(sh.sentence, '', 'השמע משפט', 'sm')}<button class="speak sm" data-act="report-lex">${ic('flag')} דיווח</button></div>
        <button class="btn block ${saved ? 'soft' : ''}" data-act="save-pop" ${saved ? 'disabled' : ''}>${saved ? '✓ נמצא במילים שלי' : '⭐ הוסף למילים שלי'}</button>`;
    }
    if (sh.type === 'lex') {
      const lk = ET.lookup(sh.word);
      const gem = S.profile.ai === 'gemini' && S.profile.geminiKey && RT.online;
      return `<div class="grab"></div>
        <div class="head"><div class="term">${esc(sh.word)}</div><button class="icon-btn flat" data-act="close-sheet" aria-label="סגירה">${ic('x')}</button></div>
        <div class="row wrap">${speakBtn(sh.word, '', 'השמע')}<button class="speak" data-act="say-slow" data-arg="${esc(sh.word)}">🐢 לאט</button></div>
        <div class="translation" style="text-align:start">${lk.he ? esc(lk.he) : '<span class="muted" style="font-size:1rem">אין תרגום למילה הזאת במילון המקומי</span>'}</div>
        ${lk.he && lk.t.toLowerCase() !== sh.word.toLowerCase() ? `<div class="small muted">צורת הבסיס: <span class="en">${esc(lk.t)}</span></div>` : ''}
        ${sh.ai ? `<div class="ctx-box"><span class="lbl">הסבר לפי ההקשר (AI)</span><div>${esc(sh.ai)}</div></div>` : ''}
        ${sh.sentence ? `<div class="example"><div class="small muted">מתוך הטקסט</div><div class="en-line">${highlight(sh.sentence, sh.word)}</div>${speakBtn(sh.sentence, '', 'השמע משפט', 'sm')}</div>` : ''}
        <div class="grid2">${lk.he ? `<button class="btn" data-act="save-lex">⭐ הוסף למילים שלי</button>` : ''}${gem && !sh.ai ? `<button class="btn soft" data-act="ai-explain">${ic('sparkle')} הסבר לפי ההקשר</button>` : ''}<button class="btn ghost" data-act="report-lex">${ic('flag')} דיווח</button></div>`;
    }
    if (sh.type === 'report') {
      return `<div class="grab"></div><div class="head"><h2 style="flex:1">דיווח על טעות · <span class="en">${esc(sh.term)}</span></h2><button class="icon-btn flat" data-act="close-sheet" aria-label="סגירה">${ic('x')}</button></div>
        <div class="options">${REPORT_KINDS.map((k) => `<button class="opt ${sh.kind === k ? 'on' : ''}" data-act="report-kind" data-arg="${k}">${k}</button>`).join('')}</div>
        <div class="field"><label for="report-note">פרטים (לא חובה)</label><textarea class="input" id="report-note" placeholder="מה לא נכון? מה צריך להיות?"></textarea></div>
        <button class="btn block" data-act="send-report" ${sh.kind ? '' : 'disabled'}>שליחת דיווח</button>`;
    }
    return '';
  }
  function renderSheet(soft) {
    if (!RT.sheet) { sheetRoot.innerHTML = ''; RT.lastSheet = null; return; }
    const content = sheetContent();
    if (soft && RT.lastSheet === RT.sheet && RT.lastSheetHtml === content) return; // nothing changed in the open window
    const keepNote = $('#report-note') ? $('#report-note').value : '';
    const same = RT.lastSheet === RT.sheet;
    // moving between words of an open window: no slide-up and no backdrop fade (that was the flicker); the new card settles in place
    const swap = !same && !!RT.lastSheet;
    const move = swap ? (RT.swiped ? 'settle' : 'swap') : '';
    RT.swiped = false;
    const pop = RT.sheet.type === 'pop';
    const full = RT.sheet.type === 'item' || RT.sheet.type === 'list-done';
    sheetRoot.innerHTML = `<div class="backdrop ${pop ? 'clear' : ''}" data-act="close-sheet" ${same || swap ? 'style="animation:none"' : ''}></div><div class="sheet ${pop ? 'pop' : ''} ${full ? 'full' : ''} ${move}" role="dialog" aria-modal="${pop ? 'false' : 'true'}" ${same ? 'style="animation:none"' : ''}>${content}</div>`;
    if (keepNote && $('#report-note')) $('#report-note').value = keepNote;
    RT.lastSheet = RT.sheet;
    RT.lastSheetHtml = content;
  }
  const openItem = (id, ctx, list) => { RT.sheet = { type: 'item', id, ctx, list }; renderSheet(); };
  // in the Words tab a word window walks through the list it was opened from (same order as on screen)
  const sheetTop = (sh) => `<div class="tw-top"><button class="icon-btn flat" data-act="close-sheet" aria-label="סגירה">${ic('x')}</button>${sh.list || sh.home ? `<button class="tw-trash" data-act="trash-item" aria-label="מחיקה לתמיד">${ic('trash')}</button>` : ''}</div>`;
  const sheetGrade = (sh, it) => (sh.home ? '' : sh.list
    ? `<div class="tw-nav"><button class="btn ghost" data-act="sheet-next">הבא</button><button class="btn ghost" data-act="sheet-prev" ${sh.list.indexOf(it.id) <= 0 ? 'disabled' : ''}>הקודם</button></div>`
    : `<div class="grade two"><button class="g-bad" data-act="know-item" data-arg="${esc(it.id)}" data-q="1">לא הכרתי</button><button class="g-good" data-act="know-item" data-arg="${esc(it.id)}" data-q="5">הכרתי ✓</button></div>`);
  const toastUndo = (msg, act) => { const el = $('#toast'); el.classList.add('top'); el.innerHTML = `<span>${esc(msg)}</span><button class="toast-undo" data-act="${act}">בטל</button>`; el.hidden = false; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; clearTimeout(toastT); toastT = setTimeout(() => { el.hidden = true; }, 5000); };
  function sentTrHtml(sh) {
    if (sh.sentTr) return `<div>${esc(sh.sentTr)}</div><div class="small muted">תרגום אוטומטי של המשפט</div>`;
    if (sh.sentBusy) return '<div class="muted small">מתרגם את המשפט…</div>';
    if (!RT.online) return '<div class="muted small">תרגום המשפט זמין כשיש אינטרנט</div>';
    if (sh.sentErr) return '<button class="link small" data-act="tr-sentence">לא הצלחנו לתרגם את המשפט. לנסות שוב?</button>';
    return '';
  }
  /* fills the word window: offline dictionary first, then (online, free) word and sentence translation */
  async function popLookups(sh, force) {
    const word = sh.word || (sh.ctx && sh.ctx.word);
    const sentence = sh.sentence || (sh.ctx && sh.ctx.sentence);
    const refresh = () => { if (RT.sheet === sh) renderSheet(); };
    if (!ET.DictionarySource.entries) { await ET.DictionarySource.load(); refresh(); }
    if (sh.type === 'pop' && !ET.lookup(word).he && RT.online && !sh.wordTr) {
      try { sh.wordTr = await ET.TranslationProvider.translate(word); } catch (e) { /* stays empty */ }
      refresh();
    }
    if (sentence && RT.online && !sh.sentTr && (!sh.trTried || force)) {
      sh.trTried = true; sh.sentBusy = true; sh.sentErr = false; refresh();
      try { sh.sentTr = await ET.TranslationProvider.translate(sentence); } catch (e) { sh.sentErr = true; }
      sh.sentBusy = false; refresh();
    }
  }

  /* =========================================================
     ACTIONS
     ========================================================= */
  const say = (text, el, rate) => {
    if (!Speech.speak(text, { rate })) { toast('השמע לא נתמך בדפדפן הזה'); return; }
    if (el && el.dataset.id) ET.mark(el.dataset.id, 'heard');
  };
  const ACT = {
    go: (a) => go(a),
    say: (a, el) => say(a, el),
    'say-slow': (a, el) => say(a, el, 0.6),
    item: (a) => {
      const list = parse().name === 'words' ? [...new Set([...document.querySelectorAll('#app .screen [data-act="item"]')].map((e) => e.dataset.arg))] : null;
      openItem(a, undefined, list && list.includes(a) ? list : null);
      if (parse().name === 'home' && RT.sheet) { RT.sheet.home = true; renderSheet(); } // word / slang of the day: trash, no previous / next
    },
    'sheet-next': () => {
      const sh = RT.sheet; if (!sh || !sh.list) return;
      const i = sh.list.indexOf(sh.id);
      RT.sheet = i < sh.list.length - 1 ? { type: 'item', id: sh.list[i + 1], list: sh.list } : { type: 'list-done' };
      Speech.stop(); renderSheet();
    },
    'sheet-prev': () => {
      const sh = RT.sheet; if (!sh || !sh.list) return;
      const i = sh.list.indexOf(sh.id);
      if (i > 0) { RT.sheet = { type: 'item', id: sh.list[i - 1], list: sh.list }; Speech.stop(); renderSheet(); }
    },
    // trash: the word is removed for good (known), the next one opens; "undo" for a few seconds
    'trash-item': () => {
      const sh = RT.sheet; if (!sh) return;
      if (sh.home) {
        const id = sh.id, it = ET.item(id), d = ET.daily();
        RT.undo = { id, home: true, rec: S.items[id] ? JSON.parse(JSON.stringify(S.items[id])) : null, word: d.word, slang: d.slang };
        ET.grade(id, 5);
        const nd = ET.daily(); const next = it && it.type === 'expr' ? nd.slang : nd.word; // the next word / slang of the day, right away
        RT.sheet = next && next !== id ? { type: 'item', id: next, home: true } : null; Speech.stop(); renderSheet(); render();
        toastUndo(`${it ? it.t : 'המילה'} נמחקה ולא תוצג יותר`, 'undo-trash');
        return;
      }
      if (!sh.list) return;
      const id = sh.id, i = sh.list.indexOf(id), it = ET.item(id);
      RT.undo = { id, i, list: sh.list, rec: S.items[id] ? JSON.parse(JSON.stringify(S.items[id])) : null };
      ET.grade(id, 5);
      const list = sh.list.filter((x) => x !== id);
      RT.sheet = list.length ? (i < list.length ? { type: 'item', id: list[i], list } : { type: 'list-done' }) : { type: 'list-done' };
      Speech.stop(); render(); renderSheet();
      toastUndo(`${it ? it.t : 'המילה'} נמחקה ולא תוצג יותר`, 'undo-trash');
    },
    'undo-trash': () => {
      const u = RT.undo; if (!u) return;
      if (u.rec) S.items[u.id] = u.rec; else delete S.items[u.id];
      ET.save(); RT.undo = null;
      if (u.home) { const d = ET.daily(); d.word = u.word; d.slang = u.slang; ET.save(); $('#toast').hidden = true; if (RT.sheet) RT.sheet = { type: 'item', id: u.id, home: true }; render(); renderSheet(); return; }
      RT.sheet = { type: 'item', id: u.id, list: u.list };
      $('#toast').hidden = true; render(); renderSheet();
    },
    lex: (a) => { RT.sheet = { type: 'lex', word: a }; renderSheet(); },
    word: (a, el) => {
      const sentence = sentenceOf(el);
      document.querySelectorAll('.reader .w.sel').forEach((w) => w.classList.remove('sel'));
      el.classList.add('sel');
      const lk = ET.lookup(a);
      if (lk.item) ET.mark(lk.item.id, 'context');
      const gloss = glossFor(a, sentence);
      // a word that belongs to a multi-word expression opens the whole expression
      RT.sheet = gloss && /\s/.test(gloss.text) ? { type: 'pop', word: a, phrase: gloss.text, gloss, sentence } : { type: 'pop', word: a, gloss, sentence };
      renderSheet();
      popLookups(RT.sheet);
    },
    phrase: (a, el) => { const sentence = sentenceOf(el); RT.sheet = { type: 'pop', word: a, phrase: a, gloss: glossFor(a, sentence, a), sentence }; renderSheet(); popLookups(RT.sheet); },
    'close-sheet': () => { RT.sheet = null; document.querySelectorAll('.reader .w.sel').forEach((w) => w.classList.remove('sel')); renderSheet(); },
    save: (a) => { const on = ET.toggleSave(a); toast(on ? 'נוסף למילים שלי ⭐' : 'הוסר מהמילים שלי'); render(); },
    'save-pop': async () => {
      const sh = RT.sheet; if (!sh) return;
      const g = sh.gloss; const lk = ET.lookup(sh.phrase || sh.word);
      let he = (g && g.he) || lk.he || sh.wordTr || '';
      // every word can be saved: without a meaning yet, try the online translation; otherwise save it with the sentence only
      if (!he && RT.online) { try { he = await ET.TranslationProvider.translate(sh.phrase || sh.word) || ''; } catch (e) { /* save without */ } }
      const it = lk.item;
      const ok = ET.saveArticleWord({ word: sh.word, phrase: sh.phrase || '', lemma: g ? g.lemma : lk.t, part_of_speech: g ? g.pos : '', hebrew_meaning: he,
        context_sentence: sh.sentence, article_id: RT.art && RT.art.id, ipa: it && it.ipa ? it.ipa : '' });
      sh.savedNow = true; toast(ok ? 'נוסף למילים שלי ⭐' : 'המילה כבר נמצאת במילים שלי'); renderSheet();
    },
    unsave: (a) => { if ((S.items[a] || {}).saved) ET.toggleSave(a); toast('הוסר מהמילים שלי'); render(); },
    'fav-cat': (a) => { RT.favCat = a; render(); },
    'lib-title': async () => {
      const st = RT.art; if (!st || !st.body) return;
      st.titleOpen = !st.titleOpen; render();
      if (!st.titleOpen || st.titleHe) return;
      try { st.titleHe = await ET.TranslationProvider.translate(st.body.title); } catch (e) { st.titleErr = true; }
      if (!st.titleHe) st.titleErr = true;
      if (RT.art === st) render();
    },
    'ex-tr': (a) => { RT.exTr = RT.exTr === a ? null : a; render(); },
    'lib-fav': (a) => { const on = ET.Library.toggleSave(a); toast(on ? 'נשמר במועדפים ⭐' : 'הוסר מהמועדפים'); render(); },
    'lib-tr': () => { S.libTitlesHe = !S.libTitlesHe; ET.save(); render(); },
    'lib-level': (a) => { RT.libLevel = a === 'all' ? 'all' : +a; render(); },
    'know-item': (a, el) => { ET.grade(a, el.dataset.q === '5' ? 5 : 1); if (el.dataset.q === '5') { RT.sheet = null; toast('מעולה! המילה סומנה כמוכרת ולא תופיע שוב ✓'); } else toast('נוסף לחזרה 🔁'); render(); },
    report: (a) => { const it = ET.item(a); RT.sheet = { type: 'report', id: a, term: it ? it.t : a, kind: null }; renderSheet(); },
    'save-lex': () => {
      const sh = RT.sheet; if (!sh) return;
      const lk = ET.lookup(sh.word);
      const ok = ET.saveArticleWord({ word: sh.word, hebrew_meaning: lk.he || '', lemma: lk.t || '', context_sentence: sh.sentence || '' });
      toast(ok ? 'נוסף למילים שלי ⭐' : 'המילה כבר נמצאת במילים שלי');
    },
    'report-lex': () => { const w = RT.sheet.word; RT.sheet = { type: 'report', id: 'lex:' + w, term: w, kind: null }; renderSheet(); },
    'report-kind': (a) => { RT.sheet.kind = a; renderSheet(); },
    'send-report': () => {
      const sh = RT.sheet; if (!sh.kind) return;
      S.reports.unshift({ id: sh.id, term: sh.term, kind: sh.kind, note: ($('#report-note') || {}).value || '', at: Date.now() });
      ET.save(); RT.sheet = null; toast('הדיווח נשמר. תודה! 🙏'); render();
    },
    reveal: () => { const s = RT.session; if (!s) return; s.revealed = true; ET.mark(s.ids[s.i], 'understood'); render(); },
    grade: (a) => {
      const s = RT.session; if (!s) return;
      ET.grade(s.ids[s.i], +a); s.res[a] = (s.res[a] || 0) + 1; s.i++; s.revealed = false; Speech.stop();
      S.resume = s.i < s.ids.length && s.kind !== 'list' ? { key: s.key, kind: s.kind, arg: s.arg, ids: s.ids, i: s.i, res: s.res } : null;
      ET.save(); render(); window.scrollTo(0, 0);
    },
    'card-next': () => { const s = RT.session; if (!s) return; s.i++; s.revealed = false; Speech.stop(); S.resume = s.i < s.ids.length ? { key: s.key, kind: s.kind, arg: s.arg, ids: s.ids, i: s.i, res: s.res } : null; ET.save(); render(); window.scrollTo(0, 0); },
    'card-prev': () => { const s = RT.session; if (!s || s.i <= 0) return; s.i--; s.revealed = false; Speech.stop(); render(); window.scrollTo(0, 0); },
    'trash-card': () => {
      const s = RT.session; if (!s) return;
      const id = s.ids[s.i], it = ET.item(id);
      RT.undoCard = { id, i: s.i, rec: S.items[id] ? JSON.parse(JSON.stringify(S.items[id])) : null };
      ET.grade(id, 5); s.ids.splice(s.i, 1); s.revealed = false; Speech.stop(); ET.save(); render();
      toastUndo(`${it ? it.t : 'המילה'} נמחקה ולא תוצג יותר`, 'undo-card');
    },
    'undo-card': () => {
      const u = RT.undoCard, s = RT.session; if (!u || !s) return;
      if (u.rec) S.items[u.id] = u.rec; else delete S.items[u.id];
      s.ids.splice(u.i, 0, u.id); s.i = u.i; RT.undoCard = null; ET.save(); $('#toast').hidden = true; render();
    },
    'exit-session': () => { const p = sessionExitPath(); RT.session = null; go(p); },
    'restart-session': () => { RT.session = null; if (S.resume) S.resume = null; render(); },
    'more-words': (a) => { RT.topicShown = { id: a, n: ((RT.topicShown && RT.topicShown.id === a) ? RT.topicShown.n : 60) + 100 }; render(); },
    'my-tab': (a) => { RT.myTab = a; render(); },
    'dict-filter': (a) => { RT.dictF = a; render(); },
    'read-aloud': () => {
      const b = $('[data-act="read-aloud"]');
      if (RT.reading) { const at = RT.readIdx || 0; RT.reading = false; Speech.stop(); readAloud(99999); RT.readIdx = at; return; }
      RT.reading = true; if (b) { b.innerHTML = ic('stop'); b.nextElementSibling.textContent = 'מקריא…'; }
      readAloud(RT.readIdx || 0);
    },
    rate: (a) => { RT.rate = +a; document.querySelectorAll('[data-act="rate"]').forEach((b) => b.classList.toggle('on', +b.dataset.arg === RT.rate)); },
    'article-done': () => { const id = parse().args[0]; if (!S.stats.articles[id]) { S.stats.articles[id] = Date.now(); ET.activity(); toast('כל הכבוד! עוד כתבה נקראה 📖'); } render(); },
    'fav-article': async (a) => {
      const A = ET.Articles;
      if (A.isSaved(a)) { A.unsave(a); ET.Audio.drop(a); toast('הוסר מהמועדפים'); render(); return; }
      try {
        const body = RT.art && RT.art.id === a && RT.art.body ? RT.art.body : await A.body(a);
        A.save({ ...body, savedAt: Date.now() });
        ET.Audio.keep(body);
        toast('נשמר במועדפים ⭐ זמין גם בלי אינטרנט');
      } catch (e) { toast('לא הצלחנו לשמור עכשיו. נסו שוב כשיש אינטרנט'); }
      render();
    },
    'hide-article': (a) => {
      const it = ET.Articles.meta(a);
      const fav = ET.Articles.hide(a);
      RT.undoArticle = { id: a, fav };
      if (RT.openTitle === a) RT.openTitle = null;
      render();
      toastUndo('הכתבה נמחקה ולא תוצג יותר', 'undo-article');
      // after the undo window the server hears about it (its audio is deleted in the next audio run)
      setTimeout(() => {
        if (!(S.hiddenArticles || {})[a]) return;
        S.hiddenQueue = [...new Set([...(S.hiddenQueue || []), a])]; ET.save(); ET.LevelSync.flushHidden();
      }, 6000);
      void it;
    },
    'undo-article': () => { const u = RT.undoArticle; if (!u) return; ET.Articles.unhide(u.id, u.fav); RT.undoArticle = null; $('#toast').hidden = true; render(); },
    'toggle-title': (a) => { RT.openTitle = RT.openTitle === a ? null : a; render(); },

    'tr-sentence': () => { const sh = RT.sheet; if (!sh) return; sh.trTried = false; popLookups(sh, true); },
    'ai-explain': async () => {
      const sh = RT.sheet; if (!sh) return;
      sh.aiBusy = true; renderSheet();
      try {
        const j = await ET.AI.providers.gemini.call('You explain English words to Hebrew speakers. Reply ONLY with JSON: {"he": "short explanation in Hebrew of the meaning in this context"}', [{ role: 'user', parts: [{ text: `Word: "${sh.word || (sh.ctx && sh.ctx.word)}". Sentence: "${sh.sentence || (sh.ctx && sh.ctx.sentence) || ''}". What does the word mean here?` }] }]);
        sh.ai = j.he;
      } catch (e) { toast('לא הצלחנו לקבל הסבר עכשיו.'); }
      sh.aiBusy = false; renderSheet();
    },
    set: (a) => {
      const i = a.indexOf(':'); const k = a.slice(0, i); let v = a.slice(i + 1);
      if (k === 'dailyMin') v = +v;
      S.profile[k] = v;
      if (k === 'level') { S.profile.cefr = ET.BANDS[v].cefr; syncLevel(); }
      if (k === 'accent') { S.profile.voiceName = ''; say('Hello! How are you today?'); }
      ET.save(); render();
    },
    'set-cefr': (a) => { if (!ET.LEVELS.includes(a) || S.profile.cefr === a) return; S.profile.cefr = a; S.profile.level = ET.bandOf(a); ET.save(); render(); syncLevel(); },
    'toggle-interest': (a) => { const l = S.profile.interests; const i = l.indexOf(a); if (i >= 0) l.splice(i, 1); else l.push(a); ET.save(); render(); },
    'sync-open': () => { RT.syncOpen = true; render(); },
    'sync-connect': async () => {
      const token = (($('#gh-token') || {}).value || '').trim();
      if (!token) { toast('צריך להדביק את המפתח'); return; }
      RT.syncBusy = true; render();
      const r = await ET.LevelSync.connect(token);
      RT.syncBusy = false;
      if (r.ok) { RT.syncOpen = false; toast(`מחובר ✓ כתבות ברמה ${S.profile.cefr} ייכתבו בדקות הקרובות`); }
      else toast(SYNC_ERR[r.err] || 'החיבור נכשל, נסו שוב.');
      render();
    },
    'sync-off': () => { ET.LevelSync.disconnect(); toast('נותק'); render(); },
    'sync-level': () => { syncLevel(); },
    'gemini-save': async () => {
      S.profile.geminiKey = ($('#gem-key') || {}).value.trim();
      S.profile.geminiModel = ($('#gem-model') || {}).value.trim() || 'gemini-flash-latest';
      ET.save(true);
      if (!S.profile.geminiKey) { toast('נשמר. בלי מפתח ייעשה שימוש במורה המקומי.'); return; }
      toast('בודק חיבור…');
      try { await ET.AI.providers.gemini.call('Reply ONLY with JSON {"ok": true}', [{ role: 'user', parts: [{ text: 'ping' }] }]); toast('מחובר ל־Gemini ✓'); } catch (e) { toast('החיבור נכשל. בדקו את המפתח ואת שם המודל.'); }
      render();
    },
    answer: (a) => answerQ(a),
    'next-q': () => { RT.quiz.i++; render(); window.scrollTo(0, 0); },
    'quiz-again': () => { RT.quiz.restart = true; render(); window.scrollTo(0, 0); },
    'quiz-exit': () => { const m = RT.quiz && RT.quiz.mode; RT.quiz = null; go('words'); },
    'game-exit': () => { RT.game = null; clearInterval(speedTimer); go('words'); },
    'game-again': () => { const id = RT.game.id; RT.game = newGame(id); render(); },
    'm-pick': (a) => {
      const g = RT.game; const [side, id] = a.split('|');
      if (side === 'he') g.selHe = id; else g.selEn = id;
      g.err = null;
      if (g.selHe && g.selEn) {
        if (g.selHe === g.selEn) { g.done.push(g.selHe); ET.mark(g.selHe, 'understood'); } else { g.errors++; g.err = { he: g.selHe, en: g.selEn }; setTimeout(() => { if (RT.game === g) { g.err = null; render(); } }, 700); }
        g.selHe = null; g.selEn = null;
      }
      render();
    },
    'g-letter': (a) => {
      const g = RT.game; const it = g.items[g.i];
      g.picked.push(+a); g.wrong = false;
      if (g.picked.length === it.t.length) {
        const word = g.picked.map((k) => g.letters[k]).join('');
        if (word === it.t) { g.score++; say(it.t); toast('נכון! ✓'); g.i++; if (g.i < g.items.length) { g.letters = ET.shuffle(g.items[g.i].t.split('')); g.picked = []; } }
        else { g.wrong = true; g.picked = []; }
      }
      render();
    },
    'g-del': () => { RT.game.picked.pop(); RT.game.wrong = false; render(); },
    'g-skip': () => { const g = RT.game; toast(`המילה הייתה: ${g.items[g.i].t}`); ET.grade(g.items[g.i].id, 1); g.i++; if (g.i < g.items.length) { g.letters = ET.shuffle(g.items[g.i].t.split('')); g.picked = []; g.wrong = false; } render(); },
    'speed-start': () => { const g = RT.game; g.started = true; g.end = Date.now() + 60000; speedNext(); clearInterval(speedTimer); speedTimer = setInterval(speedTick, 250); render(); },
    'speed-answer': (a) => {
      const g = RT.game; if (g.over || g.flash) return;
      const ok = a === g.q.answer; if (ok) g.score++;
      g.flash = { v: a, ok }; render();
      setTimeout(() => { if (RT.game === g && !g.over) { speedNext(); render(); } }, ok ? 250 : 700);
    },
    'auto-speak': () => { S.profile.autoSpeak = !S.profile.autoSpeak; ET.save(); toast(S.profile.autoSpeak ? 'התשובות יוקראו אוטומטית' : 'הקראה אוטומטית כבויה'); render(); },
    'chat-reset': (a) => { S.chats[a] = { msgs: [] }; ET.save(); render(); },
    'toggle-he': (a) => { const id = parse().args[0]; const m = S.chats[id].msgs[+a]; m.showHe = !m.showHe; render(); },
    insert: (a) => { const inp = $('#chat-input'); if (!inp) return; inp.value = (inp.value ? inp.value.replace(/\s*$/, ' ') : '') + a + ' '; inp.focus(); },
    mic: () => {
      if (RT.rec) { RT.rec.stop(); return; }
      try {
        const r = new SR(); r.lang = S.profile.accent; r.interimResults = false; r.maxAlternatives = 1;
        r.onresult = (e) => { const t = e.results[0][0].transcript; const inp = $('#chat-input'); if (inp) inp.value = (inp.value ? inp.value + ' ' : '') + t; };
        r.onerror = (e) => toast(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'צריך לאשר גישה למיקרופון' : 'לא הצלחתי לשמוע, נסו שוב');
        r.onend = () => { RT.rec = null; render(); };
        RT.rec = r; r.start(); render();
      } catch (e) { RT.rec = null; toast('זיהוי דיבור לא זמין כאן'); }
    },
    'onb-next': () => { const o = RT.onb; const i = ONB_STEPS.indexOf(o.step); o.step = ONB_STEPS[Math.min(ONB_STEPS.length - 1, i + 1)]; render(); },
    'onb-back': () => { const o = RT.onb; const i = ONB_STEPS.indexOf(o.step); o.step = ONB_STEPS[Math.max(0, i - 1)]; render(); },
    'onb-level': (a) => {
      const o = RT.onb; o.level = a;
      if (a === 'unknown') { RT.test = null; o.step = 'test'; } else { S.profile.cefr = a; S.profile.level = ET.bandOf(a); o.step = 'goal'; }
      render();
    },
    'onb-goal': (a) => { RT.onb.goal = a; render(); },
    'onb-int': (a) => { const l = RT.onb.interests; const i = l.indexOf(a); if (i >= 0) l.splice(i, 1); else l.push(a); render(); },
    'onb-daily': (a) => { RT.onb.dailyMin = +a; render(); },
    'onb-finish': () => {
      const o = RT.onb;
      Object.assign(S.profile, { goal: o.goal, interests: o.interests.slice(), dailyMin: o.dailyMin });
      S.onboarded = true; ET.save(true); location.hash = '#/home'; render(); syncLevel();
    },
    'test-answer': (a) => { const t = RT.test; if (+a === D.PLACEMENT[t.i].a) t.right++; t.i++; render(); },
    'test-exit': () => { const mode = RT.test && RT.test.mode; RT.test = null; if (mode === 'onb') { RT.onb.step = 'level'; render(); } else go('profile'); },
    'test-done': () => {
      const t = RT.test; S.profile.cefr = t.result; S.profile.level = ET.bandOf(t.result); ET.save(); RT.test = null; syncLevel();
      if (!S.onboarded) { RT.onb.step = 'goal'; render(); } else { toast(`הרמה עודכנה: ${S.profile.cefr} · ${bandHe(S.profile.cefr)}`); go('profile'); }
    },
    export: () => {
      const blob = new Blob([ET.exportData()], { type: 'application/json' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `english-backup-${ET.dayKey()}.json`;
      document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('קובץ הגיבוי נוצר');
    },
    import: () => $('#import-file').click(),
    'reset-ask': () => { RT.confirmReset = true; render(); },
    'reset-cancel': () => { RT.confirmReset = false; render(); },
    'reset-confirm': () => ET.resetAll(),
    'check-update': async () => {
      if (!RT.swReg) { toast('אין חיבור לשירות העדכונים כרגע'); return; }
      try { await RT.swReg.update(); toast(RT.online ? 'האפליקציה מעודכנת ✓' : 'אין אינטרנט. ננסה שוב כשיחזור החיבור'); } catch (e) { toast('הבדיקה נכשלה, נסו שוב'); }
    },
    'clear-cache': async () => {
      if (!('caches' in window)) { toast('אין Cache לניקוי'); return; }
      if (!RT.online) { toast('צריך אינטרנט כדי להוריד מחדש'); return; }
      const keys = await caches.keys(); await Promise.all(keys.map((k) => caches.delete(k)));
      toast('ה־Cache נוקה. מוריד מחדש…'); setTimeout(() => location.reload(), 800);
    },
    'clear-chats': () => { S.chats = {}; ET.save(); toast('היסטוריית השיחות נמחקה'); },
    'copy-reports': () => {
      const txt = S.reports.map((r) => `${r.term} | ${r.kind} | ${r.note || ''}`).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(() => toast('הועתק ✓'), () => toast('ההעתקה נכשלה')); else toast('ההעתקה לא נתמכת');
    },
    'del-report': (a) => { S.reports.splice(+a, 1); ET.save(); render(); }
  };

  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el || el.disabled) return;
    const fn = ACT[el.dataset.act];
    if (fn) { e.preventDefault(); e.stopPropagation(); fn(el.dataset.arg, el, e); }
  });
  document.addEventListener('submit', (e) => {
    const f = e.target.closest('form[data-form]');
    if (!f) return;
    e.preventDefault();
    if (f.dataset.form === 'write') { const v = ($('#write-in') || {}).value || ''; if (v.trim()) answerQ(v.trim()); }
  });
  document.addEventListener('input', (e) => {
    if (e.target.dataset.input === 'dict') { RT.dictQ = e.target.value; const r = $('#dict-res'); if (r) r.innerHTML = dictResults(); }
  });
  document.addEventListener('change', (e) => {
    const k = e.target.dataset.change;
    if (k === 'autowifi') { S.profile.autoWifi = e.target.checked; ET.save(); }
    if (k === 'voice') { S.profile.voiceName = e.target.value; ET.save(); Speech.speak('Hi! Nice to meet you.'); }
    if (k === 'import') {
      const f = e.target.files[0]; if (!f) return;
      f.text().then((t) => { ET.importData(t); toast('הגיבוי שוחזר ✓'); setTimeout(() => location.reload(), 600); }).catch(() => toast('הקובץ לא תקין'));
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && RT.sheet) { RT.sheet = null; renderSheet(); } });
  let lastRoute = parse().name;
  window.addEventListener('hashchange', () => { if (parse().name !== 'article') Speech.article = null; if (lastRoute === 'reading' && parse().name !== 'reading') ET.Articles.feedLeave(); lastRoute = parse().name; Speech.stop(); RT.reading = false; RT.readIdx = 0; RT.sheet = null; RT.confirmReset = false; render(); window.scrollTo(0, 0); });
  window.addEventListener('et-voices', () => { if (parse().name === 'profile') render(); });
  window.addEventListener('online', () => { RT.online = true; render(); syncLevel(); ET.LevelSync.flushHidden(); });
  window.addEventListener('offline', () => { RT.online = false; render(); });
  if (window.matchMedia) window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);

  /* study-time tracker: counts active time on learning screens */
  const LEARN_ROUTES = new Set(['session', 'article', 'reading', 'chat', 'quiz', 'game', 'words', 'dict', 'mywords']);
  ['pointerdown', 'keydown', 'scroll', 'touchstart'].forEach((ev) => addEventListener(ev, () => { RT.lastInput = Date.now(); }, { passive: true }));
  setInterval(() => {
    if (document.visibilityState !== 'visible' || !S.onboarded) return;
    if (!LEARN_ROUTES.has(parse().name) || Date.now() - RT.lastInput > 90e3) return;
    ET.today().sec += 10; ET.save();
  }, 10000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') ET.save(true); });
  let posTimer = null;
  addEventListener('scroll', () => {
    if (parse().name !== 'article' || posTimer) return;
    posTimer = setTimeout(() => {
      posTimer = null;
      const r = parse(); if (r.name !== 'article') return;
      const h = document.documentElement.scrollHeight - innerHeight;
      if (h > 200) { S.readPos = S.readPos || {}; S.readPos[r.args[0]] = Math.round((scrollY / h) * 100) / 100; ET.save(); }
    }, 1200);
  }, { passive: true });

  /* offline support */
  if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) {
    // when a new version takes over, reload once so the user sees it right away
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloaded || RT.session || RT.chatBusy) return;
      reloaded = true; location.reload();
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && RT.swReg) RT.swReg.update().catch(() => {}); });
    navigator.serviceWorker.addEventListener('message', (e) => {
      const m = e.data || {};
      if (m.type !== 'data-updated') return;
      if (m.path === 'data/vocab.json') ET.Vocab.load(true).then(soon);
      if (m.path === 'data/meanings.json') ET.Meanings.load(true).then(soon);
      if (m.path === 'data/news/index.json') ET.Articles.load(true).then(soon);
      if (m.path === 'data/library/index.json') ET.Library.load().then(soon);
      if (m.path === ET.Audio.BASE + 'index.json') ET.Audio.load(true).then(soon);
      if (m.path === 'data/dict-en-he.json') { ET.DictionarySource.entries = null; ET.DictionarySource.loading = null; ET.DictionarySource.load(); }
    });
    navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
      RT.swReg = reg;
      const conn = navigator.connection;
      if (S.profile.autoWifi && RT.online && !(conn && (conn.type === 'cellular' || conn.saveData))) reg.update().catch(() => {});
      if (S.profile.autoWifi && RT.online && !(conn && (conn.type === 'cellular' || conn.saveData))) ET.Articles.load().then(() => ET.Articles.prefetch(6));
    }).catch(() => {});
  }

  let swipe = null;
  const neighbour = (dir) => { // the card that comes next in the swipe direction (-1: next, +1: previous)
    const sh = RT.sheet; if (!sh || !sh.list) return '';
    const i = sh.list.indexOf(sh.id) + (dir < 0 ? 1 : -1);
    const it = ET.item(sh.list[i]);
    return it ? wordCard({ ...sh, id: it.id }, it) : '';
  };
  addEventListener('touchstart', (e) => {
    const t = e.touches[0];
    const sheet = RT.sheet && RT.sheet.list && e.target.closest && e.target.closest('.sheet.full');
    const card = !RT.sheet && parse().name === 'session' && RT.session && ['cat', 'sec', 'fav'].includes(RT.session.kind) && e.target.closest && e.target.closest('.flash');
    swipe = { x: t.clientX, y: t.clientY, el: sheet || card || null, sheet: !!sheet, mode: null, dx: 0 };
  }, { passive: true });
  addEventListener('touchmove', (e) => {
    if (!swipe || !swipe.el) return;
    const t = e.touches[0], dx = t.clientX - swipe.x, dy = t.clientY - swipe.y;
    if (!swipe.mode) { if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return; swipe.mode = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'; }
    if (swipe.mode !== 'x') return;
    e.preventDefault();
    swipe.dx = dx;
    if (swipe.sheet) {
      const dir = dx < 0 ? -1 : 1;
      if (swipe.dir !== dir) { // show the card that is about to come in, underneath
        swipe.dir = dir;
        let under = sheetRoot.querySelector('.sheet-under');
        const html = neighbour(dir);
        if (!under) { under = document.createElement('div'); under.className = 'sheet full sheet-under'; sheetRoot.insertBefore(under, swipe.el); }
        under.innerHTML = html; under.hidden = !html;
      }
    }
    swipe.el.style.transition = 'none';
    swipe.el.style.transform = `translateX(${dx}px) rotate(${dx / 22}deg)`;
  }, { passive: false });
  addEventListener('touchend', () => {
    const sw = swipe; swipe = null;
    if (!sw || !sw.el || sw.mode !== 'x') return;
    const go = Math.abs(sw.dx) > 90 && (!sw.sheet || neighbour(sw.dx < 0 ? -1 : 1) || sw.dx < 0);
    const el = sw.el;
    el.style.transition = 'transform .22s ease-out';
    if (!go) { el.style.transform = ''; setTimeout(() => { const u = sheetRoot.querySelector('.sheet-under'); if (u) u.remove(); }, 230); return; }
    el.style.transform = `translateX(${sw.dx < 0 ? -130 : 130}%) rotate(${sw.dx < 0 ? -14 : 14}deg)`;
    setTimeout(() => {
      const name = sw.sheet ? (sw.dx < 0 ? 'sheet-next' : 'sheet-prev') : (sw.dx < 0 ? 'card-next' : 'card-prev');
      RT.swiped = true; // the card underneath becomes the front card without any jump
      ACT[name]();
      if (!sw.sheet) window.scrollTo(0, 0);
    }, 200);
  });
  // favourites keep their audio on the device even if it was never played: checked at start and whenever the app comes back,
  // so an article saved before its audio was made gets it as soon as it exists (the server keeps audio only 30 days).
  // The audio list also decides what is shown (only words and articles that already have their audio), so the screen is redrawn.
  const keepFavouriteAudio = () => ET.Audio.load(true).then(() => { soon(); Object.values(S.saved || {}).filter((a) => a.paragraphs).forEach((a) => ET.Audio.keep(a)); });
  if (Object.keys(S.saved || {}).length) { S.saved = {}; ET.save(true); }
  if ('caches' in window) ['et-audio-saved', 'et-articles'].forEach((c) => caches.delete(c).catch(() => {}));
  keepFavouriteAudio();
  ET.LevelSync.flushHidden();
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') keepFavouriteAudio(); });
  ET.DictionarySource.load();
  // the first screen is drawn once, when what it shows is ready (from the device this takes a moment), so nothing jumps;
  // on a very slow first start it is drawn after 2.5 seconds anyway and fills in quietly
  const basics = Promise.all([ET.Vocab.load(), ET.Meanings.load(), ET.Audio.load(), ET.Articles.load()]);
  basics.then(soon);
  if (S.onboarded) {
    view.innerHTML = '<div class="boot"><img src="icons/icon.svg" alt=""></div>';
    let first = false;
    const firstDraw = () => { if (!first) { first = true; render(); } };
    basics.then(firstDraw);
    setTimeout(firstDraw, 2500);
  } else render();
  syncLevel();
})();
