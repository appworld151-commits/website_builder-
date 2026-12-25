# App World Sorix

A no-code website builder foundation with AI-assisted generation and visual editing planned.

## Stack
- Web: Next.js App Router, React, TypeScript, Tailwind CSS
- Mobile: Expo + React Native
- API: FastAPI
- Database: PostgreSQL (Phase 1 foundation)
- AI provider: Gemini (integration in a later phase)

## Repository layout
- `apps/web`: web dashboard
- `apps/mobile`: Expo mobile app starter
- `backend`: FastAPI service
- `shared/schemas`: shared project schema notes

## Local development

### Web
```bash
cd apps/web
npm install
npm run dev
```

### API
```bash
cd backend
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

### Mobile
```bash
cd apps/mobile
npm install
npx expo start
```

Copy `.env.example` to the relevant app environment files and fill in secrets locally. Never commit API keys.
