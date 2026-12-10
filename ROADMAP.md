# KURU roadmap

## Completed

- Email and password authentication through Supabase.
- User scoped Supabase persistence for tasks, projects, events, milestones, and account preferences.
- Task create, view, edit, complete, reopen, and confirmed delete.
- Project create, view, edit, confirmed delete, and milestone progress derived from milestone records.
- Event create, view, edit, and confirmed delete. Task deadlines and milestones are derived into calendar views.
- Milestone create, view, edit, complete, reopen, and confirmed delete from the project milestone manager.
- Gimbal, a non-interactive SVG stick figure with reusable parkour pose animations, contextual task and milestone completion reactions, reduced motion support, configurable activity frequency, and a first run introduction.
- Gimbal settings and introduction dismissal persist per account in browser local storage. The existing database preference schema has no Gimbal columns, so these values are not synchronized across devices.

## Planned

- Synchronize Gimbal settings and introduction dismissal across devices if the user preference schema is extended in a later approved database phase.
- More elaborate interface aware Gimbal routes and movement sequences.
- Real AI, external information feeds, notifications, and recurring event support.
