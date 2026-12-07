# TaskFlow — Frontend-Only Task & Project Management Workspace

TaskFlow is a strictly frontend-only task management, Kanban workflow, and analytics application built with React, TypeScript, Vite, Tailwind CSS, Motion, Zustand, Recharts, and `@dnd-kit`.

All accounts, sessions, tasks, projects, categories, activity logs, theme, language, and profile preferences persist in browser `localStorage` with zero backend setup, databases, API keys, or environment variables required.

## Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (Dark mode default with Light mode toggle)
- **Motion** (`motion/react`) for smooth UI transitions
- **Zustand** for workspace and authentication state management
- **Recharts** for interactive productivity charts
- **@dnd-kit** for accessible drag-and-drop Kanban columns
- **Lucide React** for UI iconography

## Authentication & Security Limitation

TaskFlow implements local browser account registration, duplicate-email checks (case-insensitive), salted SHA-256 password hashing (via Web Crypto API with a deterministic SHA-256 fallback), login credential verification, protected routes, and session persistence across page reloads.

> **Important Security Limitation:** This is a frontend-only demonstration application. Browser `localStorage` authentication is **not** production-secure and is vulnerable to client-side inspection or XSS in a real-world multi-user environment. Do not use real account passwords.

## Architecture

- `src/pages/` — Route views (`/login`, `/register`, `/dashboard`, `/tasks`, `/kanban`, `/projects`, `/analytics`, `/settings`)
- `src/layouts/` — Responsive sidebar & header shell (`DashboardLayout`)
- `src/components/` — Auth guard (`ProtectedRoute`), Task/Project modals, sortable Kanban cards, and SVG brand mark
- `src/services/` — Browser `localStorage` auth & per-account workspace persistence (`workspaceService.ts`)
- `src/store/` — Zustand store (`useTaskFlowStore.ts`)
- `src/utils/` — Password hashing (`crypto.ts`), bilingual English/Uzbek translations (`i18n.ts`), date helpers, and statistics calculations

## Local Development & Build

```bash
npm install
npm run dev
npm run build
```

Deploy the `dist/` output directly to any static host (Vercel, Netlify, Cloudflare Pages) with SPA fallback via `vercel.json`.
