# Phase 1 — Foundation

## Delivered
- Existing responsive dashboard foundation and dark/light theme toggle.
- Next.js App Router project structure.
- FastAPI service with `/api/health`, `/api/v1`, and root information endpoint.
- Expo / React Native companion starter.
- Shared JSON document contract for websites and pages.
- Environment-variable template and setup documentation.

## Deliberately deferred
Real authentication, database migrations and persistence, AI website generation, the drag-and-drop canvas, asset uploads, publishing, billing, and analytics. These must be implemented and tested in later phases before being presented as working features.

## Security baseline
Secrets belong in server-side environment variables. Do not expose Gemini credentials to client code. Validate AI-produced page documents against the shared schema and render only supported components; never execute arbitrary model-generated JavaScript.
