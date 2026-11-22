# Environment Configuration & API Keys Guide

This document explains all environment variables for ContactAI, with a detailed explanation of the required AI model API keys.

---

## 1. Which API Key is Required?

> [!IMPORTANT]
> **The required key for this project is `GEMINI_API_KEY` (Google Gemini API).**

### Why Gemini instead of Grok or Groq?
In your prompt, you noted:
> *"I have used grok or I don't remember what is the API key I have used then please guide me accordingly."*

- **Grok (xAI)**: Uses endpoints at `api.x.ai` with an `xai-...` key. The current project does **not** use the xAI SDK.
- **Groq**: Provides fast inference via `groq` SDK / OpenAI compatibility layer. The current project does **not** use Groq.
- **Google Gemini**: The backend code in `backend/apps/ai_assistant/services.py` uses:
  ```python
  import google.generativeai as genai
  ...
  genai.configure(api_key=api_key)
  model = client.GenerativeModel(model_name="gemini-2.5-flash", ...)
  ```
  Therefore, the actual required key is **`GEMINI_API_KEY`**.

### Where to get a Free Gemini API Key:
1. Go to **Google AI Studio**: [https://aistudio.google.com/app/apikey](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account.
3. Click **"Create API Key"**.
4. Copy the key (it starts with `AIzaSy...`).
5. Paste it into `backend/.env`:
   ```env
   GEMINI_API_KEY=AIzaSy...your-actual-key-here...
   ```

---

## 2. What Happens if You Don't Provide an API Key?

**The app will STILL work 100% locally!**

The backend features a smart local mock parser:
- If `GEMINI_API_KEY` is empty or set to `'YOUR_GEMINI_API_KEY'`, the app automatically switches to `_mock_nlp_parser`.
- The mock parser matches query patterns against the user's contacts in SQLite for names, designations (manager, developer, etc.), companies (Google, Infosys, TCS), tags (Client, Lead, Vendor), and notes.
- This allows full offline/local development without paying or registering for any external API.

---

## 3. Complete `backend/.env` Reference

File location: `backend/.env`

```env
# ==============================================================================
# Django Core Settings
# ==============================================================================
# Django secret key used for cryptographic signing. Generate any random string locally.
SECRET_KEY=django-insecure-contact-ai-key-2026-production

# Debug mode (True for local development, False for production)
DEBUG=True

# Allowed hostnames/IPs for Django
ALLOWED_HOSTS=localhost,127.0.0.1,127.0.0.1:8000

# ==============================================================================
# Database Settings (Local SQLite3 by default, PostgreSQL optional)
# ==============================================================================
# Set to 'sqlite3' to run zero-config locally using backend/db.sqlite3
# Set to 'postgresql' if you want to connect to a local PostgreSQL instance
DB_ENGINE=sqlite3

# PostgreSQL connection parameters (only used if DB_ENGINE=postgresql)
DB_NAME=contactai
DB_USER=postgres
DB_PASSWORD=postgres
DB_HOST=127.0.0.1
DB_PORT=5432

# ==============================================================================
# AI Assistant (Google Gemini 2.5 Flash)
# ==============================================================================
# Get your free key at https://aistudio.google.com/app/apikey
# Leave as YOUR_GEMINI_API_KEY to test using the built-in offline mock parser
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

---

## 4. Frontend `.env` Reference

File location: `.env` (project root)

```env
# URL of the local Django REST API server
VITE_API_BASE_URL=http://127.0.0.1:8000/api/v1
```
