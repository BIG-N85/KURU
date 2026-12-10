import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { EventInput, MilestoneInput, ProjectInput, TaskInput, Theme, UserPreferences, WorkspaceData } from '../types'
import { workspaceService } from '../services/workspaceService'

const emptyData: WorkspaceData = { tasks: [], projects: [], events: [], milestones: [], displayName: '' }
const defaultPreferences: UserPreferences = { theme: 'dark', compactMode: false, suggestionsEnabled: true }
export function useWorkspaceData(userId: string | undefined, fallbackName: string) {
  const [owner, setOwner] = useState<string | null>(null)
  const [data, setData] = useState(emptyData)
  const [preferences, setPreferences] = useState(defaultPreferences)
  const [hasPreferences, setHasPreferences] = useState(false)
  const [loading, setLoading] = useState(Boolean(userId))
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const busy = useRef(new Set<string>())
  const currentUser = useRef(userId)
  currentUser.current = userId

  const load = useCallback(async (id: string) => {
    setLoading(true); setError(null)
    try {
      const result = await workspaceService.load(id, fallbackName)
      if (id !== currentUser.current) return
      setOwner(id); setData(result.data)
      if (result.preferences) {
        const theme = result.preferences.theme === 'light' || result.preferences.theme === 'system' ? result.preferences.theme : 'dark'
        setPreferences({ theme, compactMode: result.preferences.compactMode, suggestionsEnabled: result.preferences.suggestionsEnabled }); setHasPreferences(true)
      } else { setPreferences(defaultPreferences); setHasPreferences(false) }
    } catch (cause) { if (id === currentUser.current) { setOwner(id); setError(cause instanceof Error ? cause.message : 'KURU could not load your workspace.') } }
    finally { if (id === currentUser.current) setLoading(false) }
  }, [fallbackName, userId])
  useEffect(() => {
    if (!userId) { setOwner(null); setData(emptyData); setPreferences(defaultPreferences); setHasPreferences(false); setLoading(false); setError(null); setNotice(null); return }
    setOwner(null); setData(emptyData); setLoading(true); void load(userId)
  }, [load, userId])

  const mutate = useCallback(async (key: string, action: () => Promise<void>, message: string) => {
    if (!userId || busy.current.has(key)) return
    busy.current.add(key); setError(null); setNotice(null)
    try { await action(); await load(userId); setNotice(message) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Your change could not be saved.'); throw cause }
    finally { busy.current.delete(key) }
  }, [load, userId])
  const savePreferences = useCallback(async (next: UserPreferences) => {
    if (!userId) return
    setPreferences(next)
    try { await workspaceService.savePreferences(userId, next); setHasPreferences(true); setError(null) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Preferences could not be saved.') }
  }, [userId])
  const visible = owner === userId ? data : emptyData
  const calendarItems = useMemo(() => [
    ...visible.events,
    ...visible.tasks.filter((task) => task.dueDate).map((task) => ({ id: `task:${task.id}`, title: task.title, date: task.dueDate as string, time: 'All day', kind: 'task' as const, color: 'amber', detail: task.project ? `Task deadline · ${task.project}` : 'Task deadline', projectId: task.projectId })),
    ...visible.milestones.filter((item) => item.dueDate).map((item) => ({ id: `milestone:${item.id}`, title: item.title, date: item.dueDate as string, time: 'All day', kind: 'milestone' as const, color: 'violet', detail: item.description, projectId: item.projectId })),
  ], [visible])
  const toggleTask = (id: string) => { const task = visible.tasks.find((item) => item.id === id); if (task) void mutate(`task:${id}`, () => workspaceService.toggleTask(userId!, id, !task.done), task.done ? 'Task marked incomplete.' : 'Task completed.').then(() => { if (!task.done) window.dispatchEvent(new CustomEvent('kuru:gimbal-reaction', { detail: { pose: 'celebrate', message: 'Another one done!', key: `task-done:${id}` } })) }).catch(() => undefined) }
  return {
    data: visible, tasks: visible.tasks, projects: visible.projects, events: calendarItems, preferences, hasPreferences, loading: loading || Boolean(userId && owner !== userId), error, notice, reload: () => userId ? load(userId) : Promise.resolve(),
    toggleTask,
    addTask: (input: TaskInput) => mutate('create-task', () => workspaceService.createTask(userId!, input), 'Task added.'),
    updateTask: (id: string, input: TaskInput) => mutate(`task:${id}`, () => workspaceService.updateTask(userId!, id, input), 'Task updated.'),
    deleteTask: (id: string) => mutate(`task:${id}`, () => workspaceService.deleteTask(userId!, id), 'Task deleted.'),
    addProject: (input: ProjectInput) => mutate('create-project', () => workspaceService.createProject(userId!, input), 'Project created.'),
    updateProject: (id: string, input: ProjectInput) => mutate(`project:${id}`, () => workspaceService.updateProject(userId!, id, input), 'Project updated.'),
    deleteProject: (id: string) => mutate(`project:${id}`, () => workspaceService.deleteProject(userId!, id), 'Project deleted.'),
    addEvent: (input: EventInput) => mutate('create-event', () => workspaceService.createEvent(userId!, input), 'Event added.'),
    updateEvent: (id: string, input: EventInput) => mutate(`event:${id}`, () => workspaceService.updateEvent(userId!, id, input), 'Event updated.'),
    deleteEvent: (id: string) => mutate(`event:${id}`, () => workspaceService.deleteEvent(userId!, id), 'Event deleted.'),
    addMilestone: (input: MilestoneInput) => mutate('create-milestone', () => workspaceService.createMilestone(userId!, input), 'Milestone added.'),
    updateMilestone: (id: string, input: MilestoneInput) => mutate(`milestone:${id}`, () => workspaceService.updateMilestone(userId!, id, input), 'Milestone updated.'),
    toggleMilestone: (id: string, isCompleted: boolean) => mutate(`milestone:${id}`, () => workspaceService.toggleMilestone(userId!, id, isCompleted), isCompleted ? 'Milestone completed.' : 'Milestone reopened.').then(() => { if (isCompleted) window.dispatchEvent(new CustomEvent('kuru:gimbal-reaction', { detail: { pose: 'celebrate', message: 'Milestone reached!', key: `milestone-done:${id}` } })) }),
    deleteMilestone: (id: string) => mutate(`milestone:${id}`, () => workspaceService.deleteMilestone(userId!, id), 'Milestone deleted.'),
    setTheme: (theme: Theme) => void savePreferences({ ...preferences, theme }),
    setCompact: (compactMode: boolean) => void savePreferences({ ...preferences, compactMode }),
    setSuggestions: (suggestionsEnabled: boolean) => void savePreferences({ ...preferences, suggestionsEnabled }),
  }
}
