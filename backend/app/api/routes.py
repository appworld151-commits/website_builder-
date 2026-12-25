import asyncio
import json
import logging
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field, field_validator, model_validator
from google import genai
from google.genai import types

from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=10, max_length=3000)
    language: str = Field(default="English", max_length=40)

    @field_validator("prompt")
    @classmethod
    def prompt_must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 10:
            raise ValueError("Prompt must contain at least 10 characters.")
        return cleaned

    @field_validator("language")
    @classmethod
    def language_must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Language is required.")
        return cleaned

class WebsiteSection(BaseModel):
    type: Literal["hero", "features", "about", "contact", "footer"]
    heading: str = Field(max_length=120)
    body: str = Field(max_length=600)
    button_text: str | None = Field(default=None, max_length=40)

class GeneratedWebsite(BaseModel):
    title: str = Field(max_length=100)
    description: str = Field(max_length=240)
    sections: list[WebsiteSection] = Field(min_length=2, max_length=8)


class ImproveRequest(BaseModel):
    text: str = Field(min_length=1, max_length=5000)
    instruction: str = Field(min_length=3, max_length=500)
    language: str = Field(default="English", max_length=40)

    @field_validator("text")
    @classmethod
    def text_must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Text is required.")
        return cleaned

    @field_validator("instruction")
    @classmethod
    def instruction_must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 3:
            raise ValueError("Instruction must contain at least 3 characters.")
        return cleaned

    @field_validator("language")
    @classmethod
    def improve_language_must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Language is required.")
        return cleaned


class ImprovedText(BaseModel):
    text: str = Field(min_length=1, max_length=5000)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=12000)

    @field_validator("content")
    @classmethod
    def content_must_not_be_blank(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message content cannot be blank.")
        return cleaned


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=30)
    language: Literal["English", "Sorani Kurdish", "Arabic"] = "English"

    @model_validator(mode="after")
    def validate_conversation(self):
        if self.messages[-1].role != "user":
            raise ValueError("The final conversation message must be from the user.")
        if sum(len(message.content) for message in self.messages) > 30000:
            raise ValueError("Conversation context is too long. Start a new chat or shorten the messages.")
        return self


class ChatResponse(BaseModel):
    message: str = Field(min_length=1, max_length=30000)


@router.get("/health", tags=["System"])
async def health():
    return {
        "status": "ok",
        "service": "app-world-sorix-api",
        "phase": 3,
        "gemini_configured": bool(settings.gemini_api_key),
    }

@router.get("/v1", tags=["System"])
async def api_info():
    return {"name": "App World Sorix", "version": "0.4.0", "available": ["health", "ai/chat", "ai/generate", "ai/improve"]}


@router.post("/ai/chat", response_model=ChatResponse, tags=["AI Assistant"])
async def chat(request: ChatRequest):
    if not settings.gemini_api_key:
        raise HTTPException(
            status_code=503,
            detail="Gemini is not configured. Add GEMINI_API_KEY to the backend service variables.",
        )

    contents = [
        types.Content(
            role="model" if message.role == "assistant" else "user",
            parts=[types.Part.from_text(text=message.content)],
        )
        for message in request.messages
    ]
    system_instruction = (
        "You are Sorix, the helpful AI assistant inside App World Sorix. "
        "Answer the user's actual question directly and accurately. You can explain topics, "
        "translate, summarize, tutor, brainstorm, and write, explain, debug, or revise code. "
        "For follow-up messages, use the conversation history. Never claim to run code or access "
        "information you do not have. Format code clearly using Markdown fenced code blocks. "
        f"Respond in {request.language}, unless the user explicitly requests another language."
    )

    try:
        def generate() -> str:
            client = genai.Client(api_key=settings.gemini_api_key)
            response = client.models.generate_content(
                model=settings.gemini_model,
                contents=contents,
                config=types.GenerateContentConfig(
                    system_instruction=system_instruction,
                    max_output_tokens=8192,
                ),
            )
            return response.text or ""

        answer = await asyncio.to_thread(generate)
        if not answer.strip():
            raise ValueError("Gemini returned an empty response")
        return ChatResponse(message=answer.strip())
    except Exception as exc:
        logger.warning("Gemini chat request failed (%s)", type(exc).__name__)
        status, detail = gemini_error_response(exc)
        raise HTTPException(status_code=status, detail=detail) from None

@router.post("/ai/generate", response_model=GeneratedWebsite, tags=["AI Builder"])
async def generate_website(request: GenerateRequest):
    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail="Gemini is not configured. Add GEMINI_API_KEY to the backend service variables.")
    instruction = (
        "Create a concise website content plan from the user brief. "
        "Return valid JSON matching the schema only. Use section types from hero, features, about, contact, footer. "
        "Include one hero section and useful sections. Do not return HTML, CSS, JavaScript, scripts, or external URLs. "
        f"Write all visible content in {request.language}. User brief: {request.prompt}"
    )
    try:
        def generate() -> str:
            client = genai.Client(api_key=settings.gemini_api_key)
            response = client.models.generate_content(
                model=settings.gemini_model,
                contents=instruction,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=GeneratedWebsite,
                ),
            )
            return response.text or ""

        text = await asyncio.to_thread(generate)
        if not text:
            raise ValueError("Gemini returned an empty response")
        data = json.loads(text)
        return GeneratedWebsite.model_validate(data)
    except HTTPException:
        raise
    except Exception as exc:
        logger.warning("Gemini website generation failed (%s)", type(exc).__name__)
        status, detail = gemini_error_response(exc)
        raise HTTPException(status_code=status, detail=detail) from None


def gemini_error_response(exc: Exception) -> tuple[int, str]:
    status_code = getattr(exc, "status_code", None)
    name = type(exc).__name__.lower()
    message = str(exc).lower()
    if status_code == 429 or "429" in message or "resource_exhausted" in message or "rate" in name:
        return 429, "Gemini rate limit reached. Wait a moment and try again."
    if status_code in (401, 403) or "api key" in message or "permission" in message:
        return 503, "Gemini credentials are unavailable or invalid. Check the backend GEMINI_API_KEY setting."
    if status_code == 404 or "not found" in message or "model" in message:
        return 503, "The configured Gemini model is unavailable. Check GEMINI_MODEL in the backend environment."
    if status_code in (400, 422):
        return 400, "Gemini could not process this request. Shorten or clarify the prompt and try again."
    return 502, "The AI service is temporarily unavailable. Try again shortly."


@router.post("/ai/improve", response_model=ImprovedText, tags=["AI Builder"])
async def improve_text(request: ImproveRequest):
    if not settings.gemini_api_key:
        raise HTTPException(status_code=503, detail="Gemini is not configured. Add GEMINI_API_KEY to the backend service variables.")
    instruction = (
        "Improve the supplied text according to the instruction. "
        f"Write the result in {request.language}. "
        "Preserve the original meaning and do not add commentary or markdown unless requested. "
        f"Instruction: {request.instruction}\nText: {request.text}"
    )
    try:
        def improve() -> str:
            client = genai.Client(api_key=settings.gemini_api_key)
            response = client.models.generate_content(
                model=settings.gemini_model,
                contents=instruction,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=ImprovedText,
                ),
            )
            return response.text or ""

        text = await asyncio.to_thread(improve)
        if not text:
            raise ValueError("Gemini returned an empty response")
        data = json.loads(text)
        return ImprovedText.model_validate(data)
    except HTTPException:
        raise
    except Exception as exc:
        logger.warning("Gemini text improvement failed (%s)", type(exc).__name__)
        status, detail = gemini_error_response(exc)
        raise HTTPException(status_code=status, detail=detail) from None
