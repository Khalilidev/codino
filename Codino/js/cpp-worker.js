// Runs C++ with JSCPP inside a disposable classic worker (relative import keeps file:///subfolder builds portable).
importScripts("jscpp.js");

self.onmessage = function (event) {
  const job = event.data || {};
  const stdin = String(job.stdin || "");
  let stdout = "";
  try {
    if (String(job.code || "").length > 24000 || stdin.length > 8000) {
      throw new Error("متن برنامه یا ورودی بیش از حد طولانی است.");
    }
    const exit = JSCPP.run(job.code, stdin.endsWith("\n") ? stdin : `${stdin}\n`, {
      stdio: {
        write(chunk) {
          stdout += chunk;
          if (stdout.length > 20000) throw new Error("حجم خروجی بیش از حد مجاز است.");
        },
      },
      maxTimeout: job.timeout || 3500,
    });
    if (exit) throw new Error(`Exit code: ${exit}`);
    self.postMessage({ ok: true, stdout, error: "", diagnostic: "" });
  } catch (err) {
    self.postMessage({
      ok: false,
      stdout,
      error: "اجرای برنامه ناموفق بود.",
      diagnostic: String((err && err.message) || err).slice(0, 1800),
    });
  }
};
