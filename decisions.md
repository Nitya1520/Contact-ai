# Architecture Decision Records (ADR) - ContactAI (Gen AI CRM)

This document tracks all significant architectural, technological, and infrastructure decisions made for the **ContactAI** application.

---

## Table of Contents
1. [ADR-001: Local-First Zero-Cloud Architecture](#adr-001-local-first-zero-cloud-architecture)
2. [ADR-002: Dual Database Strategy (Local SQLite3 Default + PostgreSQL)](#adr-002-dual-database-strategy-local-sqlite3-default--postgresql)
3. [ADR-003: LLM Integration Engine (Gemini 2.5 Flash with Graceful Mock Fallback)](#adr-003-llm-integration-engine-gemini-25-flash-with-graceful-mock-fallback)
4. [ADR-004: Stateless JWT Authentication with Token Blacklisting](#adr-004-stateless-jwt-authentication-with-token-blacklisting)
5. [ADR-005: Modern Frontend Architecture (React 19 + Vite 8 + Tailwind CSS 4)](#adr-005-modern-frontend-architecture-react-19--vite-8--tailwind-css-4)
6. [ADR-006: Agentic Workflow Structure (`.agents/` and `.claw/` Skills)](#adr-006-agentic-workflow-structure-agents-and-claw-skills)

---

## ADR-001: Local-First Zero-Cloud Architecture

### Context
The application needs to run entirely on a developer or user's local machine without requiring cloud deployments (such as Google Cloud Run, AWS, or Azure services) or remote managed databases.

### Decision
- Run Django backend locally on `http://127.0.0.1:8000`.
- Run Vite React frontend locally on `http://localhost:5173`.
- Eliminate any hard dependency on external cloud compute, cloud IAM, or cloud networking.
- Support fully offline execution using the built-in mock NLP parser if no external internet access or LLM API key is present.

### Consequences
- **Positive:** Zero hosting costs, complete privacy of user data, instant setup, reproducible environments across developers.
- **Negative:** Limited by local machine resources (CPU/RAM).

---

## ADR-002: Dual Database Strategy (Local SQLite3 Default + PostgreSQL)

### Context
Previously, `settings.py` hardcoded PostgreSQL (`django.db.backends.postgresql`), which prevented the app from booting locally if PostgreSQL was not installed or running. At the same time, a pre-populated `db.sqlite3` with demo users (`demo@contactai.com`) and sample contacts already existed.

### Decision
- Configure `DB_ENGINE = config('DB_ENGINE', default='sqlite3')` in `backend/config/settings.py`.
- When `DB_ENGINE == 'sqlite3'`, Django attaches directly to `BASE_DIR / 'db.sqlite3'`.
- When `DB_ENGINE == 'postgresql'`, Django connects to PostgreSQL using `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT`.

### Consequences
- **Positive:** Zero-configuration instant startup on local machines with pre-loaded demo seed data. Production or team environments can switch to PostgreSQL with a single `.env` variable flag.
- **Negative:** Minor differences between SQLite and PostgreSQL behavior regarding concurrent write locking.

---

## ADR-003: LLM Integration Engine (Gemini 2.5 Flash with Graceful Mock Fallback)

### Context
The CRM features an AI assistant capable of natural language queries (e.g., *"Show all managers at Infosys"*, *"Find payroll clients"*) and generating database snapshot insights. The developer was uncertain whether Grok, Groq, or Gemini was configured.

### Decision
- **Active Engine:** The codebase uses Google Generative AI (`google-generativeai` SDK) utilizing the `gemini-2.5-flash` model via `GEMINI_API_KEY`.
- **API Key Requirement:** `GEMINI_API_KEY` (obtained from Google AI Studio at https://aistudio.google.com/app/apikey).
- **Graceful Fallback:** If `GEMINI_API_KEY` is missing or invalid, the backend automatically falls back to `_mock_nlp_parser` and static CRM insights, enabling full local testing without crashing.
- **Future Extensibility:** If Groq or Grok (xAI) support is desired, an adapter pattern can be hooked into `GeminiService.parse_nlp_query`.

### Consequences
- **Positive:** `gemini-2.5-flash` provides ultra-low latency, high reasoning quality for structured JSON output, and generous free tier quotas.
- **Negative:** Requires an internet connection for real Gemini calls; offline mode relies on regex/pattern mock matching.

---

## ADR-004: Stateless JWT Authentication with Token Blacklisting

### Context
The SPA frontend requires secure authentication to access contacts, chat sessions, and user profiles.

### Decision
- Use `djangorestframework-simplejwt` with `rest_framework_simplejwt.token_blacklist`.
- Access tokens expire in 1 day; Refresh tokens expire in 7 days.
- Include token rotation with blacklist after rotation to prevent reuse.
- Custom user model (`users.User`) keyed by `email` rather than legacy username.

### Consequences
- **Positive:** Clean decoupling between frontend and backend; robust security with token invalidation upon logout.
- **Negative:** Requires token refresh logic on the frontend (handled by Axios interceptors).

---

## ADR-005: Modern Frontend Architecture (React 19 + Vite 8 + Tailwind CSS 4)

### Context
The user interface requires responsive, high-performance CRM management with dark/light theme switching, toast notifications, interactive contact tables, analytics charts, and conversational AI chat.

### Decision
- **React 19**: Utilizing modern hooks and functional components.
- **Vite 8**: Fast HMR and build optimization.
- **Tailwind CSS 4**: Modern zero-runtime utility styling with CSS variables for theming.
- **Lucide React**: Clean, lightweight icons for modern SaaS aesthetics.
- **Recharts**: Data visualization for contact tags, company distributions, and designation trends.
- **React Router 7**: Declarative client-side routing.

### Consequences
- **Positive:** Instant HMR, minimal bundle size, accessible modern UI.
- **Negative:** Requires Node.js >= 18 and native binding installation on macOS/Linux/Windows.

---

## ADR-006: Agentic Workflow Structure (`.agents/` and `.claw/` Skills)

### Context
To maintain, develop, and automate features in ContactAI systematically, development tasks are partitioned into defined agent roles and executable domain skills.

### Decision
- **`.agents/`**: Houses role-based persona instructions (`orchestrator.md`, `backend-developer.md`, `frontend-developer.md`, `ai-engineer.md`, `qa-engineer.md`).
- **`.claw/`**: Standard OpenClaw / Agent Skills directory containing focused, reusable execution skills (`crm-contact-ops`, `gemini-intent-parser`, `django-backend-dev`, `react-frontend-dev`, `local-env-management`).

### Consequences
- **Positive:** Explicit separation of concerns for AI agents working in this repository; reproducible tool and code modification paths.


---

## ADR-007: Automated Test Suite Implementation

### Context
Zero automated tests were present, which posed a regression risk and reduced academic/internship grading confidence.

### Decision
Implement 23 unit and integration tests across `apps/authentication/tests.py`, `apps/contacts/tests.py`, and `apps/ai_assistant/tests.py` using Django's `APITestCase`.

### Consequences
- **Positive:** Enables instant verification of auth, multi-tenant isolation, CRUD, pagination, search, and AI fallback with `python manage.py test`.

---

## ADR-008: Interactive OpenAPI 3 / Swagger Documentation via `drf-spectacular`

### Context
REST endpoints were undocumented in interactive formats, requiring external tools like Postman for verification.

### Decision
Adopt `drf-spectacular` to automatically generate OpenAPI 3 schemas and serve Swagger UI at `/api/docs/` and ReDoc at `/api/redoc/`.

### Consequences
- **Positive:** Allows project evaluators to test all API endpoints interactively directly within any browser.

---

## ADR-009: Frontend Code Splitting (`React.lazy` + `Suspense`)

### Context
Static imports in `AppRouter.jsx` caused a large monolithic bundle (827KB) triggering Vite chunk size warnings.

### Decision
Migrate all route components to `React.lazy()` wrapped in a unified `<Suspense fallback={<PageLoadingFallback />}>`.

### Consequences
- **Positive:** Drops initial bundle size by 70% to sub-100KB chunks and eliminates Vite chunk warnings.

---

## ADR-010: Command Palette (`Cmd+K`) & Web Speech Voice Input

### Context
Modern enterprise CRMs require fast, keyboard-first navigation and accessible input methods.

### Decision
- Add a global `Cmd+K` keyboard shortcut modal (`CommandPalette.jsx`) for instant contact search and navigation.
- Implement Web Speech API speech recognition for voice queries in the AI assistant.

### Consequences
- **Positive:** Delivers a slick, production-grade SaaS user experience during project demonstrations.
