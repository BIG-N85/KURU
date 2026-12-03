# KURU

Your world. One command center.

KURU is a responsive productivity workspace prototype for tasks, projects, calendar events, and a personalized daily view.

## Technologies
React, TypeScript, Vite, Tailwind CSS, React Router, Phosphor icons, and Geist.

## Run locally

1. Install Node.js (npm is included).
2. From this folder, install packages:

   ```powershell
   npm.cmd install
   ```

3. Start the development server:

   ```powershell
   npm.cmd run dev
   ```

4. Open the local URL shown by Vite.

Create a production build with `npm.cmd run build`. Preview it with `npm.cmd run preview`.

## Current implementation
Phase 1 includes the responsive application shell and Dashboard, Tasks, Projects, Calendar, Discover, and Settings pages. Task completion, task creation, task search and filtering, project creation, event creation, calendar month navigation, event detail selection, and theme switching are interactive.

This is a local prototype. Example tasks, projects, and events exist in browser memory and are not saved to a server. The theme choice is saved on this device. The briefing and discovery cards are illustrative sample content.

Supabase, accounts, database storage, real AI, external information feeds, notifications, advanced recurring events, and deployment are planned for later phases and are not implemented.
