/* Offline C++ editor + JSCPP runner for studio.html (classic script: works from file://). */
(function () {
  "use strict";

  const { $, esc } = window.CodinoCommon;

  // ------------------------------------------------------------- highlighting
  const CPP_DECL = new Set([
    "int", "long", "short", "char", "bool", "void", "double", "float", "unsigned",
    "signed", "const", "static", "auto", "struct", "class", "namespace", "using",
    "typedef", "template", "typename", "public", "private", "protected", "virtual",
    "new", "delete", "sizeof", "explicit", "inline", "extern", "friend", "operator",
    "constexpr", "nullptr_t", "wchar_t",
  ]);
  const CPP_CTRL = new Set([
    "if", "else", "for", "while", "do", "switch", "case", "default", "break",
    "continue", "return", "try", "catch", "throw", "goto",
  ]);
  const CPP_CONST = new Set(["true", "false", "NULL", "nullptr", "this"]);
  const CPP_TYPE = new Set([
    "string", "vector", "map", "set", "multiset", "queue", "stack", "deque", "pair",
    "list", "bitset", "size_t", "ptrdiff_t", "ostream", "istream", "stringstream",
  ]);
  const CPP_BUILTINS = new Set([
    "cin", "cout", "cerr", "clog", "endl", "flush", "std", "sort", "max", "min",
    "swap", "abs", "sqrt", "pow", "ceil", "floor", "fixed", "setprecision",
    "getline", "push_back", "size", "begin", "end",
  ]);

  function classifyWord(word, after) {
    if (CPP_CONST.has(word)) return "const";
    if (CPP_DECL.has(word)) return "decl";
    if (CPP_CTRL.has(word)) return "kw";
    if (CPP_TYPE.has(word)) return "type";
    if (CPP_BUILTINS.has(word)) return "bi";
    if (after === "(") return "fn";
    if (/^[A-Z]/.test(word)) return "type";
    return "";
  }

  function highlightCpp(source) {
    let out = "";
    let i = 0;
    const n = source.length;
    const emit = (cls, text) => {
      out += cls ? `<span class="tok-${cls}">${esc(text)}</span>` : esc(text);
    };
    while (i < n) {
      const ch = source[i];
      if (ch === "/" && source[i + 1] === "/") {
        let end = source.indexOf("\n", i);
        if (end < 0) end = n;
        emit("com", source.slice(i, end));
        i = end;
        continue;
      }
      if (ch === "/" && source[i + 1] === "*") {
        let end = source.indexOf("*/", i + 2);
        end = end < 0 ? n : end + 2;
        emit("com", source.slice(i, end));
        i = end;
        continue;
      }
      if (ch === "#" && /^[ \t]*$/.test(source.slice(source.lastIndexOf("\n", i) + 1, i))) {
        let end = source.indexOf("\n", i);
        if (end < 0) end = n;
        const line = source.slice(i, end);
        const match = /^#\s*[A-Za-z_]+/.exec(line);
        if (match) {
          emit("pre", match[0]);
          emit("str", line.slice(match[0].length));
        } else {
          emit("pre", line);
        }
        i = end;
        continue;
      }
      if (ch === '"' || ch === "'") {
        const quote = ch;
        let end = i + 1;
        while (end < n) {
          if (source[end] === "\\") { end += 2; continue; }
          if (source[end] === quote) { end += 1; break; }
          if (source[end] === "\n") break;
          end += 1;
        }
        emit("str", source.slice(i, Math.min(end, n)));
        i = Math.min(end, n);
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(source[i + 1] || ""))) {
        const match = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*)(?:\.(?:\d[\d_]*)?)?(?:[eE][+-]?[\d_]+)?)/.exec(source.slice(i));
        if (match) {
          emit("num", match[0]);
          i += match[0].length;
          continue;
        }
      }
      if (/[A-Za-z_]/.test(ch)) {
        let end = i + 1;
        while (end < n && /[A-Za-z0-9_]/.test(source[end])) end += 1;
        const word = source.slice(i, end);
        let next = end;
        while (next < n && (source[next] === " " || source[next] === "\t")) next += 1;
        emit(classifyWord(word, source[next] || ""), word);
        i = end;
        continue;
      }
      emit("", ch);
      i += 1;
    }
    return out;
  }

  // ---------------------------------------------------------- C++ preparation
  const CPP_LIMITATIONS = [
    [/\b(?:vector|map|set|multiset|unordered_map|unordered_set|pair|queue|stack|deque|list|bitset|array)\s*</, "کانتینرهای STL (مثل vector، map و set) در اجرای درون‌مرورگری پشتیبانی نمی‌شوند؛ از آرایه‌ی معمولی استفاده کن."],
    [/#\s*include\s*<\s*(string|algorithm|numeric|functional|sstream|fstream|vector|map|set|queue|stack|deque|list|unordered_map|unordered_set|memory|regex|thread|bitset)\s*>/, "این کتابخانه‌ی STL در اجرای درون‌مرورگری پشتیبانی نمی‌شود. برای تست در مرورگر از آرایه‌های ساده استفاده کن."],
    [/\b(?:struct|class)\s+\w+/, "تعریف struct و class در اجرای درون‌مرورگری پشتیبانی نمی‌شود."],
    [/\btemplate\s*</, "قالب‌ها (template) در اجرای درون‌مرورگری پشتیبانی نمی‌شوند."],
    [/\bfor\s*\([^;)]*:[^;)]*\)/, "حلقه‌ی range-based for پشتیبانی نمی‌شود؛ از for معمولی استفاده کن."],
    [/\b(new|delete)\b/, "عملگرهای new و delete در اجرای درون‌مرورگری پشتیبانی نمی‌شوند؛ از آرایه با اندازه‌ی ثابت استفاده کن."],
    [/\b(?:void|int|long|short|char|bool|double|float|string)\s*&\s*[A-Za-z_]\w*/, "پارامترهای ارجاعی (مثل int &x) پشتیبانی نمی‌شوند؛ از اشاره‌گر یا متغیر سراسری استفاده کن."],
  ];

  function sanitizeCpp(code) {
    return String(code ?? "")
      .replace(/\/\*[\s\S]*?\*\//g, " ")
      .replace(/\/\/[^\n]*/g, " ")
      .replace(/"(?:\\.|[^"\\])*"/g, '""')
      .replace(/'(?:\\.|[^'\\])*'/g, "''");
  }

  function prepCpp(code) {
    const clean = sanitizeCpp(code);
    for (const [pattern, message] of CPP_LIMITATIONS) {
      if (pattern.test(clean)) throw new Error(message);
    }
    let source = String(code ?? "")
      .replace(/#\s*include\s*<bits\/stdc\+\+\.h>/g, "#include <iostream>\n#include <cmath>\n#include <cstdio>\n#include <cstring>\n#include <iomanip>")
      .replace(/\b(std::)?ios(_base)?::sync_with_stdio\s*\([^)]*\)\s*;/g, "")
      .replace(/\bc(in|out)\.tie\s*\([^)]*\)\s*;/g, "");

    const match = /\bint\s+main\s*\([^)]*\)\s*\{/.exec(source);
    if (match) {
      let depth = 1;
      let index = match.index + match[0].length;
      for (; index < source.length && depth > 0; index += 1) {
        if (source[index] === "{") depth += 1;
        else if (source[index] === "}") depth -= 1;
      }
      const body = source.slice(match.index + match[0].length, index - 1);
      if (depth === 0 && !/\breturn\b/.test(sanitizeCpp(body))) {
        source = source.slice(0, index - 1) + "\nreturn 0;\n" + source.slice(index - 1);
      }
    }

    const usesDouble = /\b(double|float)\b/.test(sanitizeCpp(source));
    let shims = "";
    if (/\bmax\s*\(/.test(sanitizeCpp(source)) && !/\b(int|double|long)\s+max\s*\(/.test(sanitizeCpp(source))) {
      shims += usesDouble ? "double max(double a,double b){return a>b?a:b;}\n" : "int max(int a,int b){return a>b?a:b;}\n";
    }
    if (/\bmin\s*\(/.test(sanitizeCpp(source)) && !/\b(int|double|long)\s+min\s*\(/.test(sanitizeCpp(source))) {
      shims += usesDouble ? "double min(double a,double b){return a<b?a:b;}\n" : "int min(int a,int b){return a<b?a:b;}\n";
    }
    if (shims) {
      const lastInclude = source.lastIndexOf("#include");
      const insertAt = lastInclude < 0 ? 0 : source.indexOf("\n", lastInclude) + 1;
      source = source.slice(0, insertAt) + shims + source.slice(insertAt);
    }
    return source;
  }

  // ------------------------------------------------------------------ runner
  function localRun(prepared, stdin) {
    if (!window.JSCPP || typeof window.JSCPP.run !== "function") {
      return { ok: false, stdout: "", error: "موتور JSCPP بارگذاری نشد.", diagnostic: "" };
    }
    let stdout = "";
    try {
      const exit = window.JSCPP.run(prepared, stdin.endsWith("\n") ? stdin : `${stdin}\n`, {
        stdio: {
          write(chunk) {
            stdout += chunk;
            if (stdout.length > 20000) throw new Error("حجم خروجی بیش از حد مجاز است.");
          },
        },
        maxTimeout: 3000,
      });
      if (exit) return { ok: false, stdout, error: `برنامه با کد خروج ${exit} تمام شد.`, diagnostic: "" };
      return { ok: true, stdout, error: "", diagnostic: "" };
    } catch (err) {
      return {
        ok: false, stdout, error: "اجرای برنامه ناموفق بود.",
        diagnostic: String((err && err.message) || err).slice(0, 1800),
      };
    }
  }

  function runCpp(code, stdin = "") {
    return new Promise((resolve) => {
      let prepared;
      try {
        prepared = prepCpp(code);
      } catch (err) {
        resolve({ ok: false, stdout: "", error: String(err.message || err), diagnostic: "" });
        return;
      }
      let done = false;
      let worker = null;
      const finish = (result) => {
        if (done) return;
        done = true;
        if (worker) { try { worker.terminate(); } catch { /* ignore */ } worker = null; }
        resolve(result);
      };
      const fallback = () => finish(localRun(prepared, stdin));
      if (location.protocol === "file:" || typeof Worker !== "function") {
        fallback();
        return;
      }
      try {
        worker = new Worker("js/cpp-worker.js");
      } catch {
        fallback();
        return;
      }
      const timer = setTimeout(() => { try { worker.terminate(); } catch { /* ignore */ } worker = null; fallback(); }, 6500);
      worker.onmessage = (event) => {
        clearTimeout(timer);
        const data = event.data || {};
        finish({
          ok: Boolean(data.ok),
          stdout: data.stdout || "",
          error: data.ok ? "" : (data.error || "اجرای برنامه ناموفق بود."),
          diagnostic: data.diagnostic || "",
        });
      };
      worker.onerror = () => {
        clearTimeout(timer);
        try { worker.terminate(); } catch { /* ignore */ }
        worker = null;
        fallback();
      };
      worker.postMessage({ code: prepared, stdin, timeout: 3500 });
    });
  }

  // ------------------------------------------------------------- VS Code view
  function mountEditor(host, options = {}) {
    const { value = "", onChange = null, onRun = null } = options;
    host.innerHTML = `
      <div class="vsc-editor" data-lang="cpp" dir="ltr">
        <div class="vsc-titlebar">
          <span class="vsc-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="vsc-file">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>
            <b class="vsc-file-name">main.cpp</b>
            <span class="vsc-file-dot"></span>
          </span>
          <span class="vsc-lang-badge" data-lang="cpp">C++</span>
        </div>
        <div class="vsc-body">
          <div class="vsc-gutter" aria-hidden="true"><div class="vsc-gutter-inner"></div></div>
          <div class="vsc-code">
            <pre class="vsc-highlight" aria-hidden="true"></pre>
            <textarea class="vsc-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="ویرایشگر کد C++"></textarea>
          </div>
        </div>
        <div class="vsc-statusbar">
          <span class="vsc-branch">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 7v10M8 7c6 0 8 2 8 5"/></svg>
            Codino
          </span>
          <span class="vsc-spacer"></span>
          <span class="vsc-pos">Ln 1, Col 1</span>
          <span>Spaces: 4</span>
          <span>UTF-8</span>
          <span>LF</span>
          <span class="vsc-runtime"><i></i> <span class="vsc-runtime-text">JSCPP</span></span>
        </div>
      </div>`;

    const root = $(".vsc-editor", host);
    const highlightLayer = $(".vsc-highlight", host);
    const input = $(".vsc-input", host);
    const gutter = $(".vsc-gutter-inner", host);
    const posLabel = $(".vsc-pos", host);
    input.value = value;

    const refreshGutter = () => {
      const lines = input.value.split("\n").length;
      let text = "";
      for (let index = 1; index <= lines; index += 1) text += `${index}\n`;
      gutter.textContent = text;
    };

    const refreshPosition = () => {
      const position = input.selectionStart || 0;
      const before = input.value.slice(0, position);
      const line = before.split("\n").length;
      const col = position - before.lastIndexOf("\n");
      const selected = Math.abs((input.selectionEnd || 0) - position);
      posLabel.textContent = selected ? `Ln ${line}, Col ${col} (${selected} selected)` : `Ln ${line}, Col ${col}`;
    };

    const syncScroll = () => {
      highlightLayer.scrollTop = input.scrollTop;
      highlightLayer.scrollLeft = input.scrollLeft;
      gutter.style.transform = `translateY(${-input.scrollTop}px)`;
    };

    const render = () => {
      highlightLayer.innerHTML = `${highlightCpp(input.value)}\n`;
      refreshGutter();
      refreshPosition();
      syncScroll();
    };

    const notify = () => onChange?.(input.value);

    input.addEventListener("input", () => { render(); notify(); });
    input.addEventListener("scroll", syncScroll);
    input.addEventListener("click", refreshPosition);
    input.addEventListener("keyup", refreshPosition);
    input.addEventListener("keydown", (event) => {
      if (event.key === "Tab" && !event.shiftKey && !event.ctrlKey && !event.altKey && !event.metaKey) {
        event.preventDefault();
        const start = input.selectionStart;
        input.setRangeText("    ", start, input.selectionEnd, "end");
        render();
        notify();
        return;
      }
      if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        onRun?.();
      }
    });

    render();
    root.dataset.ready = "1";
    return {
      input,
      getValue: () => input.value,
      setValue: (next) => { input.value = next; render(); notify(); },
      focus: () => input.focus(),
      render,
    };
  }

  window.CodinoCode = { mountEditor, runCpp, highlightCpp, prepCpp };
})();
