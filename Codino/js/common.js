/* Shared helpers, live FastAPI client (x-codino: 1) & user-scoped local store for Codino (CSP-safe). */
(function () {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
  const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[ch]));
  const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];
  const fa = (value) => value == null ? "—" : String(value).replace(/\d/g, (d) => FA_DIGITS[Number(d)]);
  const levels = { easy: "آسان", medium: "متوسط", hard: "سخت", advanced: "پیشرفته", final: "جامع" };
  const THEME_KEY = "ca_theme";

  function readTheme() {
    try {
      const stored = localStorage.getItem(THEME_KEY) || localStorage.getItem("codino_theme");
      if (stored === "dark" || stored === "light") return stored;
    } catch { /* storage unavailable */ }
    return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  }

  function applyTheme(theme) {
    const next = theme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = next;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === "dark" ? "#090b1a" : "#5b4bff";
    return next;
  }

  function initTheme(button) {
    applyTheme(readTheme());
    if (!button) return;
    const syncLabel = () => {
      const dark = document.documentElement.dataset.theme === "dark";
      button.setAttribute("aria-label", dark ? "استفاده از پوسته روشن" : "استفاده از پوسته تاریک");
      button.title = dark ? "استفاده از پوسته روشن" : "استفاده از پوسته تاریک";
    };
    syncLabel();
    button.addEventListener("click", () => {
      const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(THEME_KEY, next);
        localStorage.setItem("codino_theme", next);
      } catch { /* storage unavailable */ }
      syncLabel();
    });
  }

  async function api(path, options = {}) {
    const method = String(options.method || "GET").toUpperCase();
    const headers = { Accept: "application/json", ...(options.headers || {}) };
    const fetchOpts = { method, credentials: "same-origin", headers };
    if (method !== "GET" && method !== "HEAD") {
      headers["x-codino"] = "1";
      if (method !== "DELETE" || options.body !== undefined) {
        headers["Content-Type"] = "application/json";
        fetchOpts.body = typeof options.body === "string"
          ? options.body
          : JSON.stringify(options.body ?? {});
      }
    }
    let res;
    try {
      res = await fetch(path, fetchOpts);
    } catch {
      const err = new Error("ارتباط با سرور برقرار نشد. مطمئن شوید سرویس Codino در حال اجراست.");
      err.network = true;
      throw err;
    }
    let data = null;
    try {
      const text = await res.text();
      data = text ? JSON.parse(text) : {};
    } catch {
      data = null;
    }
    if (!res.ok) {
      const msg = (data && (typeof data.detail === "string" ? data.detail : data.error))
        || `خطای سرور (${res.status})`;
      if(res.status===401&&!path.startsWith("/api/auth/")&&store.session){
        store.connect(null,{});
        location.reload();
      }
      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    if(!data)throw new Error("پاسخ API نامعتبر است. تنظیمات سرور را بررسی کنید.");
    return data;
  }

  function toast(title, message = "", kind = "info", duration = 4200) {
    const host = document.getElementById("toasts");
    if (!host) return;
    host.hidden = false;
    const item = document.createElement("div");
    item.className = `toast ${kind}`;
    const icon = kind === "success"
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="m8 12 2.7 2.7L16.5 9" stroke-linecap="round" stroke-linejoin="round"/></svg>'
      : kind === "error" || kind === "warn"
      ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><path d="M12 3 2.8 20h18.4z" stroke-linejoin="round"/><path d="M12 9v5M12 17.2v.3" stroke-linecap="round"/></svg>'
      : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 7.8v.3" stroke-linecap="round"/></svg>';
    item.innerHTML = `${icon}<div><b>${esc(title)}</b>${message ? `<span>${esc(message)}</span>` : ""}</div>`;
    host.appendChild(item);
    const close = () => {
      item.classList.add("out");
      setTimeout(() => {
        item.remove();
        if (!host.children.length) host.hidden = true;
      }, 220);
    };
    item.addEventListener("click", close);
    setTimeout(close, duration);
  }

  function openModal(html, { wide = false, closable = true } = {}) {
    const root = document.getElementById("modal-root");
    if (!root) return null;
    const backdrop = document.createElement("div");
    backdrop.className = "modal-backdrop";
    backdrop.innerHTML = `<div class="modal ${wide ? "wide" : ""}" role="dialog" aria-modal="true">
      ${closable ? '<button class="modal-close" type="button" aria-label="بستن"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg></button>' : ""}
      ${html}
    </div>`;
    root.appendChild(backdrop);
    document.body.classList.add("no-scroll");
    let closed = false;
    let resolveClosed;
    const whenClosed = new Promise((r) => { resolveClosed = r; });
    const close = () => {
      if (closed) return;
      closed = true;
      document.body.classList.remove("no-scroll");
      backdrop.remove();
      document.removeEventListener("keydown", onKey);
      resolveClosed?.();
    };
    const onKey = (e) => { if (e.key === "Escape" && closable) close(); };
    document.addEventListener("keydown", onKey);
    backdrop.addEventListener("click", (e) => { if (e.target === backdrop && closable) close(); });
    $(".modal-close", backdrop)?.addEventListener("click", close);
    setTimeout(() => { backdrop.querySelector("input, textarea, select, button")?.focus(); }, 30);
    return { el: $(".modal", backdrop), backdrop, close, whenClosed };
  }

  function confirmDialog({ title, message, confirmText = "تأیید", cancelText = "انصراف", danger = false }) {
    return new Promise((resolve) => {
      const m = openModal(`
        <h2>${esc(title)}</h2>
        <p class="modal-sub">${esc(message)}</p>
        <div class="row" style="justify-content:flex-end;margin-top:10px">
          <button class="btn btn-outline" type="button" data-act="cancel">${esc(cancelText)}</button>
          <button class="btn ${danger ? "btn-danger" : "btn-primary"}" type="button" data-act="ok">${esc(confirmText)}</button>
        </div>`);
      if (!m) { resolve(window.confirm(message)); return; }
      let done = false;
      const finish = (val) => { if (!done) { done = true; m.close(); resolve(val); } };
      $('[data-act="cancel"]', m.el).addEventListener("click", () => finish(false));
      $('[data-act="ok"]', m.el).addEventListener("click", () => finish(true));
      m.whenClosed.then(() => { if (!done) resolve(false); });
    });
  }

  async function copyText(text, successTitle = "کپی شد") {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.cssText = "position:fixed;opacity:0;pointer-events:none";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
      }
      toast(successTitle, "", "success", 2000);
      return true;
    } catch {
      toast("کپی نشد", "دسترسی به حافظه موقت مرورگر ممکن نشد.", "error");
      return false;
    }
  }

  function debounce(fn, wait = 400) {
    let timer = null;
    const wrapped = (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
    wrapped.flush = (...args) => { clearTimeout(timer); fn(...args); };
    wrapped.cancel = () => clearTimeout(timer);
    return wrapped;
  }

  function formatDate(unixSeconds, withTime = false) {
    if (!unixSeconds) return "—";
    try {
      return new Intl.DateTimeFormat("fa-IR", {
        year: "numeric",
        month: "short",
        day: "numeric",
        ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
      }).format(new Date(Number(unixSeconds) * 1000));
    } catch {
      return String(unixSeconds);
    }
  }

  function relativeTime(unixSeconds) {
    if (!unixSeconds) return "";
    const diff = Math.round((Date.now() - Number(unixSeconds) * 1000) / 1000);
    const abs = Math.abs(diff);
    try {
      const rtf = new Intl.RelativeTimeFormat("fa", { numeric: "auto" });
      if (abs < 60) return rtf.format(-diff, "second");
      if (abs < 3600) return rtf.format(-Math.round(diff / 60), "minute");
      if (abs < 86400) return rtf.format(-Math.round(diff / 3600), "hour");
      if (abs < 86400 * 30) return rtf.format(-Math.round(diff / 86400), "day");
    } catch { /* fallback */ }
    return formatDate(unixSeconds);
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function formatScalarList(arr) {
    if (!Array.isArray(arr)) return "";
    return arr.map((v) => String(v)).join(" ");
  }

  // =========================================================================
  // User-scoped Local Store (bookmarks, edu progress, flow progress, streak, prefs)
  // =========================================================================
  function readJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; }
  }

  function readStr(key, fallback = "") {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  }

  function writeStr(key, value) {
    try { localStorage.setItem(key, String(value)); } catch { /* ignore */ }
  }

  function nowSec() { return Math.floor(Date.now() / 1000); }

  const store = {
    scopeKey: "guest",
    setScope(username) {
      this.scopeKey = username ? `u_${username}` : "guest";
    },
    _key() { return `codino_local_v2_${this.scopeKey}`; },
    pending:Promise.resolve(),
    connect(user,progress){
      this.setScope(user?.username || "");
      this.session=user&&!user.admin?{owner:user.id,version:progress.version||0}:null;
      this.memory=this.session?{bookmarks:[],activity:[],submissions:[],lastPosition:null,...progress,flowDrafts:readJson(this._key()+"_drafts",{})}:null;
    },
    _read() {
      if(this.memory)return structuredClone(this.memory);
      const d = readJson(this._key(), null);
      if (d && typeof d === "object") {
        d.eduSolved ||= {};
        d.bookmarks ||= [];
        d.flowProgress ||= {};
        d.flowAttempts ||= {};
        d.flowDrafts ||= {};
        d.submissions ||= [];
        d.activity ||= [];
        return d;
      }
      // Migrate legacy guest solved/bookmarks if present
      const legacySolved = this.scopeKey === "guest" ? readJson("ca_guest_solved", []) : [];
      const legacyBm = this.scopeKey === "guest" ? readJson("ca_guest_bookmarks", []) : [];
      const eduSolved = {};
      if (Array.isArray(legacySolved)) legacySolved.forEach((id) => { eduSolved[id] = nowSec(); });
      return {
        eduSolved,
        bookmarks: Array.isArray(legacyBm) ? legacyBm : [],
        flowProgress: {},
        flowAttempts: {},
        flowDrafts: {},
        submissions: [],
        activity: [],
        lastPosition: readJson("ca_last_position", null),
      };
    },
    _write(data) {
      const session=this.session;
      if(!session){writeJson(this._key(),data);return;}
      this.memory=data;
      const {bookmarks,activity,submissions,lastPosition}=data;
      this.pending=this.pending.then(async()=>{
        if(this.session!==session)return;
        const r=await api("/api/progress",{method:"POST",body:{bookmarks,activity,submissions,lastPosition,...session}});
        session.version=r.version;
      }).catch(e=>toast("ذخیره نشد",e.message,"error"));
    },
    getData() { return this._read(); },

    isEduSolved(id) { return Boolean(this._read().eduSolved[id]); },
    markEduSolved(id, title = "") {
      const d = this._read();
      const first = !d.eduSolved[id];
      if (first) d.eduSolved[id] = nowSec();
      this._pushActivity(d, first ? "solved" : "review", id, title || id);
      this._write(d);
      return first;
    },
    recordSubmission(entry) {
      const d = this._read();
      d.submissions.unshift({ ...entry, created_at: nowSec() });
      d.submissions = d.submissions.slice(0, 60);
      if (entry.verdict !== "accepted") {
        this._pushActivity(d, "attempt", entry.problem_id, entry.verdict);
      }
      this._write(d);
    },
    isBookmarked(id) { return this._read().bookmarks.includes(id); },
    toggleBookmark(id, title = "") {
      const d = this._read();
      const set = new Set(d.bookmarks);
      const added = !set.has(id);
      if (added) set.add(id); else set.delete(id);
      d.bookmarks = [...set];
      this._pushActivity(d, "bookmark", id, added ? `ذخیره: ${title || id}` : "حذف از ذخیره‌ها");
      this._write(d);
      return added;
    },
    logActivity(kind, problemId, detail) {
      const d = this._read();
      this._pushActivity(d, kind, problemId, detail);
      this._write(d);
    },
    _pushActivity(d, kind, problemId, detail) {
      d.activity.unshift({ kind, problem_id: problemId || null, detail: detail || "", created_at: nowSec() });
      d.activity = d.activity.slice(0, 60);
    },

    getFlowDraft(id) { return this._read().flowDrafts[id] || null; },
    setFlowDraft(id, graph) {
      const d = this._read();
      d.flowDrafts[id] = graph;
      if(this.memory){this.memory=d;writeJson(this._key()+"_drafts",d.flowDrafts);return;}
      this._write(d);
    },
    recordFlowAttempt(exId, title, graph, result) {
      const d = this._read();
      const list = d.flowAttempts[exId] || [];
      const attempt = {
        id: (list[0]?.id || 0) + 1,
        exercise_id: exId,
        score: result.score,
        max_score: result.max_score,
        percent: result.percent,
        passed: result.passed,
        criteria: result.criteria,
        errors: result.errors,
        created_at: nowSec(),
      };
      list.unshift(attempt);
      d.flowAttempts[exId] = list.slice(0, 20);
      const prev = d.flowProgress[exId];
      const firstSolve = result.passed && !prev?.solved_at;
      d.flowProgress[exId] = {
        exercise_id: exId,
        best_score: Math.max(prev?.best_score || 0, result.score),
        max_score: result.max_score,
        percent: Math.max(prev?.percent || 0, result.percent),
        attempts: (prev?.attempts || 0) + 1,
        solved_at: prev?.solved_at || (result.passed ? nowSec() : null),
        updated_at: nowSec(),
      };
      this._pushActivity(d, result.passed ? "solved" : "attempt", exId, `${title} (${result.percent}٪)`);
      this._write(d);
      return { attempt, progress: d.flowProgress[exId], firstSolve };
    },

    getDraft(problemId, lang) { return readStr(`ca_draft_${this.scopeKey}_${problemId}_${lang}`, ""); },
    setDraft(problemId, lang, code) { writeStr(`ca_draft_${this.scopeKey}_${problemId}_${lang}`, code); },

    getLastPosition() { return this._read().lastPosition || null; },
    setLastPosition(problemId, chapterId, title = "") {
      const pos = { problem_id: problemId || null, chapter_id: chapterId || null, title: title || "", at: Date.now() };
      const d = this._read();
      d.lastPosition = pos;
      this._write(d);
      if(!this.session)writeJson("ca_last_position", pos);
    },

    computeStreak() {
      const d = this._read();
      const days = new Set();
      (d.activity || []).forEach((a) => {
        if (a.created_at) days.add(new Date(a.created_at * 1000).toISOString().slice(0, 10));
      });
      Object.values(d.eduSolved || {}).forEach((ts) => {
        if (ts) days.add(new Date(ts * 1000).toISOString().slice(0, 10));
      });
      let streak = 0;
      const cur = new Date();
      cur.setHours(0, 0, 0, 0);
      if (!days.has(cur.toISOString().slice(0, 10))) cur.setDate(cur.getDate() - 1);
      while (days.has(cur.toISOString().slice(0, 10))) {
        streak += 1;
        cur.setDate(cur.getDate() - 1);
      }
      return streak;
    },

    get language() { return readStr("ca_language", "cpp"); },
    set language(v) { writeStr("ca_language", v); },
    get fontSize() { return Math.min(24, Math.max(11, Number(readStr("ca_editor_font", "14")) || 14)); },
    set fontSize(v) { writeStr("ca_editor_font", Math.min(24, Math.max(11, Number(v) || 14))); },
    get splitRatio() { return Math.min(0.6, Math.max(0.26, Number(readStr("ca_split_ratio_v2", "0.42")) || 0.42)); },
    set splitRatio(v) { writeStr("ca_split_ratio_v2", Math.min(0.6, Math.max(0.26, Number(v) || 0.42))); },
  };


  // =========================================================================
  // Admin Overrides for Built-in (data.js) Questions & Flowcharts
  // =========================================================================
  const adminOverrides = {
    data:{deleted:[], hidden:[], edited:{}},
    get(){return this.data;},
    isDeleted(id){return this.data.deleted.includes(id);},
    isHidden(id){return this.data.hidden.includes(id);},
    getEdit(id){return this.data.edited[id] || null;},
    deletedCount(){return this.data.deleted.length;},
    async change(action,ids,patch){
      await api("/api/admin/catalog",{method:"POST",body:{action,ids,patch}});
      if(action==="edit")this.data.edited[ids[0]]=patch;
      else {
        const list=action==="delete"||action==="restore"?"deleted":"hidden";
        const values=new Set(this.data[list]);
        ids.forEach(id=>action==="delete"||action==="hide"?values.add(id):values.delete(id));
        this.data[list]=[...values];
      }
    },
    setHidden(ids,on){return this.change(on?"hide":"publish",ids);},
    saveEdit(id,patch){return this.change("edit",[id],patch);},
    deleteIds(ids){return this.change("delete",ids);},
    restoreDeleted(){return this.change("restore",this.data.deleted);}
  };

  window.CodinoCommon = {
    $, $$, esc, fa, levels,
    readTheme, applyTheme, initTheme,
    api, toast, openModal, confirmDialog, copyText, debounce,
    formatDate, relativeTime, sleep, formatScalarList,
    store, adminOverrides,
  };
})();
