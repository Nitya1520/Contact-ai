---
name: gemini-intent-parser
description: Integration, prompt schemas, and offline mock fallback mechanisms for conversational natural language contact search.
---

# Gemini Intent Parser Skill

Use this skill when modifying natural language query handling, entity extraction, or AI fallback routing in `backend/apps/ai_assistant/`.

## Dual-Engine Architecture

```
User Query (e.g. "Find all managers at Google")
       │
       ▼
GeminiService.parse_nlp_query()
       │
       ├── Has valid GEMINI_API_KEY? (starts with AIzaSy)
       │     ├── YES ──► GenerativeModel("gemini-1.5-flash", timeout=6.0s)
       │     │              │
       │     │              └──► Strict JSON Schema Response
       │     │
       │     └── NO  ──► _mock_nlp_parser() (Local heuristic regex)
       ▼
JSON Sanitization (parsers.py: parse_json_response)
       │
       ▼
Apply Structured Filters to Contact.objects.filter(user=request.user)
```

## JSON Output Schema

```json
{
  "intent": "search_contacts",
  "filters": {
    "name": "Sarah Connor",
    "company": "Google",
    "designation": "Manager",
    "tag": "VIP",
    "notes": "payroll",
    "phone_number": "555-0199"
  }
}
```

## Resilience & Offline Mock Parser

When offline or when `GEMINI_API_KEY` is omitted, `_mock_nlp_parser` uses regex token matching:
- Matches company keywords (`google`, `microsoft`, `amazon`, `infosys`, `tcs`, etc.)
- Matches designation keywords (`manager`, `engineer`, `developer`, `director`, `lead`, etc.)
- Matches tag keywords (`vip`, `client`, `lead`, `vendor`, etc.)
- Matches phone digits and name tokens
- Zero latency (< 5ms) and 100% offline operational guarantee.
