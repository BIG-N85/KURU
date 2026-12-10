import { createClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() ?? ''

function isValidSupabaseUrl(value: string) {
  try {
    const url = new URL(value)
    return (url.protocol === 'https:' || url.protocol === 'http:') && Boolean(url.host)
  } catch {
    return false
  }
}

export const supabaseConfigurationMessage = !supabaseUrl || !supabaseAnonKey
  ? 'Authentication is not configured for this build. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY, then rebuild the app.'
  : !isValidSupabaseUrl(supabaseUrl)
    ? 'The Supabase URL in this build is not valid. Check VITE_SUPABASE_URL and rebuild the app.'
    : null

export const supabase = supabaseConfigurationMessage
  ? null
  : createClient<Database>(supabaseUrl, supabaseAnonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  })

/** Build an auth redirect beneath Vite's configured base, including GitHub Pages /KURU/. */
export function getAuthRedirectUrl(path: string) {
  const appBase = new URL(import.meta.env.BASE_URL, window.location.origin)
  return new URL(path.replace(/^\/+/, ''), appBase).toString()
}
