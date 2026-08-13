import { useEffect, useMemo, useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Eye, EyeOff, Loader2 } from 'lucide-react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { getAuthErrorMessage, validateEmail, validatePassword } from '../../utils/authUtils'
import bgImage from '../../assets/signupimage.jpeg'
import logo from '../../assets/logo.png'
import '../../styles/authCard.css'

type Tab = 'login' | 'signup'

const GoogleIcon = () => (
  <svg viewBox="0 0 488 512" className="h-5 w-5" aria-hidden="true">
    <path
      d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"
      fill="#4285F4"
    />
    <path
      d="M109.9 177.3C139.7 103 211.3 52.6 248 52.6c38.7 0 71.3 14.4 96.8 38.3l67.5-64.9C371 8 314.8 0 248 0 148 0 60.1 58.1 15 146.1l94.9 31.2z"
      fill="#EA4335"
    />
    <path
      d="M248 451.4c-70.6 0-132.2-40.4-162.1-100.9l-94.9 31.2C36.6 459 133.4 512 248 512c66 0 121.5-21.7 162.4-58.8l-87.9-68.5c-20.9 14.1-47.5 22.1-74.5 22.1z"
      fill="#34A853"
    />
    <path
      d="M109.9 334.7c-7.5-22.3-11.8-46.3-11.8-70.7s4.3-48.4 11.8-70.7l-94.9-31.2C5.5 197 0 225.8 0 256s5.5 59 15 85.9l94.9-31.2z"
      fill="#FBBC05"
    />
  </svg>
)

export default function AuthCard({ initialTab }: { initialTab: Tab }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, loading: authLoading } = useAuth()

  const [activeTab, setActiveTab] = useState<Tab>(initialTab)
  const [showPassword, setShowPassword] = useState(false)

  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [signupForm, setSignupForm] = useState({ fullName: '', email: '', password: '' })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const returnUrl = useMemo(() => {
    const searchParams = new URLSearchParams(location.search)
    return searchParams.get('returnUrl') || location.state?.from?.pathname || '/'
  }, [location.search, location.state])

  // Redirect if already authenticated
  useEffect(() => {
    if (!authLoading && user) {
      navigate(returnUrl, { replace: true })
    }
  }, [authLoading, navigate, returnUrl, user])

  // Keep tab in sync with route changes (Login.tsx vs Signup.tsx)
  useEffect(() => {
    setActiveTab(initialTab)
    setError(null)
    setShowPassword(false)
  }, [initialTab])

  const goToTab = (tab: Tab) => {
    setError(null)
    setShowPassword(false)
    if (tab === 'login') navigate(`/login${location.search}`, { replace: true })
    else navigate(`/signup${location.search}`, { replace: true })
  }

  const handleGoogleOAuth = async () => {
    setLoading(true)
    setError(null)
    try {
      if (activeTab === 'signup' && signupForm.fullName.trim()) {
        sessionStorage.setItem('pending_full_name', signupForm.fullName.trim())
      }

      const redirectTo = `${window.location.origin}/login?returnUrl=${encodeURIComponent(returnUrl)}`

      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      })

      if (authError) throw authError
    } catch (err: unknown) {
      setError(getAuthErrorMessage(err))
      setLoading(false)
    }
  }

  const submitLogin = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!loginForm.email.trim()) return setError('Please enter your email address')
    if (!validateEmail(loginForm.email)) return setError('Please enter a valid email address')
    if (!loginForm.password) return setError('Please enter your password')

    setLoading(true)
    try {
      const normalizedEmail = loginForm.email.trim().toLowerCase()
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: normalizedEmail,
        password: loginForm.password,
      })

      if (authError) {
        const errorMessage = authError.message || String(authError)
        if (
          errorMessage.includes('Email not confirmed') ||
          errorMessage.includes('email not confirmed') ||
          errorMessage.includes('Email not verified')
        ) {
          navigate(`/email-confirmation?email=${encodeURIComponent(normalizedEmail)}`, { replace: true })
          return
        }
        throw authError
      }

      if (data.user && !data.user.email_confirmed_at) {
        try {
          await supabase.auth.signOut({ scope: 'global' })
        } catch {
          // ignore
        }
        navigate(`/email-confirmation?email=${encodeURIComponent(normalizedEmail)}`, { replace: true })
        return
      }

      setTimeout(() => navigate(returnUrl, { replace: true }), 100)
    } catch (err: unknown) {
      setError(getAuthErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const submitSignup = async (e: FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!signupForm.fullName.trim()) return setError('Please enter your full name')
    if (signupForm.fullName.trim().length < 2) return setError('Full name must be at least 2 characters long')
    if (!signupForm.email.trim()) return setError('Please enter your email address')
    if (!validateEmail(signupForm.email)) return setError('Please enter a valid email address')
    if (!signupForm.password) return setError('Please enter a password')

    const pwd = validatePassword(signupForm.password)
    if (!pwd.isValid) return setError(pwd.errors[0] || 'Please enter a stronger password')

    setLoading(true)
    try {
      const normalizedEmail = signupForm.email.trim().toLowerCase()
      const normalizedFullName = signupForm.fullName.trim()

      sessionStorage.setItem('pending_full_name', normalizedFullName)

      const { data, error: signupError } = await supabase.auth.signUp({
        email: normalizedEmail,
        password: signupForm.password,
        options: {
          data: {
            full_name: normalizedFullName,
            name: normalizedFullName,
          },
          emailRedirectTo: `${window.location.origin}/email-confirmation`,
        },
      })

      if (signupError) throw signupError

      if (data.user) {
        navigate(`/email-confirmation?email=${encodeURIComponent(normalizedEmail)}`, { replace: true })
      }
    } catch (err: unknown) {
      setError(getAuthErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="authcard-page">
      <div className="authcard-shell">
        {/* LEFT: Form */}
        <div className="authcard-left">
          <div className="authcard-brand">
            <div className="authcard-logoWrap">
              <img src={logo} alt="CrossIndia Cruise" className="authcard-logo" />
            </div>
            <h1 className="authcard-title">CrossIndia Cruise</h1>
            <p className="authcard-tagline">Explore More. Experience Life.</p>
          </div>

          <div className="authcard-tabs">
            <button
              type="button"
              onClick={() => goToTab('login')}
              className={`authcard-tab ${activeTab === 'login' ? 'authcard-tabActive' : ''}`}
            >
              Log In
            </button>
            <button
              type="button"
              onClick={() => goToTab('signup')}
              className={`authcard-tab ${activeTab === 'signup' ? 'authcard-tabActive' : ''}`}
            >
              Sign Up
            </button>
          </div>

          <h2 className="authcard-heading">{activeTab === 'login' ? 'Welcome back' : 'Create an account'}</h2>
          <p className="authcard-subheading">
            {activeTab === 'login' ? 'Log in with your account' : 'Sign up with your account'}
          </p>

          <div className="authcard-socialRow">
            <button
              type="button"
              onClick={handleGoogleOAuth}
              disabled={loading || authLoading}
              className="authcard-socialBtn"
            >
              <GoogleIcon />
              <span>{activeTab === 'login' ? 'Continue with Google' : 'Continue with Google'}</span>
            </button>
          </div>

          <div className="authcard-divider">
            <div className="authcard-dividerLine" />
            <span className="authcard-dividerText">or</span>
            <div className="authcard-dividerLine" />
          </div>

          {error && (
            <div className="authcard-error">{error}</div>
          )}

          {activeTab === 'login' ? (
            <form className="authcard-form" onSubmit={submitLogin}>
              <div className={`authcard-field ${loginForm.email ? 'authcard-hasValue' : ''}`}>
                <input
                  type="email"
                  id="login-email"
                  className="authcard-input"
                  value={loginForm.email}
                  onChange={(e) => {
                    setLoginForm((p) => ({ ...p, email: e.target.value }))
                    if (error) setError(null)
                  }}
                  disabled={loading || authLoading}
                  autoComplete="email"
                />
                <label htmlFor="login-email" className="authcard-label">
                  Email Address
                </label>
              </div>

              <div className={`authcard-field ${loginForm.password ? 'authcard-hasValue' : ''}`}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="login-password"
                  className="authcard-input"
                  value={loginForm.password}
                  onChange={(e) => {
                    setLoginForm((p) => ({ ...p, password: e.target.value }))
                    if (error) setError(null)
                  }}
                  disabled={loading || authLoading}
                  autoComplete="current-password"
                />
                <label htmlFor="login-password" className="authcard-label">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="authcard-passToggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={loading || authLoading}
                >
                  {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>

              <div className="authcard-row">
                <label className="authcard-check">
                  <input type="checkbox" />
                  <span className="authcard-checkBox" aria-hidden="true">
                    <svg className="authcard-checkMark" viewBox="0 0 14 14" fill="none">
                      <path
                        d="M3 8L6 11L11 3.5"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        stroke="currentColor"
                      />
                    </svg>
                  </span>
                  <span className="authcard-checkText">Remember me</span>
                </label>
                <Link to="/forgot-password" className="authcard-link">
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading || authLoading}
                className="authcard-submit"
              >
                {loading ? (
                  <span className="authcard-submitInner">
                    <Loader2 size={18} className="authcard-spinner" />
                    <span>Logging in…</span>
                  </span>
                ) : (
                  <span className="authcard-submitInner">Log In</span>
                )}
              </button>
            </form>
          ) : (
            <form className="authcard-form" onSubmit={submitSignup}>
              <div className={`authcard-field ${signupForm.fullName ? 'authcard-hasValue' : ''}`}>
                <input
                  type="text"
                  id="signup-fullname"
                  className="authcard-input"
                  value={signupForm.fullName}
                  onChange={(e) => {
                    setSignupForm((p) => ({ ...p, fullName: e.target.value }))
                    if (error) setError(null)
                  }}
                  disabled={loading || authLoading}
                  autoComplete="name"
                />
                <label htmlFor="signup-fullname" className="authcard-label">
                  Full Name
                </label>
              </div>

              <div className={`authcard-field ${signupForm.email ? 'authcard-hasValue' : ''}`}>
                <input
                  type="email"
                  id="signup-email"
                  className="authcard-input"
                  value={signupForm.email}
                  onChange={(e) => {
                    setSignupForm((p) => ({ ...p, email: e.target.value }))
                    if (error) setError(null)
                  }}
                  disabled={loading || authLoading}
                  autoComplete="email"
                />
                <label htmlFor="signup-email" className="authcard-label">
                  Email Address
                </label>
              </div>

              <div className={`authcard-field ${signupForm.password ? 'authcard-hasValue' : ''}`}>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="signup-password"
                  className="authcard-input"
                  value={signupForm.password}
                  onChange={(e) => {
                    setSignupForm((p) => ({ ...p, password: e.target.value }))
                    if (error) setError(null)
                  }}
                  disabled={loading || authLoading}
                  autoComplete="new-password"
                />
                <label htmlFor="signup-password" className="authcard-label">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="authcard-passToggle"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  disabled={loading || authLoading}
                >
                  {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                </button>
              </div>

              <label className="authcard-check">
                <input type="checkbox" required />
                <span className="authcard-checkBox" aria-hidden="true">
                  <svg className="authcard-checkMark" viewBox="0 0 14 14" fill="none">
                    <path
                      d="M3 8L6 11L11 3.5"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      stroke="currentColor"
                    />
                  </svg>
                </span>
                <span className="authcard-checkText">
                  I agree to the{' '}
                  <Link to="/terms-and-conditions" className="authcard-link">
                    Terms &amp; Conditions
                  </Link>
                </span>
              </label>

              <button
                type="submit"
                disabled={loading || authLoading}
                className="authcard-submit"
              >
                {loading ? (
                  <span className="authcard-submitInner">
                    <Loader2 size={18} className="authcard-spinner" />
                    <span>Creating…</span>
                  </span>
                ) : (
                  <span className="authcard-submitInner">Sign Up</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* RIGHT: Image */}
        <div className="authcard-right">
          <img
            src={bgImage}
            alt="Cruise and travel scenery"
            className="authcard-image"
          />
          <div className="authcard-gradient" />
        </div>
      </div>
    </div>
  )
}

