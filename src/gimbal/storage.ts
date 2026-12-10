import type { GimbalSettings } from '../types'

const defaults: GimbalSettings = { enabled: true, reducedMotion: false, frequency: 'balanced' }
function key(userId: string, suffix: string) { return `kuru:gimbal:${userId}:${suffix}` }

export function readGimbalSettings(userId: string): GimbalSettings {
  try {
    const saved = localStorage.getItem(key(userId, 'settings'))
    if (!saved) return { ...defaults, reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches }
    const parsed: unknown = JSON.parse(saved)
    if (!parsed || typeof parsed !== 'object') return defaults
    const value = parsed as Partial<GimbalSettings>
    return { enabled: value.enabled !== false, reducedMotion: Boolean(value.reducedMotion), frequency: value.frequency === 'rare' || value.frequency === 'frequent' ? value.frequency : 'balanced' }
  } catch { return defaults }
}

export function writeGimbalSettings(userId: string, settings: GimbalSettings) {
  try { localStorage.setItem(key(userId, 'settings'), JSON.stringify(settings)) } catch { /* Gimbal can use defaults when storage is unavailable. */ }
}

export function hasSeenGimbalIntro(userId: string) {
  try { return localStorage.getItem(key(userId, 'intro-seen')) === 'true' } catch { return false }
}

export function markGimbalIntroSeen(userId: string) {
  try { localStorage.setItem(key(userId, 'intro-seen'), 'true') } catch { /* Intro may be replayed if storage is unavailable. */ }
}
