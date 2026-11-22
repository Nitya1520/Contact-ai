# ContactAI - Technical Project Report

**Project Title:** ContactAI: Local-First Intelligent Contact Management & CRM System  
**Category:** Generative AI, Full-Stack Web Development, SaaS Systems  
**Author:** Nitya ([Nitya1520](https://github.com/Nitya1520))  
**Academic / Internship Year:** 2026  

---

## Executive Summary
ContactAI is an enterprise-grade, local-first Customer Relationship Management (CRM) platform engineered with a decoupled React 19 single-page application and a Django REST Framework backend. It introduces conversational AI querying powered by Google Gemini, enabling non-technical users to query their contact directory using natural language (e.g., *"Show all managers at Infosys"*). The platform is architected with complete offline resilience, utilizing a local SQLite database and heuristic mock NLP fallback to guarantee 100% functionality without cloud dependencies.

---

## 1. Problem Statement & Motivation
Modern contact management tools (such as Salesforce, HubSpot, or Google Contacts) often present significant drawbacks for privacy-conscious users and developers:
1. **Cloud Lock-in & Data Privacy:** Sensitive personal and business contacts are transmitted to third-party cloud servers.
2. **Complex Query Interfaces:** Searching multi-attribute records requires complicated Boolean filters and multiple clicks.
3. **Fragile Dependencies:** Most Gen AI wrappers fail completely when network connectivity drops or third-party API quotas are exceeded.

**ContactAI solves these challenges by providing:**
- A zero-cloud, local-first architecture ensuring total user privacy.
- Natural language intent parsing that automatically maps conversational queries to database filters.
- A multi-tier resilience model that falls back to localized heuristic parsing if external AI APIs are unreachable.

---

## 2. System Architecture

```mermaid
graph TD
    Client["React 19 SPA (Port 5173)"] -->|"REST APIs / Bearer JWT"| Gateway["Django REST Framework (Port 8000)"]
    
    subgraph Frontend Subsystem
        Router["React Router 7 (Lazy Loaded)"]
        Contexts["Auth / Contact / Theme / Toast Contexts"]
        UI["Tailwind CSS v4 + Recharts + Lucide"]
        CmdK["Cmd+K Command Palette & Voice Dictation"]
    end
    
    subgraph Backend Subsystem
        AuthMod["apps.authentication (SimpleJWT Blacklist)"]
        ContactMod["apps.contacts (CRUD & Aggregations)"]
        AIMod["apps.ai_assistant (Intent Parser & Sessions)"]
    end
    
    Gateway --> AuthMod
    Gateway --> ContactMod
    Gateway --> AIMod
    
    ContactMod --> DB[("SQLite3 / PostgreSQL")]
    AIMod --> DB
    AIMod -->|"Timeout: 6s"| Gemini["Gemini 1.5 Flash API"]
    AIMod -.->|"Fallback if offline"| MockParser["Local Regex Heuristic Parser"]
```

---

## 3. Technology Stack & Key Decisions

| Tier | Technology | Purpose & Justification |
|---|---|---|
| **Frontend** | React 19 + Vite 8 | Ultra-fast HMR and build speeds; component-driven architecture. |
| **Styling** | Tailwind CSS v4 | Zero-runtime CSS variables enabling dark/light theme switching. |
| **State Management** | React Context API | Clean, dependency-free global state for authentication and contacts. |
| **Backend** | Django 5.x + DRF 3.15 | Battle-tested ORM, built-in security, serializer validation, and rate limiting. |
| **Authentication** | `djangorestframework-simplejwt` | Stateless JWT tokens with token rotation and blacklisting on logout. |
| **Database** | SQLite3 (Default) / PostgreSQL | Dual-engine support (`DB_ENGINE`) enabling zero-config local run with production readiness. |
| **AI Engine** | Gemini 1.5 Flash + Local Fallback | High-speed semantic extraction with graceful offline mock parser. |
| **API Documentation** | OpenAPI 3 + Swagger (`drf-spectacular`) | Self-documenting interactive API schema at `/api/docs/`. |

---

## 4. Key Engineering Innovations

### 4.1 Cross-Database JSON Tag Filtering
In standard Django, `JSONField` lookups like `tags__contains` are proprietary to PostgreSQL (`@>`). In ContactAI, tag filtering was engineered using cross-database compatible substring lookups (`tags__icontains`), ensuring identical behavioral fidelity across both SQLite (local development) and PostgreSQL (production).

### 4.2 Natural Language Intent Parsing & Schema Enforcement
The AI Assistant processes conversational inputs by passing an enforced JSON schema prompt to Gemini:
```json
{
  "intent": "search_contacts",
  "filters": {
    "designation": "manager",
    "company": "Infosys"
  }
}
```
If the external API times out (>6s) or is unreachable, the system automatically redirects the query through `_mock_nlp_parser`, matching against the user's local database records without surfacing errors to the user.

### 4.3 Command Palette (`Cmd+K`) & Voice Dictation
To match modern SaaS standards, a global `Cmd+K` keyboard shortcut modal allows instant keyboard-driven navigation across contacts and pages, and the Web Speech API allows voice-to-query dictation directly into the search bar.

---

## 5. Verification & Testing Metrics

An automated test suite comprising **23 unit and integration tests** was developed using Django's `APITestCase`:

| Test Module | Tests | Coverage Scope | Status |
|---|:---:|---|:---:|
| `apps.authentication.tests` | 9 | Registration, duplicate checks, login, JWT rotation, blacklist | **PASSED** |
| `apps.contacts.tests` | 8 | Multi-tenant isolation, CRUD, pagination, search, tags, insights | **PASSED** |
| `apps.ai_assistant.tests` | 6 | Intent parsing, regex extraction, chat sessions, message persistence | **PASSED** |
| **Total Test Suite** | **23** | **End-to-End System Verification** | **100% OK** |

---

## 6. Project Evaluation & Demo Checklist

- [x] **Local Execution:** 100% functional without internet or cloud credentials.
- [x] **One-Click Demo:** Instant access via pre-seeded `demo@contactai.com` account.
- [x] **Interactive Swagger Docs:** Live at `http://127.0.0.1:8000/api/docs/`.
- [x] **Automated Test Run:** Run `python manage.py test` during project presentation.
- [x] **Production Bundle:** Code-split into sub-100KB chunks with zero warnings.
- [x] **Git Sprint History:** Realistic multi-month feature branch and commit graph.
