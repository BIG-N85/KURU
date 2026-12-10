export type Priority = 'High' | 'Medium' | 'Low'
export type ProjectStatus = 'Planning' | 'In progress' | 'Completed' | 'On hold'
export type Theme = 'dark' | 'light' | 'system'

export type Task = { id: string; title: string; description: string; priority: Priority; due: string; dueDate?: string | null; done: boolean; project?: string; projectId?: string | null }
export type Project = { id: string; name: string; description: string; color: string; progress: number; status: ProjectStatus; due: string; tasks: string; taskCount?: number; completedTaskCount?: number }
export type CalendarEvent = { id: string; title: string; date: string; time: string; kind: 'event' | 'task' | 'milestone'; color: string; detail: string; projectId?: string | null }
export type WorkspaceData = { tasks: Task[]; projects: Project[]; events: CalendarEvent[]; milestones: { id: string; projectId: string; title: string; description: string; dueDate: string | null; isCompleted: boolean; position: number }[]; displayName: string }
export type TaskInput = { title: string; description: string; priority: Priority; due: string | null; projectId?: string | null }
export type ProjectInput = { name: string; description: string; color: string; progress: number; status: ProjectStatus; due: string | null }
export type EventInput = { title: string; date: string; time: string; color: string; detail: string; projectId?: string | null }
export type UserPreferences = { theme: Theme; compactMode: boolean; suggestionsEnabled: boolean }
