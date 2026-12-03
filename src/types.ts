export type Priority = 'High' | 'Medium' | 'Low'
export type Task = { id: string; title: string; description: string; priority: Priority; due: string; done: boolean; project?: string }
export type Project = { id: string; name: string; description: string; color: string; progress: number; status: string; due: string; tasks: string }
export type CalendarEvent = { id: string; title: string; date: string; time: string; kind: 'event' | 'task' | 'milestone'; color: string; detail: string }
