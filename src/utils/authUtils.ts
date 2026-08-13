/**
 * Authentication utility functions
 */

import { supabase } from '../lib/supabase'

export interface PasswordValidation {
    isValid: boolean
    errors: string[]
    strength: 'weak' | 'medium' | 'strong'
}

/**
 * Validates email format
 */
export const validateEmail = (email: string): boolean => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email.trim())
}

/**
 * Validates password strength and returns detailed feedback
 */
export const validatePassword = (password: string): PasswordValidation => {
    const errors: string[] = []
    let strength: 'weak' | 'medium' | 'strong' = 'weak'
    let score = 0

    if (password.length < 6) {
        errors.push('Password must be at least 6 characters long')
    } else {
        score += 1
    }

    if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter')
    } else {
        score += 1
    }

    if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter')
    } else {
        score += 1
    }

    if (!/[0-9]/.test(password)) {
        errors.push('Password must contain at least one number')
    } else {
        score += 1
    }

    if (!/[^a-zA-Z0-9]/.test(password)) {
        errors.push('Password must contain at least one special character')
    } else {
        score += 1
    }

    if (score >= 4) {
        strength = password.length >= 10 ? 'strong' : 'medium'
    }

    return {
        isValid: errors.length === 0,
        errors,
        strength,
    }
}

/**
 * Converts Supabase auth errors to user-friendly messages
 */
export const getAuthErrorMessage = (error: unknown): string => {
    if (!error) return 'An unexpected error occurred'

    const errorMessage = (error as { message?: string })?.message || String(error)
    const errorCode = (error as { code?: string })?.code

    if (errorMessage.includes('signal is aborted') || (error as Error).name === 'AbortError') {
        return ''
    }

    // Map common Supabase errors to user-friendly messages
    const errorMap: Record<string, string> = {
        'Invalid login credentials': 'Invalid email or password. Please check your credentials and try again.',
        'Email not confirmed': 'Please verify your email address before signing in. Check your inbox for a confirmation link.',
        'User already registered': 'An account with this email already exists. Please sign in instead.',
        'Password should be at least 6 characters': 'Password must be at least 6 characters long.',
        'Invalid email': 'Please enter a valid email address.',
        'Email rate limit exceeded': 'Too many requests. Please wait a few minutes before trying again.',
        'Signup is disabled': 'New account registration is currently disabled. Please contact support.',
        'Email address is not authorized': 'This email address is not authorized to create an account.',
        'New password should be different from the old password': 'New password must be different from your current password.',
        'Flow state not found': 'Your session has expired or the link is invalid. Please request a new link.',
        'Recovery token not found': 'The reset link is invalid or has expired. Please request a new one.',
        'invalid_token': 'The reset link is invalid or has expired.',
        'bad_code_verifier': 'Authentication failed. Please try the link again or request a new one.',
    }

    // Check for specific error patterns or codes
    if (errorCode === 'otp_expired' || errorMessage.includes('expired')) {
        return 'The link or code has expired. Please request a new one.'
    }

    if (errorMessage.includes('Invalid login credentials')) {
        return errorMap['Invalid login credentials']
    }

    if (errorMessage.includes('Email not confirmed') || errorMessage.includes('email_not_confirmed')) {
        return errorMap['Email not confirmed']
    }

    if (errorMessage.includes('User already registered') || errorMessage.includes('already_registered')) {
        return errorMap['User already registered']
    }

    if (errorMessage.includes('rate limit')) {
        return errorMap['Email rate limit exceeded']
    }

    if (errorMessage.includes('6 characters')) {
        return errorMap['Password should be at least 6 characters']
    }

    // Return mapped error or original message (cleaned up)
    return errorMap[errorMessage] || errorMap[errorCode as string] || errorMessage
}

/**
 * Checks if user email is verified
 */
export const isEmailVerified = async (): Promise<boolean> => {
    try {
        const { data: { session } } = await supabase.auth.getSession()
        return !!session?.user?.email_confirmed_at
    } catch {
        return false
    }
}
