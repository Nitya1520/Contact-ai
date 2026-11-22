---
name: local-env-management
description: Management of local zero-cloud development environments, virtualenvs, Node dependencies, and .env secrets for ContactAI.
---

# Local Environment Management Skill

Use this skill when initializing the environment on a new machine, switching Python or Node versions, or configuring environment variables.

## Required Local Tooling
- **Node.js**: v18+ (tested on Node v24)
- **Python**: 3.10+ (tested on Python 3.12)
- **SQLite3**: Pre-installed on macOS/Linux/Windows

## Setting Up Fresh Environments

### 1. Backend Setup
```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
```

### 2. Frontend Setup
```bash
# In project root
npm install
npm run build
```

## Secrets & `.env` Rules
1. Never commit `.env` files containing live secrets to git.
2. Maintain `.env.example` templates in root and `backend/`.
3. The LLM API key needed is `GEMINI_API_KEY` (Google Gemini API). If no key is set, the app runs in mock mode without breaking.
