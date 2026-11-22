# Architecture Overview - ContactAI

ContactAI is a local-first, AI-assisted Customer Relationship Management (CRM) application. It empowers users to store contacts, categorize them with tags, visualize organizational demographics, and query records using natural language.

---

## High-Level System Architecture

```mermaid
graph TD
    User["User Browser"] -->|"HTTP / React 19 UI"| Frontend["Vite Dev Server (Port 5173)"]
    Frontend -->|"REST APIs + Bearer JWT"| Backend["Django REST Framework (Port 8000)"]
    
    subgraph Backend Services
        Auth["Authentication Service (SimpleJWT)"]
        Contacts["Contacts CRUD & Aggregations"]
        Assistant["AI Assistant Service (GeminiService)"]
    end
    
    Backend --> Auth
    Backend --> Contacts
    Backend --> Assistant
    
    Contacts -->|"Reads / Writes"| SQLite[("Local db.sqlite3")]
    Assistant -->|"Query Context"| SQLite
    
    Assistant -->|"External NLP Call"| Gemini["Google Gemini 2.5 Flash API"]
    Assistant -.->|"Fallback if no key"| Mock["Local Mock NLP Pattern Matcher"]
```

---

## Subsystems

### 1. Frontend (`src/`)
- **React 19 & Vite 8**: Modern single-page application framework.
- **Tailwind CSS v4**: Utility styling for fast prototyping and high-fidelity themes.
- **Context State Management**:
  - `AuthContext`: Handles access/refresh tokens, login, logout, and current user profile.
  - `ContactContext`: Caches contact list, filters, pagination state, and CRUD dispatchers.
  - `ThemeContext`: Toggles light and dark UI themes.
  - `ToastContext`: Displays non-blocking notifications.
- **Recharts**: Renders visual distribution of tags and company concentrations.

### 2. Backend (`backend/`)
- **`apps.users`**: Custom `User` model using `email` as unique identifier.
- **`apps.authentication`**: Registration, login, token refresh, and blacklist handling.
- **`apps.contacts`**: Contact entity storage, filtering, tag-based aggregation, and dashboard statistics.
- **`apps.ai_assistant`**: Natural language understanding endpoint (`/api/v1/assistant/chat/`), session history, and prompt templates.

### 3. Database Layer
- Local default: `backend/db.sqlite3` with SQLite3 engine.
- Production/Optional: PostgreSQL support configured via `DB_ENGINE=postgresql` in `backend/.env`.
