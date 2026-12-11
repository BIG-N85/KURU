import { ArrowLeft, ArrowRight, Bell, BookOpen, CalendarBlank, CaretLeft, CaretRight, Check, CheckCircle, Clock, Compass, FolderOpen, Lightbulb, MagnifyingGlass, Plus, SignOut, Sparkle, SunHorizon, Trash, PencilSimple, Flag, X } from '@phosphor-icons/react'
import { useEffect, useMemo, useState, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import type { CalendarEvent, DailyFocusSlots, FocusSlotKey, Milestone, Project, Task } from '../types'
import { AddButton, EmptyState, ProjectCard, TaskRow } from '../components/Ui'
import { Field, Modal } from '../components/Modal'
import { ConfirmDialog } from '../components/ConfirmDialog'
import { Orbit } from '../components/Orbit'
import { focusSlotKeys, focusSlotLabels, localDateKey, recommendTasks, updateFocusSlot } from '../focus/focusUtils'

type PageProps = {
  tasks: Task[]
  projects: Project[]
  events: CalendarEvent[]
  onToggleTask: (id: string, announceSuccess?: boolean) => void
  onAddTask: (task: Omit<Task, 'id' | 'done'>) => Promise<void>
  onUpdateTask: (id: string, task: Omit<Task, 'id' | 'done'>) => Promise<void>
  onDeleteTask: (id: string) => Promise<void>
  onAddProject: (project: Omit<Project, 'id'>) => Promise<void>
  onUpdateProject: (id: string, project: Omit<Project, 'id'>) => Promise<void>
  onDeleteProject: (id: string) => Promise<void>
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => Promise<void>
  onUpdateEvent: (id: string, event: Omit<CalendarEvent, 'id'>) => Promise<void>
  onDeleteEvent: (id: string) => Promise<void>
  onAddMilestone: (milestone: Omit<Milestone, 'id' | 'isCompleted'>) => Promise<void>
  onUpdateMilestone: (id: string, milestone: Omit<Milestone, 'id' | 'isCompleted'>) => Promise<void>
  onToggleMilestone: (id: string, completed: boolean) => Promise<void>
  onDeleteMilestone: (id: string) => Promise<void>
  milestones: Milestone[]
  focusSlots: DailyFocusSlots
  onSaveDailyFocus: (date: string, slots: DailyFocusSlots) => Promise<void>
  onTheme: (theme: 'light' | 'dark' | 'system') => void
  theme: string
  compact: boolean
  setCompact: (value: boolean) => void
  suggestions: boolean
  setSuggestions: (value: boolean) => void
  userEmail: string
  displayName: string
  emailVerified: boolean
  onSignOut: () => Promise<void>
  signOutError: string | null
}

function TaskForm({ onSave, onClose, task, projects }: { onSave: PageProps['onAddTask']; onClose: () => void; task?: Task; projects: Project[] }) {
  const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get('title')).trim()
    if (!title) return
    setSaving(true)
    const projectId = String(data.get('projectId') || '') || null
    try { await onSave({ title, description: String(data.get('description')).trim(), priority: String(data.get('priority')) as Task['priority'], due: String(data.get('due')).trim(), projectId, project: projects.find((project) => project.id === projectId)?.name ?? '' }); onClose() }
    catch { /* The workspace error banner keeps the form available for correction or retry. */ }
    finally { setSaving(false) }
  }
  return <Modal title={task ? 'Edit task' : 'Add a task'} onClose={onClose} onSubmit={submit} submitLabel={task ? 'Save changes' : 'Add task'} busy={saving}>
    <div className="form-fields">
      <Field label="Task title"><input name="title" required autoFocus defaultValue={task?.title} placeholder="What needs to get done?" /></Field>
      <Field label="Description"><textarea name="description" rows={3} defaultValue={task?.description} placeholder="Add a little more detail" /></Field>
      <div className="field-grid"><Field label="Priority"><select name="priority" defaultValue={task?.priority ?? 'Medium'}><option>High</option><option>Medium</option><option>Low</option></select></Field><Field label="Due"><input name="due" type="date" defaultValue={task?.dueDate ?? ''} /></Field></div>
      <Field label="Project"><select name="projectId" defaultValue={task?.projectId ?? projects.find((project) => project.name === task?.project)?.id ?? ''}><option value="">No project</option>{projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}</select></Field>
    </div>
  </Modal>
}

function ProjectForm({ onSave, onClose, project }: { onSave: (project: Omit<Project, 'id'>) => Promise<void>; onClose: () => void; project?: Project }) {
  const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const name = String(data.get('name')).trim()
    if (!name) return
    setSaving(true)
    try { await onSave({ name, description: String(data.get('description')).trim(), status: String(data.get('status') || project?.status || 'Planning') as Project['status'], progress: project?.progress ?? 0, color: String(data.get('color') || project?.color || 'blue'), due: String(data.get('due') || ''), dueDate: String(data.get('due') || '') || null, tasks: project?.tasks ?? '0 tasks' }); onClose() }
    catch { /* Keep the form open when persistence fails. */ }
    finally { setSaving(false) }
  }
  return <Modal title={project ? 'Edit project' : 'Create a project'} onClose={onClose} onSubmit={submit} submitLabel={project ? 'Save changes' : 'Create project'} busy={saving}><div className="form-fields"><Field label="Project name"><input name="name" required autoFocus defaultValue={project?.name} placeholder="Give it a name" /></Field><Field label="Description"><textarea name="description" rows={3} defaultValue={project?.description} placeholder="What are you working toward?" /></Field><div className="field-grid"><Field label="Status"><select name="status" defaultValue={project?.status ?? 'Planning'}><option>Planning</option><option>In progress</option><option>On hold</option><option>Completed</option></select></Field><Field label="Color"><select name="color" defaultValue={project?.color ?? 'blue'}><option value="blue">Blue</option><option value="green">Green</option><option value="violet">Violet</option><option value="amber">Amber</option></select></Field></div><Field label="Target date"><input name="due" type="date" defaultValue={project?.dueDate ?? ''} /></Field></div></Modal>
}

function EventForm({ onSave, onClose, initialDate, event: initialEvent, projects }: { onSave: (event: Omit<CalendarEvent, 'id'>) => Promise<void>; onClose: () => void; initialDate: string; event?: CalendarEvent; projects: Project[] }) {
  const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const title = String(data.get('title')).trim()
    if (!title) return
    setSaving(true)
    try { await onSave({ title, date: String(data.get('date')), time: String(data.get('time')) || 'All day', kind: 'event', color: String(data.get('color') || 'blue'), detail: String(data.get('detail')).trim(), projectId: String(data.get('projectId') || '') || null }); onClose() }
    catch { /* Keep the form open when persistence fails. */ }
    finally { setSaving(false) }
  }
  return <Modal title={initialEvent ? 'Edit event' : 'Create an event'} onClose={onClose} onSubmit={submit} submitLabel={initialEvent ? 'Save changes' : 'Add event'} busy={saving}><div className="form-fields"><Field label="Event name"><input name="title" required autoFocus defaultValue={initialEvent?.title} placeholder="What is happening?" /></Field><div className="field-grid"><Field label="Date"><input name="date" type="date" defaultValue={initialEvent?.date ?? initialDate} required /></Field><Field label="Time"><input name="time" defaultValue={initialEvent?.time ?? 'All day'} placeholder="3:30 PM or All day" /></Field></div><div className="field-grid"><Field label="Color"><select name="color" defaultValue={initialEvent?.color ?? 'blue'}><option value="blue">Blue</option><option value="green">Green</option><option value="violet">Violet</option><option value="amber">Amber</option></select></Field><Field label="Project"><select name="projectId" defaultValue={initialEvent?.projectId ?? ''}><option value="">No project</option>{projects.map((project) => <option value={project.id} key={project.id}>{project.name}</option>)}</select></Field></div><Field label="Details"><input name="detail" defaultValue={initialEvent?.detail} placeholder="Location or notes" /></Field></div></Modal>
}

function DailyFocus({ tasks, projects, events, milestones, focusSlots, onSaveDailyFocus, onToggleTask, displayName, suggestions: showSuggestions }: Pick<PageProps, 'tasks' | 'projects' | 'events' | 'milestones' | 'focusSlots' | 'onSaveDailyFocus' | 'onToggleTask' | 'displayName' | 'suggestions'>) {
  const [pickerSlot, setPickerSlot] = useState<FocusSlotKey | null>(null)
  const [pickerTaskId, setPickerTaskId] = useState('')
  const [saving, setSaving] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const today = new Date()
  const taskById = new Map(tasks.map((task) => [task.id, task]))
  const selectedIds = focusSlotKeys.map((key) => focusSlots[key]).filter((id): id is string => Boolean(id && taskById.has(id)))
  const selected = focusSlotKeys.map((key) => ({ key, task: focusSlots[key] ? taskById.get(focusSlots[key]!) : undefined }))
  const completedCount = selected.filter(({ task }) => task?.done).length
  const progress = selected.length ? Math.round(completedCount / selected.length * 100) : 0
  const suggestions = recommendTasks(tasks, projects, events, milestones, selectedIds).slice(0, 3)
  const greeting = today.getHours() < 12 ? 'Good morning' : today.getHours() < 17 ? 'Good afternoon' : 'Good evening'

  const persistSlots = async (next: DailyFocusSlots) => {
    setLocalError(null); setSaving(true)
    try { await onSaveDailyFocus(localDateKey(), next); return true }
    catch { setLocalError('Your daily priorities could not be saved. Please try again.'); return false }
    finally { setSaving(false) }
  }
  const openPicker = (key: FocusSlotKey) => {
    const available = tasks.some((task) => (!task.done || task.id === focusSlots[key]) && focusSlotKeys.every((other) => other === key || focusSlots[other] !== task.id))
    setLocalError(null)
    if (!available) { setLocalError('Add another open task from Tasks before choosing or replacing a priority.'); return }
    setPickerSlot(key); setPickerTaskId(focusSlots[key] ?? '')
  }
  const savePickedTask = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!pickerSlot || !pickerTaskId) return
    const next = updateFocusSlot(focusSlots, pickerSlot, pickerTaskId)
    if (await persistSlots(next)) setPickerSlot(null)
  }
  const addSuggestion = (id: string) => {
    const openSlot = focusSlotKeys.find((key) => !focusSlots[key])
    if (openSlot) void persistSlots(updateFocusSlot(focusSlots, openSlot, id))
  }
  const candidates = tasks.filter((task) => !selectedIds.some((id) => id !== (pickerSlot ? focusSlots[pickerSlot] : null) && id === task.id) && (!task.done || task.id === (pickerSlot ? focusSlots[pickerSlot] : null)))
  const removeTask = (key: FocusSlotKey) => void persistSlots(updateFocusSlot(focusSlots, key, null))

  return <section className="panel focus-panel" aria-labelledby="focus-title">
    <div className="focus-top"><div><span className="section-kicker">KURU FOCUS · {today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</span><h2 className="heading-5" id="focus-title">{greeting}, {displayName}</h2><p className="caption-2">Choose three things that would make today feel well spent.</p></div><span className="focus-mark"><Flag size={17} /></span></div>
    <div className="focus-progress"><div className="focus-progress-label"><strong>Daily progress</strong><span>{completedCount} of {selected.length} complete</span></div><div className="progress-track" role="progressbar" aria-label="Daily focus progress" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}><span style={{ '--progress': progress / 100 } as React.CSSProperties} /></div></div>
    <div className="focus-slots">{selected.map(({ key, task }) => <article className={`focus-slot ${task?.done ? 'is-done' : ''}`} key={key}>
      <div className="focus-slot-label"><span>{focusSlotLabels[key]}</span><span className="focus-slot-index">0{focusSlotKeys.indexOf(key) + 1}</span></div>
      {task ? <div className="focus-task-row"><button className={`checkmark ${task.done ? 'checked' : ''}`} aria-label={task.done ? `Mark ${task.title} incomplete` : `Complete ${task.title}`} aria-pressed={task.done} disabled={saving} onClick={() => onToggleTask(task.id, false)}>{task.done && <Check size={13} weight="bold" />}</button><div className="focus-task-copy"><strong>{task.title}</strong><span>{task.done ? 'Completed' : `${task.priority} priority${task.dueDate ? ` · Due ${task.due}` : ''}`}</span></div><button className="icon-btn focus-slot-action" aria-label={`Replace ${focusSlotLabels[key]} priority`} disabled={saving} onClick={() => openPicker(key)}><PencilSimple size={15} /></button><button className="icon-btn focus-slot-action" aria-label={`Remove ${focusSlotLabels[key]} priority`} disabled={saving} onClick={() => removeTask(key)}><X size={16} /></button></div> : <button className="focus-empty-slot" disabled={saving} onClick={() => openPicker(key)}><Plus size={16} /><span>Add a task</span></button>}
    </article>)}</div>
    {!selected.length && <p className="focus-empty-copy">No priorities yet. Pick one task to give your day a clear starting point.</p>}
    {localError && <p className="focus-error" role="alert">{localError}</p>}
    {showSuggestions && <div className="focus-suggestions"><div className="focus-suggestion-heading"><div><span className="section-kicker">SMART SUGGESTIONS</span><p className="caption-2">Based on deadlines, priority, events, and milestones.</p></div><Sparkle size={16} /></div>
      {suggestions.length ? <div className="focus-suggestion-list">{suggestions.map(({ task, reasons }) => <article className="focus-suggestion" key={task.id}><div><strong>{task.title}</strong><p>{reasons.join(' · ')}</p></div><button className="button button-quiet" aria-label={`Add ${task.title} to daily focus`} disabled={saving || focusSlotKeys.every((key) => Boolean(focusSlots[key]))} onClick={() => addSuggestion(task.id)}><Plus size={15} />Add</button></article>)}</div> : <p className="focus-suggestion-empty">No open task matches the suggestion rules yet. Add a due date, priority, or project connection to see relevant suggestions.</p>}
    </div>}
    {pickerSlot && <Modal title={`Choose a ${focusSlotLabels[pickerSlot].toLowerCase()} priority`} onClose={() => setPickerSlot(null)} onSubmit={savePickedTask} submitLabel="Save priority" busy={saving}><div className="form-fields"><Field label="Choose an existing task"><select autoFocus required value={pickerTaskId} onChange={(event) => setPickerTaskId(event.target.value)}><option value="" disabled>Select a task</option>{candidates.map((task) => <option key={task.id} value={task.id}>{task.title}{task.done ? ' · Completed' : ''}</option>)}</select></Field>{!candidates.length && <p className="caption-2">There are no other open tasks to add. Create one from Tasks first.</p>}</div></Modal>}
  </section>
}

export function DashboardPage({ tasks, projects, events, milestones, focusSlots, onSaveDailyFocus, onToggleTask, onAddTask, onUpdateTask, suggestions, displayName }: PageProps) {
  const [taskToEdit, setTaskToEdit] = useState<Task | null>(null)
  const [showTaskForm, setShowTaskForm] = useState(false)
  const navigate = useNavigate()
  const today = new Date()
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const todayTasks = tasks.filter((task) => task.due === 'Today')
  const openTasks = todayTasks.filter((task) => !task.done)
  const todayEvents = events.filter((event) => event.date === todayKey)
  return <div className="dashboard-page">
    <div className="dashboard-heading"><div><div className="eyebrow">{today.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }).toUpperCase()}</div><h1 className="heading-3">Your day, in focus <span className="greeting-icon">✳</span></h1><p className="body-6">A little clarity for a full day.</p></div><button className="button button-primary" onClick={() => setShowTaskForm(true)}><Plus size={17} />Quick add</button></div>
    <DailyFocus tasks={tasks} projects={projects} events={events} milestones={milestones} focusSlots={focusSlots} onSaveDailyFocus={onSaveDailyFocus} onToggleTask={onToggleTask} displayName={displayName} suggestions={suggestions} />
    <section className="briefing-card" aria-labelledby="briefing-title"><div className="briefing-top"><div className="briefing-label"><span className="briefing-icon"><Sparkle size={16} weight="fill" /></span><span className="caption-3">YOUR DAILY BRIEFING</span></div><span className="briefing-date">02 <small>DEC</small></span></div><div className="briefing-content"><div><h2 id="briefing-title" className="heading-4">A steady start is within reach.</h2><p className="briefing-copy">Your lab report is the main thing to finish today. The study group gives you a good window to check your notes together.</p></div><div className="briefing-focus"><span className="focus-ring"><Clock size={17} /></span><span><strong>2 hours</strong><small>of focus time</small></span></div></div><div className="briefing-bottom"><span className="briefing-status"><i />Plan with a clear head</span><button className="text-action" onClick={() => setShowTaskForm(true)}>Plan my day<ArrowRight size={15} /></button></div></section>

    <Orbit tasks={tasks} projects={projects} events={events} milestones={milestones} />

    <div className="dashboard-grid"><div className="dashboard-main">
      <section className="panel task-panel dashboard-tasks"><div className="section-heading"><div><span className="section-kicker">YOUR PRIORITIES</span><h2 className="heading-5">Today’s tasks <span className="heading-count">{openTasks.length}</span></h2></div><button className="text-action" onClick={() => navigate('/tasks')}>All tasks<ArrowRight size={15} /></button></div><div className="task-list">{todayTasks.length ? todayTasks.map((task) => <TaskRow key={task.id} task={task} onToggle={onToggleTask} onEdit={() => setTaskToEdit(task)} compact />) : <EmptyState icon={<CheckCircle size={24} />} title="All caught up" body="You have no tasks due today." />}</div><button className="add-inline" onClick={() => setShowTaskForm(true)}><Plus size={16} />Add a task</button></section>
      <section className="dashboard-projects"><div className="section-heading"><div><span className="section-kicker">KEEP MOMENTUM</span><h2 className="heading-5">Projects in motion</h2></div><button className="text-action" onClick={() => navigate('/projects')}>All projects<ArrowRight size={15} /></button></div><div className="project-mini-grid">{projects.slice(0, 2).map((project) => <ProjectCard key={project.id} project={project} />)}</div></section>
    </div><aside className="dashboard-side">
      <section className="panel agenda-panel"><div className="section-heading"><div><span className="section-kicker">ON YOUR CALENDAR</span><h2 className="heading-5">Coming up</h2></div><button className="icon-btn" aria-label="Open calendar" onClick={() => navigate('/calendar')}><ArrowRight size={17} /></button></div><div className="agenda-date"><div className="date-tile"><strong>02</strong><span>WED</span></div><div><h3 className="title-3">Today</h3><p className="caption-2">December 2</p></div></div><div className="agenda-list">{todayEvents.map((event) => <button className="agenda-item" key={event.id} onClick={() => navigate('/calendar')}><span className={`event-dot ${event.color}`} /><span className="agenda-event-copy"><strong>{event.title}</strong><small>{event.time}</small></span><ArrowRight size={15} /></button>)}{todayTasks.filter((task) => !todayEvents.some((event) => event.title.toLowerCase() === task.title.toLowerCase())).slice(0, 2).map((task) => <button className="agenda-item" key={task.id} onClick={() => navigate('/tasks')}><span className="event-dot amber" /><span className="agenda-event-copy"><strong>{task.title}</strong><small>Task due today</small></span><ArrowRight size={15} /></button>)}{!todayEvents.length && !todayTasks.length && <p className="body-6">Nothing on the calendar today.</p>}</div><button className="agenda-calendar-link" onClick={() => navigate('/calendar')}>Open calendar<ArrowRight size={14} /></button></section>
      {suggestions && <section className="insight-panel"><div className="insight-symbol"><SunHorizon size={18} /></div><div><span className="caption-3">A SMALL REMINDER</span><p>Make room for a real break between study sessions.</p></div></section>}
      {suggestions && <section className="info-card"><div className="info-heading"><div className="info-icon"><Lightbulb size={17} /></div><div><span className="caption-3">A GOOD THING TO KNOW</span><span className="caption-5">From your reading list</span></div></div><p>Short breaks can help you return to a tricky problem with fresh attention.</p><button className="text-action" onClick={() => navigate('/discover')}>Explore a topic<ArrowRight size={15} /></button></section>}
    </aside></div>
    {showTaskForm && <TaskForm projects={projects} onSave={onAddTask} onClose={() => setShowTaskForm(false)} />}
    {taskToEdit && <TaskForm projects={projects} task={taskToEdit} onSave={(updates) => onUpdateTask(taskToEdit.id, updates)} onClose={() => setTaskToEdit(null)} />}
  </div>
}

export function TasksPage({ tasks, projects, onToggleTask, onAddTask, onUpdateTask, onDeleteTask, compact }: PageProps) {
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('All tasks')
  const [priorityFilter, setPriorityFilter] = useState('All priorities')
  const [editing, setEditing] = useState<Task | null>(null)
  const [open, setOpen] = useState(false)
  const [deleting, setDeleting] = useState<Task | null>(null)
  const [deletingBusy, setDeletingBusy] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  useEffect(() => { if ((location.state as { quickAdd?: boolean } | null)?.quickAdd) { setOpen(true); navigate(location.pathname, { replace: true, state: null }) } }, [location, navigate])
  const filtered = useMemo(() => tasks.filter((task) => `${task.title} ${task.description} ${task.project ?? ''}`.toLowerCase().includes(query.toLowerCase())).filter((task) => statusFilter === 'All tasks' || (statusFilter === 'To do' ? !task.done : task.done)).filter((task) => priorityFilter === 'All priorities' || task.priority === priorityFilter), [priorityFilter, query, statusFilter, tasks])
  const groups = [{ title: 'Today', rows: filtered.filter((task) => task.due === 'Today') }, { title: 'Upcoming', rows: filtered.filter((task) => task.due !== 'Today') }]
  return <div className="tasks-page"><div className="page-intro"><div><div className="eyebrow">YOUR WORKSPACE · {tasks.length} {tasks.length === 1 ? 'TASK' : 'TASKS'}</div><h1 className="heading-3">Tasks</h1><p className="body-6">Keep the next right thing in view.</p></div><AddButton onClick={() => setOpen(true)}>New task</AddButton></div>
    <div className="task-workspace-bar"><label className="search-box"><MagnifyingGlass size={17} /><input aria-label="Search tasks" placeholder="Search tasks" value={query} onChange={(event) => setQuery(event.target.value)} /></label><label className="select-wrap"><span className="sr-only">Filter tasks by status</span><select aria-label="Filter tasks by status" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}><option>All tasks</option><option>To do</option><option>Completed</option></select></label><label className="select-wrap priority-filter"><span className="sr-only">Filter tasks by priority</span><select aria-label="Filter tasks by priority" value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value)}><option>All priorities</option><option>High</option><option>Medium</option><option>Low</option></select></label><span className="task-result-count">{filtered.length} {filtered.length === 1 ? 'task' : 'tasks'}</span></div>
    <div className="tasks-page-list">{groups.map((group) => group.rows.length > 0 && <section className="task-group" key={group.title}><div className="group-heading"><h2 className="title-2">{group.title}</h2><span className="count-pill">{group.rows.length}</span></div>{group.rows.map((task) => <TaskRow key={task.id} task={task} onToggle={onToggleTask} onEdit={() => setEditing(task)} onDelete={() => setDeleting(task)} compact={compact} />)}</section>)}{filtered.length === 0 && <section className="empty-workspace"><EmptyState icon={<CheckCircle size={25} />} title="No tasks found" body={query || statusFilter !== 'All tasks' || priorityFilter !== 'All priorities' ? 'Try changing your search or filters.' : 'Add a task to give your day a starting point.'} action={<AddButton onClick={() => setOpen(true)} />}/></section>}</div>
    {open && <TaskForm projects={projects} onSave={onAddTask} onClose={() => setOpen(false)} />}{editing && <TaskForm projects={projects} task={editing} onSave={(updates) => onUpdateTask(editing.id, updates)} onClose={() => setEditing(null)} />}
    {deleting && <ConfirmDialog title="Delete task?" message={`“${deleting.title}” will be permanently deleted.`} busy={deletingBusy} onClose={() => setDeleting(null)} onConfirm={() => { setDeletingBusy(true); void onDeleteTask(deleting.id).then(() => setDeleting(null)).catch(() => undefined).finally(() => setDeletingBusy(false)) }} />}
  </div>
}

function MilestoneForm({ project, milestone, onSave, onClose }: { project: Project; milestone?: Milestone; onSave: (input: Omit<Milestone, 'id' | 'isCompleted'>) => Promise<void>; onClose: () => void }) {
  const [saving, setSaving] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const title = String(form.get('title')).trim()
    if (!title) return
    setSaving(true)
    try { await onSave({ projectId: project.id, title, description: String(form.get('description')).trim(), dueDate: String(form.get('dueDate')) || null, position: milestone?.position ?? project.milestoneCount ?? 0 }); onClose() }
    catch { /* Keep the dialog open; the shared workspace banner reports the error. */ }
    finally { setSaving(false) }
  }
  return <Modal title={milestone ? 'Edit milestone' : 'Add milestone'} onClose={onClose} onSubmit={submit} submitLabel={milestone ? 'Save changes' : 'Add milestone'} busy={saving}><div className="form-fields"><Field label="Milestone title"><input name="title" required autoFocus defaultValue={milestone?.title} /></Field><Field label="Description"><textarea name="description" rows={3} defaultValue={milestone?.description} /></Field><Field label="Due date"><input name="dueDate" type="date" defaultValue={milestone?.dueDate ?? ''} /></Field></div></Modal>
}

export function ProjectsPage({ projects, milestones, onAddProject, onUpdateProject, onDeleteProject, onAddMilestone, onUpdateMilestone, onToggleMilestone, onDeleteMilestone }: PageProps) {
  const [open, setOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [deletingProject, setDeletingProject] = useState<Project | null>(null)
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [milestoneProject, setMilestoneProject] = useState<Project | null>(null)
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null)
  const [milestoneFormOpen, setMilestoneFormOpen] = useState(false)
  const [deletingMilestone, setDeletingMilestone] = useState<Milestone | null>(null)
  const [confirmBusy, setConfirmBusy] = useState(false)
  const activeProjects = projects.filter((project) => project.status === 'In progress')
  const projectMilestones = activeProject ? milestones.filter((item) => item.projectId === activeProject.id).sort((a, b) => a.position - b.position) : []
  const milestoneSave = editingMilestone ? (input: Omit<Milestone, 'id' | 'isCompleted'>) => onUpdateMilestone(editingMilestone.id, input) : onAddMilestone
  return <div className="projects-page"><div className="page-intro"><div><div className="eyebrow">MAKE PROGRESS VISIBLE</div><h1 className="heading-3">Projects</h1><p className="body-6">A home for the bigger things you’re working on.</p></div><AddButton onClick={() => setOpen(true)}>New project</AddButton></div>
    <section className="project-summary" aria-label="Project summary"><div className="project-summary-intro"><span className="section-kicker">YOUR PORTFOLIO</span><strong>Steady progress<br />is still progress.</strong></div><div className="project-metric"><span className="caption-3">IN MOTION</span><strong>{activeProjects.length.toString().padStart(2, '0')}</strong><small>active projects</small></div><div className="project-metric"><span className="caption-3">ACROSS</span><strong>{projects.length.toString().padStart(2, '0')}</strong><small>total projects</small></div><div className="project-metric next-milestone"><span className="caption-3">NEXT DEADLINE</span><strong>{projects[0]?.due ?? '—'}</strong><small>{projects[0]?.name ?? 'No projects yet'}</small></div></section>
    {projects.length ? <div className="projects-grid">{projects.map((project) => <article className="project-management-card" key={project.id}><ProjectCard project={project} /><div className="project-actions"><button className="text-action" onClick={() => setActiveProject(project)}>Milestones <span className="count-pill">{project.completedMilestoneCount ?? 0}/{project.milestoneCount ?? 0}</span></button><button className="icon-btn" aria-label={`Edit ${project.name}`} onClick={() => setEditingProject(project)}><PencilSimple size={16} /></button><button className="icon-btn" aria-label={`Delete ${project.name}`} onClick={() => setDeletingProject(project)}><Trash size={16} /></button></div></article>)}</div> : <section className="empty-workspace"><EmptyState icon={<FolderOpen size={25} />} title="Start with a project" body="Bring related tasks together and see your progress over time." action={<AddButton onClick={() => setOpen(true)}>Create project</AddButton>} /></section>}
    <section className="milestone-section"><div className="section-heading"><div><span className="section-kicker">DATES TO KEEP IN SIGHT</span><h2 className="heading-5">Upcoming milestones</h2></div></div><div className="milestone-list">{milestones.filter((item) => item.dueDate && !item.isCompleted).sort((a, b) => (a.dueDate ?? '').localeCompare(b.dueDate ?? '')).map((item) => { const project = projects.find((candidate) => candidate.id === item.projectId); const date = new Date(`${item.dueDate}T12:00:00`); return <article className="milestone-row" key={item.id}><span className="milestone-date"><strong>{date.getDate().toString().padStart(2, '0')}</strong><small>{date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase()}</small></span><span className="milestone-mark violet" /><div><h3 className="title-4">{item.title}</h3><span className="caption-5">{project?.name ?? 'Project'} · {date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></div></article> })}{!milestones.some((item) => item.dueDate && !item.isCompleted) && <p className="caption-2">No upcoming milestones yet.</p>}</div></section>
    {open && <ProjectForm onSave={onAddProject} onClose={() => setOpen(false)} />}
    {editingProject && <ProjectForm project={editingProject} onSave={(input) => onUpdateProject(editingProject.id, input)} onClose={() => setEditingProject(null)} />}
    {deletingProject && <ConfirmDialog title="Delete project?" message={`“${deletingProject.name}” and its milestones will be permanently deleted. Tasks and events will be detached from this project.`} busy={confirmBusy} onClose={() => setDeletingProject(null)} onConfirm={() => { setConfirmBusy(true); void onDeleteProject(deletingProject.id).then(() => setDeletingProject(null)).catch(() => undefined).finally(() => setConfirmBusy(false)) }} />}
    {activeProject && <Modal title={`${activeProject.name} milestones`} onClose={() => setActiveProject(null)}><div className="milestone-manager"><div className="milestone-progress"><span className="caption-2">Milestone progress</span><strong>{projectMilestones.filter((item) => item.isCompleted).length} of {projectMilestones.length} complete</strong></div>{projectMilestones.map((item) => <article className="milestone-manage-row" key={item.id}><label className="milestone-check"><input type="checkbox" checked={item.isCompleted} onChange={(event) => void onToggleMilestone(item.id, event.target.checked).catch(() => undefined)} /><span>{item.title}</span></label><div className="milestone-manage-actions"><button className="icon-btn" aria-label={`Edit ${item.title}`} onClick={() => { setEditingMilestone(item); setMilestoneProject(activeProject); setMilestoneFormOpen(true); setActiveProject(null) }}><PencilSimple size={15} /></button><button className="icon-btn" aria-label={`Delete ${item.title}`} onClick={() => { setDeletingMilestone(item); setActiveProject(null) }}><Trash size={15} /></button></div></article>)}{!projectMilestones.length && <EmptyState icon={<Flag size={22} />} title="No milestones yet" body="Add a milestone to track progress on this project." />}<button className="button button-primary" onClick={() => { setEditingMilestone(null); setMilestoneProject(activeProject); setMilestoneFormOpen(true); setActiveProject(null) }}><Plus size={16} />Add milestone</button></div></Modal>}
    {milestoneFormOpen && milestoneProject && <MilestoneForm project={milestoneProject} milestone={editingMilestone ?? undefined} onSave={milestoneSave} onClose={() => { setMilestoneFormOpen(false); setEditingMilestone(null); setMilestoneProject(null) }} />}
    {deletingMilestone && <ConfirmDialog title="Delete milestone?" message={`“${deletingMilestone.title}” will be permanently deleted.`} busy={confirmBusy} onClose={() => setDeletingMilestone(null)} onConfirm={() => { setConfirmBusy(true); void onDeleteMilestone(deletingMilestone.id).then(() => setDeletingMilestone(null)).catch(() => undefined).finally(() => setConfirmBusy(false)) }} />}
  </div>
}

const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export function CalendarPage({ events, projects, onAddEvent, onUpdateEvent, onDeleteEvent }: PageProps) {
  const today = new Date()
  const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  const [shownMonth, setShownMonth] = useState(new Date(today.getFullYear(), today.getMonth(), 1))
  const [selected, setSelected] = useState(todayKey)
  const [open, setOpen] = useState(false)
  const [eventToEdit, setEventToEdit] = useState<CalendarEvent | null>(null)
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null)
  const [deleteBusy, setDeleteBusy] = useState(false)
  const year = shownMonth.getFullYear()
  const month = shownMonth.getMonth()
  const first = new Date(year, month, 1).getDay()
  const days = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [...Array.from({ length: first }, () => null), ...Array.from({ length: days }, (_, index) => index + 1)]
  while (cells.length % 7) cells.push(null)
  const selectedEvents = events.filter((event) => event.date === selected)
  const changeMonth = (direction: number) => {
    const nextMonth = new Date(year, month + direction, 1)
    setShownMonth(nextMonth)
    setSelected(`${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, '0')}-01`)
  }
  const toDateKey = (day: number) => `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
  return <div className="calendar-page"><div className="page-intro"><div><div className="eyebrow">MAKE SPACE FOR WHAT MATTERS</div><h1 className="heading-3">Calendar</h1><p className="body-6">See the shape of your month at a glance.</p></div><AddButton onClick={() => setOpen(true)}>New event</AddButton></div>
    <div className="calendar-layout"><section className="calendar-panel"><div className="calendar-heading"><div><span className="section-kicker">MONTH VIEW</span><h2 className="heading-5" key={`${year}-${month}`}>{monthNames[month]} <span>{year}</span></h2></div><div className="calendar-controls"><button className="icon-btn" aria-label="Previous month" onClick={() => changeMonth(-1)}><CaretLeft size={18} /></button><button className="button button-quiet" onClick={() => { setShownMonth(new Date(today.getFullYear(), today.getMonth(), 1)); setSelected(todayKey) }}>Today</button><button className="icon-btn" aria-label="Next month" onClick={() => changeMonth(1)}><CaretRight size={18} /></button></div></div>
      <div className="calendar-grid" key={`${year}-${month}`}><div className="week-labels">{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => <span key={day}>{day}</span>)}</div><div className="days-grid">{cells.map((day, index) => { const key = day ? toDateKey(day) : ''; const dayEvents = events.filter((event) => event.date === key); return <button key={`${index}-${day ?? 'blank'}`} disabled={!day} onClick={() => day && setSelected(key)} className={`calendar-day ${selected === key ? 'selected' : ''} ${key === todayKey ? 'today' : ''}`} aria-label={day ? `${monthNames[month]} ${day}${dayEvents.length ? `, ${dayEvents.length} items` : ''}` : undefined} aria-pressed={day ? selected === key : undefined}><span className="day-number">{day}</span><span className="day-dots">{dayEvents.slice(0, 3).map((event) => <i key={event.id} className={`event-dot ${event.color}`} />)}</span>{dayEvents.slice(0, 1).map((event) => <span className={`day-event ${event.color}`} key={event.id}>{event.title}</span>)}</button> })}</div></div>
      <div className="calendar-legend"><span><i className="event-dot blue" />Events</span><span><i className="event-dot amber" />Task deadlines</span><span><i className="event-dot violet" />Milestones</span></div>
    </section><aside className="selected-day-panel"><div className="selected-day-head"><div className="date-tile"><strong>{Number(selected.slice(-2))}</strong><span>{new Date(`${selected}T12:00:00`).toLocaleDateString('en-US', { weekday: 'short' }).toUpperCase()}</span></div><div><span className="section-kicker">SELECTED DAY</span><h2 className="title-2">{new Date(`${selected}T12:00:00`).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}</h2><p className="caption-2">{new Date(`${selected}T12:00:00`).getFullYear()}</p></div></div><div className="selected-events" key={selected}>{selectedEvents.map((event) => <article className="selected-event" key={event.id}><div className="selected-event-time">{event.time}</div><div className={`selected-event-card ${event.color}`}><span className="caption-3">{event.kind === 'task' ? 'TASK DEADLINE' : event.kind === 'milestone' ? 'PROJECT MILESTONE' : 'EVENT'}</span><h3 className="title-3">{event.title}</h3><p className="caption-2">{event.detail}</p>{event.kind === 'event' && <div className="calendar-item-actions"><button className="icon-btn" aria-label={`Edit ${event.title}`} onClick={() => setEventToEdit(event)}><PencilSimple size={15} /></button><button className="icon-btn" aria-label={`Delete ${event.title}`} onClick={() => setEventToDelete(event)}><Trash size={15} /></button></div>}</div></article>)}{!selectedEvents.length && <EmptyState icon={<CalendarBlank size={24} />} title="Nothing planned" body="A clear day can be a good thing." />}</div><button className="add-inline" onClick={() => setOpen(true)}><Plus size={16} />Add to this day</button></aside></div>
    {open && <EventForm projects={projects} initialDate={selected} onSave={onAddEvent} onClose={() => setOpen(false)} />}
    {eventToEdit && <EventForm projects={projects} event={eventToEdit} initialDate={selected} onSave={(event) => onUpdateEvent(eventToEdit.id, event)} onClose={() => setEventToEdit(null)} />}
    {eventToDelete && <ConfirmDialog title="Delete event?" message={`“${eventToDelete.title}” will be permanently deleted.`} busy={deleteBusy} onClose={() => setEventToDelete(null)} onConfirm={() => { setDeleteBusy(true); void onDeleteEvent(eventToDelete.id).then(() => setEventToDelete(null)).catch(() => undefined).finally(() => setDeleteBusy(false)) }} />}
  </div>
}

const readingCards = [
  { icon: <BookOpen size={19} />, category: 'STUDY NOTES', title: 'A calmer way to start a study session', body: 'Choose one clear goal, set out what you need, and give yourself a few minutes to settle in.', time: '4 min read', color: 'blue' },
  { icon: <Lightbulb size={19} />, category: 'IDEA TO TRY', title: 'Turn a big assignment into small steps', body: 'Write down the next action you can finish in one sitting. Small steps make it easier to begin.', time: '2 min read', color: 'amber' },
  { icon: <Compass size={19} />, category: 'WEEKLY PICK', title: 'Make a project check in more useful', body: 'Spend a moment on what changed, what feels stuck, and what would help you move forward.', time: '3 min read', color: 'violet' },
]
export function DiscoverPage() {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('All ideas')
  const [selectedCard, setSelectedCard] = useState<(typeof readingCards)[number] | null>(null)
  const categories = ['All ideas', ...readingCards.map((card) => card.category)]
  const cards = readingCards.filter((card) => `${card.title} ${card.body} ${card.category}`.toLowerCase().includes(query.toLowerCase())).filter((card) => category === 'All ideas' || card.category === category)
  return <div className="discover-page"><div className="page-intro"><div><div className="eyebrow">A LITTLE CURIOSITY GOES A LONG WAY</div><h1 className="heading-3">Discover</h1><p className="body-6">Ideas and useful reads for your next step.</p></div></div>
    <section className="discover-hero"><div className="discover-copy"><span className="caption-3">A SPACE TO EXPLORE</span><h2 className="heading-4">Find a fresh angle.<br />Bring it back to your day.</h2><p className="body-6">A small collection of ideas to help you learn, plan, and keep moving.</p></div><div className="discover-art" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><span className="planet"><Sparkle size={27} /></span><span className="orbit-dot dot-one" /><span className="orbit-dot dot-two" /></div><span className="discover-index">01 / 03</span></section>
    <div className="discover-toolbar"><div><span className="section-kicker">A SHORT LIST, CHOSEN FOR YOU</span><h2 className="heading-5">Picked for you</h2><p className="caption-2">Illustrative ideas to get you started</p></div><label className="search-box"><MagnifyingGlass size={17} /><input aria-label="Search discovery cards" placeholder="Search ideas" value={query} onChange={(event) => setQuery(event.target.value)} /></label></div>
    <div className="discover-categories" role="group" aria-label="Filter ideas by category">{categories.map((item) => <button className={category === item ? 'active' : ''} key={item} onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>)}</div>
    {cards.length ? <div className="discover-grid">{cards.map((card, index) => <article className={`discover-card ${card.color}`} key={card.title} style={{ animationDelay: `${index * 65}ms` }}><div className="discover-card-top"><div className={`discover-card-icon ${card.color}`}>{card.icon}</div><span className="discover-card-number">0{index + 1}</span></div><span className="caption-3">{card.category}</span><h3 className="title-2">{card.title}</h3><p className="body-6">{card.body}</p><div className="discover-card-foot"><span className="caption-5">{card.time}</span><button className="icon-btn" aria-label={`Read ${card.title}`} onClick={() => setSelectedCard(card)}><ArrowRight size={16} /></button></div></article>)}</div> : <section className="empty-workspace"><EmptyState icon={<MagnifyingGlass size={24} />} title="No ideas match" body="Try another search or choose a different category." /></section>}
    <p className="illustrative-note">Sample content for this preview. KURU is not connected to external news or reading sources.</p>
    {selectedCard && <Modal title={selectedCard.title} onClose={() => setSelectedCard(null)}><div className="reading-detail"><span className={`discover-card-icon ${selectedCard.color}`}>{selectedCard.icon}</span><span className="caption-3">{selectedCard.category} · {selectedCard.time}</span><p className="body-3">{selectedCard.body}</p><p className="caption-2">This short idea is part of KURU’s illustrative sample collection.</p></div><div className="modal-actions"><button className="button button-primary" onClick={() => setSelectedCard(null)}>Done</button></div></Modal>}
  </div>
}

export function SettingsPage({ theme, onTheme, compact, setCompact, suggestions, setSuggestions, userEmail, emailVerified, onSignOut, signOutError }: PageProps) {
  const [activeSection, setActiveSection] = useState('appearance')
  const sections = [{ id: 'appearance', label: 'Appearance' }, { id: 'preferences', label: 'Preferences' }, { id: 'account', label: 'Account' }, { id: 'privacy', label: 'Privacy' }]
  const jumpToSection = (id: string) => { setActiveSection(id); document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }) }
  return <div className="settings-page"><div className="page-intro"><div><div className="eyebrow">MAKE THIS SPACE YOURS</div><h1 className="heading-3">Settings</h1><p className="body-6">A few ways to shape your KURU experience.</p></div></div><div className="settings-layout"><nav className="settings-nav" aria-label="Settings sections">{sections.map((section) => <button key={section.id} className={activeSection === section.id ? 'active' : ''} onClick={() => jumpToSection(section.id)} aria-current={activeSection === section.id ? 'location' : undefined}>{section.label}<ArrowRight size={14} /></button>)}</nav>
    <div className="settings-content"><section className="settings-section" id="appearance"><div className="settings-section-head"><div><span className="section-kicker">01 / PERSONALIZE</span><h2 className="title-2">Appearance</h2><p className="body-6">Choose how KURU looks across your signed-in devices.</p></div><SunHorizon size={21} /></div><div className="setting-row"><div><h3 className="title-4">Theme</h3><p className="caption-2">Your preference is saved to your account.</p></div><div className="segmented-control" role="group" aria-label="Choose theme">{(['light', 'dark', 'system'] as const).map((option) => <button key={option} className={theme === option ? 'active' : ''} onClick={() => onTheme(option)} aria-pressed={theme === option}>{option[0].toUpperCase() + option.slice(1)}</button>)}</div></div></section>
      <section className="settings-section" id="preferences"><div className="settings-section-head"><div><span className="section-kicker">02 / WORKFLOW</span><h2 className="title-2">Preferences</h2><p className="body-6">Tune the little details.</p></div><Bell size={21} /></div><div className="setting-row"><div><h3 className="title-4">Compact task list</h3><p className="caption-2">Show tasks with less detail.</p></div><button className={`switch ${compact ? 'on' : ''}`} role="switch" aria-checked={compact} aria-label="Compact task list" onClick={() => setCompact(!compact)}><span /></button></div><div className="setting-row"><div><h3 className="title-4">Daily suggestions</h3><p className="caption-2">Show helpful prompts on your dashboard.</p></div><button className={`switch ${suggestions ? 'on' : ''}`} role="switch" aria-checked={suggestions} aria-label="Daily suggestions" onClick={() => setSuggestions(!suggestions)}><span /></button></div></section>
      <section className="settings-section" id="account"><div className="settings-section-head"><div><span className="section-kicker">03 / ACCOUNT</span><h2 className="title-2">Signed in account</h2><p className="body-6">Manage the current sign in on this device.</p></div><span className="account-verified"><CheckCircle size={14} />{emailVerified ? 'Email verified' : 'Email not verified'}</span></div><div className="account-row"><div className="account-avatar">{userEmail.slice(0, 1).toUpperCase()}</div><div className="account-copy"><strong>{userEmail}</strong><span>Supabase account</span></div><button className="button button-quiet account-signout" onClick={() => void onSignOut()}><SignOut size={15} />Sign out</button></div>{signOutError && <p className="account-error" role="alert">{signOutError}</p>}</section>
      <section className="settings-section placeholder-section" id="privacy"><div className="settings-section-head"><div><span className="section-kicker">04 / PLANNED</span><h2 className="title-2">Privacy</h2><p className="body-6">Additional privacy controls are planned for a later phase.</p></div><span className="coming-soon">PLANNED</span></div><p className="caption-2">Workspace tasks, projects, calendar events, and preferences are stored in your Supabase account.</p></section>
    </div></div></div>
}

export function NotFoundPage() {
  const navigate = useNavigate()
  return <section className="empty-workspace not-found"><span className="eyebrow">404 · PAGE NOT FOUND</span><h1 className="heading-3">This page took a wrong turn.</h1><p className="body-6">The address may have changed, or the page may not be here yet.</p><button className="button button-primary" onClick={() => navigate('/')}><ArrowLeft size={16} />Back to dashboard</button></section>
}
