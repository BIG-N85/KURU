import { supabase } from '../lib/supabase'
import type { DailyFocusSlots, EventInput, MilestoneInput, ProjectInput, TaskInput, UserPreferences, WorkspaceData } from '../types'
import type { Database } from '../lib/database.types'

type Tables = Database['public']['Tables']
type ProjectRow = Tables['projects']['Row']
type TaskRow = Tables['tasks']['Row']
type EventRow = Tables['events']['Row']
type MilestoneRow = Tables['project_milestones']['Row']

function client() {
  if (!supabase) throw new Error('Supabase is not configured. Add the VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY values, then rebuild.')
  return supabase
}
function fail(error: { message: string } | null) { if (error) throw new Error(error.message) }
function dueLabel(value: string | null) {
  if (!value) return 'No date'
  const today = new Date(); const key = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  if (value === key) return 'Today'
  const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
  if (value === `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`) return 'Tomorrow'
  return new Date(`${value}T12:00:00`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
function mapRows(projectRows: ProjectRow[], taskRows: TaskRow[], eventRows: EventRow[], milestoneRows: MilestoneRow[], profile: { display_name: string | null } | null, fallback: string): WorkspaceData {
  const projects = projectRows.map((row) => {
    const related = taskRows.filter((task) => task.project_id === row.id)
    const completed = related.filter((task) => task.is_completed).length
    const relatedMilestones = milestoneRows.filter((milestone) => milestone.project_id === row.id)
    const milestoneProgress = relatedMilestones.length ? Math.round(relatedMilestones.filter((milestone) => milestone.is_completed).length / relatedMilestones.length * 100) : row.progress
    return { id: row.id, name: row.name, description: row.description, color: row.color, progress: milestoneProgress, status: row.status as ProjectRow['status'] & import('../types').Project['status'], due: dueLabel(row.due_date), dueDate: row.due_date, tasks: `${completed} of ${related.length} tasks`, taskCount: related.length, completedTaskCount: completed, milestoneCount: relatedMilestones.length, completedMilestoneCount: relatedMilestones.filter((milestone) => milestone.is_completed).length }
  })
  const projectName = new Map(projects.map((project) => [project.id, project.name]))
  const tasks = taskRows.map((row) => ({ id: row.id, title: row.title, description: row.description, priority: row.priority as TaskRow['priority'] & import('../types').Priority, due: dueLabel(row.due_date), dueDate: row.due_date, done: row.is_completed, projectId: row.project_id, project: row.project_id ? projectName.get(row.project_id) ?? '' : '' }))
  const events = eventRows.map((row) => ({ id: row.id, title: row.title, date: row.event_date, time: row.event_time, kind: 'event' as const, color: row.color, detail: row.detail, projectId: row.project_id }))
  return { projects, tasks, events, milestones: milestoneRows.map((row) => ({ id: row.id, projectId: row.project_id, title: row.title, description: row.description, dueDate: row.due_date, isCompleted: row.is_completed, position: row.position })), displayName: profile?.display_name?.trim() || fallback }
}

export const workspaceService = {
  async load(userId: string, fallback: string) {
    const db = client()
    const [projects, tasks, events, milestones, profile, preferences] = await Promise.all([
      db.from('projects').select('*').eq('user_id', userId).order('created_at'),
      db.from('tasks').select('*').eq('user_id', userId).order('created_at', { ascending: false }),
      db.from('events').select('*').eq('user_id', userId).order('event_date'),
      db.from('project_milestones').select('*').eq('user_id', userId).order('position'),
      db.from('profiles').select('display_name').eq('id', userId).maybeSingle(),
      db.from('user_preferences').select('*').eq('user_id', userId).maybeSingle(),
    ])
    fail(projects.error); fail(tasks.error); fail(events.error); fail(milestones.error); fail(profile.error); fail(preferences.error)
    return { data: mapRows(projects.data ?? [], tasks.data ?? [], events.data ?? [], milestones.data ?? [], profile.data, fallback), preferences: preferences.data ? { theme: preferences.data.theme, compactMode: preferences.data.compact_mode, suggestionsEnabled: preferences.data.suggestions_enabled } : null, focus: preferences.data ? { date: preferences.data.focus_date, slots: preferences.data.focus_slots } : null }
  },
  async createTask(userId: string, input: TaskInput) { const { error } = await client().from('tasks').insert({ user_id: userId, title: input.title, description: input.description, priority: input.priority, due_date: input.due, project_id: input.projectId ?? null, is_completed: false }); fail(error) },
  async updateTask(userId: string, id: string, input: TaskInput) { const { error } = await client().from('tasks').update({ title: input.title, description: input.description, priority: input.priority, due_date: input.due, project_id: input.projectId ?? null }).eq('user_id', userId).eq('id', id); fail(error) },
  async toggleTask(userId: string, id: string, completed: boolean) { const { error } = await client().from('tasks').update({ is_completed: completed }).eq('user_id', userId).eq('id', id); fail(error) },
  async deleteTask(userId: string, id: string) { const { error } = await client().from('tasks').delete().eq('user_id', userId).eq('id', id); fail(error) },
  async createProject(userId: string, input: ProjectInput) { const { due, ...values } = input; const { error } = await client().from('projects').insert({ user_id: userId, ...values, due_date: due }); fail(error) },
  async updateProject(userId: string, id: string, input: ProjectInput) { const { due, ...values } = input; const { error } = await client().from('projects').update({ ...values, due_date: due }).eq('user_id', userId).eq('id', id); fail(error) },
  async deleteProject(userId: string, id: string) {
    const db = client()
    const { error: milestoneError } = await db.from('project_milestones').delete().eq('user_id', userId).eq('project_id', id)
    fail(milestoneError)
    const { error } = await db.from('projects').delete().eq('user_id', userId).eq('id', id)
    fail(error)
  },
  async createEvent(userId: string, input: EventInput) { const { error } = await client().from('events').insert({ user_id: userId, title: input.title, event_date: input.date, event_time: input.time, color: input.color, detail: input.detail, project_id: input.projectId ?? null }); fail(error) },
  async updateEvent(userId: string, id: string, input: EventInput) { const { error } = await client().from('events').update({ title: input.title, event_date: input.date, event_time: input.time, color: input.color, detail: input.detail, project_id: input.projectId ?? null }).eq('user_id', userId).eq('id', id); fail(error) },
  async deleteEvent(userId: string, id: string) { const { error } = await client().from('events').delete().eq('user_id', userId).eq('id', id); fail(error) },
  async createMilestone(userId: string, input: MilestoneInput) { const { error } = await client().from('project_milestones').insert({ user_id: userId, project_id: input.projectId, title: input.title, description: input.description, due_date: input.dueDate, position: input.position, is_completed: false }); fail(error) },
  async updateMilestone(userId: string, id: string, input: MilestoneInput) { const { error } = await client().from('project_milestones').update({ project_id: input.projectId, title: input.title, description: input.description, due_date: input.dueDate, position: input.position }).eq('user_id', userId).eq('id', id); fail(error) },
  async toggleMilestone(userId: string, id: string, isCompleted: boolean) { const { error } = await client().from('project_milestones').update({ is_completed: isCompleted }).eq('user_id', userId).eq('id', id); fail(error) },
  async deleteMilestone(userId: string, id: string) { const { error } = await client().from('project_milestones').delete().eq('user_id', userId).eq('id', id); fail(error) },
  async savePreferences(userId: string, input: UserPreferences) {
    const db = client()
    const values = { theme: input.theme, compact_mode: input.compactMode, suggestions_enabled: input.suggestionsEnabled }
    const { data, error } = await db.from('user_preferences').update(values).eq('user_id', userId).select('user_id').maybeSingle()
    fail(error)
    if (!data) {
      const { error: insertError } = await db.from('user_preferences').insert({ user_id: userId, ...values, focus_date: null, focus_slots: { mustDo: null, shouldDo: null, couldDo: null } })
      fail(insertError)
    }
  },
  async saveDailyFocus(userId: string, date: string, slots: DailyFocusSlots, preferences: UserPreferences) {
    const db = client()
    const values = { focus_date: date, focus_slots: slots }
    const { data, error } = await db.from('user_preferences').update(values).eq('user_id', userId).select('user_id').maybeSingle()
    fail(error)
    if (!data) {
      const { error: insertError } = await db.from('user_preferences').insert({ user_id: userId, theme: preferences.theme, compact_mode: preferences.compactMode, suggestions_enabled: preferences.suggestionsEnabled, ...values })
      fail(insertError)
    }
  },
}
