from fastapi import APIRouter

router = APIRouter()

@router.get("/health", tags=["System"])
async def health():
    return {
        "status": "ok",
        "service": "app-world-sorix-api",
        "phase": 1,
    }

@router.get("/v1", tags=["System"])
async def api_info():
    return {
        "name": "App World Sorix",
        "description": "Website builder API",
        "version": "0.1.0",
        "available": ["health"],
        "planned": ["authentication", "projects", "pages", "assets", "ai-generation", "publishing"],
    }
