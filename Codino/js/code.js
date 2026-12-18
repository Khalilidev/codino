/* Full VS Code-style Code Editor (Python & C++, Autocomplete, Auto-indent, Auto-close) + JSCPP & Skulpt runners. */
(function () {
  "use strict";

  const { $, esc } = window.CodinoCommon;

  // =========================================================================
  // Syntax Highlighting (Python + C++ + IO Data)
  // =========================================================================
  const PY_DECL = new Set(["def", "class", "import", "from", "as", "lambda", "global", "nonlocal", "async", "await", "match", "case"]);
  const PY_CTRL = new Set(["if", "elif", "else", "for", "while", "try", "except", "finally", "with", "return", "yield", "break", "continue", "pass", "raise", "assert", "del", "in", "is", "not", "and", "or"]);
  const PY_CONST = new Set(["True", "False", "None", "self", "cls", "NotImplemented", "Ellipsis"]);
  const PY_BI = new Set([
    "abs", "all", "any", "ascii", "bin", "bool", "bytearray", "bytes", "callable", "chr",
    "dict", "divmod", "enumerate", "filter", "float", "format", "frozenset", "getattr",
    "hasattr", "hash", "hex", "id", "input", "int", "isinstance", "iter", "len", "list",
    "map", "max", "min", "next", "oct", "ord", "pow", "print", "range", "repr", "reversed",
    "round", "set", "slice", "sorted", "str", "sum", "tuple", "type", "zip",
    "Exception", "ValueError", "TypeError", "NameError", "IndexError", "KeyError", "ZeroDivisionError",
  ]);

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
  const CPP_BI = new Set([
    "cin", "cout", "cerr", "clog", "endl", "flush", "std", "sort", "max", "min",
    "swap", "abs", "sqrt", "pow", "ceil", "floor", "fixed", "setprecision",
    "getline", "push_back", "size", "begin", "end",
  ]);

  const PY_WORDS = [...PY_DECL, ...PY_CTRL, ...PY_CONST, ...PY_BI];
  const CPP_WORDS = [...CPP_DECL, ...CPP_CTRL, ...CPP_CONST, ...CPP_TYPE, ...CPP_BI];
  const PY_KW_SET = new Set([...PY_DECL, ...PY_CTRL, ...PY_CONST]);
  const CPP_KW_SET = new Set([...CPP_DECL, ...CPP_CTRL, ...CPP_CONST, ...CPP_TYPE]);
  const DATA_CONST = new Set(["true", "false", "True", "False", "None", "NULL", "null", "YES", "NO"]);

  function nextNonSpace(src, idx) {
    while (idx < src.length && (src[idx] === " " || src[idx] === "\t")) idx += 1;
    return src[idx] || "";
  }

  function classifyWord(word, lang, after) {
    if (lang === "py") {
      if (PY_CONST.has(word)) return "const";
      if (PY_DECL.has(word)) return "decl";
      if (PY_CTRL.has(word)) return "kw";
      if (PY_BI.has(word)) return "bi";
    } else {
      if (CPP_CONST.has(word)) return "const";
      if (CPP_DECL.has(word)) return "decl";
      if (CPP_CTRL.has(word)) return "kw";
      if (CPP_TYPE.has(word)) return "type";
      if (CPP_BI.has(word)) return "bi";
    }
    if (after === "(") return "fn";
    if (/^[A-Z]/.test(word)) return "type";
    return "";
  }

  function highlightCode(source, lang = "cpp") {
    const isPy = lang === "py";
    const src = String(source ?? "");
    let out = "";
    let i = 0;
    const n = src.length;
    const emit = (cls, text) => {
      out += cls ? `<span class="tok-${cls}">${esc(text)}</span>` : esc(text);
    };
    while (i < n) {
      const ch = src[i];
      if (isPy && ch === "#") {
        let end = src.indexOf("\n", i);
        if (end < 0) end = n;
        emit("com", src.slice(i, end));
        i = end;
        continue;
      }
      if (!isPy && ch === "/" && src[i + 1] === "/") {
        let end = src.indexOf("\n", i);
        if (end < 0) end = n;
        emit("com", src.slice(i, end));
        i = end;
        continue;
      }
      if (!isPy && ch === "/" && src[i + 1] === "*") {
        let end = src.indexOf("*/", i + 2);
        end = end < 0 ? n : end + 2;
        emit("com", src.slice(i, end));
        i = end;
        continue;
      }
      if (!isPy && ch === "#" && /^[ \t]*$/.test(src.slice(src.lastIndexOf("\n", i) + 1, i))) {
        let end = src.indexOf("\n", i);
        if (end < 0) end = n;
        const line = src.slice(i, end);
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
      let strStart = i;
      if (isPy && /[rRbBuUfF]/.test(ch)) {
        const pm = /^[rRbBuUfF]{1,2}/.exec(src.slice(i));
        if (pm && (src[i + pm[0].length] === '"' || src[i + pm[0].length] === "'")) {
          strStart = i + pm[0].length;
        }
      }
      if (src[strStart] === '"' || src[strStart] === "'") {
        const quote = src[strStart];
        const triple = isPy && src.slice(strStart, strStart + 3) === quote.repeat(3);
        const delim = triple ? quote.repeat(3) : quote;
        let end = strStart + delim.length;
        while (end < n) {
          if (src[end] === "\\") { end += 2; continue; }
          if (src.slice(end, end + delim.length) === delim) { end += delim.length; break; }
          if (!triple && src[end] === "\n") break;
          end += 1;
        }
        emit("str", src.slice(i, Math.min(end, n)));
        i = Math.min(end, n);
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === "." && /[0-9]/.test(src[i + 1] || ""))) {
        const match = /^(?:0[xX][0-9a-fA-F_]+|0[bB][01_]+|0[oO][0-7_]+|(?:\d[\d_]*)(?:\.(?:\d[\d_]*)?)?(?:[eE][+-]?[\d_]+)?)/.exec(src.slice(i));
        if (match) {
          emit("num", match[0]);
          i += match[0].length;
          continue;
        }
      }
      if (/[A-Za-z_]/.test(ch)) {
        let end = i + 1;
        while (end < n && /[A-Za-z0-9_]/.test(src[end])) end += 1;
        const word = src.slice(i, end);
        emit(classifyWord(word, lang, nextNonSpace(src, end)), word);
        i = end;
        continue;
      }
      if (isPy && ch === "@" && /[A-Za-z_]/.test(src[i + 1] || "")) {
        let end = i + 1;
        while (end < n && /[A-Za-z0-9_.]/.test(src[end])) end += 1;
        emit("fn", src.slice(i, end));
        i = end;
        continue;
      }
      emit("", ch);
      i += 1;
    }
    return out;
  }

  function highlightData(text) {
    const src = String(text ?? "");
    let out = "";
    let i = 0;
    const n = src.length;
    const emit = (cls, t) => { out += cls ? `<span class="tok-${cls}">${esc(t)}</span>` : esc(t); };
    while (i < n) {
      const ch = src[i];
      if (ch === '"' || ch === "'") {
        let end = i + 1;
        while (end < n && src[end] !== ch && src[end] !== "\n") {
          if (src[end] === "\\") end += 1;
          end += 1;
        }
        end = Math.min(end + 1, n);
        emit("str", src.slice(i, end));
        i = end;
        continue;
      }
      if (/[0-9]/.test(ch) || (ch === "-" && /[0-9.]/.test(src[i + 1] || ""))) {
        const m = /^-?(?:\d[\d_]*(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(src.slice(i));
        if (m) { emit("num", m[0]); i += m[0].length; continue; }
      }
      if (/[A-Za-z_]/.test(ch)) {
        let end = i + 1;
        while (end < n && /[A-Za-z0-9_]/.test(src[end])) end += 1;
        const w = src.slice(i, end);
        emit(DATA_CONST.has(w) ? "const" : "", w);
        i = end;
        continue;
      }
      emit("", ch);
      i += 1;
    }
    return out;
  }

  function attachDataHighlighter(textarea, opts = {}) {
    if (!textarea || textarea.dataset.highlighted === "1") return null;
    textarea.dataset.highlighted = "1";
    const doc = textarea.ownerDocument || document;
    const wrap = doc.createElement("div");
    wrap.className = "code-hl-wrap";
    textarea.parentNode.insertBefore(wrap, textarea);
    wrap.appendChild(textarea);
    const pre = doc.createElement("pre");
    pre.className = "code-hl code-hl-paint";
    pre.setAttribute("aria-hidden", "true");
    wrap.insertBefore(pre, textarea);
    let mode = opts.lang === "cpp" ? "cpp" : "data";
    const refresh = () => {
      pre.innerHTML = (mode === "data" ? highlightData(textarea.value) : highlightCode(textarea.value, mode)) + "\n";
      pre.scrollTop = textarea.scrollTop;
      pre.scrollLeft = textarea.scrollLeft;
    };
    textarea.addEventListener("input", refresh);
    textarea.addEventListener("scroll", () => {
      pre.scrollTop = textarea.scrollTop;
      pre.scrollLeft = textarea.scrollLeft;
    });
    refresh();
    return { setLanguage(m) { mode = m === "cpp" ? "cpp" : "data"; refresh(); }, refresh };
  }

  // =========================================================================
  // Full VS Code-style Editor (Autocomplete + Auto-indent + Auto-close + Font Size)
  // =========================================================================
  const PAIRS = { "(": ")", "[": "]", "{": "}", '"': '"', "'": "'" };
  const CLOSERS = new Set([")", "]", "}", '"', "'"]);

  const lineStart = (src, pos) => src.lastIndexOf("\n", Math.max(0, pos - 1)) + 1;
  const lineEnd = (src, pos) => { const idx = src.indexOf("\n", pos); return idx === -1 ? src.length : idx; };
  const wordStart = (src, pos) => { let i = pos; while (i > 0 && /[A-Za-z0-9_]/.test(src[i - 1])) i -= 1; return i; };

  function inStringOrComment(src, pos, lang) {
    const start = lineStart(src, pos);
    let quote = "";
    for (let i = start; i < pos; i += 1) {
      const ch = src[i];
      if (quote) {
        if (ch === "\\") { i += 1; continue; }
        if (ch === quote) quote = "";
        continue;
      }
      if (ch === '"' || ch === "'") { quote = ch; continue; }
      if ((lang === "py" && ch === "#") || (lang !== "py" && ch === "/" && src[i + 1] === "/")) return true;
    }
    return Boolean(quote);
  }

  function mountEditor(host, options = {}) {
    const {
      value = "",
      language = "cpp",
      fontSize = 14,
      runtimeLabel = "",
      onChange = null,
      onRun = null,
      onSave = null,
    } = options;

    const doc = host.ownerDocument || document;
    let lang = language === "py" ? "py" : "cpp";
    let fsize = Math.min(24, Math.max(11, Number(fontSize) || 14));
    let customRuntime = runtimeLabel;

    host.innerHTML = `
      <div class="vsc-editor" data-lang="${lang}" dir="ltr">
        <div class="vsc-titlebar">
          <span class="vsc-dots" aria-hidden="true"><i></i><i></i><i></i></span>
          <span class="vsc-file">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/></svg>
            <b class="vsc-file-name">main.cpp</b>
            <span class="vsc-file-dot"></span>
          </span>
          <span class="vsc-lang-badge" data-lang="${lang}">C++</span>
        </div>
        <div class="vsc-body">
          <div class="vsc-gutter" aria-hidden="true"><div class="vsc-gutter-inner"></div></div>
          <div class="vsc-code">
            <pre class="vsc-highlight" aria-hidden="true"></pre>
            <textarea class="vsc-input" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="ویرایشگر کد"></textarea>
            <div class="vsc-mirror" aria-hidden="true"></div>
            <div class="vsc-popup" role="listbox" aria-label="پیشنهادها" hidden></div>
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
    const hl = $(".vsc-highlight", host);
    const input = $(".vsc-input", host);
    const gutter = $(".vsc-gutter-inner", host);
    const fileName = $(".vsc-file-name", host);
    const badge = $(".vsc-lang-badge", host);
    const posEl = $(".vsc-pos", host);
    const rtEl = $(".vsc-runtime-text", host);
    const codeWrap = $(".vsc-code", host);
    const mirror = $(".vsc-mirror", host);
    const popup = $(".vsc-popup", host);

    input.value = value;

    const applyFont = () => { root.style.setProperty("--vsc-font-size", `${fsize}px`); };
    const applyLangMeta = () => {
      const isCpp = lang === "cpp";
      fileName.textContent = isCpp ? "main.cpp" : "main.py";
      badge.textContent = isCpp ? "C++" : "Python";
      badge.dataset.lang = lang;
      root.dataset.lang = lang;
      rtEl.textContent = customRuntime || (isCpp ? "JSCPP" : "Skulpt");
    };
    const refreshGutter = () => {
      const lines = input.value.split("\n").length;
      let text = "";
      for (let i = 1; i <= lines; i += 1) text += `${i}\n`;
      gutter.textContent = text;
    };
    const refreshPos = () => {
      const pos = input.selectionStart || 0;
      const before = input.value.slice(0, pos);
      const ln = before.split("\n").length;
      const col = pos - before.lastIndexOf("\n");
      const sel = Math.abs((input.selectionEnd || 0) - pos);
      posEl.textContent = sel ? `Ln ${ln}, Col ${col} (${sel} selected)` : `Ln ${ln}, Col ${col}`;
    };
    const syncScroll = () => {
      hl.scrollTop = input.scrollTop;
      hl.scrollLeft = input.scrollLeft;
      gutter.style.transform = `translateY(${-input.scrollTop}px)`;
    };
    const render = () => {
      hl.innerHTML = `${highlightCode(input.value, lang)}\n`;
      refreshGutter();
      refreshPos();
      syncScroll();
    };
    const notify = () => onChange?.(input.value);
    const replaceRange = (from, to, text, selStart, selEnd = selStart) => {
      input.setRangeText(text, from, to, "end");
      input.selectionStart = selStart;
      input.selectionEnd = selEnd;
      render();
      notify();
    };

    // Autocomplete popup
    let items = [];
    let activeIdx = 0;

    const kindLabel = (word) => {
      const kws = lang === "py" ? PY_KW_SET : CPP_KW_SET;
      const bis = lang === "py" ? PY_BI : CPP_BI;
      return kws.has(word) ? "کلیدواژه" : bis.has(word) ? "تابع" : "متغیر";
    };

    const hidePopup = () => {
      if (!popup.hidden) { popup.hidden = true; popup.innerHTML = ""; items = []; }
    };

    const positionPopup = () => {
      const pos = input.selectionStart || 0;
      mirror.textContent = input.value.slice(0, pos);
      const marker = doc.createElement("span");
      marker.textContent = "\u200b";
      mirror.appendChild(marker);
      const x = marker.offsetLeft - input.scrollLeft;
      const y = marker.offsetTop - input.scrollTop;
      const lh = marker.offsetHeight || 21;
      const cw = codeWrap.clientWidth;
      const ch = codeWrap.clientHeight;
      popup.style.left = "0px";
      popup.style.top = "0px";
      const pw = popup.offsetWidth;
      const ph = popup.offsetHeight;
      const left = Math.max(8, Math.min(x, cw - pw - 8));
      let top = y + lh;
      if (top + ph > ch - 6) top = Math.max(6, y - ph);
      popup.style.left = `${Math.round(left)}px`;
      popup.style.top = `${Math.round(top)}px`;
    };

    const openPopup = (prefix) => {
      const pool = new Map();
      const words = lang === "py" ? PY_WORDS : CPP_WORDS;
      for (const w of words) pool.set(w, "builtin");
      if (prefix) {
        const docWords = input.value.match(/[A-Za-z_][A-Za-z0-9_]{1,}/g) || [];
        for (const w of docWords) if (!pool.has(w)) pool.set(w, "doc");
      }
      items = [];
      for (const [w, srcKind] of pool) {
        if (w === prefix) continue;
        if (prefix && !w.startsWith(prefix)) continue;
        items.push([w, srcKind]);
      }
      items.sort((a, b) => {
        const ad = a[1] === "doc" ? 0 : 1;
        const bd = b[1] === "doc" ? 0 : 1;
        if (a[0].length !== b[0].length) return a[0].length - b[0].length;
        if (ad !== bd) return ad - bd;
        return a[0].localeCompare(b[0]);
      });
      items = items.slice(0, 9);
      if (!items.length) { hidePopup(); return; }
      activeIdx = 0;
      popup.innerHTML = items.map(([w], idx) => {
        const k = kindLabel(w);
        const icoKind = k === "کلیدواژه" ? "kw" : k === "تابع" ? "fn" : "doc";
        const sym = k === "کلیدواژه" ? "◆" : k === "تابع" ? "ƒ" : "▸";
        return `<div class="vsc-item${idx === 0 ? " active" : ""}" role="option" data-index="${idx}" aria-selected="${idx === 0}">
          <span class="vsc-item-ico" data-kind="${icoKind}">${sym}</span>
          <span class="vsc-item-label">${esc(w)}</span>
          <span class="vsc-item-kind">${k}</span>
        </div>`;
      }).join("");
      popup.hidden = false;
      positionPopup();
    };

    const moveActive = (next) => {
      if (!items.length) return;
      activeIdx = (next + items.length) % items.length;
      popup.querySelectorAll(".vsc-item").forEach((el, idx) => {
        const on = idx === activeIdx;
        el.classList.toggle("active", on);
        el.setAttribute("aria-selected", String(on));
        if (on) el.scrollIntoView({ block: "nearest" });
      });
    };

    const acceptPopup = () => {
      if (!items.length) return false;
      const word = items[activeIdx][0];
      const start = wordStart(input.value, input.selectionStart);
      hidePopup();
      replaceRange(start, input.selectionStart, word, start + word.length);
      return true;
    };

    const maybeSuggest = () => {
      if (input.selectionStart !== input.selectionEnd) { hidePopup(); return; }
      const pos = input.selectionStart;
      const prefix = input.value.slice(wordStart(input.value, pos), pos);
      if (prefix.length < 2 || inStringOrComment(input.value, pos, lang)) { hidePopup(); return; }
      openPopup(prefix);
    };

    const indentSelection = (dedent) => {
      const val = input.value;
      const s = input.selectionStart;
      const e = input.selectionEnd;
      const ls = lineStart(val, s);
      const le = lineEnd(val, e);
      const block = val.slice(ls, le);
      if (dedent) {
        const next = block.replace(/^( {1,4}|\t)/gm, "");
        const diff = block.length - next.length;
        const firstLead = (/^[ \t]*/.exec(block) || [""])[0].length;
        if (block.includes("\n")) {
          replaceRange(ls, le, next, ls, ls + next.length);
        } else {
          replaceRange(ls, le, next, Math.max(ls, s - Math.min(4, firstLead)), Math.max(ls, e - diff));
        }
        return;
      }
      const next = block.replace(/^/gm, "    ");
      if (block.includes("\n")) replaceRange(ls, le, next, ls, ls + next.length);
      else replaceRange(ls, le, next, s + 4, e + 4);
    };

    const wrapOrPair = (openCh, closeCh) => {
      const s = input.selectionStart;
      const e = input.selectionEnd;
      if (s !== e) {
        const sel = input.value.slice(s, e);
        replaceRange(s, e, openCh + sel + closeCh, s + 1, s + 1 + sel.length);
      } else {
        replaceRange(s, s, openCh + closeCh, s + 1, s + 1);
      }
    };

    input.addEventListener("input", () => { render(); notify(); maybeSuggest(); });
    input.addEventListener("scroll", () => { syncScroll(); hidePopup(); });
    input.addEventListener("click", () => { refreshPos(); hidePopup(); });
    input.addEventListener("blur", hidePopup);
    input.addEventListener("keyup", (ev) => {
      refreshPos();
      if (!popup.hidden && ["ArrowLeft", "ArrowRight", "Home", "End"].includes(ev.key)) positionPopup();
    });
    input.addEventListener("select", refreshPos);

    input.addEventListener("keydown", (ev) => {
      if ((ev.ctrlKey || ev.metaKey) && ev.code === "Space") {
        ev.preventDefault();
        openPopup("");
        return;
      }
      if (!popup.hidden) {
        if (ev.key === "ArrowDown") { ev.preventDefault(); moveActive(activeIdx + 1); return; }
        if (ev.key === "ArrowUp") { ev.preventDefault(); moveActive(activeIdx - 1); return; }
        if (ev.key === "Enter" || ev.key === "Tab") { ev.preventDefault(); acceptPopup(); return; }
        if (ev.key === "Escape" || ev.key === "ArrowLeft" || ev.key === "ArrowRight") {
          hidePopup();
          if (ev.key === "Escape") { ev.preventDefault(); return; }
        }
      }
      if (ev.isComposing || ev.ctrlKey || ev.metaKey || ev.altKey) {
        if ((ev.ctrlKey || ev.metaKey) && ev.key === "Enter") {
          ev.preventDefault();
          if (ev.shiftKey) onSave?.();
          else onRun?.();
        } else if ((ev.ctrlKey || ev.metaKey) && (ev.key === "s" || ev.key === "S")) {
          ev.preventDefault();
          onSave?.();
        }
        return;
      }

      const val = input.value;
      const s = input.selectionStart;
      const e = input.selectionEnd;

      if (ev.key === "Tab") {
        ev.preventDefault();
        if (ev.shiftKey) indentSelection(true);
        else if (val.slice(s, e).includes("\n")) indentSelection(false);
        else replaceRange(s, e, "    ", s + 4, s + 4);
        return;
      }
      if (ev.key === "Enter") {
        ev.preventDefault();
        const ls = lineStart(val, s);
        const before = val.slice(ls, s);
        const baseIndent = (/^[ \t]*/.exec(before) || [""])[0];
        const trimmed = before.replace(/[ \t]+$/, "");
        let extra = "";
        if ((lang === "py" && trimmed.endsWith(":")) || (lang === "cpp" && trimmed.endsWith("{"))) extra = "    ";
        const after = val.slice(e);
        const text = /^[ \t]*[)\]}\"]/.test(after)
          ? `\n${baseIndent}${extra}\n${baseIndent}`
          : `\n${baseIndent}${extra}`;
        const caret = s + 1 + baseIndent.length + extra.length;
        replaceRange(s, e, text, caret, caret);
        return;
      }
      if (ev.key === "Backspace" && s === e && s > 0) {
        const prev = val[s - 1];
        const next = val[s] || "";
        if (PAIRS[prev] && PAIRS[prev] === next) {
          ev.preventDefault();
          replaceRange(s - 1, s + 1, "", s - 1, s - 1);
          return;
        }
      }
      if (CLOSERS.has(ev.key)) {
        if (val[s] === ev.key && s === e) {
          ev.preventDefault();
          input.selectionStart = s + 1;
          input.selectionEnd = s + 1;
          refreshPos();
          return;
        }
        if (ev.key !== '"' && ev.key !== "'" && s === e) {
          const ls = lineStart(val, s);
          const before = val.slice(ls, s);
          if (/^[ \t]+$/.test(before) && before.length >= 4) {
            ev.preventDefault();
            const trimN = before.endsWith("\t") ? 1 : 4;
            const nextIndent = before.slice(0, before.length - trimN);
            replaceRange(ls, s, nextIndent + ev.key, ls + nextIndent.length + 1, ls + nextIndent.length + 1);
            return;
          }
        }
      }
      if (PAIRS[ev.key]) {
        ev.preventDefault();
        wrapOrPair(ev.key, PAIRS[ev.key]);
      }
    });

    popup.addEventListener("mousedown", (ev) => {
      ev.preventDefault();
      const row = ev.target.closest(".vsc-item");
      if (row) {
        activeIdx = Number(row.dataset.index) || 0;
        acceptPopup();
        input.focus();
      }
    });

    applyFont();
    applyLangMeta();
    render();
    root.dataset.ready = "1";

    return {
      input,
      getValue: () => input.value,
      setValue: (next) => { hidePopup(); input.value = next ?? ""; render(); },
      setLanguage: (nextLang, rtLabel = "") => {
        hidePopup();
        lang = nextLang === "py" ? "py" : "cpp";
        if (rtLabel !== undefined) customRuntime = rtLabel;
        applyLangMeta();
        render();
      },
      setFontSize: (nextSize) => {
        fsize = Math.min(24, Math.max(11, Number(nextSize) || 14));
        applyFont();
        if (!popup.hidden) positionPopup();
      },
      getFontSize: () => fsize,
      focus: () => input.focus(),
      render,
      dispose: () => { host.innerHTML = ""; },
    };
  }

  // =========================================================================
  // C++ Local Runner (CSP-safe /js/cpp-worker.js + JSCPP fallback)
  // =========================================================================
  const CPP_LIMITATIONS = [
    [/\b(?:vector|map|set|multiset|unordered_map|unordered_set|pair|queue|stack|deque|list|bitset|array)\s*</, "کانتینرهای STL (مثل vector، map و set) در اجرای درون‌مرورگری پشتیبانی نمی‌شوند؛ از آرایه‌ی معمولی استفاده کن یا کامپایلر آنلاین Judge0 را فعال کن."],
    [/#\s*include\s*<\s*(string|algorithm|numeric|functional|sstream|fstream|vector|map|set|queue|stack|deque|list|unordered_map|unordered_set|memory|regex|thread|bitset)\s*>/, "این کتابخانه‌ی STL در اجرای درون‌مرورگری پشتیبانی نمی‌شود. از آرایه‌های ساده استفاده کن یا زبان Python را انتخاب کن."],
    [/\b(?:struct|class)\s+\w+/, "تعریف struct و class در اجرای درون‌مرورگری پشتیبانی نمی‌شود."],
    [/\btemplate\s*</, "قالب‌ها (template) در اجرای درون‌مرورگری پشتیبانی نمی‌شوند."],
    [/\bfor\s*\([^;)]*:[^;)]*\)/, "حلقه‌ی range-based for پشتیبانی نمی‌شود؛ از for معمولی استفاده کن."],
    [/\b(new|delete)\b/, "عملگرهای new و delete در اجرای درون‌مرورگری پشتیبانی نمی‌شوند؛ از آرایه با اندازه‌ی ثابت استفاده کن."],
    [/\b(?:void|int|long|short|char|bool|double|float|string)\s*&\s*[A-Za-z_]\w*/, "پارامترهای ارجاعی (مثل int &x) پشتیبانی نمی‌شوند؛ از اشاره‌گر استفاده کن."],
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
      if (pattern.test(clean)) {
        const err = new Error(message);
        err.compileError = true;
        throw err;
      }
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

  const isCppCompileError = (msg) => /Parsing Failure|cannot find library|is not defined|Expected |Unexpected |SyntaxError|not declared|invalid conversion/i.test(msg || "");

  function localRunCpp(prepared, stdin, startTs) {
    if (!window.JSCPP || typeof window.JSCPP.run !== "function") {
      return { ok: false, compile_error: false, stdout: "", stderr: "موتور JSCPP بارگذاری نشد.", error: "موتور JSCPP بارگذاری نشد.", diagnostic: "", timed_out: false, exit_code: 1, time_ms: 0 };
    }
    let stdout = "";
    try {
      const exit = window.JSCPP.run(prepared, stdin.endsWith("\n") ? stdin : `${stdin}\n`, {
        stdio: {
          write(chunk) {
            stdout += chunk;
            if (stdout.length > 50000) throw new Error("حجم خروجی بیش از حد مجاز است.");
          },
        },
        maxTimeout: 3500,
      });
      const elapsed = Math.max(0, Math.round(performance.now() - startTs));
      if (exit) {
        const msg = `برنامه با کد خروج ${exit} تمام شد.`;
        return { ok: false, compile_error: false, stdout, stderr: msg, error: msg, diagnostic: "", timed_out: false, exit_code: exit, time_ms: elapsed };
      }
      return { ok: true, compile_error: false, stdout, stderr: "", error: "", diagnostic: "", timed_out: false, exit_code: 0, time_ms: elapsed };
    } catch (err) {
      const elapsed = Math.max(0, Math.round(performance.now() - startTs));
      const diag = String((err && err.message) || err).slice(0, 2400);
      const ce = isCppCompileError(diag);
      return { ok: false, compile_error: ce, stdout, stderr: ce ? `خطای کامپایل: ${diag}` : diag, error: ce ? "خطای کامپایل" : "اجرای برنامه ناموفق بود.", diagnostic: diag, timed_out: false, exit_code: 1, time_ms: elapsed };
    }
  }

  function runCpp(code, stdin = "", timeout = 4000) {
    return new Promise((resolve) => {
      const startTs = performance.now();
      let prepared;
      try {
        prepared = prepCpp(code);
      } catch (err) {
        const msg = String(err.message || err);
        resolve({ ok: false, compile_error: true, stdout: "", stderr: msg, error: msg, diagnostic: "", timed_out: false, exit_code: 1, time_ms: 0 });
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
      const fallback = () => finish(localRunCpp(prepared, stdin, startTs));
      if (location.protocol === "file:" || typeof Worker !== "function") {
        fallback();
        return;
      }
      try {
        worker = new Worker("/js/cpp-worker.js");
      } catch {
        fallback();
        return;
      }
      const timer = setTimeout(() => {
        finish({
          ok: false, compile_error: false, stdout: "",
          stderr: "زمان اجرای برنامه بیش از حد مجاز بود (حلقه‌ی بی‌پایان؟).",
          error: "محدودیت زمان اجرا", diagnostic: "", timed_out: true, exit_code: 124,
          time_ms: Math.max(0, Math.round(performance.now() - startTs)),
        });
      }, timeout + 400);
      worker.onmessage = (event) => {
        clearTimeout(timer);
        const data = event.data || {};
        const elapsed = Math.max(0, Math.round(performance.now() - startTs));
        if (data.ok) {
          finish({ ok: true, compile_error: false, stdout: data.stdout || "", stderr: "", error: "", diagnostic: "", timed_out: false, exit_code: 0, time_ms: elapsed });
          return;
        }
        const diag = String(data.diagnostic || data.stderr || data.error || "").slice(0, 2400);
        const ce = isCppCompileError(diag);
        finish({
          ok: false, compile_error: ce, stdout: data.stdout || "",
          stderr: ce ? `خطای کامپایل: ${diag}` : (diag || "اجرای برنامه ناموفق بود."),
          error: data.error || (ce ? "خطای کامپایل" : "اجرای برنامه ناموفق بود."),
          diagnostic: diag, timed_out: false, exit_code: 1, time_ms: elapsed,
        });
      };
      worker.onerror = () => {
        clearTimeout(timer);
        try { worker.terminate(); } catch { /* ignore */ }
        worker = null;
        fallback();
      };
      worker.postMessage({ code: prepared, stdin, timeout });
    });
  }

  // =========================================================================
  // Python Local Runner (Lazy-loads Skulpt from /js/skulpt/ if available)
  // =========================================================================
  let skulptPromise = null;

  function loadScript(src) {
    return new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => resolve(true);
      s.onerror = () => reject(new Error(`Failed to load ${src}`));
      document.head.appendChild(s);
    });
  }

  function ensureSkulpt() {
    if (typeof window.Sk !== "undefined") return Promise.resolve(true);
    if (skulptPromise) return skulptPromise;
    skulptPromise = (async () => {
      const prefixes = location.protocol === "file:" ? ["vendor/skulpt", "js/skulpt"] : ["/js/skulpt"];
      for (const prefix of prefixes) {
        try {
          await loadScript(`${prefix}/skulpt.min.js`);
          await loadScript(`${prefix}/skulpt-stdlib.js`);
          if (typeof window.Sk !== "undefined") return true;
        } catch { /* try next */ }
      }
      skulptPromise = null;
      return false;
    })();
    return skulptPromise;
  }

  const PY_PREAMBLE = [
    "import sys as _sy",
    "_L=__STDIN_LINES__",
    "_P=[0]",
    "class EOFError(Exception):",
    "    pass",
    "def input(p=''):",
    "    if _P[0]>=len(_L):",
    "        raise EOFError('EOF when reading a line')",
    "    _P[0]+=1",
    "    return _L[_P[0]-1]",
    "class _In:",
    "    def readline(self):",
    "        if _P[0]>=len(_L): return ''",
    "        _P[0]+=1",
    "        return _L[_P[0]-1]+'\\n'",
    "    def read(self):",
    "        r='\\n'.join(_L[_P[0]:])+'\\n'",
    "        _P[0]=len(_L)",
    "        return r",
    "    def readlines(self):",
    "        r=[x+'\\n' for x in _L[_P[0]:]]",
    "        _P[0]=len(_L)",
    "        return r",
    "    def __iter__(self): return iter(self.readlines())",
    "try: _sy.stdin=_In()",
    "except Exception: pass",
    "",
  ].join("\n");
  const PY_OFFSET = PY_PREAMBLE.split("\n").length - 1;

  async function runPython(code, stdin = "") {
    const startTs = performance.now();
    const okLoaded = await ensureSkulpt();
    if (!okLoaded || typeof window.Sk === "undefined") {
      return {
        ok: false, compile_error: false, stdout: "",
        stderr: "موتور اجرای Python (Skulpt) روی سرور در مسیر /js/skulpt/ یافت نشد. برای فعال‌سازی اجرای پایتون، پوشه‌ی Codino/vendor/skulpt را داخل Codino/js/skulpt کپی کنید یا زبان C++ را انتخاب کنید.",
        timed_out: false, exit_code: 1, time_ms: 0,
      };
    }
    return new Promise((resolve) => {
      let stdout = "";
      let settled = false;
      const done = (res) => {
        if (settled) return;
        settled = true;
        resolve({ time_ms: Math.max(0, Math.round(performance.now() - startTs)), ...res });
      };
      const lines = String(stdin ?? "").split("\n");
      const fullCode = PY_PREAMBLE.replace("__STDIN_LINES__", JSON.stringify(lines)) + String(code ?? "");
      try {
        window.Sk.configure({
          output(chunk) {
            stdout += chunk;
            if (stdout.length > 50000) throw new Error("خروجی برنامه بیش از حد مجاز است.");
          },
          __future__: window.Sk.python3,
          execLimit: 400000,
        });
        window.Sk.misceval.asyncToPromise(() => window.Sk.importMainWithBody("<stdin>", false, fullCode, true)).then(
          () => done({ ok: true, compile_error: false, stdout, stderr: "", timed_out: false, exit_code: 0 }),
          (err) => {
            const name = err?.tp$name || "Error";
            let msg = "";
            try {
              const a0 = err?.args?.v?.[0];
              msg = a0 && typeof a0 === "object" && "v" in a0 ? a0.v : (a0 ?? "");
              if (msg && typeof msg === "object" && "v" in msg) msg = msg.v;
              msg = String(msg ?? "");
              const ln = err?.traceback?.[0]?.lineno;
              if (ln && ln > PY_OFFSET) msg += ` (خط ${ln - PY_OFFSET})`;
            } catch { msg = String(err); }
            if (name === "TimeLimitError") {
              done({ ok: false, compile_error: false, stdout, stderr: "زمان اجرای برنامه بیش از حد مجاز بود (حلقه‌ی بی‌پایان؟).", timed_out: true, exit_code: 124 });
              return;
            }
            done({
              ok: false,
              compile_error: name === "SyntaxError" || name === "IndentationError" || name === "TabError",
              stdout,
              stderr: `${name}: ${msg}`,
              timed_out: false,
              exit_code: 1,
            });
          }
        );
      } catch (err) {
        done({ ok: false, compile_error: false, stdout, stderr: String(err?.message || err), timed_out: false, exit_code: 1 });
      }
    });
  }

  function runCode(lang, code, stdin = "") {
    return lang === "py" ? runPython(code, stdin) : runCpp(code, stdin);
  }

  function normOutput(s) {
    return String(s ?? "")
      .replace(/\r\n/g, "\n").replace(/\r/g, "\n")
      .split("\n").map((l) => l.replace(/[ \t]+$/g, "")).join("\n")
      .replace(/^\n+|\n+$/g, "");
  }

  function compareOutput(actual, expected, checker = "exact") {
    if (checker === "float") {
      const a = normOutput(actual).split(/\s+/).filter(Boolean);
      const b = normOutput(expected).split(/\s+/).filter(Boolean);
      if (a.length !== b.length) return false;
      for (let i = 0; i < a.length; i += 1) {
        if (a[i] === b[i]) continue;
        const na = Number(a[i]);
        const nb = Number(b[i]);
        if (!Number.isFinite(na) || !Number.isFinite(nb) || Math.abs(na - nb) > 1e-6 * Math.max(1, Math.abs(nb))) return false;
      }
      return true;
    }
    return normOutput(actual) === normOutput(expected);
  }

  async function judgeLocal(problem, lang, code, tests) {
    if (!Array.isArray(tests) || !tests.length) {
      throw new Error("تست‌های این تمرین در دسترس نیست.");
    }
    const results = [];
    let totalTime = 0;
    let verdict = "accepted";
    for (let i = 0; i < tests.length; i += 1) {
      const t = tests[i];
      if (totalTime > 12000) {
        results.push({ index: i, status: "skipped", time_ms: 0, sample: Boolean(t.sample) });
        continue;
      }
      const r = await runCode(lang, code, t.input || "");
      totalTime += r.time_ms || 0;
      if (r.compile_error) {
        return {
          verdict: "compile_error",
          compile_error: true,
          compile_message: r.stderr || "کد شما کامپایل نشد.",
          passed: 0,
          total: tests.length,
          time_ms: totalTime,
          results: [],
          message: "کد شما کامپایل نشد. پیام خطا را بررسی کنید.",
        };
      }
      let st = "accepted";
      if (r.timed_out) st = "time_limit";
      else if (!r.ok) st = "runtime_error";
      else if (!compareOutput(r.stdout, t.output, problem.checker || "exact")) st = "wrong_answer";
      if (st !== "accepted" && verdict === "accepted") verdict = st;

      const row = { index: i, status: st, time_ms: r.time_ms || 0, sample: Boolean(t.sample) };
      if (t.sample) {
        row.input = t.input;
        row.expected = t.output;
        row.actual = normOutput(r.stdout);
      }
      if (st === "runtime_error" || st === "time_limit") row.stderr = String(r.stderr || "").slice(0, 4000);
      results.push(row);
      if (st === "time_limit") {
        for (let j = i + 1; j < tests.length; j += 1) {
          results.push({ index: j, status: "skipped", time_ms: 0, sample: Boolean(tests[j].sample) });
        }
        break;
      }
    }
    const passed = results.filter((r) => r.status === "accepted").length;
    const messages = {
      accepted: "همه‌ی تست‌ها با موفقیت پاس شدند.",
      wrong_answer: "پاسخ برخی تست‌ها با خروجی مورد انتظار متفاوت است.",
      runtime_error: "برنامه در زمان اجرا با خطا متوقف شد.",
      time_limit: "زمان اجرای برنامه بیش از حد مجاز بود.",
      compile_error: "کد کامپایل نشد.",
    };
    return {
      verdict,
      compile_error: false,
      compile_message: "",
      passed,
      total: tests.length,
      time_ms: totalTime,
      results,
      message: messages[verdict] || "ارزیابی انجام شد.",
    };
  }

  window.CodinoCode = {
    mountEditor,
    highlightCode,
    highlightCpp: (s) => highlightCode(s, "cpp"),
    highlightData,
    attachDataHighlighter,
    runCpp,
    runPython,
    runCode,
    judgeLocal,
    prepCpp,
  };
})();
