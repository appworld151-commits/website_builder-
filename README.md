# App World Sorix

An AI-assisted website builder with a responsive web dashboard, a companion mobile app, and a FastAPI backend.

## Phase 1 foundation
- Web dashboard: Next.js App Router, React, TypeScript and Tailwind CSS.
- Mobile starter: Expo + React Native.
- API: FastAPI with health and API-info endpoints.
- Shared schemas: JSON document types for websites and pages.
- PostgreSQL configuration baseline; persistent authentication and project storage are planned for a later phase.

## Run locally

### Backend
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Web
```bash
cd apps/web
npm install
npm run dev
```

### Mobile
```bash
cd apps/mobile
npm install
npx expo start
```

Copy `.env.example` to a local `.env`. Never commit secrets. Add `GEMINI_API_KEY` only to the backend environment (for Railway, use service Variables); never expose it in browser or mobile bundles.

The backend reads `GEMINI_MODEL` when provided and defaults to `gemini-2.5-flash`. Configure `CORS_ORIGINS` for additional frontend origins and use `NEXT_PUBLIC_API_URL` only for the public backend URL.

The AI API provides website generation at `POST /api/ai/generate` and text improvement at `POST /api/ai/improve`.

See [Phase 1 scope](docs/PHASE-1.md).
