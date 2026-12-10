import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, CheckCircle, EnvelopeSimple, LockKey, Sparkle } from '@phosphor-icons/react'
import type { EmailOtpType } from '@supabase/supabase-js'
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { getAuthRedirectUrl, supabase } from '../lib/supabase'
import '../auth/auth.css'

type AuthMode = 'login' | 'signup' | 'forgot'

function AuthFrame({ children, aside = true }: { children: ReactNode; aside?: boolean }) {
  return <main className={`auth-layout ${aside ? '' : 'auth-layout-simple'}`}>
    {aside && <aside className="auth-aside"><Link to="/login" className="brand auth-brand" aria-label="KURU sign in"><span className="brand-mark">K</span><span className="brand-name">kuru</span></Link><div className="auth-aside-copy"><span className="auth-overline"><Sparkle size={14} weight="fill" /> YOUR DAY, IN ONE PLACE</span><h1 className="auth-tagline">Your world.<br />One command center.</h1><p>Tasks, projects, and the shape of your day, together in a space that feels like yours.</p><div className="auth-aside-note"><span className="auth-note-line" /><span>Make room for what matters.</span></div></div><span className="auth-aside-index">KURU · YOUR PERSONAL WORKSPACE</span><div className="auth-orbit" aria-hidden="true"><i /><i /><i /></div></aside>}
    <section className="auth-main"><header className="auth-mobile-brand"><Link to="/login" className="brand" aria-label="KURU sign in"><span className="brand-mark">K</span><span className="brand-name">kuru</span></Link><span className="caption-5">YOUR PERSONAL WORKSPACE</span></header>{children}<footer className="auth-footer"><span>© 2026 KURU</span><span>Private by design</span></footer></section>
  </main>
}

function AuthPanel({ kicker, title, description, children }: { kicker: string; title: string; description: string; children: ReactNode }) {
  return <div className="auth-panel"><div className="auth-panel-heading"><span className="section-kicker">{kicker}</span><h2 className="heading-3">{title}</h2><p className="body-6">{description}</p></div>{children}</div>
}

function AuthMessage({ kind, children }: { kind: 'error' | 'success' | 'notice'; children: ReactNode }) {
  return <div className={`auth-message ${kind}`} role={kind === 'error' ? 'alert' : 'status'} aria-live="polite">{kind === 'success' ? <CheckCircle size={17} /> : kind === 'notice' ? <EnvelopeSimple size={17} /> : <span className="auth-message-mark">!</span>}<span>{children}</span></div>
}

function ConfigurationNotice() {
  const { configurationMessage } = useAuth()
  if (!configurationMessage) return null
  return <AuthMessage kind="notice">{configurationMessage} These values are set by the project owner and are never entered here.</AuthMessage>
}

export function AuthPage({ mode }: { mode: AuthMode }) {
  const { configured, user, authError } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [confirmationEmail, setConfirmationEmail] = useState<string | null>(null)
  const isLogin = mode === 'login'
  const isSignup = mode === 'signup'

  if (user) return <Navigate to="/" replace />

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase || !configured) return
    setBusy(true); setError(null); setSuccess(null)
    const data = new FormData(event.currentTarget)
    const email = String(data.get('email')).trim()
    const password = String(data.get('password') ?? '')
    try {
      if (isLogin) {
        const { error: signInError } = await supabase.auth.signInWithPassword({ email, password })
        if (signInError) throw signInError
        const requested = (location.state as { from?: { pathname?: string; search?: string; hash?: string } } | null)?.from
        const destination = requested?.pathname?.startsWith('/') ? `${requested.pathname}${requested.search ?? ''}${requested.hash ?? ''}` : '/'
        navigate(destination, { replace: true })
      } else if (isSignup) {
        const confirmationPassword = String(data.get('confirmPassword') ?? '')
        if (password !== confirmationPassword) throw new Error('The passwords do not match. Check both fields and try again.')
        const { data: signupData, error: signupError } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: getAuthRedirectUrl('auth/callback') },
        })
        if (signupError) throw signupError
        if (signupData.session) navigate('/', { replace: true })
        else setConfirmationEmail(email)
      } else {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: getAuthRedirectUrl('auth/reset-password'),
        })
        if (resetError) throw resetError
        setSuccess('If an account uses that email, a password reset link is on its way. Check your inbox.')
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'KURU could not complete that request. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  const heading = isLogin ? 'Welcome back' : isSignup ? 'Create your account' : 'Reset your password'
  const description = isLogin ? 'Sign in to return to your workspace.' : isSignup ? 'Start with an email address and a password.' : 'We’ll send a secure link to the email on your account.'

  return <AuthFrame><AuthPanel kicker={isLogin ? 'SIGN IN' : isSignup ? 'GET STARTED' : 'ACCOUNT RECOVERY'} title={heading} description={description}>
    {confirmationEmail ? <div className="auth-confirmation"><div className="auth-confirmation-icon"><EnvelopeSimple size={22} /></div><h3 className="title-2">Check your inbox</h3><p className="body-6">We sent a verification link to <strong>{confirmationEmail}</strong>. Open it to confirm your email and finish creating your account.</p><p className="caption-2">If it doesn’t arrive soon, check your spam folder. You can close this page after verifying.</p><Link className="auth-text-link" to="/login">Back to sign in<ArrowRight size={15} /></Link></div> : <form className="auth-form" onSubmit={onSubmit}>
      <ConfigurationNotice />
      {(error || authError) && <AuthMessage kind="error">{error ?? authError}</AuthMessage>}
      {success && <AuthMessage kind="success">{success}</AuthMessage>}
      <label className="auth-field"><span>Email address</span><span className="auth-input-wrap"><EnvelopeSimple size={17} /><input type="email" name="email" autoComplete="email" autoFocus required disabled={!configured || busy} placeholder="you@example.com" /></span></label>
      {mode !== 'forgot' && <label className="auth-field"><span>Password</span><span className="auth-input-wrap"><LockKey size={17} /><input type="password" name="password" autoComplete={isLogin ? 'current-password' : 'new-password'} minLength={8} required disabled={!configured || busy} placeholder={isLogin ? 'Enter your password' : 'At least 8 characters'} /></span></label>}
      {isSignup && <label className="auth-field"><span>Confirm password</span><span className="auth-input-wrap"><LockKey size={17} /><input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} required disabled={!configured || busy} placeholder="Enter your password again" /></span></label>}
      {isLogin && <div className="auth-form-meta"><span className="caption-5">Use the email you verified</span><Link to="/forgot-password" className="auth-text-link">Forgot password?</Link></div>}
      <button className="button button-primary auth-submit" type="submit" disabled={!configured || busy}>{busy ? 'Please wait…' : isLogin ? 'Sign in' : isSignup ? 'Create account' : 'Send reset link'}<ArrowRight size={16} /></button>
      {isSignup && <p className="auth-terms-note">Email verification is required before you can sign in.</p>}
    </form>}
    {!confirmationEmail && <div className="auth-switch">{isLogin ? <>New to KURU? <Link to="/signup">Create an account</Link></> : isSignup ? <>Already have an account? <Link to="/login">Sign in</Link></> : <>Remembered your password? <Link to="/login">Back to sign in</Link></>}</div>}
    {mode === 'forgot' && <Link className="auth-back-link" to="/login"><ArrowLeft size={15} />Back to sign in</Link>}
  </AuthPanel></AuthFrame>
}

export function AuthCallbackPage() {
  const { isLoading, session, configured } = useAuth()
  const [error, setError] = useState<string | null>(null)
  const [complete, setComplete] = useState(false)
  const started = useRef(false)
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    if (!configured || started.current) return
    const params = new URLSearchParams(location.search)
    const tokenHash = params.get('token_hash')
    if (!tokenHash) return
    started.current = true
    const requestedType = params.get('type')
    const allowedTypes: EmailOtpType[] = ['email', 'signup', 'recovery', 'invite', 'magiclink', 'email_change']
    const type = allowedTypes.find((item) => item === requestedType) ?? 'email'
    void supabase?.auth.verifyOtp({ token_hash: tokenHash, type }).then(({ error: verifyError }) => {
      if (verifyError) setError('This verification link could not be used. It may have expired. Request a new link and try again.')
      else setComplete(true)
    }).catch(() => setError('KURU could not verify this link. Request a new link and try again.'))
  }, [configured, location.search])

  useEffect(() => {
    const query = new URLSearchParams(location.search)
    const fragment = new URLSearchParams(location.hash.replace(/^#/, ''))
    const description = query.get('error_description') ?? fragment.get('error_description')
    if (description) setError(description.replace(/\+/g, ' '))
  }, [location.hash, location.search])

  useEffect(() => {
    if (!configured || isLoading || session || error || complete || started.current) return
    const timeout = window.setTimeout(() => setError('This sign in link is missing or expired. Request a new link and try again.'), 1800)
    return () => window.clearTimeout(timeout)
  }, [complete, configured, error, isLoading, session])

  if (!configured) return <AuthPage mode="login" />
  const verifying = isLoading || (!session && !error && !complete)
  const heading = verifying ? 'Checking your link' : error ? 'This link needs attention' : 'Email verified'
  const copy = verifying ? 'KURU is securely checking your email link.' : error ? error : 'Your email is confirmed and your account is ready.'

  return <AuthFrame aside={false}><AuthPanel kicker="EMAIL CONFIRMATION" title={heading} description={copy}>
    {error && <AuthMessage kind="error">{error}</AuthMessage>}
    {verifying && <div className="auth-loading"><span className="auth-loading-mark"><EnvelopeSimple size={18} /></span><span className="caption-2">Please wait while KURU checks the link.</span></div>}
    {!verifying && !error && <div className="auth-confirmation"><div className="auth-confirmation-icon"><CheckCircle size={22} /></div><p className="body-6">{copy}</p><button className="button button-primary auth-submit" onClick={() => navigate('/', { replace: true })}>Open your workspace<ArrowRight size={16} /></button></div>}
    {error && <div className="auth-link-row"><Link className="auth-text-link" to="/signup">Create an account<ArrowRight size={15} /></Link><Link className="auth-back-link" to="/login"><ArrowLeft size={15} />Back to sign in</Link></div>}
  </AuthPanel></AuthFrame>
}

export function PasswordResetPage() {
  const { configured, isLoading, session, recoveryRequested } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [updated, setUpdated] = useState(false)
  const location = useLocation()
  const navigate = useNavigate()
  const hasRecoveryInUrl = new URLSearchParams(location.hash.replace(/^#/, '')).get('type') === 'recovery'

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) return
    setError(null)
    const data = new FormData(event.currentTarget)
    const password = String(data.get('password') ?? '')
    const confirmation = String(data.get('confirmPassword') ?? '')
    if (password !== confirmation) { setError('The passwords do not match. Check both fields and try again.'); return }
    setBusy(true)
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password })
      if (updateError) throw updateError
      setUpdated(true)
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'KURU could not update your password. Request a new reset link and try again.')
    } finally { setBusy(false) }
  }

  if (!configured) return <AuthPage mode="login" />
  const canReset = Boolean(session && (recoveryRequested || hasRecoveryInUrl))
  return <AuthFrame aside={false}><AuthPanel kicker="PASSWORD RECOVERY" title={updated ? 'Password updated' : 'Choose a new password'} description={updated ? 'Your password has been changed.' : 'Choose a new password for your KURU account.'}>
    {isLoading && <div className="auth-loading"><span className="auth-loading-mark"><LockKey size={18} /></span><span className="caption-2">Checking your reset link…</span></div>}
    {!isLoading && updated && <div className="auth-confirmation"><div className="auth-confirmation-icon"><CheckCircle size={22} /></div><p className="body-6">Your password is updated. You can continue to your workspace.</p><button className="button button-primary auth-submit" onClick={() => navigate('/', { replace: true })}>Continue to KURU<ArrowRight size={16} /></button></div>}
    {!isLoading && !updated && canReset && <form className="auth-form" onSubmit={onSubmit}>
      {error && <AuthMessage kind="error">{error}</AuthMessage>}
      <label className="auth-field"><span>New password</span><span className="auth-input-wrap"><LockKey size={17} /><input autoFocus type="password" name="password" autoComplete="new-password" minLength={8} required disabled={busy} placeholder="At least 8 characters" /></span></label>
      <label className="auth-field"><span>Confirm new password</span><span className="auth-input-wrap"><LockKey size={17} /><input type="password" name="confirmPassword" autoComplete="new-password" minLength={8} required disabled={busy} placeholder="Enter it again" /></span></label>
      <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Updating password…' : 'Update password'}<ArrowRight size={16} /></button>
    </form>}
    {!isLoading && !updated && !canReset && <div className="auth-confirmation"><div className="auth-confirmation-icon"><LockKey size={22} /></div><p className="body-6">This reset link is missing or expired. Request a new link to continue.</p><Link className="button button-primary auth-submit" to="/forgot-password">Request a new link<ArrowRight size={16} /></Link></div>}
  </AuthPanel></AuthFrame>
}
