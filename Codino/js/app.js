/* Codino Hybrid SPA — Live FastAPI + Full Educational Chapters, VS Code Editor, Flowchart Studio & Admin Panel (CSP-safe). */
(function () {
  "use strict";

  const {
    $, $$, esc, fa, levels, initTheme, api, toast,
    openModal, confirmDialog, copyText, debounce,
    formatDate, relativeTime, sleep, store,
  } = window.CodinoCommon;
  const { highlightCode, highlightData, attachDataHighlighter, mountEditor, runCode, judgeLocal } = window.CodinoCode;
  const { NODE_SPECS, shapePreviewSvg, FlowchartCanvas, evaluateFlowchart } = window.CodinoFlow;

  const view = $("#view");
  const snapshot = window.__CODINO_SNAPSHOT__ || {};
  const EDU_CHAPTERS = Array.isArray(snapshot.chapters) ? snapshot.chapters : [];
  const EDU_PROBLEMS = Array.isArray(snapshot.problems) ? snapshot.problems : [];
  const EDU_FLOWS = Array.isArray(snapshot.flows) ? snapshot.flows : [];
  const EDU_LEVELS = Array.isArray(snapshot.levels) ? snapshot.levels : [];
  const EDU_PROB_MAP = new Map(EDU_PROBLEMS.map((p) => [p.id, p]));
  const EDU_CH_MAP = new Map(EDU_CHAPTERS.map((c) => [c.id, c]));

  // =========================================================================
  // Icons & Kodi Mascot SVG
  // =========================================================================
  const ICONS = {
    home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M9 21v-6h6v6"/>',
    route: '<circle cx="6" cy="19" r="3"/><circle cx="18" cy="5" r="3"/><path d="M9 19h6a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h3"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
    dashboard: '<path d="M3 13h8V3H3zM13 21h8V11h-8zM3 21h8v-5H3zM13 8h8V3h-8z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    check: '<path d="m4.5 12.5 5 5 10-11"/>',
    checkCircle: '<circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16.5 9"/>',
    circle: '<circle cx="12" cy="12" r="9"/>',
    bookmark: '<path d="M6 3.5h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.5a1 1 0 0 1 1-1Z"/>',
    code: '<path d="m8 7-5 5 5 5"/><path d="m16 7 5 5-5 5"/><path d="m13.5 4-3 16"/>',
    flow: '<rect x="8" y="2.5" width="8" height="5" rx="1.5"/><path d="M12 7.5v3"/><path d="m12 10.5 4 4-4 4-4-4z"/><path d="M12 18.5v3"/>',
    sparkles: '<path d="m12 3 1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="m19 15 .9 2.1 2.1.9-2.1.9L19 21l-.9-2.1-2.1-.9 2.1-.9z"/>',
    terminal: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="m7 9 3 3-3 3M12.5 15H17"/>',
    shield: '<path d="M12 3 4.5 6v5.5c0 4.6 3.1 8.2 7.5 9.5 4.4-1.3 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
    chart: '<path d="M4 20V4"/><path d="M4 20h16"/><path d="M8 16v-4M12.5 16V8M17 16v-6"/>',
    book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5A2.5 2.5 0 0 1 4 20.5Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    lock: '<rect x="4.5" y="10" width="15" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
    key: '<circle cx="8" cy="15" r="4.5"/><path d="m11.5 11.5 8-8"/><path d="m16 7 2.5 2.5M19 4l2.5 2.5"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.4a6.5 6.5 0 0 1 3.5 5.6"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 21a7.5 7.5 0 0 1 15 0"/>',
    logout: '<path d="M14 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h8"/><path d="M17 8l4 4-4 4"/><path d="M21 12H9"/>',
    layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 12 9 5 9-5"/><path d="m3 16 9 5 9-5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6 7l1 13.5h10L18 7"/><path d="M10 11v6M14 11v6"/>',
    save: '<path d="M5 3.5h11l4 4V20a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 20V5a1.5 1.5 0 0 1 1-1.5Z"/><path d="M8 3.5V9h7V3.5"/><path d="M8 21v-6h8v6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 6V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h1"/>',
    send: '<path d="M21 3 10 14"/><path d="M21 3 14.5 21 10 14 3 9.5z"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 6.4"/><path d="M20 4v7h-7"/>',
    play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.2l3.2 2"/>',
    chevronLeft: '<path d="m14.5 5-7 7 7 7"/>',
    chevronRight: '<path d="m9.5 5 7 7-7 7"/>',
    chevronDown: '<path d="m5 9 7 7 7-7"/>',
    arrowLeft: '<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',
    arrowRight: '<path d="M4 12h16"/><path d="m14 6 6 6-6 6"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    cpu: '<rect x="7" y="7" width="10" height="10" rx="2"/><path d="M10 2.5V5M14 2.5V5M10 19v2.5M14 19v2.5M2.5 10H5M2.5 14H5M19 10h2.5M19 14h2.5"/>',
    zap: '<path d="M13 2.5 4.5 13.5H11L10 21.5l8.5-11H12z"/>',
    warning: '<path d="M12 3 2.8 20h18.4z"/><path d="M12 9v5"/><path d="M12 17.2v.3"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8v.3"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
    lightbulb: '<path d="M9 18h6"/><path d="M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2h5c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/>',
    eyeOff: '<path d="M4 4l16 16"/><path d="M9.9 5.9A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a15 15 0 0 1-3.3 4M6.5 7.6A15.6 15.6 0 0 0 2.5 12S6 18.5 12 18.5c1 0 1.9-.2 2.8-.5"/>',
    star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9z"/>',
    flame: '<path d="M12 3c.5 3-2.5 4.5-2.5 7.5A2.5 2.5 0 0 0 12 13a2.5 2.5 0 0 0 2.5-2.5c2 1.5 3 3.5 3 5.5a5.5 5.5 0 0 1-11 0C6.5 11 9.5 9 12 3Z"/>',
    award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.5 5 2.5-1.5-7"/>',
    history: '<path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 4.5V9H8"/><path d="M12 7.5V12l3.2 2"/>',
    scale: '<path d="M12 3v18M7 21h10"/><path d="M4 7h16"/><path d="m6.5 7-3 6h6zM17.5 7l-3 6h6z"/>',
    braces: '<path d="M8 3.5H6.5A2 2 0 0 0 4.5 5.5v4a2.5 2.5 0 0 1-2.5 2.5 2.5 2.5 0 0 1 2.5 2.5v4a2 2 0 0 0 2 2H8"/><path d="M16 3.5h1.5a2 2 0 0 1 2 2v4a2.5 2.5 0 0 0 2.5 2.5 2.5 2.5 0 0 0-2.5 2.5v4a2 2 0 0 1-2 2H16"/>',
    shuffle: '<path d="M3 7h3.5c1.5 0 2.5.8 3.5 2.2l4 5.6c1 1.4 2 2.2 3.5 2.2H21"/><path d="M3 17h3.5c1.5 0 2.5-.8 3.5-2.2l1.2-1.7M14 9.8l1.5-2.1c1-1.4 2-2.2 3.5-2.2H21"/><path d="m18 4 3 3-3 3M18 14l3 3-3 3"/>',
    database: '<ellipse cx="12" cy="5.5" rx="8" ry="3"/><path d="M4 5.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/><path d="M4 11.5v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
    connect: '<circle cx="6" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="M8.5 6H14a4 4 0 0 1 0 8H9a4 4 0 0 0 0 8h.5"/>',
    undo: '<path d="m9 14-5-5 5-5"/><path d="M4 9h9a6 6 0 0 1 0 12h-1"/>',
    redo: '<path d="m15 14 5-5-5-5"/><path d="M20 9h-9a6 6 0 0 0 0 12h1"/>',
    zoomIn: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
    zoomOut: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M8 11h6"/>',
    maximize: '<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3"/>',
  };

  const CH_ICONS = {
    flowchart: "flow", "data-types": "hash", io: "terminal", conditionals: "scale",
    loops: "refresh", arrays: "grid", functions: "braces", "parameter-passing": "shuffle",
    recursion: "layers", pointers: "target", structures: "database",
  };

  function ico(name, cls = "") {
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.circle}</svg>`;
  }

  function chIco(ch) {
    const id = typeof ch === "string" ? ch : ch?.id;
    return ico(CH_ICONS[id] || "book");
  }

  let mascotCounter = 0;
  function kodiSvg(cls = "") {
    const id = `mascot-${++mascotCounter}`;
    return `<svg class="mascot-svg ${cls}" viewBox="0 0 128 128" fill="none" aria-hidden="true" focusable="false">
      <defs><linearGradient id="${id}" x1="38" y1="80" x2="92" y2="113" gradientUnits="userSpaceOnUse"><stop stop-color="var(--mascot-body)"/><stop offset="1" stop-color="var(--mascot-body-2)"/></linearGradient></defs>
      <ellipse class="m-shadow" cx="64" cy="119" rx="29" ry="5"/>
      <g class="m-float">
        <ellipse class="m-foot" cx="49" cy="115" rx="9" ry="4.4"/><ellipse class="m-foot" cx="79" cy="115" rx="9" ry="4.4"/>
        <path class="m-arm" d="M41 88c-7 2-12 7-13 13"/><path class="m-arm" d="M87 88c7 2 12 7 13 13"/>
        <path class="m-body" d="M38 84c0-8.5 6.5-14 15-14h22c8.5 0 15 5.5 15 14v13c0 8-6.5 13-15 13H53c-8.5 0-15-5-15-13V84Z" fill="url(#${id})"/>
        <path class="m-scarf" d="M46 84h36v7.5c0 4.2-3.4 6.5-7.5 6.5h-21c-4.1 0-7.5-2.3-7.5-6.5V84Z"/>
        <path class="m-scarf-tail" d="M78 91l7 13 6-3-6-12Z"/>
        <rect class="m-head" x="28" y="27" width="72" height="62" rx="29"/>
        <path class="m-band" d="M31 57c0-21 14-33 33-33s33 12 33 33"/>
        <rect class="m-cup" x="19" y="52" width="13" height="23" rx="6.5"/><rect class="m-cup" x="96" y="52" width="13" height="23" rx="6.5"/>
        <path class="m-mic" d="M102 73c0 10-7 14-16 15"/><circle class="m-mic-dot" cx="84" cy="88" r="3.2"/>
        <ellipse class="m-eye" cx="51" cy="58" rx="4.1" ry="5.3"/><ellipse class="m-eye" cx="77" cy="58" rx="4.1" ry="5.3"/>
        <circle class="m-shine" cx="52.4" cy="56" r="1.3"/><circle class="m-shine" cx="78.4" cy="56" r="1.3"/>
        <circle class="m-blush" cx="39" cy="67" r="4.6"/><circle class="m-blush" cx="89" cy="67" r="4.6"/>
        <path class="m-smile" d="M57 68.5c4.2 4.6 9.8 4.6 14 0"/>
        <path class="m-book" d="M47 96c5.4-3.1 11.6-3.1 17 0 5.4-3.1 11.6-3.1 17 0v12c-5.4-3.1-11.6-3.1-17 0-5.4-3.1-11.6-3.1-17 0V96Z"/>
        <path class="m-book-spine" d="M64 96v12"/><path class="m-book-line" d="M53 100h6M69 100h6M53 103h5M70 103h5"/>
      </g>
    </svg>`;
  }

  function kodiNote({ title = "کودی می‌گوید", text = "", points = [], links = [], compact = false, className = "" } = {}) {
    const linksHtml = links.length ? `<div class="mascot-note-links">${links.map((l) => `
      <a class="btn btn-sm ${l.ghost ? "btn-ghost" : "btn-outline"}" href="${esc(l.href)}">${ico(l.icon || "arrowLeft")} ${esc(l.label)}</a>`).join("")}</div>` : "";
    return `<div class="mascot-note ${compact ? "mascot-note-compact" : ""} ${className}">
      <div class="mascot-note-art" aria-hidden="true">${kodiSvg("mascot-note-svg")}<span class="mascot-note-name">کودی</span></div>
      <div class="mascot-note-bubble">
        <b class="mascot-note-title">${esc(title)}</b>
        ${text ? `<p>${esc(text)}</p>` : ""}
        ${points.length ? `<ul>${points.map((pt) => `<li>${ico("check")}<span>${esc(pt)}</span></li>`).join("")}</ul>` : ""}
        ${linksHtml}
      </div>
    </div>`;
  }

  function kodiTip({ title = "کودی", text = "", className = "" } = {}) {
    return `<div class="kodi-tip ${className}">
      <span class="kodi-tip-art" aria-hidden="true">${kodiSvg("kodi-tip-svg")}</span>
      <div class="kodi-tip-bubble"><b>${esc(title)}</b><span>${esc(text)}</span></div>
    </div>`;
  }

  function diffBadge(level) {
    return `<span class="diff ${esc(level)}">${esc(levels[level] || level)}</span>`;
  }

  function setTitle(title) {
    document.title = title ? `${title} | Codino` : "Codino | تمرین فلوچارت و C++";
  }

  function computeLevel(points) {
    if (!EDU_LEVELS.length) return { name: "نوآموز", progress: 0, next: null, next_points: null };
    let idx = 0;
    EDU_LEVELS.forEach((lv, i) => { if (points >= lv.threshold) idx = i; });
    const cur = EDU_LEVELS[idx];
    const nxt = EDU_LEVELS[idx + 1] || null;
    const progress = nxt ? Math.max(0, Math.min(100, Math.round(((points - cur.threshold) * 1000) / (nxt.threshold - cur.threshold)) / 10)) : 100;
    return { name: cur.name, tagline: cur.tagline || "", progress, next: nxt?.name || null, next_points: nxt?.threshold ?? null };
  }

  function levelWidget(lv) {
    if (!lv) return "";
    return `<div class="lvl">
      <div class="lvl-head"><span>${esc(lv.name)}</span><b>${fa(lv.progress)}٪</b></div>
      <div class="progress"><span style="width:${lv.progress}%"></span></div>
      <small>${lv.next ? `تا سطح «${esc(lv.next)}»: ${fa(lv.next_points)} امتیاز` : "به بالاترین سطح رسیده‌اید"}</small>
    </div>`;
  }

  // =========================================================================
  // Live Server State (GET /api/state) + Educational Progress Helpers
  // =========================================================================
  const appState = {
    user: null,
    items: [],
    solved: new Set(),
    cats: [],
    loaded: false,
    error: null,
  };

  async function refreshState() {
    try {
      const res = await api("/api/state");
      appState.user = res.user || null;
      appState.items = Array.isArray(res.items) ? res.items : [];
      appState.solved = new Set(Array.isArray(res.solved) ? res.solved : []);
      appState.cats = Array.isArray(res.cats) ? res.cats : [];
      appState.loaded = true;
      appState.error = null;
      store.setScope(appState.user?.username || "");
    } catch (err) {
      appState.error = err.message;
      store.setScope("");
    }
    renderAuthSlot();
    return appState;
  }

  const isAdmin = () => Boolean(appState.user && appState.user.admin);
  const isStudent = () => Boolean(appState.user && !appState.user.admin);

  function eduChapterProgress(chId) {
    const local = store.getData();
    if (chId === "flowchart") {
      const list = EDU_FLOWS.filter((f) => f.published !== false && f.active !== false);
      const solved = list.filter((f) => local.flowProgress[f.id]?.solved_at).length;
      return { solved, total: list.length, percent: list.length ? Math.round((solved * 1000) / list.length) / 10 : 0 };
    }
    const list = EDU_PROBLEMS.filter((p) => p.chapter === chId);
    const solved = list.filter((p) => Boolean(local.eduSolved[p.id])).length;
    return { solved, total: list.length, percent: list.length ? Math.round((solved * 1000) / list.length) / 10 : 0 };
  }

  function openServerExercise(id) {
    if (isStudent()) {
      location.href = `/studio/${encodeURIComponent(id)}`;
      return;
    }
    if (isAdmin()) {
      toast("حساب مدیریت فعال است", "برای ورود به کارگاه تمرین سرور، ابتدا با حساب دانشجو وارد شوید.", "warn", 4600);
      return;
    }
    openStudentAuthModal({
      mode: "login",
      reason: "برای ورود به کارگاه رسمی سرور و ثبت پیشرفت، با حساب دانشجو وارد شوید یا ثبت‌نام کنید.",
      onSuccess: () => { location.href = `/studio/${encodeURIComponent(id)}`; },
    });
  }

  // =========================================================================
  // Student Auth Modal (POST /api/auth/login & /api/auth/register)
  // =========================================================================
  function openStudentAuthModal({ mode = "login", reason = "", onSuccess = null } = {}) {
    let current = mode === "register" ? "register" : "login";
    const m = openModal(`
      <h2 id="am-title"></h2>
      <p class="modal-sub" id="am-sub"></p>
      <div class="auth-tabs" role="tablist">
        <button type="button" data-am-tab="login">ورود دانشجو</button>
        <button type="button" data-am-tab="register">ثبت‌نام دانشجو</button>
      </div>
      <div class="form-error" id="am-err" hidden></div>
      <form id="am-form" novalidate>
        <div class="form-field">
          <label for="am-login" id="am-login-lbl">نام کاربری یا ایمیل</label>
          <input id="am-login" name="login" dir="ltr" autocomplete="username" maxlength="254" required>
          <small id="am-login-hint"></small>
        </div>
        <div class="form-field" id="am-email-wrap">
          <label for="am-email">ایمیل</label>
          <input id="am-email" name="email" type="email" dir="ltr" autocomplete="email" maxlength="254" placeholder="name@example.com">
        </div>
        <div class="form-field">
          <label for="am-pass">رمز عبور</label>
          <input id="am-pass" name="password" type="password" dir="ltr" maxlength="128" required placeholder="حداقل ۸ کاراکتر">
          <small id="am-pass-hint"></small>
        </div>
        <button class="btn btn-primary btn-block" type="submit" id="am-submit"></button>
      </form>
      <p class="form-note">مدیر هستید؟ <a href="/admin" id="am-go-admin">ورود به پنل مدیریت</a></p>
    `);

    const titleEl = $("#am-title", m.el);
    const subEl = $("#am-sub", m.el);
    const errEl = $("#am-err", m.el);
    const form = $("#am-form", m.el);
    const emailWrap = $("#am-email-wrap", m.el);
    const loginLbl = $("#am-login-lbl", m.el);
    const loginHint = $("#am-login-hint", m.el);
    const passHint = $("#am-pass-hint", m.el);
    const passInput = $("#am-pass", m.el);
    const submitBtn = $("#am-submit", m.el);

    function syncTab() {
      m.el.querySelectorAll("[data-am-tab]").forEach((b) => b.classList.toggle("active", b.dataset.amTab === current));
      const reg = current === "register";
      titleEl.textContent = reg ? "ساخت حساب دانشجو" : "ورود به حساب دانشجو";
      subEl.textContent = reason || (reg ? "با ساخت حساب، پیشرفت شما در تمرین‌های سرور ذخیره می‌شود." : "برای حل تمرین‌های رسمی سرور و مشاهده‌ی کارنامه وارد شوید.");
      emailWrap.hidden = !reg;
      loginLbl.textContent = reg ? "نام کاربری (انگلیسی)" : "نام کاربری یا ایمیل";
      loginHint.textContent = reg ? "با حرف انگلیسی کوچک شروع شود (۳ تا ۳۰ کاراکتر، فقط a-z و 0-9 و _ و -)." : "";
      passHint.textContent = reg ? "حداقل ۸ کاراکتر غیرقابل حدس و متفاوت از نام کاربری و ایمیل." : "";
      passInput.autocomplete = reg ? "new-password" : "current-password";
      submitBtn.textContent = reg ? "ساخت حساب و ورود" : "ورود به حساب";
      errEl.hidden = true;
    }

    m.el.querySelectorAll("[data-am-tab]").forEach((b) => {
      b.addEventListener("click", () => { current = b.dataset.amTab; syncTab(); });
    });
    $("#am-go-admin", m.el).addEventListener("click", (ev) => { ev.preventDefault(); m.close(); navigate("/admin"); });
    syncTab();

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      errEl.hidden = true;
      const login = form.login.value.trim();
      const email = form.email.value.trim();
      const password = form.password.value;
      if (!login || !password || (current === "register" && !email)) {
        errEl.textContent = "لطفاً همه‌ی فیلدهای لازم را کامل کنید.";
        errEl.hidden = false;
        return;
      }
      submitBtn.classList.add("is-loading");
      submitBtn.disabled = true;
      try {
        await api(`/api/auth/${current}`, {
          method: "POST",
          body: { login, password, email: current === "register" ? email : "" },
        });
        await refreshState();
        store.logActivity(current === "register" ? "join" : "login", null, current === "register" ? "به Codino پیوستی" : "ورود به حساب");
        m.close();
        toast(current === "register" ? "حساب شما ساخته شد" : "خوش برگشتی!", `${appState.user?.username || ""}`, "success", 3000);
        if (onSuccess) onSuccess();
        else route();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
        submitBtn.classList.remove("is-loading");
        submitBtn.disabled = false;
      }
    });
  }

  function renderAuthSlot() {
    const slot = $("#auth-slot");
    if (!slot) return;
    $$("[data-admin-only]").forEach((el) => { el.hidden = !isAdmin(); });
    if (appState.user) {
      const uname = appState.user.username || "کاربر";
      slot.innerHTML = `
        <div class="user-menu">
          <button class="user-chip" id="user-chip" type="button" aria-haspopup="true" aria-expanded="false">
            <span class="avatar">${esc(uname.slice(0, 1).toUpperCase())}</span>
            <span class="user-name">${esc(uname)}</span>
            ${ico("chevronDown", "chip-chev")}
          </button>
          <div class="user-dropdown" id="user-dropdown" role="menu">
            ${isAdmin()
              ? `<a role="menuitem" href="/admin">${ico("settings")} پنل مدیریت</a>`
              : `<a role="menuitem" href="/#/dashboard">${ico("dashboard")} داشبورد من</a>
                 <a role="menuitem" href="/#/chapter/flowchart">${ico("flow")} فصل فلوچارت</a>
                 <a role="menuitem" href="/#/problems?status=solved">${ico("checkCircle")} حل‌شده‌ها</a>
                 <a role="menuitem" href="/#/problems?status=bookmarked">${ico("bookmark")} ذخیره‌شده‌ها</a>`}
            <button role="menuitem" id="logout-btn" type="button">${ico("logout")} خروج از حساب</button>
          </div>
        </div>`;
      const chip = $("#user-chip", slot);
      const dd = $("#user-dropdown", slot);
      chip.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = dd.classList.toggle("open");
        chip.setAttribute("aria-expanded", String(open));
      });
      $("#logout-btn", slot).addEventListener("click", async () => {
        try { await api("/api/logout", { method: "POST", body: {} }); } catch { /* ignore */ }
        await refreshState();
        toast("خارج شدید", "نشست کاربری بسته شد.", "info", 2600);
        route();
      });
      return;
    }

    slot.innerHTML = `
      <button class="btn btn-sm btn-outline guest-register" type="button" data-auth-btn="register">ثبت‌نام</button>
      <button class="btn btn-sm btn-primary" type="button" data-auth-btn="login">ورود</button>`;
    slot.querySelectorAll("[data-auth-btn]").forEach((btn) => {
      btn.addEventListener("click", () => openStudentAuthModal({ mode: btn.dataset.authBtn }));
    });
  }

  // =========================================================================
  // Page 1: Home (#/)
  // =========================================================================
  function renderHome() {
    setTitle(null);
    const chapterCards = EDU_CHAPTERS.map((ch) => {
      const pr = eduChapterProgress(ch.id);
      return `
        <a class="card card-hover ch-card" href="/#/chapter/${encodeURIComponent(ch.id)}">
          <span class="ch-num">${fa(ch.order)}</span>
          <div class="ch-card-top">
            <span class="ch-ico">${chIco(ch)}</span>
            <div><h3>${esc(ch.title)}</h3><p class="ch-sub">${esc(ch.subtitle || "")}</p></div>
          </div>
          <p class="ch-desc">${esc(ch.description || "")}</p>
          <div class="ch-meta">
            <span>${ico("book")} ${fa(ch.problem_count || pr.total)} تمرین</span>
            <span>${ico("clock")} ${fa(ch.minutes || 20)} دقیقه</span>
          </div>
          <div class="progress"><span style="width:${pr.percent}%"></span></div>
          <div class="ch-card-foot"><span>${pr.solved ? `${fa(pr.solved)} از ${fa(pr.total)} حل شده` : "شروع نشده"}</span><b>${fa(pr.percent)}٪</b></div>
        </a>`;
    }).join("");

    const serverBanner = appState.items.length ? `
      <section class="section-tight">
        <div class="shell">
          <div class="resume-card" style="margin-bottom:0">
            <span class="ch-ico">${ico("sparkles")}</span>
            <div class="resume-txt">
              <h3>تمرین‌های رسمی سرور (داوری آنلاین + تولیدشده با AI)</h3>
              <p>هم‌اکنون <b>${fa(appState.items.length)}</b> تمرین رسمی در <b>${fa(appState.cats.length)}</b> دسته‌بندی روی سرور فعال است${isStudent() ? ` · ${fa(appState.solved.size)} تمرین حل کرده‌اید` : ""}.</p>
            </div>
            <a class="btn btn-primary" href="/#/problems?source=server">${ico("play")} مشاهده تمرین‌های رسمی</a>
          </div>
        </div>
      </section>` : "";

    view.innerHTML = `
      <section class="welcome"><div class="shell launch">
        <div class="welcome-copy">
          <span class="welcome-label"><span aria-hidden="true">✦</span> کارگاه تعاملی برنامه‌نویسی</span>
          <h1>از اولین ایده<br>تا <em>اولین برنامه</em></h1>
          <p>با کودی همراه شو. مسیر حل مسئله را با فلوچارت بکش، با C++ یا Python کد بنویس و نتیجه و داوری واقعی را همان‌جا ببین.</p>
          <div class="welcome-actions">
            <a class="btn btn-primary btn-lg" href="/#/path">شروع یادگیری <span aria-hidden="true">←</span></a>
            <a class="btn btn-lg" href="/#/problems">بانک تمرین‌ها</a>
          </div>
        </div>
        <div class="welcome-friend">
          <div class="bubble" id="home-kodi-bubble" aria-live="polite">سلام، من کودی‌ام!</div>
          <button type="button" class="character" id="home-kodi-btn" title="یک نکته از کودی" aria-label="یک نکته از کودی">
            <span class="char-dash" aria-hidden="true"></span>
            ${kodiSvg("hero-kodi")}
          </button>
        </div>
        <div class="welcome-demo">
          <div class="lesson-window" dir="ltr">
            <div class="lesson-header">
              <span class="traffic" aria-hidden="true"><i></i><i></i><i></i></span>
              <strong>main.cpp</strong>
              <button type="button" id="replay" title="نمایش دوباره" aria-label="نمایش دوباره">↻</button>
            </div>
            <div class="lesson-code"><pre id="lineNos" aria-hidden="true"></pre><pre id="typing" aria-hidden="true"></pre><pre class="screen-code" id="forReader"></pre></div>
            <div class="lesson-console"><span class="demo-out" hidden>output <b aria-live="polite"></b></span></div>
          </div>
        </div>
      </div></section>

      ${serverBanner}

      <section class="section">
        <div class="shell">
          <div class="section-head">
            <div><span class="eyebrow">${ico("zap")} تجربه‌ی واقعی</span>
            <h2>چیزی شبیه یک کلاس برنامه‌نویسی، اما در مرورگر</h2>
            <p>همه‌ی اجزای لازم برای یادگیری مؤثر در یکجا: درس‌نامه، مثال، کارگاه فلوچارت، ویرایشگر شبیه VS Code و داوری واقعی سمت سرور.</p></div>
          </div>
          <div class="grid-4">
            <div class="card feature-card"><span class="feature-ico">${ico("terminal")}</span><h3>اجرای کد و کارگاه C++</h3><p>ویرایشگر پیشرفته با پیشنهاد کد (Ctrl+Space)، اجرای محلی JSCPP و اتصال به کامپایلر Judge0.</p></div>
            <div class="card feature-card"><span class="feature-ico">${ico("flow")}</span><h3>کارگاه دوگانه‌ی فلوچارت</h3><p>هم تمرین‌های آموزشی معیارمحور و هم موتور اجرایی واقعی فلوچارت سمت سرور با ردیابی گام‌به‌گام.</p></div>
            <div class="card feature-card"><span class="feature-ico">${ico("route")}</span><h3>مسیر ۱۱ فصلی</h3><p>از فلوچارت تا ساختمان داده، با درس‌نامه‌ی فارسی، مثال‌های Python/C++، راهنمای مرحله‌به‌مرحله و راه‌حل.</p></div>
            <div class="card feature-card"><span class="feature-ico">${ico("sparkles")}</span><h3>هوش مصنوعی یکپارچه</h3><p>تولید تمرین‌های جدید و سناریومحور با آزمون خودکار توسط مدیر در پنل مدیریت.</p></div>
          </div>
        </div>
      </section>

      <section class="section section-alt">
        <div class="shell">
          <div class="section-head">
            <div><span class="eyebrow">${ico("book")} نقشه‌ی راه</span>
            <h2>مسیر کامل، از پایه تا ساختمان داده</h2>
            <p>ترتیب فصل‌ها طوری چیده شده که هر مفهوم روی مفهوم قبلی سوار شود.</p></div>
            <a class="btn btn-outline" href="/#/path">مشاهده‌ی مسیر کامل ${ico("arrowLeft")}</a>
          </div>
          <div class="chapter-grid">${chapterCards}</div>
        </div>
      </section>

      <section class="section">
        <div class="shell">
          <div class="section-head">
            <div><span class="eyebrow">${ico("compass")} چطور کار می‌کند؟</span><h2>یادگیری در چهار گام</h2>
            <p>لازم نیست از قبل چیزی بدانید؛ فقط شروع کنید.</p></div>
          </div>
          <div class="steps">
            <div class="card step"><h3>فصل را انتخاب کن</h3><p>در مسیر یادگیری، فصل مناسب سطح فعلی‌ات را باز کن و درس‌نامه را بخوان.</p></div>
            <div class="card step"><h3>مثال‌ها را ببین</h3><p>هر مفهوم با کد پایتون و C++ و خروجی واقعی نشان داده می‌شود.</p></div>
            <div class="card step"><h3>تمرین را حل کن</h3><p>در کارگاه فلوچارت یا ویرایشگر کد بنویس، اجرا کن و پاسخ را برای داوری بفرست.</p></div>
            <div class="card step"><h3>پیشرفتت را ببین</h3><p>امتیاز، سطح، روزهای پیوسته و آمار تمرین‌های سرور و آموزشی را در داشبورد ببین.</p></div>
          </div>
        </div>
      </section>

      <section class="section-tight home-mascot">
        <div class="shell">
          ${kodiNote({
            title: "سلام، من کودی‌ام!",
            text: "راهنمای کوچک تو در Codino. قرار نیست از اول همه‌چیز را بدانی؛ فقط قدم اول را بردار و مسیر را قدم‌به‌قدم جلو برو.",
            points: [
              "از فصل‌ها به ترتیب شروع کن؛ هر درس روی درس قبلی سوار می‌شود.",
              "کد مثال‌ها را خودت اجرا کن و خروجی را حدس بزن.",
              "برای ثبت امتیاز تمرین‌های رسمی سرور، یک حساب دانشجو بساز.",
            ],
            links: [
              { href: "/#/path", label: "شروع مسیر یادگیری", icon: "route" },
              { href: "/#/chapter/flowchart", label: "فصل فلوچارت", icon: "flow", ghost: true },
            ],
          })}
        </div>
      </section>

      <section class="section-tight">
        <div class="shell">
          <div class="cta-band">
            <div>
              <h2>امروز اولین تمرین را حل کن</h2>
              <p>تمرین‌های آموزشی فصل‌ها حتی بدون ثبت‌نام باز می‌شوند؛ برای کارگاه رسمی سرور و ماندگاری در دیتابیس، حساب دانشجو بساز.</p>
            </div>
            <a class="btn btn-lg" href="${appState.user ? "/#/dashboard" : "/#/path"}">${appState.user ? "رفتن به داشبورد" : "ورود به مسیر یادگیری"} ${ico("arrowLeft")}</a>
          </div>
        </div>
      </section>`;

    const lines = ["سلام، من کودی‌ام!", "از یه تمرین ساده شروع کن.", "با Ctrl+Space پیشنهادهای کد رو ببین!"];
    let li = 0;
    $("#home-kodi-btn", view)?.addEventListener("click", () => {
      li = (li + 1) % lines.length;
      const b = $("#home-kodi-bubble", view);
      if (b) b.textContent = lines[li];
    });

    const typing = $("#typing", view);
    const out = $(".demo-out", view);
    const reader = $("#forReader", view);
    const lineNos = $("#lineNos", view);
    let rafId = 0;
    function playDemo() {
      cancelAnimationFrame(rafId);
      if (!typing || !out || !reader) return;
      out.hidden = true;
      const tokens = [
        ["k", "#include "], ["s", "<iostream>\n"],
        ["k", "using namespace "], ["", "std;\n\n"],
        ["t", "int "], ["f", "main"], ["", "() {\n  "],
        ["f", "cout"], ["", " << "], ["s", '"Codino"'], ["", ";\n  "],
        ["k", "return "], ["n", "0"], ["", ";\n}"],
      ];
      reader.textContent = tokens.map((x) => x[1]).join("");
      lineNos.textContent = reader.textContent.split("\n").map((_, i) => i + 1).join("\n");
      typing.replaceChildren();
      typing.classList.add("writing");
      const spans = tokens.map(([cls]) => { const s = document.createElement("span"); s.className = cls; typing.append(s); return s; });
      const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
      let start;
      function step(ts) {
        if (!typing.isConnected) return;
        start ??= ts;
        let rem = reduce ? Infinity : Math.floor((ts - start) / 26);
        tokens.forEach(([, txt], i) => {
          const slice = txt.slice(0, Math.max(0, rem));
          if (spans[i].textContent !== slice) spans[i].textContent = slice;
          rem -= txt.length;
        });
        if (rem < 0) rafId = requestAnimationFrame(step);
        else {
          typing.classList.remove("writing");
          out.querySelector("b").textContent = "Codino";
          out.hidden = false;
        }
      }
      rafId = requestAnimationFrame(step);
    }
    $("#replay", view)?.addEventListener("click", playDemo);
    playDemo();
    return () => cancelAnimationFrame(rafId);
  }

  // =========================================================================
  // Page 2: Learning Path (#/path)
  // =========================================================================
  function renderPath() {
    setTitle("مسیر یادگیری");
    const chapterStats = EDU_CHAPTERS.map((ch) => ({ ch, pr: eduChapterProgress(ch.id) }));
    const eduSolved = chapterStats.reduce((s, x) => s + x.pr.solved, 0);
    const eduTotal = chapterStats.reduce((s, x) => s + x.pr.total, 0);
    const srvSolved = appState.solved.size;
    const srvTotal = appState.items.length;
    const allSolved = eduSolved + srvSolved;
    const allTotal = eduTotal + srvTotal;
    const overallPct = allTotal ? Math.round((allSolved * 1000) / allTotal) / 10 : 0;

    const last = store.getLastPosition();
    let resumeHref = EDU_CHAPTERS[0]?.first_problem ? `/#/problem/${encodeURIComponent(EDU_CHAPTERS[0].first_problem)}` : "/#/problems";
    let resumeLabel = "شروع مسیر یادگیری";
    let resumeDetail = EDU_CHAPTERS[0] ? `${EDU_CHAPTERS[0].title} — از اولین تمرین` : "";
    if (last?.problem_id) {
      resumeHref = last.problem_id.startsWith("flow-") ? `/#/flowchart/${encodeURIComponent(last.problem_id)}` : `/#/problem/${encodeURIComponent(last.problem_id)}`;
      resumeLabel = "ادامه از جایی که رها کردی";
      const cObj = EDU_CH_MAP.get(last.chapter_id);
      resumeDetail = last.title || (cObj ? `${cObj.title} — ${last.problem_id}` : last.problem_id);
    }
    const activeIdx = chapterStats.findIndex((x) => x.pr.percent < 100);

    view.innerHTML = `
      <div class="shell">
        <div class="page-head">
          <div class="crumbs"><a href="/#/">خانه</a>${ico("chevronLeft")}<span>مسیر یادگیری</span></div>
          <span class="eyebrow">${ico("route")} نقشه‌ی راه</span>
          <h1>مسیر یادگیری، از فلوچارت تا ساختمان داده</h1>
          <p>فصل‌ها را به ترتیب طی کن. هر فصل شامل درس‌نامه‌ی فارسی، مثال‌های اجراشده و تمرین‌های آموزشی است؛ تمرین‌های رسمی سرور نیز در کنار آن قابل دسترسی‌اند.</p>
        </div>

        <div class="section-tight">
          <div class="resume-card">
            <span class="ring" style="--p:${overallPct};--size:58px;--ring:6px"><b>${fa(overallPct)}٪</b></span>
            <div class="resume-txt">
              <h3>${esc(resumeLabel)}</h3>
              <p>${esc(resumeDetail)}</p>
            </div>
            <a class="btn btn-primary" href="${resumeHref}">${ico("play")} ادامه‌ی یادگیری</a>
            <div class="resume-txt" style="flex:none;min-width:150px;text-align:center">
              <b style="font-size:1.25rem;font-variant-numeric:tabular-nums">${fa(allSolved)} / ${fa(allTotal)}</b>
              <p>کل تمرین‌های حل‌شده</p>
            </div>
          </div>
          ${!appState.user ? `<div class="solution-warn" style="margin-bottom:22px">${ico("info")}<p>تمرین‌های آموزشی فصل‌ها بدون ورود هم اجرا می‌شوند؛ برای باز کردن تمرین‌های رسمی سرور و ثبت در دیتابیس، <a href="#" id="path-open-reg">ثبت‌نام دانشجو</a> انجام بده.</p></div>` : ""}
        </div>

        ${appState.cats.length ? `
          <div class="row" style="justify-content:space-between;margin-bottom:12px">
            <h2 style="margin:0">${ico("sparkles")} دسته‌های تمرین رسمی سرور</h2>
            <a class="btn btn-sm btn-outline" href="/#/problems?source=server">همه‌ی تمرین‌های سرور ${ico("chevronLeft")}</a>
          </div>
          <div class="chapter-grid" style="margin-bottom:32px">
            ${appState.cats.map((cat) => {
              const list = appState.items.filter((i) => i.category === cat.id);
              const done = list.filter((i) => appState.solved.has(i.id)).length;
              const pct = list.length ? Math.round((done * 1000) / list.length) / 10 : 0;
              const isFlow = list[0]?.mode === "flow" || /فلوچارت|flowchart/i.test(cat.name);
              return `
                <a class="card card-hover ch-card" href="/#/problems?source=server&category=${encodeURIComponent(cat.id)}">
                  <div class="ch-card-top">
                    <span class="ch-ico">${ico(isFlow ? "flow" : "code")}</span>
                    <div><h3>${esc(cat.name)}</h3><p class="ch-sub">${isFlow ? "فلوچارت اجرایی سرور" : "تمرین C++ سرور"}</p></div>
                  </div>
                  <div class="progress"><span style="width:${pct}%"></span></div>
                  <div class="ch-card-foot"><span>${fa(done)} از ${fa(list.length)} حل شده</span><b>${fa(pct)}٪</b></div>
                </a>`;
            }).join("")}
          </div>` : ""}

        <h2 style="margin-bottom:14px">${ico("book")} مسیر آموزشی ۱۱ فصلی (درس‌نامه + مثال + تمرین)</h2>
        <div class="timeline">
          ${chapterStats.map(({ ch, pr }, idx) => {
            const done = pr.percent >= 100 && pr.total > 0;
            const active = idx === activeIdx;
            return `
              <div class="path-item ${done ? "done" : ""} ${active ? "active" : ""}">
                <span class="path-index">${done ? ico("check") : fa(ch.order)}</span>
                <a class="card card-hover path-card" href="/#/chapter/${encodeURIComponent(ch.id)}">
                  <span class="ch-ico">${chIco(ch)}</span>
                  <div>
                    <div class="row" style="gap:8px;margin-bottom:3px">
                      <h3>${esc(ch.title)}</h3>
                      ${done ? '<span class="badge badge-success">کامل شده</span>' : active ? '<span class="badge badge-brand">در حال یادگیری</span>' : ""}
                      ${ch.lang_note ? '<span class="badge">فقط C++</span>' : ""}
                    </div>
                    <p class="ch-sub">${esc(ch.subtitle || "")}</p>
                    <div class="ch-meta" style="margin:9px 0 0">
                      <span>${ico("book")} ${fa(ch.problem_count || pr.total)} تمرین</span>
                      <span>${ico("clock")} ${fa(ch.minutes || 20)} دقیقه</span>
                      <span>${ico("layers")} ${fa(ch.topics_count || 4)} سرفصل</span>
                    </div>
                  </div>
                  <div class="path-progress">
                    <div class="progress ${done ? "success" : ""}"><span style="width:${pr.percent}%"></span></div>
                    <small>${fa(pr.solved)} از ${fa(pr.total)} · ${fa(pr.percent)}٪</small>
                  </div>
                  <div class="path-actions">
                    <span class="btn btn-sm ${active ? "btn-primary" : "btn-outline"}">${done ? "مرور" : active ? "ادامه" : "شروع"} ${ico("chevronLeft")}</span>
                  </div>
                </a>
              </div>`;
          }).join("")}
        </div>
      </div>`;

    $("#path-open-reg", view)?.addEventListener("click", (ev) => {
      ev.preventDefault();
      openStudentAuthModal({ mode: "register" });
    });
  }

  // =========================================================================
  // Page 3: Full Chapter Reader (#/chapter/:id) — TOC, Kodi tips, Py/C++ Examples, Exercises
  // =========================================================================
  const DIFF_ORDER = ["easy", "medium", "hard", "advanced", "final"];
  const DIFF_HEADINGS = { easy: "تمرین‌های آسان", medium: "تمرین‌های متوسط", hard: "تمرین‌های سخت", advanced: "تمرین‌های پیشرفته", final: "تمرین جامع فصل" };
  const DIFF_SUBS = { easy: "برای گرم کردن و تثبیت مفهوم", medium: "ترکیب چند مفهوم از همین فصل", hard: "چالش بیشتر با همان ابزارها", advanced: "مسائل عمیق‌تر و ترکیبی", final: "جمع‌بندی کامل فصل در یک مسئله" };
  const LESSON_TIPS = [
    "هر تکه کدی که وسط درس دیدی، همان را در ویرایشگر امتحان کن؛ خواندنِ کد بدون اجرا کافی نیست.",
    "اگر جمله‌ای سنگین شد، برگرد و نمونه‌ی همان بخش را دوباره ببین؛ لازم نیست همه‌چیز را یک‌باره حفظ کنی.",
    "قبل از رفتن به بخش بعد، این بخش را با یک جمله‌ی خودت خلاصه کن.",
    "جدول‌های مقایسه و بخش «اشتباه‌های رایج» را رد نکن؛ بیشترین نکته همان‌جاست.",
  ];

  function wrapTables(html) {
    return String(html || "").replace(/<table/g, '<div class="table-scroll"><table').replace(/<\/table>/g, "</table></div>");
  }

  function renderChapter(id) {
    const detail = snapshot.chapterDetails?.[id];
    if (!detail) {
      view.innerHTML = `<div class="shell"><div class="empty" style="margin-top:40px">${ico("warning")}<h3>فصل پیدا نشد</h3><p>این فصل در مسیر آموزشی موجود نیست.</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="/#/path">بازگشت به مسیر</a></div></div></div>`;
      return;
    }

    const ch = detail.chapter;
    const sections = detail.sections || [];
    const examples = detail.examples || [];
    const idx = EDU_CHAPTERS.findIndex((c) => c.id === ch.id);
    const prevCh = EDU_CHAPTERS[idx - 1];
    const nextCh = EDU_CHAPTERS[idx + 1];
    setTitle(ch.title);

    if (id === "flowchart") {
      const local = store.getData();
      const flows = EDU_FLOWS.filter((f) => f.published !== false && f.active !== false)
        .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
      const solvedN = flows.filter((f) => local.flowProgress[f.id]?.solved_at).length;
      const pct = flows.length ? Math.round((solvedN * 1000) / flows.length) / 10 : 0;
      const maxPts = flows.reduce((s, f) => s + (f.points || 20), 0);
      const firstFlow = flows.find((f) => !local.flowProgress[f.id]?.solved_at) || flows[0];
      const serverFlows = appState.items.filter((it) => it.mode === "flow");

      view.innerHTML = `
        <div class="shell">
          <div class="page-head" style="padding-bottom:0">
            <div class="crumbs"><a href="/#/">خانه</a>${ico("chevronLeft")}<a href="/#/path">مسیر یادگیری</a>${ico("chevronLeft")}<span>${esc(ch.title)}</span></div>
          </div>

          <div class="chapter-hero">
            <span class="ch-ico">${chIco(ch)}</span>
            <div style="flex:1;min-width:240px">
              <div class="row" style="gap:9px;margin-bottom:6px">
                <span class="badge badge-brand">فصل ${fa(ch.order)}</span>
                <span class="badge">${ico("clock")} ${fa(ch.minutes)} دقیقه</span>
                <span class="badge">${ico("flow")} ${fa(flows.length)} تمرین کارگاه</span>
                <span class="badge">${esc(ch.level || "")}</span>
              </div>
              <h1>${esc(ch.title)}</h1>
              <p>${esc(ch.description || "")}</p>
            </div>
            <div class="hero-side">
              <span class="ring" style="--p:${pct};--size:76px;--ring:8px"><b>${fa(pct)}٪</b></span>
              <div>
                <div style="font-size:.78rem;color:var(--text-3);margin-bottom:6px">${fa(solvedN)} از ${fa(flows.length)} تمرین</div>
                ${firstFlow ? `<a class="btn btn-primary btn-sm" href="/#/flowchart/${encodeURIComponent(firstFlow.id)}">${ico("play")} ${solvedN ? "ادامه‌ی کارگاه" : "شروع کارگاه"}</a>` : ""}
              </div>
            </div>
          </div>

          ${kodiNote({
            title: "کودی: درس‌نامه‌ی تصویری فلوچارت",
            text: "اول درس‌نامه را بخوان، بعد در کارگاه فلوچارت، الگوریتم هر تمرین را با بلوک‌ها بساز و ارزیابی کن. تمرین‌های رسمی سرور علاوه بر ساختار، به‌صورت واقعی اجرا و داوری می‌شوند.",
            points: ["هر شرط باید دو مسیر «بله» و «خیر» داشته باشد.", "هر مسیر باید به بلوک «پایان» برسد.", "پیش‌نویس کارگاه خودکار ذخیره می‌شود."],
          })}

          <div class="chapter-layout">
            <div class="chapter-main">
              <div class="row" style="justify-content:space-between;margin-bottom:14px">
                <h2 style="margin:0;font-size:1.25rem">${ico("book")} درس‌نامه‌ی فصل</h2>
                <span class="badge">${fa(sections.length)} سرفصل</span>
              </div>
              ${sections.map((sec, i) => `
                <section class="card theory-section" id="theory-${i}">
                  <h2><span class="num">${fa(i + 1)}</span>${esc(sec.title)}</h2>
                  <div class="prose">${wrapTables(sec.html)}</div>
                </section>
                ${i === 0 && sections.length > 1 ? kodiTip({ title: "کودی", text: "هر بخش را که خواندی، الگوریتم همان بخش را در کارگاه پایین با بلوک‌ها بساز؛ دست‌ها یاد می‌گیرند، نه چشم‌ها." }) : ""}`).join("")}

              ${serverFlows.length ? `
                <div id="server-flows" class="exercise-block">
                  <h2>${ico("sparkles")} تمرین‌های فلوچارت رسمی سرور <span class="count">${fa(serverFlows.length)} تمرین اجرایی</span></h2>
                  <p class="muted" style="font-size:.85rem">این تمرین‌ها روی موتور واقعی فلوچارت سرور اجرا و روی آزمون‌های عددی داوری می‌شوند.</p>
                  <div class="exercise-list" style="margin-top:12px">
                    ${serverFlows.map((sf) => {
                      const done = appState.solved.has(sf.id);
                      return `<div class="exercise-row" data-open-srv="${esc(sf.id)}" style="cursor:pointer">
                        <span class="ex-status ${done ? "done" : ""}">${done ? ico("check") : ico("circle")}</span>
                        <span class="ex-main"><b>${esc(sf.title)}</b><small>فلوچارت اجرایی سرور · داوری خودکار روی آزمون‌ها</small></span>
                        <span class="ex-side"><span class="sync-server-badge">رسمی سرور</span>${diffBadge(sf.level)}</span>
                      </div>`;
                    }).join("")}
                  </div>
                </div>` : ""}

              <div id="exercises" class="exercise-block">
                <h2>${ico("flow")} کارگاه فلوچارت آموزشی <span class="count">${fa(flows.length)} تمرین · ${fa(maxPts)} امتیاز</span></h2>
                <p class="muted" style="font-size:.85rem">هر تمرین را با کشیدن بلوک‌ها بساز؛ ارزیابی قاعده‌محورِ ساختار و منطق فلوچارت بلافاصله در مرورگر انجام می‌شود.</p>
                <div class="flow-card-grid" style="margin-top:16px">
                  ${flows.map((fl, i) => {
                    const fp = local.flowProgress[fl.id] || {};
                    const solved = Boolean(fp.solved_at);
                    const fpPct = Math.max(0, Math.min(100, Number(fp.percent) || 0));
                    const shortStmt = String(fl.statement || "").replace(/\s+/g, " ").trim();
                    return `<a class="flow-ex-card ${solved ? "solved" : ""}" href="/#/flowchart/${encodeURIComponent(fl.id)}">
                      <div class="fec-top">
                        <span class="fec-num">${fa(String(i + 1).padStart(2, "0"))}</span>
                        ${diffBadge(fl.difficulty)}
                        <span class="fec-state ${solved ? "solved" : ""}">${ico(solved ? "checkCircle" : "circle")} ${solved ? "حل‌شده" : "حل نشده"}</span>
                      </div>
                      <h3>${esc(fl.title)}</h3>
                      <p>${esc(shortStmt.length > 150 ? `${shortStmt.slice(0, 150)}…` : shortStmt)}</p>
                      <div class="fec-tags">
                        <span class="tag">${ico("star")} ${fa(fl.points)} امتیاز</span>
                        ${fp.attempts ? `<span class="tag">${ico("history")} ${fa(fp.attempts)} تلاش</span>` : ""}
                        ${solved ? `<span class="tag">${fa(fp.best_score)} از ${fa(fp.max_score)}</span>` : ""}
                      </div>
                      ${fp.attempts ? `<div class="fec-progress"><div class="progress ${solved ? "success" : ""}"><span style="width:${fpPct}%"></span></div><small>${fa(fpPct)}٪</small></div>` : ""}
                      <div class="fec-foot"><span class="fec-go">${ico(solved ? "refresh" : "play")} ${solved ? "ویرایش و تلاش دوباره" : "ورود به کارگاه طراحی"}</span>${ico("chevronLeft")}</div>
                    </a>`;
                  }).join("")}
                </div>
              </div>

              <div class="row" style="justify-content:space-between;margin-top:34px;flex-wrap:wrap;gap:10px">
                <div>${prevCh ? `<a class="btn btn-outline" href="/#/chapter/${encodeURIComponent(prevCh.id)}">${ico("chevronRight")} ${esc(prevCh.title)}</a>` : ""}</div>
                <div>${nextCh ? `<a class="btn btn-primary" href="/#/chapter/${encodeURIComponent(nextCh.id)}">فصل بعد: ${esc(nextCh.title)} ${ico("chevronLeft")}</a>` : `<a class="btn btn-primary" href="/#/path">بازگشت به مسیر ${ico("arrowLeft")}</a>`}</div>
              </div>
            </div>

            <aside class="chapter-toc card">
              <h4>در این فصل</h4>
              <ol>
                ${sections.map((s, i) => `<li><a href="#theory-${i}" data-scroll="theory-${i}"><i>${fa(i + 1)}.</i> ${esc(s.title)}</a></li>`).join("")}
                ${serverFlows.length ? `<li><a href="#server-flows" data-scroll="server-flows">${ico("sparkles")} تمرین‌های رسمی سرور</a></li>` : ""}
                <li><a href="#exercises" data-scroll="exercises">${ico("flow")} کارگاه فلوچارت آموزشی</a></li>
              </ol>
              <div class="toc-outcomes">
                <h4>پس از این فصل می‌توانی</h4>
                <ul style="list-style:none;padding:0;margin:0">
                  ${(ch.outcomes || []).map((o) => `<li>${ico("check")}<span>${esc(o)}</span></li>`).join("")}
                </ul>
              </div>
              ${kodiTip({ title: "کودی کنارته", text: "هر وقت گیر کردی، دکمه‌ی راهنمای پایین صفحه را بزن؛ نکته‌ی همین صفحه را می‌گویم.", className: "kodi-tip--side" })}
            </aside>
          </div>
        </div>`;

      bindChapterExtras(examples);
      return;
    }

    // Standard programming chapter
    const probs = EDU_PROBLEMS.filter((p) => p.chapter === ch.id);
    const pr = eduChapterProgress(ch.id);
    const firstUnsolved = probs.find((p) => !store.isEduSolved(p.id)) || probs[0];
    const grouped = DIFF_ORDER.map((k) => ({ key: k, items: probs.filter((p) => p.difficulty === k) })).filter((g) => g.items.length);

    view.innerHTML = `
      <div class="shell">
        <div class="page-head" style="padding-bottom:0">
          <div class="crumbs"><a href="/#/">خانه</a>${ico("chevronLeft")}<a href="/#/path">مسیر یادگیری</a>${ico("chevronLeft")}<span>${esc(ch.title)}</span></div>
        </div>

        <div class="chapter-hero">
          <span class="ch-ico">${chIco(ch)}</span>
          <div style="flex:1;min-width:240px">
            <div class="row" style="gap:9px;margin-bottom:6px">
              <span class="badge badge-brand">فصل ${fa(ch.order)}</span>
              <span class="badge">${ico("clock")} ${fa(ch.minutes)} دقیقه</span>
              <span class="badge">${ico("book")} ${fa(probs.length)} تمرین</span>
              <span class="badge">${esc(ch.level || "")}</span>
              ${ch.lang_note ? '<span class="badge badge-warn">فقط C++</span>' : ""}
            </div>
            <h1>${esc(ch.title)}</h1>
            <p>${esc(ch.description || "")}</p>
          </div>
          <div class="hero-side">
            <span class="ring" style="--p:${pr.percent};--size:76px;--ring:8px"><b>${fa(pr.percent)}٪</b></span>
            <div>
              <div style="font-size:.78rem;color:var(--text-3);margin-bottom:6px">${fa(pr.solved)} از ${fa(pr.total)} تمرین</div>
              ${firstUnsolved ? `<a class="btn btn-primary btn-sm" href="/#/problem/${encodeURIComponent(firstUnsolved.id)}">${ico("play")} ${pr.solved ? "ادامه‌ی تمرین‌ها" : "شروع فصل"}</a>` : ""}
            </div>
          </div>
        </div>

        ${ch.lang_note ? `<div class="solution-warn" style="margin-bottom:22px">${ico("info")}<p>${esc(ch.lang_note)}</p></div>` : ""}

        ${kodiNote({
          title: `کودی: قبل از شروع «${ch.title}»`,
          text: `این فصل ${fa(sections.length)} سرفصل دارد. اول درس‌نامه را کامل بخوان، بعد مثال‌های حل‌شده را با کد پایتون و C++ مقایسه کن و در آخر سراغ تمرین‌ها برو.`,
          points: ["جدول‌های مقایسه و بخش «اشتباه‌های رایج» را رد نکن.", "خروجی مثال‌ها را قبل از دیدن جواب حدس بزن.", "برای هر تمرین، اول خودت تلاش کن؛ بعد راهنما را باز کن."],
          links: firstUnsolved ? [{ href: `/#/problem/${encodeURIComponent(firstUnsolved.id)}`, label: "شروع اولین تمرین", icon: "play" }] : [],
        })}

        <div class="chapter-layout">
          <div class="chapter-main">
            <div class="row" style="justify-content:space-between;margin-bottom:14px">
              <h2 style="margin:0;font-size:1.25rem">${ico("book")} درس‌نامه‌ی فصل</h2>
              <span class="badge">${fa(sections.length)} سرفصل</span>
            </div>
            ${sections.map((sec, i) => `
              <section class="card theory-section" id="theory-${i}">
                <h2><span class="num">${fa(i + 1)}</span>${esc(sec.title)}</h2>
                <div class="prose">${wrapTables(sec.html)}</div>
              </section>
              ${i === (sections.length > 2 ? 1 : 0) ? kodiTip({ title: "کودی", text: LESSON_TIPS[i % LESSON_TIPS.length] }) : ""}`).join("")}

            ${examples.length ? `
              <div class="row" style="justify-content:space-between;margin:28px 0 14px">
                <h2 style="margin:0;font-size:1.25rem">${ico("code")} مثال‌های حل‌شده</h2>
                <span class="badge">${fa(examples.length)} مثال</span>
              </div>
              ${kodiTip({ title: "قبل از دیدن جواب", text: "خروجی هر مثال را اول خودت حدس بزن، بعد تب Python و C++ را با هم مقایسه کن." })}
              <div class="stack">${examples.map((ex, i) => `
                <div class="card example-card" data-example="${i}">
                  <div class="example-head">
                    <h3>${ico("code")} ${esc(ex.title)}</h3>
                    <p>${esc(ex.body || "")}</p>
                  </div>
                  <div class="code-tabs">
                    <button class="code-tab active" type="button" data-ex="${i}" data-lang="cpp">C++</button>
                    <button class="code-tab" type="button" data-ex="${i}" data-lang="py">Python</button>
                  </div>
                  <div class="code-body">
                    <button class="copy-fab" type="button" data-copy-ex="${i}" data-lang="cpp">${ico("copy")} کپی</button>
                    <pre class="example-code code-hl code-hl--dark" data-code="${i}" data-lang="cpp">${highlightCode(ex.cpp || "", "cpp")}</pre>
                    <pre class="example-code code-hl code-hl--dark" data-code="${i}" data-lang="py" hidden>${highlightCode(ex.py || "", "py")}</pre>
                  </div>
                  ${ex.output ? `<div class="example-out"><b>خروجی نمونه</b><pre class="code-hl">${highlightData(ex.output)}</pre></div>` : ""}
                </div>`).join("")}</div>` : ""}

            <div id="exercises" class="exercise-block">
              <h2>${ico("target")} تمرین‌های فصل <span class="count">${fa(probs.length)} تمرین · ${fa(probs.reduce((s, p) => s + (p.points || 0), 0))} امتیاز</span></h2>
              ${kodiTip({ title: "نوبت تمرین", text: "از آسان‌ها شروع کن؛ اگر جایی گیر کردی، اول خودت تلاش کن و بعد تب راهنما را باز کن." })}
              ${grouped.map((g) => `
                <div style="margin-top:22px">
                  <div class="row" style="justify-content:space-between;margin-bottom:9px">
                    <h3 style="margin:0;font-size:.95rem;display:flex;align-items:center;gap:8px">${diffBadge(g.key)} ${DIFF_HEADINGS[g.key]}</h3>
                    <span class="badge">${fa(g.items.length)} تمرین</span>
                  </div>
                  <p class="dim" style="font-size:.76rem;margin:0 0 10px">${DIFF_SUBS[g.key]}</p>
                  <div class="exercise-list">${g.items.map((prb) => {
                    const done = store.isEduSolved(prb.id);
                    return `<a class="exercise-row" href="/#/problem/${encodeURIComponent(prb.id)}">
                      <span class="ex-status ${done ? "done" : ""}">${done ? ico("check") : ico("circle")}</span>
                      <span class="ex-main"><b>${esc(prb.title)}</b><small>${(prb.topics || []).slice(0, 3).map(esc).join(" · ")}</small></span>
                      <span class="ex-side">
                        ${prb.languages && prb.languages.length === 1 ? `<span class="tag">${prb.languages[0] === "cpp" ? "C++" : "Python"}</span>` : ""}
                        ${diffBadge(prb.difficulty)}
                        <span class="tag" style="min-width:44px;text-align:center">${fa(prb.points)} امتیاز</span>
                      </span>
                    </a>`;
                  }).join("")}</div>
                </div>`).join("")}
            </div>

            <div class="row" style="justify-content:space-between;margin-top:34px;flex-wrap:wrap;gap:10px">
              <div>${prevCh ? `<a class="btn btn-outline" href="/#/chapter/${encodeURIComponent(prevCh.id)}">${ico("chevronRight")} ${esc(prevCh.title)}</a>` : ""}</div>
              <div>${nextCh ? `<a class="btn btn-primary" href="/#/chapter/${encodeURIComponent(nextCh.id)}">فصل بعد: ${esc(nextCh.title)} ${ico("chevronLeft")}</a>` : `<a class="btn btn-primary" href="/#/path">بازگشت به مسیر ${ico("arrowLeft")}</a>`}</div>
            </div>
          </div>

          <aside class="chapter-toc card">
            <h4>در این فصل</h4>
            <ol>
              ${sections.map((s, i) => `<li><a href="#theory-${i}" data-scroll="theory-${i}"><i>${fa(i + 1)}.</i> ${esc(s.title)}</a></li>`).join("")}
              <li><a href="#exercises" data-scroll="exercises">${ico("target")} تمرین‌های فصل</a></li>
            </ol>
            <div class="toc-outcomes">
              <h4>پس از این فصل می‌توانی</h4>
              <ul style="list-style:none;padding:0;margin:0">
                ${(ch.outcomes || []).map((o) => `<li>${ico("check")}<span>${esc(o)}</span></li>`).join("")}
              </ul>
            </div>
            ${kodiTip({ title: "کودی کنارته", text: "هر وقت گیر کردی، دکمه‌ی راهنمای پایین صفحه را بزن؛ نکته‌ی همین صفحه را می‌گویم.", className: "kodi-tip--side" })}
          </aside>
        </div>
      </div>`;

    bindChapterExtras(examples);
  }

  function bindChapterExtras(examples) {
    const exMap = new Map(examples.map((ex, i) => [i, ex]));
    view.querySelectorAll("[data-ex]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.ex);
        const lang = btn.dataset.lang;
        const card = view.querySelector(`[data-example="${idx}"]`);
        card.querySelectorAll(".code-tab").forEach((t) => t.classList.toggle("active", t === btn));
        card.querySelectorAll(".example-code").forEach((pre) => { pre.hidden = pre.dataset.lang !== lang; });
        const cp = card.querySelector("[data-copy-ex]");
        if (cp) cp.dataset.lang = lang;
      });
    });
    view.querySelectorAll("[data-copy-ex]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ex = exMap.get(Number(btn.dataset.copyEx));
        if (!ex) return;
        copyText(btn.dataset.lang === "py" ? (ex.py || "") : (ex.cpp || ""), "کد مثال کپی شد");
      });
    });
    view.querySelectorAll("[data-scroll]").forEach((a) => {
      a.addEventListener("click", (ev) => {
        ev.preventDefault();
        document.getElementById(a.dataset.scroll)?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    view.querySelectorAll("[data-open-srv]").forEach((el) => {
      el.addEventListener("click", () => openServerExercise(el.dataset.openSrv));
    });
  }

  // =========================================================================
  // Page 4: Educational Problem Workspace (#/problem/:id) — Splitter, Hints, Solution, Py/C++
  // =========================================================================
  const VERDICT_META = {
    accepted: { label: "پاسخ درست", cls: "ok" },
    wrong_answer: { label: "پاسخ نادرست", cls: "fail" },
    runtime_error: { label: "خطای زمان اجرا", cls: "fail" },
    time_limit: { label: "محدودیت زمان", cls: "fail" },
    compile_error: { label: "خطای کامپایل", cls: "fail" },
    skipped: { label: "اجرا نشد", cls: "" },
  };

  function renderEduProblem(id) {
    const detail = snapshot.problemDetails?.[id];
    const prob = detail?.problem;
    if (!prob) {
      view.innerHTML = `<div class="shell"><div class="empty" style="margin-top:40px">${ico("warning")}<h3>تمرین پیدا نشد</h3><p>این تمرین در مجموعه تمرین‌های آموزشی یافت نشد.</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="/#/problems">بازگشت به بانک تمرین‌ها</a></div></div></div>`;
      return () => {};
    }

    const langs = prob.languages && prob.languages.length ? prob.languages : ["cpp", "py"];
    let lang = langs.includes(store.language) ? store.language : langs[0];
    let solved = store.isEduSolved(prob.id);
    let bookmarked = store.isBookmarked(prob.id);
    let hintsOpen = Math.min(Number(sessionStorage.getItem(`ca_hints_${prob.id}`) || 0) || 0, prob.hints?.length || 0);
    let solution = null;
    let ptab = "desc";
    let ctab = "output";
    let lastResult = null;
    let busy = false;
    const drafts = new Map();
    const starterFor = (l) => (l === "cpp" ? (prob.starter_cpp || "") : (prob.starter_py || ""));
    langs.forEach((l) => drafts.set(l, store.getDraft(prob.id, l) || starterFor(l)));

    setTitle(prob.title);
    store.setLastPosition(prob.id, prob.chapter, prob.title);

    view.innerHTML = `
      <div class="shell workspace" id="problem-ws">
        <div class="ws-topbar">
          <div class="ws-title">
            <div class="crumbs">
              <a href="/#/">خانه</a>${ico("chevronLeft")}
              <a href="/#/path">مسیر یادگیری</a>${ico("chevronLeft")}
              <a href="/#/chapter/${encodeURIComponent(prob.chapter)}">${esc(prob.chapter_title)}</a>${ico("chevronLeft")}
              <span>${esc(prob.id)}</span>
            </div>
            <h1>
              <span id="title-text">${esc(prob.title)}</span>
              <span id="solved-badge">${solved ? `<span class="badge badge-success">${ico("check")} حل شده</span>` : ""}</span>
            </h1>
            <div class="ws-meta">
              <span>${ico("book")} <a href="/#/chapter/${encodeURIComponent(prob.chapter)}">${esc(prob.chapter_title)}</a></span>
              ${diffBadge(prob.difficulty)}
              <span>${ico("star")} ${fa(prob.points)} امتیاز</span>
              <span>${ico("target")} تمرین ${fa(prob.position)} از ${fa(prob.chapter_problem_count)}</span>
              <span>${ico("clock")} ${fa(prob.time_limit || 2)} ثانیه</span>
              <span>${ico("shield")} ${fa(prob.test_count || (snapshot.judgeTests?.[prob.id]?.length || 0))} تست</span>
            </div>
          </div>
          <div class="ws-tools">
            ${prob.prev ? `<a class="btn btn-sm btn-outline" href="/#/problem/${encodeURIComponent(prob.prev.id)}" title="${esc(prob.prev.title)}">${ico("chevronRight")} قبلی</a>` : ""}
            ${prob.next ? `<a class="btn btn-sm btn-outline" href="/#/problem/${encodeURIComponent(prob.next.id)}" title="${esc(prob.next.title)}">بعدی ${ico("chevronLeft")}</a>` : ""}
            <button class="btn btn-sm ${bookmarked ? "btn-primary" : "btn-outline"}" id="bookmark-btn" type="button">${ico("bookmark")} <span>${bookmarked ? "ذخیره شده" : "ذخیره"}</span></button>
          </div>
        </div>

        <div class="ws-grid" id="ws-grid" style="--split:${Math.round(store.splitRatio * 100)}%">
          <section class="ws-pane problem-pane" aria-label="صورت مسئله">
            <div class="pane-tabs" role="tablist">
              <button class="pane-tab active" type="button" data-ptab="desc">توضیحات</button>
              <button class="pane-tab" type="button" data-ptab="hints">راهنما ${prob.hints?.length ? `<span class="badge" style="padding:0 6px;margin-inline-start:4px">${fa(prob.hints.length)}</span>` : ""}</button>
              <button class="pane-tab" type="button" data-ptab="solution">راه‌حل</button>
            </div>
            <div class="pane-body" id="pane-body"></div>
          </section>

          <div class="splitter" id="splitter" role="separator" aria-orientation="vertical" aria-label="تغییر اندازه‌ی پنل‌ها" title="برای تغییر اندازه بکشید"></div>

          <section class="ws-pane editor-pane" aria-label="ویرایشگر کد">
            <div class="editor-top">
              <div class="lang-switch" id="lang-switch" role="group" aria-label="زبان برنامه‌نویسی">
                <button type="button" data-lang="cpp" class="${lang === "cpp" ? "active" : ""}" ${langs.includes("cpp") ? "" : "disabled"}>C++</button>
                <button type="button" data-lang="py" class="${lang === "py" ? "active" : ""}" ${langs.includes("py") ? "" : "disabled"}>Python</button>
              </div>
              <span class="dim" id="draft-state" style="font-size:.72rem">ذخیره در مرورگر</span>
              <div class="editor-tools">
                <button class="tool-btn" id="font-down" type="button" title="کوچک‌تر کردن فونت">A−</button>
                <button class="tool-btn" id="font-up" type="button" title="بزرگ‌تر کردن فونت">A+</button>
                <button class="tool-btn" id="copy-code" type="button" title="کپی کد">${ico("copy")}</button>
                <button class="tool-btn" id="clear-code" type="button" title="پاک کردن">${ico("trash")}</button>
                <button class="tool-btn" id="reset-code" type="button" title="بازگشت به کد اولیه">${ico("refresh")}</button>
                <button class="tool-btn" id="save-code" type="button" title="ذخیره‌ی کد">${ico("save")}</button>
              </div>
            </div>
            <div class="editor-host" id="editor-host"></div>
            <div class="editor-actions">
              <div class="offline-code-note">${ico("info")} تمرین آموزشی فصل: اجرای C++ با JSCPP در مرورگر انجام می‌شود (پیشنهاد کد با Ctrl+Space). برای اجرای Python، پوشه‌ی <code>Codino/vendor/skulpt</code> را داخل <code>Codino/js/skulpt</code> کپی کنید.</div>
              <button class="btn btn-outline" id="run-btn" type="button">${ico("play")} اجرای کد</button>
              <button class="btn btn-primary" id="submit-btn" type="button">${ico("send")} ارسال و داوری</button>
              <span class="dim" id="action-state" style="font-size:.72rem;margin-inline-start:auto">Ctrl+Enter اجرا · Ctrl+Space پیشنهاد کد</span>
            </div>
            <div class="stdin-box" id="stdin-box">
              <div class="stdin-head" id="stdin-head" role="button" tabindex="0" aria-expanded="false">
                ${ico("terminal")} ورودی سفارشی (stdin)
                <span class="chev">${ico("chevronDown")}</span>
              </div>
              <div class="stdin-body">
                <textarea id="stdin" spellcheck="false" placeholder="ورودی برنامه را اینجا بنویسید…">${esc(prob.samples?.[0]?.input || "")}</textarea>
                <p class="stdin-hint">این متن هنگام «اجرای کد» به‌عنوان ورودی برنامه استفاده می‌شود.</p>
              </div>
            </div>
            <div class="console">
              <div class="console-head">
                <button class="console-tab active" type="button" data-ctab="output">خروجی</button>
                <button class="console-tab" type="button" data-ctab="tests">تست‌ها</button>
                <button class="console-tab" type="button" data-ctab="stderr">خطاها</button>
                <span class="console-status"><span class="dot" id="status-dot"></span><span id="console-status-text">آماده</span></span>
              </div>
              <div class="console-body" id="console-body"><span class="console-empty">برای دیدن خروجی، کد را اجرا کن یا پاسخ را ارسال کن.</span></div>
              <div class="verdict-bar info" id="verdict-bar" hidden></div>
            </div>
          </section>
        </div>
      </div>`;

    const paneBody = $("#pane-body", view);
    const consoleBody = $("#console-body", view);
    const verdictBar = $("#verdict-bar", view);
    const statusDot = $("#status-dot", view);
    const statusTxt = $("#console-status-text", view);
    const actionState = $("#action-state", view);
    const stdinBox = $("#stdin-box", view);
    const stdinEl = $("#stdin", view);
    const stdinHl = attachDataHighlighter(stdinEl);
    const draftState = $("#draft-state", view);
    const runBtn = $("#run-btn", view);
    const submitBtn = $("#submit-btn", view);

    const editor = mountEditor($("#editor-host", view), {
      value: drafts.get(lang) || "",
      language: lang,
      fontSize: store.fontSize,
      onChange: (val) => { drafts.set(lang, val); store.setDraft(prob.id, lang, val); },
      onRun: () => doRun(),
      onSave: () => saveDraft(false),
    });

    function saveDraft(silent = false) {
      const val = editor.getValue();
      drafts.set(lang, val);
      store.setDraft(prob.id, lang, val);
      draftState.textContent = "ذخیره شد";
      if (!silent) toast("پیش‌نویس ذخیره شد", "", "success", 2000);
    }

    function renderDesc() {
      const samples = prob.samples || [];
      paneBody.innerHTML = `
        ${solved ? `<div class="solved-banner">${ico("checkCircle")} این تمرین را قبلاً حل کرده‌ای. می‌توانی دوباره امتحان کنی یا راه‌حل را ببینی.</div>` : ""}
        ${solved ? "" : kodiNote({ compact: true, title: "کودی: قبل از کدنویسی", text: "صورت مسئله و نمونه‌ها را بخوان، ورودی دلخواه را در جعبه‌ی stdin بگذار و اول «اجرای کد» را بزن. تب «راهنما» هم قدم‌به‌قدم کمکت می‌کند.", className: "problem-mascot-note" })}
        ${prob.scenario ? `<div class="problem-scenario"><div class="ps-head">${ico("book")} سناریو</div><p>${prob.scenario}</p></div>` : ""}
        <div class="prose statement-block">${prob.statement || ""}</div>
        <div class="io-grid">
          <div class="io-box"><b>ورودی</b>${prob.input_format || ""}</div>
          <div class="io-box"><b>خروجی</b>${prob.output_format || ""}</div>
        </div>
        <div class="constraints-box"><b>${ico("info")} محدودیت‌ها</b>${prob.constraints || ""}</div>
        ${samples.length ? `<div class="samples">
          <h3 style="font-size:.92rem;margin:18px 0 10px">نمونه‌های ورودی و خروجی</h3>
          ${samples.map((sm, idx) => `
            <div class="sample">
              <div class="sample-head">
                <span>نمونه ${fa(idx + 1)}</span>
                <button class="btn btn-sm btn-ghost" type="button" data-load-sample="${idx}">${ico("play")} بارگذاری در ورودی</button>
              </div>
              <div class="sample-cols">
                <div class="sample-col"><b>ورودی</b><pre class="code-hl">${highlightData(sm.input)}</pre></div>
                <div class="sample-col"><b>خروجی</b><pre class="code-hl">${highlightData(sm.output)}</pre></div>
              </div>
            </div>`).join("")}
        </div>` : ""}`;
      paneBody.querySelectorAll("[data-load-sample]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const sm = samples[Number(btn.dataset.loadSample)];
          if (!sm) return;
          stdinEl.value = sm.input;
          stdinHl?.refresh();
          stdinBox.classList.add("open");
          $("#stdin-head", view).setAttribute("aria-expanded", "true");
          toast("ورودی نمونه بارگذاری شد", "", "info", 2000);
        });
      });
    }

    function renderHints() {
      const hints = prob.hints || [];
      const pct = hints.length ? Math.round((hintsOpen / hints.length) * 100) : 0;
      paneBody.innerHTML = `
        <div class="statement-block"><h3 style="font-size:.95rem">راهنماهای مرحله‌به‌مرحله</h3><p class="muted" style="font-size:.85rem">هر راهنما یک قدم به حل مسئله نزدیک‌ترت می‌کند.</p></div>
        ${hints.length ? `
          <div class="row" style="justify-content:space-between;margin-bottom:10px">
            <span class="badge badge-brand">${fa(hintsOpen)} از ${fa(hints.length)} راهنما</span>
            <div class="progress" style="width:120px"><span style="width:${pct}%"></span></div>
          </div>
          <div class="hint-list">${hints.slice(0, hintsOpen).map((ht, i) => `<div class="hint-item"><span class="hint-n">${fa(i + 1)}</span><div>${ht}</div></div>`).join("")}</div>
          ${hintsOpen < hints.length
            ? `<div class="hint-locked"><p>${hintsOpen === 0 ? "تا حالا راهنمایی باز نکرده‌ای." : "راهنمای بعدی جزئیات بیشتری دارد."}</p><button class="btn btn-primary" type="button" id="reveal-hint">${ico("lightbulb")} نمایش راهنمای ${fa(hintsOpen + 1)}</button></div>`
            : `<div class="solution-warn" style="margin-top:14px">${ico("checkCircle")}<p>همه‌ی راهنماها را دیده‌ای.</p></div>`}`
          : `<div class="empty">${ico("info")}<h3>راهنمایی ثبت نشده</h3></div>`}`;
      $("#reveal-hint", paneBody)?.addEventListener("click", () => {
        hintsOpen = Math.min(hints.length, hintsOpen + 1);
        try { sessionStorage.setItem(`ca_hints_${prob.id}`, String(hintsOpen)); } catch { /* ignore */ }
        renderHints();
      });
    }

    function renderSolution() {
      if (!solution) {
        paneBody.innerHTML = `
          <div class="solution-warn">${ico("warning")}<p>راه‌حل را قبل از تلاش جدی باز نکن. اول خودت کد بزن و بعد راه‌حل مرجع را ببین.</p></div>
          <div class="hint-locked"><p>راه‌حل شامل توضیح الگوریتم و کد مرجع است.</p><button class="btn btn-outline" type="button" id="load-solution">${ico("eye")} نمایش راه‌حل</button></div>`;
        $("#load-solution", paneBody)?.addEventListener("click", () => {
          solution = snapshot.solutions?.[prob.id] || { explanation: "راه‌حلی برای این تمرین ثبت نشده است.", solution_cpp: "", solution_py: "", hints: [] };
          renderSolution();
        });
        return;
      }
      const solLang = (lang === "py" && solution.solution_py) ? "py" : (solution.solution_cpp ? "cpp" : "py");
      paneBody.innerHTML = `
        <div class="statement-block"><h3 style="font-size:.95rem;display:flex;gap:7px;align-items:center">${ico("lightbulb")} توضیح راه‌حل</h3><div class="prose">${solution.explanation || ""}</div></div>
        <div class="card" style="overflow:hidden">
          <div class="code-tabs">
            ${solution.solution_cpp ? `<button class="code-tab ${solLang === "cpp" ? "active" : ""}" type="button" data-sol-lang="cpp">C++</button>` : ""}
            ${solution.solution_py ? `<button class="code-tab ${solLang === "py" ? "active" : ""}" type="button" data-sol-lang="py">Python</button>` : ""}
          </div>
          <div class="code-body">
            <button class="copy-fab" type="button" id="copy-sol-btn">${ico("copy")} کپی</button>
            ${solution.solution_cpp ? `<pre class="example-code code-hl code-hl--dark" data-sol-code="cpp" ${solLang === "cpp" ? "" : "hidden"}>${highlightCode(solution.solution_cpp, "cpp")}</pre>` : ""}
            ${solution.solution_py ? `<pre class="example-code code-hl code-hl--dark" data-sol-code="py" ${solLang === "py" ? "" : "hidden"}>${highlightCode(solution.solution_py, "py")}</pre>` : ""}
          </div>
        </div>
        <button class="btn btn-outline btn-sm" type="button" id="use-solution" style="margin-top:12px">${ico("copy")} قرار دادن در ویرایشگر</button>`;
      paneBody.querySelectorAll("[data-sol-lang]").forEach((b) => {
        b.addEventListener("click", () => {
          const sl = b.dataset.solLang;
          paneBody.querySelectorAll("[data-sol-lang]").forEach((x) => x.classList.toggle("active", x === b));
          paneBody.querySelectorAll("[data-sol-code]").forEach((x) => { x.hidden = x.dataset.solCode !== sl; });
        });
      });
      $("#copy-sol-btn", paneBody)?.addEventListener("click", () => {
        const vis = [...paneBody.querySelectorAll("[data-sol-code]")].find((x) => !x.hidden);
        copyText(vis?.textContent || "", "راه‌حل کپی شد");
      });
      $("#use-solution", paneBody)?.addEventListener("click", () => {
        const code = lang === "cpp" ? (solution.solution_cpp || solution.solution_py) : (solution.solution_py || solution.solution_cpp);
        if (code) {
          editor.setValue(code);
          drafts.set(lang, code);
          store.setDraft(prob.id, lang, code);
          toast("راه‌حل در ویرایشگر قرار گرفت", "", "info", 2400);
          switchPtab("desc");
        }
      });
    }

    function switchPtab(next) {
      ptab = next;
      $$("[data-ptab]", view).forEach((b) => b.classList.toggle("active", b.dataset.ptab === next));
      if (next === "desc") renderDesc();
      else if (next === "hints") renderHints();
      else renderSolution();
    }

    function paintConsole() {
      if (!lastResult) return;
      if (lastResult.type === "run") {
        if (ctab === "tests") {
          consoleBody.className = "console-body";
          consoleBody.innerHTML = '<div class="console-empty">برای داوری همه‌ی تست‌ها، دکمه‌ی «ارسال و داوری» را بزن.</div>';
          return;
        }
        if (ctab === "stderr") {
          consoleBody.className = "console-body stderr";
          consoleBody.textContent = lastResult.stderr || "خطایی ثبت نشد.";
          return;
        }
        consoleBody.className = "console-body";
        if (lastResult.compile_error) {
          consoleBody.innerHTML = `<span class="console-err">${esc(lastResult.stderr || "خطای کامپایل")}</span>`;
          return;
        }
        let html = lastResult.stdout ? highlightData(lastResult.stdout) : esc("برنامه خروجی‌ای تولید نکرد.");
        if (lastResult.timed_out && !lastResult.stderr) html += esc("\n⏱ زمان اجرا به پایان رسید.");
        if (lastResult.stderr) html += `<span class="console-err">${esc(lastResult.stderr)}</span>`;
        consoleBody.innerHTML = html;
        return;
      }

      if (ctab === "output") {
        consoleBody.className = lastResult.verdict === "compile_error" ? "console-body stderr" : "console-body";
        consoleBody.textContent = lastResult.verdict === "compile_error"
          ? (lastResult.compile_message || lastResult.message)
          : lastResult.verdict === "accepted"
          ? `همه‌ی ${fa(lastResult.total)} تست با موفقیت پاس شد.\nزمان کل: ${fa(lastResult.time_ms)} میلی‌ثانیه\nامتیاز این تمرین: ${fa(prob.points)}`
          : `${fa(lastResult.passed)} از ${fa(lastResult.total)} تست پاس شد. تب «تست‌ها» را ببین.`;
        return;
      }
      if (ctab === "stderr") {
        const errs = (lastResult.results || []).filter((r) => r.stderr);
        consoleBody.className = "console-body stderr";
        consoleBody.textContent = lastResult.verdict === "compile_error"
          ? (lastResult.compile_message || "خطای کامپایل")
          : errs.length ? errs.map((r) => `— تست ${r.index + 1}\n${r.stderr}`).join("\n\n") : "خطای زمان اجرا ثبت نشده است.";
        return;
      }

      consoleBody.className = "console-body tests";
      const rows = lastResult.results || [];
      if (!rows.length) {
        consoleBody.innerHTML = `<div class="console-empty">${lastResult.verdict === "compile_error" ? "کد کامپایل نشد." : "نتیجه‌ی تستی موجود نیست."}</div>`;
        return;
      }
      consoleBody.innerHTML = `<div class="test-list">
        <div class="row" style="justify-content:space-between;margin-bottom:4px;font-size:.76rem;color:var(--text-3)">
          <span>${fa(lastResult.passed)} از ${fa(lastResult.total)} تست پاس شد</span>
          <span>${fa(lastResult.time_ms)}ms</span>
        </div>
        ${rows.map((r) => {
          const m = VERDICT_META[r.status] || { label: r.status, cls: "" };
          const hasDet = r.input !== undefined || r.expected !== undefined || r.actual !== undefined || r.stderr;
          return `<div class="test-block">
            <div class="test-row ${m.cls}" data-toggle-test="${r.index}" style="${hasDet ? "cursor:pointer" : ""}">
              <span class="t-n">${r.status === "accepted" ? ico("check") : fa(r.index + 1)}</span>
              <span>${r.sample ? "تست نمونه" : "تست پنهان"} ${fa(r.index + 1)}</span>
              ${r.time_ms ? `<span class="t-time">${fa(r.time_ms)}ms</span>` : ""}
              <span class="t-status">${m.label}</span>
            </div>
            ${hasDet ? `<div class="test-detail" hidden>
              ${r.input !== undefined ? `<div><b>ورودی</b><pre class="code-hl">${highlightData(r.input)}</pre></div>` : ""}
              ${r.expected !== undefined ? `<div><b>انتظار</b><pre class="code-hl">${highlightData(r.expected)}</pre></div>` : ""}
              ${r.actual !== undefined ? `<div><b>خروجی شما</b><pre class="code-hl">${highlightData(r.actual || "(خالی)")}</pre></div>` : ""}
              ${r.stderr ? `<div><b>خطا</b><pre class="code-hl code-hl--dark">${esc(r.stderr)}</pre></div>` : ""}
            </div>` : ""}
          </div>`;
        }).join("")}
      </div>`;
      consoleBody.querySelectorAll("[data-toggle-test]").forEach((row) => {
        row.addEventListener("click", () => {
          const det = row.parentElement.querySelector(".test-detail");
          if (det) det.hidden = !det.hidden;
        });
      });
    }

    function switchCtab(next) {
      ctab = next;
      $$("[data-ctab]", view).forEach((b) => b.classList.toggle("active", b.dataset.ctab === next));
      paintConsole();
    }

    function setBusy(on, label = "") {
      busy = on;
      runBtn.disabled = on;
      submitBtn.disabled = on;
      if (on) { statusDot.className = "dot busy"; statusTxt.textContent = label; actionState.textContent = label; }
      else actionState.textContent = "Ctrl+Enter اجرا · Ctrl+Space پیشنهاد کد";
    }

    async function doRun() {
      if (busy) return;
      setBusy(true, "در حال اجرا…");
      verdictBar.hidden = true;
      switchCtab("output");
      consoleBody.innerHTML = '<div class="console-empty">در حال اجرا…</div>';
      try {
        const res = await runCode(lang, editor.getValue(), stdinEl.value);
        lastResult = { type: "run", ...res };
        const hasErr = res.compile_error || res.timed_out || (!res.ok && res.stderr);
        statusDot.className = `dot ${hasErr ? "err" : "ok"}`;
        statusTxt.textContent = res.compile_error ? "خطای کامپایل" : hasErr ? "پایان با خطا" : "اجرا شد";
        verdictBar.hidden = false;
        verdictBar.className = `verdict-bar ${hasErr ? "failed" : "info"}`;
        verdictBar.innerHTML = `${ico(hasErr ? "warning" : "terminal")} <span>${res.compile_error ? "کد کامپایل نشد" : hasErr ? "برنامه با خطا تمام شد" : "اجرا با موفقیت انجام شد"}</span>
          <small style="margin-inline-start:auto">${fa(res.time_ms)}ms</small>`;
        switchCtab(res.compile_error ? "stderr" : "output");
      } catch (err) {
        statusDot.className = "dot err";
        statusTxt.textContent = "خطا";
        consoleBody.className = "console-body stderr";
        consoleBody.textContent = err.message;
      } finally {
        setBusy(false);
      }
    }

    async function doSubmit() {
      if (busy) return;
      const tests = snapshot.judgeTests?.[prob.id] || [];
      setBusy(true, "در حال داوری…");
      verdictBar.hidden = true;
      switchCtab("output");
      consoleBody.innerHTML = '<div class="console-empty">در حال ارزیابی روی همه‌ی تست‌ها…</div>';
      try {
        const res = await judgeLocal(prob, lang, editor.getValue(), tests);
        lastResult = { type: "submit", ...res };
        store.recordSubmission({ problem_id: prob.id, title: prob.title, language: lang, verdict: res.verdict, passed: res.passed, total: res.total, time_ms: res.time_ms });
        if (res.verdict === "accepted") {
          statusDot.className = "dot ok";
          statusTxt.textContent = "پذیرفته شد";
          const first = store.markEduSolved(prob.id, prob.title);
          if (!solved) {
            solved = true;
            $("#solved-badge", view).innerHTML = `<span class="badge badge-success">${ico("check")} حل شده</span>`;
            if (ptab === "desc") renderDesc();
          }
          verdictBar.hidden = false;
          verdictBar.className = "verdict-bar accepted";
          verdictBar.innerHTML = `${ico("checkCircle")} <span>${esc(res.message)}</span>
            ${prob.next ? `<a class="btn btn-sm btn-success" style="margin-inline-start:auto" href="/#/problem/${encodeURIComponent(prob.next.id)}">تمرین بعدی ${ico("chevronLeft")}</a>` : `<small style="margin-inline-start:auto">${fa(res.passed)} از ${fa(res.total)} تست</small>`}`;
          toast("آفرین! پاسخ درست بود", first ? `+${fa(prob.points)} امتیاز` : "قبلاً حل شده بود", "success", 4500);
          switchCtab("tests");
        } else {
          statusDot.className = "dot err";
          statusTxt.textContent = VERDICT_META[res.verdict]?.label || "نادرست";
          verdictBar.hidden = false;
          verdictBar.className = "verdict-bar failed";
          verdictBar.innerHTML = `${ico("warning")} <span>${esc(res.message)}</span><small style="margin-inline-start:auto">${fa(res.passed)} از ${fa(res.total)} تست</small>`;
          switchCtab(res.verdict === "compile_error" ? "stderr" : "tests");
        }
        saveDraft(true);
      } catch (err) {
        statusDot.className = "dot err";
        statusTxt.textContent = "خطا";
        consoleBody.className = "console-body stderr";
        consoleBody.textContent = err.message;
      } finally {
        setBusy(false);
      }
    }

    // Splitter drag
    const grid = $("#ws-grid", view);
    const splitter = $("#splitter", view);
    let dragging = false;
    const onDown = (ev) => {
      if (window.innerWidth <= 1080) return;
      dragging = true;
      splitter.classList.add("dragging");
      document.body.classList.add("resizing");
      splitter.setPointerCapture?.(ev.pointerId);
      ev.preventDefault();
    };
    const onMove = (ev) => {
      if (!dragging) return;
      const rect = grid.getBoundingClientRect();
      const ratio = Math.min(0.6, Math.max(0.26, (rect.right - ev.clientX) / rect.width));
      grid.style.setProperty("--split", `${Math.round(ratio * 100)}%`);
      store.splitRatio = ratio;
    };
    const onUp = () => {
      if (!dragging) return;
      dragging = false;
      splitter.classList.remove("dragging");
      document.body.classList.remove("resizing");
    };
    splitter.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);

    // Events
    $$("[data-ptab]", view).forEach((b) => b.addEventListener("click", () => switchPtab(b.dataset.ptab)));
    $$("[data-ctab]", view).forEach((b) => b.addEventListener("click", () => switchCtab(b.dataset.ctab)));
    $$("[data-lang]", view).forEach((b) => {
      b.addEventListener("click", () => {
        if (b.disabled || b.dataset.lang === lang) return;
        drafts.set(lang, editor.getValue());
        store.setDraft(prob.id, lang, editor.getValue());
        lang = b.dataset.lang;
        store.language = lang;
        editor.setLanguage(lang, "");
        editor.setValue(drafts.get(lang) ?? starterFor(lang));
        $$("[data-lang]", view).forEach((x) => x.classList.toggle("active", x.dataset.lang === lang));
        editor.focus();
      });
    });

    runBtn.addEventListener("click", doRun);
    submitBtn.addEventListener("click", doSubmit);
    const toggleStdin = () => {
      const open = stdinBox.classList.toggle("open");
      $("#stdin-head", view).setAttribute("aria-expanded", String(open));
    };
    $("#stdin-head", view).addEventListener("click", toggleStdin);
    $("#stdin-head", view).addEventListener("keydown", (ev) => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); toggleStdin(); } });
    $("#bookmark-btn", view).addEventListener("click", (ev) => {
      bookmarked = store.toggleBookmark(prob.id, prob.title);
      const b = ev.currentTarget;
      b.classList.toggle("btn-primary", bookmarked);
      b.classList.toggle("btn-outline", !bookmarked);
      b.querySelector("span").textContent = bookmarked ? "ذخیره شده" : "ذخیره";
      toast(bookmarked ? "ذخیره شد" : "از ذخیره‌ها حذف شد", "", "success", 2000);
    });
    $("#font-up", view).addEventListener("click", () => { const s = Math.min(22, editor.getFontSize() + 1); store.fontSize = s; editor.setFontSize(s); });
    $("#font-down", view).addEventListener("click", () => { const s = Math.max(11, editor.getFontSize() - 1); store.fontSize = s; editor.setFontSize(s); });
    $("#copy-code", view).addEventListener("click", () => copyText(editor.getValue(), "کد کپی شد"));
    $("#save-code", view).addEventListener("click", () => saveDraft(false));
    $("#clear-code", view).addEventListener("click", async () => {
      if (await confirmDialog({ title: "پاک کردن کد؟", message: "کل کد فعلی پاک می‌شود.", confirmText: "پاک کن", danger: true })) {
        editor.setValue(""); drafts.set(lang, ""); store.setDraft(prob.id, lang, ""); editor.focus();
      }
    });
    $("#reset-code", view).addEventListener("click", async () => {
      if (await confirmDialog({ title: "بازگشت به کد اولیه؟", message: "کد فعلی با قالب اولیه جایگزین می‌شود.", confirmText: "بازنشانی" })) {
        const st = starterFor(lang);
        editor.setValue(st); drafts.set(lang, st); store.setDraft(prob.id, lang, st);
      }
    });

    switchPtab("desc");
    return () => {
      saveDraft(true);
      splitter.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.body.classList.remove("resizing");
      editor.dispose();
    };
  }

  // =========================================================================
  // Page 5: Educational Flowchart Workshop (#/flowchart/:id) — Rule-based Evaluation
  // =========================================================================
  function renderEduFlowchart(id) {
    const ex = EDU_FLOWS.find((f) => f.id === id);
    if (!ex) {
      view.innerHTML = `<div class="shell"><div class="empty" style="margin-top:50px">${ico("flow")}<h3>تمرین فلوچارت پیدا نشد</h3><div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="/#/chapter/flowchart">بازگشت به فصل فلوچارت</a></div></div></div>`;
      return () => {};
    }
    setTitle(ex.title);
    store.setLastPosition(ex.id, "flowchart", ex.title);

    const local = store.getData();
    const prog = local.flowProgress[ex.id] || {};
    const attempts = (local.flowAttempts[ex.id] || []).slice();
    const savedDraft = store.getFlowDraft(ex.id);
    const initGraph = savedDraft?.nodes?.length ? savedDraft : {
      nodes: [
        { id: "seed-start", type: "start", x: 150, y: 40, text: "شروع" },
        { id: "seed-end", type: "end", x: 150, y: 260, text: "پایان" },
      ],
      edges: [],
    };
    const criteria = ex.spec?.criteria || [];
    const solved = Boolean(prog.solved_at);

    view.innerHTML = `
      <div class="shell flow-page">
        <div class="ws-topbar flow-topbar">
          <a class="btn btn-sm btn-ghost" href="/#/chapter/flowchart">${ico("arrowRight")} بازگشت به فصل فلوچارت</a>
          <div class="ws-title">
            <h1>${esc(ex.title)}</h1>
            <div class="ws-meta">
              ${diffBadge(ex.difficulty)}
              <span>${ico("star")} ${fa(ex.points)} امتیاز</span>
              <span class="flow-solved-chip ${solved ? "solved" : ""}" id="flow-solved-chip">${ico(solved ? "checkCircle" : "circle")} ${solved ? "حل‌شده" : "در حال یادگیری"}</span>
            </div>
          </div>
          <div class="ws-tools">
            <span class="flow-save-state ok" id="flow-save-state">${ico("save")}<span>ذخیره در مرورگر</span></span>
            <button class="btn btn-sm btn-outline" id="flow-history" type="button">${ico("history")} تاریخچه</button>
            <button class="btn btn-sm btn-outline" id="flow-save" type="button">${ico("save")} ذخیره</button>
            <button class="btn btn-sm btn-primary" id="flow-submit" type="button">${ico("send")} ارزیابی و ثبت</button>
          </div>
        </div>

        <div class="flow-brief card">
          <div class="flow-brief-main">
            <span class="eyebrow">${ico("book")} صورت مسئله</span>
            <p>${esc(ex.statement)}</p>
            ${kodiNote({ compact: true, title: "کودی: مسیر ساخت فلوچارت", text: "با بلوک «شروع» آغاز کن، عملیات را به ترتیب وصل کن و با «پایان» تمام کن. هر شرط باید دو مسیر «بله» و «خیر» داشته باشد.", className: "flow-mascot-note" })}
            ${criteria.length ? `<div class="flow-criteria-chips">${criteria.map((c) => `<span class="flow-criterion-chip" title="وزن ${fa(c.weight)}">${ico("checkCircle")} ${esc(c.label)} <b>${fa(c.weight)}</b></span>`).join("")}</div>` : ""}
          </div>
          <div class="flow-brief-side">
            <div><b>${fa(ex.points)}</b><span>امتیاز کامل</span></div>
            <div><b>${fa(ex.spec?.pass_score ?? 70)}٪</b><span>حد قبولی</span></div>
            <div><b id="flow-att-cnt">${fa(attempts.length)}</b><span>تلاش</span></div>
          </div>
        </div>

        <div class="flow-layout">
          <aside class="flow-tool card">
            <div class="flow-tool-group">
              <h4>افزودن بلوک</h4>
              <div class="flow-tool-grid">
                ${["start", "end", "process", "io", "decision"].map((k) => `<button class="flow-tool-btn" type="button" data-add="${k}">${shapePreviewSvg(k)}<span>${NODE_SPECS[k].label}</span></button>`).join("")}
              </div>
            </div>
            <div class="flow-tool-group">
              <h4>ویرایش</h4>
              <div class="flow-tool-list">
                <button class="flow-tool-action" type="button" id="flow-undo" disabled>${ico("undo")} واگرد</button>
                <button class="flow-tool-action" type="button" id="flow-redo" disabled>${ico("redo")} ازنو</button>
                <button class="flow-tool-action" type="button" id="flow-duplicate">${ico("copy")} کپی بلوک</button>
                <button class="flow-tool-action flow-danger" type="button" id="flow-delete">${ico("trash")} حذف</button>
                <button class="flow-tool-action" type="button" id="flow-clear">${ico("x")} پاک کردن بوم</button>
              </div>
            </div>
            <div class="flow-tool-group">
              <h4>نمایش</h4>
              <div class="flow-zoom-row">
                <button class="flow-tool-action" type="button" id="flow-zoom-out">${ico("zoomOut")}</button>
                <span id="flow-zoom-label">۱۰۰٪</span>
                <button class="flow-tool-action" type="button" id="flow-zoom-in">${ico("zoomIn")}</button>
              </div>
              <button class="flow-tool-action" type="button" id="flow-fit">${ico("maximize")} نمایش کامل</button>
            </div>
            <div class="flow-tool-stats" id="flow-stats"></div>
          </aside>

          <section class="flow-canvas-panel card">
            <div class="flow-canvas-head">
              <span class="flow-canvas-hint">${ico("connect")} اتصال: از نقطه‌های بلوک مبدأ به مقصد بکشید.</span>
              <span class="flow-counts" id="flow-counts"></span>
            </div>
            <div class="flow-canvas" id="flow-canvas"></div>
            <div class="flow-canvas-foot">
              <span>${ico("info")} فقط از بلوک‌های استاندارد استفاده کنید.</span>
              <button class="btn btn-sm btn-ghost" id="flow-help" type="button">${ico("lightbulb")} راهنمای سریع</button>
            </div>
          </section>

          <aside class="flow-props card" id="flow-props"></aside>
        </div>
      </div>`;

    const propsEl = $("#flow-props", view);
    const saveEl = $("#flow-save-state", view);
    const statsEl = $("#flow-stats", view);
    const countsEl = $("#flow-counts", view);
    const zoomLbl = $("#flow-zoom-label", view);
    const undoBtn = $("#flow-undo", view);
    const redoBtn = $("#flow-redo", view);

    const saveDraftNow = (notify = false) => {
      store.setFlowDraft(ex.id, canvas.getData());
      saveEl.innerHTML = `${ico("save")}<span>ذخیره شد</span>`;
      if (notify) toast("پیش‌نویس ذخیره شد", "", "success", 2000);
    };
    const saveDraftDebounced = debounce(() => saveDraftNow(false), 700);

    const canvas = new FlowchartCanvas($("#flow-canvas", view), {
      data: initGraph,
      strictServer: false,
      onZoom: (z) => { zoomLbl.textContent = `${fa(Math.round(z * 100))}٪`; },
      onChange: (g, meta) => {
        undoBtn.disabled = !meta.canUndo;
        redoBtn.disabled = !meta.canRedo;
        countsEl.innerHTML = `${ico("layers")} ${fa(meta.nodes)} بلوک · ${ico("connect")} ${fa(meta.edges)} اتصال`;
        statsEl.innerHTML = `<div class="flow-stat-line"><span>بلوک‌ها</span><b>${fa(meta.nodes)}</b></div><div class="flow-stat-line"><span>اتصال‌ها</span><b>${fa(meta.edges)}</b></div>`;
        saveEl.innerHTML = `${ico("save")}<span>در حال ذخیره…</span>`;
        saveDraftDebounced();
      },
      onSelect: (sel) => renderProps(sel),
    });

    function renderProps(sel) {
      if (!sel) {
        propsEl.innerHTML = `<div class="flow-props-empty">${ico("flow")}<h3>یک بلوک را انتخاب کنید</h3><p>با کلیک روی هر بلوک، متن و نوع آن را ویرایش کنید. روی هر فلش کلیک کنید تا برچسب «بله» یا «خیر» بگذارید.</p></div>`;
        return;
      }
      if (sel.kind === "node") {
        const n = sel.node;
        propsEl.innerHTML = `
          <div class="flow-prop-head"><span class="flow-type-badge type-${n.type}">${esc(NODE_SPECS[n.type].label)}</span><span class="dim">${fa(sel.incoming)} ورودی · ${fa(sel.outgoing)} خروجی</span></div>
          <label class="form-label" for="fp-type">نوع بلوک</label>
          <select id="fp-type" class="input">${Object.entries(NODE_SPECS).map(([k, v]) => `<option value="${k}" ${n.type === k ? "selected" : ""}>${esc(v.label)}</option>`).join("")}</select>
          <label class="form-label" for="fp-text">متن بلوک</label>
          <textarea id="fp-text" class="input flow-textarea" maxlength="220" rows="4" placeholder="توضیح کوتاه این مرحله…">${esc(n.text)}</textarea>
          ${n.type === "decision" ? `<div class="flow-prop-note">${ico("scale")}<p>هر شرط باید دو خروجی با برچسب‌های متفاوت (مثلاً «بله» و «خیر») داشته باشد.</p></div>` : ""}
          <div class="flow-prop-actions">
            <button class="btn btn-sm btn-primary" type="button" data-prop="connect">${ico("connect")} اتصال</button>
            <button class="btn btn-sm btn-outline" type="button" data-prop="duplicate">${ico("copy")} کپی</button>
            <button class="btn btn-sm btn-ghost flow-danger" type="button" data-prop="delete">${ico("trash")} حذف</button>
          </div>`;
        const ta = $("#fp-text", propsEl);
        ta.addEventListener("focus", () => canvas.beginTextEdit());
        ta.addEventListener("input", () => canvas.setNodeText(n.id, ta.value));
        ta.addEventListener("blur", () => canvas.endTextEdit());
        $("#fp-type", propsEl).addEventListener("change", (ev) => canvas.setNodeType(n.id, ev.target.value));
        propsEl.querySelectorAll("[data-prop]").forEach((b) => b.addEventListener("click", () => {
          const a = b.dataset.prop;
          if (a === "connect") canvas.beginLink(n.id);
          else if (a === "duplicate") canvas.duplicateSelected();
          else if (a === "delete") canvas.deleteSelection();
        }));
        return;
      }
      const e = sel.edge;
      propsEl.innerHTML = `
        <div class="flow-prop-head"><span class="flow-type-badge">${ico("connect")} اتصال</span></div>
        <div class="flow-edge-route"><span>${esc(sel.from?.text || NODE_SPECS[sel.from?.type]?.label || "بلوک")}</span><b>←</b><span>${esc(sel.to?.text || NODE_SPECS[sel.to?.type]?.label || "بلوک")}</span></div>
        <label class="form-label" for="fp-label">برچسب مسیر</label>
        <input id="fp-label" class="input" maxlength="30" value="${esc(e.label)}" placeholder="مثلاً بله / خیر">
        ${sel.from?.type === "decision" ? `<div class="flow-quick-labels"><button class="btn btn-sm btn-outline" type="button" data-lbl="بله">بله</button><button class="btn btn-sm btn-outline" type="button" data-lbl="خیر">خیر</button><button class="btn btn-sm btn-ghost" type="button" data-lbl="">خالی</button></div>` : ""}
        <div class="flow-prop-actions">
          <button class="btn btn-sm btn-outline" type="button" data-prop="reverse">${ico("refresh")} معکوس</button>
          <button class="btn btn-sm btn-ghost flow-danger" type="button" data-prop="delete">${ico("trash")} حذف</button>
        </div>`;
      const inp = $("#fp-label", propsEl);
      inp.addEventListener("focus", () => canvas.beginTextEdit());
      inp.addEventListener("input", () => canvas.setEdgeLabel(e.id, inp.value));
      inp.addEventListener("blur", () => canvas.endTextEdit());
      propsEl.querySelectorAll("[data-lbl]").forEach((b) => b.addEventListener("click", () => {
        canvas.beginTextEdit(); canvas.setEdgeLabel(e.id, b.dataset.lbl); canvas.endTextEdit(); inp.value = b.dataset.lbl;
      }));
      propsEl.querySelectorAll("[data-prop]").forEach((b) => b.addEventListener("click", () => {
        if (b.dataset.prop === "reverse") canvas.reverseEdge(e.id);
        else if (b.dataset.prop === "delete") canvas.deleteSelection();
      }));
    }

    renderProps(null);
    countsEl.innerHTML = `${ico("layers")} ${fa(canvas.data.nodes.length)} بلوک · ${ico("connect")} ${fa(canvas.data.edges.length)} اتصال`;
    statsEl.innerHTML = `<div class="flow-stat-line"><span>بلوک‌ها</span><b>${fa(canvas.data.nodes.length)}</b></div><div class="flow-stat-line"><span>اتصال‌ها</span><b>${fa(canvas.data.edges.length)}</b></div>`;

    $$("[data-add]", view).forEach((b) => b.addEventListener("click", () => canvas.addNode(b.dataset.add)));
    undoBtn.addEventListener("click", () => canvas.undo());
    redoBtn.addEventListener("click", () => canvas.redo());
    $("#flow-duplicate", view).addEventListener("click", () => canvas.duplicateSelected());
    $("#flow-delete", view).addEventListener("click", () => canvas.deleteSelection());
    $("#flow-clear", view).addEventListener("click", async () => {
      if (canvas.data.nodes.length && await confirmDialog({ title: "پاک کردن بوم", message: "همه‌ی بلوک‌ها و اتصال‌ها پاک شوند؟", confirmText: "پاک کن", danger: true })) canvas.clear();
    });
    $("#flow-fit", view).addEventListener("click", () => canvas.fit());
    $("#flow-zoom-in", view).addEventListener("click", () => canvas.zoomBy(1.18));
    $("#flow-zoom-out", view).addEventListener("click", () => canvas.zoomBy(0.85));
    $("#flow-save", view).addEventListener("click", () => saveDraftNow(true));

    $("#flow-submit", view).addEventListener("click", () => {
      const g = canvas.getData();
      if (g.nodes.length < 2) { toast("فلوچارت ناقص است", "دست‌کم یک شروع و یک پایان لازم است.", "warn"); return; }
      saveDraftNow(false);
      const res = evaluateFlowchart(g, ex.spec, ex.points || 20);
      const rec = store.recordFlowAttempt(ex.id, ex.title, g, res);
      attempts.unshift(rec.attempt);
      $("#flow-att-cnt", view).textContent = fa(attempts.length);
      if (res.passed) {
        const chip = $("#flow-solved-chip", view);
        chip.classList.add("solved");
        chip.innerHTML = `${ico("checkCircle")} حل‌شده`;
      }
      const m = openModal(`
        <div class="flow-result-head ${res.passed ? "pass" : "fail"}">
          <span class="flow-result-ico">${ico(res.passed ? "checkCircle" : "warning")}</span>
          <div>
            <h2>${res.passed ? "تمرین با موفقیت ارزیابی شد" : "هنوز به معیارهای قبولی نرسیده‌اید"}</h2>
            <p>${res.passed ? "فلوچارت شما منطق اصلی مسئله را پوشش می‌دهد." : "بر اساس موارد مشخص‌شده اصلاح کنید و دوباره ارزیابی کنید."}</p>
          </div>
          <div class="flow-result-score"><b>${fa(res.score)}</b><span>از ${fa(res.max_score)}</span><small>${fa(res.percent)}٪</small></div>
        </div>
        <div class="flow-criteria-results">
          ${res.criteria.map((c) => `
            <div class="flow-criterion-result ${c.passed ? "pass" : "fail"}">
              <span class="fcr-ico">${ico(c.passed ? "check" : "x")}</span>
              <div class="fcr-main"><b>${esc(c.label)}</b><small>${esc(c.message || (c.passed ? "این معیار برآورده شد." : "این معیار برآورده نشد."))}</small></div>
              <span class="fcr-weight">${fa(c.passed ? c.weight : 0)} / ${fa(c.weight)}</span>
            </div>`).join("")}
        </div>
        <div class="row" style="justify-content:flex-end;margin-top:16px">
          <button class="btn btn-primary" type="button" data-close>بازگشت به ویرایشگر</button>
        </div>`, { wide: true });
      $("[data-close]", m.el).addEventListener("click", m.close);
    });

    $("#flow-history", view).addEventListener("click", () => {
      const m = openModal(`
        <h2>${ico("history")} تاریخچه تلاش‌ها</h2>
        <p class="modal-sub">${attempts.length ? `${fa(attempts.length)} تلاش ثبت‌شده` : "هنوز تلاشی ثبت نشده است."}</p>
        ${attempts.length ? `<div class="table-wrap"><table class="data-table">
          <thead><tr><th>#</th><th>امتیاز</th><th>درصد</th><th>نتیجه</th><th>زمان</th></tr></thead>
          <tbody>${attempts.map((a, i) => `<tr><td class="tnum">${fa(attempts.length - i)}</td><td class="tnum">${fa(a.score)} / ${fa(a.max_score)}</td><td class="tnum">${fa(a.percent)}٪</td><td>${a.passed ? `<span class="badge badge-success">${ico("check")} قبول</span>` : `<span class="badge badge-danger">${ico("x")} نیازمند اصلاح</span>`}</td><td class="dim">${relativeTime(a.created_at)}</td></tr>`).join("")}</tbody>
        </table></div>` : ""}
        <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn btn-outline" type="button" data-close>بستن</button></div>`, { wide: true });
      $("[data-close]", m.el).addEventListener("click", m.close);
    });

    $("#flow-help", view).addEventListener("click", () => {
      const m = openModal(`
        <h2>${ico("lightbulb")} راهنمای سریع ویرایشگر</h2>
        <div class="flow-help-grid">
          <div><b>۱. بلوک اضافه کنید</b><p>از نوار ابزار شکل‌ها، شروع، پایان، پردازش، ورودی/خروجی یا شرط را اضافه کنید.</p></div>
          <div><b>۲. متن بنویسید</b><p>روی بلوک کلیک کنید و در پنل کنار متن آن را بنویسید.</p></div>
          <div><b>۳. وصل کنید</b><p>از نقطه‌ی کناری بلوک مبدأ بکشید و روی بلوک مقصد رها کنید.</p></div>
          <div><b>۴. شاخه‌های شرط</b><p>روی فلش خروجی شرط کلیک کنید و «بله» یا «خیر» را انتخاب کنید.</p></div>
        </div>
        <div class="row" style="justify-content:flex-end;margin-top:16px"><button class="btn btn-primary" type="button" data-close>فهمیدم</button></div>`);
      $("[data-close]", m.el).addEventListener("click", m.close);
    });

    return () => {
      saveDraftDebounced.cancel();
      saveDraftNow(false);
      canvas.destroy();
    };
  }

  // =========================================================================
  // Page 6: Unified Exercise Bank (#/problems) — Server + Educational + Bookmarks
  // =========================================================================
  function renderProblems(query) {
    setTitle("بانک تمرین‌ها");
    const filter = {
      q: query.get("q") || "",
      source: query.get("source") || "all",
      category: query.get("category") || query.get("chapter") || "",
      difficulty: query.get("difficulty") || query.get("level") || "",
      status: query.get("status") || "all",
    };
    const catMap = new Map(appState.cats.map((c) => [c.id, c.name]));

    const combined = [
      ...appState.items.map((it) => ({
        id: it.id,
        source: "server",
        title: it.title,
        group: it.category,
        groupLabel: catMap.get(it.category) || "تمرین سرور",
        difficulty: it.level,
        mode: it.mode,
        points: 25,
        topics: [it.mode === "flow" ? "فلوچارت اجرایی" : "C++ سرور", catMap.get(it.category) || ""].filter(Boolean),
        isSolved: () => appState.solved.has(it.id),
      })),
      ...EDU_PROBLEMS.map((p) => ({
        id: p.id,
        source: "edu",
        title: p.title,
        group: p.chapter,
        groupLabel: EDU_CH_MAP.get(p.chapter)?.title || p.chapter,
        difficulty: p.difficulty,
        mode: "code",
        languages: p.languages || ["py", "cpp"],
        points: p.points || 10,
        topics: p.topics || [],
        isSolved: () => store.isEduSolved(p.id),
      })),
    ];

    view.innerHTML = `
      <div class="shell">
        <div class="page-head">
          <div class="crumbs"><a href="/#/">خانه</a>${ico("chevronLeft")}<span>بانک تمرین‌ها</span></div>
          <span class="eyebrow">${ico("grid")} ${fa(combined.length)} تمرین (${fa(appState.items.length)} رسمی سرور + ${fa(EDU_PROBLEMS.length)} آموزشی)</span>
          <h1>بانک جامع تمرین‌های Codino</h1>
          <p>همه‌ی تمرین‌های رسمی سرور (داوری آنلاین و تولیدشده با هوش مصنوعی) و تمرین‌های آموزشی ۱۱ فصل در یک‌جا. بر اساس منبع، فصل، سطح یا ذخیره‌ها فیلتر کن.</p>
        </div>

        <div class="section-tight">
          <div class="filter-bar">
            <div class="search-box">
              ${ico("search")}
              <input id="p-search" type="search" placeholder="جست‌وجو در عنوان، موضوع یا شناسه…" value="${esc(filter.q)}" autocomplete="off">
            </div>
            <select class="select" id="p-source" aria-label="منبع">
              <option value="all" ${filter.source === "all" ? "selected" : ""}>همه‌ی تمرین‌ها</option>
              <option value="server" ${filter.source === "server" ? "selected" : ""}>فقط رسمی سرور (${fa(appState.items.length)})</option>
              <option value="edu" ${filter.source === "edu" ? "selected" : ""}>فقط آموزشی فصل‌ها (${fa(EDU_PROBLEMS.length)})</option>
            </select>
            <select class="select" id="p-cat" aria-label="فصل یا دسته">
              <option value="">همه‌ی فصل‌ها و دسته‌ها</option>
              ${appState.cats.length ? `<optgroup label="دسته‌های رسمی سرور">${appState.cats.map((c) => `<option value="${esc(c.id)}" ${filter.category === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</optgroup>` : ""}
              ${EDU_CHAPTERS.length ? `<optgroup label="فصل‌های آموزشی">${EDU_CHAPTERS.map((c) => `<option value="${esc(c.id)}" ${filter.category === c.id ? "selected" : ""}>${fa(c.order)}. ${esc(c.title)}</option>`).join("")}</optgroup>` : ""}
            </select>
            <select class="select" id="p-diff" aria-label="سطح دشواری">
              <option value="">همه‌ی سطوح</option>
              <option value="easy" ${filter.difficulty === "easy" ? "selected" : ""}>آسان</option>
              <option value="medium" ${filter.difficulty === "medium" ? "selected" : ""}>متوسط</option>
              <option value="hard" ${filter.difficulty === "hard" ? "selected" : ""}>سخت</option>
              <option value="advanced" ${filter.difficulty === "advanced" ? "selected" : ""}>پیشرفته</option>
              <option value="final" ${filter.difficulty === "final" ? "selected" : ""}>جامع</option>
            </select>
            <div class="segmented" role="group" aria-label="وضعیت">
              <button type="button" data-pstatus="all" class="${filter.status === "all" ? "active" : ""}">همه</button>
              <button type="button" data-pstatus="solved" class="${filter.status === "solved" ? "active" : ""}">حل‌شده</button>
              <button type="button" data-pstatus="unsolved" class="${filter.status === "unsolved" ? "active" : ""}">حل‌نشده</button>
              <button type="button" data-pstatus="bookmarked" class="${filter.status === "bookmarked" ? "active" : ""}">ذخیره‌ها</button>
            </div>
          </div>
          <div class="row" style="justify-content:space-between;margin-bottom:14px">
            <div id="p-summary" class="muted" style="font-size:.85rem"></div>
            <div class="row" style="gap:8px">
              <a class="btn btn-sm btn-outline" href="/#/path">${ico("route")} مسیر یادگیری</a>
              <button class="btn btn-sm btn-outline" id="p-refresh" type="button">${ico("refresh")} تازه‌سازی</button>
            </div>
          </div>
          <div id="p-list"></div>
        </div>
      </div>`;

    const listEl = $("#p-list", view);
    const sumEl = $("#p-summary", view);

    function paint() {
      const q = filter.q.trim().toLowerCase();
      const rows = combined.filter((it) => {
        if (filter.source !== "all" && it.source !== filter.source) return false;
        if (filter.category && it.group !== filter.category) return false;
        if (filter.difficulty && it.difficulty !== filter.difficulty) return false;
        if (q && !`${it.title} ${it.groupLabel} ${it.topics.join(" ")} ${it.id}`.toLowerCase().includes(q)) return false;
        const done = it.isSolved();
        const bm = store.isBookmarked(it.id);
        if (filter.status === "solved" && !done) return false;
        if (filter.status === "unsolved" && done) return false;
        if (filter.status === "bookmarked" && !bm) return false;
        return true;
      });
      const doneCount = rows.filter((r) => r.isSolved()).length;
      sumEl.innerHTML = `<b>${fa(rows.length)}</b> تمرین · <span class="badge badge-success">${fa(doneCount)} حل‌شده</span>`;
      if (!rows.length) {
        listEl.innerHTML = `<div class="empty">${ico("search")}<h3>تمرینی پیدا نشد</h3><p>عبارت جست‌وجو یا فیلترها را تغییر بده.</p></div>`;
        return;
      }

      listEl.innerHTML = `<div class="problem-list">${rows.map((it) => {
        const done = it.isSolved();
        const bm = store.isBookmarked(it.id);
        const isSrv = it.source === "server";
        const href = isSrv ? `/studio/${encodeURIComponent(it.id)}` : `/#/problem/${encodeURIComponent(it.id)}`;
        return `
          <div class="problem-item" data-item-id="${esc(it.id)}" data-item-src="${it.source}">
            <a class="pi-check ${done ? "solved" : ""}" href="${href}" ${isSrv ? `data-srv-link="${esc(it.id)}"` : ""}>${ico(done ? "check" : "circle")}</a>
            <a class="pi-main" href="${href}" ${isSrv ? `data-srv-link="${esc(it.id)}"` : ""}>
              <b>${esc(it.title)}</b>
              <span class="pi-topics">
                ${isSrv ? `<span class="sync-server-badge">${ico("sparkles")} رسمی سرور</span>` : ""}
                ${it.topics.slice(0, 3).map((t) => `<span class="tag">${esc(t)}</span>`).join("")}
              </span>
            </a>
            <div class="pi-side">
              ${isSrv ? `<span class="ch-label">${esc(it.groupLabel)}</span>` : `<a class="ch-label" href="/#/chapter/${encodeURIComponent(it.group)}">${esc(it.groupLabel)}</a>`}
              ${diffBadge(it.difficulty)}
              <span class="tag tnum nowrap">${fa(it.points)} امتیاز</span>
              <button class="bm-btn ${bm ? "on" : ""}" type="button" data-bm="${esc(it.id)}" data-bm-title="${esc(it.title)}" title="${bm ? "حذف از ذخیره‌ها" : "ذخیره"}">${ico("bookmark")}</button>
            </div>
          </div>`;
      }).join("")}</div>`;

      listEl.querySelectorAll("[data-srv-link]").forEach((a) => {
        a.addEventListener("click", (ev) => {
          ev.preventDefault();
          openServerExercise(a.dataset.srvLink);
        });
      });
      listEl.querySelectorAll("[data-bm]").forEach((btn) => {
        btn.addEventListener("click", (ev) => {
          ev.preventDefault();
          const on = store.toggleBookmark(btn.dataset.bm, btn.dataset.bmTitle);
          btn.classList.toggle("on", on);
          toast(on ? "ذخیره شد" : "از ذخیره‌ها حذف شد", "", "success", 1800);
          if (filter.status === "bookmarked" && !on) paint();
        });
      });
    }

    $("#p-search", view).addEventListener("input", debounce((e) => { filter.q = e.target.value; paint(); }, 150));
    $("#p-source", view).addEventListener("change", (e) => { filter.source = e.target.value; paint(); });
    $("#p-cat", view).addEventListener("change", (e) => { filter.category = e.target.value; paint(); });
    $("#p-diff", view).addEventListener("change", (e) => { filter.difficulty = e.target.value; paint(); });
    $$("[data-pstatus]", view).forEach((b) => b.addEventListener("click", () => {
      filter.status = b.dataset.pstatus;
      $$("[data-pstatus]", view).forEach((x) => x.classList.toggle("active", x === b));
      paint();
    }));
    $("#p-refresh", view).addEventListener("click", async () => {
      await refreshState();
      renderProblems(query);
      toast("به‌روزرسانی شد", "", "success", 1800);
    });
    paint();
  }

  // =========================================================================
  // Page 7: Rich Gamified Dashboard (#/dashboard) — Server + Edu + Levels + Streak + Activity
  // =========================================================================
  function renderDashboard() {
    setTitle("داشبورد من");
    if (isAdmin()) {
      view.innerHTML = `<div class="shell"><div class="card auth-required"><span class="feature-ico">${ico("settings")}</span><h2>حساب مدیر فعال است</h2><p>کاربر فعلی: <b dir="ltr">@${esc(appState.user.username)}</b>. برای مدیریت تمرین‌ها، هوش مصنوعی و کاربران به پنل مدیریت بروید.</p><div class="row"><a class="btn btn-primary" href="/admin">${ico("settings")} ورود به پنل مدیریت</a></div></div></div>`;
      return;
    }

    const local = store.getData();
    const srvSolvedList = appState.items.filter((i) => appState.solved.has(i.id));
    const eduSolvedIds = Object.keys(local.eduSolved || {}).filter((id) => EDU_PROB_MAP.has(id));
    const flowSolvedList = EDU_FLOWS.filter((f) => local.flowProgress[f.id]?.solved_at);

    const srvPts = srvSolvedList.length * 25;
    const eduPts = eduSolvedIds.reduce((s, id) => s + (EDU_PROB_MAP.get(id)?.points || 10), 0);
    const flowPts = flowSolvedList.reduce((s, f) => s + (local.flowProgress[f.id]?.best_score || 0), 0);
    const totalPts = srvPts + eduPts + flowPts;
    const lv = computeLevel(totalPts);

    const overallSolved = srvSolvedList.length + eduSolvedIds.length + flowSolvedList.length;
    const overallTotal = appState.items.length + EDU_PROBLEMS.length + EDU_FLOWS.length;
    const overallPct = overallTotal ? Math.round((overallSolved * 1000) / overallTotal) / 10 : 0;
    const streak = store.computeStreak();

    const subs = local.submissions || [];
    const accSubs = subs.filter((s) => s.verdict === "accepted").length;
    const accRate = subs.length ? Math.round((accSubs / subs.length) * 100) : 0;

    const bmItems = (local.bookmarks || []).map((id) => {
      const srv = appState.items.find((i) => i.id === id);
      if (srv) return { id, title: srv.title, difficulty: srv.level, href: `/studio/${encodeURIComponent(id)}`, server: true };
      const edu = EDU_PROB_MAP.get(id);
      if (edu) return { id, title: edu.title, difficulty: edu.difficulty, href: `/#/problem/${encodeURIComponent(id)}`, server: false };
      return null;
    }).filter(Boolean);

    const recos = [
      ...appState.items.filter((i) => !appState.solved.has(i.id)).slice(0, 2).map((i) => ({ id: i.id, title: i.title, sub: "تمرین رسمی سرور", href: `/studio/${encodeURIComponent(i.id)}`, server: true })),
      ...EDU_CHAPTERS.map((ch) => {
        const p = EDU_PROBLEMS.find((x) => x.chapter === ch.id && !local.eduSolved[x.id]);
        return p ? { id: p.id, title: p.title, sub: `${ch.title} · ${fa(p.points)} امتیاز`, href: `/#/problem/${encodeURIComponent(p.id)}`, server: false } : null;
      }).filter(Boolean).slice(0, 4),
    ].slice(0, 4);

    const flowPct = EDU_FLOWS.length ? Math.round((flowSolvedList.length * 1000) / EDU_FLOWS.length) / 10 : 0;
    const uname = appState.user?.username || "";

    view.innerHTML = `
      <div class="shell">
        <div class="page-head" style="padding-bottom:4px">
          <div class="crumbs"><a href="/#/">خانه</a>${ico("chevronLeft")}<span>داشبورد</span></div>
          <span class="eyebrow">${ico("dashboard")} پیشرفت من</span>
          <h1>داشبورد یادگیری</h1>
        </div>

        <div class="dash-hero" style="margin-top:18px">
          <span class="avatar" ${uname ? "" : 'style="background:linear-gradient(135deg,#64748b,#94a3b8)"'}>${esc(uname ? uname.slice(0, 1).toUpperCase() : "م")}</span>
          <div>
            <h1>سلام، ${esc(uname || "مهمان")}</h1>
            <p>${uname ? `@${esc(uname)} · سطح فعلی: <b>${esc(lv.name)}</b> · ${fa(srvSolvedList.length)} تمرین رسمی سرور و ${fa(eduSolvedIds.length + flowSolvedList.length)} تمرین آموزشی حل‌شده` : "الان در حالت مهمان هستی؛ برای باز کردن تمرین‌های رسمی سرور و ماندگاری پیشرفت در دیتابیس، حساب دانشجو بساز."}</p>
            ${!uname ? `<div class="row" style="margin-top:10px"><button class="btn btn-primary btn-sm" type="button" id="dash-reg">${ico("user")} ساخت حساب دانشجو</button><button class="btn btn-outline btn-sm" type="button" id="dash-login">ورود</button></div>` : ""}
          </div>
          ${levelWidget(lv)}
        </div>

        <div class="stat-cards">
          <div class="card stat-card"><div class="s-top"><span class="s-ico">${ico("checkCircle")}</span><span class="s-label">کل حل‌شده‌ها</span></div><b>${fa(overallSolved)} <small>از ${fa(overallTotal)}</small></b></div>
          <div class="card stat-card"><div class="s-top"><span class="s-ico">${ico("target")}</span><span class="s-label">درصد پیشرفت</span></div><b>${fa(overallPct)} <small>٪</small></b></div>
          <div class="card stat-card"><div class="s-top"><span class="s-ico">${ico("star")}</span><span class="s-label">امتیاز کل</span></div><b>${fa(totalPts)}</b></div>
          <div class="card stat-card"><div class="s-top"><span class="s-ico">${ico("flame")}</span><span class="s-label">روزهای پیوسته</span></div><b>${fa(streak)} <small>روز</small></b></div>
        </div>

        <div class="dash-grid">
          <div>
            ${appState.cats.length ? `
              <div class="card dash-card">
                <h3>${ico("sparkles")} پیشرفت تمرین‌های رسمی سرور <span class="spacer"></span><a href="/#/problems?source=server" style="font-size:.76rem;font-weight:600">مشاهده همه ${ico("chevronLeft")}</a></h3>
                ${appState.cats.map((c) => {
                  const list = appState.items.filter((i) => i.category === c.id);
                  const done = list.filter((i) => appState.solved.has(i.id)).length;
                  const cp = list.length ? Math.round((done * 1000) / list.length) / 10 : 0;
                  return `<div class="chapter-progress-row">
                    <span class="cpr-name"><a href="/#/problems?source=server&category=${encodeURIComponent(c.id)}">${esc(c.name)}</a></span>
                    <div class="progress ${cp >= 100 ? "success" : ""}"><span style="width:${cp}%"></span></div>
                    <small>${fa(done)}/${fa(list.length)}</small>
                  </div>`;
                }).join("")}
              </div>` : ""}

            <div class="card dash-card">
              <h3>${ico("chart")} پیشرفت ۱۱ فصل آموزشی <span class="spacer"></span><a href="/#/path" style="font-size:.76rem;font-weight:600">مسیر کامل ${ico("chevronLeft")}</a></h3>
              ${EDU_CHAPTERS.map((ch) => {
                const pr = eduChapterProgress(ch.id);
                return `<div class="chapter-progress-row">
                  <span class="cpr-name"><a href="/#/chapter/${encodeURIComponent(ch.id)}">${esc(ch.title)}</a></span>
                  <div class="progress ${pr.percent >= 100 && pr.total ? "success" : ""}"><span style="width:${pr.percent}%"></span></div>
                  <small>${fa(pr.solved)}/${fa(pr.total)}</small>
                </div>`;
              }).join("")}
            </div>

            <div class="card dash-card">
              <h3>${ico("flow")} کارگاه فلوچارت آموزشی <span class="spacer"></span><a href="/#/chapter/flowchart" style="font-size:.76rem;font-weight:600">همه‌ی تمرین‌ها ${ico("chevronLeft")}</a></h3>
              <div class="flow-dash-head">
                <div class="progress ${flowPct >= 100 ? "success" : ""}"><span style="width:${flowPct}%"></span></div>
                <small>${fa(flowSolvedList.length)} از ${fa(EDU_FLOWS.length)} · ${fa(flowPct)}٪</small>
              </div>
              <div class="flow-mini-list">
                ${EDU_FLOWS.slice(0, 5).map((fl) => {
                  const fp = local.flowProgress[fl.id] || {};
                  const ok = Boolean(fp.solved_at);
                  return `<a class="flow-mini ${ok ? "solved" : ""}" href="/#/flowchart/${encodeURIComponent(fl.id)}">
                    <span class="fm-state">${ico(ok ? "checkCircle" : "circle")}</span>
                    <span class="fm-main"><b>${esc(fl.title)}</b><small>${fa(fl.points)} امتیاز${fp.attempts ? ` · ${fa(fp.attempts)} تلاش` : ""}</small></span>
                    <span class="fm-score">${ok ? `${fa(fp.best_score)} / ${fa(fp.max_score)}` : diffBadge(fl.difficulty)}</span>
                  </a>`;
                }).join("")}
              </div>
            </div>

            <div class="card dash-card">
              <h3>${ico("sparkles")} پیشنهاد بعدی</h3>
              ${recos.length ? `<div class="reco-grid">${recos.map((r) => `<a class="reco-card" href="${r.href}" ${r.server ? `data-srv-go="${esc(r.id)}"` : ""}><b>${esc(r.title)}</b><small>${esc(r.sub)}</small></a>`).join("")}</div>` : '<p class="dim" style="margin:0">همه‌ی تمرین‌ها حل شده‌اند!</p>'}
            </div>
          </div>

          <div>
            <div class="card dash-card">
              <h3>${ico("award")} کارنامه</h3>
              <div class="chapter-progress-row" style="grid-template-columns:1fr auto"><span class="cpr-name">تمرین‌های رسمی سرور</span><b class="tnum">${fa(srvSolvedList.length)} / ${fa(appState.items.length)}</b></div>
              <div class="chapter-progress-row" style="grid-template-columns:1fr auto"><span class="cpr-name">ارسال‌های آموزشی</span><b class="tnum">${fa(subs.length)}</b></div>
              <div class="chapter-progress-row" style="grid-template-columns:1fr auto"><span class="cpr-name">نرخ موفقیت آموزشی</span><b class="tnum" style="color:var(--success)">${fa(accRate)}٪</b></div>
              <div class="chapter-progress-row" style="grid-template-columns:1fr auto"><span class="cpr-name">تمرین‌های ذخیره‌شده</span><b class="tnum">${fa(bmItems.length)}</b></div>
              <div class="progress" style="margin-top:10px"><span style="width:${accRate}%"></span></div>
            </div>

            <div class="card dash-card">
              <h3>${ico("bookmark")} ذخیره‌شده‌ها</h3>
              ${bmItems.length ? bmItems.slice(0, 10).map((b) => `<div class="bookmark-mini">${ico("bookmark")}<a href="${b.href}" ${b.server ? `data-srv-go="${esc(b.id)}"` : ""}>${esc(b.title)}</a>${diffBadge(b.difficulty)}</div>`).join("") : '<p class="dim" style="font-size:.82rem;margin:0">هنوز تمرینی ذخیره نکرده‌ای.</p>'}
            </div>

            <div class="card dash-card">
              <h3>${ico("history")} فعالیت اخیر</h3>
              ${(local.activity || []).length ? `<div class="timeline-list">${local.activity.slice(0, 10).map((a) => `
                <div class="tl-item">
                  <span class="tl-ico ${a.kind === "solved" || a.kind === "review" ? "solved" : a.kind === "attempt" ? "attempt" : ""}">${ico(a.kind === "solved" ? "check" : a.kind === "bookmark" ? "bookmark" : "info")}</span>
                  <div class="tl-main"><b>${esc(a.detail || a.kind)}</b></div>
                  <span class="tl-time">${relativeTime(a.created_at)}</span>
                </div>`).join("")}</div>` : '<p class="dim" style="font-size:.82rem;margin:0">فعالیتی ثبت نشده است.</p>'}
            </div>
          </div>
        </div>
      </div>`;

    $("#dash-login", view)?.addEventListener("click", () => openStudentAuthModal({ mode: "login" }));
    $("#dash-reg", view)?.addEventListener("click", () => openStudentAuthModal({ mode: "register" }));
    view.querySelectorAll("[data-srv-go]").forEach((a) => a.addEventListener("click", (ev) => { ev.preventDefault(); openServerExercise(a.dataset.srvGo); }));
  }

  // =========================================================================
  // Page 8: Full About Page (#/about) — Pipeline + Chapters + Expandable FAQ + Tech Specs
  // =========================================================================
  const FAQ_ITEMS = [
    { q: "آیا برای اجرای کد باید چیزی نصب کنم؟", a: "نه. کد C++ در مرورگر با JSCPP (و در صورت تنظیم مدیر، با کامپایلر آنلاین Judge0) اجرا می‌شود. برای اجرای Python نیز کافی است پوشه‌ی Codino/vendor/skulpt داخل Codino/js/skulpt قرار گیرد." },
    { q: "تفاوت تمرین‌های «رسمی سرور» و «آموزشی فصل‌ها» چیست؟", a: "تمرین‌های آموزشی فصل‌ها همراه با درس‌نامه، راهنمای مرحله‌به‌مرحله و راه‌حل مرجع برای یادگیری آزاد در مرورگرند. تمرین‌های رسمی سرور توسط مدیر یا هوش مصنوعی ساخته شده، روی سرور داوری می‌شوند و نمره‌شان در دیتابیس SQLite ثبت می‌شود." },
    { q: "داوری فلوچارت رسمی سرور چطور کار می‌کند؟", a: "در کارگاه رسمی (/studio/{id})، فلوچارت شما با دستوراتی مثل input x، x = x + 1، print x و شرط‌های بله/خیر به‌صورت واقعی روی موتور سمت سرور اجرا شده، مسیر اجرای آن گام‌به‌گام ردیابی و روی آزمون‌های پنهان داوری می‌شود." },
    { q: "سؤال‌های جدید با هوش مصنوعی چطور تولید می‌شوند؟", a: "مدیر اصلی در پنل مدیریت (/admin) پروفایل مدل (OpenAI-compatible) را ثبت می‌کند، سپس موضوع، دسته، تعداد و حالت سناریومحور را انتخاب می‌کند. مدل سؤال‌ها را با ۵ تا ۱۲ آزمون می‌سازد و پس از تأیید و انتشار مدیر برای دانشجویان نمایش داده می‌شوند." },
    { q: "چرا برای باز کردن کارگاه تمرین‌های سرور باید وارد حساب شوم؟", a: "چون داوری و ثبت حل‌شده‌های تمرین‌های رسمی در پایگاه‌داده‌ی سرور به حساب دانشجویی شما متصل است و با کوکی امن HttpOnly محافظت می‌شود." },
  ];

  function renderAbout() {
    setTitle("درباره ما");
    view.innerHTML = `
      <div class="shell">
        <div class="page-head">
          <div class="crumbs"><a href="/#/">خانه</a>${ico("chevronLeft")}<span>درباره ما</span></div>
          <span class="eyebrow">${ico("compass")} درباره‌ی ما</span>
          <h1>یک سایت جامع برنامه‌نویسی، متناسب با نیاز دانشجو</h1>
          <p>Codino ترکیبی کامل از مسیر یادگیری ۱۱ فصلی (درس‌نامه‌ی فارسی، مثال‌های Python/C++، راهنمای مرحله‌به‌مرحله و کارگاه فلوچارت) به همراه بک‌اند زنده (FastAPI + SQLite + موتور اجرایی فلوچارت + تولید سؤال با AI + Judge0) است.</p>
        </div>

        <div class="card dash-card about-flow-card">
          <div class="about-flow-head">
            <div>
              <h3>${ico("route")} روند کار Codino</h3>
              <p>مدیر در پنل مدیریت با اتصال به سرویس AI تمرین‌های جدید همراه با آزمون می‌سازد، بررسی و منتشر می‌کند؛ دانشجو درس‌نامه‌ها را می‌خواند و تمرین‌های رسمی و آموزشی را با ویرایشگر پیشرفته و کارگاه فلوچارت حل می‌کند.</p>
            </div>
            <span class="about-flow-badge">${ico("sparkles")} FastAPI + SQLite + AI</span>
          </div>
          <div class="steps about-flow-steps">
            <div class="card step"><h3>تنظیم سرویس AI</h3><p>مدیر اصلی پروفایل مدل OpenAI-compatible و در صورت نیاز پراکسی را ذخیره و تست می‌کند.</p></div>
            <div class="card step"><h3>تولید سؤال با آزمون</h3><p>درخواست به صف پس‌زمینه‌ی سرور ارسال و سؤال‌ها همراه با آزمون‌های عددی یا متنی تولید می‌شوند.</p></div>
            <div class="card step"><h3>بازبینی و انتشار</h3><p>مدیر پیش‌نمایش صورت مسئله و آزمون‌ها را می‌بیند، ویرایش می‌کند و سپس منتشر می‌کند.</p></div>
            <div class="card step"><h3>کارگاه فلوچارت و C++</h3><p>دانشجو در کارگاه گرافیکی فلوچارت یا ویرایشگر شبیه VS Code (با Autocomplete) مسئله را حل می‌کند.</p></div>
            <div class="card step"><h3>داوری و کارنامه</h3><p>مفسر فلوچارت سرور، کامپایلر Judge0 و داور مرورگری نتیجه را دقیق و شفاف گزارش می‌کنند.</p></div>
          </div>
        </div>

        <div class="dash-grid" style="margin-top:22px">
          <div>
            <div class="card dash-card">
              <h3>${ico("sparkles")} امکانات کلیدی Codino</h3>
              <div class="prose" style="font-size:.9rem">
                <ul>
                  <li><b>۱۱ فصل کامل درس‌نامه:</b> از فلوچارت تا اشاره‌گرها و ساختارها با مثال‌های دو‌زبانه و فهرست مطالب.</li>
                  <li><b>ویرایشگر شبیه VS Code:</b> رنگ‌آمیزی نحو، شماره‌خط، پیشنهاد کد (<code>Ctrl+Space</code>)، بستن خودکار پرانتزها، تودرتویی هوشمند و تغییر اندازه‌ی فونت.</li>
                  <li><b>دو کارگاه فلوچارت:</b> تمرین‌های آموزشی معیارمحور + کارگاه اجرایی سمت سرور با ردیابی گام‌به‌گام.</li>
                  <li><b>داشبورد یکپارچه:</b> امتیاز، سطح‌بندی، روزهای پیوسته، ذخیره‌شده‌ها و آمار زنده از سرور.</li>
                </ul>
              </div>
            </div>

            <div class="card dash-card">
              <h3>${ico("route")} فصل‌های آموزشی</h3>
              <div class="stack" style="gap:8px">
                ${EDU_CHAPTERS.map((ch) => `
                  <a class="bookmark-mini" href="/#/chapter/${encodeURIComponent(ch.id)}" style="padding:10px 12px">
                    <span class="ch-ico" style="width:32px;height:32px;border-radius:9px">${chIco(ch)}</span>
                    <span style="flex:1"><b style="display:block;font-size:.88rem">${fa(ch.order)}. ${esc(ch.title)}</b><small style="color:var(--text-3);font-size:.74rem">${esc(ch.subtitle || "")}</small></span>
                  </a>`).join("")}
              </div>
            </div>
          </div>

          <div>
            <div class="card dash-card">
              <h3>${ico("info")} پرسش‌های متداول</h3>
              ${FAQ_ITEMS.map((item, i) => `
                <details class="faq-item" ${i === 0 ? "open" : ""}>
                  <summary>${esc(item.q)}</summary>
                  <p>${esc(item.a)}</p>
                </details>`).join("")}
            </div>

            <div class="card dash-card">
              <h3>${ico("cpu")} مشخصات فنی</h3>
              <div class="chapter-progress-row" style="grid-template-columns:1fr auto"><span class="cpr-name">بک‌اند و دیتابیس</span><b>FastAPI · SQLite</b></div>
              <div class="chapter-progress-row" style="grid-template-columns:1fr auto"><span class="cpr-name">داوری فلوچارت</span><b>مفسر سمت سرور + معیارمحور</b></div>
              <div class="chapter-progress-row" style="grid-template-columns:1fr auto"><span class="cpr-name">داوری کد</span><b>Judge0 CE · JSCPP · Skulpt</b></div>
              <div class="chapter-progress-row" style="grid-template-columns:1fr auto"><span class="cpr-name">تولید سؤال</span><b>OpenAI-compatible + بازبینی مدیر</b></div>
            </div>

            <div class="cta-band" style="display:block">
              <h2 style="font-size:1.1rem">آماده‌ی شروع هستی؟</h2>
              <p style="margin-bottom:14px">از فصل اول شروع کن یا مستقیم سراغ بانک تمرین‌ها برو.</p>
              <div class="row">
                <a class="btn" href="/#/path">${ico("route")} مسیر یادگیری</a>
                <a class="btn" href="/#/problems">${ico("grid")} بانک تمرین‌ها</a>
              </div>
            </div>
          </div>
        </div>
      </div>`;
  }

  // =========================================================================
  // Page 9: Full Live 5-Tab Admin Panel (/admin or #/admin)
  // =========================================================================
  const adminUi = {
    tab: "ai",
    data: null,
    settings: null,
    compiler: null,
    selectedIds: new Set(),
    qFilter: { q: "", cat: "", status: "all", origin: "all" },
  };

  function parseScalarToken(tok) {
    const trimmed = tok.trim();
    if (!trimmed) return null;
    if ((trimmed.startsWith('"') && trimmed.endsWith('"')) || (trimmed.startsWith("'") && trimmed.endsWith("'"))) {
      return trimmed.slice(1, -1);
    }
    const normalized = trimmed
      .replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776))
      .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632));
    if (/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(normalized)) {
      const n = Number(normalized);
      if (Number.isFinite(n)) return n;
    }
    return trimmed;
  }

  function parseScalarListInput(raw) {
    const text = String(raw || "").trim();
    if (!text) return [];
    if (text.startsWith("[")) {
      const parsed = JSON.parse(text);
      if (!Array.isArray(parsed)) throw new Error("قالب JSON باید آرایه باشد.");
      return parsed;
    }
    const matches = text.match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[^\s,،]+/g) || [];
    return matches.map(parseScalarToken).filter((v) => v !== null);
  }

  function formatScalarListForEdit(arr) {
    if (!Array.isArray(arr)) return "";
    return arr.map((v) => (typeof v === "string" && (/\s/.test(v) || /^[+-]?\d/.test(v)) ? JSON.stringify(v) : String(v))).join(" ");
  }

  function renderAdminLogin() {
    setTitle("ورود مدیر");
    view.innerHTML = `
      <div class="shell admin-gate-wrap">
        <div class="card admin-gate">
          <div class="admin-gate-icon">${ico("lock")}</div>
          <span class="eyebrow">${ico("shield")} احراز هویت سرور</span>
          <h1>ورود به پنل مدیریت Codino</h1>
          <p>برای مدیریت تمرین‌ها، تنظیم هوش مصنوعی، کامپایلر C++ و کاربران، با حساب مدیر وارد شوید.</p>
          <form id="admin-login-form" novalidate>
            <label class="admin-field"><span>نام کاربری مدیر</span>
              <input class="input" name="login" dir="ltr" autocomplete="username" placeholder="narges-aliasghar" required autofocus>
            </label>
            <label class="admin-field"><span>رمز عبور مدیر</span>
              <input class="input" type="password" name="password" dir="ltr" autocomplete="current-password" placeholder="رمز عبور مدیر" required>
            </label>
            <p class="admin-gate-error" id="admin-login-err" hidden></p>
            <button class="btn btn-primary btn-block" type="submit" id="admin-login-btn">${ico("key")} ورود به پنل مدیریت</button>
          </form>
          <div class="admin-gate-demo">${ico("info")} ورود مستقیم از طریق <code dir="ltr">POST /api/auth/admin</code> و کوکی نشست امن انجام می‌شود.</div>
          <a class="admin-gate-back" href="/#/">بازگشت به صفحه‌ی اصلی</a>
        </div>
      </div>`;

    const form = $("#admin-login-form", view);
    const errEl = $("#admin-login-err", view);
    const btn = $("#admin-login-btn", view);
    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      errEl.hidden = true;
      const login = form.login.value.trim();
      const password = form.password.value;
      if (!login || !password) {
        errEl.textContent = "نام کاربری و رمز عبور را وارد کنید.";
        errEl.hidden = false;
        return;
      }
      btn.classList.add("is-loading");
      btn.disabled = true;
      try {
        await api("/api/auth/admin", { method: "POST", body: { login, password, email: "" } });
        await refreshState();
        toast("ورود موفق", "به پنل مدیریت خوش آمدید.", "success", 2600);
        await renderAdmin();
      } catch (err) {
        errEl.textContent = err.message;
        errEl.hidden = false;
        btn.classList.remove("is-loading");
        btn.disabled = false;
      }
    });
  }

  async function loadAdminData() {
    const [data, settings] = await Promise.all([
      api("/api/admin"),
      api("/api/admin/settings"),
    ]);
    adminUi.data = data;
    adminUi.settings = settings;
    if (data.owner) {
      adminUi.compiler = await api("/api/admin/compiler").catch(() => ({ base: "", auth: "none", language: 54, has_token: false }));
    } else {
      adminUi.compiler = null;
    }
    const validIds = new Set((data.items || []).map((x) => x.id));
    for (const id of [...adminUi.selectedIds]) {
      if (!validIds.has(id)) adminUi.selectedIds.delete(id);
    }
  }

  async function renderAdmin() {
    setTitle("پنل مدیریت");
    if (!isAdmin()) {
      renderAdminLogin();
      return;
    }
    view.innerHTML = `<div class="shell" style="padding-top:34px"><div class="skeleton" style="height:110px;border-radius:18px;margin-bottom:16px"></div><div class="skeleton" style="height:360px;border-radius:18px"></div></div>`;
    try {
      await loadAdminData();
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        await refreshState().catch(() => {});
        renderAdminLogin();
        return;
      }
      view.innerHTML = `<div class="shell"><div class="empty" style="margin-top:40px">${ico("warning")}<h3>پنل مدیریت بارگذاری نشد</h3><p>${esc(err.message)}</p><div class="row" style="justify-content:center;margin-top:14px"><button class="btn btn-primary" type="button" id="adm-retry">تلاش دوباره</button></div></div></div>`;
      $("#adm-retry", view)?.addEventListener("click", renderAdmin);
      return;
    }
    paintAdminShell();
  }

  function paintAdminShell() {
    const d = adminUi.data;
    const isOwner = Boolean(d.owner);
    if (!isOwner && adminUi.tab === "settings") adminUi.tab = "ai";

    const totalQ = d.items.length;
    const liveQ = d.items.filter((x) => x.live).length;
    const draftQ = totalQ - liveQ;
    const studentsN = d.users.length;

    view.innerHTML = `
      <div class="shell admin-page">
        <div class="page-head" style="padding-bottom:4px">
          <div class="crumbs"><a href="/#/">خانه</a>${ico("chevronLeft")}<span>پنل مدیریت</span></div>
          <div class="admin-head-row">
            <div>
              <span class="eyebrow">${ico("settings")} ${isOwner ? "مدیر اصلی" : "مدیر همکار"} · <span dir="ltr">@${esc(appState.user?.username || "")}</span></span>
              <h1>پنل مدیریت Codino</h1>
              <p class="page-sub">تولید سؤال با هوش مصنوعی، پیش‌نمایش و مدیریت سؤالات و دسته‌بندی‌ها، تنظیم کامپایلر Judge0 و مدیریت کاربران.</p>
            </div>
            <div class="row">
              <button class="btn btn-sm btn-outline" id="adm-refresh" type="button">${ico("refresh")} تازه‌سازی</button>
              <button class="btn btn-sm btn-outline" id="adm-logout" type="button">${ico("logout")} خروج</button>
            </div>
          </div>
        </div>

        <div class="admin-stats">
          <div class="card admin-stat">${ico("layers")}<b>${fa(totalQ)}</b><span>کل سؤالات</span></div>
          <div class="card admin-stat">${ico("eye")}<b>${fa(liveQ)}</b><span>منتشرشده</span></div>
          <div class="card admin-stat">${ico("edit")}<b>${fa(draftQ)}</b><span>پیش‌نویس</span></div>
          <div class="card admin-stat">${ico("users")}<b>${fa(studentsN)}</b><span>دانشجو</span></div>
        </div>

        <div class="admin-tabs" role="tablist">
          <button type="button" data-atab="ai" class="${adminUi.tab === "ai" ? "active" : ""}">${ico("sparkles")} تولید با هوش مصنوعی</button>
          <button type="button" data-atab="questions" class="${adminUi.tab === "questions" ? "active" : ""}">${ico("layers")} سؤالات و پیش‌نویس‌ها (${fa(totalQ)})</button>
          <button type="button" data-atab="categories" class="${adminUi.tab === "categories" ? "active" : ""}">${ico("book")} دسته‌بندی‌ها (${fa(d.cats.length)})</button>
          <button type="button" data-atab="users" class="${adminUi.tab === "users" ? "active" : ""}">${ico("users")} کاربران و رمز</button>
          ${isOwner ? `<button type="button" data-atab="settings" class="${adminUi.tab === "settings" ? "active" : ""}">${ico("cpu")} تنظیمات AI و کامپایلر</button>` : ""}
        </div>

        <div id="adm-tab-body"></div>
      </div>`;

    $$("[data-atab]", view).forEach((btn) => {
      btn.addEventListener("click", () => { adminUi.tab = btn.dataset.atab; paintAdminShell(); });
    });
    $("#adm-refresh", view).addEventListener("click", async () => { await renderAdmin(); toast("به‌روزرسانی شد", "", "success", 1800); });
    $("#adm-logout", view).addEventListener("click", async () => {
      try { await api("/api/logout", { method: "POST", body: {} }); } catch { /* ignore */ }
      await refreshState().catch(() => {});
      renderAdminLogin();
    });

    const body = $("#adm-tab-body", view);
    if (adminUi.tab === "ai") paintAdminAiTab(body);
    else if (adminUi.tab === "questions") paintAdminQuestionsTab(body);
    else if (adminUi.tab === "categories") paintAdminCategoriesTab(body);
    else if (adminUi.tab === "users") paintAdminUsersTab(body);
    else if (adminUi.tab === "settings" && isOwner) paintAdminSettingsTab(body);
  }

  function paintAdminAiTab(host) {
    const profiles = adminUi.settings?.profiles || [];
    const cats = adminUi.data.cats || [];
    const isOwner = Boolean(adminUi.data.owner);

    host.innerHTML = `
      <div class="ai-gen-layout">
        <form class="card ai-gen-form" id="adm-ai-form" novalidate>
          <div class="ai-gen-title">
            <span class="eyebrow">${ico("sparkles")} موتور تولید سؤال سمت سرور</span>
            <h2>سؤال ساختاریافته با آزمون خودکار بساز</h2>
            <p>درخواست به سرویس <code dir="ltr">/api/admin/ai/generate</code> ارسال می‌شود. سؤال‌ها همراه با ۵ تا ۱۲ آزمون ورودی/خروجی ساخته شده و به‌صورت <b>پیش‌نویس</b> در دیتابیس ذخیره می‌شوند.</p>
          </div>

          ${!profiles.length ? `
            <div class="solution-warn">
              ${ico("warning")}
              <div>
                <b>هیچ پروفایل هوش مصنوعی ثبت نشده است.</b>
                <p>${isOwner ? "ابتدا در تب «تنظیمات AI و کامپایلر» یک سرویس OpenAI-compatible ذخیره کنید." : "از مدیر اصلی بخواهید یک پروفایل هوش مصنوعی ثبت کند."}</p>
                ${isOwner ? '<button class="btn btn-sm btn-primary" type="button" id="go-ai-settings" style="margin-top:8px">رفتن به تنظیمات AI</button>' : ""}
              </div>
            </div>` : ""}

          <div class="admin-form-grid">
            <label class="admin-field"><span>سرویس هوش مصنوعی (پروفایل)</span>
              <select class="input" name="profile" ${profiles.length ? "" : "disabled"}>
                ${profiles.map((pr) => `<option value="${esc(pr.id)}">${esc(pr.name)}${pr.model ? ` (${esc(pr.model)})` : ""}</option>`).join("")}
              </select>
            </label>
            <label class="admin-field"><span>دسته‌بندی مقصد</span>
              <select class="input" name="category">
                ${cats.map((c) => `<option value="${esc(c.id)}">${esc(c.name)} — ${c.mode === "flow" ? "فلوچارت" : "C++"}</option>`).join("")}
              </select>
            </label>
          </div>

          <label class="admin-field"><span>شرح موضوع و جزئیات سؤال‌ها</span>
            <textarea class="input" name="query" rows="5" minlength="3" maxlength="1600" required placeholder="مثلاً: ۳ سؤال متوسط درباره حلقه‌ها و محاسبه‌ی مجموع اعداد زوج تا n بساز که حالت‌های مرزی را پوشش دهد."></textarea>
          </label>

          <div class="admin-form-grid">
            <label class="admin-field"><span>تعداد سؤال (۱ تا ۸)</span>
              <input class="input" type="number" name="count" min="1" max="8" value="2">
            </label>
            <div style="display:flex;align-items:flex-end">
              <label class="sync-scenario-label" style="width:100%;margin:0 0 8px">
                <input type="checkbox" name="scenario">
                <div>
                  <b>حالت سناریومحور (داستانی)</b>
                  <small>برای هر تمرین یک داستان کوتاه واقعی و کاربردی اضافه می‌کند.</small>
                </div>
              </label>
            </div>
          </div>

          <div class="ai-gen-actions">
            <button class="btn btn-primary" type="submit" id="adm-ai-submit" ${profiles.length ? "" : "disabled"}>${ico("sparkles")} شروع تولید سؤال</button>
            <span class="ai-gen-status" id="adm-ai-status"></span>
          </div>
          <div class="ai-gen-progress" id="adm-ai-progress" hidden><span class="spinner"></span><span id="adm-ai-progress-txt"></span></div>
          <div id="adm-ai-done" hidden style="margin-top:12px"></div>
        </form>

        <aside class="card ai-gen-aside">
          <h3>${ico("route")} روند تولید در سرور</h3>
          <ol class="ai-steps">
            <li><div><b>انتخاب دسته</b><span>دسته‌های دارای واژه‌ی «فلوچارت» تمرین فلوچارت با ورودی عددی و بقیه تمرین C++ تولید می‌کنند.</span></div></li>
            <li><div><b>اجرای پس‌زمینه</b><span>درخواست در صف پس‌زمینه اجرا می‌شود و وضعیت آن به‌صورت زنده پیگیری می‌گردد.</span></div></li>
            <li><div><b>پیش‌نمایش و انتشار</b><span>در تب «سؤالات و پیش‌نویس‌ها» صورت مسئله و آزمون‌ها را ببینید و با یک کلیک منتشر کنید.</span></div></li>
          </ol>
          <div class="ai-aside-note">${ico("info")} برای فلوچارت‌ها، ورودی همه‌ی آزمون‌ها عددی خواهد بود تا با مفسر سمت سرور سازگار باشد.</div>
        </aside>
      </div>`;

    $("#go-ai-settings", host)?.addEventListener("click", () => { adminUi.tab = "settings"; paintAdminShell(); });

    const form = $("#adm-ai-form", host);
    const submitBtn = $("#adm-ai-submit", host);
    const statusEl = $("#adm-ai-status", host);
    const progWrap = $("#adm-ai-progress", host);
    const progTxt = $("#adm-ai-progress-txt", host);
    const doneWrap = $("#adm-ai-done", host);

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      if (!profiles.length) return;
      const fd = new FormData(form);
      const profile = String(fd.get("profile") || "");
      const category = String(fd.get("category") || "");
      const query = String(fd.get("query") || "").trim();
      const count = Math.max(1, Math.min(8, Number(fd.get("count")) || 1));
      const scenario = Boolean(fd.get("scenario"));

      if (query.length < 3) { toast("توضیح کوتاه است", "حداقل ۳ کاراکتر وارد کنید.", "warn"); return; }

      submitBtn.classList.add("is-loading");
      submitBtn.disabled = true;
      statusEl.textContent = "";
      doneWrap.hidden = true;
      progWrap.hidden = false;
      progTxt.textContent = "در حال ثبت درخواست در صف سرور…";

      let elapsed = 0;
      const ticker = setInterval(() => {
        elapsed += 1;
        progTxt.textContent = `مدل هوش مصنوعی در حال تولید ${fa(count)} سؤال و آزمون‌هاست… (${fa(elapsed)} ثانیه)`;
      }, 1000);

      try {
        const { job } = await api("/api/admin/ai/generate", {
          method: "POST",
          body: { profile, category, query, count, scenario },
        });
        let finalJob = null;
        for (let i = 0; i < 160; i += 1) {
          await sleep(1500);
          const st = await api(`/api/admin/jobs/${encodeURIComponent(job)}`);
          if (st.status !== "pending") { finalJob = st; break; }
        }
        clearInterval(ticker);
        progWrap.hidden = true;
        if (!finalJob) throw new Error("زمان انتظار برای پاسخ سرور به پایان رسید.");
        if (finalJob.status === "failed") throw new Error(finalJob.detail || "تولید سؤال ناموفق بود.");

        await loadAdminData();
        statusEl.className = "ai-gen-status ok";
        statusEl.textContent = `${fa(finalJob.detail || count)} سؤال جدید ساخته شد.`;
        doneWrap.hidden = false;
        doneWrap.innerHTML = `<div class="sync-verdict ok">
          <span>${fa(finalJob.detail || count)} سؤال جدید به‌صورت پیش‌نویس ذخیره شد.</span>
          <button class="btn btn-sm btn-primary" type="button" id="view-new-drafts">بازبینی و انتشار پیش‌نویس‌ها</button>
        </div>`;
        $("#view-new-drafts", doneWrap).addEventListener("click", () => {
          adminUi.qFilter = { q: "", cat: category, status: "draft", origin: "ai" };
          adminUi.tab = "questions";
          paintAdminShell();
        });
        toast("تولید موفق!", `${fa(finalJob.detail || count)} پیش‌نویس آماده بازبینی است.`, "success", 4500);
        form.query.value = "";
      } catch (err) {
        clearInterval(ticker);
        progWrap.hidden = true;
        statusEl.className = "ai-gen-status err";
        statusEl.textContent = err.message;
        toast("تولید ناموفق بود", err.message, "error", 6000);
      } finally {
        submitBtn.classList.remove("is-loading");
        submitBtn.disabled = false;
      }
    });
  }

  function openQuestionPreview(item, cat) {
    const cases = Array.isArray(item.cases) ? item.cases : [];
    const m = openModal(`
      <h2>${ico("eye")} پیش‌نمایش سؤال</h2>
      <div class="row" style="margin-bottom:12px">
        <span class="badge ${item.live ? "badge-success" : "badge-warn"}">${item.live ? "منتشرشده" : "پیش‌نویس"}</span>
        ${diffBadge(item.level)}
        <span class="tag">${esc(cat?.name || item.category)} (${cat?.mode === "flow" ? "فلوچارت" : "C++"})</span>
        <span class="tag">${fa(cases.length)} آزمون</span>
      </div>
      <h3 style="margin-bottom:8px">${esc(item.title)}</h3>
      <div class="sync-preview-body">${esc(item.body)}</div>
      <h3 style="font-size:.9rem;margin-bottom:8px">آزمون‌های ثبت‌شده (آزمون ۱ نمونه عمومی است)</h3>
      <div class="table-wrap">
        <table class="data-table">
          <thead><tr><th>#</th><th>ورودی‌ها (inputs)</th><th>خروجی مورد انتظار (outputs)</th></tr></thead>
          <tbody>
            ${cases.map((c, idx) => `<tr>
              <td class="tnum">${fa(idx + 1)}${idx === 0 ? ' <span class="badge badge-brand">نمونه</span>' : ""}</td>
              <td dir="ltr" style="font-family:var(--mono);font-size:.8rem">${esc(formatScalarListForEdit(c.inputs))}</td>
              <td dir="ltr" style="font-family:var(--mono);font-size:.8rem">${esc(formatScalarListForEdit(c.outputs))}</td>
            </tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="row" style="justify-content:flex-end;margin-top:16px">
        <button class="btn btn-outline" type="button" id="qp-edit">${ico("edit")} ویرایش</button>
        <button class="btn btn-primary" type="button" id="qp-close">بستن</button>
      </div>`, { wide: true });
    $("#qp-close", m.el).addEventListener("click", m.close);
    $("#qp-edit", m.el).addEventListener("click", () => { m.close(); openQuestionEditor(item.id); });
  }

  function paintAdminQuestionsTab(host) {
    const cats = adminUi.data.cats || [];
    const catMap = new Map(cats.map((c) => [c.id, c]));
    const f = adminUi.qFilter;
    const originLabels = { ai: "هوش مصنوعی", manual: "دستی", seed: "اولیه" };

    host.innerHTML = `
      <div class="sync-bar">
        <div class="search-box" style="min-width:200px">
          ${ico("search")}
          <input id="aq-search" type="search" placeholder="جست‌وجو در عنوان سؤال…" value="${esc(f.q)}">
        </div>
        <select class="select" id="aq-cat">
          <option value="">همه‌ی دسته‌ها</option>
          ${cats.map((c) => `<option value="${esc(c.id)}" ${f.cat === c.id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}
        </select>
        <select class="select" id="aq-status">
          <option value="all" ${f.status === "all" ? "selected" : ""}>همه‌ی وضعیت‌ها</option>
          <option value="live" ${f.status === "live" ? "selected" : ""}>منتشرشده</option>
          <option value="draft" ${f.status === "draft" ? "selected" : ""}>پیش‌نویس</option>
        </select>
        <select class="select" id="aq-origin">
          <option value="all" ${f.origin === "all" ? "selected" : ""}>همه‌ی منابع</option>
          <option value="ai" ${f.origin === "ai" ? "selected" : ""}>هوش مصنوعی (AI)</option>
          <option value="manual" ${f.origin === "manual" ? "selected" : ""}>دستی</option>
          <option value="seed" ${f.origin === "seed" ? "selected" : ""}>اولیه (Seed)</option>
        </select>
        <button class="btn btn-primary btn-sm" type="button" id="aq-new" style="margin-inline-start:auto">${ico("plus")} سؤال دستی جدید</button>
      </div>

      <div class="sync-bulk-bar" id="aq-bulk-bar" hidden>
        <b id="aq-sel-count"></b>
        <select class="select" id="aq-bulk-cat" style="padding:6px 28px 6px 10px;font-size:.8rem">
          ${cats.map((c) => `<option value="${esc(c.id)}">${esc(c.name)}</option>`).join("")}
        </select>
        <button class="btn btn-sm btn-primary" type="button" data-bulk="publish">انتشار در دسته</button>
        <button class="btn btn-sm btn-outline" type="button" data-bulk="move">انتقال به دسته</button>
        <button class="btn btn-sm btn-outline" type="button" data-bulk="hide">تبدیل به پیش‌نویس</button>
        <button class="btn btn-sm btn-danger" type="button" data-bulk="delete">حذف گروهی</button>
        <button class="btn btn-sm btn-ghost" type="button" id="aq-clear-sel">لغو انتخاب</button>
      </div>

      <div class="row" style="justify-content:space-between;margin-bottom:10px">
        <label class="row" style="gap:7px;font-size:.82rem;cursor:pointer">
          <input type="checkbox" id="aq-select-all" class="sync-q-check"> انتخاب همه‌ی موارد نمایش‌داده‌شده
        </label>
        <span class="dim" id="aq-count" style="font-size:.8rem"></span>
      </div>

      <div class="stack" id="aq-list"></div>`;

    const listEl = $("#aq-list", host);
    const bulkBar = $("#aq-bulk-bar", host);
    const selCount = $("#aq-sel-count", host);
    const countEl = $("#aq-count", host);
    const selectAllCb = $("#aq-select-all", host);
    const bulkCatSel = $("#aq-bulk-cat", host);
    let filtered = [];

    function updateBulkBar() {
      const n = adminUi.selectedIds.size;
      bulkBar.hidden = n === 0;
      selCount.textContent = `${fa(n)} مورد انتخاب شده`;
      selectAllCb.checked = filtered.length > 0 && filtered.every((x) => adminUi.selectedIds.has(x.id));
    }

    function paintRows() {
      const q = f.q.trim().toLowerCase();
      filtered = (adminUi.data.items || []).filter((it) => {
        if (q && !it.title.toLowerCase().includes(q)) return false;
        if (f.cat && it.category !== f.cat) return false;
        if (f.status === "live" && !it.live) return false;
        if (f.status === "draft" && it.live) return false;
        if (f.origin !== "all" && it.origin !== f.origin) return false;
        return true;
      });
      countEl.textContent = `${fa(filtered.length)} سؤال`;
      if (!filtered.length) {
        listEl.innerHTML = `<div class="empty">${ico("layers")}<h3>سؤالی با این فیلتر پیدا نشد</h3></div>`;
        updateBulkBar();
        return;
      }
      listEl.innerHTML = filtered.map((it) => {
        const cat = catMap.get(it.category);
        const checked = adminUi.selectedIds.has(it.id);
        return `
          <div class="sync-q-row ${it.live ? "" : "draft"} ${checked ? "selected" : ""}">
            <input type="checkbox" class="sync-q-check" data-qcb="${esc(it.id)}" ${checked ? "checked" : ""}>
            <div class="sync-q-main">
              <div class="sync-q-title">${esc(it.title)}</div>
              <div class="sync-q-meta">
                <span class="badge ${it.live ? "badge-success" : "badge-warn"}">${it.live ? "منتشرشده" : "پیش‌نویس"}</span>
                ${diffBadge(it.level)}
                <span class="tag">${esc(cat?.name || it.category)} (${cat?.mode === "flow" ? "فلوچارت" : "C++"})</span>
                <span class="tag">${esc(originLabels[it.origin] || it.origin)}</span>
                <span class="tag">${fa((it.cases || []).length)} آزمون</span>
                <span class="dim" style="font-size:.72rem">${formatDate(it.created, true)}</span>
              </div>
            </div>
            <div class="sync-q-actions">
              <button class="btn btn-sm btn-outline" type="button" data-qprev="${esc(it.id)}">${ico("eye")} پیش‌نمایش</button>
              <button class="btn btn-sm btn-outline" type="button" data-qedit="${esc(it.id)}">${ico("edit")} ویرایش</button>
              <button class="btn btn-sm ${it.live ? "btn-outline" : "btn-primary"}" type="button" data-qtoggle="${esc(it.id)}">
                ${it.live ? `${ico("eyeOff")} مخفی` : `${ico("check")} انتشار`}
              </button>
              <button class="btn btn-sm btn-ghost flow-danger" type="button" data-qdel="${esc(it.id)}" title="حذف">${ico("trash")}</button>
            </div>
          </div>`;
      }).join("");

      listEl.querySelectorAll("[data-qcb]").forEach((cb) => {
        cb.addEventListener("change", () => {
          if (cb.checked) adminUi.selectedIds.add(cb.dataset.qcb);
          else adminUi.selectedIds.delete(cb.dataset.qcb);
          cb.closest(".sync-q-row").classList.toggle("selected", cb.checked);
          updateBulkBar();
        });
      });
      listEl.querySelectorAll("[data-qprev]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = adminUi.data.items.find((x) => x.id === btn.dataset.qprev);
          if (item) openQuestionPreview(item, catMap.get(item.category));
        });
      });
      listEl.querySelectorAll("[data-qedit]").forEach((btn) => btn.addEventListener("click", () => openQuestionEditor(btn.dataset.qedit)));
      listEl.querySelectorAll("[data-qtoggle]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const item = adminUi.data.items.find((x) => x.id === btn.dataset.qtoggle);
          if (!item) return;
          btn.disabled = true;
          try {
            await api("/api/admin/bulk", { method: "POST", body: { ids: [item.id], action: item.live ? "hide" : "publish", category: item.category } });
            await loadAdminData();
            await refreshState().catch(() => {});
            paintAdminShell();
            toast(item.live ? "تبدیل به پیش‌نویس شد" : "سؤال منتشر شد", "", "success", 2400);
          } catch (err) { btn.disabled = false; toast("عملیات انجام نشد", err.message, "error"); }
        });
      });
      listEl.querySelectorAll("[data-qdel]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const item = adminUi.data.items.find((x) => x.id === btn.dataset.qdel);
          if (!item) return;
          if (!await confirmDialog({ title: "حذف سؤال", message: `سؤال «${item.title}» برای همیشه حذف شود؟`, confirmText: "حذف قطعی", danger: true })) return;
          try {
            await api("/api/admin/bulk", { method: "POST", body: { ids: [item.id], action: "delete", category: "" } });
            await loadAdminData();
            await refreshState().catch(() => {});
            paintAdminShell();
            toast("حذف شد", "", "success", 2200);
          } catch (err) { toast("حذف نشد", err.message, "error"); }
        });
      });
      updateBulkBar();
    }

    $("#aq-search", host).addEventListener("input", (e) => { f.q = e.target.value; paintRows(); });
    $("#aq-cat", host).addEventListener("change", (e) => { f.cat = e.target.value; paintRows(); });
    $("#aq-status", host).addEventListener("change", (e) => { f.status = e.target.value; paintRows(); });
    $("#aq-origin", host).addEventListener("change", (e) => { f.origin = e.target.value; paintRows(); });
    $("#aq-new", host).addEventListener("click", () => openQuestionEditor("new"));
    $("#aq-clear-sel", host).addEventListener("click", () => { adminUi.selectedIds.clear(); paintRows(); });
    selectAllCb.addEventListener("change", () => {
      if (selectAllCb.checked) filtered.forEach((x) => adminUi.selectedIds.add(x.id));
      else filtered.forEach((x) => adminUi.selectedIds.delete(x.id));
      paintRows();
    });
    host.querySelectorAll("[data-bulk]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const action = btn.dataset.bulk;
        const ids = [...adminUi.selectedIds];
        if (!ids.length) return;
        if (action === "delete" && !await confirmDialog({ title: "حذف گروهی سؤالات", message: `${fa(ids.length)} سؤال انتخاب‌شده حذف شوند؟`, confirmText: "حذف قطعی", danger: true })) return;
        try {
          await api("/api/admin/bulk", { method: "POST", body: { ids, action, category: bulkCatSel.value || "" } });
          adminUi.selectedIds.clear();
          await loadAdminData();
          await refreshState().catch(() => {});
          paintAdminShell();
          toast("عملیات گروهی انجام شد", "", "success", 2600);
        } catch (err) { toast("خطا", err.message, "error", 5000); }
      });
    });
    paintRows();
  }

  async function openQuestionEditor(id) {
    const isNew = id === "new";
    const cats = adminUi.data.cats || [];
    let item = {
      title: "", body: "", level: "easy", category: cats[0]?.id || "c0",
      cases: [{ inputs: [2, 3], outputs: [5] }, { inputs: [0, 0], outputs: [0] }, { inputs: [-4, 10], outputs: [6] }],
    };
    if (!isNew) {
      try { item = await api(`/api/admin/question/${encodeURIComponent(id)}`); }
      catch (err) { toast("بارگذاری سؤال ممکن نشد", err.message, "error"); return; }
    }

    const m = openModal(`
      <h2>${ico("edit")} ${isNew ? "ایجاد سؤال جدید" : "ویرایش سؤال"}</h2>
      <p class="modal-sub">${isNew ? "سؤال جدید به‌صورت پیش‌نویس ذخیره می‌شود." : "تغییر متن یا آزمون‌ها، سؤال را به پیش‌نویس برمی‌گرداند و نسخه‌ی آن را افزایش می‌دهد."}</p>
      <div class="form-error" id="qe-err" hidden></div>
      <form id="qe-form" novalidate>
        <label class="admin-field"><span>عنوان سؤال</span><input class="input" name="title" maxlength="140" required value="${esc(item.title)}"></label>
        <div class="admin-form-grid">
          <label class="admin-field"><span>دسته‌بندی</span>
            <select class="input" name="category">${cats.map((c) => `<option value="${esc(c.id)}" ${item.category === c.id ? "selected" : ""}>${esc(c.name)} (${c.mode === "flow" ? "فلوچارت" : "C++"})</option>`).join("")}</select>
          </label>
          <label class="admin-field"><span>سطح دشواری</span>
            <select class="input" name="level">
              <option value="easy" ${item.level === "easy" ? "selected" : ""}>آسان</option>
              <option value="medium" ${item.level === "medium" ? "selected" : ""}>متوسط</option>
              <option value="hard" ${item.level === "hard" ? "selected" : ""}>سخت</option>
            </select>
          </label>
        </div>
        <label class="admin-field"><span>صورت مسئله</span><textarea class="input" name="body" rows="6" maxlength="6000" required>${esc(item.body)}</textarea></label>
        <div class="admin-section-head">
          <div><h3>آزمون‌ها (حداقل ۳ آزمون با ورودی متمایز)</h3><p>مقادیر را با فاصله جدا کنید (یا آرایه‌ی JSON بنویسید).</p></div>
          <button class="btn btn-sm btn-outline" type="button" id="qe-add-case">${ico("plus")} افزودن آزمون</button>
        </div>
        <div class="stack" id="qe-cases" style="max-height:260px;overflow:auto;padding:2px"></div>
        <div class="row" style="justify-content:flex-end;margin-top:16px">
          <button class="btn btn-outline" type="button" id="qe-cancel">انصراف</button>
          <button class="btn btn-primary" type="submit" id="qe-save">${isNew ? "ذخیره پیش‌نویس" : "ذخیره تغییرات"}</button>
        </div>
      </form>`, { wide: true });

    const casesHost = $("#qe-cases", m.el);
    const errEl = $("#qe-err", m.el);
    const form = $("#qe-form", m.el);
    const saveBtn = $("#qe-save", m.el);

    function renumberCases() {
      Array.from(casesHost.children).forEach((el, idx) => { const b = $(".sync-case-idx", el); if (b) b.textContent = fa(idx + 1); });
    }
    function addCaseRow(inp = "", out = "") {
      const row = document.createElement("div");
      row.className = "sync-case-row";
      row.innerHTML = `<span class="sync-case-idx"></span>
        <label>ورودی‌ها (inputs)<input class="input" data-ci value="${esc(inp)}" placeholder="2 3"></label>
        <label>خروجی‌ها (outputs)<input class="input" data-co value="${esc(out)}" placeholder="5"></label>
        <button class="icon-btn crit-remove" type="button" title="حذف آزمون" style="margin-top:20px">${ico("trash")}</button>`;
      $(".crit-remove", row).addEventListener("click", () => {
        if (casesHost.children.length <= 3) { toast("توجه", "حداقل ۳ آزمون لازم است.", "warn", 2400); return; }
        row.remove(); renumberCases();
      });
      casesHost.appendChild(row);
      renumberCases();
    }
    (item.cases || []).forEach((c) => addCaseRow(formatScalarListForEdit(c.inputs), formatScalarListForEdit(c.outputs)));
    while (casesHost.children.length < 3) addCaseRow("", "");

    $("#qe-add-case", m.el).addEventListener("click", () => {
      if (casesHost.children.length >= 20) { toast("حداکثر ۲۰ آزمون مجاز است", "", "warn"); return; }
      addCaseRow("", "");
    });
    $("#qe-cancel", m.el).addEventListener("click", m.close);

    form.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      errEl.hidden = true;
      const fd = new FormData(form);
      let cases;
      try {
        cases = Array.from(casesHost.children).map((row, idx) => {
          const inputs = parseScalarListInput($("[data-ci]", row).value);
          const outputs = parseScalarListInput($("[data-co]", row).value);
          if (!outputs.length) throw new Error(`آزمون ${fa(idx + 1)} حداقل یک خروجی نیاز دارد.`);
          return { inputs, outputs };
        });
      } catch (err) { errEl.textContent = err.message; errEl.hidden = false; return; }
      saveBtn.classList.add("is-loading");
      saveBtn.disabled = true;
      try {
        await api(`/api/admin/question/${encodeURIComponent(id)}`, {
          method: "POST",
          body: { title: String(fd.get("title") || "").trim(), body: String(fd.get("body") || "").trim(), level: String(fd.get("level") || "easy"), category: String(fd.get("category") || ""), cases },
        });
        m.close();
        await loadAdminData();
        await refreshState().catch(() => {});
        paintAdminShell();
        toast("ذخیره شد", "", "success", 2800);
      } catch (err) { errEl.textContent = err.message; errEl.hidden = false; saveBtn.classList.remove("is-loading"); saveBtn.disabled = false; }
    });
  }

  function paintAdminCategoriesTab(host) {
    const cats = adminUi.data.cats || [];
    const counts = new Map();
    (adminUi.data.items || []).forEach((it) => counts.set(it.category, (counts.get(it.category) || 0) + 1));

    host.innerHTML = `
      <div class="sync-grid-2">
        <div class="card card-pad">
          <h3>${ico("plus")} ایجاد دسته‌بندی جدید</h3>
          <p class="dim" style="font-size:.8rem">اگر نام دسته شامل «فلوچارت» یا «flowchart» باشد نوع آن فلوچارت و در غیر این صورت C++ خواهد بود.</p>
          <form id="ac-new-form" class="row" style="margin-top:10px">
            <input class="input" name="name" maxlength="64" required placeholder="نام دسته‌بندی جدید…" style="flex:1">
            <button class="btn btn-primary" type="submit">افزودن</button>
          </form>
        </div>
        <div class="card card-pad">
          <h3>${ico("book")} فهرست دسته‌بندی‌ها</h3>
          <div class="stack" style="margin-top:10px">
            ${cats.map((c) => `
              <div class="sync-q-row" style="grid-template-columns:1fr auto">
                <div><b>${esc(c.name)}</b>
                  <div class="sync-q-meta" style="margin-top:4px">
                    <span class="badge ${c.mode === "flow" ? "badge-brand" : ""}">${c.mode === "flow" ? "فلوچارت" : "C++"}</span>
                    <span class="tag">${fa(counts.get(c.id) || 0)} سؤال</span>
                    <code style="font-size:.7rem">${esc(c.id)}</code>
                  </div>
                </div>
                <div class="sync-q-actions">
                  <button class="btn btn-sm btn-outline" type="button" data-cat-rename="${esc(c.id)}">تغییر نام</button>
                  <button class="btn btn-sm btn-ghost flow-danger" type="button" data-cat-del="${esc(c.id)}">حذف</button>
                </div>
              </div>`).join("")}
          </div>
        </div>
      </div>`;

    $("#ac-new-form", host).addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const name = ev.currentTarget.name.value.trim();
      if (!name) return;
      try { await api("/api/admin/category/new", { method: "POST", body: { name } }); await loadAdminData(); paintAdminShell(); toast("دسته اضافه شد", "", "success", 2400); }
      catch (err) { toast("خطا", err.message, "error"); }
    });
    host.querySelectorAll("[data-cat-rename]").forEach((btn) => btn.addEventListener("click", async () => {
      const cat = cats.find((x) => x.id === btn.dataset.catRename);
      if (!cat) return;
      const nextName = prompt("نام جدید دسته‌بندی:", cat.name);
      if (!nextName || nextName.trim() === cat.name) return;
      try { await api(`/api/admin/category/${encodeURIComponent(cat.id)}`, { method: "POST", body: { name: nextName.trim() } }); await loadAdminData(); await refreshState().catch(() => {}); paintAdminShell(); toast("تغییر نام انجام شد", "", "success", 2400); }
      catch (err) { toast("تغییر نام انجام نشد", err.message, "error"); }
    }));
    host.querySelectorAll("[data-cat-del]").forEach((btn) => btn.addEventListener("click", async () => {
      const cat = cats.find((x) => x.id === btn.dataset.catDel);
      if (!cat || !await confirmDialog({ title: "حذف دسته‌بندی", message: `دسته‌ی «${cat.name}» حذف شود؟`, confirmText: "حذف", danger: true })) return;
      try { await api(`/api/admin/category/${encodeURIComponent(cat.id)}`, { method: "DELETE" }); await loadAdminData(); paintAdminShell(); toast("دسته حذف شد", "", "success", 2400); }
      catch (err) { toast("حذف نشد", err.message, "error", 4800); }
    }));
  }

  function paintAdminUsersTab(host) {
    const users = adminUi.data.users || [];
    const managers = adminUi.data.managers || [];
    const isOwner = Boolean(adminUi.data.owner);

    host.innerHTML = `
      <div class="stack">
        <div class="card card-pad">
          <h3>${ico("users")} دانشجویان ثبت‌نام‌شده (${fa(users.length)})</h3>
          ${users.length ? `<div class="table-wrap"><table class="data-table">
            <thead><tr><th>نام کاربری</th><th>ایمیل</th><th>وضعیت</th><th>حل‌شده</th><th>عملیات</th></tr></thead>
            <tbody>${users.map((u) => `<tr>
              <td dir="ltr"><b>${esc(u.username)}</b></td>
              <td dir="ltr" class="dim">${esc(u.email || "—")}</td>
              <td><span class="badge ${u.active ? "badge-success" : "badge-danger"}">${u.active ? "فعال" : "غیرفعال"}</span></td>
              <td class="tnum">${fa(u.done)}</td>
              <td><div class="row" style="gap:6px">
                <button class="btn btn-sm btn-outline" type="button" data-uact="toggle" data-uid="${esc(u.id)}">${u.active ? "غیرفعال" : "فعال"}</button>
                <button class="btn btn-sm btn-outline" type="button" data-uact="reset" data-uid="${esc(u.id)}">ریست پیشرفت</button>
                <button class="btn btn-sm btn-ghost flow-danger" type="button" data-uact="delete" data-uid="${esc(u.id)}">حذف</button>
              </div></td>
            </tr>`).join("")}</tbody>
          </table></div>` : '<p class="dim" style="margin:8px 0 0">هنوز دانشجویی ثبت‌نام نکرده است.</p>'}
        </div>

        <div class="sync-grid-2">
          ${isOwner ? `<div class="card card-pad">
            <h3>${ico("shield")} مدیران همکار</h3>
            <form id="am-add-mgr" class="stack" style="margin:10px 0 14px">
              <input class="input" name="login" dir="ltr" placeholder="نام کاربری انگلیسی (۳ تا ۳۰ کاراکتر)" required>
              <input class="input" name="password" type="password" dir="ltr" placeholder="رمز قوی حداقل ۱۲ کاراکتر" required>
              <button class="btn btn-primary btn-sm" type="submit">${ico("plus")} افزودن مدیر همکار</button>
            </form>
            <div class="stack">
              ${managers.length ? managers.map((m) => `<div class="sync-q-row" style="grid-template-columns:1fr auto">
                <div><b dir="ltr">${esc(m.username)}</b><span class="badge ${m.active ? "badge-success" : "badge-danger"}" style="margin-inline-start:8px">${m.active ? "فعال" : "غیرفعال"}</span></div>
                <div class="row" style="gap:6px">
                  <button class="btn btn-sm btn-outline" type="button" data-mact="toggle" data-mid="${esc(m.id)}">${m.active ? "غیرفعال" : "فعال"}</button>
                  <button class="btn btn-sm btn-ghost flow-danger" type="button" data-mact="delete" data-mid="${esc(m.id)}">حذف</button>
                </div>
              </div>`).join("") : '<p class="dim" style="margin:0;font-size:.82rem">مدیر همکاری تعریف نشده است.</p>'}
            </div>
          </div>` : ""}

          <div class="card card-pad">
            <h3>${ico("key")} تغییر رمز عبور مدیر فعلی</h3>
            <p class="dim" style="font-size:.8rem">رمز جدید باید حداقل ۱۲ کاراکتر و قوی باشد. پس از تغییر، نشست فعلی بسته می‌شود.</p>
            <form id="am-pwd-form" class="stack" style="margin-top:10px">
              <input class="input" type="password" name="current" dir="ltr" placeholder="رمز عبور فعلی" required>
              <input class="input" type="password" name="next" dir="ltr" placeholder="رمز عبور جدید (حداقل ۱۲ کاراکتر)" minlength="12" required>
              <button class="btn btn-primary btn-sm" type="submit">تغییر رمز عبور</button>
            </form>
          </div>
        </div>
      </div>`;

    host.querySelectorAll("[data-uact]").forEach((btn) => btn.addEventListener("click", async () => {
      const uid = btn.dataset.uid;
      const act = btn.dataset.uact;
      if ((act === "delete" || act === "reset") && !await confirmDialog({ title: act === "delete" ? "حذف دانشجو" : "ریست پیشرفت", message: act === "delete" ? "حساب دانشجو حذف شود؟" : "پیشرفت دانشجو پاک شود؟", confirmText: "تأیید", danger: act === "delete" })) return;
      try { await api(`/api/admin/user/${encodeURIComponent(uid)}/${act}`, { method: "POST", body: {} }); await loadAdminData(); paintAdminShell(); toast("انجام شد", "", "success", 2200); }
      catch (err) { toast("خطا", err.message, "error"); }
    }));
    $("#am-add-mgr", host)?.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.currentTarget;
      try { await api("/api/admin/managers", { method: "POST", body: { login: f.login.value.trim(), password: f.password.value, email: "" } }); await loadAdminData(); paintAdminShell(); toast("مدیر همکار اضافه شد", "", "success", 2600); }
      catch (err) { toast("خطا", err.message, "error", 4800); }
    });
    host.querySelectorAll("[data-mact]").forEach((btn) => btn.addEventListener("click", async () => {
      const mid = btn.dataset.mid;
      const act = btn.dataset.mact;
      if (act === "delete" && !await confirmDialog({ title: "حذف مدیر همکار", message: "این حساب مدیر حذف شود؟", confirmText: "حذف", danger: true })) return;
      try { await api(`/api/admin/managers/${encodeURIComponent(mid)}/${act}`, { method: "POST", body: {} }); await loadAdminData(); paintAdminShell(); toast("انجام شد", "", "success", 2200); }
      catch (err) { toast("خطا", err.message, "error"); }
    }));
    $("#am-pwd-form", host).addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.currentTarget;
      try { await api("/api/admin/password", { method: "POST", body: { current: f.current.value, new: f.next.value } }); toast("رمز عبور تغییر یافت", "با رمز جدید وارد شوید.", "success", 4000); await refreshState().catch(() => {}); renderAdminLogin(); }
      catch (err) { toast("تغییر رمز انجام نشد", err.message, "error", 4800); }
    });
  }

  function paintAdminSettingsTab(host) {
    const profiles = (adminUi.settings?.profiles || []).map((p) => ({ ...p, key: "" }));
    const hasProxy = Boolean(adminUi.settings?.has_proxy);
    const comp = adminUi.compiler || { base: "", auth: "none", language: 54, has_token: false };
    const firstCat = adminUi.data.cats?.[0]?.id || "c0";

    host.innerHTML = `
      <div class="stack">
        <div class="card card-pad">
          <div class="admin-section-head" style="margin-top:0">
            <div><h3>${ico("sparkles")} پروفایل‌های هوش مصنوعی (OpenAI-Compatible)</h3><p>نشانی پایه باید HTTPS عمومی باشد (مثل <code dir="ltr">https://openrouter.ai/api/v1</code> یا <code dir="ltr">https://api.openai.com/v1</code>).</p></div>
            <button class="btn btn-sm btn-outline" type="button" id="as-add-prof">${ico("plus")} افزودن سرویس</button>
          </div>
          <div class="stack" id="as-profiles"></div>
          <div class="admin-form-grid" style="margin-top:14px">
            <label class="admin-field"><span>پراکسی اختیاری (PROXY_URL)</span><input class="input" id="as-proxy" dir="ltr" placeholder="${hasProxy ? "پراکسی ذخیره شده (برای تغییر مقدار جدید بنویسید)" : "http://host:8080"}"></label>
            <div style="display:flex;align-items:center;padding-top:14px"><label class="admin-switch"><input type="checkbox" id="as-clear-proxy"><span></span> حذف پراکسی ذخیره‌شده</label></div>
          </div>
          <div class="row" style="margin-top:12px">
            <button class="btn btn-primary" type="button" id="as-save-ai">ذخیره‌ی تنظیمات هوش مصنوعی</button>
            <span class="dim" style="font-size:.78rem">${hasProxy ? "پراکسی فعال است" : "بدون پراکسی"}</span>
          </div>
        </div>

        <div class="card card-pad">
          <div class="admin-section-head" style="margin-top:0">
            <div><h3>${ico("terminal")} کامپایلر آنلاین C++ (Judge0 CE)</h3><p>در صورت تنظیم، کدهای C++ دانشجویان در کارگاه رسمی روی سرور Judge0 داوری می‌شوند.</p></div>
            <span class="sync-status-pill ${comp.base ? "ok" : "warn"}">${comp.base ? "تنظیم شده" : "تنظیم نشده (اجرای محلی)"}</span>
          </div>
          <form id="as-comp-form" class="stack" novalidate>
            <div class="admin-form-grid">
              <label class="admin-field"><span>نشانی پایه‌ی HTTPS کامپایلر</span><input class="input" name="base" dir="ltr" value="${esc(comp.base || "")}" placeholder="https://judge0-ce.p.rapidapi.com"></label>
              <label class="admin-field"><span>شناسه زبان C++ (language_id)</span><input class="input" type="number" name="language" min="1" max="100000" value="${Number(comp.language) || 54}"></label>
            </div>
            <div class="admin-form-grid">
              <label class="admin-field"><span>روش احراز هویت</span>
                <select class="input" name="auth">
                  <option value="none" ${comp.auth === "none" ? "selected" : ""}>بدون کلید (none)</option>
                  <option value="token" ${comp.auth === "token" ? "selected" : ""}>هدر X-Auth-Token</option>
                  <option value="rapid" ${comp.auth === "rapid" ? "selected" : ""}>RapidAPI Key</option>
                </select>
              </label>
              <label class="admin-field"><span>کلید دسترسی</span><input class="input" type="password" name="token" dir="ltr" autocomplete="off" placeholder="${comp.has_token ? "کلید ذخیره شده (برای حفظ آن خالی بگذارید)" : "کلید سرویس"}"></label>
            </div>
            <div class="row">
              <button class="btn btn-primary" type="submit" id="as-comp-save">ذخیره‌ی تنظیمات کامپایلر</button>
              <button class="btn btn-outline" type="button" id="as-comp-test" ${comp.base ? "" : "disabled"}>${ico("zap")} تست کامپایلر</button>
              <button class="btn btn-ghost flow-danger" type="button" id="as-comp-clear" ${comp.base ? "" : "disabled"}>پاک کردن تنظیمات کامپایلر</button>
            </div>
          </form>
        </div>
      </div>`;

    const profHost = $("#as-profiles", host);
    function drawProfiles() {
      if (!profiles.length) {
        profHost.innerHTML = '<p class="dim" style="font-size:.84rem;margin:6px 0">هنوز سرویسی اضافه نشده است. روی «افزودن سرویس» کلیک کنید.</p>';
        return;
      }
      profHost.innerHTML = profiles.map((pr, idx) => `
        <div class="sync-profile-card" data-pidx="${idx}">
          <div class="row" style="justify-content:space-between">
            <b>سرویس ${fa(idx + 1)}${pr.id ? ' <span class="badge badge-success">ذخیره‌شده</span>' : ' <span class="badge badge-warn">جدید</span>'}</b>
            <div class="row" style="gap:6px">
              ${pr.id ? `<button class="btn btn-sm btn-outline" type="button" data-ptest="${esc(pr.id)}">${ico("zap")} تست اتصال</button>` : ""}
              <button class="btn btn-sm btn-ghost flow-danger" type="button" data-pdel="${idx}">${ico("trash")} حذف</button>
            </div>
          </div>
          <div class="sync-profile-grid">
            <label class="admin-field" style="margin:0"><span>نام نمایشی</span><input class="input" data-pf="name" value="${esc(pr.name)}" placeholder="مثلاً OpenRouter"></label>
            <label class="admin-field" style="margin:0"><span>نام مدل</span><input class="input" data-pf="model" dir="ltr" value="${esc(pr.model)}" placeholder="gpt-4o-mini"></label>
            <label class="admin-field" style="margin:0"><span>نشانی پایه‌ی HTTPS</span><input class="input" data-pf="base" dir="ltr" value="${esc(pr.base)}" placeholder="https://api.openai.com/v1"></label>
            <label class="admin-field" style="margin:0"><span>کلید API</span><input class="input" type="password" data-pf="key" dir="ltr" autocomplete="off" value="${esc(pr.key || "")}" placeholder="${pr.id ? "برای حفظ کلید قبلی خالی بگذارید" : "sk-..."}"></label>
          </div>
        </div>`).join("");

      profHost.querySelectorAll("[data-pidx]").forEach((card) => {
        const idx = Number(card.dataset.pidx);
        card.querySelectorAll("[data-pf]").forEach((inp) => inp.addEventListener("input", () => { profiles[idx][inp.dataset.pf] = inp.value; }));
      });
      profHost.querySelectorAll("[data-pdel]").forEach((btn) => btn.addEventListener("click", () => { profiles.splice(Number(btn.dataset.pdel), 1); drawProfiles(); }));
      profHost.querySelectorAll("[data-ptest]").forEach((btn) => btn.addEventListener("click", async () => {
        btn.classList.add("is-loading"); btn.disabled = true;
        try {
          await api("/api/admin/ai/test", { method: "POST", body: { profile: btn.dataset.ptest, query: "test connection", category: firstCat, count: 1, scenario: false } });
          toast("اتصال برقرار است", "سرویس هوش مصنوعی با موفقیت پاسخ داد.", "success", 3600);
        } catch (err) { toast("تست اتصال ناموفق بود", err.message, "error", 5500); }
        finally { btn.classList.remove("is-loading"); btn.disabled = false; }
      }));
    }
    drawProfiles();

    $("#as-add-prof", host).addEventListener("click", () => { profiles.push({ id: "", name: "", base: "https://api.openai.com/v1", model: "", key: "" }); drawProfiles(); });
    $("#as-save-ai", host).addEventListener("click", async (ev) => {
      const btn = ev.currentTarget;
      btn.classList.add("is-loading"); btn.disabled = true;
      try {
        adminUi.settings = await api("/api/admin/settings", {
          method: "POST",
          body: {
            profiles: profiles.map((p) => ({ id: p.id || "", name: String(p.name || "").trim(), base: String(p.base || "").trim(), model: String(p.model || "").trim(), key: String(p.key || "").trim() })),
            proxy: $("#as-proxy", host).value.trim(),
            clear_proxy: $("#as-clear-proxy", host).checked,
          },
        });
        paintAdminShell();
        toast("تنظیمات AI ذخیره شد", "", "success", 2800);
      } catch (err) { toast("ذخیره نشد", err.message, "error", 5500); btn.classList.remove("is-loading"); btn.disabled = false; }
    });

    const compForm = $("#as-comp-form", host);
    compForm.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const fd = new FormData(compForm);
      const btn = $("#as-comp-save", host);
      btn.classList.add("is-loading"); btn.disabled = true;
      try {
        adminUi.compiler = await api("/api/admin/compiler", {
          method: "POST",
          body: { base: String(fd.get("base") || "").trim(), auth: String(fd.get("auth") || "none"), token: String(fd.get("token") || "").trim(), language: Number(fd.get("language")) || 54, clear: false },
        });
        paintAdminShell();
        toast("تنظیمات کامپایلر ذخیره شد", "", "success", 2800);
      } catch (err) { toast("ذخیره نشد", err.message, "error", 5500); btn.classList.remove("is-loading"); btn.disabled = false; }
    });
    $("#as-comp-test", host).addEventListener("click", async (ev) => {
      const btn = ev.currentTarget;
      btn.classList.add("is-loading"); btn.disabled = true;
      try { await api("/api/admin/compiler/test", { method: "POST", body: {} }); toast("کامپایلر آماده است", "آزمون نمونه‌ی C++ با موفقیت اجرا شد.", "success", 3600); }
      catch (err) { toast("تست کامپایلر ناموفق بود", err.message, "error", 5500); }
      finally { btn.classList.remove("is-loading"); btn.disabled = false; }
    });
    $("#as-comp-clear", host).addEventListener("click", async () => {
      if (!await confirmDialog({ title: "پاک کردن کامپایلر آنلاین", message: "تنظیمات Judge0 حذف شود؟", confirmText: "حذف", danger: true })) return;
      try { adminUi.compiler = await api("/api/admin/compiler", { method: "POST", body: { base: "", token: "", language: 54, auth: "none", clear: true } }); paintAdminShell(); toast("پاک شد", "", "info", 2400); }
      catch (err) { toast("خطا", err.message, "error"); }
    });
  }

  // =========================================================================
  // Full Floating Kodi Guide (contextual tips + next-tip rotation)
  // =========================================================================
  const GUIDE_DATA = {
    home: {
      title: "سلام! من کودی‌ام",
      intro: "راهنمای کوچک تو در Codino. قرار نیست از اول همه‌چیز را بدانی؛ فقط قدم اول را بردار.",
      tips: ["از «مسیر یادگیری» شروع کن؛ ۱۱ فصل به ترتیب روی هم ساخته شده‌اند.", "تمرین‌های رسمی سرور با داوری واقعی و تولیدشده با AI در «بانک تمرین‌ها» قرار دارند.", "برای ثبت پیشرفت در دیتابیس سرور، یک حساب دانشجو بساز."],
      links: [{ href: "/#/path", label: "شروع مسیر یادگیری", icon: "route" }, { href: "/#/chapter/flowchart", label: "فصل فلوچارت", icon: "flow", ghost: true }],
    },
    path: {
      title: "مسیر را قدم‌به‌قدم برو",
      intro: "هر فصل روی فصل قبلی سوار می‌شود. اگر جایی گیر کردی درس‌نامه و مثال‌های همان فصل را دوباره ببین.",
      tips: ["روی فصل‌های ناتمام تمرکز کن؛ نوار پیشرفت وضعیتت را نشان می‌دهد.", "تمرین‌های آسان را اول حل کن تا مفهوم جا بیفتد.", "دسته‌های رسمی سرور در بالای صفحه آماده حل هستند."],
      links: [{ href: "/#/problems", label: "بانک تمرین‌ها", icon: "grid" }],
    },
    chapter: {
      title: "قبل از حل تمرین",
      intro: "درس‌نامه را کامل بخوان، مثال‌های Python و C++ را مقایسه کن و بعد سراغ تمرین‌ها برو.",
      tips: ["جدول‌های مقایسه و بخش «اشتباه‌های رایج» را رد نکن.", "خروجی مثال‌ها را قبل از دیدن جواب حدس بزن.", "اگر تمرینی گیر کرد، اول خودت تلاش کن و بعد تب راهنما را باز کن."],
    },
    problems: {
      title: "تمرین مناسب را پیدا کن",
      intro: "می‌توانی بین «تمرین‌های رسمی سرور» و «تمرین‌های آموزشی فصل‌ها» فیلتر کنی.",
      tips: ["با دکمه‌ی ذخیره (بوکمارک)، تمرین‌های مهم را برای بعد نگه دار.", "اگر تازه شروع کرده‌ای، فیلتر «آسان» را انتخاب کن.", "کلید / روی صفحه‌کلید مستقیم روی جست‌وجو می‌رود."],
    },
    dashboard: {
      title: "پیشرفتت را ببین",
      intro: "اینجا امتیاز تمرین‌های رسمی سرور، ۱۱ فصل آموزشی و کارگاه فلوچارت یک‌جا حساب می‌شوند.",
      tips: ["نوار پیشرفت هر فصل نشان می‌دهد کجا عقب‌تری.", "روزهای پیوسته‌ات (Streak) با فعالیت روزانه افزایش پیدا می‌کند."],
    },
    admin: {
      title: "پنل مدیریت Codino",
      intro: "از اینجا سرویس AI و کامپایلر Judge0 را تنظیم کن، سؤال تولید کن، پیش‌نمایش ببین و منتشر کن.",
      tips: ["ابتدا در تب «تنظیمات AI و کامپایلر» پروفایل مدل را ذخیره و تست کن.", "سؤال‌های جدید همیشه ابتدا پیش‌نویس‌اند تا قبل از انتشار بررسی شوند.", "با انتخاب چند سؤال، نوار عملیات گروهی فعال می‌شود."],
    },
    about: {
      title: "درباره‌ی Codino",
      intro: "ترکیب کامل درس‌نامه‌های فارسی و کارگاه زنده روی FastAPI + SQLite.",
      tips: ["می‌توانی پرسش‌های متداول را در همین صفحه باز کنی.", "طراحی و توسعه توسط نرگس عیدانی."],
    },
  };

  let guideOpen = false;
  let guideOffset = 0;

  function refreshGuidePanel() {
    const body = $("#guide-body");
    if (!body) return;
    const page = document.body.dataset.page || "home";
    const cfg = GUIDE_DATA[page] || GUIDE_DATA.home;
    const tips = cfg.tips || [];
    const rotated = tips.length > 1 ? tips.map((_, i) => tips[(i + guideOffset) % tips.length]) : tips;
    body.innerHTML = `
      <span class="guide-kicker">${ico("sparkles")} راهنمای صفحه</span>
      <h3>${esc(cfg.title)}</h3>
      <p class="guide-intro">${esc(cfg.intro)}</p>
      <ul class="guide-tips">${rotated.map((t) => `<li>${ico("checkCircle")}<span>${esc(t)}</span></li>`).join("")}</ul>
      ${(cfg.links || []).length ? `<div class="guide-links">${cfg.links.map((l) => `<a class="btn btn-sm ${l.ghost ? "btn-ghost" : "btn-outline"}" href="${esc(l.href)}">${ico(l.icon || "arrowLeft")} ${esc(l.label)}</a>`).join("")}</div>` : ""}
      <div class="guide-foot">
        <span>${ico("lightbulb")} هر وقت گیر کردی، همین‌جام.</span>
        ${tips.length > 1 ? `<button class="btn btn-sm btn-ghost" type="button" id="guide-next">${ico("refresh")} نکته‌ی بعدی</button>` : ""}
      </div>`;
    $("#guide-next", body)?.addEventListener("click", () => { guideOffset = (guideOffset + 1) % tips.length; refreshGuidePanel(); });
    body.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeGuide));
  }

  function closeGuide() {
    guideOpen = false;
    const panel = $("#guide-panel");
    const fab = $("#guide-fab");
    if (panel) panel.hidden = true;
    if (fab) { fab.classList.remove("active"); fab.setAttribute("aria-expanded", "false"); }
  }

  function mountGuide() {
    const root = $("#guide-root");
    if (!root) return;
    root.innerHTML = `
      <button class="guide-fab kodi-fab" id="guide-fab" type="button" aria-expanded="false" aria-controls="guide-panel" aria-label="راهنمای کودی">
        <span class="guide-fab-text"><b>راهنما</b></span>
        <span class="guide-fab-art" aria-hidden="true">${kodiSvg("guide-fab-svg")}</span>
      </button>
      <section class="guide-panel" id="guide-panel" hidden aria-label="راهنمای کودی">
        <div class="guide-panel-head">
          <span class="guide-panel-avatar" aria-hidden="true">${kodiSvg("guide-panel-svg")}</span>
          <div class="guide-panel-id"><b>کودی</b><small>راهنمای Codino</small></div>
          <button class="guide-close" id="guide-close" type="button" aria-label="بستن">${ico("x")}</button>
        </div>
        <div class="guide-panel-body" id="guide-body"></div>
      </section>`;
    const fab = $("#guide-fab", root);
    const panel = $("#guide-panel", root);
    fab.addEventListener("click", () => {
      if (guideOpen) closeGuide();
      else {
        guideOpen = true;
        guideOffset = 0;
        refreshGuidePanel();
        panel.hidden = false;
        fab.classList.add("active");
        fab.setAttribute("aria-expanded", "true");
      }
    });
    $("#guide-close", root).addEventListener("click", closeGuide);
    document.addEventListener("click", (e) => {
      if (guideOpen && !panel.contains(e.target) && !fab.contains(e.target)) closeGuide();
    });
  }

  // =========================================================================
  // Router (supports /admin pathname AND hash routes #/...)
  // =========================================================================
  let cleanup = null;

  function parseRoute() {
    if (location.pathname === "/admin" || location.pathname === "/admin/") {
      return { path: "/admin", query: new URLSearchParams(location.search) };
    }
    const raw = (location.hash || "#/").replace(/^#/, "") || "/";
    const [p, qs = ""] = raw.split("?");
    return { path: decodeURI(p) || "/", query: new URLSearchParams(qs) };
  }

  function navigate(target) {
    if (target === "/admin") {
      history.pushState(null, "", "/admin");
      route();
      return;
    }
    const hash = target.startsWith("#") ? target : `#${target.replace(/^\/#/, "")}`;
    if (location.pathname !== "/") {
      history.pushState(null, "", `/${hash}`);
      route();
    } else {
      location.hash = hash;
    }
  }

  function setActiveNav(name) {
    $$(".main-nav a[data-nav]").forEach((a) => {
      const active = a.dataset.nav === name;
      a.classList.toggle("active", active);
      if (active) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
  }

  function closeMobileNav() {
    const nav = $("#main-nav");
    const btn = $("#mobile-toggle");
    if (nav) nav.classList.remove("open");
    if (btn) btn.setAttribute("aria-expanded", "false");
  }

  async function route() {
    if (typeof cleanup === "function") {
      try { cleanup(); } catch { /* ignore */ }
      cleanup = null;
    }
    closeGuide();
    closeMobileNav();
    const { path, query } = parseRoute();

    const chMatch = /^\/chapter\/([^/]+)\/?$/.exec(path);
    const probMatch = /^\/problem\/([^/]+)\/?$/.exec(path);
    const flowMatch = /^\/flowchart\/([^/]+)\/?$/.exec(path);

    if (path === "/admin" || path === "/admin/") {
      document.body.dataset.page = "admin";
      document.body.classList.remove("at-home", "workspace-mode");
      setActiveNav("admin");
      await renderAdmin();
    } else if (path === "/" || path === "") {
      document.body.dataset.page = "home";
      document.body.classList.add("at-home");
      document.body.classList.remove("workspace-mode");
      setActiveNav("home");
      cleanup = renderHome();
    } else if (path === "/path" || path === "/path/") {
      document.body.dataset.page = "path";
      document.body.classList.remove("at-home", "workspace-mode");
      setActiveNav("path");
      renderPath();
    } else if (chMatch) {
      document.body.dataset.page = "chapter";
      document.body.classList.remove("at-home", "workspace-mode");
      setActiveNav("path");
      renderChapter(decodeURIComponent(chMatch[1]));
    } else if (path === "/problems" || path === "/problems/") {
      document.body.dataset.page = "problems";
      document.body.classList.remove("at-home", "workspace-mode");
      setActiveNav("problems");
      renderProblems(query);
    } else if (probMatch) {
      document.body.dataset.page = "problem";
      document.body.classList.remove("at-home");
      document.body.classList.add("workspace-mode");
      setActiveNav("problems");
      cleanup = renderEduProblem(decodeURIComponent(probMatch[1]));
    } else if (path === "/flowcharts" || path === "/flowcharts/") {
      navigate("#/chapter/flowchart");
      return;
    } else if (flowMatch) {
      document.body.dataset.page = "flowchart";
      document.body.classList.remove("at-home");
      document.body.classList.add("workspace-mode");
      setActiveNav("path");
      cleanup = renderEduFlowchart(decodeURIComponent(flowMatch[1]));
    } else if (path === "/dashboard" || path === "/dashboard/") {
      document.body.dataset.page = "dashboard";
      document.body.classList.remove("at-home", "workspace-mode");
      setActiveNav("dashboard");
      renderDashboard();
    } else if (path === "/about" || path === "/about/") {
      document.body.dataset.page = "about";
      document.body.classList.remove("at-home", "workspace-mode");
      setActiveNav(null);
      renderAbout();
    } else {
      document.body.dataset.page = "notfound";
      document.body.classList.remove("at-home", "workspace-mode");
      setActiveNav(null);
      setTitle("صفحه پیدا نشد");
      view.innerHTML = `<div class="shell"><div class="empty" style="margin-top:60px">${ico("compass")}<h3>این صفحه پیدا نشد</h3><p>مسیر <code dir="ltr">${esc(path)}</code> وجود ندارد.</p><div class="row" style="justify-content:center;margin-top:14px"><a class="btn btn-primary" href="/#/">صفحه اصلی</a><a class="btn btn-outline" href="/#/problems">بانک تمرین‌ها</a></div></div></div>`;
    }
    window.scrollTo(0, 0);
  }

  function bindShellEvents() {
    initTheme($("#theme-toggle"));
    const mobBtn = $("#mobile-toggle");
    const nav = $("#main-nav");
    mobBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      const open = nav.classList.toggle("open");
      mobBtn.setAttribute("aria-expanded", String(open));
    });
    document.addEventListener("click", (e) => {
      if (nav?.classList.contains("open") && !nav.contains(e.target) && !mobBtn?.contains(e.target)) closeMobileNav();
      const chip = $("#user-chip");
      const dd = $("#user-dropdown");
      if (dd?.classList.contains("open") && !dd.contains(e.target) && !chip?.contains(e.target)) {
        dd.classList.remove("open");
        chip?.setAttribute("aria-expanded", "false");
      }
    });
    document.addEventListener("click", (e) => {
      const link = e.target.closest?.("a[href]");
      if (!link || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = link.getAttribute("href");
      if (href === "/admin") { e.preventDefault(); navigate("/admin"); }
      else if (href && href.startsWith("/#/")) { e.preventDefault(); navigate(href.slice(1)); }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
        const srch = $("#p-search") || $("#aq-search");
        if (srch) { e.preventDefault(); srch.focus(); }
      }
    });
    window.addEventListener("hashchange", route);
    window.addEventListener("popstate", route);
  }

  window.CodinoAdminOpen = () => navigate("/admin");

  async function boot() {
    if (!view) return;
    bindShellEvents();
    mountGuide();
    await refreshState();
    await route();
  }

  boot();
})();
