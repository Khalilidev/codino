# Codino

**Codino** — an interactive Persian platform for learning programming fundamentals, with lessons, exercises, a graphical flowchart workshop, and AI-generated HTML questions reviewed by an admin.

> The interface and learning content are in Persian (RTL). The static site runs entirely in the browser; AI question generation optionally calls the local FastAPI service in `codino-ai/`.

## What's inside

| Folder / file | What it is | How to use |
|---|---|---|
| [`Codino/`](./Codino) | Self-contained static learning site | Open `Codino/index.html` in a browser |
| [`codino-standalone.html`](./codino-standalone.html) | The whole site in a single file | Double-click it |
| [`codino-ai/`](./codino-ai) | FastAPI question-generation service used by the admin panel | Run `codino-ai/run.bat` (optional) |

## Features

- **11 chapters** covering programming fundamentals, from flowcharts to data structures
- **94 coding exercises** plus a **6-exercise graphical flowchart workshop**
- Persian RTL interface with light/dark themes and a friendly mascot guide
- **Code execution and automatic judging inside the browser** — Python via Skulpt, C++ via JSCPP
- **VS Code style editor**: syntax colours, line numbers, smart Tab/Shift+Tab, auto indent, auto-closing brackets, word suggestions (Enter/Tab or Ctrl+Space) and status bar
- Coloured sample input/output, stdin box and program output
- Flowchart editor with rule-based evaluation and attempt history
- Progress, bookmarks and drafts are kept in the browser
- **AI question generation in the admin panel**: a five-agent FastAPI pipeline writes complete interactive HTML questions from a prompt, question count, difficulty and topic; approved questions appear in the student problem bank
- Generated HTML runs inside a sandboxed iframe, follows the site theme, and falls back to a fully local generator when the service is offline

> C++ in the browser covers the basics: STL containers, `string`, `struct`, references and `new` are limited. Every exercise can also be solved in Python.

## Quick start

### 1. Open the static site

No installation, build step or server is needed:

```powershell
start Codino/index.html
```

Or simply double-click `Codino/index.html`.

### 2. Run the question-generation service (optional)

Python 3.11+ is required.

```powershell
cd codino-ai
.\run.bat
```

Or manually:

```powershell
cd codino-ai
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# edit .env: API_KEY, BASE_URL and the four model names
uvicorn app.main:app --port 8000
```

The panel connects to <http://127.0.0.1:8000/v1/questions> by default and shows the service status. If the service is not running, the panel keeps working with the offline generator built into the site.

Interactive API docs: <http://127.0.0.1:8000/docs>

## Admin panel

Open `#/admin` and enter the panel password (default: `codino-admin`). From there you can write a prompt, set the number of questions, difficulty and topic, preview the generated HTML, and publish approved questions into «سؤال‌های هوش مصنوعی» in the problem bank.

> In the static build, generated questions are stored in that browser's `localStorage`; other visitors do not see them. The password is also checked in the browser, so it prevents casual access rather than protecting sensitive data.

## Project structure

```text
.
├── Codino/                  # static site (open index.html)
│   ├── index.html
│   ├── css/app.css
│   ├── js/app.js
│   ├── js/data.js
│   ├── vendor/skulpt/       # Python interpreter (offline judge)
│   └── assets/fonts/
├── codino-standalone.html   # single-file version of the same site
├── codino-ai/               # FastAPI question-generation service
│   ├── ai/                  # five-agent pipeline + HTML template
│   ├── app/                 # FastAPI app and schemas
│   ├── data/html_files/     # generated HTML output
│   ├── run.bat
│   ├── Dockerfile
│   └── README.md
├── LICENSE
└── vercel.json
```

## Security

- The model API key stays server-side only, in `codino-ai/.env`.
- `codino-ai/.env` is git-ignored; use `.env.example` as a template.
- The static site never stores or exposes an API key.
- Set `CODINO_QUESTION_TOKEN` to require a bearer token from the panel, and narrow `CODINO_CORS_ORIGINS` if needed.
- The admin panel is password-gated. The offline build checks that password in the browser only, so it prevents casual access, not a determined attacker.

## License

MIT — see [`LICENSE`](./LICENSE).

## Author

Designed and developed by **Narges Eydani** (نرگس عیدانی).

<div dir="rtl">

### درباره‌ی Codino

کدینو یک مسیر یادگیری فارسی برای برنامه‌نویسی، از فلوچارت تا ساختمان داده است: درس‌نامه، تمرین، کارگاه فلوچارت گرافیکی و اجرای واقعی کد در مرورگر. پیشرفت هم در همان مرورگر ذخیره می‌شود.

</div>
