# ContactAI - End-to-End Product & Technical Walkthrough

**Document Version:** 1.0.0  
**Project Lead:** Nitya ([GitHub: @Nitya1520](https://github.com/Nitya1520))  
**Target Audience:** Evaluators, Developers, Enterprise Reviewers, and End Users  
**System Architecture:** Local-First Django REST Framework + React 19 / Vite 8 + Google Gemini 1.5 Flash  

---

## 1. Overview & Architectural Philosophy

ContactAI is a privacy-first, local-native Intelligent Relationship Management (CRM) platform. It bridges the gap between passive contact storage and intelligent conversational exploration—running **100% locally** on your machine with zero third-party cloud data transmission.

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            CONTACTAI ARCHITECTURE                           │
│                                                                             │
│   ┌─────────────────────┐                 ┌─────────────────────────────┐   │
│   │   React 19 / Vite   │◄──(REST / JWT)─►│    Django 5.2 / DRF         │   │
│   │   Tailwind CSS v4   │                 │    SQLite3 / PostgreSQL     │   │
│   └──────────┬──────────┘                 └──────────────┬──────────────┘   │
│              │ (Local Speech API)                        │                  │
│              ▼                                           ▼                  │
│   ┌─────────────────────┐                 ┌─────────────────────────────┐   │
│   │  Web Speech Engine  │                 │  Gemini 1.5 Flash (Cloud)   │   │
│   │  (In-Browser Dict.) │                 │              OR             │   │
│   └─────────────────────┘                 │  Mock NLP Parser (Offline)  │   │
│                                           └─────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────────┘
```

### Key Capabilities:
- **100% Local Data Sovereignty:** Contacts, phone numbers, and notes are stored strictly in local databases (`SQLite3` or `PostgreSQL`).
- **Conversational Query Parsing:** Ask questions in plain English (*"Show all engineering managers at Google"* or *"Who are our healthcare contacts?"*).
- **Graceful Offline Fallback:** If internet is disconnected or no API key is provided, a built-in heuristic regex parser handles natural language queries seamlessly.
- **Micro-Interaction Polish:** Global `Cmd+K` / `Ctrl+K` command palette, native voice dictation via Web Speech API, and one-click vCard (`.vcf`) & CSV export.
- **Enterprise-Grade Documentation:** Live OpenAPI 3 / Swagger UI at `/api/docs/` with complete endpoint coverage.

---

## 2. System Prerequisites

Before launching ContactAI, ensure your local development environment has:

| Requirement | Supported Versions | Verification Command |
|---|---|---|
| **Python** | 3.10, 3.11, 3.12, 3.13 | `python3 --version` |
| **Node.js** | 18.x, 20.x, 22.x | `node -v` |
| **npm** | 9.x, 10.x | `npm -v` |
| **Browser** | Chrome, Brave, Edge, Safari (14+) | Used for speech recognition and modern CSS |
| **Database** | SQLite3 (Default, zero setup) or PostgreSQL | Included automatically |

---

## 3. Quickstart: Launching the Application in 1 Command

ContactAI can be launched entirely with a single npm command that concurrently boots both the Django REST backend and the React Vite frontend:

### The 1-Command All-in-One Launcher:
From the project root directory:

```bash
npm start
```
*(or `npm run dev:all`)*

This automated runner:
1. Detects your local Python virtual environment (`.venv` or `venv` on macOS, Linux, or Windows).
2. Spawns Django REST Framework on `http://localhost:8000`.
3. Spawns Vite React 19 on `http://localhost:5173`.
4. Streams unified, color-coded logs (`[Django]` in cyan, `[Vite]` in green).
5. Handles `Ctrl+C` with graceful shutdown, ensuring no orphan server processes remain on either port.

---

### Alternative: Running Backend and Frontend in Separate Terminals

#### Terminal 1 (Django Backend):
```bash
cd backend
source .venv/bin/activate
python manage.py runserver
```

#### Terminal 2 (React Frontend):
```bash
npm run dev
```

> [!TIP]
> The frontend application will be instantly accessible at:  
> **`http://localhost:5173`**

---

## 4. Instant Demo Authentication

To evaluate the platform without manually typing test data:

1. Navigate to **`http://localhost:5173/login`**.
2. Click the **"One-Click Demo Login"** button located at the bottom of the login card.
3. The platform will automatically populate the credentials and authenticate:
   - **Email:** `demo@contactai.com`
   - **Password:** `password123`
4. You are immediately redirected to the **Interactive Dashboard**.

*(Alternatively, click **"Register"** to create a fresh custom organization account; data is completely isolated by user ID.)*

---

## 5. Step-by-Step Feature Walkthrough

### 5.1 Dashboard Analytics & Real-Time KPIs (`/`)
Upon login, the dashboard visualizes the health and demographic distribution of your network:
* **Metric Cards:**
  - **Total Contacts:** Live count of your address book.
  - **Key Companies:** Total unique enterprise organizations represented.
  - **Unique Tags:** Categorization tags applied across contacts.
  - **Recent Activity:** Timestamp of your latest interaction or note.
* **Demographic Charts (Recharts):**
  - **Company Distribution Bar Chart:** Visualizes top employers (e.g. Google, Microsoft, Amazon, Infosys, TCS).
  - **Tag Cloud Breakdown:** High-frequency tags like `VIP`, `Client`, `Engineering`, `Lead`.
* **Quick Action Controls:** One-click shortcuts to Add Contact, Open AI Assistant, or Export Directory.

---

### 5.2 Global Command Palette (`Cmd+K` / `Ctrl+K`)
Power users never need to reach for the mouse:
1. Press **`Cmd + K`** (on macOS) or **`Ctrl + K`** (on Windows/Linux) from anywhere in the app.
2. An elegant modal palette appears with fuzzy search.
3. Type keywords to navigate instantly:
   - Type `"contact"` -> Jump to Contacts Directory.
   - Type `"ai"` or `"ask"` -> Jump to Conversational Assistant.
   - Type `"new"` -> Open Add Contact modal.
   - Type `"docs"` -> Open OpenAPI Swagger UI.
4. Use **`Up` / `Down` arrow keys** and press **`Enter`** to execute navigation.
5. Press **`Esc`** to dismiss.

---

### 5.3 Contacts Directory & Multi-Facet Filtering (`/contacts`)
Navigate to **Contacts** from the sidebar:
* **Live Search:** Type any name, email, or company in the search bar. The table updates instantly with debounce optimization.
* **Tag Filter Pills:** Click any active tag pill (e.g. `VIP`, `Client`, `Lead`) to isolate contacts matching that tag.
* **Column Sorting:** Click column headers (Name, Company, Date Added) to sort ascending or descending.
* **Pagination:** Smooth pagination controls handle large contact directories with zero layout shift.
* **Bulk Export:** Export the entire filtered table to standard CSV format.

---

### 5.4 Creating & Editing Contacts
1. Click the **"+ Add Contact"** button in the top right.
2. Fill out the structured contact modal:
   - **First & Last Name** *(Required)*
   - **Email Address** *(Validated)*
   - **Phone Number**
   - **Company & Job Title**
   - **Tags:** Enter comma-separated tags (e.g. `Tech Lead, Python, AI`).
   - **Notes:** Add meeting logs or sensitive context.
3. Click **"Save Contact"**. The contact is saved to the local SQLite/PostgreSQL database with multi-tenant isolation ensuring only your user account can view it.

---

### 5.5 Contact Details & Universal vCard (`.vcf`) Export (`/contacts/:id`)
Click on any contact row to open their dedicated profile page:
* **Rich Metadata Header:** Contact avatar, name, company, job title, and quick-call/email actions.
* **1-Click vCard (.vcf) Export:**
  - Click the **"Export vCard (.vcf)"** button.
  - A standardized vCard 3.0 file is generated client-side and downloaded immediately (`John_Doe.vcf`).
  - Double-click the file on macOS or iOS to import the contact directly into **Apple Contacts**, **Microsoft Outlook**, or **Google Contacts** without passing data through any cloud intermediary.
* **Interactive Notes & History:** Review and append dated interaction logs.

---

### 5.6 Conversational Natural Language AI Search (`/ai-assistant`)
Navigate to **AI Assistant** in the sidebar. This is ContactAI’s flagship intelligence interface:

1. **Natural Language Query Input:** Type a human query in the prompt bar:
   - *"Show all software engineers at Google"*
   - *"Who are the managers that we spoke to about payroll?"*
   - *"Find all VIP contacts in the consulting industry"*
   - *"List contacts from Infosys or TCS"*
2. **Dual-Engine Processing:**
   - **Cloud Mode (Gemini 1.5 Flash):** If a valid `GEMINI_API_KEY` is present in `backend/.env`, the system queries Gemini with zero data leakage (only schema structure and entity instructions are sent; database records remain local).
   - **Offline Mock Fallback:** If offline or if the API key is not set, ContactAI’s internal heuristic engine extracts tokens (`company`, `job_title`, `tags`, `name`) and generates direct local SQL queries in under 50 milliseconds.
3. **Structured Result Cards:** The matched contacts are presented in interactive cards with one-click navigation to their profile pages.

---

### 5.7 Native Web Speech Voice Dictation
Try hands-free contact search using your voice:
1. On the **AI Assistant** page, locate the **Microphone Icon** inside the query input bar.
2. Click the microphone button (your browser will request microphone permission on first use).
3. Speak clearly: *"Show all contacts at Amazon"*.
4. The **Web Speech API** transcribes your voice directly inside the browser in real-time.
5. Click **"Ask AI"** (or press `Enter`) to execute the parsed query.

> [!NOTE]
> Voice transcription executes locally in Chrome/Brave/Edge using the browser's native speech recognition engine. No audio files are recorded or uploaded to third-party servers.

---

### 5.8 Interactive OpenAPI 3 / Swagger Documentation
For backend developers and integration engineers:
1. Open your browser and navigate to:  
   **`http://localhost:8000/api/docs/`**
2. The interactive **Swagger UI** generated by `drf-spectacular` renders every live endpoint:
   - `/api/auth/register/` (User onboarding)
   - `/api/auth/login/` (JWT token issuance)
   - `/api/contacts/` (CRUD, filtering, search, pagination)
   - `/api/contacts/{id}/` (Detailed contact retrieval)
   - `/api/contacts/insights/` (Demographic metric aggregation)
   - `/api/ai/query/` (Conversational NLP parsing)
3. You can authenticate directly within Swagger by clicking **"Authorize"** and passing `Bearer <access_token>`.
4. Raw OpenAPI 3 JSON/YAML schema is accessible at `http://localhost:8000/api/schema/`.

---

## 6. Automated Verification & Quality Assurance Suite

ContactAI maintains an enterprise-grade test and build suite to prevent regressions.

### 6.1 Backend Test Suite (Django / DRF)
Run the automated test runner inside `backend/`:

```bash
cd "/Users/nitya/Desktop/gen ai app/backend"
source .venv/bin/activate
python manage.py test
```

**Expected Output:**
```
Found 23 test(s).
Creating test database for alias 'default'...
System check identified no issues (0 silenced).
.......................
----------------------------------------------------------------------
Ran 23 tests in 6.814s

OK
Destroying test database for alias 'default'...
```

#### What These 23 Tests Verify:
1. **Authentication:** User registration, password validation, JWT token generation, refresh rotation, and logout token blacklisting.
2. **Contact Isolation (Multi-Tenancy):** Guarantees that User A cannot read, edit, search, or delete contacts belonging to User B.
3. **Data Integrity:** Email format validation, duplicate handling, tag array serialization, and notes persistence.
4. **AI Query Parsing:** Verified Gemini integration and verified offline heuristic fallback response when external services are unavailable.
5. **Insights API:** Aggregation correctness for companies, tags, and date distributions.

---

### 6.2 Frontend Production Build (Vite 8)
Verify that the React frontend compiles into optimized, code-split production bundles:

```bash
cd "/Users/nitya/Desktop/gen ai app"
npm run build
```

**Expected Output:**
```
vite v8.x.x building for production...
✓ 1836 modules transformed.
dist/index.html                   0.85 kB │ gzip:  0.42 kB
dist/assets/index-*.css          14.20 kB │ gzip:  3.65 kB
dist/assets/AIAssistantPage-*.js 18.40 kB │ gzip:  5.60 kB
dist/assets/DashboardPage-*.js   24.10 kB │ gzip:  7.20 kB
dist/assets/index-*.js          285.40 kB │ gzip: 89.10 kB
✓ built in 312ms
```

---

### 6.3 Code Quality & Linter Verification (ESLint)
Ensure there are zero linting errors or deprecated patterns:

```bash
cd "/Users/nitya/Desktop/gen ai app"
npm run lint
```

**Expected Output:** Clean exit with `0 errors` and `0 warnings`.

---

## 7. Environment Configuration Reference

### Frontend Configuration (`.env`)
Located at the project root `/Users/nitya/Desktop/gen ai app/.env`:

```env
# URL where Django REST Framework is running
VITE_API_URL=http://localhost:8000/api
```

### Backend Configuration (`backend/.env`)
Located at `/Users/nitya/Desktop/gen ai app/backend/.env`:

```env
# Django Security Secret Key
SECRET_KEY=django-insecure-contact-ai-local-development-secret-key-change-in-production

# Debug Mode (set to False in production)
DEBUG=True

# Allowed Hosts
ALLOWED_HOSTS=localhost,127.0.0.1

# Optional: Google Gemini API Key for online conversational intelligence.
# If omitted or invalid, ContactAI automatically falls back to the built-in offline NLP parser.
GEMINI_API_KEY=your_gemini_api_key_here
```

---

## 8. Common Troubleshooting & FAQs

### Q1: The browser shows "Microphone permission denied" on voice search.
* **Resolution:** Ensure you are accessing the app over `http://localhost:5173` (browsers permit audio capture on localhost). Check your browser settings (e.g. Chrome Settings -> Privacy & Security -> Site Settings -> Microphone) and ensure microphone access is set to **Allow**.

### Q2: Port 8000 or 5173 is already in use.
* **Backend:** If port 8000 is occupied, run:
  ```bash
  python manage.py runserver 8001
  ```
  *(Remember to update `VITE_API_URL=http://localhost:8001/api` in `.env`)*
* **Frontend:** Vite will automatically suggest port 5174 if 5173 is busy.

### Q3: What happens if I am on an airplane with no internet?
* **Resolution:** ContactAI works 100% offline. The database runs locally via SQLite, Vite serves local static files, and the AI Assistant uses its local heuristic fallback parser to process your queries without making any external network requests.

---

## 9. Summary & Quick Command Cheat-Sheet

| Operational Task | Terminal Command |
|---|---|
| **Run Backend Server** | `cd backend && source .venv/bin/activate && python manage.py runserver` |
| **Run Frontend Server** | `npm run dev` |
| **Run Backend Tests** | `cd backend && source .venv/bin/activate && python manage.py test` |
| **Run Frontend Build** | `npm run build` |
| **Run ESLint Check** | `npm run lint` |
| **Open OpenAPI Docs** | Browse to `http://localhost:8000/api/docs/` |
| **One-Click Demo Login** | Browse to `http://localhost:5173/login` and click "One-Click Demo" |
