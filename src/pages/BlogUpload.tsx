import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, X, Loader2, Image as ImageIcon, CheckCircle } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';
import { blogService } from '../services/blogService';
import { imageUploadService } from '../services/imageUploadService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import { useBlogContext } from '../context/BlogContext';
import { useAuth } from '../context/AuthContext';
import { getCurrentDateISO } from '../lib/dateUtils';
import { titleToSlug } from '../lib/slugUtils';
import { sanitizeBlogContentForStorage } from '../lib/blogContentUtils';
import type { BlogInput } from '../types/blog';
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

const BlogUpload: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { refreshBlogs } = useBlogContext();
    
    const [formData, setFormData] = useState<BlogInput & { slug?: string }>({
        title: '',
        excerpt: '',
        content: '',
        category: '',
        readTime: '5 min read',
        author: user?.email?.split('@')[0] || 'Admin',
        date: getCurrentDateISO(),
        image: ''
    });

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string>('');
    const [aboutAuthor, setAboutAuthor] = useState<string>('');
    const [customCategory, setCustomCategory] = useState<string>('');
    const [isUploading, setIsUploading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleInputChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
        const { name, value } = e.target;
        setFormData(prev => {
            const next = { ...prev, [name]: value };
            if (name === 'title') next.slug = titleToSlug(value);
            return next;
        });
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            setError(null);
            
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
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
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        if (!formData.title.trim()) {
            setError('Title is required');
            return;
        }
        if (!formData.content.trim()) {
            setError('Content is required');
            return;
        }
        if (formData.category === CUSTOM_CATEGORY_VALUE && !customCategory.trim()) {
            setError('Please enter a custom category or select one from the list');
            return;
        }
        if (!formData.image && !imageFile) {
            setError('Please upload an image or provide an image URL');
            return;
        }

        setIsSubmitting(true);

        try {
            let imageUrl = formData.image;

            if (imageFile) {
                setIsUploading(true);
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

            const categoryToSave = formData.category === CUSTOM_CATEGORY_VALUE ? customCategory.trim() : formData.category;
            const contentStored = sanitizeBlogContentForStorage(formData.content);
            const blogData: BlogInput = {
                ...formData,
                content: contentStored,
                readTime: calculateReadTime(contentStored),
                category: categoryToSave,
                aboutAuthor: aboutAuthor.trim() || undefined,
                image: imageUrl,
                slug: (formData.slug ?? titleToSlug(formData.title)) || undefined
            };

            const result = await blogService.create(blogData);

            if (result.error) {
                setError(result.error);
                setIsSubmitting(false);
                return;
            }

            await refreshBlogs();
            setSuccess(true);
            
            setTimeout(() => {
                navigate(`/admin/blog`);
            }, 2000);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create blog');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="blog-upload-wrapper">
            <div className="blog-upload-container">
                <div className="blog-upload-header">
                    <div>
                        <h1>Create New Blog Post</h1>
                        <p>Share your river cruises stories and insights</p>
                    </div>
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
                        <span>Blog post created successfully! Redirecting...</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="blog-upload-form">
                        {/* Cover Image Upload - Top of Form */}
                        <div className="form-group">
                            <label htmlFor="image">
                                Cover Image * (Hero Image for Blog Details Page)
                            </label>
                            <span className="form-hint">This image will be used as the hero image on the blog details page</span>
                            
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
                            <span className="form-hint">The main title of your blog post (displayed on blog cards, detail page, and SEO)</span>
                        </div>

                        {/* Slug (auto-generated from title) */}
                        <div className="form-group">
                            <label htmlFor="slug">URL slug</label>
                            <input
                                type="text"
                                id="slug"
                                name="slug"
                                value={formData.slug ?? titleToSlug(formData.title)}
                                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                                placeholder="e.g. my-blog-post"
                                disabled={isSubmitting}
                            />
                            <span className="form-hint">Auto-generated from title. Used in URL: /blog/your-slug (editable)</span>
                        </div>

                        {/* Category, Author, and Date */}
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
                                <span className="form-hint">Used for organizing and filtering blogs on the blog listing page. Choose a preset or add your own.</span>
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
                                <span className="form-hint">Author name displayed on blog cards and the blog details page</span>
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
                                <span className="form-hint">Publication date shown on blog cards and detail page</span>
                            </div>
                        </div>

                        {/* About the Author */}
                        <div className="form-group">
                            <label htmlFor="aboutAuthor">About the Author</label>
                            <textarea
                                id="aboutAuthor"
                                name="aboutAuthor"
                                value={aboutAuthor}
                                onChange={(e) => setAboutAuthor(e.target.value)}
                                placeholder="Write a brief description about the author (shown in blog details page)"
                                rows={4}
                                disabled={isSubmitting}
                            />
                            <span className="form-hint">Author biography displayed in the "About the Author" sidebar section on the blog details page</span>
                        </div>

                        {/* Description for Landing Page Card */}
                        <div className="form-group">
                            <label htmlFor="excerpt">Description (for Landing Page Card)</label>
                            <textarea
                                id="excerpt"
                                name="excerpt"
                                value={formData.excerpt}
                                onChange={handleInputChange}
                                placeholder="Brief description of the blog post (shown in cards)"
                                rows={3}
                                disabled={isSubmitting}
                            />
                            <span className="form-hint">Short summary text displayed on blog cards in the blog listing page and landing page</span>
                        </div>

                        {/* Rich Text Editor for Content */}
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
                                minHeight={800}
                            />
                            <span className="form-hint">Main blog post content with rich text formatting, displayed on the blog details page</span>
                        </div>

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
                                        {isUploading ? 'Uploading Image...' : 'Creating Blog...'}
                                    </>
                                ) : (
                                    <>
                                        <Upload size={18} />
                                        Publish Blog
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
            </div>
        </div>
    );
};

export default BlogUpload;
