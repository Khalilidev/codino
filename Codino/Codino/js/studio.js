/* Offline studio page logic: picker + code workspace backed by the bundled snapshot. */
(function () {
  "use strict";

  const { $, esc, fa, initTheme } = window.CodinoCommon;
  const snapshot = window.__CODINO_SNAPSHOT__ || {};
  const problems = Array.isArray(snapshot.problems) ? snapshot.problems : [];
  const details = snapshot.problemDetails || {};
  const chapters = new Map((snapshot.chapters || []).map((chapter) => [chapter.id, chapter.title]));
  const view = $("#studio-view");
  const DEFAULT_CPP = `#include <iostream>
using namespace std;

int main() {
    // کد خود را اینجا بنویسید.
    return 0;
}
`;

  function safeHtml(value) {
    return String(value ?? "")
      .replace(/<\s*(script|style|iframe|object|embed|form)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "");
  }

  function resolveRequestedId() {
    const params = new URLSearchParams(location.search);
    const fromQuery = params.get("id") || params.get("problem");
    if (fromQuery) return fromQuery.trim();
    const fromPath = /^\/studio\/([^/]+)\/?$/.exec(location.pathname || "");
    if (fromPath) return decodeURIComponent(fromPath[1]).trim();
    const hash = decodeURIComponent(location.hash || "").replace(/^#\/?/, "").replace(/^problem\//, "");
    return hash.startsWith("studio") ? "" : hash.trim();
  }

  function renderPicker() {
    document.title = "کارگاه کدنویسی | Codino";
    const list = problems.filter((problem) => (problem.languages || []).includes("cpp"));
    view.innerHTML = `
      <div class="studio-head">
        <span class="studio-kicker"><span aria-hidden="true">✦</span> کارگاه کدنویسی Codino</span>
        <h1>یک تمرین را باز کن، کد C++ بنویس و همان‌جا اجرا کن</h1>
        <p>این کارگاه بدون اینترنت و مستقیم از روی فایل کار می‌کند: کد را در ویرایشگر بنویس، ورودی نمونه را بده و خروجی را ببین. برای ثبت پاسخ و داوری کامل، از دکمه‌ی «ارسال پاسخ» به صفحه‌ی همان تمرین برو.</p>
      </div>
      <div class="studio-search-row">
        <input id="studio-search" type="search" placeholder="جست‌وجو در عنوان، فصل یا موضوع…" aria-label="جست‌وجوی تمرین">
        <span class="studio-count" id="studio-count" role="status"></span>
      </div>
      <div class="studio-grid" id="studio-grid"></div>`;

    const grid = $("#studio-grid");
    const count = $("#studio-count");
    const search = $("#studio-search");

    const cardHtml = (problem) => {
      const chapterTitle = problem.chapter_title || chapters.get(problem.chapter) || "";
      const topics = (problem.topics || []).slice(0, 3).join(" · ");
      const langs = (problem.languages || []).includes("py") ? "C++ و Python" : "C++";
      return `<a class="card studio-pick" href="studio.html?id=${encodeURIComponent(problem.id)}">
        <div>
          <div class="studio-pick-top">
            <span class="studio-badge gray">${esc(chapterTitle)}</span>
            <span class="studio-badge ${esc(problem.difficulty || "")}">${esc(problem.difficulty_label || problem.difficulty || "")}</span>
          </div>
          <h2>${esc(problem.title)}</h2>
          <p>${esc(topics)}</p>
        </div>
        <div class="studio-pick-foot"><span>${esc(langs)}</span><span>باز کردن کارگاه ←</span></div>
      </a>`;
    };

    const refresh = () => {
      const query = search.value.trim().toLowerCase();
      const rows = list.filter((problem) => {
        if (!query) return true;
        const haystack = [
          problem.title,
          problem.chapter_title,
          chapters.get(problem.chapter),
          ...(problem.topics || []),
        ].join(" ").toLowerCase();
        return haystack.includes(query);
      });
      grid.innerHTML = rows.length
        ? rows.map(cardHtml).join("")
        : `<div class="studio-empty">تمرینی با این شرایط پیدا نشد. عبارت دیگری را امتحان کن.</div>`;
      count.textContent = `${fa(rows.length)} تمرین`;
    };

    search.addEventListener("input", refresh);
    refresh();
  }

  function formatSection(title, value) {
    if (!value) return "";
    return `<h3>${esc(title)}</h3><div class="studio-statement">${safeHtml(value)}</div>`;
  }

  function renderWorkspace(problem) {
    document.title = `${problem.title} | کارگاه کدنویسی Codino`;
    const samples = Array.isArray(problem.samples) ? problem.samples : [];
    const firstSample = samples[0] || { input: "", output: "" };
    const chapterTitle = problem.chapter_title || chapters.get(problem.chapter) || "";
    const starter = problem.starter_cpp || DEFAULT_CPP;
    const storageKey = `codino:studio:${problem.id}`;
    const problemUrl = `index.html#/problem/${encodeURIComponent(problem.id)}`;

    view.innerHTML = `
      <div class="studio-head-row">
        <div class="studio-head">
          <a class="studio-kicker" href="studio.html" style="text-decoration:none">→ همه‌ی تمرین‌های کارگاه</a>
          <h1>${esc(problem.title)}</h1>
          <p>کد C++ را این‌جا بنویس و همان‌جا اجرا کن؛ برای ثبت پاسخ و داوری کامل به صفحه‌ی تمرین برو.</p>
        </div>
      </div>
      <div class="studio-workspace">
        <article class="card studio-brief">
          <div class="studio-badges">
            <span class="studio-badge">${esc(chapterTitle)}</span>
            <span class="studio-badge ${esc(problem.difficulty || "")}">${esc(problem.difficulty_label || problem.difficulty || "")}</span>
            ${(problem.topics || []).length ? `<span class="studio-badge gray">${esc((problem.topics || []).slice(0, 2).join(" · "))}</span>` : ""}
          </div>
          <div class="studio-statement" id="studio-statement">${safeHtml(problem.statement)}</div>
          ${formatSection("ورودی", problem.input_format)}
          ${formatSection("خروجی", problem.output_format)}
          ${formatSection("محدودیت‌ها", problem.constraints)}
          ${samples.length ? `<h3>نمونه‌ها</h3>${samples.map((sample, index) => `
            <div class="studio-sample">
              <b>نمونه ${fa(index + 1)}</b>
              <span>ورودی</span><pre dir="ltr">${esc(sample.input)}</pre>
              <span>خروجی</span><pre dir="ltr">${esc(sample.output)}</pre>
            </div>`).join("")}` : ""}
          ${(problem.hints || []).length ? `<details><summary>راهنمای کوچک</summary><ul>${problem.hints.map((hint) => `<li>${esc(hint)}</li>`).join("")}</ul></details>` : ""}
          <details><summary>راهنمای اجرای مرورگری</summary>
            <p>در ورودی، داده‌ها را به ترتیب بنویس. اجرای C++ در مرورگر با JSCPP برای مبانی، آرایه‌های ساده و تابع‌هاست؛ STL کامل، struct و class پشتیبانی نمی‌شوند. با Ctrl + Enter هم می‌توانی برنامه را اجرا کنی.</p>
          </details>
          <div class="studio-brief-links">
            <a href="${problemUrl}">رفتن به صفحه‌ی تمرین برای ارسال پاسخ ←</a>
            <a href="index.html#/problems">بانک تمرین‌ها</a>
          </div>
        </article>

        <section class="studio-pane" aria-label="ویرایشگر و اجرای کد">
          <div class="card studio-editor-card">
            <div class="studio-editor" id="studio-editor"></div>
            <div class="studio-actions">
              <button class="btn btn-primary" id="studio-run" type="button">▶ اجرای کد</button>
              <button class="btn btn-outline" id="studio-reset" type="button">بازنشانی کد</button>
              <span class="studio-save" id="studio-save" role="status"></span>
              <a class="btn btn-outline" href="${problemUrl}">ارسال پاسخ</a>
            </div>
          </div>
          <div class="studio-io">
            <div class="card">
              <div class="studio-io-head">
                <label for="studio-stdin">ورودی (stdin)</label>
                <button class="btn btn-sm btn-outline" id="studio-use-sample" type="button">درج نمونه</button>
              </div>
              <textarea id="studio-stdin" dir="ltr" spellcheck="false" autocomplete="off" aria-label="ورودی برنامه"></textarea>
              <p class="studio-hint">چند ورودی را با فاصله یا خط جدید وارد کن؛ دقیقاً همان‌طور که برنامه با cin می‌خواند.</p>
            </div>
            <div class="card">
              <div class="studio-io-head"><b>خروجی</b><span id="studio-verdict" role="status"></span></div>
              <pre class="studio-out" id="studio-output" dir="ltr"></pre>
              <p class="studio-hint">اجرای این‌جا آزمایشی است؛ نمره و ثبت حل در صفحه‌ی تمرین انجام می‌شود.</p>
            </div>
          </div>
        </section>
      </div>`;

    const runButton = $("#studio-run");
    const resetButton = $("#studio-reset");
    const sampleButton = $("#studio-use-sample");
    const saveState = $("#studio-save");
    const stdin = $("#studio-stdin");
    const output = $("#studio-output");
    const verdict = $("#studio-verdict");

    let initialCode = starter;
    let initialStdin = String(firstSample.input || "");
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (saved && typeof saved.code === "string") initialCode = saved.code;
      if (saved && typeof saved.stdin === "string") initialStdin = saved.stdin;
    } catch { /* ignore broken drafts */ }
    stdin.value = initialStdin;
    saveState.textContent = "پیش‌نویس در همین مرورگر ذخیره می‌شود";

    let timer = 0;
    const persist = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        try {
          localStorage.setItem(storageKey, JSON.stringify({ code: editor.getValue(), stdin: stdin.value }));
          saveState.textContent = "ذخیره شد";
        } catch {
          saveState.textContent = "ذخیره در مرورگر انجام نشد";
        }
      }, 320);
    };

    const editor = window.CodinoCode.mountEditor($("#studio-editor"), {
      value: initialCode,
      onChange: () => { persist(); verdict.textContent = ""; },
      onRun: () => run(),
    });
    stdin.addEventListener("input", () => { verdict.textContent = ""; persist(); });

    let busy = false;
    async function run() {
      if (busy) return;
      const code = editor.getValue();
      if (!code.trim()) {
        verdict.textContent = "ابتدا کد را بنویس.";
        return;
      }
      busy = true;
      runButton.disabled = true;
      resetButton.disabled = true;
      verdict.textContent = "در حال اجرا…";
      output.textContent = "";
      try {
        const result = await window.CodinoCode.runCpp(code, stdin.value);
        if (result.ok) {
          output.textContent = result.stdout || "برنامه چیزی چاپ نکرد.";
          const expected = String(firstSample.output || "").replace(/\r\n/g, "\n").trim();
          const actual = String(result.stdout || "").replace(/\r\n/g, "\n").trim();
          const sameInput = stdin.value.trim() === String(firstSample.input || "").trim();
          verdict.textContent = expected && sameInput && actual === expected
            ? "✓ خروجی با نمونه مطابقت دارد"
            : "اجرا شد";
        } else {
          output.textContent = [result.error, result.diagnostic].filter(Boolean).join("\n");
          verdict.textContent = "اجرا ناموفق بود";
        }
      } catch (err) {
        output.textContent = String((err && err.message) || err);
        verdict.textContent = "اجرا ناموفق بود";
      } finally {
        busy = false;
        runButton.disabled = false;
        resetButton.disabled = false;
      }
    }

    runButton.addEventListener("click", run);
    resetButton.addEventListener("click", () => {
      if (!confirm("کد فعلی با قالب اولیه جایگزین شود؟")) return;
      editor.setValue(starter);
      verdict.textContent = "";
      persist();
    });
    sampleButton.addEventListener("click", () => {
      stdin.value = String(firstSample.input || "");
      verdict.textContent = "";
      persist();
      stdin.focus();
    });
    window.addEventListener("pagehide", () => {
      try { localStorage.setItem(storageKey, JSON.stringify({ code: editor.getValue(), stdin: stdin.value })); } catch { /* ignore */ }
    });
  }

  function boot() {
    initTheme($("#theme-toggle"));
    if (!view) return;
    const requestedId = resolveRequestedId();
    const detail = requestedId ? details[requestedId] : null;
    const problem = detail && detail.problem ? detail.problem : null;
    if (problem) renderWorkspace(problem);
    else renderPicker();
  }

  boot();
})();
