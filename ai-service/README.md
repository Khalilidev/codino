# Codino

**Codino** — an interactive Persian platform for learning programming fundamentals, with lessons, exercises, a graphical flowchart workshop, and an optional AI teaching assistant.

> The interface and learning content are in Persian (RTL). The project is split into a self-contained static site and a standalone AI service.

## What's inside

| Folder | What it is | How to use |
|---|---|---|
| [`Codino/`](./Codino) | Self-contained static learning site | Open `Codino/index.html` in a browser |
| [`codino-ai/`](./codino-ai) | Standalone FastAPI AI service | Run locally or deploy to Render / Railway |

## Features

- **11 chapters** covering programming fundamentals, from flowcharts to data structures
- **94 coding exercises** plus a **6-exercise graphical flowchart workshop**
- Persian RTL interface with light/dark themes and a friendly mascot guide
- Flowchart editor with rule-based evaluation and attempt history
- Progress, bookmarks and drafts saved locally in the browser — no account required for the static build
- Optional AI backend with four modes: `chat`, `hint`, `review` and `debug`
- OpenAI-compatible provider, configurable rate limits, CORS and optional client token

## Quick start

### 1. Open the static site

No installation, build step or server is needed:

```powershell
start Codino/index.html
```

Or simply double-click `Codino/index.html`.

### 2. Run the AI backend (optional)

```powershell
cd codino-ai
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
copy .env.example .env
# edit .env and set CODINO_AI_API_KEY and CODINO_AI_MODEL
uvicorn app.main:app --reload --port 8000
```

Interactive API docs: <http://127.0.0.1:8000/docs>

## Project structure

```text
.
├── Codino/                  # static site (open index.html)
│   ├── index.html
│   ├── css/app.css
│   ├── js/app.js
│   ├── js/data.js
│   └── assets/fonts/
└── codino-ai/               # standalone FastAPI AI service
    ├── app/
    ├── examples/
    ├── tests/
    ├── Dockerfile
    ├── render.yaml
    └── README.md
```

## Deploying the site (GitHub Pages)

The site lives in the `Codino/` folder. To publish it with GitHub Pages, either:

1. copy the contents of `Codino/` into the repository root (or a `docs/` folder) and set
   **Settings → Pages → Deploy from a branch → `main` / `(root or /docs)`**, or
2. add a GitHub Actions workflow that publishes `Codino/`.

The build uses relative asset paths, so it works on a project page such as
`https://<username>.github.io/codino/`.

## Deploying the AI service

The service is ready for Render, Railway, Fly.io or any Docker host:

- Use `codino-ai/render.yaml` on Render, or `codino-ai/Dockerfile` elsewhere.
- Set `CODINO_AI_API_KEY`, `CODINO_AI_MODEL` and `CODINO_CORS_ORIGINS` in the host environment.
- Never commit `.env` or the model key.

## Security

- The model API key stays server-side only.
- `codino-ai/.env` is git-ignored; use `.env.example` as a template.
- The static site never stores or exposes an API key.

## Status

- **Static site:** ready — lessons, exercises and the flowchart workshop work offline.
- **AI service:** ready — tested API, Dockerfile, Render config and CI.
- **Integration:** the frontend client is provided in `codino-ai/examples/ai-client.js`; wiring it into the site UI is the next step.

## License

MIT — see [`codino-ai/LICENSE`](./codino-ai/LICENSE).

## Author

<div dir="rtl">

### درباره‌ی Codino

کدینو یک مسیر یادگیری فارسی برای مبانی برنامه‌نویسی است: ۱۱ فصل درس‌نامه، تمرین، کارگاه فلوچارت گرافیکی و یک سرویس هوش مصنوعی مستقل. سایت بدون نصب و سرور اجرا می‌شود و پیشرفت در همان مرورگر ذخیره می‌ماند.

</div>
