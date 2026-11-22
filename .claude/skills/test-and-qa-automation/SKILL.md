---
name: test-and-qa-automation
description: Automated regression testing with Django TestCase (23 tests), Vite bundle validation, and ESLint checks.
---

# Test and QA Automation Skill

Use this skill to execute, maintain, and author tests across ContactAI.

## Test Execution Commands

```bash
# 1. Run all backend tests
cd backend && .venv/bin/python manage.py test

# 2. Run test runner via npm script
npm run test:backend

# 3. Verify frontend production build
npm run build

# 4. Verify ESLint rules
npm run lint
```

## Backend Test Architecture (`backend/apps/contacts/tests.py`, `backend/apps/users/tests.py`, etc.)

1. **Multi-Tenant Isolation Tests:**
   Verifies User A cannot read, edit, or delete User B's contacts.
2. **Contact CRUD Tests:**
   Validates contact creation, email validation, tag serialization, notes updates, and deletion.
3. **AI Search & Intent Parser Tests:**
   Tests Gemini response parsing and verifies heuristic regex fallback returns correct contacts when Gemini is offline.
4. **Insights API Tests:**
   Verifies company and tag frequency aggregation correctness.
