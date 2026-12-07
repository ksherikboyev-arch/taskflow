# TaskFlow — SaaS Task & Project Management Workspace

TaskFlow is a frontend-only task management, Kanban workflow, and analytics application built with React, TypeScript, Vite, Tailwind CSS, Motion, Zustand, Recharts, and `@dnd-kit`.

All tasks, projects, categories, activity logs, theme, language, and profile preferences persist automatically in browser `localStorage` with zero backend setup, API keys, or environment variables required.

## Tech Stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4** (Dark mode default with Light mode toggle)
- **Motion** (`motion/react`) for smooth UI transitions
- **Zustand** for workspace state management
- **Recharts** for interactive productivity charts
- **@dnd-kit** for accessible drag-and-drop Kanban columns
- **Lucide React** for UI iconography

## Architecture

- `src/pages/` — Route views (`/dashboard`, `/tasks`, `/kanban`, `/projects`, `/analytics`, `/settings`, plus UI demo `/login` and `/register`)
- `src/layouts/` — Responsive sidebar & header shell (`DashboardLayout`)
- `src/components/` — Task/Project modals, sortable Kanban cards, route guard, and SVG brand mark
- `src/services/` — Browser `localStorage` persistence & sample dataset seeding (`workspaceService.ts`)
- `src/store/` — Zustand store (`useTaskFlowStore.ts`)
- `src/utils/` — Bilingual English/Uzbek translations, date helpers, and statistics calculations

## Local Development & Build

```bash
npm install
npm run dev
npm run build
```

Deploy the `dist/` output directly to any static host (Vercel, Netlify, Cloudflare Pages) with SPA fallback via `vercel.json`.
