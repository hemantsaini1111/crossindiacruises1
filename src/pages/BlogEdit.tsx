import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Save, X, Loader2, Image as ImageIcon, CheckCircle, AlertCircle, Cloud } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';
import { blogService } from '../services/blogService';
import { imageUploadService } from '../services/imageUploadService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import { useBlogContext } from '../context/BlogContext';
import { parseDate } from '../lib/dateUtils';
import { titleToSlug } from '../lib/slugUtils';
import { sanitizeBlogContentForStorage } from '../lib/blogContentUtils';
import { useAutoSave, loadFromLocalStorage } from '../hooks/useAutoSave';
import type { BlogInput, BlogUpdate } from '../types/blog';
import './BlogUpload.css';

const CUSTOM_CATEGORY_VALUE = '__custom__';
const PRESET_CATEGORIES = [
    'Experiences & Journeys',
    'Culture & Traditions',
    'Nature & Wildlife',
    'Festivals & River Events',
    'Industry News',
    'Partnerships & Announcements',
    'Company Updates',
    'Ship Reviews & Comparisons',
    'Ports & Destinations',
    'Booking & Planning Tips',
    'Policy & Regulation',
    'Sustainability & Blue Economy',
    'Food & Onboard Experience',
    'Adventure & Activities',
    'Interviews & Spotlights',
    'History of River Cruising',
    'FAQs & Myths'
];

const BlogEdit: React.FC = () => {
    const navigate = useNavigate();
    const params = useParams<{ slugOrId?: string; id?: string }>();
    const slugOrId = params?.slugOrId ?? params?.id ?? '';
    const { refreshBlogs } = useBlogContext();
    const [loadedBlogId, setLoadedBlogId] = useState<number | null>(null);
    
    const [formData, setFormData] = useState<BlogInput & { slug?: string }>({
        title: '',
        excerpt: '',
        content: '',
        category: '',
        readTime: '5 min read',
        author: '',
        aboutAuthor: '',
        date: '',
        image: ''
    });

    const [originalData, setOriginalData] = useState<BlogInput | null>(null);
    const [originalImageUrl, setOriginalImageUrl] = useState<string>('');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [isUploading, setIsUploading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
    const [customCategory, setCustomCategory] = useState<string>('');
    
    // Auto-save to localStorage (use slugOrId so draft key is stable; fallback to avoid undefined key)
    const storageKey = `blog-edit-draft-${slugOrId || 'unknown'}`;
    const { clear: clearDraft } = useAutoSave({
        data: {
            ...formData,
            customCategory,
            imagePreview,
            hasImageFile: imageFile !== null
        },
        key: storageKey,
        debounceMs: 1500,
        enabled: !loading && !success && originalData !== null,
        onSave: () => {
            setAutoSaveStatus('saved');
            setTimeout(() => setAutoSaveStatus('idle'), 2000);
        }
    });

    const loadBlog = async () => {
        if (!slugOrId) {
            setError('Blog identifier is missing');
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);
        setLoadedBlogId(null);

        try {
            const draftKey = `blog-edit-draft-${slugOrId}`;
        const draft = loadFromLocalStorage<{
            title: string;
            slug?: string;
            excerpt: string;
            content: string;
            category: string;
            customCategory?: string;
            readTime: string;
            author: string;
            aboutAuthor?: string;
            date: string;
            image: string;
            imagePreview?: string;
            hasImageFile?: boolean;
        }>(draftKey);

            const isNumeric = /^\d+$/.test(slugOrId);
            const result = isNumeric
                ? await blogService.getById(Number(slugOrId))
                : await blogService.getBySlug(slugOrId);

            if (result.error || !result.data) {
                setError(result.error || 'Blog not found');
                setLoading(false);
                return;
            }

            const blog = result.data;
            setLoadedBlogId(blog.id);
            const blogSlug = blog.slug;

            const dateValue = parseDate(blog.date);

            const isPresetCategory = PRESET_CATEGORIES.includes(blog.category);
            const categoryValue = isPresetCategory ? blog.category : CUSTOM_CATEGORY_VALUE;
            const customCategoryValue = isPresetCategory ? '' : blog.category;

            const loadedData = draft ? {
                title: draft.title || blog.title,
                slug: draft.slug ?? blogSlug,
                excerpt: draft.excerpt || blog.excerpt,
                content: draft.content || blog.content,
                category: draft.category && PRESET_CATEGORIES.includes(draft.category) ? draft.category : CUSTOM_CATEGORY_VALUE,
                readTime: draft.readTime || blog.readTime,
                author: draft.author || blog.author,
                aboutAuthor: draft.aboutAuthor ?? blog.aboutAuthor ?? '',
                date: draft.date || dateValue,
                image: draft.image || blog.image
            } : {
                title: blog.title,
                slug: blogSlug,
                excerpt: blog.excerpt,
                content: blog.content,
                category: categoryValue,
                readTime: blog.readTime,
                author: blog.author,
                aboutAuthor: blog.aboutAuthor ?? '',
                date: dateValue,
                image: blog.image
            };

            setFormData(loadedData);
            setCustomCategory(draft ? (draft.category === CUSTOM_CATEGORY_VALUE ? (draft.customCategory ?? '') : customCategoryValue) : customCategoryValue);
            setOriginalData({
                title: blog.title,
                slug: blogSlug,
                excerpt: blog.excerpt,
                content: blog.content,
                category: blog.category,
                readTime: blog.readTime,
                author: blog.author,
                aboutAuthor: blog.aboutAuthor ?? '',
                date: dateValue,
                image: blog.image
            });
            setOriginalImageUrl(blog.image);
            setImagePreview(draft?.imagePreview || blog.image || '');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load blog');
        } finally {
            setLoading(false);
        }
    };

    // Check if there are unsaved changes
    const hasUnsavedChanges = () => {
        if (!originalData || success) return false;
        const effectiveCategory = formData.category === CUSTOM_CATEGORY_VALUE ? customCategory : formData.category;
        // Check if form data differs from original
        const formChanged = 
            formData.title !== originalData.title ||
            (formData as { slug?: string }).slug !== (originalData as { slug?: string }).slug ||
            formData.excerpt !== originalData.excerpt ||
            formData.content !== originalData.content ||
            effectiveCategory !== originalData.category ||
            formData.author !== originalData.author ||
            (formData.aboutAuthor ?? '') !== (originalData.aboutAuthor ?? '') ||
            formData.date !== originalData.date ||
            formData.image !== originalData.image ||
            imageFile !== null; // New image file uploaded
        
        return formChanged;
    };

    // Warn on refresh/close when there are unsaved changes (useBlocker requires data router, so we only use beforeunload)
    useEffect(() => {
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            if (hasUnsavedChanges()) {
                e.preventDefault();
                e.returnValue = '';
            }
        };

        window.addEventListener('beforeunload', handleBeforeUnload);
        return () => window.removeEventListener('beforeunload', handleBeforeUnload);
    }, [formData, originalData, imageFile, success, customCategory]);

    useEffect(() => {
        window.scrollTo(0, 0);
        loadBlog();
    }, [slugOrId]);

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const next = { ...prev, [name]: value };
            if (name === 'title') next.slug = titleToSlug(value);
            return next;
        });
        if (autoSaveStatus === 'idle') {
            setAutoSaveStatus('saving');
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setError(null);
            
            // Create preview
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
                if (autoSaveStatus === 'idle') {
                    setAutoSaveStatus('saving');
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const removeImage = () => {
        setImageFile(null);
        setImagePreview('');
        setFormData(prev => ({ ...prev, image: '' }));
    };

    const calculateReadTime = (content: string): string => {
        const wordsPerMinute = 200;
        const wordCount = content.replace(/<[^>]*>/g, '').split(/\s+/).length;
        const minutes = Math.ceil(wordCount / wordsPerMinute);
        return `${minutes} min read`;
    };

    const handleContentChange = (html: string | React.ChangeEvent<HTMLTextAreaElement> | { target: { name: string; value: string } }) => {
        const content = typeof html === 'string' ? html : html.target.value;
        setFormData(prev => ({
            ...prev,
            content,
            readTime: calculateReadTime(content)
        }));
        if (autoSaveStatus === 'idle') {
            setAutoSaveStatus('saving');
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        if (loadedBlogId == null) {
            setError('Blog could not be loaded');
            return;
        }

        if (formData.category === CUSTOM_CATEGORY_VALUE && !customCategory.trim()) {
            setError('Please enter a custom category or select one from the list');
            return;
        }

        // Validation
        if (!formData.title.trim()) {
            setError('Title is required');
            return;
        }
        if (!formData.content.trim()) {
            setError('Content is required');
            return;
        }
        if (!formData.image && !imageFile) {
            setError('Please upload an image or provide an image URL');
            return;
        }

        setIsSubmitting(true);

        try {
            let imageUrl = formData.image;

            // Upload new image if file is selected
            if (imageFile) {
                setIsUploading(true);
                
                // Delete old image if it was from Supabase Storage
                if (originalImageUrl && imageUploadService.isStorageUrl(originalImageUrl)) {
                    await imageUploadService.delete(originalImageUrl, supabaseAdmin);
                }

                const uploadResult = await imageUploadService.upload(imageFile, 'blogs', supabaseAdmin);
                
                if (uploadResult.error) {
                    setError(uploadResult.error);
                    setIsUploading(false);
                    setIsSubmitting(false);
                    return;
                }
                
                imageUrl = uploadResult.url || '';
                setIsUploading(false);
            }

            // Update blog (ensure slug is never empty, resolve custom category)
            const slugValue = (formData as { slug?: string }).slug?.trim() || titleToSlug(formData.title);
            const categoryToSave = formData.category === CUSTOM_CATEGORY_VALUE ? customCategory.trim() : formData.category;
            const contentStored = sanitizeBlogContentForStorage(formData.content);
            const blogData: BlogUpdate = {
                ...formData,
                content: contentStored,
                readTime: calculateReadTime(contentStored),
                category: categoryToSave,
                aboutAuthor: formData.aboutAuthor?.trim() ?? undefined,
                slug: slugValue,
                image: imageUrl
            };

            const result = await blogService.update(loadedBlogId, blogData, supabaseAdmin);

            if (result.error) {
                setError(result.error);
                setIsSubmitting(false);
                return;
            }

            // Refresh blogs list
            await refreshBlogs();
            
            setSuccess(true);
            setOriginalData(formData); // Mark as saved
            clearDraft(); // Clear localStorage draft after successful save
            
            // Redirect after 2 seconds
            setTimeout(() => {
                navigate(`/admin/blog`);
            }, 2000);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update blog');
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-container">
                <Loader2 className="spinner" size={32} />
                <p>Loading blog...</p>
            </div>
        );
    }

    if (error && !formData.title) {
        return (
            <div className="blog-upload-container">
                <div className="alert alert-error">
                    <AlertCircle size={20} />
                    <span>{error}</span>
                </div>
                <Link to="/admin/blog" className="btn btn-secondary">
                    Back to Blog Management
                </Link>
            </div>
        );
    }

    return (
            <div className="blog-upload-wrapper">
                <div className="blog-upload-container">
                    <div className="blog-upload-header">
                        <div>
                            <h1>Edit Blog Post</h1>
                            <p>Update your blog post content and details</p>
                        </div>
                        {autoSaveStatus !== 'idle' && !success && (
                            <div className={`auto-save-indicator ${autoSaveStatus}`}>
                                <Cloud size={16} />
                                <span>
                                    {autoSaveStatus === 'saving' ? 'Saving draft...' : 'Draft saved'}
                                </span>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="alert alert-error">
                            <X size={20} />
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="alert alert-success">
                            <CheckCircle size={20} />
                            <span>Blog post updated successfully! Redirecting...</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="blog-upload-form">
                        {/* Title */}
                        <div className="form-group">
                            <label htmlFor="title">Title *</label>
                            <input
                                type="text"
                                id="title"
                                name="title"
                                value={formData.title}
                                onChange={handleInputChange}
                                placeholder="Enter blog post title"
                                required
                                disabled={isSubmitting}
                            />
                        </div>

                        {/* URL slug (auto-generated from title) */}
                        <div className="form-group">
                            <label htmlFor="slug">URL slug</label>
                            <input
                                type="text"
                                id="slug"
                                name="slug"
                                value={(formData as { slug?: string }).slug?.trim() || titleToSlug(formData.title)}
                                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                                placeholder="e.g. my-blog-post"
                                disabled={isSubmitting}
                            />
                            <span className="form-hint">Used in URL: /blog/your-slug (auto-generated from title, editable)</span>
                        </div>

                        {/* Category and Author Row */}
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="category">Category</label>
                                <select
                                    id="category"
                                    name="category"
                                    value={formData.category}
                                    onChange={handleInputChange}
                                    disabled={isSubmitting}
                                >
                                    <option value="">Select category</option>
                                    {PRESET_CATEGORIES.map((cat) => (
                                        <option key={cat} value={cat}>{cat}</option>
                                    ))}
                                    <option value={CUSTOM_CATEGORY_VALUE}>Other (custom)</option>
                                </select>
                                {formData.category === CUSTOM_CATEGORY_VALUE && (
                                    <input
                                        type="text"
                                        className="form-control custom-category-input"
                                        placeholder="Enter custom category"
                                        value={customCategory}
                                        onChange={(e) => setCustomCategory(e.target.value)}
                                        disabled={isSubmitting}
                                        style={{ marginTop: '8px' }}
                                    />
                                )}
                            </div>

                            <div className="form-group">
                                <label htmlFor="author">Author</label>
                                <input
                                    type="text"
                                    id="author"
                                    name="author"
                                    value={formData.author}
                                    onChange={handleInputChange}
                                    placeholder="Author name"
                                    disabled={isSubmitting}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="date">Date</label>
                                <input
                                    type="date"
                                    id="date"
                                    name="date"
                                    value={formData.date}
                                    onChange={handleInputChange}
                                    disabled={isSubmitting}
                                />
                            </div>
                        </div>

                        {/* About the Author */}
                        <div className="form-group">
                            <label htmlFor="aboutAuthor">About the Author</label>
                            <textarea
                                id="aboutAuthor"
                                name="aboutAuthor"
                                value={formData.aboutAuthor ?? ''}
                                onChange={handleInputChange}
                                placeholder="Author biography (shown in blog detail sidebar)"
                                rows={4}
                                disabled={isSubmitting}
                            />
                            <span className="form-hint">Displayed in the &quot;About the Author&quot; section on the blog details page</span>
                        </div>

                        {/* Excerpt */}
                        <div className="form-group">
                            <label htmlFor="excerpt">Excerpt</label>
                            <textarea
                                id="excerpt"
                                name="excerpt"
                                value={formData.excerpt}
                                onChange={handleInputChange}
                                placeholder="Brief description of the blog post (shown in cards)"
                                rows={3}
                                disabled={isSubmitting}
                            />
                        </div>

                        {/* Content */}
                        <div className="form-group">
                            <label htmlFor="content">
                                Content *
                                <span className="read-time-badge">{formData.readTime}</span>
                            </label>
                            <RichTextEditor
                                value={formData.content}
                                onChange={handleContentChange}
                                placeholder="Write your blog content here..."
                                disabled={isSubmitting}
                                minHeight={400}
                            />
                        </div>

                        {/* Image Upload */}
                        <div className="form-group">
                            <label htmlFor="image">Featured Image *</label>
                            
                            {imagePreview ? (
                                <div className="image-preview-container">
                                    <img src={imagePreview} alt="Preview" className="image-preview" />
                                    <button
                                        type="button"
                                        onClick={removeImage}
                                        className="remove-image-btn"
                                        disabled={isSubmitting}
                                    >
                                        <X size={16} />
                                        Remove
                                    </button>
                                </div>
                            ) : (
                                <div className="image-upload-area">
                                    <input
                                        type="file"
                                        id="image"
                                        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                                        onChange={handleImageChange}
                                        disabled={isSubmitting || isUploading}
                                        className="image-input"
                                    />
                                    <label htmlFor="image" className="image-upload-label">
                                        <ImageIcon size={24} />
                                        <span>Click to upload or drag and drop</span>
                                        <small>PNG, JPG, WebP up to 5MB</small>
                                    </label>
                                </div>
                            )}

                            {/* Or provide URL */}
                            {!imagePreview && (
                                <div className="form-group-inline">
                                    <span className="divider-text">OR</span>
                                    <input
                                        type="url"
                                        name="image"
                                        value={formData.image}
                                        onChange={handleInputChange}
                                        placeholder="Enter image URL"
                                        disabled={isSubmitting || isUploading || !!imageFile}
                                    />
                                </div>
                            )}
                        </div>

                        {/* Submit Buttons */}
                        <div className="form-actions">
                            <Link
                                to="/admin/blog"
                                className="btn btn-secondary"
                            >
                                Cancel
                            </Link>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={isSubmitting || isUploading}
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 className="spinner" size={18} />
                                        {isUploading ? 'Uploading Image...' : 'Updating Blog...'}
                                    </>
                                ) : (
                                    <>
                                        <Save size={18} />
                                        Update Blog
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
    );
};

export default BlogEdit;
