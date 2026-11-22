# ContactAI - Gen AI Powered CRM & Contact Assistant

A modern, local-first CRM application powered by Google Gemini and built with React 19, Tailwind CSS v4, and Django REST Framework.

---

## Quick Start (Run Locally)

### 1. Backend (Django)
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver 127.0.0.1:8000
```
Backend API will be running at: `http://127.0.0.1:8000/`

### 2. Frontend (React + Vite)
```bash
# In the project root:
npm install
npm run dev
```
Frontend Web App will be running at: `http://localhost:5173/`

---

## API Keys & Configuration

The application requires **`GEMINI_API_KEY`** (Google Gemini) in `backend/.env`.
- **Get your free key**: [Google AI Studio](https://aistudio.google.com/app/apikey)
- **Offline / Mock Mode**: If no key is configured, the application automatically uses a local regex & database mock parser without breaking or requiring internet access!

For complete details on environment configuration, see [docs/ENV_CONFIG.md](file:///Users/nitya/Desktop/gen%20ai%20app/docs/ENV_CONFIG.md).

---

## Project Structure

```
├── .agents/                 # Role-based multi-agent persona definitions
│   ├── orchestrator.md      # System Architect & Lead Agent
│   ├── backend-developer.md # Django, DRF, JWT & DB Specialist
│   ├── frontend-developer.md# React 19, Tailwind v4 UI Specialist
│   ├── ai-engineer.md       # Gemini 2.5 Flash & Prompt Specialist
│   └── qa-engineer.md       # Testing & Verification Specialist
│
├── .claw/                   # OpenClaw / Agent Skills repository
│   ├── claw.json            # Skills registry and manifest
│   └── skills/              # Specialized domain execution skills
│       ├── crm-contact-ops/ # Contact CRUD and filtering
│       ├── gemini-intent-parser/ # NLP query parsing with fallback
│       ├── django-backend-dev/   # Backend runbook and migrations
│       ├── react-frontend-dev/   # Frontend conventions and services
│       └── local-env-management/ # Local virtualenv & dependencies
│
├── docs/                    # Complete Project Documentation
│   ├── ARCHITECTURE.md      # System architecture and data flow diagrams
│   ├── SETUP_GUIDE.md       # Step-by-step local setup instructions
│   ├── API_DOCUMENTATION.md # Complete REST endpoints documentation
│   └── ENV_CONFIG.md        # Environment variables & API key guide
│
├── decisions.md             # Architecture Decision Records (ADRs)
│
├── backend/                 # Django REST Framework Backend
│   ├── apps/
│   │   ├── users/           # Custom User Model
│   │   ├── authentication/  # JWT Registration & Login
│   │   ├── contacts/        # Contacts Management & Aggregations
│   │   └── ai_assistant/    # Gemini 2.5 Flash Intent Parsing & Chat
│   ├── config/              # Django Settings & URLs
│   ├── db.sqlite3           # Pre-seeded local database
│   ├── requirements.txt     # Python Dependencies
│   └── manage.py            # Django CLI
│
└── src/                     # React 19 + Vite Frontend
    ├── components/          # Reusable UI & Dashboard Charts
    ├── context/             # Auth, Contact, Theme, and Toast State
    ├── pages/               # Dashboard, Contacts, Login, Analytics
    ├── services/            # Axios API Clients with JWT Interceptors
    └── router/              # Declarative App Routing
```

---

## Documentation Links
- [Architecture Decision Records (decisions.md)](file:///Users/nitya/Desktop/gen%20ai%20app/decisions.md)
- [Local Setup Guide](file:///Users/nitya/Desktop/gen%20ai%20app/docs/SETUP_GUIDE.md)
- [Architecture Overview](file:///Users/nitya/Desktop/gen%20ai%20app/docs/ARCHITECTURE.md)
- [API Documentation](file:///Users/nitya/Desktop/gen%20ai%20app/docs/API_DOCUMENTATION.md)
- [Environment Variables & API Keys](file:///Users/nitya/Desktop/gen%20ai%20app/docs/ENV_CONFIG.md)
