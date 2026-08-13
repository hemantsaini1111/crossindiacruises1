import { createContext, useContext, useEffect, useState, useCallback, useRef } from 'react'
import type { Session, User } from '@supabase/supabase-js'
import { supabaseAdmin } from '../lib/supabaseAdmin'

type AdminAuthContextType = {
    session: Session | null
    user: User | null
    loading: boolean
    isAdmin: boolean
    verificationPending: boolean 
    signOut: () => Promise<void>
    retryVerification: () => Promise<void> 
}

const AdminAuthContext = createContext<AdminAuthContextType>({
    session: null,
    user: null,
    loading: true,
    isAdmin: false,
    verificationPending: false,
    signOut: async () => { },
    retryVerification: async () => { },
})

export const AdminAuthProvider = ({ children }: { children: React.ReactNode }) => {
    const [session, setSession] = useState<Session | null>(null)
    const [user, setUser] = useState<User | null>(null)
    const [loading, setLoading] = useState(true)
    const [isAdmin, setIsAdmin] = useState(false)
    const [verificationPending, setVerificationPending] = useState(false)
    const verifyingRef = useRef(false)
    const isInitializedRef = useRef(false)
    const updatingAuthStateRef = useRef(false)
    const initStartedRef = useRef(false)
        const verifiedUserIdRef = useRef<string | null>(null) // Cache verified user ID
        const loginInProgressRef = useRef(false) // Track if login is in progress

    const verifyAdminRole = useCallback(async (userId: string): Promise<boolean | 'timeout'> => {
        // If we already verified this user, return cached result (check ref, not state)
        if (verifiedUserIdRef.current === userId) {
            console.log('[AdminAuth] Using cached admin verification result for user:', userId)
            return true
        }
        
        // If already verifying this user, wait for it to complete
        if (verifyingRef.current) {
            console.log('[AdminAuth] Already verifying, waiting for result...')
            // Wait up to 8 seconds for the current verification
            let attempts = 0
            while (verifyingRef.current && attempts < 80) {
                await new Promise(resolve => setTimeout(resolve, 100))
                attempts++
                // If verification completed and user matches, return cached result
                if (verifiedUserIdRef.current === userId) {
                    return true
                }
            }
            return false
        }
        
        console.log('[AdminAuth] Starting admin role verification for user:', userId)
        verifyingRef.current = true
        
        try {
            // Try query with explicit timeout and better error handling
            const startTime = Date.now()
            
            console.log('[AdminAuth] Executing profiles query for user:', userId)
            
            // Create query promise
            const queryPromise = Promise.resolve(
                supabaseAdmin
                    .from('profiles')
                    .select('role')
                    .eq('id', userId)
                    .maybeSingle()
            ).then(({ data, error }) => {
                const queryTime = Date.now() - startTime
                console.log('[AdminAuth] Query completed in', queryTime, 'ms')
                
                verifyingRef.current = false
                
                if (error) {
                    console.error('[AdminAuth] Error verifying admin role:', error.message, error.code, error)
                    // Check if it's a network/timeout error
                    if (error.message?.includes('timeout') || error.message?.includes('network') || error.message?.includes('Failed to fetch')) {
                        console.warn('[AdminAuth] Query failed due to network/timeout')
                        return 'timeout' as const
                    }
                    return false
                }
                
                if (!data) {
                    console.warn('[AdminAuth] No profile data found for user:', userId)
                    return false
                }
                
                const adminResult = data.role === 'admin'
                console.log('[AdminAuth] Admin verification result:', adminResult, 'Role:', data.role)
                
                // Cache the result only if admin
                if (adminResult) {
                    verifiedUserIdRef.current = userId
                } else {
                    // Clear cache if not admin
                    verifiedUserIdRef.current = null
                }
                
                return adminResult
            }).catch((err: unknown): boolean | 'timeout' => {
                console.error('[AdminAuth] Query exception:', err)
                verifyingRef.current = false
                
                // Check if it's a timeout/network error
                if (err instanceof Error && (err.message?.includes('timeout') || err.message?.includes('network') || err.message?.includes('Failed to fetch'))) {
                    return 'timeout'
                }
                
                return false
            })
            
            // Create timeout promise
            const timeoutPromise = new Promise<'timeout'>((resolve) => {
                setTimeout(() => {
                    console.warn('[AdminAuth] Query timeout after 25s')
                    verifyingRef.current = false
                    resolve('timeout')
                }, 25000) // 25 second timeout for the query itself
            })
            
            // Race between query and timeout
            return await Promise.race([queryPromise, timeoutPromise])
            
        } catch (err) {
            console.error('[AdminAuth] Exception in verifyAdminRole:', err)
            verifyingRef.current = false
            verifiedUserIdRef.current = null
            
            // Check if it's a timeout/network error
            if (err instanceof Error && (err.message?.includes('timeout') || err.message?.includes('network'))) {
                return 'timeout'
            }
            
            return false
        }
    }, []) // Remove isAdmin dependency - use ref instead

    // Helper functions to manage verification cache in sessionStorage
    const getVerifiedAdminCache = useCallback((): { userId: string; isAdmin: boolean } | null => {
        if (typeof window === 'undefined') return null
        try {
            const cached = sessionStorage.getItem('admin_verified_cache')
            if (cached) {
                return JSON.parse(cached)
            }
        } catch (err) {
            console.error('[AdminAuth] Error reading verification cache:', err)
        }
        return null
    }, [])
    
    const setVerifiedAdminCache = useCallback((userId: string, isAdmin: boolean) => {
        if (typeof window === 'undefined') return
        try {
            sessionStorage.setItem('admin_verified_cache', JSON.stringify({ userId, isAdmin }))
            verifiedUserIdRef.current = userId
        } catch (err) {
            console.error('[AdminAuth] Error writing verification cache:', err)
        }
    }, [])
    
    const clearVerifiedAdminCache = useCallback(() => {
        if (typeof window === 'undefined') return
        try {
            sessionStorage.removeItem('admin_verified_cache')
            verifiedUserIdRef.current = null
        } catch (err) {
            console.error('[AdminAuth] Error clearing verification cache:', err)
        }
    }, [])

    // Store updateAuthState function reference for retry
    const updateAuthStateRef = useRef<((session: Session | null) => Promise<void>) | null>(null)

    useEffect(() => {
        let mounted = true

        const updateAuthState = async (currentSession: Session | null) => {
            if (!mounted) {
                console.log('[AdminAuth] Component unmounted, skipping updateAuthState')
                return
            }

            // Prevent concurrent calls
            if (updatingAuthStateRef.current) {
                console.log('[AdminAuth] Already updating auth state, skipping duplicate call')
                return
            }

            // If no session, skip verification
            if (!currentSession?.user) {
                console.log('[AdminAuth] No session in updateAuthState, clearing state')
                setSession(null)
                setUser(null)
                setIsAdmin(false)
                setVerificationPending(false)
                setLoading(false)
                verifiedUserIdRef.current = null
                return
            }
            
            // Check if we already verified this user (from cache or sessionStorage)
            const cachedVerification = getVerifiedAdminCache()
            if (cachedVerification && cachedVerification.userId === currentSession.user.id && cachedVerification.isAdmin) {
                console.log('[AdminAuth] User already verified in this session, using cached result')
                setSession(currentSession)
                setUser(currentSession.user)
                setIsAdmin(true)
                setVerificationPending(false)
                setLoading(false)
                verifiedUserIdRef.current = currentSession.user.id
                return
            }
            
            // If cached but not admin, skip verification (user is not admin)
            if (cachedVerification && cachedVerification.userId === currentSession.user.id && !cachedVerification.isAdmin) {
                console.log('[AdminAuth] User already verified as non-admin, signing out')
                setVerificationPending(false)
                try {
                    await supabaseAdmin.auth.signOut()
                } catch (signOutErr) {
                    console.error('[AdminAuth] Error signing out:', signOutErr)
                }
                setSession(null)
                setUser(null)
                setIsAdmin(false)
                setLoading(false)
                clearVerifiedAdminCache()
                return
            }
            
            // If session exists but not verified yet, keep session while verifying
            // This ensures session persists even if verification is slow
            console.log('[AdminAuth] Session exists, verifying admin role...')
            setSession(currentSession)
            setUser(currentSession.user)
            setVerificationPending(false) // Reset pending state when starting new verification
            // Don't set isAdmin yet - wait for verification

            // Set flag BEFORE any async operations to prevent race conditions
            updatingAuthStateRef.current = true
            console.log('[AdminAuth] updateAuthState called, has session:', !!currentSession?.user)

            // Set timeout to ensure loading always resolves (increased for retries)
            const stateTimeout = setTimeout(() => {
                if (mounted) {
                    console.warn('[AdminAuth] updateAuthState timeout after 40s, forcing loading to false')
                    setLoading(false)
                    updatingAuthStateRef.current = false
                }
            }, 40000) // 40 second timeout to allow for retries

            try {
                if (currentSession?.user) {
                    console.log('[AdminAuth] Verifying admin role for user:', currentSession.user.id)
                    
                    // Add timeout wrapper around verifyAdminRole with longer timeout and retry
                    let adminStatus: boolean | 'timeout' = false
                    let retries = 0
                    const maxRetries = 2
                    
                    while (retries <= maxRetries && !adminStatus) {
                        const verificationPromise = verifyAdminRole(currentSession.user.id)
                        const timeoutWrapper = new Promise<'timeout'>((resolve) => {
                            setTimeout(() => resolve('timeout'), 30000) // Increased to 30 seconds
                        })
                        
                        adminStatus = await Promise.race([verificationPromise, timeoutWrapper])
                        
                        if (adminStatus === 'timeout' && retries < maxRetries) {
                            console.warn(`[AdminAuth] Verification timeout (attempt ${retries + 1}/${maxRetries + 1}), retrying...`)
                            retries++
                            await new Promise(resolve => setTimeout(resolve, 1000)) // Wait 1 second before retry
                            continue
                        }
                        break
                    }
                    
                    clearTimeout(stateTimeout)
                    
                    if (!mounted) {
                        console.log('[AdminAuth] Component unmounted during verification')
                        updatingAuthStateRef.current = false
                        return
                    }

                    console.log('[AdminAuth] Admin status:', adminStatus, 'after', retries + 1, 'attempt(s)')

                    if (adminStatus === true) {
                        console.log('[AdminAuth] Setting authenticated admin state')
                        setSession(currentSession)
                        setUser(currentSession.user)
                        setIsAdmin(true)
                        setVerificationPending(false)
                        setLoading(false)
                        // Cache verification result in sessionStorage so it persists across refreshes
                        setVerifiedAdminCache(currentSession.user.id, true)
                    } else if (adminStatus === 'timeout') {
                        // Timeout after retries - keep session but mark verification as pending
                        // This allows the user to stay logged in and retry later
                        console.warn('[AdminAuth] Verification timed out after retries - keeping session, verification pending')
                        setSession(currentSession)
                        setUser(currentSession.user)
                        setIsAdmin(false)
                        setVerificationPending(true) // Mark as pending so we don't sign out
                        setLoading(false)
                        verifiedUserIdRef.current = null
                        // Don't sign out - let user retry or check their connection
                    } else {
                        // Definitively not admin
                        console.log('[AdminAuth] Not admin, signing out')
                        setVerificationPending(false)
                        // Cache that this user is not admin to prevent re-verification
                        if (currentSession?.user) {
                            setVerifiedAdminCache(currentSession.user.id, false)
                        }
                        try {
                            await supabaseAdmin.auth.signOut()
                        } catch (signOutErr) {
                            console.error('[AdminAuth] Error signing out:', signOutErr)
                        }
                        setSession(null)
                        setUser(null)
                        setIsAdmin(false)
                        setVerificationPending(false)
                        setLoading(false)
                        clearVerifiedAdminCache()
                    }
                } else {
                    console.log('[AdminAuth] No session, clearing state immediately')
                    clearTimeout(stateTimeout)
                    setSession(null)
                    setUser(null)
                    setIsAdmin(false)
                    setVerificationPending(false)
                    setLoading(false)
                    verifiedUserIdRef.current = null
                }
            } catch (err) {
                console.error('[AdminAuth] Error in updateAuthState:', err)
                clearTimeout(stateTimeout)
                if (mounted) {
                    setSession(null)
                    setUser(null)
                    setIsAdmin(false)
                    setVerificationPending(false)
                    setLoading(false)
                    verifiedUserIdRef.current = null
                }
            } finally {
                updatingAuthStateRef.current = false
            }
        }

        // Store reference for retry function
        updateAuthStateRef.current = updateAuthState

        // Initial session check with timeout - prevent duplicate calls
        const initAuth = async () => {
            if (initStartedRef.current) {
                console.log('[AdminAuth] Init already started, skipping duplicate call')
                return
            }

            initStartedRef.current = true
            console.log('[AdminAuth] Initializing auth...')
            
            let initTimeout: ReturnType<typeof setTimeout> | null = setTimeout(() => {
                if (mounted) {
                    console.warn('[AdminAuth] Init timeout reached after 40s, setting loading to false')
                    setLoading(false)
                    updatingAuthStateRef.current = false
                }
                initTimeout = null
            }, 40000) // 40 second max timeout to allow for retries

            try {
                console.log('[AdminAuth] Getting session...')
                const { data: { session: currentSession }, error: sessionError } = await supabaseAdmin.auth.getSession()
                
                if (sessionError) {
                    console.error('[AdminAuth] Error getting session:', sessionError)
                }
                
                if (!mounted) {
                    console.log('[AdminAuth] Component unmounted during init')
                    if (initTimeout) clearTimeout(initTimeout)
                    // Still set loading to false even if unmounted
                    setLoading(false)
                    updatingAuthStateRef.current = false
                    initStartedRef.current = false
                    return
                }
                
                console.log('[AdminAuth] Session retrieved, has user:', !!currentSession?.user)
                isInitializedRef.current = true
                
                if (initTimeout) {
                    clearTimeout(initTimeout)
                    initTimeout = null
                }
                
                // If no session, set loading to false immediately
                if (!currentSession?.user) {
                    console.log('[AdminAuth] No session found, clearing state immediately')
                    setSession(null)
                    setUser(null)
                    setIsAdmin(false)
                    setVerificationPending(false)
                    setLoading(false)
                    updatingAuthStateRef.current = false
                    clearVerifiedAdminCache()
                    console.log('[AdminAuth] Init complete (no session)')
                } else {
                    // Session exists - check cache first before verifying
                    const cachedVerification = getVerifiedAdminCache()
                    if (cachedVerification && cachedVerification.userId === currentSession.user.id) {
                        console.log('[AdminAuth] Session found, using cached verification result')
                        setSession(currentSession)
                        setUser(currentSession.user)
                        setIsAdmin(cachedVerification.isAdmin)
                        setVerificationPending(false)
                        setLoading(false)
                        verifiedUserIdRef.current = cachedVerification.isAdmin ? currentSession.user.id : null
                        
                        // If cached as not admin, sign out
                        if (!cachedVerification.isAdmin) {
                            console.log('[AdminAuth] Cached result shows not admin, signing out')
                            try {
                                await supabaseAdmin.auth.signOut()
                            } catch (signOutErr) {
                                console.error('[AdminAuth] Error signing out:', signOutErr)
                            }
                            setSession(null)
                            setUser(null)
                            setIsAdmin(false)
                            clearVerifiedAdminCache()
                        }
                        console.log('[AdminAuth] Init complete (using cache)')
                    } else {
                        // No cache or different user - verify admin role
                        console.log('[AdminAuth] Session found, verifying admin role (no cache)')
                        setSession(currentSession)
                        setUser(currentSession.user)
                        // Keep loading true while verifying
                        await updateAuthState(currentSession)
                        console.log('[AdminAuth] Init complete')
                    }
                }
            } catch (err) {
                console.error('[AdminAuth] Exception in initAuth:', err)
                if (initTimeout) {
                    clearTimeout(initTimeout)
                    initTimeout = null
                }
                if (mounted) {
                    setSession(null)
                    setUser(null)
                    setIsAdmin(false)
                    setLoading(false)
                    updatingAuthStateRef.current = false
                    verifiedUserIdRef.current = null
                }
            } finally {
                // Reset after a delay to allow for re-initialization if needed
                setTimeout(() => {
                    initStartedRef.current = false
                }, 1000)
            }
        }

        initAuth()

        // Listen for auth changes
        const { data: { subscription } } = supabaseAdmin.auth.onAuthStateChange(
            async (event, newSession) => {
                if (!mounted) {
                    console.log('[AdminAuth] Component unmounted, ignoring event:', event)
                    return
                }

                console.log('[AdminAuth] Auth state change event:', event, 'has session:', !!newSession?.user)

                // Handle INITIAL_SESSION - use it if initAuth didn't complete
                if (event === 'INITIAL_SESSION') {
                    console.log('[AdminAuth] INITIAL_SESSION event, isInitialized:', isInitializedRef.current, 'initStarted:', initStartedRef.current, 'has session:', !!newSession?.user)
                    
                    // If already initialized, skip
                    if (isInitializedRef.current) {
                        console.log('[AdminAuth] Skipping INITIAL_SESSION - already initialized')
                        return
                    }
                    
                    // Mark as initialized immediately to prevent duplicate processing
                    isInitializedRef.current = true
                    
                    // If initAuth is still running, wait a bit for it to complete
                    if (initStartedRef.current) {
                        console.log('[AdminAuth] Init still in progress, waiting for completion...')
                        // Wait up to 2 seconds for initAuth to complete
                        let waitAttempts = 0
                        while (initStartedRef.current && waitAttempts < 20) {
                            await new Promise(resolve => setTimeout(resolve, 100))
                            waitAttempts++
                            // If initAuth completed, it will have set the state, so we can return
                            if (!initStartedRef.current) {
                                console.log('[AdminAuth] Init completed, INITIAL_SESSION handled')
                                return
                            }
                        }
                        console.log('[AdminAuth] Init timeout, proceeding with INITIAL_SESSION')
                    }
                    
                    // Use INITIAL_SESSION to initialize state
                    if (!updatingAuthStateRef.current) {
                        if (newSession?.user) {
                            console.log('[AdminAuth] Using INITIAL_SESSION with session for initialization')
                            await updateAuthState(newSession)
                        } else {
                            // No session in INITIAL_SESSION - clear state and stop loading
                            console.log('[AdminAuth] INITIAL_SESSION has no session, clearing state')
                            setSession(null)
                            setUser(null)
                            setIsAdmin(false)
                            setVerificationPending(false)
                            setLoading(false)
                            verifiedUserIdRef.current = null
                            updatingAuthStateRef.current = false
                        }
                    } else {
                        console.log('[AdminAuth] updateAuthState already running, INITIAL_SESSION will be handled by it')
                        // Ensure loading resolves even if updateAuthState is running
                        // Use a ref check or just set a timeout to ensure loading resolves
                        setTimeout(() => {
                            console.log('[AdminAuth] Ensuring loading resolves after INITIAL_SESSION')
                            setLoading(false)
                            updatingAuthStateRef.current = false
                        }, 5000)
                    }
                    return
                }

                if (event === 'SIGNED_OUT') {
                    console.log('[AdminAuth] SIGNED_OUT event')
                    setSession(null)
                    setUser(null)
                    setIsAdmin(false)
                    setVerificationPending(false)
                    setLoading(false)
                    clearVerifiedAdminCache()
                    loginInProgressRef.current = false
                    return
                }

                // Handle sign in and token refresh
                if ((event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED') && newSession?.user) {
                    // Prevent duplicate processing during login
                    if (event === 'SIGNED_IN' && loginInProgressRef.current) {
                        console.log('[AdminAuth] Login already in progress, skipping duplicate SIGNED_IN event')
                        return
                    }
                    
                    if (event === 'SIGNED_IN') {
                        loginInProgressRef.current = true
                        console.log('[AdminAuth] SIGNED_IN event - starting login process')
                    } else {
                        console.log('[AdminAuth]', event, 'event, updating auth state')
                    }
                    
                    try {
                        setLoading(true)
                        await updateAuthState(newSession)
                    } catch (err) {
                        console.error('[AdminAuth] Error in auth state change handler:', err)
                        // Ensure state is reset on error
                        setSession(null)
                        setUser(null)
                        setIsAdmin(false)
                        setVerificationPending(false)
                        setLoading(false)
                        verifiedUserIdRef.current = null
                    } finally {
                        if (event === 'SIGNED_IN') {
                            loginInProgressRef.current = false
                        }
                    }
                    return
                }

                // Handle session cleared
                if (!newSession?.user && mounted) {
                    console.log('[AdminAuth] Session cleared')
                    setSession(null)
                    setUser(null)
                    setIsAdmin(false)
                    setVerificationPending(false)
                    setLoading(false)
                    verifiedUserIdRef.current = null
                    loginInProgressRef.current = false
                }
            }
        )

        return () => {
            mounted = false
            subscription.unsubscribe()
            // Ensure loading is reset on unmount
            setLoading(false)
            updatingAuthStateRef.current = false
        }
    }, [verifyAdminRole])

    const retryVerification = useCallback(async () => {
        console.log('[AdminAuth] Manual retry verification requested')
        
        // Clear cache to force re-verification
        clearVerifiedAdminCache()
        setVerificationPending(false)
        setLoading(true)
        
        // Reset refs to allow retry
        updatingAuthStateRef.current = false
        verifyingRef.current = false
        
        // Get current session
        const { data: { session: currentSession } } = await supabaseAdmin.auth.getSession()
        
        if (currentSession?.user && updateAuthStateRef.current) {
            // Call updateAuthState to retry verification
            await updateAuthStateRef.current(currentSession)
        } else {
            setLoading(false)
            console.warn('[AdminAuth] No session found for retry or updateAuthState not available')
        }
    }, [])

    const signOut = useCallback(async () => {
        setSession(null)
        setUser(null)
        setIsAdmin(false)
        setVerificationPending(false)
        setLoading(false)
        loginInProgressRef.current = false
        
        // Clear verification cache
        clearVerifiedAdminCache()

        await supabaseAdmin.auth.signOut({ scope: 'global' })

        if (typeof window !== 'undefined') {
            Object.keys(sessionStorage).forEach((key) => {
                if (key.startsWith('admin_')) {
                    sessionStorage.removeItem(key)
                }
            })
        }

        window.location.replace('/admin/login')
    }, [])

    return (
        <AdminAuthContext.Provider value={{ session, user, loading, isAdmin, verificationPending, signOut, retryVerification }}>
            {children}
        </AdminAuthContext.Provider>
    )
}

export const useAdminAuth = () => useContext(AdminAuthContext)
