import { useEffect, useRef, useState } from 'react'
import type { CalendarEvent, GimbalSettings, Task } from '../types'

type Pose = 'idle' | 'walk' | 'run' | 'jump' | 'land' | 'climb' | 'hang' | 'swing' | 'wallrun' | 'vault' | 'flip' | 'balance' | 'point' | 'wave' | 'celebrate' | 'react' | 'enter' | 'exit'
type Props = { pathname: string; settings: GimbalSettings; tasks: Task[]; events: CalendarEvent[]; intro?: 'enter' | 'exit' }
const poses: Pose[] = ['walk', 'run', 'jump', 'climb', 'hang', 'swing', 'wallrun', 'vault', 'flip', 'balance', 'point', 'wave', 'celebrate', 'react']

function chooseTarget(pathname: string) {
  const selectors = pathname === '/tasks'
    ? '.task-row, .task-panel, .sidebar-quote'
    : pathname === '/projects'
      ? '.project-management-card, .project-summary, .sidebar-quote'
      : pathname === '/calendar'
        ? '.calendar-panel, .selected-day-panel, .sidebar-quote'
        : '.panel, .project-card, .info-card, .insight-panel, .sidebar-quote'
  const candidates = Array.from(document.querySelectorAll<HTMLElement>(selectors)).filter((element) => {
    const rect = element.getBoundingClientRect()
    return rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.top < window.innerHeight && getComputedStyle(element).visibility !== 'hidden'
  })
  if (!candidates.length) return { x: window.innerWidth * .72, y: window.innerHeight - 94 }
  const element = candidates[Math.floor(Math.random() * candidates.length)]
  const rect = element.getBoundingClientRect()
  return {
    x: Math.max(27, Math.min(window.innerWidth - 27, rect.right - Math.min(30, rect.width / 2))),
    y: Math.max(92, Math.min(window.innerHeight - 96, rect.top + Math.min(24, rect.height / 3))),
  }
}

export function Gimbal({ pathname, settings, tasks, events, intro }: Props) {
  const [pose, setPose] = useState<Pose>('idle')
  const [position, setPosition] = useState(() => ({ x: Math.max(30, window.innerWidth * .68), y: window.innerHeight - 100 }))
  const [message, setMessage] = useState<string | null>(null)
  const [paused, setPaused] = useState(false)
  const lastActivity = useRef(Date.now())
  const lastPose = useRef<Pose>('idle')
  const spokenEvents = useRef(new Set<string>())

  useEffect(() => {
    const markActive = () => { lastActivity.current = Date.now(); setPaused(false) }
    let scrollTimer: number | null = null
    const pauseAfterScroll = () => { markActive(); setPaused(true); if (scrollTimer !== null) window.clearTimeout(scrollTimer); scrollTimer = window.setTimeout(() => { setPaused(false); scrollTimer = null }, 1400) }
    window.addEventListener('pointerdown', markActive, { passive: true })
    window.addEventListener('keydown', markActive)
    window.addEventListener('touchstart', markActive, { passive: true })
    window.addEventListener('scroll', pauseAfterScroll, { passive: true })
    const visibility = () => setPaused(document.hidden)
    document.addEventListener('visibilitychange', visibility)
    const resize = () => setPosition((current) => ({ x: Math.min(current.x, window.innerWidth - 28), y: Math.min(current.y, window.innerHeight - 92) }))
    window.addEventListener('resize', resize)
    return () => { window.removeEventListener('pointerdown', markActive); window.removeEventListener('keydown', markActive); window.removeEventListener('touchstart', markActive); window.removeEventListener('scroll', pauseAfterScroll); document.removeEventListener('visibilitychange', visibility); window.removeEventListener('resize', resize); if (scrollTimer !== null) window.clearTimeout(scrollTimer) }
  }, [])

  useEffect(() => {
    if (!settings.enabled || settings.reducedMotion || paused || document.hidden || intro) return
    const delay = settings.frequency === 'rare' ? 38000 : settings.frequency === 'frequent' ? 17000 : 26000
    const timer = window.setInterval(() => {
      if (Date.now() - lastActivity.current < 32000 || document.activeElement?.matches('input, textarea, select, [contenteditable="true"]') || document.querySelector('.modal-backdrop')) return
      const target = chooseTarget(pathname)
      let nextPose = poses[Math.floor(Math.random() * poses.length)]
      if (nextPose === lastPose.current) nextPose = poses[(poses.indexOf(nextPose) + 3) % poses.length]
      lastPose.current = nextPose; setPosition(target); setPose(nextPose)
      const hold = nextPose === 'hang' || nextPose === 'swing' ? 3600 : nextPose === 'jump' || nextPose === 'vault' || nextPose === 'flip' ? 1100 : 1900
      window.setTimeout(() => {
        if (nextPose === 'jump' || nextPose === 'vault' || nextPose === 'flip') {
          setPose('land')
          window.setTimeout(() => setPose('idle'), settings.reducedMotion ? 0 : 620)
        } else setPose((current) => current === nextPose ? 'idle' : current)
      }, hold)
      const overdue = tasks.find((task) => !task.done && task.dueDate && task.dueDate < new Date().toISOString().slice(0, 10))
      if (overdue && nextPose === 'point' && !spokenEvents.current.has(`deadline:${overdue.id}`)) {
        spokenEvents.current.add(`deadline:${overdue.id}`); setMessage(`Heads up: “${overdue.title}” is past its due date.`)
      } else if (!overdue && nextPose === 'point' && !events.some((event) => event.date >= new Date().toISOString().slice(0, 10))) {
        setMessage('Nothing urgent. Nice.')
      }
    }, delay)
    return () => window.clearInterval(timer)
  }, [events, intro, pathname, paused, settings.enabled, settings.frequency, settings.reducedMotion, tasks])

  useEffect(() => {
    if (!settings.enabled || settings.reducedMotion || intro) return
    const timer = window.setTimeout(() => {
      setPosition(chooseTarget(pathname)); setPose('run')
      window.setTimeout(() => setPose('idle'), 1700)
    }, 130)
    return () => window.clearTimeout(timer)
  }, [intro, pathname, settings.enabled, settings.reducedMotion])

  useEffect(() => {
    if (pathname !== '/tasks' || !settings.enabled || !tasks.length) return
    const today = new Date()
    const keyFor = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const tomorrow = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
    const overdue = tasks.find((task) => !task.done && task.dueDate && task.dueDate < keyFor(today))
    const dueTomorrow = tasks.find((task) => !task.done && task.dueDate === keyFor(tomorrow))
    const relevant = overdue ?? dueTomorrow
    if (!relevant || spokenEvents.current.has(`deadline:${relevant.id}`)) return
    spokenEvents.current.add(`deadline:${relevant.id}`)
    setPosition(chooseTarget(pathname)); setPose('point')
    setMessage(overdue ? `Heads up: “${relevant.title}” is past its due date.` : `This one is due tomorrow: “${relevant.title}”.`)
    const timer = window.setTimeout(() => setPose('idle'), settings.reducedMotion ? 0 : 1800)
    return () => window.clearTimeout(timer)
  }, [pathname, settings.enabled, settings.reducedMotion, tasks])

  useEffect(() => {
    const onReaction = (event: Event) => {
      const detail = (event as CustomEvent<{ pose?: Pose; message?: string; key?: string }>).detail
      if (!settings.enabled || !detail) return
      if (detail.key && spokenEvents.current.has(detail.key)) return
      if (detail.key) spokenEvents.current.add(detail.key)
      setPose(detail.pose ?? 'react')
      setPosition(chooseTarget(pathname))
      if (detail.message) setMessage(detail.message)
      window.setTimeout(() => setPose('idle'), settings.reducedMotion ? 600 : 2600)
    }
    window.addEventListener('kuru:gimbal-reaction', onReaction)
    return () => window.removeEventListener('kuru:gimbal-reaction', onReaction)
  }, [pathname, settings.enabled, settings.reducedMotion])

  useEffect(() => {
    if (!message) return
    const timer = window.setTimeout(() => setMessage(null), 6500)
    return () => window.clearTimeout(timer)
  }, [message])

  useEffect(() => {
    if (!intro || !settings.enabled) return
    setPosition({ x: window.innerWidth * .72, y: window.innerHeight - 120 })
    setPose(intro)
    if (intro === 'exit') {
      const timer = window.setTimeout(() => setPose('idle'), settings.reducedMotion ? 0 : 820)
      return () => window.clearTimeout(timer)
    }
  }, [intro, settings.enabled])

  if (!settings.enabled) return null
  const effectivePose = settings.reducedMotion ? 'idle' : pose
  return <div className={`gimbal-layer ${settings.reducedMotion ? 'gimbal-reduced' : ''} ${intro ? 'gimbal-intro-mode' : ''}`} aria-label="Gimbal animated companion">
    <div className={`gimbal-character pose-${effectivePose}`} style={{ left: position.x, top: position.y }} aria-hidden="true">
      <svg viewBox="0 0 64 92" role="presentation" focusable="false">
        <g className="gimbal-shadow"><ellipse cx="32" cy="86" rx="13" ry="2.5" /></g>
        <g className="gimbal-person">
          <circle className="gimbal-head" cx="32" cy="14" r="9" />
          <path className="gimbal-limb gimbal-torso" d="M32 24 L32 53" />
          <path className="gimbal-limb gimbal-arm gimbal-arm-left" d="M32 30 L19 44 L15 54" />
          <path className="gimbal-limb gimbal-arm gimbal-arm-right" d="M32 30 L45 43 L51 37" />
          <path className="gimbal-limb gimbal-leg gimbal-leg-left" d="M32 53 L22 68 L18 81" />
          <path className="gimbal-limb gimbal-leg gimbal-leg-right" d="M32 53 L42 67 L48 79" />
        </g>
      </svg>
    </div>
    {message && !intro && <div className="gimbal-bubble" style={{ left: Math.max(120, Math.min(window.innerWidth - 120, position.x)), top: Math.max(82, position.y - 62) }} role="status" aria-live="polite"><span>{message}</span><button onClick={() => setMessage(null)} aria-label="Dismiss Gimbal message">×</button></div>}
  </div>
}
