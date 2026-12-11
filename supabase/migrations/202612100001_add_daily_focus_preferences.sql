-- KURU Focus reuses the existing per-user preferences row; no new table or policy is needed.
ALTER TABLE public.user_preferences
  ADD COLUMN IF NOT EXISTS focus_date date,
  ADD COLUMN IF NOT EXISTS focus_slots jsonb NOT NULL DEFAULT '{"mustDo": null, "shouldDo": null, "couldDo": null}'::jsonb;
