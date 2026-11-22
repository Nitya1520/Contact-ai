---
name: react-frontend-dev
description: React 19, Tailwind CSS v4, Vite 8, Cmd+K command palette, Web Speech API dictation, and Recharts.
---

# React Frontend Development Skill

Use this skill when developing UI components, modifying styles, or managing client-side application state in ContactAI.

## Local Commands

Run these from the project root:

```bash
# Start Vite development server
npm run dev

# Production build (code-split, sub-300ms)
npm run build

# Code linting
npm run lint

# Preview production build locally
npm run preview
```

## Key Architectural Patterns

1. **Route-Level Code Splitting (`src/router/AppRouter.jsx`):**
   Every route is lazy-loaded with `React.lazy()` and wrapped in a `<Suspense>` boundary to guarantee sub-300KB initial chunk sizes.
2. **Global Command Palette (`src/components/CommandPalette.jsx`):**
   Listens for `Cmd+K` / `Ctrl+K`. Provides keyboard navigation, action triggering, and search without mouse interactions.
3. **Voice-to-Query Dictation (`src/pages/AIAssistantPage.jsx`):**
   Uses `window.webkitSpeechRecognition || window.SpeechRecognition` to transcribe voice directly in the browser for $0 and zero cloud latency.
4. **Axios Token Interceptor (`src/services/api.js`):**
   Appends JWT `Authorization: Bearer <token>`. Catches `401 Unauthorized` responses and triggers automatic token refresh via `POST /api/auth/refresh/`.
