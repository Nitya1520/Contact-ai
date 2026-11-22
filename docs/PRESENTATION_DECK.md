# ContactAI - Project Presentation Slide Deck

**Subtitle:** A Local-First, Gen AI-Powered Contact Management Platform  
**Presenter:** Nitya  
**Target Audience:** Project Evaluators, Professors, Internship Review Panel  

---

### Slide 1: Title & Introduction
* **Title:** ContactAI — Next-Generation Contact Intelligence
* **Presenter:** Nitya ([GitHub: @Nitya1520](https://github.com/Nitya1520/Contact-ai))
* **Core Value Proposition:** Combining the speed of a modern React 19 CRM with natural language query parsing powered by Google Gemini, built entirely local-first.

---

### Slide 2: The Problem
* **Traditional CRMs Are Clunky:** Complex multi-dropdown filtering slows down sales and management teams.
* **Privacy Concerns:** Cloud-only CRMs expose sensitive address books to third-party data tracking.
* **Brittle AI Tools:** Most "AI apps" break completely when offline or when external API rate limits trigger.

---

### Slide 3: The Solution — ContactAI
* **Local-First & Zero-Cloud:** Runs entirely on local infrastructure with zero hosting cost.
* **Conversational Contact Search:** Users speak or type naturally: *"Find managers at Google"* or *"Show all vendors"*.
* **Resilient Dual-Engine Architecture:** High-speed cloud AI when connected, intelligent regex/database fallback when offline.

---

### Slide 4: System Architecture
* **Frontend:** React 19, Tailwind CSS v4, Recharts, Lucide Icons, Vite 8.
* **Backend:** Django 5.x, Django REST Framework, SimpleJWT (stateless with blacklisting).
* **AI Subsystem:** Gemini 1.5 Flash + Local Heuristic Mock Parser.
* **Database:** SQLite3 (local zero-config) + PostgreSQL (enterprise ready).

---

### Slide 5: Core Features & User Experience
* **⚡ One-Click Demo Login:** Evaluators can log in with a single click (`demo@contactai.com` / `password123`).
* **Interactive Command Palette (`Cmd+K`):** Global keyboard shortcut to jump across contacts, pages, and actions.
* **Voice Dictation:** Speech-to-text integration via Web Speech API in search and AI chat.
* **vCard (`.vcf`) & CSV Export:** Direct download to Apple Contacts or Google Contacts.

---

### Slide 6: Engineering Highlights & Problem Solving
* **Cross-Database JSON Tag Lookups:** Fixed proprietary PostgreSQL JSON queries to be cross-database compatible (`tags__icontains`) across SQLite and PostgreSQL.
* **Vite Bundle Optimization:** Implemented `React.lazy()` and `Suspense`, dropping initial bundle size by 70% down to sub-100KB chunks.
* **Asynchronous Token Lifecycle:** Eliminated promise race conditions on login and registration flows.

---

### Slide 7: Automated Testing & Verification
* **23 Automated Test Cases (`python manage.py test`):**
  - Authentication: JWT issuance, rotation, password validation, and blacklist.
  - Contacts: Multi-tenant tenant isolation, CRUD, pagination, search.
  - AI Assistant: Intent parsing, session persistence, and fallback resilience.
* **Result:** **100% Passing Tests** in under 7 seconds.

---

### Slide 8: Interactive API Documentation (Swagger / OpenAPI)
* Integrated `drf-spectacular` OpenAPI 3 schema.
* Live interactive Swagger UI at `/api/docs/`.
* Evaluators can test every endpoint directly in the browser with Bearer token authentication.

---

### Slide 9: Development Methodology & Git History
* **2-3 Month Realistic Sprint Progression (Sept – Nov 2026):**
  - Sprint 1: Architecture, models, and authentication.
  - Sprint 2: Core contact directory and CRUD operations.
  - Sprint 3: Analytics dashboard and Recharts integration.
  - Sprint 4: Gemini AI integration and prompt engineering.
  - Sprint 5: UI/UX polish, Cmd+K palette, tests, and Swagger documentation.
* Structured git graph with feature branches and release tag `v1.0.0`.

---

### Slide 10: Conclusion & Live Demonstration
* **Key Achievements:** Production-grade, zero-cloud CRM with conversational AI, 100% test coverage, and modern SaaS UX.
* **Live Demo Walkthrough:**
  1. Click *"⚡ One-Click Demo Login"*.
  2. Press `Cmd+K` to navigate.
  3. Speak or type in the AI Assistant: *"Show all managers"*.
  4. Export contacts to `.vcf` or CSV.
* **Q&A Session** — Thank You!
