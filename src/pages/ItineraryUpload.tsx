import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Upload, X, Loader2, Image as ImageIcon, CheckCircle, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import RichTextEditor from '../components/RichTextEditor';
import { itineraryService } from '../services/itineraryService';
import { imageUploadService } from '../services/imageUploadService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import type { ItineraryInput, USP, FAQ, DayPlan, ItineraryTimeEvent, ItineraryType } from '../types/itinerary';
import { richTextHtmlToPlainText } from '../utils/richTextToPlainText';
import { DEFAULT_ITINERARY_CATEGORY_NAMES, mergeItineraryCategoryNames } from '../config/itineraryCategories';
import { useItineraryCategories } from '../hooks/useItineraryCategories';
import './BlogUpload.css';

const ItineraryUpload: React.FC = () => {
    const navigate = useNavigate();

    const { categories: dbCategories } = useItineraryCategories();
    const categoryOptions = useMemo(
        () => mergeItineraryCategoryNames(DEFAULT_ITINERARY_CATEGORY_NAMES, dbCategories),
        [dbCategories]
    );

    const [formData, setFormData] = useState<ItineraryInput>({
        slug: '',
        name: '',
        subtitle: '',
        heroImage: '',
        duration: '',
        location: '',
        vessel: '',
        introText: '',
        narrativeImage: '',
        usps: [],
        itineraries: {},
        inclusions: [],
        exclusions: [],
        faqs: [],
        gallery: [],
        expeditionBriefing: '',
        tag: '',
        category: 'Cruises',
        itineraryType: 'always_available' as ItineraryType,
        showOnHomepage: true,
        homepageOrder: null,
        startPoint: '',
        endPoint: '',
        price: ''
    });

    // Image file states
    const [heroImageFile, setHeroImageFile] = useState<File | null>(null);
    const [heroImagePreview, setHeroImagePreview] = useState<string>('');
    const [narrativeImageFile, setNarrativeImageFile] = useState<File | null>(null);
    const [narrativeImagePreview, setNarrativeImagePreview] = useState<string>('');
    const [galleryFiles, setGalleryFiles] = useState<File[]>([]);
    const [galleryPreviews, setGalleryPreviews] = useState<string[]>([]);

    // Day image files - stored as Map: version-dayIndex -> File
    const [dayImageFiles, setDayImageFiles] = useState<Map<string, File>>(new Map());
    const [dayImagePreviews, setDayImagePreviews] = useState<Map<string, string>>(new Map());

    const [isUploading, setIsUploading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);

    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
        cover: true,
        card: true,
        locations: true,
        stats: true,
        narrative: true,
        usps: true,
        voyage: true,
        logistics: true,
        gallery: true,
        faqs: true,
        briefing: true
    });

    const heroImageInputRef = useRef<HTMLInputElement>(null);
    const narrativeImageInputRef = useRef<HTMLInputElement>(null);
    const galleryInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const toggleSection = (section: string) => {
        setExpandedSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleHeroImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setHeroImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setHeroImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleNarrativeImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setNarrativeImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => setNarrativeImagePreview(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const handleGalleryChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        e.target.value = ''; // Reset so the same or more files can be selected again

        const currentCount = galleryFiles.length + (formData.gallery?.length || 0);
        const remainingSlots = 20 - currentCount;

        if (files.length > remainingSlots) {
            setError(`You can only upload ${remainingSlots} more images. Maximum is 20 images.`);
            return;
        }

        if (files.length > 0) {
            setError(null);
            setGalleryFiles(prev => [...prev, ...files]);
            // Read all files to data URLs in one go so preview state updates correctly (no race / stale closure)
            const newPreviews = await Promise.all(
                files.map(
                    (file) =>
                        new Promise<string>((resolve) => {
                            const reader = new FileReader();
                            reader.onloadend = () => resolve(reader.result as string);
                            reader.readAsDataURL(file);
                        })
                )
            );
            setGalleryPreviews(prev => [...prev, ...newPreviews]);
        }
    };

    const removeGalleryImage = (index: number) => {
        setGalleryFiles(prev => prev.filter((_, i) => i !== index));
        setGalleryPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const handleDayImageChange = (version: string, dayIndex: number, e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const key = `${version}-${dayIndex}`;
            setDayImageFiles(prev => new Map(prev).set(key, file));
            const reader = new FileReader();
            reader.onloadend = () => {
                setDayImagePreviews(prev => new Map(prev).set(key, reader.result as string));
            };
            reader.readAsDataURL(file);
            e.target.value = ''; // Reset so this input only applies to this day and can be reused
        }
    };

    const removeDayImage = (version: string, dayIndex: number) => {
        const key = `${version}-${dayIndex}`;
        setDayImageFiles(prev => {
            const newMap = new Map(prev);
            newMap.delete(key);
            return newMap;
        });
        setDayImagePreviews(prev => {
            const newMap = new Map(prev);
            newMap.delete(key);
            return newMap;
        });
        // Also remove from formData
        setFormData(prev => {
            const newItineraries = { ...prev.itineraries };
            const day = newItineraries[version][dayIndex];
            if (day) {
                const updatedDay = { ...day, image: '' };
                newItineraries[version] = newItineraries[version].map((d, i) =>
                    i === dayIndex ? updatedDay : d
                );
            }
            return { ...prev, itineraries: newItineraries };
        });
    };

    const addUSP = () => {
        setFormData(prev => ({
            ...prev,
            usps: [...(prev.usps || []), { text: '' }]
        }));
    };

    const updateUSP = (index: number, field: keyof USP, value: string) => {
        setFormData(prev => ({
            ...prev,
            usps: prev.usps?.map((usp, i) =>
                i === index ? { ...usp, [field]: value } : usp
            ) || []
        }));
    };

    const removeUSP = (index: number) => {
        setFormData(prev => ({
            ...prev,
            usps: prev.usps?.filter((_, i) => i !== index) || []
        }));
    };

    const addItineraryVersion = () => {
        const version = prompt('Enter version name (e.g., "1N2D", "2N3D"):');
        if (version && version.trim()) {
            setFormData(prev => ({
                ...prev,
                itineraries: {
                    ...prev.itineraries,
                    [version.trim()]: []
                }
            }));
        }
    };

    const addDayPlan = (version: string) => {
        setFormData(prev => ({
            ...prev,
            itineraries: {
                ...prev.itineraries,
                [version]: [...(prev.itineraries[version] || []), { day: '', events: [], image: '' }]
            }
        }));
    };

    const updateDayPlan = (version: string, dayIndex: number, field: keyof DayPlan, value: string | ItineraryTimeEvent[]) => {
        setFormData(prev => ({
            ...prev,
            itineraries: {
                ...prev.itineraries,
                [version]: prev.itineraries[version].map((day, i) =>
                    i === dayIndex ? { ...day, [field]: value } : day
                )
            }
        }));
    };

    const addEvent = (version: string, dayIndex: number) => {
        setFormData(prev => ({
            ...prev,
            itineraries: {
                ...prev.itineraries,
                [version]: prev.itineraries[version].map((day, i) =>
                    i === dayIndex
                        ? { ...day, events: [...day.events, { time: '', title: '', description: '' }] }
                        : day
                )
            }
        }));
    };

    const updateEvent = (version: string, dayIndex: number, eventIndex: number, field: keyof ItineraryTimeEvent, value: string) => {
        setFormData(prev => ({
            ...prev,
            itineraries: {
                ...prev.itineraries,
                [version]: prev.itineraries[version].map((day, i) =>
                    i === dayIndex
                        ? {
                            ...day,
                            events: day.events.map((event, j) =>
                                j === eventIndex ? { ...event, [field]: value } : event
                            )
                        }
                        : day
                )
            }
        }));
    };

    const removeEvent = (version: string, dayIndex: number, eventIndex: number) => {
        setFormData(prev => ({
            ...prev,
            itineraries: {
                ...prev.itineraries,
                [version]: prev.itineraries[version].map((day, i) =>
                    i === dayIndex
                        ? { ...day, events: day.events.filter((_, j) => j !== eventIndex) }
                        : day
                )
            }
        }));
    };

    const addInclusion = () => {
        setFormData(prev => ({
            ...prev,
            inclusions: [...(prev.inclusions || []), '']
        }));
    };

    const updateInclusion = (index: number, value: string) => {
        setFormData(prev => ({
            ...prev,
            inclusions: prev.inclusions?.map((item, i) => i === index ? value : item) || []
        }));
    };

    const removeInclusion = (index: number) => {
        setFormData(prev => ({
            ...prev,
            inclusions: prev.inclusions?.filter((_, i) => i !== index) || []
        }));
    };

    const addExclusion = () => {
        setFormData(prev => ({
            ...prev,
            exclusions: [...(prev.exclusions || []), '']
        }));
    };

    const updateExclusion = (index: number, value: string) => {
        setFormData(prev => ({
            ...prev,
            exclusions: prev.exclusions?.map((item, i) => i === index ? value : item) || []
        }));
    };

    const removeExclusion = (index: number) => {
        setFormData(prev => ({
            ...prev,
            exclusions: prev.exclusions?.filter((_, i) => i !== index) || []
        }));
    };

    const addFAQ = () => {
        setFormData(prev => ({
            ...prev,
            faqs: [...(prev.faqs || []), { q: '', a: '' }]
        }));
    };

    const updateFAQ = (index: number, field: keyof FAQ, value: string) => {
        setFormData(prev => ({
            ...prev,
            faqs: prev.faqs?.map((faq, i) =>
                i === index ? { ...faq, [field]: value } : faq
            ) || []
        }));
    };

    const removeFAQ = (index: number) => {
        setFormData(prev => ({
            ...prev,
            faqs: prev.faqs?.filter((_, i) => i !== index) || []
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccess(false);

        if (!formData.slug.trim()) {
            setError('Slug is required');
            return;
        }
        if (!formData.name.trim()) {
            setError('Name is required');
            return;
        }
        if (!formData.duration?.trim()) {
            setError('Duration is required');
            return;
        }
        if (!formData.location?.trim()) {
            setError('Location is required');
            return;
        }
        if (!formData.vessel?.trim()) {
            setError('Vessel is required');
            return;
        }
        if (Object.keys(formData.itineraries).length === 0) {
            setError('At least one itinerary version is required');
            return;
        }
        const totalGalleryImages = galleryFiles.length + (formData.gallery?.length || 0);
        if (totalGalleryImages < 12) {
            setError('Please upload at least 12 gallery images (maximum 20)');
            return;
        }
        if (totalGalleryImages > 20) {
            setError('Maximum 20 gallery images allowed');
            return;
        }

        setIsSubmitting(true);

        try {
            let heroImageUrl = formData.heroImage;
            let narrativeImageUrl = formData.narrativeImage;

            // Upload hero image
            if (heroImageFile) {
                setIsUploading(true);
                const uploadResult = await imageUploadService.upload(heroImageFile, 'itineraries', supabaseAdmin);
                if (uploadResult.error) {
                    setError(uploadResult.error);
                    setIsUploading(false);
                    setIsSubmitting(false);
                    return;
                }
                heroImageUrl = uploadResult.url || '';
                setIsUploading(false);
            }

            // Upload narrative image
            if (narrativeImageFile) {
                setIsUploading(true);
                const uploadResult = await imageUploadService.upload(narrativeImageFile, 'itineraries', supabaseAdmin);
                if (uploadResult.error) {
                    setError(uploadResult.error);
                    setIsUploading(false);
                    setIsSubmitting(false);
                    return;
                }
                narrativeImageUrl = uploadResult.url || '';
                setIsUploading(false);
            }

            // Upload day images: deep-clone itineraries so we only set image on the specific day (version-dayIndex)
            const updatedItineraries: Record<string, typeof formData.itineraries[string]> = {};
            for (const version of Object.keys(formData.itineraries)) {
                updatedItineraries[version] = formData.itineraries[version].map(day => ({
                    ...day,
                    events: (day.events || []).map(ev => ({ ...ev }))
                }));
            }
            for (const [key, file] of dayImageFiles.entries()) {
                // Key is "${version}-${dayIndex}"; version may contain hyphens (e.g. "2N-3D"), so split only on last hyphen
                const lastHyphen = key.lastIndexOf('-');
                if (lastHyphen === -1) continue;
                const version = key.slice(0, lastHyphen);
                const dayIndex = parseInt(key.slice(lastHyphen + 1), 10);
                if (Number.isNaN(dayIndex)) continue;

                setIsUploading(true);
                const uploadResult = await imageUploadService.upload(file, 'itineraries', supabaseAdmin);
                if (uploadResult.error) {
                    console.error(`Error uploading day image for ${version} day ${dayIndex}:`, uploadResult.error);
                    continue;
                }

                if (uploadResult.url && updatedItineraries[version] && updatedItineraries[version][dayIndex]) {
                    updatedItineraries[version][dayIndex] = { ...updatedItineraries[version][dayIndex], image: uploadResult.url };
                }
            }
            setIsUploading(false);

            // Upload gallery images
            const galleryUrls: string[] = [];
            for (const file of galleryFiles) {
                setIsUploading(true);
                const uploadResult = await imageUploadService.upload(file, 'itineraries', supabaseAdmin);
                if (uploadResult.error) {
                    console.error('Error uploading gallery image:', uploadResult.error);
                    continue;
                }
                if (uploadResult.url) {
                    galleryUrls.push(uploadResult.url);
                }
            }
            setIsUploading(false);

            // Generate quickStats from Duration, Location, Vessel
            const quickStats = [
                { label: 'Duration', value: formData.duration || '', iconType: 'Clock' },
                { label: 'Location', value: formData.location || '', iconType: 'MapPin' },
                { label: 'Vessel', value: formData.vessel || '', iconType: 'Ship' }
            ];

            const itineraryData: ItineraryInput = {
                ...formData,
                introText: richTextHtmlToPlainText(formData.introText || ''),
                heroImage: heroImageUrl,
                narrativeImage: narrativeImageUrl,
                quickStats: quickStats,
                itineraries: updatedItineraries,
                gallery: [...(formData.gallery || []), ...galleryUrls]
            };

            const result = await itineraryService.create(itineraryData, supabaseAdmin);

            if (result.error) {
                setError(result.error);
                setIsSubmitting(false);
                return;
            }

            setSuccess(true);
            setTimeout(() => {
                navigate('/admin/itineraries');
            }, 2000);

        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to create itinerary');
            setIsSubmitting(false);
        }
    };

    return (
        <div className="blog-upload-wrapper">
            <div className="blog-upload-container">
                <div className="blog-upload-header">
                    <div>
                        <h1>Create New Itinerary</h1>
                        <p>Add a new exclusive cruises itinerary</p>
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
                        <span>Itinerary created successfully! Redirecting...</span>
                    </div>
                )}

                <form onSubmit={handleSubmit} className="blog-upload-form">
                    {/* Cover Image, Title, Subtitle Section - Used in: Hero Section (Top of Detail Page) */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('cover')}
                            className="section-header"
                        >
                            <span>Cover Image & Basic Information (Used in: Hero Section)</span>
                            {expandedSections.cover ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.cover && (
                            <div className="section-content">
                                <div className="form-group">
                                    <label htmlFor="slug">Slug * (URL-friendly identifier, e.g., "sunderban-adventure") - Used for: URL routing</label>
                                    <input
                                        type="text"
                                        id="slug"
                                        name="slug"
                                        value={formData.slug}
                                        onChange={handleInputChange}
                                        placeholder="sunderban-adventure"
                                        required
                                        pattern="[a-z0-9\-]+"
                                        disabled={isSubmitting}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="heroImage">Cover Image * (Used in: Hero Section - Left side large image)</label>
                                    {heroImagePreview ? (
                                        <div className="image-preview-container">
                                            <img src={heroImagePreview} alt="Preview" className="image-preview" />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setHeroImageFile(null);
                                                    setHeroImagePreview('');
                                                    setFormData(prev => ({ ...prev, heroImage: '' }));
                                                }}
                                                className="remove-image-btn"
                                                disabled={isSubmitting}
                                            >
                                                <X size={16} />
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="image-upload-area">
                                                <input
                                                    ref={heroImageInputRef}
                                                    type="file"
                                                    id="heroImageFile"
                                                    accept="image/*"
                                                    onChange={handleHeroImageChange}
                                                    disabled={isSubmitting}
                                                    className="image-input-hidden"
                                                    aria-hidden
                                                />
                                                <button
                                                    type="button"
                                                    className="image-upload-label"
                                                    onClick={() => heroImageInputRef.current?.click()}
                                                    disabled={isSubmitting}
                                                >
                                                    <ImageIcon size={24} />
                                                    <span>Click to upload cover image</span>
                                                </button>
                                            </div>
                                            <input
                                                type="url"
                                                id="heroImageUrl"
                                                name="heroImage"
                                                value={formData.heroImage}
                                                onChange={handleInputChange}
                                                placeholder="Or enter image URL"
                                                disabled={isSubmitting || !!heroImageFile}
                                                style={{ marginTop: '10px' }}
                                            />
                                        </>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label htmlFor="name">Title * (Used in: Hero Section - Main heading)</label>
                                    <input
                                        type="text"
                                        id="name"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        placeholder="Sunderban Adventure Boat Tour"
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>

                            </div>
                        )}
                    </div>

                    {/* Landing card: short description + badge */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('card')}
                            className="section-header"
                        >
                            <span>Landing card (short description &amp; badge)</span>
                            {expandedSections.card ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.card && (
                            <div className="section-content">
                                <div className="form-group">
                                    <label htmlFor="cardShortDescription">Short description (for card on landing page) *</label>
                                    <textarea
                                        id="cardShortDescription"
                                        name="subtitle"
                                        value={formData.subtitle}
                                        onChange={handleInputChange}
                                        placeholder="One or two lines shown on the itinerary card, e.g. A compact yet immersive South Sea Route expedition."
                                        rows={3}
                                        disabled={isSubmitting}
                                    />
                                    <span className="form-hint">This text appears on the landing page card. Also used as hero subheading if needed.</span>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="tag">Badge (for card on landing page)</label>
                                    <input
                                        type="text"
                                        id="tag"
                                        name="tag"
                                        value={formData.tag || ''}
                                        onChange={handleInputChange}
                                        placeholder="e.g. 1N2D, Popular, Best Seller"
                                        disabled={isSubmitting}
                                    />
                                    <span className="form-hint">Small label on the card image (e.g. 1N2D, Popular).</span>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="category">Category *</label>
                                    <select
                                        id="category"
                                        name="category"
                                        value={formData.category || 'Cruises'}
                                        onChange={handleInputChange}
                                        disabled={isSubmitting}
                                        required
                                    >
                                        {categoryOptions.map((cat) => (
                                            <option key={cat} value={cat}>{cat}</option>
                                        ))}
                                    </select>
                                    <span className="form-hint">Determines which tab this itinerary appears under (e.g. Cruises, Water Sport, Tour Packages).</span>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="itineraryType">Itinerary type *</label>
                                    <select
                                        id="itineraryType"
                                        name="itineraryType"
                                        value={formData.itineraryType || 'always_available'}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                itineraryType: e.target.value as ItineraryType
                                            }))
                                        }
                                        disabled={isSubmitting}
                                        required
                                    >
                                        <option value="always_available">Always available (pay online, book immediately)</option>
                                        <option value="limited">Limited (enquiry only — pay at dock; team contacts within 24h)</option>
                                    </select>
                                    <span className="form-hint">
                                        Limited itineraries use a request flow: guests choose Pay at dock and bookings appear under Admin → Booking (Enquiry).
                                    </span>
                                </div>
                                <div className="form-group">
                                    <div className="checkbox-field">
                                        <label htmlFor="showOnHomepage" className="checkbox-label">
                                            <input
                                                type="checkbox"
                                                id="showOnHomepage"
                                                checked={formData.showOnHomepage ?? true}
                                                onChange={(e) =>
                                                    setFormData((prev) => ({
                                                        ...prev,
                                                        showOnHomepage: e.target.checked
                                                    }))
                                                }
                                                disabled={isSubmitting}
                                            />
                                            <span>Show in landing page (Exclusive Itineraries)</span>
                                        </label>
                                    </div>
                                    <span className="form-hint">Turn OFF to hide this itinerary from the landing page cards.</span>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="homepageOrder">Landing page order (optional)</label>
                                    <input
                                        type="number"
                                        id="homepageOrder"
                                        min={1}
                                        step={1}
                                        value={formData.homepageOrder ?? ''}
                                        onChange={(e) =>
                                            setFormData((prev) => ({
                                                ...prev,
                                                homepageOrder: e.target.value ? Number(e.target.value) : null
                                            }))
                                        }
                                        disabled={isSubmitting || !(formData.showOnHomepage ?? true)}
                                        placeholder="1 = show first"
                                    />
                                    <span className="form-hint">Smaller number appears first. Leave blank to use default order.</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Starting & end location + Price */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('locations')}
                            className="section-header"
                        >
                            <span>Starting & end location (route) and price</span>
                            {expandedSections.locations ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.locations && (
                            <div className="section-content">
                                <div className="form-group">
                                    <label htmlFor="startPoint">Starting location *</label>
                                    <input
                                        type="text"
                                        id="startPoint"
                                        name="startPoint"
                                        value={formData.startPoint || ''}
                                        onChange={handleInputChange}
                                        placeholder="e.g. Kolkata, Mumbai"
                                        disabled={isSubmitting}
                                    />
                                    <span className="form-hint">Shown on landing card as journey start.</span>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="endPoint">End location *</label>
                                    <input
                                        type="text"
                                        id="endPoint"
                                        name="endPoint"
                                        value={formData.endPoint || ''}
                                        onChange={handleInputChange}
                                        placeholder="e.g. Sundarbans, Goa"
                                        disabled={isSubmitting}
                                    />
                                    <span className="form-hint">Shown on landing card as journey end.</span>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="price">Price * (per person)</label>
                                    <input
                                        type="text"
                                        id="price"
                                        name="price"
                                        value={formData.price || ''}
                                        onChange={handleInputChange}
                                        placeholder="e.g. ₹12,000 or 12000"
                                        disabled={isSubmitting}
                                        required
                                    />
                                    <span className="form-hint">This price appears on the itinerary card and is used for booking payment. Enter numeric value (e.g. ₹12,000 or 12000).</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Stats Section - Duration, Location, Vessel - Used in: Quick Stats Section (Overview Strip) */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('stats')}
                            className="section-header"
                        >
                            <span>Stats (Used in: Quick Stats Section - Overview Strip)</span>
                            {expandedSections.stats ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.stats && (
                            <div className="section-content">
                                <div className="form-group">
                                    <label htmlFor="duration">Duration * (Used in: Quick Stats - Shows with Clock icon)</label>
                                    <input
                                        type="text"
                                        id="duration"
                                        name="duration"
                                        value={formData.duration}
                                        onChange={handleInputChange}
                                        placeholder="1 Night / 2 Days"
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="location">Location * (Used in: Quick Stats - Shows with MapPin icon)</label>
                                    <input
                                        type="text"
                                        id="location"
                                        name="location"
                                        value={formData.location}
                                        onChange={handleInputChange}
                                        placeholder="South Sea Route"
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="vessel">Vessel * (Used in: Quick Stats - Shows with Ship icon)</label>
                                    <input
                                        type="text"
                                        id="vessel"
                                        name="vessel"
                                        value={formData.vessel}
                                        onChange={handleInputChange}
                                        placeholder="Wooden Motorboat"
                                        required
                                        disabled={isSubmitting}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Narrative Section - Used in: Story Reveal Section */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('narrative')}
                            className="section-header"
                        >
                            <span>Narrative Section (Used in: Story Reveal Section - Right side text)</span>
                            {expandedSections.narrative ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.narrative && (
                            <div className="section-content">
                                <div className="form-group">
                                    <label htmlFor="introText">Narrative Content * (Used in: Story Reveal Section - Main narrative text)</label>
                                    <RichTextEditor
                                        value={formData.introText || ''}
                                        onChange={(html) => setFormData(prev => ({ ...prev, introText: html }))}
                                        placeholder="Write the narrative content here..."
                                        disabled={isSubmitting}
                                    />
                                </div>

                                <div className="form-group">
                                    <label htmlFor="narrativeImage">Narrative Section Image (Used in: Story Reveal Section - Left side image, or gallery[2])</label>
                                    {narrativeImagePreview ? (
                                        <div className="image-preview-container">
                                            <img src={narrativeImagePreview} alt="Preview" className="image-preview" />
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setNarrativeImageFile(null);
                                                    setNarrativeImagePreview('');
                                                    setFormData(prev => ({ ...prev, narrativeImage: '' }));
                                                }}
                                                className="remove-image-btn"
                                                disabled={isSubmitting}
                                            >
                                                <X size={16} />
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="image-upload-area">
                                                <input
                                                    ref={narrativeImageInputRef}
                                                    type="file"
                                                    id="narrativeImageFile"
                                                    accept="image/*"
                                                    onChange={handleNarrativeImageChange}
                                                    disabled={isSubmitting}
                                                    className="image-input-hidden"
                                                    aria-hidden
                                                />
                                                <button
                                                    type="button"
                                                    className="image-upload-label"
                                                    onClick={() => narrativeImageInputRef.current?.click()}
                                                    disabled={isSubmitting}
                                                >
                                                    <ImageIcon size={24} />
                                                    <span>Click to upload narrative section image</span>
                                                </button>
                                            </div>
                                            <input
                                                type="url"
                                                id="narrativeImageUrl"
                                                name="narrativeImage"
                                                value={formData.narrativeImage}
                                                onChange={handleInputChange}
                                                placeholder="Or enter image URL"
                                                disabled={isSubmitting || !!narrativeImageFile}
                                                style={{ marginTop: '10px' }}
                                            />
                                        </>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {/* USPs Section - Used in: USP Section Modern */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('usps')}
                            className="section-header"
                        >
                            <span>Highlight Section - Unique Selling Points (USPs) (Used in: USP Section - Grid of highlight cards)</span>
                            {expandedSections.usps ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.usps && (
                            <div className="section-content">
                                {formData.usps?.map((usp, index) => (
                                    <div key={index} className="form-row" style={{ alignItems: 'flex-end', marginBottom: '15px' }}>
                                        <div className="form-group" style={{ flex: 1 }}>
                                            <label>Text</label>
                                            <input
                                                type="text"
                                                value={usp.text}
                                                onChange={(e) => updateUSP(index, 'text', e.target.value)}
                                                placeholder="Unique selling point description"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeUSP(index)}
                                            className="btn btn-danger"
                                            disabled={isSubmitting}
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={addUSP}
                                    className="btn btn-secondary"
                                    disabled={isSubmitting}
                                >
                                    <Plus size={16} />
                                    Add USP
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Voyage Plan Section - Used in: Journey Section (Day-by-Day Journey) */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('voyage')}
                            className="section-header"
                        >
                            <span>Voyage Plan Section (Used in: Journey Section - Day-by-Day Timeline)</span>
                            {expandedSections.voyage ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.voyage && (
                            <div className="section-content">
                                {Object.keys(formData.itineraries).map((version) => (
                                    <div key={version} style={{ marginBottom: '30px', padding: '20px', border: '1px solid #ddd', borderRadius: '8px' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                            <h3>Version: {version}</h3>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const newItineraries = { ...formData.itineraries };
                                                    delete newItineraries[version];
                                                    setFormData(prev => ({ ...prev, itineraries: newItineraries }));
                                                }}
                                                className="btn btn-danger"
                                                disabled={isSubmitting}
                                            >
                                                <Trash2 size={16} />
                                                Remove Version
                                            </button>
                                        </div>
                                        {formData.itineraries[version].map((dayPlan, dayIndex) => {
                                            const dayImageKey = `${version}-${dayIndex}`;
                                            const dayImagePreview = dayImagePreviews.get(dayImageKey) || dayPlan.image;
                                            return (
                                                <div key={dayIndex} style={{ marginBottom: '20px', padding: '15px', background: '#f9f9f9', borderRadius: '5px' }}>
                                                    <div className="form-row">
                                                        <div className="form-group" style={{ flex: 1 }}>
                                                            <label>Day (Used in: Journey Section - Day card title, e.g., "Day 1 Protocol")</label>
                                                            <input
                                                                type="text"
                                                                value={dayPlan.day}
                                                                onChange={(e) => updateDayPlan(version, dayIndex, 'day', e.target.value)}
                                                                placeholder="Day 1"
                                                                disabled={isSubmitting}
                                                            />
                                                        </div>
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const newDays = formData.itineraries[version].filter((_, i) => i !== dayIndex);
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    itineraries: { ...prev.itineraries, [version]: newDays }
                                                                }));
                                                                removeDayImage(version, dayIndex);
                                                            }}
                                                            className="btn btn-danger"
                                                            disabled={isSubmitting}
                                                        >
                                                            <Trash2 size={16} />
                                                            Remove Day
                                                        </button>
                                                    </div>

                                                    {/* Day Image Upload */}
                                                    <div className="form-group" style={{ marginTop: '15px' }}>
                                                        <label>Day Image (Used in: Journey Section - Discovery Visual for each day)</label>
                                                        {dayImagePreview ? (
                                                            <div className="image-preview-container">
                                                                <img src={dayImagePreview} alt={`Day ${dayIndex + 1} preview`} className="image-preview" style={{ maxHeight: '200px' }} />
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeDayImage(version, dayIndex)}
                                                                    className="remove-image-btn"
                                                                    disabled={isSubmitting}
                                                                >
                                                                    <X size={16} />
                                                                    Remove
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <>
                                                                <div className="image-upload-area">
                                                                    <input
                                                                        type="file"
                                                                        id={`dayImage-${version}-${dayIndex}`}
                                                                        accept="image/*"
                                                                        onChange={(e) => handleDayImageChange(version, dayIndex, e)}
                                                                        disabled={isSubmitting}
                                                                        className="image-input-hidden"
                                                                        aria-hidden
                                                                    />
                                                                    <button
                                                                        type="button"
                                                                        className="image-upload-label"
                                                                        onClick={() => document.getElementById(`dayImage-${version}-${dayIndex}`)?.click()}
                                                                        disabled={isSubmitting}
                                                                    >
                                                                        <ImageIcon size={24} />
                                                                        <span>Upload image for this day</span>
                                                                    </button>
                                                                </div>
                                                                <input
                                                                    type="url"
                                                                    value={dayPlan.image || ''}
                                                                    onChange={(e) => updateDayPlan(version, dayIndex, 'image', e.target.value)}
                                                                    placeholder="Or enter image URL"
                                                                    disabled={isSubmitting || !!dayImageFiles.get(dayImageKey)}
                                                                    style={{ marginTop: '10px' }}
                                                                />
                                                            </>
                                                        )}
                                                    </div>

                                                    {/* Day Events */}
                                                    <div style={{ marginTop: '15px' }}>
                                                        <label style={{ display: 'block', marginBottom: '10px', fontWeight: 600 }}>Day Routine (Time & Activities) (Used in: Journey Section - Discovery Event List for each day):</label>
                                                        {dayPlan.events.map((event, eventIndex) => (
                                                            <div key={eventIndex} className="form-row" style={{ marginTop: '10px', alignItems: 'flex-end' }}>
                                                                <div className="form-group">
                                                                    <label>Time (Used in: Journey Section - Discovery time display)</label>
                                                                    <input
                                                                        type="text"
                                                                        value={event.time}
                                                                        onChange={(e) => updateEvent(version, dayIndex, eventIndex, 'time', e.target.value)}
                                                                        placeholder="7:00 AM"
                                                                        disabled={isSubmitting}
                                                                    />
                                                                </div>
                                                                <div className="form-group">
                                                                    <label>Title (Used in: Journey Section - Discovery event heading)</label>
                                                                    <input
                                                                        type="text"
                                                                        value={event.title}
                                                                        onChange={(e) => updateEvent(version, dayIndex, eventIndex, 'title', e.target.value)}
                                                                        placeholder="Departure"
                                                                        disabled={isSubmitting}
                                                                    />
                                                                </div>
                                                                <div className="form-group" style={{ flex: 1 }}>
                                                                    <label>Description (Used in: Journey Section - Discovery event description)</label>
                                                                    <input
                                                                        type="text"
                                                                        value={event.description}
                                                                        onChange={(e) => updateEvent(version, dayIndex, eventIndex, 'description', e.target.value)}
                                                                        placeholder="Departure from Kolkata..."
                                                                        disabled={isSubmitting}
                                                                    />
                                                                </div>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => removeEvent(version, dayIndex, eventIndex)}
                                                                    className="btn btn-danger"
                                                                    disabled={isSubmitting}
                                                                >
                                                                    <X size={16} />
                                                                </button>
                                                            </div>
                                                        ))}
                                                        <button
                                                            type="button"
                                                            onClick={() => addEvent(version, dayIndex)}
                                                            className="btn btn-secondary"
                                                            style={{ marginTop: '10px' }}
                                                            disabled={isSubmitting}
                                                        >
                                                            <Plus size={16} />
                                                            Add Event
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <button
                                            type="button"
                                            onClick={() => addDayPlan(version)}
                                            className="btn btn-secondary"
                                            disabled={isSubmitting}
                                        >
                                            <Plus size={16} />
                                            Add Day
                                        </button>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={addItineraryVersion}
                                    className="btn btn-primary"
                                    disabled={isSubmitting}
                                >
                                    <Plus size={16} />
                                    Add Itinerary Version
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Logistics and Protocol Section - Used in: Checklist Section (Inclusions Scale) */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('logistics')}
                            className="section-header"
                        >
                            <span>Logistics and Protocol (Used in: Checklist Section - Inclusions & Exclusions Scale)</span>
                            {expandedSections.logistics ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.logistics && (
                            <div className="section-content">
                                <div style={{ marginBottom: '30px' }}>
                                    <h4 style={{ marginBottom: '15px' }}>Inclusions (Used in: Checklist Section - Left side with Check icons)</h4>
                                    {formData.inclusions?.map((item, index) => (
                                        <div key={index} className="form-row" style={{ alignItems: 'flex-end', marginBottom: '10px' }}>
                                            <div className="form-group" style={{ flex: 1 }}>
                                                <input
                                                    type="text"
                                                    value={item}
                                                    onChange={(e) => updateInclusion(index, e.target.value)}
                                                    placeholder="Transfer from Kolkata to Kolkata"
                                                    disabled={isSubmitting}
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeInclusion(index)}
                                                className="btn btn-danger"
                                                disabled={isSubmitting}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={addInclusion}
                                        className="btn btn-secondary"
                                        disabled={isSubmitting}
                                    >
                                        <Plus size={16} />
                                        Add Inclusion
                                    </button>
                                </div>

                                <div>
                                    <h4 style={{ marginBottom: '15px' }}>Not Included (Used in: Checklist Section - Right side with X icons)</h4>
                                    {formData.exclusions?.map((item, index) => (
                                        <div key={index} className="form-row" style={{ alignItems: 'flex-end', marginBottom: '10px' }}>
                                            <div className="form-group" style={{ flex: 1 }}>
                                                <input
                                                    type="text"
                                                    value={item}
                                                    onChange={(e) => updateExclusion(index, e.target.value)}
                                                    placeholder="Camera permission into the reserve forest"
                                                    disabled={isSubmitting}
                                                />
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => removeExclusion(index)}
                                                className="btn btn-danger"
                                                disabled={isSubmitting}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    ))}
                                    <button
                                        type="button"
                                        onClick={addExclusion}
                                        className="btn btn-secondary"
                                        disabled={isSubmitting}
                                    >
                                        <Plus size={16} />
                                        Add Exclusion
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Gallery Section - Used in: Gallery Section (Masonry Voyage) */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('gallery')}
                            className="section-header"
                        >
                            <span>Gallery Images (12-20 images required) (Used in: Gallery Section - Masonry grid display)</span>
                            {expandedSections.gallery ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.gallery && (
                            <div className="section-content">
                                <div className="form-group">
                                    <p style={{ marginBottom: '10px', color: '#666', fontSize: '14px' }}>
                                        Upload between 12 and 20 images. Currently: {galleryFiles.length + (formData.gallery?.length || 0)} images
                                    </p>
                                    <div className="image-upload-area">
                                        <input
                                            ref={galleryInputRef}
                                            type="file"
                                            id="galleryFiles"
                                            accept="image/*"
                                            multiple
                                            onChange={handleGalleryChange}
                                            disabled={isSubmitting || (galleryFiles.length + (formData.gallery?.length || 0)) >= 20}
                                            className="image-input-hidden"
                                            aria-hidden
                                        />
                                        <button
                                            type="button"
                                            className="image-upload-label"
                                            onClick={() => galleryInputRef.current?.click()}
                                            disabled={isSubmitting || (galleryFiles.length + (formData.gallery?.length || 0)) >= 20}
                                        >
                                            <ImageIcon size={24} />
                                            <span>Click to upload gallery images (multiple, 12-20 images)</span>
                                        </button>
                                    </div>
                                </div>
                                {(galleryPreviews.length > 0 || (formData.gallery && formData.gallery.length > 0)) && (
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: '10px', marginTop: '15px' }}>
                                        {galleryPreviews.map((preview, index) => (
                                            <div key={index} style={{ position: 'relative' }}>
                                                <img src={preview} alt={`Gallery ${index + 1}`} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '5px' }} />
                                                <button
                                                    type="button"
                                                    onClick={() => removeGalleryImage(index)}
                                                    className="remove-image-btn"
                                                    style={{ position: 'absolute', top: '5px', right: '5px' }}
                                                    disabled={isSubmitting}
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ))}
                                        {formData.gallery?.map((url, index) => (
                                            <div key={`url-${index}`} style={{ position: 'relative' }}>
                                                <img src={url} alt={`Gallery ${index + 1}`} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '5px' }} />
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setFormData(prev => ({
                                                            ...prev,
                                                            gallery: prev.gallery?.filter((_, i) => i !== index) || []
                                                        }));
                                                    }}
                                                    className="remove-image-btn"
                                                    style={{ position: 'absolute', top: '5px', right: '5px' }}
                                                    disabled={isSubmitting}
                                                >
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>

                    {/* FAQs Section - Used in: FAQ Section Modern */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('faqs')}
                            className="section-header"
                        >
                            <span>FAQs (Used in: FAQ Section - Accordion list on right side)</span>
                            {expandedSections.faqs ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.faqs && (
                            <div className="section-content">
                                {formData.faqs?.map((faq, index) => (
                                    <div key={index} style={{ marginBottom: '15px', padding: '15px', background: '#f9f9f9', borderRadius: '5px' }}>
                                        <div className="form-group">
                                            <label>Question</label>
                                            <input
                                                type="text"
                                                value={faq.q}
                                                onChange={(e) => updateFAQ(index, 'q', e.target.value)}
                                                placeholder="Is it Safe?"
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label>Answer</label>
                                            <textarea
                                                value={faq.a}
                                                onChange={(e) => updateFAQ(index, 'a', e.target.value)}
                                                placeholder="The wooden boat is a fifty plus feet motorised boat..."
                                                rows={3}
                                                disabled={isSubmitting}
                                            />
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => removeFAQ(index)}
                                            className="btn btn-danger"
                                            disabled={isSubmitting}
                                        >
                                            <Trash2 size={16} />
                                            Remove FAQ
                                        </button>
                                    </div>
                                ))}
                                <button
                                    type="button"
                                    onClick={addFAQ}
                                    className="btn btn-secondary"
                                    disabled={isSubmitting}
                                >
                                    <Plus size={16} />
                                    Add FAQ
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Expedition Briefing Section - Used in: FAQ Section (Left side info card) */}
                    <div className="form-section">
                        <button
                            type="button"
                            onClick={() => toggleSection('briefing')}
                            className="section-header"
                        >
                            <span>The Expedition Briefing (Used in: FAQ Section - Left side briefing info card)</span>
                            {expandedSections.briefing ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
                        </button>
                        {expandedSections.briefing && (
                            <div className="section-content">
                                <div className="form-group">
                                    <label htmlFor="expeditionBriefing">Expedition Briefing Content</label>
                                    <textarea
                                        id="expeditionBriefing"
                                        name="expeditionBriefing"
                                        value={formData.expeditionBriefing || ''}
                                        onChange={handleInputChange}
                                        placeholder="Enter the expedition briefing as simple text..."
                                        rows={8}
                                        disabled={isSubmitting}
                                    />
                                </div>
                            </div>
                        )}
                    </div>

                    <div className="form-actions">
                        <Link to="/admin/itineraries" className="btn btn-secondary">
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
                                    {isUploading ? 'Uploading Images...' : 'Creating Itinerary...'}
                                </>
                            ) : (
                                <>
                                    <Upload size={18} />
                                    Create Itinerary
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ItineraryUpload;
