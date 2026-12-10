# KURU

Your world. One command center.

KURU is a responsive productivity workspace prototype for tasks, projects, calendar events, and a personalized daily view.

## Technologies
React, TypeScript, Vite, Tailwind CSS, React Router, Phosphor icons, Geist, and Supabase Auth and PostgreSQL.

## Run locally

1. Install Node.js (npm is included).
2. Copy `.env.example` to `.env.local` and fill in the Supabase project URL and anon key from the Supabase project settings. Do not use a service role key in this frontend. `.env.local` is ignored by Git.
3. From this folder, install packages:

   ```powershell
   npm.cmd install
   ```

4. Start the development server:

   ```powershell
   npm.cmd run dev
   ```

5. Open the local URL shown by Vite.

Create a production build with `npm.cmd run build`. Preview it with `npm.cmd run preview`.

## Current implementation
The app includes the responsive Dashboard, Tasks, Projects, Calendar, Discover, and Settings pages. Supabase Auth provides email and password registration and sign in, confirmation messaging, password recovery, persistent sessions, automatic auth state updates, protected app routes, and sign out. Tasks, projects, events, and preferences are stored per authenticated user in Supabase. Tasks, projects, events, and milestones support create, view, edit, and confirmed delete flows where applicable. Tasks and milestones can be completed and reopened. Calendar task deadlines and project milestones are derived from their source tables. Gimbal is a lightweight SVG companion with configurable motion and frequency settings.

Gimbal preferences and introduction dismissal are stored per account in browser local storage because the current Supabase preference table has no Gimbal fields; these settings do not sync between devices. The briefing and discovery cards remain illustrative sample content.

## Supabase and GitHub Pages setup

In Supabase Auth URL Configuration, set the site URL to `https://big-n85.github.io/KURU/` and allow `https://big-n85.github.io/KURU/auth/callback` and `https://big-n85.github.io/KURU/auth/reset-password`. For local development, allow `http://localhost:5173/KURU/auth/callback` and `http://localhost:5173/KURU/auth/reset-password`. Email confirmation must be enabled.

For GitHub Pages builds, add repository Actions secrets named `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The existing workflow passes them to Vite at build time. The workflow does not need a service role key. The Pages `404.html` fallback returns direct auth links to the app under `/KURU/`.

The existing Supabase schema must have RLS policies that allow each authenticated user to read and write only their own rows. Real AI, external information feeds, notifications, and advanced recurring events are not implemented.

Supabase authentication configured.