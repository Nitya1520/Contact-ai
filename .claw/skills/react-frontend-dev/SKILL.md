---
name: react-frontend-dev
description: React 19, Tailwind CSS v4, Vite development patterns, Recharts, and Axios API service integration for ContactAI.
---

# React Frontend Development Skill

Use this skill when developing UI components, modifying styles, or managing client-side application state.

## Local Commands

Run these from the project root:

```bash
# Start Vite development server
npm run dev

# Production build
npm run build

# Code linting
npm run lint

# Preview production build locally
npm run preview
```

## Architecture & Conventions

### Directory Layout
- `src/api/` & `src/services/`: Axios HTTP client with JWT interceptor (`api.js`, `authService.js`, `contactService.js`, `assistantService.js`).
- `src/components/`: Reusable UI components (`Navbar`, `Sidebar`, `ContactCard`, `ContactModal`, `AIChatDrawer`, `DashboardCharts`).
- `src/context/`: React context providers (`AuthContext`, `ContactContext`, `ThemeContext`, `ToastContext`).
- `src/pages/`: Route page views (`Dashboard`, `ContactsPage`, `LoginPage`, `RegisterPage`, `AnalyticsPage`).
- `src/router/`: Protected routes and route definitions (`AppRouter.jsx`).

### Axios JWT Token Interceptor
All authenticated requests append:
```js
headers.Authorization = `Bearer ${accessToken}`;
```
If a `401 Unauthorized` response is received, the interceptor attempts a refresh using the stored `refreshToken`. If refresh fails, it clears credentials and redirects to `/login`.
