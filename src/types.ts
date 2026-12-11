export type Priority = 'High' | 'Medium' | 'Low'
export type ProjectStatus = 'Planning' | 'In progress' | 'Completed' | 'On hold'
export type Theme = 'dark' | 'light' | 'system'

export type Task = { id: string; title: string; description: string; priority: Priority; due: string; dueDate?: string | null; done: boolean; project?: string; projectId?: string | null }
export type FocusCategory = 'Must Do' | 'Should Do' | 'Could Do'
export type FocusSlotKey = 'mustDo' | 'shouldDo' | 'couldDo'
export type DailyFocusSlots = Record<FocusSlotKey, string | null>
export type FocusRecommendation = { task: Task; score: number; reasons: string[] }
export type Project = { id: string; name: string; description: string; color: string; progress: number; status: ProjectStatus; due: string; dueDate?: string | null; tasks: string; taskCount?: number; completedTaskCount?: number; milestoneCount?: number; completedMilestoneCount?: number }
export type CalendarEvent = { id: string; title: string; date: string; time: string; kind: 'event' | 'task' | 'milestone'; color: string; detail: string; projectId?: string | null }
export type WorkspaceData = { tasks: Task[]; projects: Project[]; events: CalendarEvent[]; milestones: { id: string; projectId: string; title: string; description: string; dueDate: string | null; isCompleted: boolean; position: number }[]; displayName: string }
export type TaskInput = { title: string; description: string; priority: Priority; due: string | null; projectId?: string | null }
export type ProjectInput = { name: string; description: string; color: string; progress: number; status: ProjectStatus; due: string | null }
export type EventInput = { title: string; date: string; time: string; color: string; detail: string; projectId?: string | null }
export type Milestone = { id: string; projectId: string; title: string; description: string; dueDate: string | null; isCompleted: boolean; position: number }
export type MilestoneInput = { projectId: string; title: string; description: string; dueDate: string | null; position: number }
export type UserPreferences = { theme: Theme; compactMode: boolean; suggestionsEnabled: boolean }
