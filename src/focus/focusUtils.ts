import type { CalendarEvent, DailyFocusSlots, FocusRecommendation, FocusSlotKey, Milestone, Project, Task } from '../types'

export const focusSlotKeys: FocusSlotKey[] = ['mustDo', 'shouldDo', 'couldDo']
export const focusSlotLabels: Record<FocusSlotKey, string> = { mustDo: 'Must Do', shouldDo: 'Should Do', couldDo: 'Could Do' }

export function emptyFocusSlots(): DailyFocusSlots {
  return { mustDo: null, shouldDo: null, couldDo: null }
}

export function updateFocusSlot(slots: DailyFocusSlots, key: FocusSlotKey, taskId: string | null): DailyFocusSlots {
  return {
    mustDo: key === 'mustDo' ? taskId : taskId && slots.mustDo === taskId ? null : slots.mustDo,
    shouldDo: key === 'shouldDo' ? taskId : taskId && slots.shouldDo === taskId ? null : slots.shouldDo,
    couldDo: key === 'couldDo' ? taskId : taskId && slots.couldDo === taskId ? null : slots.couldDo,
  }
}

export function localDateKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function parseFocusSlots(value: unknown): DailyFocusSlots {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return emptyFocusSlots()
  const slots = value as Record<string, unknown>
  const used = new Set<string>()
  const taskId = (key: FocusSlotKey) => {
    const id = slots[key]
    if (typeof id !== 'string' || used.has(id)) return null
    used.add(id)
    return id
  }
  return {
    mustDo: taskId('mustDo'),
    shouldDo: taskId('shouldDo'),
    couldDo: taskId('couldDo'),
  }
}

function dayOffset(date: string | null | undefined, today: string): number | null {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null
  const toDayNumber = (value: string) => {
    const [year, month, day] = value.split('-').map(Number)
    const timestamp = Date.UTC(year, month - 1, day)
    const parsed = new Date(timestamp)
    return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day
      ? timestamp / 86_400_000
      : null
  }
  const targetDay = toDayNumber(date)
  const currentDay = toDayNumber(today)
  return targetDay === null || currentDay === null ? null : targetDay - currentDay
}

/** Rules are deterministic: task deadlines score 15–100, priority up to 20, an active project deadline up to 30, a milestone up to 28, and a linked event up to 18. */
export function recommendTasks(tasks: Task[], projects: Project[], events: CalendarEvent[], milestones: Milestone[], selectedIds: string[], today = localDateKey()): FocusRecommendation[] {
  const selected = new Set(selectedIds)
  const projectById = new Map(projects.map((project) => [project.id, project]))
  const seenTaskIds = new Set<string>()
  return tasks.filter((task) => {
    if (task.done || selected.has(task.id) || seenTaskIds.has(task.id)) return false
    seenTaskIds.add(task.id)
    return true
  }).map((task) => {
    let score = 0
    const reasons: string[] = []
    const taskDays = dayOffset(task.dueDate, today)
    if (taskDays !== null) {
      if (taskDays < 0) { score += 100; reasons.push(`Overdue by ${Math.abs(taskDays)} ${Math.abs(taskDays) === 1 ? 'day' : 'days'}`) }
      else if (taskDays === 0) { score += 80; reasons.push('Due today') }
      else if (taskDays === 1) { score += 65; reasons.push('Due tomorrow') }
      else if (taskDays <= 3) { score += 45; reasons.push(`Due in ${taskDays} days`) }
      else if (taskDays <= 7) { score += 30; reasons.push('Due this week') }
      else if (taskDays <= 14) { score += 15; reasons.push('Due within two weeks') }
    }
    if (task.priority === 'High') { score += 20; reasons.push('High priority') }
    else if (task.priority === 'Medium') { score += 10; reasons.push('Medium priority') }

    const project = task.projectId ? projectById.get(task.projectId) : undefined
    const projectDays = project?.status !== 'Completed' ? dayOffset(project?.dueDate, today) : null
    if (projectDays !== null && projectDays < 0) {
      score += 30
      reasons.push(`Project deadline passed: ${project?.name}`)
    } else if (projectDays !== null && projectDays <= 14) {
      score += projectDays <= 7 ? 25 : 12
      reasons.push(`Related to the ${project?.name} deadline`)
    }

    const relevantMilestone = task.projectId
      ? milestones.filter((milestone) => milestone.projectId === task.projectId && !milestone.isCompleted)
        .map((milestone) => ({ milestone, days: dayOffset(milestone.dueDate, today) }))
        .filter((item): item is { milestone: Milestone; days: number } => item.days !== null && item.days <= 14)
        .sort((left, right) => milestonePoints(right.days) - milestonePoints(left.days) || left.days - right.days || compareText(left.milestone.title, right.milestone.title))[0]
      : undefined
    if (relevantMilestone) {
      score += milestonePoints(relevantMilestone.days)
      reasons.push(relevantMilestone.days < 0 ? `Overdue project milestone: ${relevantMilestone.milestone.title}` : `Upcoming project milestone: ${relevantMilestone.milestone.title}`)
    }

    const nextEvent = task.projectId
      ? events.filter((event) => event.kind === 'event' && event.projectId === task.projectId)
        .map((event) => ({ event, days: dayOffset(event.date, today) }))
        .filter((item): item is { event: CalendarEvent; days: number } => item.days !== null && item.days >= 0 && item.days <= 7)
        .sort((left, right) => left.days - right.days || compareText(left.event.title, right.event.title))[0]
      : undefined
    if (nextEvent) {
      score += nextEvent.days <= 3 ? 18 : 10
      reasons.push(`Upcoming calendar event: ${nextEvent.event.title}`)
    }
    return { task, score, reasons }
  }).filter((recommendation) => recommendation.score > 0).sort((left, right) => right.score - left.score || (dayOffset(left.task.dueDate, today) ?? Infinity) - (dayOffset(right.task.dueDate, today) ?? Infinity) || compareText(left.task.title, right.task.title) || compareText(left.task.id, right.task.id))
}

function compareText(left: string, right: string) { return left < right ? -1 : left > right ? 1 : 0 }

function milestonePoints(days: number) { return days < 0 ? 28 : days <= 7 ? 22 : 12 }
