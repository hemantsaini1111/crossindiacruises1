
import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Throw error if environment variables are missing
// This prevents initializing a broken client
if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(
        'Missing Supabase environment variables! ' +
        'Please ensure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set in your .env file.'
    )
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: true, // Enable session persistence
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storage: typeof window !== 'undefined' ? window.localStorage : undefined,
    },
    global: {
        headers: {
            'x-application-name': 'crossindiacruise',
        },
    },
    // Add shorter timeout for fetch operations if possible (handled in service layer usually)
})

// Anonymous client for public operations (no session persistence)
// Use this for operations that should work without authentication
// This client never reads or writes sessions, ensuring truly anonymous access
// Uses a custom storage key to avoid conflicts with the main client
export const supabaseAnonymous = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
        persistSession: false, // Don't persist sessions for anonymous operations
        autoRefreshToken: false,
        detectSessionInUrl: false,
        storage: typeof window !== 'undefined' ? {
            getItem: () => null, // Never return a stored session
            setItem: () => {}, // Never store sessions
            removeItem: () => {}, // Never remove (nothing to remove)
        } : undefined, // Custom storage that always returns null
        storageKey: 'supabase-anonymous-auth', // Different storage key to avoid conflicts
    },
    global: {
        headers: {
            'x-application-name': 'crossindiacruise',
        },
    },
})
