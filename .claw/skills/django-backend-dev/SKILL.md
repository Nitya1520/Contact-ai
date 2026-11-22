---
name: django-backend-dev
description: Django REST Framework patterns, migration handling, JWT authentication, and zero-cloud local execution commands.
---

# Django Backend Development Skill

Use this skill when developing, refactoring, or running the Django backend for ContactAI.

## Local Development Commands

Always execute these from the `backend/` directory using the local virtual environment:

```bash
cd backend

# Activate venv or use directly:
.venv/bin/python manage.py check

# Run database migrations
.venv/bin/python manage.py makemigrations
.venv/bin/python manage.py migrate

# Start local server
.venv/bin/python manage.py runserver 127.0.0.1:8000

# Create superuser (interactive)
.venv/bin/python manage.py createsuperuser

# Run tests
.venv/bin/python manage.py test
```

## Database Switching

In `backend/config/settings.py`, database selection is dynamic:
- **Default (SQLite)**: If `DB_ENGINE` is not set or set to `sqlite3`, it connects to `backend/db.sqlite3`.
- **PostgreSQL**: Set `DB_ENGINE=postgresql` in `backend/.env` with corresponding `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, and `DB_PORT`.

## Authentication Flow

1. Register: `POST /api/v1/auth/register/` `{ email, password, full_name }`
2. Login: `POST /api/v1/auth/login/` `{ email, password }` -> Returns `{ access, refresh, user }`
3. Refresh: `POST /api/v1/auth/refresh/` `{ refresh }` -> Returns new `{ access }`
4. Logout: `POST /api/v1/auth/logout/` `{ refresh }` -> Adds refresh token to blacklist
