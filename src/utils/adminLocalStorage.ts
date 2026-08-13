/**
 * Utility functions for managing admin data in localStorage
 * Data persists until manual refresh
 */

const STORAGE_KEYS = {
    BLOGS: 'admin_blogs',
    EVENTS: 'admin_events',
    DESTINATIONS: 'admin_destinations',
    PENDING_UPLOADS: 'admin_pending_uploads',
} as const

export const adminLocalStorage = {
    // Blogs
    getBlogs: <T>(): T[] | null => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.BLOGS)
            return data ? JSON.parse(data) : null
        } catch {
            return null
            
        }
    },

    setBlogs: <T>(blogs: T[]): void => {
        try {
            localStorage.setItem(STORAGE_KEYS.BLOGS, JSON.stringify(blogs))
        } catch (error) {
            console.error('Failed to save blogs to localStorage:', error)
        }
    },

    // Events
    getEvents: <T>(): T[] | null => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.EVENTS)
            return data ? JSON.parse(data) : null
        } catch {
            return null
        }
    },

    setEvents: <T>(events: T[]): void => {
        try {
            localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events))
        } catch (error) {
            console.error('Failed to save events to localStorage:', error)
        }
    },

    // Destinations
    getDestinations: <T>(): T[] | null => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.DESTINATIONS)
            return data ? JSON.parse(data) : null
        } catch {
            return null
        }
    },

    setDestinations: <T>(destinations: T[]): void => {
        try {
            localStorage.setItem(STORAGE_KEYS.DESTINATIONS, JSON.stringify(destinations))
        } catch (error) {
            console.error('Failed to save destinations to localStorage:', error)
        }
    },

    // Pending uploads (for draft posts)
    getPendingUploads: <T>(): T[] => {
        try {
            const data = localStorage.getItem(STORAGE_KEYS.PENDING_UPLOADS)
            return data ? JSON.parse(data) : []
        } catch {
            return []
        }
    },

    addPendingUpload: <T>(item: T): void => {
        try {
            const pending = adminLocalStorage.getPendingUploads<T>()
            pending.push(item)
            localStorage.setItem(STORAGE_KEYS.PENDING_UPLOADS, JSON.stringify(pending))
        } catch (error) {
            console.error('Failed to save pending upload:', error)
        }
    },

    removePendingUpload: (index: number): void => {
        try {
            const pending = adminLocalStorage.getPendingUploads()
            pending.splice(index, 1)
            localStorage.setItem(STORAGE_KEYS.PENDING_UPLOADS, JSON.stringify(pending))
        } catch (error) {
            console.error('Failed to remove pending upload:', error)
        }
    },

    clearPendingUploads: (): void => {
        try {
            localStorage.removeItem(STORAGE_KEYS.PENDING_UPLOADS)
        } catch (error) {
            console.error('Failed to clear pending uploads:', error)
        }
    },

    // Clear all admin data
    clearAll: (): void => {
        try {
            Object.values(STORAGE_KEYS).forEach(key => {
                localStorage.removeItem(key)
            })
        } catch (error) {
            console.error('Failed to clear admin localStorage:', error)
        }
    },
}
