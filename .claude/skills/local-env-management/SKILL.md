---
name: local-env-management
description: Zero-cloud local execution, virtualenv discovery, npm start concurrent runner, and environment configuration.
---

# Local Environment Management Skill

Use this skill when configuring environment variables, initializing local databases, managing Python/Node runtimes, or troubleshooting ports.

## 1-Command Full-Stack Runner (`npm start`)

The runner at `scripts/dev.js`:
- Auto-detects virtualenv (`backend/.venv` on macOS/Linux, `backend/venv` on Windows).
- Spawns Django (`8000`) and Vite (`5173`) concurrently.
- Formats logs with color-coded prefixes (`[Django]` in cyan, `[Vite]` in green).
- Binds `SIGINT` to gracefully terminate both child processes on `Ctrl+C`.

## Environment Variable Schema

### Frontend (`.env`):
```env
VITE_API_URL=http://localhost:8000/api
```

### Backend (`backend/.env`):
```env
SECRET_KEY=django-insecure-contact-ai-local-development-secret-key-change-in-production
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
GEMINI_API_KEY=your_gemini_api_key_here
```

## Troubleshooting Port Conflicts

- **Port 8000 busy:** Run `python manage.py runserver 8001` and update `VITE_API_URL` to `http://localhost:8001/api`.
- **Port 5173 busy:** Vite will automatically prompt and use port 5174.
