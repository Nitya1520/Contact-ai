# Local Setup Guide - ContactAI

This step-by-step guide walks you through running both the backend and frontend entirely on your local machine with zero cloud dependencies.

---

## Prerequisites
- **Python**: 3.10+ (macOS/Linux/Windows)
- **Node.js**: 18+ (verified on Node 24)
- **npm**: 9+

---

## Step 1: Backend Setup (Django + SQLite)

1. Open your terminal and navigate to the `backend/` directory:
   ```bash
   cd "/Users/nitya/Desktop/gen ai app/backend"
   ```

2. Create and activate a Python virtual environment:
   ```bash
   python3 -m venv .venv
   source .venv/bin/activate
   ```

3. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Verify or apply database migrations (uses local `db.sqlite3`):
   ```bash
   python manage.py migrate
   ```

5. (Optional) Inspect the default seeded user:
   - Default user email: `demo@contactai.com`
   - You can also create a new administrator account:
     ```bash
     python manage.py createsuperuser
     ```

6. Start the local Django backend server:
   ```bash
   python manage.py runserver 127.0.0.1:8000
   ```
   *The backend will be live at `http://127.0.0.1:8000/`.*

---

## Step 2: Frontend Setup (React 19 + Vite)

1. Open a second terminal window and navigate to the project root:
   ```bash
   cd "/Users/nitya/Desktop/gen ai app"
   ```

2. Install Node dependencies:
   ```bash
   npm install
   ```

3. Build the assets to ensure no compilation issues:
   ```bash
   npm run build
   ```

4. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The frontend will be live at `http://localhost:5173/`.*

---

## Step 3: Accessing the Application

1. Open your browser and navigate to: **`http://localhost:5173/`**
2. Register a new user or log in with your credentials.
3. Manage contacts: Add, edit, tag, search, and view visual analytics.
4. Open the **AI Assistant Drawer**:
   - Try natural language queries:
     - *"Show all managers"*
     - *"Find contacts at Google"*
     - *"Show all vendors"*
   - If `GEMINI_API_KEY` is provided in `backend/.env`, Gemini 2.5 Flash dynamically parses complex queries and generates smart CRM summary insights.
   - If no key is set, the built-in mock engine parses matches against your local SQLite database automatically.

---

## Verification & Health Check Commands

| Component | Health Check Command |
|---|---|
| Backend System Check | `cd backend && .venv/bin/python manage.py check` |
| Backend Migrations | `cd backend && .venv/bin/python manage.py showmigrations` |
| Frontend Build | `npm run build` |
| Frontend Linter | `npm run lint` |
