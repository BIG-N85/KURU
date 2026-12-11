# KURU roadmap

## Completed

- Email and password authentication through Supabase.
- User scoped Supabase persistence for tasks, projects, events, milestones, and account preferences.
- Task create, view, edit, complete, reopen, and confirmed delete.
- Project create, view, edit, confirmed delete, and milestone progress derived from milestone records.
- Event create, view, edit, and confirmed delete. Task deadlines and milestones are derived into calendar views.
- Milestone create, view, edit, complete, reopen, and confirmed delete from the project milestone manager.
- KURU Focus daily priorities, task-backed completion, progress tracking, and deterministic deadline and project context suggestions.

## Planned

- Real AI, external information feeds, notifications, and recurring event support.

KURU Focus uses two additional columns on the existing `user_preferences` table. Apply `supabase/migrations/202612100001_add_daily_focus_preferences.sql` to the Supabase project before using Focus persistence.
