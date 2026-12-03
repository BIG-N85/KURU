# KURU

**Tagline:** Your world. One command center.

## Product overview
KURU is a personalized, AI assisted productivity and information platform intended to bring tasks, projects, events, useful information, and a daily briefing into one workspace. It is also an AP Computer Science Principles project that should show clear programming and problem solving.

## Current scope
Phase 1 establishes a responsive application shell and local prototype pages for Dashboard, Tasks, Projects, Calendar, Discover, and Settings. It includes example content, task creation and completion, basic task search and filtering, project and event creation, calendar month navigation and event details, local theme preference, and responsive navigation.

All work data is mock content in browser memory. Only the selected theme is stored in local storage. The daily briefing and discovery content are illustrative and do not use AI or external sources.

## Technology
- React and TypeScript
- Vite
- Tailwind CSS (base integration) with CSS design tokens and component styles
- React Router
- Phosphor icons
- Geist typeface

## Core pages
- **Dashboard:** personalized greeting, daily briefing, today's tasks, upcoming items, projects, quick add, and a helpful note.
- **Tasks:** task list, priorities, due dates, search, filtering, completion, and a create dialog.
- **Projects:** project cards, progress, milestones, and a create dialog.
- **Calendar:** month view with events, task deadlines, and milestone distinctions, plus event details and creation.
- **Discover:** clearly illustrative study and planning ideas.
- **Settings:** theme selection, display preferences, and planned account and privacy sections.

## Decisions made
- Dark mode is the default; light mode and system mode are available.
- Example account identity and sample schedule are illustrative.
- KURU currently works as a client side prototype. No server or user account exists.

## Deferred features
Supabase, authentication, database schemas, real AI, external news or RSS, third party accounts, push notifications, advanced recurring events, and deployment are outside Phase 1 and are not implemented.
