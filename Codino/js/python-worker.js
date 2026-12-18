importScripts("/vendor/skulpt/skulpt.min.js","/vendor/skulpt/skulpt-stdlib.js");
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
    const okLoaded = true;
    if (!okLoaded || typeof self.Sk === "undefined") {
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
        self.Sk.configure({
          output(chunk) {
            stdout += chunk;
            if (stdout.length > 50000) throw new Error("خروجی برنامه بیش از حد مجاز است.");
          },
          __future__: self.Sk.python3,
          execLimit: 400000,
        });
        self.Sk.misceval.asyncToPromise(() => self.Sk.importMainWithBody("<stdin>", false, fullCode, true)).then(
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


self.onmessage=async e=>self.postMessage(await runPython(e.data.code,e.data.stdin));
