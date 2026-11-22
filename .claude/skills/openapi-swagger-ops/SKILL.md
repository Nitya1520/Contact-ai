---
name: openapi-swagger-ops
description: Interactive OpenAPI 3 / Swagger documentation at /api/docs/ and schema endpoints using drf-spectacular.
---

# OpenAPI & Swagger Operations Skill

Use this skill when modifying REST API endpoints, generating client schemas, or testing API contracts in ContactAI.

## Live Documentation Endpoints

When the Django backend is running (`python manage.py runserver 8000` or `npm start`):

- **Interactive Swagger UI:** `http://localhost:8000/api/docs/`
- **Raw OpenAPI 3 Schema (YAML/JSON):** `http://localhost:8000/api/schema/`

## Technology Stack

Configured via `drf-spectacular`:
- `SPECTACULAR_SETTINGS` in `backend/config/settings.py`
- Title: `ContactAI Intelligent CRM API`
- Version: `1.0.0`
- Schema Generation: `python manage.py spectacular --file schema.yml`

## Testing Endpoints Interactively in Swagger UI

1. Obtain a JWT token via `POST /api/auth/login/`.
2. Click the **"Authorize"** button at the top right of `/api/docs/`.
3. Enter `Bearer <your_access_token>`.
4. Execute `GET /api/contacts/` or `POST /api/ai/query/` directly within the browser UI.
