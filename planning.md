# ContactAI - Comprehensive Project Planning & Engineering Scoping Manifesto

**Document Classification:** Engineering Architecture & Strategic Planning  
**Lead Engineer & Architect:** Nitya ([GitHub: @Nitya1520](https://github.com/Nitya1520))  
**Timeline:** 12-Week Agile Delivery (September 2026 – November 2026)  
**Status:** Approved & Implemented  

---

## 1. Project Charter & Strategic Objectives

ContactAI was conceived to build a production-grade, local-first Customer Relationship Management system augmented with modern conversational Generative AI. 

### Core Objectives:
1. **Absolute Privacy by Design:** Guarantee that customer names, emails, phone numbers, and sensitive transaction notes never leave the local environment without explicit user action.
2. **Zero-Friction Local Execution:** Eliminate multi-hour cloud onboarding, AWS/GCP IAM provisioning, and billing lockouts. The system must initialize and run with standard local tools (`python3`, `node`).
3. **Conversational Semantic Querying:** Enable users to query contact databases naturally using speech or text instead of constructing nested SQL-style dropdown filters.
4. **Architectural Rigor:** Deliver modular, decoupled frontend and backend codebases supported by automated regression tests, OpenAPI documentation, and strict role-based agent guidelines.

---

## 2. In-Scope vs. Out-of-Scope (What We Did vs. What We Deliberately Did NOT Do)

A critical principle of elite software engineering is knowing what **NOT** to build. Adding unnecessary features introduces bloat, increases attack surface, and degrades performance.

```
┌──────────────────────────────────────────────┬──────────────────────────────────────────────┐
│ ✅ IN-SCOPE (Deliberately Built)              │ ❌ OUT-OF-SCOPE (Deliberately Rejected)       │
├──────────────────────────────────────────────┼──────────────────────────────────────────────┤
│ 1. Local-First SQLite & PostgreSQL Dual-DB   │ 1. Mandatory Remote Cloud DB (AWS RDS, GCP)  │
│ 2. Natural Language Query Parsing (Gemini)   │ 2. Complex Agentic Web Browsing / Scraping   │
│ 3. Offline Heuristic Fallback Engine         │ 3. Closed-Source Proprietary AI Gateways     │
│ 4. Stateless JWT Authentication + Blacklist  │ 4. Heavy OAuth Social Logins with Tracking   │
│ 5. Global Keyboard Command Palette (Cmd+K)   │ 5. Monolithic Multi-Gigabyte Bundle Sizes    │
│ 6. Native Web Speech Voice Dictation         │ 6. Third-Party Paid Speech Services          │
│ 7. Open Standard Exports (vCard & CSV)       │ 7. Proprietary Vendor Export Formats         │
│ 8. Automated Regression Test Suite (23/23)   │ 8. Unverified Manual QA Approvals            │
│ 9. OpenAPI 3 Interactive Swagger UI          │ 9. Hardcoded External Postman Collections    │
└──────────────────────────────────────────────┴──────────────────────────────────────────────┘
```

### Detailed Justifications for Out-of-Scope Exclusions:

#### 1. Why We Rejected Mandatory Cloud Databases (AWS RDS / Google Cloud SQL)
* **Rationale:** Cloud databases introduce network latency (100–300ms round trips), recurring monthly cloud bills, and complex IAM credentials. By establishing SQLite3 as the default local store, the app boots in milliseconds with zero setup, while still offering local PostgreSQL for high-concurrency enterprise use cases.

#### 2. Why We Rejected Third-Party Speech SaaS (Google Speech-to-Text / AssemblyAI API)
* **Rationale:** Third-party speech APIs require passing raw audio streams over the internet, costing \$0.006/minute and requiring credit card setups. We instead utilized the standardized **HTML5 / Web Speech API (`webkitSpeechRecognition`)**, executing transcription directly in the user's browser for **\$0 cost and zero cloud latency**.

#### 3. Why We Rejected Bloated Multi-Megabyte Component Libraries (MUI / Ant Design)
* **Rationale:** Heavy component libraries bloat bundle sizes beyond 2.5MB and create difficult CSS override battles. We chose **Tailwind CSS v4** combined with **Lucide React** icons and **Recharts**, yielding a micro-bundle of under 300KB and sub-millisecond CSS evaluations.

---

## 3. 12-Week Work Breakdown Structure (WBS) & Sprint Schedule

```mermaid
gantt
    title ContactAI 12-Week Engineering Lifecycle
    dateFormat  YYYY-MM-DD
    section Sprint 1: Core Foundation
    Repository setup & .gitignore          :done, s1a, 2026-09-01, 2026-09-12
    Custom User Model & SimpleJWT          :done, s1b, 2026-09-13, 2026-09-19
    section Sprint 2: Frontend & Sessions
    React 19 + Vite Scaffolding            :done, s2a, 2026-09-20, 2026-09-28
    Axios Interceptors & AuthContext       :done, s2b, 2026-09-29, 2026-10-05
    section Sprint 3: Contact Directory
    Contact Entity & Database Indexes      :done, s3a, 2026-10-06, 2026-10-12
    Contact CRUD Views, Modals & Tags      :done, s3b, 2026-10-13, 2026-10-19
    section Sprint 4: AI & Analytics
    Gemini 1.5 Flash Intent Parsing        :done, s4a, 2026-10-20, 2026-10-31
    Dashboard KPI Metrics & Recharts       :done, s4b, 2026-11-01, 2026-11-08
    section Sprint 5: Hardening & Release
    Offline Mock Fallback & Resilient DB   :done, s5a, 2026-11-09, 2026-11-15
    Cmd+K, Voice Dictation, vCard          :done, s5b, 2026-11-16, 2026-11-20
    Automated Test Suite & Swagger UI      :done, s5c, 2026-11-21, 2026-11-22
```

---

## 4. Technical Risk Register & Mitigation Strategy

| # | Risk Event | Severity | Probability | Impact Area | Proactive Engineering Mitigation |
|---|---|:---:|:---:|---|---|
| **R-1** | **Gemini API Outage or Token Depletion** | High | Medium | AI Chat & Insights | Built-in timeout (6s) catches failure and instantly routes to `_mock_nlp_parser` with local SQLite regex matching. |
| **R-2** | **Cross-Database Query Failure** | High | Low | Contacts / Search | Replaced PostgreSQL-only `tags__contains` with universal `tags__icontains` string normalization. |
| **R-3** | **JWT Token Theft via XSS** | High | Low | Security / Auth | Short access token TTL (1 day), refresh token rotation, and server-side blacklisting upon logout. |
| **R-4** | **Large Monolithic Frontend Bundle** | Medium | Medium | Performance | Implemented `React.lazy()` route-based code splitting, reducing initial load to sub-100KB chunks. |
| **R-5** | **Multi-Tenant Data Leakage** | Critical | Low | Data Isolation | Every queryset in Django is strictly filtered by `request.user` in both API views and test cases. |

---

## 5. Definition of Done (DoD) & Quality Standards

Before any feature was deemed complete and merged into `main`, it had to pass the following checklist:

1. **Unit & Integration Test Pass:** Must pass with zero errors in `python manage.py test`.
2. **Zero Linter Warnings:** `npm run lint` must report 0 syntax or stylistic errors.
3. **Optimized Build:** `npm run build` must compile under 500ms with zero chunk size warnings.
4. **Interactive Schema:** Endpoints must be documented and visible in Swagger UI at `/api/docs/`.
5. **Multi-Database Verified:** Works identically on both local `SQLite3` and local `PostgreSQL`.
6. **Graceful Fallback:** AI endpoints must continue functioning even if `GEMINI_API_KEY` is revoked or disconnected from the internet.
7. **Architectural Record:** Must be accompanied by a documented Architecture Decision Record in `decisions.md`.
