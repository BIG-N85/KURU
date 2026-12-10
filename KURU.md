# KURU

**Tagline:** Your world. One command center.

## Product overview
KURU is a personalized, AI assisted productivity and information platform intended to bring tasks, projects, events, useful information, and a daily briefing into one workspace. It is also an AP Computer Science Principles project that should show clear programming and problem solving.

## Current scope
The app has a responsive shell and Dashboard, Tasks, Projects, Calendar, Discover, and Settings pages. Tasks, projects, events, and milestones support user-scoped create, view, edit, and confirmed delete flows. Tasks and milestones can be completed or reopened. Calendar deadlines and milestones are derived from their source records. Search, filters, account preferences, and responsive navigation remain available.

Supabase handles email and password authentication, email confirmation, password recovery, and sign out. Auth sessions persist in the browser. The client reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; it does not contain a service role or secret key.

Tasks, projects, and calendar events are loaded and saved per authenticated user in the existing Supabase schema. Task deadlines and project milestones appear on the calendar as derived items. Theme, compact mode, and suggestions preferences are stored in user_preferences. The daily briefing and discovery content are illustrative and do not use AI or external sources.

## Technology
- React and TypeScript
- Vite
- Tailwind CSS (base integration) with CSS design tokens and component styles
- React Router
- Phosphor icons
- Geist typeface
- Supabase JavaScript client for authentication and user-scoped workspace data

## Core pages
- **Dashboard:** personalized greeting, daily briefing, today's tasks, upcoming items, projects, quick add, and a helpful note.
- **Tasks:** task list, priorities, due dates, search, filtering, completion, create/edit dialogs, and confirmed deletion.
- **Projects:** project details, progress, task counts, milestone management, editing, and confirmed deletion. Milestone progress is derived from completed milestone records.
- **Calendar:** month view with events, task deadlines, and milestone distinctions, plus event details and event create/edit/delete actions.
- **Discover:** clearly illustrative study and planning ideas.
- **Settings:** theme and display preferences, Gimbal motion and frequency controls, replayable introduction, current account status, sign out, and planned privacy controls.
- **Authentication:** email and password sign in and registration, confirmation messaging, password reset, callback handling, and protected workspace routes.

## Decisions made
- Dark mode is the default; light mode and system mode are available.
- Example account identity and sample schedule are illustrative.
- Supabase Auth manages user accounts and sessions; existing profiles, user_preferences, projects, tasks, events, and project_milestones tables provide workspace persistence.
- Vite's `/KURU/` base is retained. Auth email redirects use that base, and the Pages fallback supports direct auth callback routes.
- Gimbal is a lightweight SVG figure with reusable CSS pose states. It roams visible interface regions without capturing pointer input, pauses during user activity and hidden tabs, and respects reduced motion. Task and milestone completion can trigger a contextual reaction.
- Gimbal appearance settings and introduction dismissal use account-keyed browser local storage because the existing `user_preferences` table has no Gimbal columns. This data is local to each browser and is not synchronized across devices. No database migration was added.

## Deferred features
Real AI, external news or RSS, third party accounts, push notifications, advanced recurring events, and changes to the hosting platform are outside the current scope and are not implemented.
