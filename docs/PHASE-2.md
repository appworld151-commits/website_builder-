# Phase 2 — Gemini AI Website Builder

## Delivered in this phase
- FastAPI `POST /api/ai/generate` endpoint accepts a website brief and requested content language.
- Gemini is called server-side using `GEMINI_API_KEY` and `GEMINI_MODEL` (defaults to `gemini-3.5-flash-lite`).
- Model output is validated into a small structured website document: title, description, and supported section types.
- Dashboard AI Website screen sends the brief to the backend and renders a safe content preview. It does not execute model-generated HTML or JavaScript.
- Added the official Google Gen AI Python SDK dependency.

## Railway backend variables
Set these on the **backend service**:
- `GEMINI_API_KEY`: your Gemini API key (secret; never commit it).
- `CORS_ORIGINS`: the deployed web app origin, plus `http://localhost:3000` if needed for local development.
- `GEMINI_MODEL`: optional; defaults to `gemini-3.5-flash-lite`.

## Web variable
Set `NEXT_PUBLIC_API_URL` on the web service to the public base URL of the FastAPI backend, without a trailing slash. The browser calls `/api/ai/generate` on that base URL.

## Deploy and verify
1. Redeploy the backend after installing updated `requirements.txt`.
2. Verify `https://YOUR-BACKEND/api/health` returns `{"status":"ok"...}`.
3. Set `NEXT_PUBLIC_API_URL` on the web service and redeploy it.
4. Open AI Website in the dashboard and generate a short test brief.

## Known scope limits
This phase creates a structured content plan and preview, not a fully styled production website. Drag-and-drop editing, saving projects, image assets, authentication, and publishing remain later phases. Gemini quota, model availability, and API-key permissions are controlled by Google.
