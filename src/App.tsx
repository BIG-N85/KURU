import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom'
import { CalendarBlank, CheckSquare, Compass, DotsThree, FolderOpen, Gear, House, Kanban, MagnifyingGlass, Moon, Plus, SignOut, Sun, X } from '@phosphor-icons/react'
import { CalendarPage, DashboardPage, DiscoverPage, NotFoundPage, ProjectsPage, SettingsPage, TasksPage } from './pages/Pages'
import { navItems } from './data/mockData'
import type { Task } from './types'
import type { GimbalSettings } from './types'
import { useWorkspaceData } from './hooks/useWorkspaceData'
import { useAuth } from './auth/AuthContext'
import { AuthCallbackPage, AuthPage, PasswordResetPage } from './pages/AuthPages'
import { Gimbal } from './components/Gimbal'
import { Modal } from './components/Modal'
import { hasSeenGimbalIntro, markGimbalIntroSeen, readGimbalSettings, writeGimbalSettings } from './gimbal/storage'

const navIcons = { House, CheckSquare, Kanban, CalendarBlank, Compass } as const
const mobileItems = [
  { label: 'Home', path: '/', icon: House },
  { label: 'Tasks', path: '/tasks', icon: CheckSquare },
  { label: 'Calendar', path: '/calendar', icon: CalendarBlank },
  { label: 'Projects', path: '/projects', icon: Kanban },
]
const pageNames: Record<string, string> = { '/': 'Dashboard', '/tasks': 'Tasks', '/projects': 'Projects', '/calendar': 'Calendar', '/discover': 'Discover', '/settings': 'Settings' }

export default function App() {
  const auth = useAuth()
  const workspace = useWorkspaceData(auth.user?.id, auth.user?.user_metadata?.display_name || auth.user?.email?.split('@')[0] || 'Your workspace')
  const userId = auth.user?.id
  const [gimbalSettings, setGimbalSettings] = useState<GimbalSettings>(() => userId ? readGimbalSettings(userId) : { enabled: true, reducedMotion: false, frequency: 'balanced' })
  const [gimbalIntroOpen, setGimbalIntroOpen] = useState(false)
  const [gimbalDeparting, setGimbalDeparting] = useState(false)
  const introUser = useRef<string | null>(null)
  const { tasks, projects, events, preferences } = workspace
  const theme = preferences.theme
  const compact = preferences.compactMode
  const suggestions = preferences.suggestionsEnabled
  const [moreOpen, setMoreOpen] = useState(false)
  const [moreClosing, setMoreClosing] = useState(false)
  const moreCloseTimer = useRef<number | null>(null)
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchClosing, setSearchClosing] = useState(false)
  const searchCloseTimer = useRef<number | null>(null)
  const [query, setQuery] = useState('')
  const location = useLocation()
  const previousPath = useRef(location.pathname)
  const navigate = useNavigate()
  const pageTitle = pageNames[location.pathname] ?? 'Not found'
  const userEmail = auth.user?.email ?? ''
  const displayName = workspace.data.displayName || auth.user?.user_metadata?.display_name || userEmail.split('@')[0] || 'Your workspace'
  const actualTheme = theme === 'system' ? (window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark') : theme
  useEffect(() => {
    if (!userId) { setGimbalIntroOpen(false); setGimbalDeparting(false); introUser.current = null; return }
    setGimbalSettings(readGimbalSettings(userId))
  }, [userId])

  useEffect(() => {
    if (!userId || workspace.loading || introUser.current === userId || hasSeenGimbalIntro(userId)) return
    if (readGimbalSettings(userId).enabled) { introUser.current = userId; setGimbalIntroOpen(true) }
  }, [userId, workspace.loading, gimbalSettings.enabled])

  const updateGimbalSettings = (settings: GimbalSettings) => {
    setGimbalSettings(settings)
    if (userId) writeGimbalSettings(userId, settings)
  }
  const closeGimbalIntro = () => {
    if (userId) markGimbalIntroSeen(userId)
    setGimbalIntroOpen(false); setGimbalDeparting(true)
    window.setTimeout(() => setGimbalDeparting(false), gimbalSettings.reducedMotion ? 0 : 900)
  }
  const searchResults = useMemo(() => {
    const term = query.trim().toLowerCase()
    if (!term) return { tasks: [], projects: [] }
    return {
      tasks: tasks.filter((task) => task.title.toLowerCase().includes(term)),
      projects: projects.filter((project) => project.name.toLowerCase().includes(term)),
    }
  }, [projects, query, tasks])
  const closeMore = useCallback(() => {
    if (moreCloseTimer.current !== null) return
    setMoreClosing(true)
    moreCloseTimer.current = window.setTimeout(() => {
      setMoreOpen(false)
      setMoreClosing(false)
      moreCloseTimer.current = null
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180)
  }, [])
  const openSearch = useCallback(() => {
    if (searchCloseTimer.current !== null) window.clearTimeout(searchCloseTimer.current)
    searchCloseTimer.current = null
    setSearchClosing(false)
    setQuery('')
    setSearchOpen(true)
  }, [])
  const closeSearch = useCallback(() => {
    if (searchCloseTimer.current !== null) return
    setSearchClosing(true)
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180
    searchCloseTimer.current = window.setTimeout(() => {
      setSearchOpen(false)
      setSearchClosing(false)
      searchCloseTimer.current = null
    }, delay)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = actualTheme
  }, [actualTheme, theme])

  useEffect(() => {
    if (previousPath.current === location.pathname) return
    previousPath.current = location.pathname
    if (searchOpen) closeSearch()
  }, [closeSearch, location.pathname, searchOpen])

  useEffect(() => {
    const onShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        if (moreOpen) {
          closeMore()
          const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 180
          window.setTimeout(openSearch, delay)
        } else {
          openSearch()
        }
      }
    }
    window.addEventListener('keydown', onShortcut)
    return () => window.removeEventListener('keydown', onShortcut)
  }, [closeMore, moreOpen, openSearch])

  useEffect(() => {
    if (!searchOpen && !moreOpen) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const dialog = document.querySelector<HTMLElement>(searchOpen ? '.search-modal' : '.mobile-more-sheet')
    const firstControl = dialog?.querySelector<HTMLElement>(searchOpen ? 'input' : 'button, a[href]')
    firstControl?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        if (searchOpen) closeSearch()
        if (moreOpen) closeMore()
        return
      }
      if (event.key !== 'Tab' || !dialog) return
      const focusable = Array.from(dialog.querySelectorAll<HTMLElement>('button:not(:disabled), input:not(:disabled), a[href]'))
      if (!focusable.length) return
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus() }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => { window.removeEventListener('keydown', onKeyDown); if (previousFocus?.isConnected) previousFocus.focus() }
  }, [closeMore, closeSearch, moreOpen, searchOpen])

  const toggleTask = workspace.toggleTask
  const taskInput = (task: Omit<Task, 'id' | 'done'>) => ({ title: task.title, description: task.description, priority: task.priority, due: !task.due || task.due === 'Today' || task.due === 'Tomorrow' || task.due === 'No date' ? null : task.due, projectId: task.projectId ?? projects.find((project) => project.name === task.project)?.id ?? null })
  const addTask = (task: Omit<Task, 'id' | 'done'>) => workspace.addTask(taskInput(task))
  const updateTask = (id: string, task: Omit<Task, 'id' | 'done'>) => workspace.updateTask(id, taskInput(task))
  const projectInput = (project: Omit<import('./types').Project, 'id'>) => ({ name: project.name, description: project.description, color: project.color, progress: project.progress, status: project.status, due: project.dueDate !== undefined ? project.dueDate : project.due === 'Set a date' || project.due === 'No date' || !project.due ? null : project.due })
  const addProject = (project: Omit<import('./types').Project, 'id'>) => workspace.addProject(projectInput(project))
  const updateProject = (id: string, project: Omit<import('./types').Project, 'id'>) => workspace.updateProject(id, projectInput(project))
  const eventInput = (event: Omit<import('./types').CalendarEvent, 'id'>) => ({ title: event.title, date: event.date, time: event.time, color: event.color, detail: event.detail, projectId: event.projectId ?? null })
  const addEvent = (event: Omit<import('./types').CalendarEvent, 'id'>) => workspace.addEvent(eventInput(event))
  const updateEvent = (id: string, event: Omit<import('./types').CalendarEvent, 'id'>) => workspace.updateEvent(id, eventInput(event))
  const [signOutError, setSignOutError] = useState<string | null>(null)
  const [signingOut, setSigningOut] = useState(false)
  const handleSignOut = async () => {
    if (signingOut) return
    setSignOutError(null)
    setSigningOut(true)
    try {
      const error = await auth.signOut()
      if (error) setSignOutError(error)
      else if (moreOpen) closeMore()
    } catch {
      setSignOutError('KURU could not sign you out. Check your connection and try again.')
    } finally {
      setSigningOut(false)
    }
  }
  const pageProps = { tasks, projects, events, milestones: workspace.data.milestones, onToggleTask: toggleTask, onAddTask: addTask, onUpdateTask: updateTask, onDeleteTask: workspace.deleteTask, onAddProject: addProject, onUpdateProject: updateProject, onDeleteProject: workspace.deleteProject, onAddEvent: addEvent, onUpdateEvent: updateEvent, onDeleteEvent: workspace.deleteEvent, onAddMilestone: workspace.addMilestone, onUpdateMilestone: workspace.updateMilestone, onToggleMilestone: workspace.toggleMilestone, onDeleteMilestone: workspace.deleteMilestone, onTheme: workspace.setTheme, theme, compact, setCompact: workspace.setCompact, suggestions, setSuggestions: workspace.setSuggestions, userEmail, displayName, emailVerified: Boolean(auth.user?.email_confirmed_at), onSignOut: handleSignOut, signOutError, gimbalSettings, onGimbalSettings: updateGimbalSettings, onReplayGimbalIntro: () => setGimbalIntroOpen(true) }
  const openQuickAdd = () => { if (moreOpen) closeMore(); navigate('/tasks', { state: { quickAdd: true } }) }

  if (auth.isLoading) return <main className="auth-wait" aria-live="polite"><span className="auth-loading-mark" /><span>Checking your KURU session…</span></main>
  if (location.pathname === '/auth/callback') return <AuthCallbackPage />
  if (location.pathname === '/auth/reset-password') return <PasswordResetPage />
  if (location.pathname === '/login' || location.pathname === '/signup' || location.pathname === '/forgot-password') {
    if (auth.session) {
      const requested = (location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null)?.from
      const destination = requested?.pathname?.startsWith('/') ? `${requested.pathname}${requested.search ?? ''}${requested.hash ?? ''}` : '/'
      return <Navigate to={destination} replace />
    }
    const mode = location.pathname === '/signup' ? 'signup' : location.pathname === '/forgot-password' ? 'forgot' : 'login'
    return <AuthPage mode={mode} />
  }
  if (!auth.session) return <Navigate to="/login" state={{ from: location }} replace />
  if (workspace.loading) return <main className="auth-wait" aria-live="polite"><span className="auth-loading-mark" /><span>Loading your workspace…</span></main>

  return <div className="app-shell">
    <Gimbal pathname={location.pathname} settings={gimbalSettings} tasks={tasks} events={events} intro={gimbalIntroOpen ? 'enter' : gimbalDeparting ? 'exit' : undefined} />
    {gimbalIntroOpen && gimbalSettings.enabled && <Modal title="Meet Gimbal!" onClose={closeGimbalIntro}><div className="gimbal-intro-copy"><span className="gimbal-intro-subtitle">Your little parkour companion is here.</span><p>Gimbal explores your KURU workspace, points out useful reminders, and reacts when you make progress.</p><p>You can adjust his activity and movement in Settings at any time.</p></div><div className="modal-actions"><button className="button button-primary" onClick={closeGimbalIntro}>Got it! Let’s go</button></div></Modal>}
    <a className="skip-link" href="#main-content">Skip to content</a>
    <aside className="sidebar" aria-label="Workspace sidebar">
      <div className="sidebar-brand-row">
        <NavLink to="/" className="brand" aria-label="KURU home"><span className="brand-mark">K</span><span className="brand-name">kuru</span><span className="brand-signal" aria-hidden="true" /></NavLink>
      </div>
      <div className="workspace-switcher">
        <span className="workspace-avatar">{displayName.slice(0, 1).toUpperCase()}</span><span className="workspace-copy"><strong>{displayName}’s space</strong><small>Personal workspace</small></span>
      </div>
      <nav className="desktop-nav" aria-label="Main navigation">
        <span className="nav-label">Workspace</span>
        {navItems.map(({ label, path, icon }) => {
          const Icon = navIcons[icon as keyof typeof navIcons]
          return <NavLink end={path === '/'} to={path} key={path} className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={19} weight="regular" /><span>{label}</span>{label === 'Tasks' && <span className="nav-count">{tasks.filter((task) => !task.done).length}</span>}
          </NavLink>
        })}
      </nav>
      <div className="sidebar-lower">
        <div className="sidebar-quote"><span className="quote-mark">✳</span><p>Small steps add up.</p><small>You’re doing just fine.</small></div>
        <NavLink to="/settings" className={({ isActive }) => `nav-link secondary-nav-link ${isActive ? 'active' : ''}`}><Gear size={19} /><span>Settings</span></NavLink>
        <div className="profile-row"><div className="profile-avatar">{userEmail.slice(0, 1).toUpperCase()}</div><div className="profile-name"><strong>{userEmail}</strong><small>Supabase account</small></div><span className="profile-status" aria-label="Signed in" /></div>
        {signOutError && !moreOpen && <p className="sidebar-signout-error" role="alert">{signOutError}</p>}
        <button className="nav-link sidebar-signout" onClick={() => void handleSignOut()} disabled={signingOut} aria-busy={signingOut}><SignOut size={19} /><span>{signingOut ? 'Signing out…' : 'Sign out'}</span></button>
      </div>
    </aside>

    <main className="main-area" id="main-content" tabIndex={-1}>
      <header className="topbar">
        <div className="topbar-title"><span className="breadcrumb-root">Workspace</span><span className="breadcrumb-separator">/</span><span className="current-page-title">{pageTitle}</span></div>
        <div className="topbar-actions">
          <button className="date-chip" onClick={() => navigate('/calendar')} aria-label="Open calendar for Wednesday, December 2"><CalendarBlank size={16} /><span>Wed, Dec 2</span></button>
          <button className="global-search-trigger" onClick={openSearch} aria-label="Search workspace"><MagnifyingGlass size={17} /><span>Search</span><kbd>Ctrl K</kbd></button>
          <span className="topbar-divider" />
          <button className="icon-btn theme-toggle" aria-label={`Switch to ${actualTheme === 'dark' ? 'light' : 'dark'} theme`} onClick={() => workspace.setTheme(actualTheme === 'dark' ? 'light' : 'dark')}>{actualTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          <span className="top-avatar" aria-label={userEmail}>{userEmail.slice(0, 1).toUpperCase()}</span>
        </div>
      </header>
      <div className="content-wrap">{(workspace.error || workspace.notice) && <div className={workspace.error ? 'account-error' : 'caption-2'} role={workspace.error ? 'alert' : 'status'}>{workspace.error ?? workspace.notice}{workspace.error && <button className="text-action" onClick={() => void workspace.reload()}>Retry</button>}</div>}<div className="page-transition" key={location.pathname}><Routes>
        <Route path="/" element={<DashboardPage {...pageProps} />} />
        <Route path="/tasks" element={<TasksPage {...pageProps} />} />
        <Route path="/projects" element={<ProjectsPage {...pageProps} />} />
        <Route path="/calendar" element={<CalendarPage {...pageProps} />} />
        <Route path="/discover" element={<DiscoverPage />} />
        <Route path="/settings" element={<SettingsPage {...pageProps} />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes></div></div>
      <footer className="app-footer"><span>© 2026 KURU</span><span>Made for your everyday</span></footer>
    </main>

    <nav className="mobile-nav" aria-label="Mobile navigation">{mobileItems.map(({ label, path, icon: Icon }) => <NavLink end={path === '/'} to={path} key={path} className={({ isActive }) => `mobile-nav-item ${isActive ? 'active' : ''}`}><Icon size={20} /><span>{label}</span></NavLink>)}<button className={`mobile-nav-item ${moreOpen || location.pathname === '/discover' || location.pathname === '/settings' ? 'active' : ''}`} onClick={() => { if (moreOpen) closeMore(); else { setMoreClosing(false); setMoreOpen(true) } }} aria-expanded={moreOpen} aria-label="More navigation"><DotsThree size={21} /><span>More</span></button></nav>

    {moreOpen && <><button className={`mobile-more-dismiss ${moreClosing ? 'is-closing' : ''}`} aria-label="Close menu" onClick={closeMore} /><section className={`mobile-more-sheet ${moreClosing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label="More pages"><div className="sheet-grip" /><div className="sheet-heading"><div><span className="eyebrow">KURU WORKSPACE</span><h2 className="title-2">More</h2></div><button className="icon-btn" aria-label="Close menu" onClick={closeMore}><X size={19} /></button></div><NavLink to="/discover" className="sheet-link" onClick={closeMore}><Compass size={19} /><span>Discover<small>Ideas and useful reads</small></span></NavLink><NavLink to="/settings" className="sheet-link" onClick={closeMore}><Gear size={19} /><span>Settings<small>Make this space yours</small></span></NavLink><button className="sheet-link" onClick={openQuickAdd}><Plus size={19} /><span>Quick add<small>Create a new task</small></span></button>{signOutError && <p className="sidebar-signout-error mobile-signout-error" role="alert">{signOutError}</p>}<button className="sheet-link sheet-signout" onClick={() => void handleSignOut()} disabled={signingOut} aria-busy={signingOut}><SignOut size={19} /><span>{signingOut ? 'Signing out…' : 'Sign out'}</span></button></section></>}

    {searchOpen && <div className={`modal-backdrop search-backdrop ${searchClosing ? 'is-closing' : ''}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) closeSearch() }}><section className={`modal search-modal ${searchClosing ? 'is-closing' : ''}`} role="dialog" aria-modal="true" aria-label="Search KURU"><div className="global-search"><MagnifyingGlass size={19} /><input aria-label="Search tasks and projects" placeholder="Search tasks and projects" value={query} onChange={(event) => setQuery(event.target.value)} /><kbd>ESC</kbd><button className="icon-btn" onClick={closeSearch} aria-label="Close search"><X size={19} /></button></div><div className="search-results">{searchResults.tasks.map((task) => <button key={task.id} onClick={() => { closeSearch(); navigate('/tasks') }}><CheckSquare size={17} /><span>{task.title}</span><small>Task</small></button>)}{searchResults.projects.map((project) => <button key={project.id} onClick={() => { closeSearch(); navigate('/projects') }}><FolderOpen size={17} /><span>{project.name}</span><small>Project</small></button>)}{query && !searchResults.tasks.length && !searchResults.projects.length && <p className="search-empty">No matching tasks or projects.</p>}{!query && <p className="search-empty">Search your tasks and projects</p>}</div><div className="search-hint"><span>Navigate your workspace</span><span><kbd>ESC</kbd> to close</span></div></section></div>}
  </div>
}
