import { useEffect, useState } from 'react'
import { NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { CalendarBlank, CaretDown, CheckSquare, Compass, DotsThree, FolderOpen, Gear, House, Kanban, MagnifyingGlass, Moon, Plus, Sun, X } from '@phosphor-icons/react'
import { CalendarPage, DashboardPage, DiscoverPage, NotFoundPage, ProjectsPage, SettingsPage, TasksPage } from './pages/Pages'
import { calendarEvents, initialTasks, navItems, projects as initialProjects } from './data/mockData'
import type { CalendarEvent, Project, Task } from './types'

const navIcons = { House, CheckSquare, Kanban, CalendarBlank, Compass } as const
const mobileItems = [
  { label: 'Home', path: '/', icon: House }, { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Calendar', path: '/calendar', icon: CalendarBlank }, { label: 'Projects', path: '/projects', icon: Kanban },
]
const pageNames: Record<string, string> = { '/': 'Dashboard', '/tasks': 'Tasks', '/projects': 'Projects', '/calendar': 'Calendar', '/discover': 'Discover', '/settings': 'Settings' }

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(initialTasks)
  const [projects, setProjects] = useState<Project[]>(initialProjects)
  const [events, setEvents] = useState<CalendarEvent[]>(calendarEvents)
  const [theme, setTheme] = useState(() => localStorage.getItem('kuru-theme') ?? 'dark')
  const [compact, setCompact] = useState(false)
  const [suggestions, setSuggestions] = useState(true)
  const [moreOpen, setMoreOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const location = useLocation(); const navigate = useNavigate()
  const pageTitle = pageNames[location.pathname] ?? 'Not found'
  const actualTheme = theme === 'system' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : theme
  useEffect(() => { document.documentElement.dataset.theme = actualTheme; localStorage.setItem('kuru-theme', theme) }, [actualTheme, theme])
  useEffect(() => { setMoreOpen(false); setSearchOpen(false) }, [location.pathname])
  const toggleTask = (id: string) => setTasks((current) => current.map((task) => task.id === id ? { ...task, done: !task.done } : task))
  const addTask = (task: Omit<Task, 'id' | 'done'>) => setTasks((current) => [{ ...task, id: `task-${Date.now()}`, done: false }, ...current])
  const addProject = (project: Omit<Project, 'id'>) => setProjects((current) => [...current, { ...project, id: `project-${Date.now()}` }])
  const addEvent = (event: Omit<CalendarEvent, 'id'>) => setEvents((current) => [...current, { ...event, id: `event-${Date.now()}` }])
  const pageProps = { tasks, projects, events, onToggleTask: toggleTask, onAddTask: addTask, onAddProject: addProject, onAddEvent: addEvent, onTheme: setTheme, theme, compact, setCompact, suggestions, setSuggestions }
  const openQuickAdd = () => navigate('/tasks', { state: { quickAdd: true } })

  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Skip to content</a>
    <aside className="sidebar">
      <NavLink to="/" className="brand"><span className="brand-mark">K</span><span className="brand-name">kuru</span></NavLink>
      <div className="workspace-switcher"><span className="workspace-avatar">A</span><span><strong>Alexâ€™s space</strong><small>Personal workspace</small></span><CaretDown size={14}/></div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="desktop-nav" aria-label="Main navigation">{navItems.map(({ label, path, icon }) => { const Icon = navIcons[icon as keyof typeof navIcons]; return <NavLink end={path === '/'} to={path} key={path} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Icon size={19} weight="regular"/><span>{label}</span>{label === 'Tasks' && <span className="nav-count">{tasks.filter((task) => !task.done).length}</span>}</NavLink> })}</nav>
      <div className="sidebar-spacer"/><div className="sidebar-footer"><div className="sidebar-tip"><div className="tip-symbol"><span>âœ³</span></div><p>Small steps add up.</p><span className="caption-5">Youâ€™re doing just fine.</span></div><NavLink to="/settings" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}><Gear size={19}/><span>Settings</span></NavLink><div className="profile-row"><div className="profile-avatar">A</div><div className="profile-name"><strong>Alex Morgan</strong><small>Local workspace</small></div><button className="icon-btn" aria-label="Profile menu"><DotsThree size={20}/></button></div></div>
    </aside>
    <main className="main-area" id="main-content">
      <header className="topbar"><div className="topbar-title"><span className="breadcrumb-root">Workspace</span><span className="breadcrumb-separator">/</span><span>{pageTitle}</span></div><div className="topbar-actions"><button className="date-chip"><CalendarBlank size={15}/><span>Wed, Dec 2</span></button><button className="icon-btn top-search" aria-label="Search workspace" onClick={() => setSearchOpen(true)}><MagnifyingGlass size={18}/></button><span className="topbar-divider"/><button className="icon-btn theme-toggle" aria-label={`Switch to ${actualTheme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => setTheme(actualTheme === 'dark' ? 'light' : 'dark')}>{actualTheme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button><button className="top-avatar" aria-label="Alex Morgan">A</button></div></header>
      <div className="content-wrap"><Routes><Route path="/" element={<DashboardPage {...pageProps}/>} /><Route path="/tasks" element={<TasksPage {...pageProps}/>} /><Route path="/projects" element={<ProjectsPage {...pageProps}/>} /><Route path="/calendar" element={<CalendarPage {...pageProps}/>} /><Route path="/discover" element={<DiscoverPage/>}/><Route path="/settings" element={<SettingsPage {...pageProps}/>} /><Route path="*" element={<NotFoundPage/>}/></Routes></div>
      <footer className="app-footer"><span>Â© 2026 KURU</span><span>Made for your everyday</span></footer>
    </main>
    <nav className="mobile-nav" aria-label="Mobile navigation">{mobileItems.map(({ label, path, icon: Icon }) => <NavLink end={path === '/'} to={path} key={path} className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}><Icon size={20}/><span>{label}</span></NavLink>)}<button className={`mobile-nav-item ${moreOpen ? 'active' : ''}`} onClick={() => setMoreOpen((value) => !value)} aria-expanded={moreOpen} aria-label="More navigation"><DotsThree size={21}/><span>More</span></button></nav>
    {moreOpen && <><button className="mobile-more-dismiss" aria-label="Close menu" onClick={() => setMoreOpen(false)}/><section className="mobile-more-sheet" aria-label="More pages"><div className="sheet-grip"/><div className="sheet-heading"><h2 className="title-2">More</h2><button className="icon-btn" aria-label="Close menu" onClick={() => setMoreOpen(false)}><X size={19}/></button></div><NavLink to="/discover" className="sheet-link"><Compass size={19}/>Discover<small>Ideas and useful reads</small></NavLink><NavLink to="/settings" className="sheet-link"><Gear size={19}/>Settings<small>Make this space yours</small></NavLink><button className="sheet-link" onClick={openQuickAdd}><Plus size={19}/>Quick add<small>Create a new task</small></button></section></>}
    {searchOpen && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false) }}><section className="modal search-modal" role="dialog" aria-modal="true" aria-label="Search KURU"><div className="global-search"><MagnifyingGlass size={19}/><input autoFocus placeholder="Search tasks and projectsâ€¦" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Escape') setSearchOpen(false) }}/><button className="icon-btn" onClick={() => setSearchOpen(false)} aria-label="Close search"><X size={19}/></button></div>{query && <div className="search-results">{tasks.filter((task) => task.title.toLowerCase().includes(query.toLowerCase())).map((task) => <button key={task.id} onClick={() => { setSearchOpen(false); navigate('/tasks') }}><CheckSquare size={17}/><span>{task.title}</span><small>Task</small></button>)}{projects.filter((project) => project.name.toLowerCase().includes(query.toLowerCase())).map((project) => <button key={project.id} onClick={() => { setSearchOpen(false); navigate('/projects') }}><FolderOpen size={17}/><span>{project.name}</span><small>Project</small></button>)}</div>}{query && !tasks.some((task) => task.title.toLowerCase().includes(query.toLowerCase())) && !projects.some((project) => project.name.toLowerCase().includes(query.toLowerCase())) && <p className="search-empty">No matching tasks or projects.</p>}</section></div>}
  </div>
}
