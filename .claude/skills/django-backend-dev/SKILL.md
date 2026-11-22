---
name: django-backend-dev
description: Django 5.2 and DRF patterns, migrations, SimpleJWT auth, database switching, and REST endpoints.
---

# Django Backend Development Skill

Use this skill when developing, refactoring, or running the Django backend for ContactAI.

## Local Environment & Commands

Always run backend commands inside `backend/` using the local virtual environment:

```bash
cd backend
source .venv/bin/activate

# Check system health
python manage.py check

# Run database migrations
python manage.py makemigrations
python manage.py migrate

# Run automated tests (23 tests)
python manage.py test

# Start backend server
python manage.py runserver 8000
```

## Database Switching (SQLite3 vs. PostgreSQL)

In `backend/config/settings.py`, database selection is determined by `DB_ENGINE`:
- **Default (SQLite3):** If `DB_ENGINE` is not set or equals `sqlite3`, connects to `backend/db.sqlite3`.
- **PostgreSQL:** Set `DB_ENGINE=postgresql` in `backend/.env` with `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT`.

## Authentication Endpoints

1. **Register:** `POST /api/auth/register/` `{ email, password, full_name }`
2. **Login:** `POST /api/auth/login/` `{ email, password }` -> Returns `{ access, refresh, user }`
3. **Refresh:** `POST /api/auth/refresh/` `{ refresh }` -> Returns `{ access }`
4. **Logout:** `POST /api/auth/logout/` `{ refresh }` -> Adds refresh token to server-side blacklist
