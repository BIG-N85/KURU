import { CalendarBlank } from '@phosphor-icons/react'
import { useMemo, useState } from 'react'
import type { CalendarEvent, Milestone, Project, Task } from '../types'
import { localDateKey } from '../focus/focusUtils'
import { buildOrbitDays, getOrbitInsight } from '../orbit/orbitUtils'

export function Orbit({ tasks, projects, events, milestones }: { tasks: Task[]; projects: Project[]; events: CalendarEvent[]; milestones: Milestone[] }) {
  const todayKey = localDateKey()
  const days = useMemo(() => buildOrbitDays(tasks, events, milestones), [todayKey, tasks, events, milestones])
  const [selectedKey, setSelectedKey] = useState(todayKey)
  const selected = days.find((day) => day.key === selectedKey) ?? days[0]
  const insight = getOrbitInsight(days)
  const projectNames = new Map(projects.map((project) => [project.id, project.name]))

  return <section className="panel orbit-panel" aria-labelledby="orbit-title">
    <div className="orbit-header"><div><span className="section-kicker">WEEKLY OVERVIEW</span><h2 className="heading-5" id="orbit-title">KURU Orbit</h2></div><CalendarBlank size={19} aria-hidden="true" /></div>
    <p className="orbit-insight" role="status">{insight}</p>
    <div className="orbit-days" role="group" aria-label="Select a day in the next seven days">
      {days.map((day) => {
        const active = selected.key === day.key
        const load = day.itemCount >= 4 ? 'high' : day.itemCount >= 2 ? 'medium' : day.itemCount ? 'light' : 'clear'
        const summary = [
          day.tasks.length ? `${day.tasks.length} incomplete ${day.tasks.length === 1 ? 'task' : 'tasks'}` : '',
          day.events.length ? `${day.events.length} ${day.events.length === 1 ? 'event' : 'events'}` : '',
          day.milestones.length ? `${day.milestones.length} ${day.milestones.length === 1 ? 'milestone' : 'milestones'}` : '',
        ].filter(Boolean).join(', ') || 'nothing scheduled'
        return <button className={`orbit-day ${active ? 'is-selected' : ''} orbit-load-${load}`} key={day.key} aria-label={`${day.weekday}, ${day.date.toLocaleDateString('en-US', { month: 'long' })} ${day.dateNumber}: ${summary}`} aria-pressed={active} onClick={() => setSelectedKey(day.key)}>
          <span className="orbit-day-weekday">{day.weekday}</span><strong className="orbit-day-number">{day.dateNumber}</strong>
          <span className="orbit-day-indicators" aria-hidden="true">{day.tasks.length > 0 && <i className="task" />}{day.events.length > 0 && <i className="event" />}{day.milestones.length > 0 && <i className="milestone" />}</span>
          <span className="orbit-day-count" aria-hidden="true">{day.itemCount || '·'}</span>
        </button>
      })}
    </div>
    <div className="orbit-detail" aria-live="polite">
      <div className="orbit-detail-heading"><div><span className="section-kicker">SELECTED DAY</span><h3 className="title-3">{selected.date.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</h3></div><span className="orbit-detail-count">{selected.itemCount} {selected.itemCount === 1 ? 'item' : 'items'}</span></div>
      {!selected.itemCount ? <p className="orbit-empty">Nothing scheduled for this day. Enjoy the open space.</p> : <div className="orbit-items">
        {selected.tasks.map((task) => <article className="orbit-item" key={`task:${task.id}`}><i className="task" aria-hidden="true" /><div><strong>{task.title}</strong><span>Task deadline · {task.priority} priority</span></div></article>)}
        {selected.events.map((event) => <article className="orbit-item" key={`event:${event.id}`}><i className="event" aria-hidden="true" /><div><strong>{event.title}</strong><span>Calendar event · {event.time}</span></div></article>)}
        {selected.milestones.map((milestone) => <article className="orbit-item" key={`milestone:${milestone.id}`}><i className="milestone" aria-hidden="true" /><div><strong>{milestone.title}</strong><span>Project milestone · {projectNames.get(milestone.projectId) ?? 'Project'}</span></div></article>)}
      </div>}
    </div>
  </section>
}
