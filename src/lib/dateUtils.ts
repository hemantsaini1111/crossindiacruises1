/**
 * Date utility functions for blog system
 * Handles conversion between DATE type (DB) and formatted strings (Frontend)
 */

/**
 * Convert DATE string (YYYY-MM-DD) to readable format
 * Example: "2024-12-19" → "December 19, 2024"
 * Fixes timezone issues by parsing date components manually
 */
export function formatDate(dateString: string): string {
    if (!dateString) return '';
    
    // If already formatted (contains month name), return as-is
    if (dateString.includes(',') || dateString.match(/[A-Za-z]{3,}/)) {
        return dateString;
    }
    
    try {
        // Parse YYYY-MM-DD format manually to avoid timezone issues
        const dateMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (dateMatch) {
            const year = parseInt(dateMatch[1], 10);
            const month = parseInt(dateMatch[2], 10) - 1; // Month is 0-indexed
            const day = parseInt(dateMatch[3], 10);
            
            // Create date in local timezone
            const date = new Date(year, month, day);
            
            if (isNaN(date.getTime())) {
                return dateString; // Return original if invalid
            }
            
            return date.toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        }
        
        // Fallback to standard parsing for other formats
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            return dateString; // Return original if invalid
        }
        
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (error) {
        console.error('Error formatting date:', error);
        return dateString;
    }
}

/**
 * Convert readable date string to DATE format (YYYY-MM-DD)
 * Example: "December 19, 2024" → "2024-12-19"
 * Fixes timezone issues by using local date components
 */
export function parseDate(dateString: string): string {
    if (!dateString) {
        // Default to today if empty
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
    
    // If already in YYYY-MM-DD format, return as-is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString;
    }
    
    try {
        const date = new Date(dateString);
        if (isNaN(date.getTime())) {
            // If parsing fails, return today's date
            const today = new Date();
            const year = today.getFullYear();
            const month = String(today.getMonth() + 1).padStart(2, '0');
            const day = String(today.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        }
        
        // Use local date components to avoid timezone shifts
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    } catch (error) {
        console.error('Error parsing date:', error);
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }
}

/**
 * Get current date in readable format
 */
export function getCurrentDateFormatted(): string {
    return formatDate(new Date().toISOString().split('T')[0]);
}

/**
 * Get current date in DATE format (YYYY-MM-DD)
 * Uses local date components to avoid timezone issues
 */
export function getCurrentDateISO(): string {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}
