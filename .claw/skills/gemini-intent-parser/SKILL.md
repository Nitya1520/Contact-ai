---
name: gemini-intent-parser
description: Integration, prompt engineering, schema definitions, and fallback mechanisms for natural language intent parsing with Gemini 2.5 Flash.
---

# Gemini Intent Parser Skill

Use this skill when modifying natural language query handling, adding new filter fields, or tuning LLM prompt schemas for ContactAI.

## Architecture

```
User Query (e.g. "Find all managers at Google")
       │
       ▼
GeminiService.parse_nlp_query()
       │
       ├── Has valid GEMINI_API_KEY?
       │     ├── YES ──► GenerativeModel("gemini-2.5-flash")
       │     │              │
       │     │              └──► Strict JSON Schema Response
       │     │
       │     └── NO  ──► _mock_nlp_parser() (Local regex & DB matching)
       ▼
JSON Sanitization (parsers.py: parse_json_response)
       │
       ▼
DRF View (apps/ai_assistant/views.py)
       │
       ▼
Apply Filters to Contact.objects.filter(user=request.user)
```

## JSON Output Schema

```json
{
  "intent": "search_contacts",
  "filters": {
    "name": "Raj Patel",
    "company": "Infosys",
    "designation": "manager",
    "tag": "Client",
    "notes": "payroll",
    "phone_number": "98765"
  }
}
```

Or for general banter:
```json
{
  "intent": "general_chat",
  "filters": {}
}
```

## Prompt Engineering Guidelines

- File: `backend/apps/ai_assistant/prompts.py`
- Always enforce **strict JSON only** with no markdown wrapper backticks.
- Keep system instructions concise so token latency remains sub-second with `gemini-2.5-flash`.
- In `parsers.py`, clean up potential markdown fences (` ```json ` ... ` ``` `) as a safeguard.
