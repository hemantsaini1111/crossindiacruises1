import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Edit, Trash2, Plus, Eye, EyeOff, Loader2, AlertCircle, RefreshCw, MapPin, X, Layers, ChevronDown } from 'lucide-react';
import { itineraryService } from '../services/itineraryService';
import { imageUploadService, UPLOAD_FOLDERS } from '../services/imageUploadService';
import { itineraryCategoryService } from '../services/itineraryCategoryService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import type { Itinerary } from '../types/itinerary';
import type { ItineraryCategory } from '../types/itineraryCategory';
import './BlogManage.css';

const AdminItinerary: React.FC = () => {
    const [itineraries, setItineraries] = useState<Itinerary[]>([]);
    const [loading, setLoading] = useState(true);
    const [deletingId, setDeletingId] = useState<number | null>(null);
    const [togglingId, setTogglingId] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);

    const [categories, setCategories] = useState<ItineraryCategory[]>([]);
    const [categoriesLoading, setCategoriesLoading] = useState(true);
    const [editingCategory, setEditingCategory] = useState<ItineraryCategory | null>(null);
    const [deletingCategoryId, setDeletingCategoryId] = useState<number | null>(null);

    const [categoryModalOpen, setCategoryModalOpen] = useState(false);
    const [newCategoryName, setNewCategoryName] = useState('');
    const [iconFile, setIconFile] = useState<File | null>(null);
    const [iconHoverFile, setIconHoverFile] = useState<File | null>(null);
    const [iconPreview, setIconPreview] = useState('');
    const [iconHoverPreview, setIconHoverPreview] = useState('');
    const [categorySaving, setCategorySaving] = useState(false);
    const [categoryError, setCategoryError] = useState<string | null>(null);
    const [categoriesDropdownOpen, setCategoriesDropdownOpen] = useState(false);

    useEffect(() => {
        void loadItineraries();
        void loadCategories();
    }, []);

    const loadItineraries = async () => {
        setLoading(true);
        setError(null);

        const result = await itineraryService.getAll(supabaseAdmin);
        if (result.error) {
            setError(result.error);
        } else {
            setItineraries(result.data || []);
        }
        setLoading(false);
    };

    const loadCategories = async () => {
        setCategoriesLoading(true);
        const result = await itineraryCategoryService.list(supabaseAdmin);
        if (result.error) {
            setCategories([]);
        } else {
            setCategories(result.data || []);
        }
        setCategoriesLoading(false);
    };

    const handleDelete = async (id: number, heroImageUrl?: string, galleryImages?: string[]) => {
        if (!confirm('Are you sure you want to delete this itinerary? This action cannot be undone.')) {
            return;
        }

        setDeletingId(id);
        setError(null);

        try {
            // Delete hero image
            if (heroImageUrl && imageUploadService.isStorageUrl(heroImageUrl)) {
                await imageUploadService.delete(heroImageUrl, supabaseAdmin);
            }

            // Delete gallery images
            if (galleryImages && galleryImages.length > 0) {
                for (const imageUrl of galleryImages) {
                    if (imageUploadService.isStorageUrl(imageUrl)) {
                        await imageUploadService.delete(imageUrl, supabaseAdmin);
                    }
                }
            }

            const result = await itineraryService.delete(id, supabaseAdmin);

            if (result.error) {
                setError(result.error);
                setDeletingId(null);
                return;
            }

            await loadItineraries();
            setDeletingId(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete itinerary');
            setDeletingId(null);
        }
    };

    const handleToggleVisibility = async (id: number, currentHidden: boolean) => {
        setTogglingId(id);
        setError(null);
        try {
            const result = await itineraryService.update(id, { isHidden: !currentHidden }, supabaseAdmin);
            if (result.error) {
                setError(result.error);
            } else {
                setItineraries((prev) =>
                    prev.map((it) => (it.id === id ? { ...it, isHidden: !currentHidden } : it))
                );
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to update visibility');
        } finally {
            setTogglingId(null);
        }
    };

    const handleRefresh = async () => {
        await loadItineraries();
        await loadCategories();
    };

    const resetCategoryForm = () => {
        setEditingCategory(null);
        setNewCategoryName('');
        setIconFile(null);
        setIconHoverFile(null);
        setIconPreview('');
        setIconHoverPreview('');
        setCategoryError(null);
    };

    const openAddCategoryModal = () => {
        resetCategoryForm();
        setCategoryModalOpen(true);
    };

    const openEditCategoryModal = (cat: ItineraryCategory) => {
        setEditingCategory(cat);
        setNewCategoryName(cat.name);
        setIconFile(null);
        setIconHoverFile(null);
        setIconPreview(cat.iconUrl);
        setIconHoverPreview(cat.iconHoverUrl);
        setCategoryError(null);
        setCategoryModalOpen(true);
    };

    const handleCategoryIconChange = (e: React.ChangeEvent<HTMLInputElement>, which: 'default' | 'hover') => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (which === 'default') {
            setIconFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setIconPreview(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            setIconHoverFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setIconHoverPreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleSaveCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        setCategoryError(null);
        const name = newCategoryName.trim();
        if (!name) {
            setCategoryError('Please enter a category name.');
            return;
        }

        setCategorySaving(true);
        try {
            if (editingCategory) {
                let iconUrl = editingCategory.iconUrl;
                let iconHoverUrl = editingCategory.iconHoverUrl;
                let uploadedDefault: string | null = null;
                let uploadedHover: string | null = null;

                if (iconFile) {
                    const up = await imageUploadService.upload(iconFile, UPLOAD_FOLDERS.itineraryCategories, supabaseAdmin);
                    if (up.error || !up.url) {
                        setCategoryError(up.error || 'Failed to upload default icon.');
                        setCategorySaving(false);
                        return;
                    }
                    uploadedDefault = up.url;
                    iconUrl = up.url;
                }
                if (iconHoverFile) {
                    const up = await imageUploadService.upload(iconHoverFile, UPLOAD_FOLDERS.itineraryCategories, supabaseAdmin);
                    if (up.error || !up.url) {
                        if (uploadedDefault && imageUploadService.isStorageUrl(uploadedDefault)) {
                            await imageUploadService.delete(uploadedDefault, supabaseAdmin);
                        }
                        setCategoryError(up.error || 'Failed to upload hover icon.');
                        setCategorySaving(false);
                        return;
                    }
                    uploadedHover = up.url;
                    iconHoverUrl = up.url;
                }

                const result = await itineraryCategoryService.update(
                    editingCategory.id,
                    { name, iconUrl, iconHoverUrl },
                    supabaseAdmin
                );
                if (result.error) {
                    if (uploadedDefault && imageUploadService.isStorageUrl(uploadedDefault)) {
                        await imageUploadService.delete(uploadedDefault, supabaseAdmin);
                    }
                    if (uploadedHover && imageUploadService.isStorageUrl(uploadedHover)) {
                        await imageUploadService.delete(uploadedHover, supabaseAdmin);
                    }
                    setCategoryError(result.error);
                    setCategorySaving(false);
                    return;
                }

                if (iconFile && imageUploadService.isStorageUrl(editingCategory.iconUrl)) {
                    await imageUploadService.delete(editingCategory.iconUrl, supabaseAdmin);
                }
                if (iconHoverFile && imageUploadService.isStorageUrl(editingCategory.iconHoverUrl)) {
                    await imageUploadService.delete(editingCategory.iconHoverUrl, supabaseAdmin);
                }
            } else {
                if (!iconFile || !iconHoverFile) {
                    setCategoryError('Please upload both the default icon and the hover icon.');
                    setCategorySaving(false);
                    return;
                }

                const up1 = await imageUploadService.upload(iconFile, UPLOAD_FOLDERS.itineraryCategories, supabaseAdmin);
                if (up1.error || !up1.url) {
                    setCategoryError(up1.error || 'Failed to upload default icon.');
                    setCategorySaving(false);
                    return;
                }
                const up2 = await imageUploadService.upload(iconHoverFile, UPLOAD_FOLDERS.itineraryCategories, supabaseAdmin);
                if (up2.error || !up2.url) {
                    setCategoryError(up2.error || 'Failed to upload hover icon.');
                    setCategorySaving(false);
                    return;
                }

                const result = await itineraryCategoryService.create(
                    { name, iconUrl: up1.url, iconHoverUrl: up2.url },
                    supabaseAdmin
                );
                if (result.error) {
                    setCategoryError(result.error);
                    setCategorySaving(false);
                    return;
                }
            }

            await loadCategories();
            setCategoryModalOpen(false);
            resetCategoryForm();
        } catch (err) {
            setCategoryError(err instanceof Error ? err.message : 'Failed to save category');
        }
        setCategorySaving(false);
    };

    const handleDeleteCategory = async (cat: ItineraryCategory) => {
        if (
            !confirm(
                `Delete category "${cat.name}"? Itineraries that use this category name will keep it until you edit them.`
            )
        ) {
            return;
        }
        setDeletingCategoryId(cat.id);
        setCategoryError(null);
        try {
            if (imageUploadService.isStorageUrl(cat.iconUrl)) {
                await imageUploadService.delete(cat.iconUrl, supabaseAdmin);
            }
            if (imageUploadService.isStorageUrl(cat.iconHoverUrl)) {
                await imageUploadService.delete(cat.iconHoverUrl, supabaseAdmin);
            }
            const result = await itineraryCategoryService.remove(cat.id, supabaseAdmin);
            if (result.error) {
                setCategoryError(result.error);
                setDeletingCategoryId(null);
                return;
            }
            await loadCategories();
        } catch (err) {
            setCategoryError(err instanceof Error ? err.message : 'Failed to delete category');
        }
        setDeletingCategoryId(null);
    };

    if (loading && itineraries.length === 0) {
        return (
            <div className="loading-container">
                <Loader2 className="spinner" size={32} />
                <p>Loading itineraries...</p>
            </div>
        );
    }

    return (
        <div className="blog-manage-wrapper">
            <div className="blog-manage-container">
                <div className="blog-manage-header">
                    <div>
                        <h1>Itinerary Management</h1>
                        <p>Create, edit, or delete exclusive cruises itineraries</p>
                    </div>
                    <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <button type="button" onClick={openAddCategoryModal} className="btn btn-secondary">
                            <Layers size={18} />
                            Add new category
                        </button>
                        <button
                            onClick={handleRefresh}
                            className="btn btn-secondary"
                            disabled={loading}
                        >
                            <RefreshCw size={18} />
                            Refresh
                        </button>
                        <Link to="/admin/itineraries/create" className="btn btn-primary">
                            <Plus size={18} />
                            Create New Itinerary
                        </Link>
                    </div>
                </div>

                {error && (
                    <div className="alert alert-error">
                        <AlertCircle size={20} />
                        <span>{error}</span>
                    </div>
                )}

                <div className="admin-categories-dropdown" style={{ marginBottom: 28 }}>
                    {categoryError && !categoryModalOpen && (
                        <div className="alert alert-error" style={{ marginBottom: 16 }}>
                            <AlertCircle size={20} />
                            <span>{categoryError}</span>
                        </div>
                    )}
                    <button
                        type="button"
                        className="admin-categories-dropdown-trigger"
                        id="admin-categories-dropdown-label"
                        onClick={() => setCategoriesDropdownOpen((open) => !open)}
                        aria-expanded={categoriesDropdownOpen}
                        aria-controls="admin-categories-dropdown-panel"
                    >
                        <ChevronDown
                            className={`admin-categories-dropdown-chevron ${categoriesDropdownOpen ? 'is-open' : ''}`}
                            size={22}
                            aria-hidden
                        />
                        <span className="admin-categories-dropdown-title">Itinerary categories</span>
                        <span className="admin-categories-dropdown-count" title="Number of custom categories">
                            {categoriesLoading ? '…' : categories.length}
                        </span>
                    </button>
                    {categoriesDropdownOpen && (
                        <div
                            className="admin-categories-dropdown-panel"
                            id="admin-categories-dropdown-panel"
                            role="region"
                            aria-labelledby="admin-categories-dropdown-label"
                        >
                            <p className="admin-categories-dropdown-hint">
                                Manage tab labels and icons for the landing page and itinerary forms. Edit to change name or
                                replace icons; delete removes the category record (itineraries keep their saved category text).
                            </p>
                            {categoriesLoading ? (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#7f8c8d' }}>
                                    <Loader2 className="spinner" size={20} />
                                    Loading categories…
                                </div>
                            ) : categories.length === 0 ? (
                                <div className="empty-state" style={{ padding: '24px' }}>
                                    <p style={{ marginBottom: 0 }}>
                                        No custom categories yet. Use &quot;Add new category&quot; to create one.
                                    </p>
                                </div>
                            ) : (
                                <div className="blogs-table-container">
                                    <table className="blogs-table">
                                        <thead>
                                            <tr>
                                                <th>Default icon</th>
                                                <th>Hover icon</th>
                                                <th>Name</th>
                                                <th>Order</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {categories.map((cat) => (
                                                <tr key={cat.id}>
                                                    <td data-label="Default icon">
                                                        <div className="table-image" style={{ maxWidth: 72 }}>
                                                            <img src={cat.iconUrl} alt="" style={{ objectFit: 'contain' }} />
                                                        </div>
                                                    </td>
                                                    <td data-label="Hover icon">
                                                        <div className="table-image" style={{ maxWidth: 72 }}>
                                                            <img src={cat.iconHoverUrl} alt="" style={{ objectFit: 'contain' }} />
                                                        </div>
                                                    </td>
                                                    <td data-label="Name">
                                                        <div className="table-title">{cat.name}</div>
                                                    </td>
                                                    <td data-label="Order">{cat.sortOrder}</td>
                                                    <td className="table-actions-cell" data-label="Actions">
                                                        <div className="table-actions">
                                                            <button
                                                                type="button"
                                                                className="action-btn edit-btn"
                                                                title="Edit"
                                                                onClick={() => openEditCategoryModal(cat)}
                                                                disabled={deletingCategoryId === cat.id}
                                                            >
                                                                <Edit size={16} />
                                                            </button>
                                                            <button
                                                                type="button"
                                                                className="action-btn delete-btn"
                                                                title="Delete"
                                                                onClick={() => handleDeleteCategory(cat)}
                                                                disabled={deletingCategoryId === cat.id}
                                                            >
                                                                {deletingCategoryId === cat.id ? (
                                                                    <Loader2 className="spinner" size={16} />
                                                                ) : (
                                                                    <Trash2 size={16} />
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
                    )}
                </div>

                {categoryModalOpen && (
                    <div
                        className="admin-modal-overlay"
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="admin-category-modal-title"
                        onClick={(ev) => {
                            if (ev.target === ev.currentTarget && !categorySaving) {
                                setCategoryModalOpen(false);
                                resetCategoryForm();
                            }
                        }}
                    >
                        <div className="admin-modal" onClick={(e) => e.stopPropagation()}>
                            <div className="admin-modal-header">
                                <h2 id="admin-category-modal-title">{editingCategory ? 'Edit category' : 'Add new category'}</h2>
                                <button
                                    type="button"
                                    className="admin-modal-close"
                                    onClick={() => {
                                        if (!categorySaving) {
                                            setCategoryModalOpen(false);
                                            resetCategoryForm();
                                        }
                                    }}
                                    aria-label="Close"
                                >
                                    <X size={22} />
                                </button>
                            </div>
                            <form
                                className="admin-modal-body"
                                onSubmit={handleSaveCategory}
                                key={editingCategory ? `edit-${editingCategory.id}` : 'add'}
                            >
                                {categoryError && (
                                    <div className="alert alert-error" style={{ marginBottom: 16 }}>
                                        <AlertCircle size={18} />
                                        <span>{categoryError}</span>
                                    </div>
                                )}
                                <div className="form-group">
                                    <label htmlFor="new-category-name">Category name *</label>
                                    <input
                                        id="new-category-name"
                                        type="text"
                                        value={newCategoryName}
                                        onChange={(e) => setNewCategoryName(e.target.value)}
                                        placeholder="e.g. Luxury River"
                                        disabled={categorySaving}
                                        autoComplete="off"
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="category-icon-default">
                                        Default icon {editingCategory ? '(optional — upload to replace)' : '*'}
                                    </label>
                                    <input
                                        id="category-icon-default"
                                        type="file"
                                        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                                        onChange={(e) => handleCategoryIconChange(e, 'default')}
                                        disabled={categorySaving}
                                    />
                                    {iconPreview ? (
                                        <div className="admin-modal-icon-preview">
                                            <img src={iconPreview} alt="" />
                                        </div>
                                    ) : null}
                                </div>
                                <div className="form-group">
                                    <label htmlFor="category-icon-hover">
                                        Hover / active icon {editingCategory ? '(optional — upload to replace)' : '*'}
                                    </label>
                                    <input
                                        id="category-icon-hover"
                                        type="file"
                                        accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                                        onChange={(e) => handleCategoryIconChange(e, 'hover')}
                                        disabled={categorySaving}
                                    />
                                    {iconHoverPreview ? (
                                        <div className="admin-modal-icon-preview">
                                            <img src={iconHoverPreview} alt="" />
                                        </div>
                                    ) : null}
                                </div>
                                <div className="admin-modal-actions">
                                    <button
                                        type="button"
                                        className="btn btn-secondary"
                                        disabled={categorySaving}
                                        onClick={() => {
                                            setCategoryModalOpen(false);
                                            resetCategoryForm();
                                        }}
                                    >
                                        Cancel
                                    </button>
                                    <button type="submit" className="btn btn-primary" disabled={categorySaving}>
                                        {categorySaving ? (
                                            <>
                                                <Loader2 className="spinner" size={18} />
                                                Saving…
                                            </>
                                        ) : editingCategory ? (
                                            'Update category'
                                        ) : (
                                            'Save category'
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}

                {itineraries.length === 0 ? (
                    <div className="empty-state">
                        <p>No itineraries yet.</p>
                        <Link to="/admin/itineraries/create" className="btn btn-primary">
                            <Plus size={18} />
                            Create Your First Itinerary
                        </Link>
                    </div>
                ) : (
                    <div className="blogs-table-container">
                        <table className="blogs-table">
                            <thead>
                                <tr>
                                    <th>Image</th>
                                    <th>Name</th>
                                    <th>Slug</th>
                                    <th>Duration</th>
                                    <th>Route</th>
                                    <th>Price</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {itineraries.map((itinerary) => (
                                    <tr key={itinerary.id} className={itinerary.isHidden ? 'row-hidden' : ''}>
                                        <td data-label="Image">
                                            <div className="table-image">
                                                {itinerary.heroImage ? (
                                                    <img src={itinerary.heroImage} alt={itinerary.name} />
                                                ) : (
                                                    <div className="no-image">No Image</div>
                                                )}
                                            </div>
                                        </td>
                                        <td data-label="Name">
                                            <div className="table-title">{itinerary.name}</div>
                                            <div className="table-excerpt">{itinerary.subtitle}</div>
                                        </td>
                                        <td data-label="Slug">
                                            <code style={{ fontSize: '12px', background: '#f5f5f5', padding: '2px 6px', borderRadius: '3px' }}>
                                                {itinerary.slug}
                                            </code>
                                        </td>
                                        <td data-label="Duration">{itinerary.duration || 'N/A'}</td>
                                        <td data-label="Route">
                                            {itinerary.startPoint && itinerary.endPoint ? (
                                                <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                    <MapPin size={14} />
                                                    {itinerary.startPoint} → {itinerary.endPoint}
                                                </span>
                                            ) : (
                                                'N/A'
                                            )}
                                        </td>
                                        <td data-label="Price">{itinerary.price || 'N/A'}</td>
                                        <td className="table-actions-cell" data-label="Actions">
                                            <div className="table-actions">
                                                <Link
                                                    to={`/itinerary/${itinerary.slug}`}
                                                    className="action-btn view-btn"
                                                    title="View"
                                                    target="_blank"
                                                >
                                                    <Eye size={16} />
                                                </Link>
                                                <button
                                                    onClick={() => handleToggleVisibility(itinerary.id, itinerary.isHidden)}
                                                    className={`action-btn ${itinerary.isHidden ? 'unhide-btn' : 'hide-btn'}`}
                                                    title={itinerary.isHidden ? 'Unhide' : 'Hide'}
                                                    disabled={togglingId === itinerary.id}
                                                >
                                                    {togglingId === itinerary.id ? (
                                                        <Loader2 className="spinner" size={16} />
                                                    ) : itinerary.isHidden ? (
                                                        <EyeOff size={16} />
                                                    ) : (
                                                        <Eye size={16} />
                                                    )}
                                                </button>
                                                <Link
                                                    to={`/admin/itineraries/edit/${itinerary.id}`}
                                                    className="action-btn edit-btn"
                                                    title="Edit"
                                                >
                                                    <Edit size={16} />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(itinerary.id, itinerary.heroImage, itinerary.gallery)}
                                                    className="action-btn delete-btn"
                                                    title="Delete"
                                                    disabled={deletingId === itinerary.id}
                                                >
                                                    {deletingId === itinerary.id ? (
                                                        <Loader2 className="spinner" size={16} />
                                                    ) : (
                                                        <Trash2 size={16} />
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

export default AdminItinerary;
