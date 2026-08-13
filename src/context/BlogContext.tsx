/**
 * Blog Context
 * 
 * Provides global blog state management for the application
 * Handles fetching, creating, updating, and deleting blogs
 */

import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { blogService } from '../services/blogService';
import type { Blog } from '../types/blog';

interface BlogContextType {
    blogs: Blog[];
    loading: boolean;
    error: string | null;
    refreshBlogs: () => Promise<void>;
    addBlog: (blog: Blog) => void;
    updateBlog: (id: number, blog: Blog) => void;
    removeBlog: (id: number) => void;
}

const BlogContext = createContext<BlogContextType | undefined>(undefined);

export const BlogProvider = ({ children }: { children: ReactNode }) => {
    const [blogs, setBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchBlogs = async () => {
        setLoading(true);
        setError(null);

        const { data, error: fetchError } = await blogService.getAll();

        if (fetchError) {
            setError(fetchError);
            setBlogs([]);
        } else {
            setBlogs(data || []);
        }

        setLoading(false);
    };

    useEffect(() => {
        // Skip fetching on auth pages to avoid conflicts with auth flows
        const isAuthPage = typeof window !== 'undefined' && (
            window.location.pathname.includes('/login') ||
            window.location.pathname.includes('/signup') ||
            window.location.pathname.includes('/reset-password') ||
            window.location.pathname.includes('/forgot-password') ||
            window.location.pathname.includes('/email-confirmation')
        )

        if (!isAuthPage) {
            fetchBlogs();
        } else {
            setLoading(false)
        }
    }, []);

    const refreshBlogs = async () => {
        await fetchBlogs();
    };

    const addBlog = (blog: Blog) => {
        setBlogs((prev) => [blog, ...prev]);
    };

    const updateBlog = (id: number, updatedBlog: Blog) => {
        setBlogs((prev) =>
            prev.map((blog) => (blog.id === id ? updatedBlog : blog))
        );
    };

    const removeBlog = (id: number) => {
        setBlogs((prev) => prev.filter((blog) => blog.id !== id));
    };

    return (
        <BlogContext.Provider
            value={{
                blogs,
                loading,
                error,
                refreshBlogs,
                addBlog,
                updateBlog,
                removeBlog,
            }}
        >
            {children}
        </BlogContext.Provider>
    );
};

export const useBlogContext = () => {
    const context = useContext(BlogContext);
    if (context === undefined) {
        throw new Error('useBlogContext must be used within a BlogProvider');
    }
    return context;
};
