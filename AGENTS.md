# KURU project instructions

## Product and stack
- KURU is a personalized productivity and information workspace. The tagline is “Your world. One command center.”
- Use React, TypeScript, Vite, Tailwind CSS, React Router, Phosphor icons, and Geist.
- Supabase Auth and the existing six-table PostgreSQL schema are in scope for user-specific tasks, projects, events, milestones, profiles, and preferences. Do not add tables, external APIs, AI services, or other persistence.

## Architecture
- Keep route level views in `src/pages`, shared UI in `src/components`, sample content in `src/data`, and shared interfaces in `src/types.ts`.
- Keep navigation and shared state orchestration in `src/App.tsx`.
- Keep Supabase client setup in `src/lib/supabase.ts` and session state in `src/auth/AuthContext.tsx`.
- Keep auth screens in `src/pages/AuthPages.tsx`. Build auth redirects from `import.meta.env.BASE_URL` so the `/KURU/` GitHub Pages base is preserved.
- Read browser credentials only from `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Never use a service role or secret key in frontend code.
- Keep `.env.local` ignored. GitHub Pages builds receive the two Vite values from repository Actions secrets.
- Prefer small typed components and semantic HTML. Avoid `any`, dead controls, and needless dependencies.
- Persist user workspace content and preferences through the existing Supabase schema with user-scoped queries and RLS.
- Use CSS variables in `src/styles.css` for reusable colors and shared visual choices.

## Design and accessibility
- The repository root `SKILL.md` is the supplied `landing-page-design` skill. Read it before changing UI. The expected `skills/landing-page-design/SKILL.md` path may not exist in this checkout.
- Follow the skill's applicable type, spacing, radius, motion, reduced motion, state, and responsive rules. Apply KURU's product requirements when they explicitly set a design choice.
- Use Geist and Phosphor icons. Keep visible keyboard focus, labelled controls, meaningful empty states, and a skip link.
- Check mobile at approximately 390px and prevent horizontal overflow.

## Development restrictions
- Work in this repository and preserve useful files. Do not commit or push.
- Do not weaken system security settings or alter global settings.
- Use `npm.cmd` if PowerShell blocks `npm.ps1`.
- Keep future features clearly marked as planned; Supabase Auth and the existing database schema provide user-specific workspace storage.
