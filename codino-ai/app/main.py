"""Codino question-generation FastAPI service.

Wraps the five-agent HTML pipeline in ``ai/html_generator.py`` so the admin
panel can request one or more HTML questions with a single HTTP call:

    POST /v1/questions
    { "prompt": "...", "count": 2, "difficulty": "medium", "topic": "آرایه" }

The model key stays on this server; the static site never sees it.
"""
from __future__ import annotations

import hmac
import logging
import os
import sys
from pathlib import Path

import uvicorn
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse

SERVICE_ROOT = Path(__file__).resolve().parent.parent
AI_DIR = SERVICE_ROOT / "ai"
HTML_DIR = SERVICE_ROOT / "data" / "html_files"
sys.path.insert(0, str(AI_DIR))

# Load the service .env regardless of the current working directory, so
# ``uvicorn app.main:app`` also works when launched from a parent folder.
load_dotenv(SERVICE_ROOT / ".env")

from html_generator import generate_html_questions_async  # noqa: E402

from . import __version__  # noqa: E402
from .schemas import (  # noqa: E402
    GenerateRequest,
    GenerateResponse,
    GeneratedQuestion,
    HealthResponse,
)

logger = logging.getLogger("codino_questions")
logging.basicConfig(
    level=os.getenv("LOG_LEVEL", "INFO").upper(),
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)

POINTS = {"easy": 10, "medium": 20, "hard": 30}
MAX_QUESTIONS = max(1, min(5, int(os.getenv("CODINO_MAX_QUESTIONS", "5") or 5)))
TOKEN = (os.getenv("CODINO_QUESTION_TOKEN") or "").strip()

app = FastAPI(
    title="Codino Question API",
    version=__version__,
    description="سرویس تولید سؤال HTML برای پنل مدیریت Codino.",
    docs_url="/docs",
    redoc_url=None,
)

_origins = [item.strip() for item in os.getenv("CODINO_CORS_ORIGINS", "*").split(",") if item.strip()]
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins or ["*"],
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Content-Length"],
    max_age=600,
    allow_private_network=True,
)


def _configured() -> bool:
    """True when the model connection settings are present."""
    return bool(
        (os.getenv("API_KEY") or "").strip()
        and (os.getenv("BASE_URL") or "").strip()
        and (os.getenv("QUESTION_GENERATOR_MODEL") or "").strip()
        and (os.getenv("QUESTION_VALIDATOR_MODEL") or "").strip()
    )


def _check_token(request: Request) -> None:
    if not TOKEN:
        return
    supplied = request.headers.get("X-Codino-Token", "")
    auth = request.headers.get("Authorization", "")
    if auth.lower().startswith("bearer "):
        supplied = auth[7:].strip() or supplied
    if not supplied or not hmac.compare_digest(supplied, TOKEN):
        raise HTTPException(status_code=401, detail="توکن دسترسی سرویس درست نیست.")


@app.get("/", tags=["meta"])
async def root() -> dict[str, object]:
    return {
        "name": "Codino Question API",
        "version": __version__,
        "endpoint": "POST /v1/questions",
        "docs": "/docs",
        "health": "/health",
    }


@app.get("/health", response_model=HealthResponse, tags=["meta"])
async def health() -> HealthResponse:
    return HealthResponse(
        configured=_configured(),
        max_questions=MAX_QUESTIONS,
    )


@app.post(
    "/v1/questions",
    response_model=GenerateResponse,
    tags=["questions"],
    summary="تولید سؤال HTML برای پنل مدیریت",
)
async def create_questions(payload: GenerateRequest, request: Request) -> GenerateResponse:
    _check_token(request)

    if payload.count > MAX_QUESTIONS:
        raise HTTPException(
            status_code=422,
            detail=f"حداکثر {MAX_QUESTIONS} سؤال در هر درخواست مجاز است.",
        )

    logger.info(
        "generate request: count=%s difficulty=%s topic=%r prompt=%r",
        payload.count,
        payload.difficulty,
        payload.topic,
        payload.prompt[:120],
    )

    try:
        items = await generate_html_questions_async(
            prompt=payload.prompt,
            count=payload.count,
            difficulty=payload.difficulty,
            topic=payload.topic,
        )
    except ValueError as exc:
        logger.warning("invalid generation request: %s", exc)
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:  # pragma: no cover - provider/network failures
        logger.exception("question generation failed")
        raise HTTPException(
            status_code=502,
            detail=f"تولید سؤال ناموفق بود: {exc}",
        ) from exc

    questions: list[GeneratedQuestion] = []
    for item in items:
        difficulty = item.get("difficulty") or payload.difficulty
        topic = (item.get("topic") or payload.topic or "").strip()
        tags = [str(tag) for tag in (item.get("tags") or [])][:6]
        topics = [topic] if topic else []
        for tag in tags:
            if tag and tag not in topics:
                topics.append(tag)
        questions.append(
            GeneratedQuestion(
                id=str(item.get("id") or ""),
                title=str(item.get("title") or "سؤال تولیدشده"),
                html=str(item.get("html") or ""),
                difficulty=difficulty if difficulty in POINTS else "medium",
                topic=topic,
                tags=tags,
                topics=topics,
                points=POINTS.get(difficulty, 20),
                filename=item.get("filename"),
                created_at=item.get("created_at"),
            )
        )

    if not questions:
        raise HTTPException(status_code=502, detail="هیچ سؤال معتبری تولید نشد؛ دوباره تلاش کنید.")

    return GenerateResponse(questions=questions, count=len(questions))


@app.get("/v1/questions/files/{filename}", tags=["questions"], summary="دانلود HTML تولیدشده")
async def download_file(filename: str) -> FileResponse:
    safe_name = Path(filename).name
    if safe_name != filename or not safe_name.endswith(".html"):
        raise HTTPException(status_code=400, detail="نام فایل نامعتبر است.")
    path = HTML_DIR / safe_name
    if not path.is_file():
        raise HTTPException(status_code=404, detail="فایل پیدا نشد.")
    return FileResponse(path, media_type="text/html; charset=utf-8", filename=safe_name)


if __name__ == "__main__":  # pragma: no cover
    uvicorn.run(
        "app.main:app",
        host=os.getenv("HOST", "127.0.0.1"),
        port=int(os.getenv("PORT", "8000")),
        reload=False,
    )
