"""Request and response models for the question-generation API."""
from __future__ import annotations

from typing import Literal

from pydantic import AliasChoices, BaseModel, Field

DifficultyLevel = Literal["easy", "medium", "hard"]


class GenerateRequest(BaseModel):
    """Single natural-language flowchart query sent by the Codino admin panel."""

    query: str = Field(
        min_length=5,
        max_length=2000,
        validation_alias=AliasChoices("query", "prompt"),
    )


class GeneratedQuestion(BaseModel):
    """A single standalone HTML flowchart question ready for admin review."""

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
