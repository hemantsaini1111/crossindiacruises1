import { useState, useEffect } from 'react'
import type { ChangeEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { motion } from 'framer-motion'
import { Mail, CheckCircle, Loader2, ArrowRight, RefreshCw } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getAuthErrorMessage, validateEmail } from '../utils/authUtils'
import '../styles/auth.css'
import bgImage from '../assets/river-cruise-hero-section.jpg'
import logo from '../assets/logo.png'

export default function EmailConfirmation() {
    const navigate = useNavigate()
    const { user } = useAuth()
    const [searchParams] = useSearchParams()
    const [email, setEmail] = useState('')
    const [resendLoading, setResendLoading] = useState(false)
    const [message, setMessage] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)
    const [isVerified, setIsVerified] = useState(false)
    const [checkingStatus, setCheckingStatus] = useState(true)

    useEffect(() => {
        let mounted = true

        // Get email from URL params if available
        const emailParam = searchParams.get('email')
        if (emailParam) {
            setEmail(emailParam)
        }

        // Check if user is already verified
        checkVerificationStatus().finally(() => {
            if (!mounted) return
            setCheckingStatus(false)
        })

        // Listen for auth state changes (when user clicks confirmation link)
        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            async (event, session) => {
                if (!mounted) return

                if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
                    if (session?.user?.email_confirmed_at) {
                        setIsVerified(true)
                        setMessage('Email verified successfully!')
                        setError(null)
                        setCheckingStatus(false)
                    }
                }
            }
        )

        return () => {
            mounted = false
            subscription.unsubscribe()
        }
    }, [searchParams])

    // If user is already verified and logged in, update state
    useEffect(() => {
        if (user?.email_confirmed_at) {
            setIsVerified(true)
            setCheckingStatus(false)
        }
    }, [user])

    const checkVerificationStatus = async (): Promise<void> => {
        try {
            const { data: { session } } = await supabase.auth.getSession()
            if (session?.user?.email_confirmed_at) {
                setIsVerified(true)
                setMessage('Email verified successfully!')
            }
        } catch (err) {
            // Ignore errors - user might not be logged in yet
        }
    }

    const handleResendEmail = async () => {
        if (!email) {
            setError('Please enter your email address')
            return
        }

        if (!validateEmail(email)) {
            setError('Please enter a valid email address')
            return
        }

        setResendLoading(true)
        setError(null)
        setMessage(null)

        try {
            const { error: resendError } = await supabase.auth.resend({
                type: 'signup',
                email: email.trim().toLowerCase(),
            })

            if (resendError) {
                throw resendError
            }

            setMessage('Confirmation email has been resent! Please check your inbox (and spam folder).')
        } catch (error: unknown) {
            setError(getAuthErrorMessage(error))
        } finally {
            setResendLoading(false)
        }
    }

    const handleEmailChange = (e: ChangeEvent<HTMLInputElement>) => {
        setEmail(e.target.value)
        setError(null)
        setMessage(null)
    }

    return (
        <div className="auth-page-container">
            {/* Background Image with Overlay */}
            <div className="auth-bg-container">
                <img
                    src={bgImage}
                    alt="Background"
                    className="auth-bg-image"
                />
                <div className="auth-bg-overlay" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="auth-card-container"
            >
                <div className="auth-card">
                    <div className="auth-header">
                        <motion.img
                            initial={{ scale: 0.8 }}
                            animate={{ scale: 1 }}
                            src={logo}
                            alt="Logo"
                            className="auth-logo"
                        />
                        {isVerified ? (
                            <>
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.2, type: 'spring' }}
                                    className="email-confirmation-icon success"
                                >
                                    <CheckCircle size={64} />
                                </motion.div>
                                <h2 className="auth-title">
                                    Email Verified!
                                </h2>
                                <p className="auth-subtitle">
                                    Your email has been successfully verified. You can now sign in.
                                </p>
                            </>
                        ) : (
                            <>
                                <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 0.2, type: 'spring' }}
                                    className="email-confirmation-icon"
                                >
                                    <Mail size={64} />
                                </motion.div>
                                <h2 className="auth-title">
                                    Check Your Email
                                </h2>
                                <p className="auth-subtitle">
                                    We've sent a confirmation link to your email address. Please click the link to verify your account.
                                </p>
                            </>
                        )}
                    </div>

                    {checkingStatus ? (
                        <div className="email-confirmation-content">
                            <div style={{ textAlign: 'center', padding: '2rem' }}>
                                <Loader2 className="spinner" style={{ margin: '0 auto' }} />
                                <p style={{ marginTop: '1rem', color: '#6b7280' }}>Checking verification status...</p>
                            </div>
                        </div>
                    ) : !isVerified ? (
                        <div className="email-confirmation-content">
                            <div className="email-confirmation-instructions">
                                <p className="instruction-text">
                                    <strong>Didn't receive the email?</strong>
                                </p>
                                <ul className="instruction-list">
                                    <li>Check your spam or junk folder</li>
                                    <li>Make sure you entered the correct email address</li>
                                    <li>Wait a few minutes and try again</li>
                                    <li>Click the confirmation link in the email to verify your account</li>
                                </ul>
                            </div>

                            <div className="form-group">
                                <div className="input-wrapper">
                                    <label className="input-label">
                                        Email Address
                                    </label>
                                    <div className="input-container">
                                        {/* <div className="input-icon-wrapper">
                                            <Mail className="input-icon" />
                                        </div> */}
                                        <input
                                            type="email"
                                            required
                                            className="form-input"
                                            placeholder="you@example.com"
                                            value={email}
                                            onChange={handleEmailChange}
                                        />
                                    </div>
                                </div>
                            </div>

                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="auth-error"
                                >
                                    {error}
                                </motion.div>
                            )}

                            {message && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="auth-success"
                                >
                                    {message}
                                </motion.div>
                            )}

                            <button
                                type="button"
                                onClick={handleResendEmail}
                                disabled={resendLoading || !email}
                                className="auth-button secondary"
                            >
                                {resendLoading ? (
                                    <Loader2 className="spinner" />
                                ) : (
                                    <>
                                        <RefreshCw size={18} />
                                        Resend Confirmation Email
                                    </>
                                )}
                            </button>
                        </div>
                    ) : null}

                    {isVerified && (
                        <div className="email-confirmation-content">
                            <button
                                type="button"
                                onClick={() => navigate('/login')}
                                className="auth-button"
                            >
                                Go to Sign In
                                <ArrowRight className="button-icon" />
                            </button>
                        </div>
                    )}

                    <div className="auth-footer">
                        <p className="auth-footer-text">
                            Already verified?{' '}
                            <Link to="/login" className="auth-link">
                                Sign in
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
