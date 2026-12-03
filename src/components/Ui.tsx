import { ArrowRight, CalendarBlank, Check, Clock, DotsThree, Plus } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import type { Project, Task } from '../types'

export function SectionHeading({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return <div className="section-heading"><h2 className="heading-5">{title}</h2>{action && <button className="text-action" onClick={onAction}>{action}<ArrowRight size={15} /></button>}</div>
}

export function TaskRow({ task, onToggle, compact = false }: { task: Task; onToggle: (id: string) => void; compact?: boolean }) {
  return <div className={`task-row ${task.done ? 'is-done' : ''}`}>
    <button className={`checkmark ${task.done ? 'checked' : ''}`} aria-label={task.done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`} onClick={() => onToggle(task.id)}>{task.done && <Check size={13} weight="bold" />}</button>
    <div className="task-copy"><div className="task-title">{task.title}</div>{!compact && <div className="task-description">{task.description}</div>}<div className="task-meta"><span className={`priority priority-${task.priority.toLowerCase()}`}><i />{task.priority}</span><span><CalendarBlank size={13} />{task.due}</span>{task.project && <span className="meta-project">{task.project}</span>}</div></div>
    <button className="icon-btn row-more" aria-label={`More options for ${task.title}`}><DotsThree size={20} /></button>
  </div>
}

export function ProjectCard({ project, onClick }: { project: Project; onClick?: () => void }) {
  return <article className="project-card surface-card" onClick={onClick} onKeyDown={(event) => { if (event.key === 'Enter') onClick?.() }} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined}>
    <div className="project-card-top"><span className={`project-mark ${project.color}`}><span /></span><span className="status-pill">{project.status}</span></div>
    <h3 className="title-2">{project.name}</h3><p className="body-6">{project.description}</p>
    <div className="progress-meta"><span>{project.tasks}</span><span>{project.progress}%</span></div><div className="progress-track"><span className={project.color} style={{ width: `${project.progress}%` }} /></div>
    <div className="project-card-foot"><span><Clock size={14} />Due {project.due}</span><ArrowRight size={15} /></div>
  </article>
}

export function EmptyState({ icon, title, body, action }: { icon: ReactNode; title: string; body: string; action?: ReactNode }) {
  return <div className="empty-state"><div className="empty-icon">{icon}</div><h3 className="title-2">{title}</h3><p className="body-6">{body}</p>{action}</div>
}

export function AddButton({ onClick, children = 'Add task' }: { onClick: () => void; children?: ReactNode }) {
  return <button onClick={onClick} className="button button-primary"><Plus size={17} weight="bold" />{children}</button>
}
