import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Throw error if environment variables are missing
if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
        'Missing Supabase environment variables! ' +
        'Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your .env file.'
    )
}

// Create a separate Supabase client for admin authentication
// Uses a different storage key prefix to avoid conflicts with regular auth
export const supabaseAdmin = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: false,
        storageKey: 'admin-auth-token', // Use a different storage key
        // Use a separate storage key prefix for admin sessions
        storage: typeof window !== 'undefined' ? {
            getItem: (key: string) => {
                const adminKey = `admin_${key}`
                try {
                    return window.sessionStorage.getItem(adminKey)
                } catch (err) {
                    console.error('[supabaseAdmin] Error reading from sessionStorage:', err)
                    return null
                }
            },
            setItem: (key: string, value: string) => {
                const adminKey = `admin_${key}`
                try {
                    window.sessionStorage.setItem(adminKey, value)
                } catch (err) {
                    console.error('[supabaseAdmin] Error writing to sessionStorage:', err)
                }
            },
            removeItem: (key: string) => {
                const adminKey = `admin_${key}`
                try {
                    window.sessionStorage.removeItem(adminKey)
                } catch (err) {
                    console.error('[supabaseAdmin] Error removing from sessionStorage:', err)
                }
            },
        } : undefined,
    },
})
