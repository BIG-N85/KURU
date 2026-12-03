# KURU project instructions

## Product and stack
- KURU is a personalized productivity and information workspace. The tagline is “Your world. One command center.”
- Use React, TypeScript, Vite, Tailwind CSS, React Router, Phosphor icons, and Geist.
- Keep the application local and mock driven until a later phase. Do not add Supabase, authentication, external APIs, AI services, or server persistence without a future scope change.

## Architecture
- Keep route level views in `src/pages`, shared UI in `src/components`, sample content in `src/data`, and shared interfaces in `src/types.ts`.
- Keep navigation and shared state orchestration in `src/App.tsx`.
- Prefer small typed components and semantic HTML. Avoid `any`, dead controls, and needless dependencies.
- Theme preference may use local storage. Other prototype content remains in client state only.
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
- Keep future features clearly marked as planned; do not imply prototype data is saved to a server.
