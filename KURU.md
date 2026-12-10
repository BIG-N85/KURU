# KURU

**Tagline:** Your world. One command center.

## Product overview
KURU is a personalized, AI assisted productivity and information platform intended to bring tasks, projects, events, useful information, and a daily briefing into one workspace. It is also an AP Computer Science Principles project that should show clear programming and problem solving.

## Current scope
The app has a responsive shell and Dashboard, Tasks, Projects, Calendar, Discover, and Settings pages. It includes example content, task creation and completion, basic task search and filtering, project and event creation, calendar month navigation and event details, local theme preference, and responsive navigation.

Supabase handles email and password authentication, email confirmation, password recovery, and sign out. Auth sessions persist in the browser. The client reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; it does not contain a service role or secret key.

Tasks, projects, and calendar items remain mock content in browser memory and are not saved to Supabase. The selected theme is stored in local storage. The daily briefing and discovery content are illustrative and do not use AI or external sources.

## Technology
- React and TypeScript
- Vite
- Tailwind CSS (base integration) with CSS design tokens and component styles
- React Router
- Phosphor icons
- Geist typeface
- Supabase JavaScript client for authentication

## Core pages
- **Dashboard:** personalized greeting, daily briefing, today's tasks, upcoming items, projects, quick add, and a helpful note.
- **Tasks:** task list, priorities, due dates, search, filtering, completion, and a create dialog.
- **Projects:** project cards, progress, milestones, and a create dialog.
- **Calendar:** month view with events, task deadlines, and milestone distinctions, plus event details and creation.
- **Discover:** clearly illustrative study and planning ideas.
- **Settings:** theme selection, display preferences, current account status, sign out, and planned privacy controls.
- **Authentication:** email and password sign in and registration, confirmation messaging, password reset, callback handling, and protected workspace routes.

## Decisions made
- Dark mode is the default; light mode and system mode are available.
- Example account identity and sample schedule are illustrative.
- Supabase Auth manages user accounts and sessions. No app database tables are used.
- Vite's `/KURU/` base is retained. Auth email redirects use that base, and the Pages fallback supports direct auth callback routes.

## Deferred features
Database schemas and work data persistence, real AI, external news or RSS, third party accounts, push notifications, advanced recurring events, and changes to the hosting platform are outside the current scope and are not implemented.
