export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

type Table<Row, Insert, Update = Partial<Insert>> = { Row: Row; Insert: Insert; Update: Update; Relationships: [] }
type Timestamps = { created_at: string; updated_at: string }
type ProjectRow = Timestamps & { id: string; user_id: string; name: string; description: string; color: string; progress: number; status: string; due_date: string | null }
type TaskRow = Timestamps & { id: string; user_id: string; project_id: string | null; title: string; description: string; priority: string; due_date: string | null; is_completed: boolean }
type EventRow = Timestamps & { id: string; user_id: string; project_id: string | null; title: string; event_date: string; event_time: string; color: string; detail: string }
type MilestoneRow = Timestamps & { id: string; user_id: string; project_id: string; title: string; description: string; due_date: string | null; is_completed: boolean; position: number }
type PreferenceRow = Timestamps & { user_id: string; theme: string; compact_mode: boolean; suggestions_enabled: boolean; focus_date: string | null; focus_slots: Json }
type ProfileRow = Timestamps & { id: string; email: string; display_name: string | null }

export type Database = { public: { Tables: {
  profiles: Table<ProfileRow, Omit<ProfileRow, keyof Timestamps> & Partial<Timestamps>>
  user_preferences: Table<PreferenceRow, Omit<PreferenceRow, keyof Timestamps> & Partial<Timestamps>>
  projects: Table<ProjectRow, Omit<ProjectRow, 'id' | keyof Timestamps> & Partial<Pick<ProjectRow, 'id' | keyof Timestamps>>>
  tasks: Table<TaskRow, Omit<TaskRow, 'id' | keyof Timestamps> & Partial<Pick<TaskRow, 'id' | keyof Timestamps>>>
  events: Table<EventRow, Omit<EventRow, 'id' | keyof Timestamps> & Partial<Pick<EventRow, 'id' | keyof Timestamps>>>
  project_milestones: Table<MilestoneRow, Omit<MilestoneRow, 'id' | keyof Timestamps> & Partial<Pick<MilestoneRow, 'id' | keyof Timestamps>>>
}; Views: Record<string, never>; Functions: Record<string, never>; Enums: Record<string, never>; CompositeTypes: Record<string, never> } }
