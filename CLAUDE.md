# ContactAI - Claude Development Guide & System Architecture

Welcome to **ContactAI**, the privacy-first, local-native Intelligent Relationship Management (CRM) platform powered by Django REST Framework and React 19.

---

## 1. Quickstart & Operational Commands

### The 1-Command Full-Stack Runner
Launch both the Django REST backend (:8000) and React Vite frontend (:5173) concurrently:
```bash
npm start
```
*(Alias: `npm run dev:all`)*

### Testing & Verification
```bash
# Run backend test suite (23 automated unit & integration tests)
cd backend && .venv/bin/python manage.py test

# Run frontend production build (sub-300ms compile, 0 chunk warnings)
npm run build

# Run code style and syntax linter
npm run lint
```

### Individual Subsystems
```bash
# Backend server only
cd backend && .venv/bin/python manage.py runserver 8000

# Frontend development server only
npm run dev

# Interactive OpenAPI 3 / Swagger Documentation
# Browse to: http://localhost:8000/api/docs/
```

---

## 2. Technical Stack & Architecture

- **Backend Framework:** Django 5.2.19 + Django REST Framework 3.15.2
- **API Documentation:** OpenAPI 3.0 via `drf-spectacular` 0.30.0 (`/api/docs/`, `/api/schema/`)
- **Authentication:** `djangorestframework-simplejwt` 5.5.1 with token refresh & blacklist
- **Database Engine:** Dual-engine architecture:
  - Default: Zero-config local `SQLite3` (`backend/db.sqlite3`)
  - Enterprise: Local `PostgreSQL` via `DB_ENGINE=postgresql` in `backend/.env`
- **Frontend Framework:** React 19.2.6 + Vite 8.0.16
- **Styling & UI:** Tailwind CSS v4.3.0 + Lucide React icons + Recharts
- **Command Palette:** Global keyboard-first modal (`Cmd+K` on Mac / `Ctrl+K` on Win/Linux)
- **Voice Dictation:** Native browser Web Speech API (`webkitSpeechRecognition`)
- **AI Intelligence:** Dual-layer pipeline:
  - Online: Google Gemini 1.5 Flash (`gemini-1.5-flash`) with 6.0s timeout
  - Offline: Heuristic regex fallback parser (`_mock_nlp_parser`) with zero network access

---

## 3. Strict Architectural Rules & Guidelines

1. **Zero-Cloud Data Sovereignty:**
   - Contact records, phone numbers, emails, and sensitive deal notes must NEVER be transmitted to third-party cloud servers or external databases.
   - All contact data resides in the local SQLite/PostgreSQL store.
2. **Multi-Tenant Data Isolation:**
   - Every queryset in Django views and serializers MUST filter strictly by `user=request.user`.
   - Never allow user A to view, edit, search, or delete contacts owned by user B.
3. **Cross-Database Query Compatibility:**
   - Do NOT use PostgreSQL-specific lookups like `tags__contains` on JSONField because it breaks on SQLite.
   - Always use `tags__icontains=tag` string-normalized matching, which functions identically across SQLite and PostgreSQL.
4. **Graceful Offline Degradation:**
   - If `GEMINI_API_KEY` is missing or invalid, or if the client is disconnected from the internet, the AI query endpoint must route to `_mock_nlp_parser`. Never throw 500 error screens.
5. **Route-Level Code Splitting:**
   - All page components in `src/router/AppRouter.jsx` must be dynamically imported via `React.lazy()` with `<Suspense>` fallbacks to maintain initial bundle size under 300KB.

---

## 4. Claude Skills Reference (`.claude/skills/`)

- `crm-contact-ops`: Contact CRUD, filtering, tag operations, vCard 3.0 (`.vcf`) & CSV export.
- `gemini-intent-parser`: Natural language parsing, schema definitions, and offline heuristic fallback.
- `django-backend-dev`: DRF views, models, SimpleJWT authentication, and migration lifecycle.
- `react-frontend-dev`: React 19 components, Tailwind v4 design system, and context state management.
- `test-and-qa-automation`: Running 23/23 tests, Vite production builds, and ESLint checks.
- `local-env-management`: Virtualenv discovery, `npm start` concurrent execution, and environment configs.
- `openapi-swagger-ops`: Swagger UI documentation, OpenAPI 3 schemas, and REST contracts.
