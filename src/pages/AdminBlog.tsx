import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2, Plus, Eye, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import { blogService } from '../services/blogService';
import { imageUploadService } from '../services/imageUploadService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import { useBlogContext } from '../context/BlogContext';
import type { Blog } from '../types/blog';
import './BlogManage.css';

const AdminBlog: React.FC = () => {
    const { refreshBlogs } = useBlogContext();
    const [localBlogs, setLocalBlogs] = useState<Blog[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    const loadBlogs = async () => {
        setLoading(true);
        setError(null);
        const result = await blogService.getAll();
        if (result.error) {
            setError(result.error);
            setLocalBlogs([]);
        } else {
            setLocalBlogs(result.data || []);
        }
        setLoading(false);
    };

    useEffect(() => {
        const id = setTimeout(loadBlogs, 0);
        return () => clearTimeout(id);
    }, []);

    const handleDelete = async (id: number, imageUrl?: string) => {
        if (!confirm('Are you sure you want to delete this blog post? This action cannot be undone.')) {
            return;
        }

        setDeletingId(id);
        setError(null);

        try {
            if (imageUrl && imageUploadService.isStorageUrl(imageUrl)) {
                await imageUploadService.delete(imageUrl, supabaseAdmin);
            }

            const result = await blogService.delete(id, supabaseAdmin);

            if (result.error) {
                setError(result.error);
                setDeletingId(null);
                return;
            }

            await refreshBlogs();
            await loadBlogs();

            setDeletingId(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete blog');
            setDeletingId(null);
        }
    };

    const handleRefresh = async () => {
        await loadBlogs();
    };

    if (loading && localBlogs.length === 0) {
        return (
            <div className="loading-container">
                <Loader2 className="spinner" size={32} />
                <p>Loading blogs...</p>
            </div>
        );
    }

    return (
        <div className="blog-manage-wrapper">
            <div className="blog-manage-container">
                <div className="blog-manage-header">
                    <div>
                        <h1>Blog Management</h1>
                        <p>Create, edit, or delete your blog posts</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button
                            onClick={handleRefresh}
                            className="btn btn-secondary"
                            disabled={loading}
                        >
                            <RefreshCw size={18} />
                            Refresh
                        </button>
                        <Link to="/admin/blog/create" className="btn btn-primary">
                            <Plus size={18} />
                            Create New Post
                        </Link>
                    </div>
                </div>

                {error && (
                    <div className="alert alert-error">
                        <AlertCircle size={20} />
                        <span>{error}</span>
                    </div>
                )}

                {localBlogs.length === 0 ? (
                    <div className="empty-state">
                        <p>No blog posts yet.</p>
                        <Link to="/admin/blog/create" className="btn btn-primary">
                            <Plus size={18} />
                            Create Your First Post
                        </Link>
                    </div>
                ) : (
                    <div className="blogs-table-container">
                        <table className="blogs-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Title</th>
                                    <th>Category</th>
                                    <th>Author</th>
                                    <th>Date</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {localBlogs.map((blog) => (
                                    <tr key={blog.id}>
                                        <td data-label="Image">
                                            <div className="table-image">
                                                {blog.image ? (
                                                    <img src={blog.image} alt={blog.title} />
                                                ) : (
                                                    <div className="no-image">No Image</div>
                                                )}
                                            </div>
                                        </td>
                                        <td data-label="Title">
                                            <div className="table-title">{blog.title}</div>
                                            <div className="table-excerpt">{blog.excerpt}</div>
                                        </td>
                                        <td data-label="Category">
                                            <span className="category-badge">{blog.category || 'Uncategorized'}</span>
                                        </td>
                                        <td data-label="Author">{blog.author}</td>
                                        <td data-label="Date">{blog.date}</td>
                                        <td className="table-actions-cell" data-label="Actions">
                                            <div className="table-actions">
                                                <Link
                                                    to={`/blog/${blog.slug ?? blog.id}`}
                                                    className="action-btn view-btn"
                                                    title="View"
                                                >
                                                    <Eye size={16} />
                                                </Link>
                                                <Link
                                                    to={`/admin/blog/edit/${blog.id}`}
                                                    className="action-btn edit-btn"
                                                    title="Edit"
                                                >
                                                    <Edit size={16} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(blog.id, blog.image)}
                                                    className="action-btn delete-btn"
                                                    title="Delete this blog post"
                                                    disabled={deletingId === blog.id}
                                                >
                                                    {deletingId === blog.id ? (
                                                        <Loader2 className="spinner" size={16} />
                                                    ) : (
                                                        <>
                                                            <Trash2 size={16} />
                                                            <span className="action-btn-label">Delete</span>
                                                        </>
                                                    )}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminBlog;
