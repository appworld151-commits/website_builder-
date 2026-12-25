import json
import logging
from typing import Literal

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from google import genai
from google.genai import types

from app.core.config import settings

router = APIRouter()
logger = logging.getLogger(__name__)

class GenerateRequest(BaseModel):
    prompt: str = Field(min_length=10, max_length=3000)
    language: str = Field(default="English", max_length=40)

class WebsiteSection(BaseModel):
    type: Literal["hero", "features", "about", "contact", "footer"]
    heading: str = Field(max_length=120)
    body: str = Field(max_length=600)
    button_text: str | None = Field(default=None, max_length=40)

class GeneratedWebsite(BaseModel):
    title: str = Field(max_length=100)
    description: str = Field(max_length=240)
    sections: list[WebsiteSection] = Field(min_length=2, max_length=8)

@router.get("/health", tags=["System"])
async def health():
    return {"status": "ok", "service": "app-world-sorix-api", "phase": 2}

@router.get("/v1", tags=["System"])
async def api_info():
    return {"name": "App World Sorix", "version": "0.2.0", "available": ["health", "ai/generate"]}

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
        client = genai.Client(api_key=settings.gemini_api_key)
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=instruction,
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=GeneratedWebsite,
                temperature=0.7,
            ),
        )
        if not response.text:
            raise ValueError("Gemini returned an empty response")
        data = json.loads(response.text)
        return GeneratedWebsite.model_validate(data)
    except Exception as exc:
        logger.exception("Gemini website generation failed")
        raise HTTPException(status_code=502, detail="AI generation failed. Check the Gemini model, API key, and quota, then try again.") from exc
