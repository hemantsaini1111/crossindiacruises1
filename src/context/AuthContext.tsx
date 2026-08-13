import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabase } from '../lib/supabase'

type AuthContextType = {
    session: Session | null
    user: User | null
    loading: boolean
    isAdmin: boolean
    signOut: () => Promise<void>
    refreshSession: () => Promise<void>
}

const AuthContext = createContext<AuthContextType>({
    session: null,
    user: null,
    loading: true,
    isAdmin: false,
    signOut: async () => { },
    refreshSession: async () => { },
})

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const [isAdmin, setIsAdmin] = useState(false)

    const signOut = useCallback(async () => {
        // Step 1: Clear React state immediately for instant UI feedback
        setSession(null)
        setUser(null)
        setIsAdmin(false)
        setLoading(false)

        // Step 2: Sign out from Supabase globally (clears server-side session)
        try {
            await supabase.auth.signOut({ scope: 'global' })
        } catch {
            // Continue even if signOut fails
        }

        // Step 3: Clear sessionStorage (where sessions are stored)
        if (typeof window !== 'undefined') {
            try {
                // Clear all Supabase-related keys from sessionStorage
                Object.keys(sessionStorage).forEach((key) => {
                    const lowerKey = key.toLowerCase()
                    if (lowerKey.startsWith('sb-') ||
                        lowerKey.includes('supabase') ||
                        lowerKey.includes('auth-token') ||
                        lowerKey.includes('auth_token') ||
                        lowerKey.includes('refresh-token') ||
                        lowerKey.includes('refresh_token') ||
                        lowerKey.includes('access-token') ||
                        lowerKey.includes('access_token')) {
                        sessionStorage.removeItem(key)
                    }
                })
            } catch {
                // Ignore errors
            }
        }

        // Step 4: Verify session is actually cleared
        try {
            const { data: { session: verifySession } } = await supabase.auth.getSession()
            if (verifySession) {
                // Session still exists - force clear again
                await supabase.auth.signOut({ scope: 'global' })
            }
        } catch {
            // Ignore verification errors
        }

        // Step 5: Force hard reload to prevent any session rehydration
        // This ensures Supabase can't restore session from storage on next load
        if (typeof window !== 'undefined') {
            // Use replace to prevent back button from going to previous page
            window.location.replace('/')
        }
    }, [])

    const checkAdminRole = useCallback(async (userId: string) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('role, status')
                .eq('id', userId)
                .maybeSingle()

            if (!error && data) {
                // Check if user is blocked
                if (data.status === 'blocked' || data.status === 'suspended') {
                    // Force sign out
                    await signOut()
                    // Using alert for immediate feedback, though a toast would be better if available
                    alert('Your account has been suspended. Please contact support.')
                    return
                }

                setIsAdmin(data.role === 'admin')
            } else {
                setIsAdmin(false)
            }
        } catch (err) {
            // Log error for debugging but don't throw
            console.error('Error checking admin role:', err)
            setIsAdmin(false)
        } finally {
            // Always set loading to false after checking admin role
            setLoading(false)
        }
    }, [signOut])

    const refreshSession = useCallback(async () => {
        try {
            const { data: { session: newSession }, error } = await supabase.auth.refreshSession()

            if (error || !newSession) {
                setSession(null)
                setUser(null)
                setIsAdmin(false)
                setLoading(false)
                return
            }

            setSession(newSession)
            setUser(newSession.user ?? null)

            if (newSession.user) {
                setLoading(true)
                await checkAdminRole(newSession.user.id)
            } else {
                setLoading(false)
            }
        } catch {
            setSession(null)
            setUser(null)
            setIsAdmin(false)
            setLoading(false)
        }
    }, [checkAdminRole])

    useEffect(() => {
        let mounted = true;

        // 1. Setup the listener FIRST to catch all events
        const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
            if (!mounted) return;

            console.log('Auth State Change:', event, session ? 'Session Active' : 'No Session');

            if (session) {
                setSession(session);
                setUser(session.user);

                // Handle pending data from signup or existing metadata
                const userMetadata = session.user.user_metadata;
                const isSynced = userMetadata?.profile_synced === true;
                const pendingFullName = sessionStorage.getItem('pending_full_name') ||
                    userMetadata?.full_name ||
                    userMetadata?.name;

                if (pendingFullName && session.user && !isSynced) {
                    try {
                        console.log('🔄 Syncing user profile for:', pendingFullName);
                        // 1. Update profiles table (using upsert to ensure it works even if trigger is late)
                        const { error: upsertError } = await supabase
                            .from('profiles')
                            .upsert({
                                id: session.user.id,
                                full_name: pendingFullName,
                                email: session.user.email,
                                updated_at: new Date().toISOString()
                            }, { onConflict: 'id' });

                        if (upsertError) throw upsertError;

                        // 2. Update auth metadata with sync flag
                        await supabase.auth.updateUser({
                            data: {
                                full_name: pendingFullName,
                                name: pendingFullName,
                                profile_synced: true
                            }
                        });

                        // 3. Clear session storage
                        sessionStorage.removeItem('pending_full_name');

                        // 4. Update local user state immediately
                        setUser((prev) => prev ? ({
                            ...prev,
                            user_metadata: {
                                ...prev.user_metadata,
                                full_name: pendingFullName,
                                name: pendingFullName,
                                profile_synced: true
                            }
                        }) : null);

                        console.log('✅ Profile sync complete');
                    } catch (err) {
                        console.error('❌ Error syncing pending user data:', err);
                    }
                }

                // Only check admin role if we are already authenticated AND not in a password recovery flow.
                // Password recovery creates a temporary session that shouldn't trigger full app initialization.
                if (event !== 'PASSWORD_RECOVERY') {
                    checkAdminRole(session.user.id);
                }
            } else {
                setSession(null);
                setUser(null);
                setIsAdmin(false);
            }

            setLoading(false);
        });

        // 2. Perform initial fetch to ensure state is correct if listener is delayed
        // This is a backup - the listener usually fires immediately
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (!mounted) return;

            if (session) {
                setSession(session);
                setUser(session.user);

                // Do not check admin role if we're currently processing a recovery link in the URL
                if (!window.location.hash.includes('type=recovery')) {
                    checkAdminRole(session.user.id);
                } else {
                    setLoading(false);
                }
            } else {
                // We rely on the listener to effectively set loading=false
                // But just in case:
                // setLoading(false); 
            }
        });

        return () => {
            mounted = false;
            subscription.unsubscribe();
        };
    }, [checkAdminRole]);



    return (
        <AuthContext.Provider value={{ session, user, loading, isAdmin, signOut, refreshSession }}>
            {children}
        </AuthContext.Provider>
    )
}

export const useAuth = () => useContext(AuthContext)