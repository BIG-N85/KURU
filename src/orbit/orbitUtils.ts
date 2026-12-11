import type { CalendarEvent, Milestone, Task } from '../types'
import { localDateKey } from '../focus/focusUtils.ts'

export type OrbitDay = {
  key: string
  date: Date
  weekday: string
  dateNumber: number
  tasks: Task[]
  events: CalendarEvent[]
  milestones: Milestone[]
  itemCount: number
}

function uniqueById<T extends { id: string }>(items: T[]) {
  const seen = new Set<string>()
  return items.filter((item) => {
    if (seen.has(item.id)) return false
    seen.add(item.id)
    return true
  })
}

/** Builds a rolling seven local-calendar-day window starting with today. */
export function buildOrbitDays(tasks: Task[], events: CalendarEvent[], milestones: Milestone[], start = new Date()): OrbitDay[] {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + index)
    return {
      key: localDateKey(date),
      date,
      weekday: date.toLocaleDateString('en-US', { weekday: 'short' }),
      dateNumber: date.getDate(),
      tasks: [] as Task[],
      events: [] as CalendarEvent[],
      milestones: [] as Milestone[],
      itemCount: 0,
    }
  })
  const byDate = new Map(days.map((day) => [day.key, day]))

  for (const task of uniqueById(tasks)) {
    if (task.done || !task.dueDate) continue
    const day = byDate.get(task.dueDate)
    if (day) day.tasks.push(task)
  }
  // The shared calendar list also contains task deadlines and milestones; only
  // source calendar events are added here so each workspace record counts once.
  for (const event of uniqueById(events.filter((item) => item.kind === 'event'))) {
    const day = byDate.get(event.date)
    if (day) day.events.push(event)
  }
  for (const milestone of uniqueById(milestones)) {
    if (milestone.isCompleted || !milestone.dueDate) continue
    const day = byDate.get(milestone.dueDate)
    if (day) day.milestones.push(milestone)
  }

  return days.map((day) => ({ ...day, itemCount: day.tasks.length + day.events.length + day.milestones.length }))
}

function itemWord(count: number) { return count === 1 ? 'item' : 'items' }

/** Short, stable insight based on the actual daily item counts. */
export function getOrbitInsight(days: OrbitDay[]) {
  const total = days.reduce((sum, day) => sum + day.itemCount, 0)
  if (!days.length || !total) return 'Your next seven days are clear.'

  const busiest = days.reduce((current, day) => day.itemCount > current.itemCount ? day : current, days[0])
  if (busiest.itemCount >= 2) {
    const weekday = busiest.date.toLocaleDateString('en-US', { weekday: 'long' })
    return `${weekday} is your busiest day, with ${busiest.itemCount} scheduled ${itemWord(busiest.itemCount)}.`
  }
  if (days[1]?.itemCount === 0 && total > 1) return `Tomorrow looks clear. You have ${total} ${itemWord(total)} later in your seven-day view.`
  if (total <= 3) return `Your week is looking manageable, with ${total} scheduled ${itemWord(total)}.`
  return `${total} scheduled ${itemWord(total)} are coming up over the next seven days.`
}
