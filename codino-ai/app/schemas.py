"""Request and response models for the question-generation API."""
from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, Field

DifficultyLevel = Literal["easy", "medium", "hard"]


class GenerateRequest(BaseModel):
    """Form values sent by the Codino admin panel."""

    prompt: str = Field(min_length=10, max_length=4000)
    count: int = Field(default=1, ge=1, le=5)
    difficulty: DifficultyLevel = "medium"
    topic: str = Field(default="", max_length=120)


class GeneratedQuestion(BaseModel):
    """A single standalone HTML question ready for admin review."""

    id: str
    title: str
    html: str
    difficulty: DifficultyLevel
    topic: str = ""
    tags: list[str] = Field(default_factory=list)
    topics: list[str] = Field(default_factory=list)
    points: int = 20
    filename: str | None = None
    created_at: str | None = None


class GenerateResponse(BaseModel):
    """Response consumed by the admin panel."""

    questions: list[GeneratedQuestion]
    count: int
    source: str = "codino-ai"


class HealthResponse(BaseModel):
    """Lightweight service status."""

    status: str = "ok"
    service: str = "codino-ai"
    configured: bool
    max_questions: int
