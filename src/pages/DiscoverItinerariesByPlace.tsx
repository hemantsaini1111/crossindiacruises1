import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
// import {
//     MapPin, ArrowRight, ArrowDown, Search, Calendar, Clock, Users, CheckCircle2, SlidersHorizontal, Grid3x3, List, Loader2, X
// } from 'lucide-react';
import {
    MapPin, ArrowRight, ArrowDown, Search, Calendar, Clock, CheckCircle2, SlidersHorizontal, Grid3x3, List, Loader2, X
} from 'lucide-react';
import { useItinerariesList } from '../hooks/useItineraries';
import { useItineraryRatingsMap } from '../hooks/useItineraryRatingsMap';
import { getDisplayRatingValue } from '../utils/itineraryRating';
import ItineraryRatingBar from '../components/ItineraryRatingBar';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { SEO_KEYWORDS } from '../config/seoKeywords';
import { useAuth } from '../context/AuthContext';
import { sailpassService } from '../services/sailpassService';
import type { SailPassMembership } from '../types/sailpass';
import './DiscoverItinerariesByPlace.css';

type SortOption = 'price-low' | 'price-high' | 'duration-low' | 'duration-high' | 'name';
type ViewMode = 'grid' | 'list';

const DiscoverItinerariesByPlace: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [membership, setMembership] = useState<SailPassMembership | null>(null);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        if (user?.id) {
            sailpassService.getMembership(user.id).then(res => {
                if (res.data) setMembership(res.data);
            });
        }
    }, [user]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
    const [fromLocation, setFromLocation] = useState('');
    const [toLocation, setToLocation] = useState('');
    const [travelDate, setTravelDate] = useState('');
    // const [passengers, setPassengers] = useState(1);
    const [selectedCategory, setSelectedCategory] = useState<string>('All');
    const [priceRange, setPriceRange] = useState<[number, number]>([0, 1000000]);
    const [durationFilter, setDurationFilter] = useState<string>('All');
    const [sortBy, setSortBy] = useState<SortOption>('price-low');
    const [viewMode, setViewMode] = useState<ViewMode>('grid');
    const [showFromDropdown, setShowFromDropdown] = useState(false);
    const [showToDropdown, setShowToDropdown] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    // New state to manage accordion-style filter dropdowns:
    // 'category' | 'price' | 'duration' | null
    const [openDropdown, setOpenDropdown] = useState<string | null>('category');
    const resultsSectionRef = useRef<HTMLDivElement>(null);
    const [isMobile, setIsMobile] = useState(false);
    // Filter starts closed on mobile, open on desktop
    const [isFilterOpen, setIsFilterOpen] = useState(() => {
        if (typeof window !== 'undefined') {
            return window.innerWidth > 768;
        }
        return true;
    });

    const { items: itineraries, loading: itinerariesLoading, error: itinerariesError, refetch: refetchItineraries } = useItinerariesList();

    // Detect mobile screen size and force grid view on mobile
    useEffect(() => {
        const checkMobile = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            // Force grid view on mobile if currently in list view
            if (mobile && viewMode === 'list') {
                setViewMode('grid');
            }
        };
        checkMobile();
        window.addEventListener('resize', checkMobile);
        return () => window.removeEventListener('resize', checkMobile);
    }, [viewMode]);

    // Get unique locations and categories
    const locations = useMemo(() => {
        const locs = new Set<string>();
        itineraries.forEach(it => {
            if (it.startPoint) locs.add(it.startPoint);
            if (it.endPoint) locs.add(it.endPoint);
            if (it.location) locs.add(it.location);
        });
        return Array.from(locs).sort();
    }, [itineraries]);

    const filteredFromLocations = useMemo(() => {
        if (!fromLocation) return locations;
        return locations.filter(loc => loc.toLowerCase().includes(fromLocation.toLowerCase()));
    }, [fromLocation, locations]);

    const filteredToLocations = useMemo(() => {
        if (!toLocation) return locations;
        return locations.filter(loc => loc.toLowerCase().includes(toLocation.toLowerCase()));
    }, [toLocation, locations]);

    // Handle click outside to close dropdowns
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as HTMLElement;
            if (!target.closest('.search-field')) {
                setShowFromDropdown(false);
                setShowToDropdown(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const categories = useMemo(() => {
        const cats = new Set(itineraries.map(it => it.category));
        return ['All', ...Array.from(cats)].sort();
    }, [itineraries]);

    const durations = useMemo(() => {
        const durs = new Set(itineraries.map(it => it.duration).filter(Boolean));
        return ['All', ...Array.from(durs)].sort();
    }, [itineraries]);

    // Filter and sort itineraries
    const filteredAndSortedItineraries = useMemo(() => {
        let filtered = [...itineraries];

        // Search query filter
        if (searchQuery.trim()) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter((it) =>
                it.name.toLowerCase().includes(query) ||
                it.fullDescription.toLowerCase().includes(query) ||
                it.tag.toLowerCase().includes(query)
            );
        }

        // From location filter
        if (fromLocation) {
            filtered = filtered.filter((it) =>
                (it.startPoint && it.startPoint.toLowerCase().includes(fromLocation.toLowerCase())) ||
                (it.location && it.location.toLowerCase().includes(fromLocation.toLowerCase()))
            );
        }

        // To location filter
        if (toLocation) {
            filtered = filtered.filter((it) =>
                it.endPoint && it.endPoint.toLowerCase().includes(toLocation.toLowerCase())
            );
        }

        // Category filter
        if (selectedCategory !== 'All') {
            filtered = filtered.filter((it) => it.category === selectedCategory);
        }

        // Price filter
        filtered = filtered.filter((it) => {
            const priceStr = (it.price || '').replace(/[₹,]/g, '').trim();
            const price = parseInt(priceStr) || 0;
            return price >= priceRange[0] && price <= priceRange[1];
        });

        // Duration filter
        if (durationFilter !== 'All') {
            filtered = filtered.filter((it) => it.duration === durationFilter);
        }


        // Sort
        filtered.sort((a, b) => {
            switch (sortBy) {
                case 'price-low': {
                    const priceA = parseInt(a.price.replace(/[₹,]/g, '')) || 0;
                    const priceB = parseInt(b.price.replace(/[₹,]/g, '')) || 0;
                    return priceA - priceB;
                }
                case 'price-high': {
                    const priceA = parseInt(a.price.replace(/[₹,]/g, '')) || 0;
                    const priceB = parseInt(b.price.replace(/[₹,]/g, '')) || 0;
                    return priceB - priceA;
                }
                case 'duration-low':
                    return (a.duration || '').localeCompare(b.duration || '');
                case 'duration-high':
                    return (b.duration || '').localeCompare(a.duration || '');
                case 'name':
                default:
                    return a.name.localeCompare(b.name);
            }
        });

        return filtered;
    }, [itineraries, searchQuery, fromLocation, toLocation, selectedCategory, priceRange, durationFilter, sortBy]);

    const { ratingsBySlug } = useItineraryRatingsMap(
        filteredAndSortedItineraries.map((i) => i.slug)
    );

    const handleQuickBook = (itinerarySlug: string, e: React.MouseEvent) => {
        e.preventDefault();
        navigate(`/booking/${itinerarySlug}`);
    };

    // Render filter content (shared between desktop and mobile)
    const renderFilterContent = () => (
        <>
            <div className="filter-section">
                <button
                    className="filter-section-title filter-dropdown-btn"
                    onClick={() => setOpenDropdown(openDropdown === 'category' ? null : 'category')}
                >
                    <span>Category</span>
                    <svg
                        className={`dropdown-chevron ${openDropdown === 'category' ? 'open' : ''}`}
                        width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    >
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
                <AnimatePresence>
                    {openDropdown === 'category' && (
                        <motion.div
                            className="filter-dropdown-content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="filter-options-list">
                                {categories.map((cat) => (
                                    <label key={cat} className="filter-checkbox">
                                        <input
                                            type="radio"
                                            name="category"
                                            value={cat}
                                            checked={selectedCategory === cat}
                                            onChange={(e) => setSelectedCategory(e.target.value)}
                                        />
                                        <span className="checkbox-label">{cat}</span>
                                        <span className="filter-count">
                                            {cat === 'All'
                                                ? itineraries.length
                                                : itineraries.filter(it => it.category === cat).length}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="filter-section">
                <button
                    className="filter-section-title filter-dropdown-btn"
                    onClick={() => setOpenDropdown(openDropdown === 'price' ? null : 'price')}
                >
                    <span>Price Range <span className="price-range-display">₹{priceRange[0].toLocaleString()} - ₹{priceRange[1].toLocaleString()}</span></span>
                    <svg
                        className={`dropdown-chevron ${openDropdown === 'price' ? 'open' : ''}`}
                        width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    >
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
                <AnimatePresence>
                    {openDropdown === 'price' && (
                        <motion.div
                            className="filter-dropdown-content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="price-slider-container">
                                <div
                                    className="slider-track"
                                    style={{
                                        left: `${(priceRange[0] / 1000000) * 100}%`,
                                        width: `${((priceRange[1] - priceRange[0]) / 1000000) * 100}%`
                                    }}
                                ></div>
                                <input
                                    type="range"
                                    min="0"
                                    max="1000000"
                                    step="1000"
                                    value={priceRange[0]}
                                    onChange={(e) => {
                                        const val = Math.min(parseInt(e.target.value), priceRange[1] - 1000);
                                        setPriceRange([val, priceRange[1]]);
                                    }}
                                    className="price-range-slider slider-min"
                                />
                                <input
                                    type="range"
                                    min="0"
                                    max="1000000"
                                    step="1000"
                                    value={priceRange[1]}
                                    onChange={(e) => {
                                        const val = Math.max(parseInt(e.target.value), priceRange[0] + 1000);
                                        setPriceRange([priceRange[0], val]);
                                    }}
                                    className="price-range-slider slider-max"
                                />
                            </div>
                            <div className="price-numeric-inputs">
                                <div className="price-input-wrapper">
                                    <span className="input-prefix">₹</span>
                                    <input
                                        type="number"
                                        value={priceRange[0]}
                                        onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                                        placeholder="Min"
                                        className="price-number-input"
                                    />
                                </div>
                                <span className="input-divider">to</span>
                                <div className="price-input-wrapper">
                                    <span className="input-prefix">₹</span>
                                    <input
                                        type="number"
                                        value={priceRange[1]}
                                        onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value) || 1000000])}
                                        placeholder="Max"
                                        className="price-number-input"
                                    />
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            <div className="filter-section">
                <button
                    className="filter-section-title filter-dropdown-btn"
                    onClick={() => setOpenDropdown(openDropdown === 'duration' ? null : 'duration')}
                >
                    <span>Duration</span>
                    <svg
                        className={`dropdown-chevron ${openDropdown === 'duration' ? 'open' : ''}`}
                        width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                    >
                        <polyline points="6 9 12 15 18 9"></polyline>
                    </svg>
                </button>
                <AnimatePresence>
                    {openDropdown === 'duration' && (
                        <motion.div
                            className="filter-dropdown-content"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.2 }}
                        >
                            <div className="filter-options-list">
                                {durations.map((dur) => (
                                    <label key={dur} className="filter-checkbox">
                                        <input
                                            type="radio"
                                            name="duration"
                                            value={dur}
                                            checked={durationFilter === dur}
                                            onChange={(e) => setDurationFilter(e.target.value)}
                                        />
                                        <span className="checkbox-label">{dur}</span>
                                        <span className="filter-count">
                                            {dur === 'All'
                                                ? itineraries.length
                                                : itineraries.filter(it => it.duration === dur).length}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

        </>
    );

    const clearAllFilters = () => {
        setSearchQuery('');
        setFromLocation('');
        setToLocation('');
        setTravelDate('');
        // setPassengers(1);
        setSelectedCategory('All');
        setPriceRange([0, 1000000]);
        setDurationFilter('All');
    };

    const activeFiltersCount = useMemo(() => {
        let count = 0;
        if (searchQuery.trim()) count++;
        if (fromLocation) count++;
        if (toLocation) count++;
        if (selectedCategory !== 'All') count++;
        if (priceRange[0] > 0 || priceRange[1] < 1000000) count++;
        if (durationFilter !== 'All') count++;
        return count;
    }, [searchQuery, fromLocation, toLocation, selectedCategory, priceRange, durationFilter]);

    const getTomorrowDate = () => {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    };

    const isFormValid = useMemo(() => {
        return fromLocation.trim() !== '' &&
            toLocation.trim() !== '' &&
            travelDate !== '';
    }, [fromLocation, toLocation, travelDate]);

    const handleSearch = () => {
        // Validate form before searching
        if (!isFormValid) {
            return;
        }

        setIsSearching(true);

        // Simulate loading
        setTimeout(() => {
            setIsSearching(false);
            // Scroll to results
            if (resultsSectionRef.current) {
                resultsSectionRef.current.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }, 1200);
    };

    return (
        <div className="discover-by-place-page">
            <SEO
                title="Book Cruise Itineraries - Search & Compare Travel Packages | CrossIndia Cruises"
                description="Search, compare, and book cruise itineraries across India. Filters by location, category, price, and duration. Verified schedules and transparent pricing."
                keywords={`cruise itineraries india, cruise packages, cruise booking, ${SEO_KEYWORDS.itinerariesListing.primary}`}
                url="/browse"
            />
            <TopBar />
            <Navbar />

            {/* Hero Search Bar - IRCTC Style */}
            <section className="discover-hero-search">
                <div className="discover-container">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="hero-search-content"
                    >
                        <h1 className="hero-search-title">Search & Book Your Perfect Trip</h1>
                        <div className="search-form-container">
                            <div className="search-form-grid">
                                <div className="search-field">
                                    <label className="search-label">
                                        <MapPin size={16} />
                                        From
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Select departure location"
                                        value={fromLocation}
                                        onChange={(e) => {
                                            setFromLocation(e.target.value);
                                            setShowFromDropdown(true);
                                        }}
                                        onFocus={() => setShowFromDropdown(true)}
                                        className="search-input"
                                    />
                                    <AnimatePresence>
                                        {showFromDropdown && (
                                            <div className="location-dropdown">
                                                {filteredFromLocations.length > 0 ? (
                                                    filteredFromLocations.map((loc, idx) => (
                                                        <button
                                                            key={loc}
                                                            className="dropdown-item"
                                                            onClick={() => {
                                                                setFromLocation(loc);
                                                                setShowFromDropdown(false);
                                                            }}
                                                        >
                                                            <div className="item-main">
                                                                <div className="item-icon-circle">
                                                                    <MapPin size={18} />
                                                                </div>
                                                                <div className="item-content">
                                                                    <span className="item-name">{loc}</span>
                                                                    <span className="item-sub">Departure Port</span>
                                                                </div>
                                                            </div>
                                                            {idx < 2 && <span className="item-badge">Popular</span>}
                                                        </button>
                                                    ))
                                                ) : (
                                                    <div className="no-options">
                                                        <Search size={32} />
                                                        <span>No locations found</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <div className="search-field">
                                    <label className="search-label">
                                        <MapPin size={16} />
                                        To
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Select destination"
                                        value={toLocation}
                                        onChange={(e) => {
                                            setToLocation(e.target.value);
                                            setShowToDropdown(true);
                                        }}
                                        onFocus={() => setShowToDropdown(true)}
                                        className="search-input"
                                    />
                                    <AnimatePresence>
                                        {showToDropdown && (
                                            <div className="location-dropdown">
                                                {filteredToLocations.length > 0 ? (
                                                    filteredToLocations.map((loc, idx) => (
                                                        <button
                                                            key={loc}
                                                            className="dropdown-item"
                                                            onClick={() => {
                                                                setToLocation(loc);
                                                                setShowToDropdown(false);
                                                            }}
                                                        >
                                                            <div className="item-main">
                                                                <div className="item-icon-circle">
                                                                    <MapPin size={18} />
                                                                </div>
                                                                <div className="item-content">
                                                                    <span className="item-name">{loc}</span>
                                                                    <span className="item-sub">Arrival Port</span>
                                                                </div>
                                                            </div>
                                                            {idx < 2 && <span className="item-badge">Top Pick</span>}
                                                        </button>
                                                    ))
                                                ) : (
                                                    <div className="no-options">
                                                        <Search size={32} />
                                                        <span>No locations found</span>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </AnimatePresence>
                                </div>

                                <div className="search-field">
                                    <label className="search-label">
                                        <Calendar size={16} />
                                        Travel Date
                                    </label>
                                    <input
                                        type="date"
                                        value={travelDate}
                                        onChange={(e) => setTravelDate(e.target.value)}
                                        min={getTomorrowDate()}
                                        className="search-input"
                                    />
                                </div>

                                {/* <div className="search-field">
                                    <label className="search-label">
                                        <Users size={16} />
                                        Passengers
                                    </label>
                                    <select
                                        value={passengers}
                                        onChange={(e) => setPassengers(parseInt(e.target.value))}
                                        className="search-input"
                                    >
                                        {[1, 2, 3, 4, 5, 6, 7, 8].map(num => (
                                            <option key={num} value={num}>{num} {num === 1 ? 'Passenger' : 'Passengers'}</option>
                                        ))}
                                    </select>
                                </div> */}

                                <div className="search-field search-field-full">
                                    <label className="search-label">
                                        <Search size={16} />
                                        Search Itineraries
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Search by name, description, or keyword..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="search-input"
                                    />
                                </div>
                            </div>
                            <button
                                className={`search-submit-btn ${isSearching ? 'loading' : ''} ${!isFormValid ? 'disabled' : ''}`}
                                type="button"
                                onClick={handleSearch}
                                disabled={isSearching || !isFormValid}
                            >
                                {isSearching ? (
                                    <>
                                        <Loader2 size={20} className="spinner" />
                                        Finding Best Options...
                                    </>
                                ) : (
                                    <>
                                        <Search size={20} />
                                        Search Packages
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Main Content Area */}
            <section className="discover-main-content" ref={resultsSectionRef}>
                <div className="discover-container">
                    <div className="content-layout">
                        {/* Mobile Filter Backdrop */}
                        <AnimatePresence>
                            {isFilterOpen && isMobile && (
                                <motion.div
                                    className="filter-backdrop"
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.3 }}
                                    onClick={() => setIsFilterOpen(false)}
                                />
                            )}
                        </AnimatePresence>

                        {/* Sidebar Filters */}
                        {/* Desktop: Always visible, Mobile: Slide in from right */}
                        {!isMobile ? (
                            <aside className="filters-sidebar">
                                <div style={{ width: '330px' }}>
                                    <div className="sidebar-header">
                                        <h3 className="sidebar-title">
                                            <SlidersHorizontal size={20} />
                                            Filters
                                        </h3>
                                        {activeFiltersCount > 0 && (
                                            <button onClick={clearAllFilters} className="clear-filters-link" type="button">
                                                Clear All ({activeFiltersCount})
                                            </button>
                                        )}
                                    </div>
                                    {renderFilterContent()}
                                </div>
                            </aside>
                        ) : (
                            <AnimatePresence>
                                {isFilterOpen && (
                                    <motion.aside
                                        className="filters-sidebar"
                                        initial={{ opacity: 0, x: '100%' }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: '100%' }}
                                        transition={{ duration: 0.3 }}
                                    >
                                        <div style={{ width: '100%' }}>
                                            <div className="sidebar-header">
                                                <h3 className="sidebar-title">
                                                    <SlidersHorizontal size={20} />
                                                    Filters
                                                </h3>
                                                <div className="sidebar-header-actions">
                                                    {activeFiltersCount > 0 && (
                                                        <button onClick={clearAllFilters} className="clear-filters-link" type="button">
                                                            Clear All ({activeFiltersCount})
                                                        </button>
                                                    )}
                                                    <button
                                                        className="filter-close-btn"
                                                        onClick={() => setIsFilterOpen(false)}
                                                        type="button"
                                                        aria-label="Close filters"
                                                    >
                                                        <X size={20} />
                                                    </button>
                                                </div>
                                            </div>
                                            {renderFilterContent()}
                                        </div>
                                    </motion.aside>
                                )}
                            </AnimatePresence>
                        )}

                        {/* Results Area */}
                        <main className="results-main">
                            {/* Results Header */}
                            <div className="results-header">
                                <div className="results-info">
                                    <h2 className="results-count">
                                        {filteredAndSortedItineraries.length} {
                                            selectedCategory === 'All'
                                                ? (filteredAndSortedItineraries.length === 1 ? 'Package' : 'Packages')
                                                : (selectedCategory === 'Cruises'
                                                    ? (filteredAndSortedItineraries.length === 1 ? 'Cruise' : 'Cruises')
                                                    : selectedCategory)
                                        } Found
                                    </h2>
                                    {activeFiltersCount > 0 && (
                                        <span className="results-badge">Filtered</span>
                                    )}
                                </div>
                                <div className="results-controls">
                                    {isMobile && (
                                        <button
                                            className={`filter-toggle-btn ${isFilterOpen ? 'active' : ''}`}
                                            onClick={() => setIsFilterOpen(!isFilterOpen)}
                                            type="button"
                                            aria-label="Toggle Filters"
                                        >
                                            <SlidersHorizontal size={18} />
                                            Filters
                                            {activeFiltersCount > 0 && (
                                                <span className="filter-badge">{activeFiltersCount}</span>
                                            )}
                                        </button>
                                    )}
                                    {!isMobile && (
                                        <div className="sort-control">
                                            <label className="sort-label">Sort by:</label>
                                            <select
                                                value={sortBy}
                                                onChange={(e) => setSortBy(e.target.value as SortOption)}
                                                className="sort-select"
                                            >
                                                <option value="price-low">Price: Low to High</option>
                                                <option value="price-high">Price: High to Low</option>
                                                <option value="duration-low">Duration: Shortest</option>
                                                <option value="duration-high">Duration: Longest</option>
                                                <option value="name">Name: A to Z</option>
                                            </select>
                                        </div>
                                    )}
                                    <div className="view-toggle">
                                        <button
                                            className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
                                            onClick={() => setViewMode('grid')}
                                            type="button"
                                            aria-label="Grid view"
                                        >
                                            <Grid3x3 size={18} />
                                        </button>
                                        {!isMobile && (
                                            <button
                                                className={`view-btn ${viewMode === 'list' ? 'active' : ''}`}
                                                onClick={() => setViewMode('list')}
                                                type="button"
                                                aria-label="List view"
                                            >
                                                <List size={18} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                            {/* Sort control below header on mobile */}
                            {isMobile && (
                                <div className="mobile-sort-control">
                                    <label className="sort-label">Sort by:</label>
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value as SortOption)}
                                        className="sort-select"
                                    >
                                        <option value="price-low">Price: Low to High</option>
                                        <option value="price-high">Price: High to Low</option>
                                        <option value="duration-low">Duration: Shortest</option>
                                        <option value="duration-high">Duration: Longest</option>
                                        <option value="name">Name: A to Z</option>
                                    </select>
                                </div>
                            )}

                            {/* Results Grid/List */}
                            {itinerariesLoading ? (
                                <div className="no-results" style={{ flexDirection: 'column', gap: '1rem' }}>
                                    <Loader2 size={48} className="animate-spin" style={{ color: 'var(--teal-600, #0d9488)' }} />
                                    <p>Loading itineraries...</p>
                                </div>
                            ) : itinerariesError ? (
                                <div className="no-results" style={{ flexDirection: 'column', gap: '1rem', textAlign: 'center' }}>
                                    <h3>Could not load itineraries</h3>
                                    <p style={{ color: 'var(--slate-600)', maxWidth: '420px' }}>{itinerariesError}</p>
                                    <button
                                        type="button"
                                        onClick={() => refetchItineraries()}
                                        className="clear-filters-btn-large"
                                        style={{ marginTop: '0.5rem' }}
                                    >
                                        Try again
                                    </button>
                                </div>
                            ) : filteredAndSortedItineraries.length === 0 ? (
                                <div className="no-results">
                                    <Search size={64} className="no-results-icon" />
                                    <h3>No cruises found</h3>
                                    <p>Try adjusting your search criteria or filters</p>
                                    {activeFiltersCount > 0 && (
                                        <button onClick={clearAllFilters} className="clear-filters-btn-large">
                                            Clear All Filters
                                        </button>
                                    )}
                                </div>
                            ) : (
                                <div className={`results-${viewMode}`}>
                                    {filteredAndSortedItineraries.map((itinerary, index) => (
                                        <motion.div
                                            key={itinerary.slug}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.4, delay: index * 0.03 }}
                                            className={`cruise-card-${viewMode}`}
                                        >
                                            <div className="cruise-card-content">
                                                <div className="cruise-image-section">
                                                    <img src={itinerary.image} alt={itinerary.name} />
                                                    <div className="cruise-badges">
                                                        <span className="cruise-tag">{itinerary.tag}</span>
                                                    </div>
                                                    <span className="cruise-category">{itinerary.category}</span>
                                                </div>

                                                <div className="cruise-details-section">
                                                    <div className="cruise-header">
                                                        <h3 className="cruise-name">{itinerary.name}</h3>
                                                        <ItineraryRatingBar
                                                            className="cruise-card-rating-bar"
                                                            rating={getDisplayRatingValue(ratingsBySlug[itinerary.slug])}
                                                            reviewCount={ratingsBySlug[itinerary.slug]?.reviewCount ?? 0}
                                                            compact
                                                        />
                                                        <div className="cruise-features">
                                                            {itinerary.duration && (
                                                                <span className="feature-badge">
                                                                    <Clock size={12} />
                                                                    {itinerary.duration}
                                                                </span>
                                                            )}
                                                            <span className="feature-badge">
                                                                <CheckCircle2 size={12} />
                                                                Instant Booking
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="cruise-route">
                                                        <div className="route-point">
                                                            <MapPin size={14} />
                                                            <span>{itinerary.startPoint || itinerary.location}</span>
                                                        </div>
                                                        {isMobile ? (
                                                            <ArrowDown size={16} className="route-arrow" />
                                                        ) : (
                                                            <ArrowRight size={16} className="route-arrow" />
                                                        )}
                                                        <div className="route-point">
                                                            <MapPin size={14} />
                                                            <span>{itinerary.endPoint || itinerary.location}</span>
                                                        </div>
                                                    </div>

                                                    <p className="cruise-description">
                                                        {itinerary.fullDescription}
                                                    </p>

                                                    <div className="cruise-footer">
                                                        <div className="cruise-pricing">
                                                            <span className="price-label">Starting from</span>
                                                            <div className="price-main">
                                                                <span className="price-value">{itinerary.price}</span>
                                                                <span className="price-unit">per person</span>
                                                            </div>
                                                        </div>
                                                        <div className="cruise-actions">
                                                            <button
                                                                className={`book-now-btn ${membership?.tier === 'elite' ? 'elite-member' : ''}`}
                                                                onClick={(e) => handleQuickBook(itinerary.slug, e)}
                                                                type="button"
                                                            >
                                                                {membership?.tier === 'elite' ? 'Elite Booking' : 'Book Now'}
                                                            </button>
                                                            <Link to={itinerary.link} className="view-details-link">
                                                                View Details
                                                                <ArrowRight size={14} />
                                                            </Link>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            )}
                        </main>
                    </div>
                </div>
            </section>

            <div style={{ height: '100px' }}></div>
            <Footer />
        </div>
    );
};

export default DiscoverItinerariesByPlace;
