
import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { motion } from 'framer-motion'
import { Loader2, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react'
import { getAuthErrorMessage, validateEmail } from '../utils/authUtils'
import '../styles/auth.css'
import bgImage from '../assets/river-cruise-hero-section.jpg'
import logo from '../assets/logo.png'

export default function ForgotPassword() {
    const [loading, setLoading] = useState(false)
    const [email, setEmail] = useState('')
    const [error, setError] = useState<string | null>(null)
    const [message, setMessage] = useState<string | null>(null)
    const [emailSent, setEmailSent] = useState(false)

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault()
        setLoading(true)
        setError(null)
        setMessage(null)

        // Client-side validation
        if (!email.trim()) {
            setError('Please enter your email address')
            setLoading(false)
            return
        }

        if (!validateEmail(email)) {
            setError('Please enter a valid email address')
            setLoading(false)
            return
        }

        try {
            // Build redirect URL - Supabase will append hash fragments with tokens
            const redirectUrl = `${window.location.origin}/reset-password`
            
            const { error: resetError } = await supabase.auth.resetPasswordForEmail(
                email.trim().toLowerCase(),
                {
                    redirectTo: redirectUrl,
                }
            )

            // Even if there's an error (unless it's rate limiting), we show success
            // to prevent user enumeration.
            if (resetError) {
                const message = (resetError as { message?: string })?.message || ''
                if (message.includes('rate limit')) {
                    throw resetError
                }
                // Log for debugging but don't show to user
                console.info('Reset password requested for non-existent or unverified user:', email)
            }

            setEmailSent(true)
            setMessage('If an account exists for this email, you will receive a password reset link shortly.')
        } catch (error: unknown) {
            setError(getAuthErrorMessage(error))
        } finally {
            setLoading(false)
        }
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
                        {emailSent ? (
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
                                    Check Your Email
                                </h2>
                                <p className="auth-subtitle">
                                    We've sent password reset instructions to your email address.
                                </p>
                            </>
                        ) : (
                            <>
                                <h2 className="auth-title">
                                    Reset Password
                                </h2>
                                <p className="auth-subtitle">
                                    Enter your email address and we'll send you a link to reset your password.
                                </p>
                            </>
                        )}
                    </div>

                    {!emailSent ? (
                        <form className="auth-form" onSubmit={handleSubmit}>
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
                                            onChange={(e) => {
                                                setEmail(e.target.value)
                                                setError(null)
                                            }}
                                            disabled={loading}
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

                            <button
                                type="submit"
                                disabled={loading}
                                className="auth-button"
                            >
                                {loading ? (
                                    <Loader2 className="spinner" />
                                ) : (
                                    <>
                                        Send Reset Link
                                        <ArrowRight className="button-icon" />
                                    </>
                                )}
                            </button>
                        </form>
                    ) : (
                        <div className="email-confirmation-content">
                            {message && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    className="auth-success"
                                >
                                    {message}
                                </motion.div>
                            )}

                            <div className="email-confirmation-instructions">
                                <p className="instruction-text">
                                    <strong>Didn't receive the email?</strong>
                                </p>
                                <ul className="instruction-list">
                                    <li>Check your spam or junk folder</li>
                                    <li>Make sure you entered the correct email address</li>
                                    <li>Wait a few minutes and try again</li>
                                </ul>
                            </div>
                        </div>
                    )}

                    <div className="auth-footer">
                        <p className="auth-footer-text">
                            <Link to="/login" className="auth-link">
                                <ArrowLeft size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '0.25rem' }} />
                                Back to Sign In
                            </Link>
                        </p>
                    </div>
                </div>
            </motion.div>
        </div>
    )
}
