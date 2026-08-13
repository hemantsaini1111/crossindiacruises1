import React, { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MapPin, Clock, Compass, SlidersHorizontal, ArrowRight, Anchor } from 'lucide-react';
import { destinationDiscoveryData } from '../data/destinationDiscoveryData';
import { useItineraryRatingsMap } from '../hooks/useItineraryRatingsMap';
import { getDisplayRatingValue } from '../utils/itineraryRating';
import ItineraryRatingBar from '../components/ItineraryRatingBar';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import './DestinationDiscoveryPage.css';

// Site-wide assets
import heroBg from "../assets/about/banner-kerala-backwater-cruise.jpg";

const DestinationDiscoveryPage: React.FC = () => {
    const [searchTerm, setSearchTerm] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [selectedState, setSelectedState] = useState('All');
    const [selectedType, setSelectedType] = useState('All');
    const [maxPrice, setMaxPrice] = useState(60000);
    const [isFilterOpen, setIsFilterOpen] = useState(false);

    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Debounce Search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const states = useMemo(() => {
        const uniqueStates = new Set(destinationDiscoveryData.map(d => d.state));
        return ['All', ...Array.from(uniqueStates)];
    }, []);

    const filteredCruises = useMemo(() => {
        return destinationDiscoveryData.filter(cruise => {
            const matchesSearch = cruise.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
                cruise.city.toLowerCase().includes(debouncedSearch.toLowerCase());
            const matchesState = selectedState === 'All' || cruise.state === selectedState;
            const matchesType = selectedType === 'All' || cruise.regionType === selectedType;
            const matchesPrice = cruise.priceValue <= maxPrice;

            return matchesSearch && matchesState && matchesType && matchesPrice;
        });
    }, [debouncedSearch, selectedState, selectedType, maxPrice]);

    const { ratingsBySlug } = useItineraryRatingsMap(
        filteredCruises.map((c) => c.itineraryId)
    );

    const resetFilters = () => {
        setSearchTerm('');
        setSelectedState('All');
        setSelectedType('All');
        setMaxPrice(60000);
    };

    return (
        <div className="dd-studio-root-v3">
            <SEO
                title="Explore Destinations - Premium Cruise Destinations | CrossIndia Cruises"
                description="Discover cruise destinations in India. Coastal experiences, Kerala backwaters, Ganges river heritage, Brahmaputra wildlife, Sundarbans, Andaman, Lakshadweep and more. Destination guides and booking."
                keywords="cruise destinations india, explore cruise destinations, mumbai to goa destinations, kerala backwater destinations, ganges river destinations, brahmaputra destinations, sundarban destinations, andaman destinations, lakshadweep destinations, premium cruise destinations, heritage cruise destinations, coastal cruise destinations, river cruise destinations"
                url="/explore-destinations"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Explore Destinations', url: '/explore-destinations' }
                ]}
                isCollectionPage={true}
                items={destinationDiscoveryData.map(dest => ({
                    name: dest.name,
                    url: `/destination/${dest.id}`,
                    image: dest.image,
                    description: `${dest.name} - ${dest.city}, ${dest.state}`
                }))}
                aggregateOffer={{
                    lowPrice: '3000',
                    highPrice: '60000',
                    priceCurrency: 'INR',
                    offerCount: destinationDiscoveryData.length
                }}
            />
            <TopBar />
            <Navbar />

            {/* MAJESTIC PANORAMIC HERO */}
            <header className="dd-anthology-header">
                <div className="anthology-bg-layer">
                    <img src={heroBg} alt="Royal Voyages" />
                    <div className="anthology-overlay-gradient" />
                </div>

                <div className="anthology-header-inner">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                        <div className="anthology-hero-badge">
                            <Anchor size={12} />
                            <span>VOYAGE_INVENTORY_V4</span>
                        </div>

                        <h1 className="anthology-title">
                            The <i>Sovereign</i> Discovery
                        </h1>

                        <div className="anthology-hero-meta">
                            <div className="meta-item">
                                <span className="m-label">ESTABLISHED</span>
                                <span className="m-val">2016_ARCHIVE</span>
                            </div>
                            <div className="meta-sep" />
                            <div className="meta-item">
                                <span className="m-label">COLLECTION</span>
                                <span className="m-val">SIGNATURE_ROYAL</span>
                            </div>
                        </div>

                        <p className="anthology-desc">
                            Venture through the majestic soul of India. A deconstructed archive of
                            elite river voyages and coastal expeditions, mapped for the modern voyager.
                        </p>

                        <div className="anthology-toolbar-floating">
                            <div className="toolbar-search">
                                <Search size={20} color="#c5a059" />
                                <input
                                    type="text"
                                    placeholder="Search by river, city or state..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                            <button
                                className={`toolbar-filter-btn`}
                                onClick={() => setIsFilterOpen(!isFilterOpen)}
                            >
                                <SlidersHorizontal size={14} />
                                {isFilterOpen ? 'CLOSE_INDEX' : 'REFINE_SEARCH'}
                            </button>
                        </div>
                    </motion.div>
                </div>
            </header>

            {/* PREFINED FILTER DRAWER */}
            <AnimatePresence>
                {isFilterOpen && (
                    <motion.div
                        className="studio-refine-drawer-v3"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.6, ease: [0.19, 1, 0.22, 1] }}
                    >
                        <div className="drawer-inner-v3">
                            <div className="drawer-grid-v3">
                                <div className="drawer-col-v3">
                                    <label>Regions</label>
                                    <div className="drawer-pills-v3">
                                        {states.map(state => (
                                            <button
                                                key={state}
                                                className={selectedState === state ? 'active' : ''}
                                                onClick={() => setSelectedState(state)}
                                            >
                                                {state}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="drawer-col-v3">
                                    <label>Experience Type</label>
                                    <div className="drawer-pills-v3">
                                        {['All', 'River', 'Coast', 'Island'].map(type => (
                                            <button
                                                key={type}
                                                className={selectedType === type ? 'active' : ''}
                                                onClick={() => setSelectedType(type)}
                                            >
                                                {type}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                                <div className="drawer-col-v3">
                                    <label>Maximum Fair : ₹{(maxPrice / 1000).toFixed(0)}K</label>
                                    <input
                                        type="range"
                                        min="1000"
                                        max="60000"
                                        step="1000"
                                        value={maxPrice}
                                        onChange={(e) => setMaxPrice(parseInt(e.target.value))}
                                        className="studio-range-v3"
                                    />
                                    <div className="drawer-actions-v3" style={{ marginTop: '20px' }}>
                                        <button className="reset-studio-v3" onClick={resetFilters} style={{ background: 'none', border: 'none', color: '#c5a059', cursor: 'pointer', textDecoration: 'underline', fontSize: '0.75rem', fontWeight: 600 }}>Reset to Default</button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <main className="dd-exhibit-v5">
                <div className="exhibit-meta-bar">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <Anchor size={12} />
                        <span>Available Expeditions</span>
                    </div>
                    <span>{filteredCruises.length} Records Found</span>
                </div>

                <div className="exhibit-grid-v5">
                    {filteredCruises.length > 0 ? (
                        filteredCruises.map((cruise, idx) => (
                            <div
                                key={cruise.id}
                                className="exhibit-item-v5"
                            >
                                <Link to={`/itinerary/${cruise.itineraryId}`} className="exhibit-card-v5">
                                    <div className="card-visual-v5">
                                        <div className="visual-serial">Voyage #{idx + 1}</div>
                                        <div className="arch-portal-v5">
                                            <img src={cruise.image} alt={cruise.name} loading="lazy" />
                                        </div>
                                    </div>

                                    <div className="card-body-v5">
                                        <div className="body-top-v5">
                                            <span><MapPin size={12} style={{ marginRight: '4px' }} /> {cruise.city}</span>
                                            <span style={{ color: '#ccc' }}>|</span>
                                            <span><Clock size={12} style={{ marginRight: '4px' }} /> {cruise.duration}</span>
                                        </div>
                                        <h3 className="card-title-v5">{cruise.name}</h3>
                                        <ItineraryRatingBar
                                            className="dd-card-rating-bar"
                                            rating={getDisplayRatingValue(ratingsBySlug[cruise.itineraryId])}
                                            reviewCount={ratingsBySlug[cruise.itineraryId]?.reviewCount ?? 0}
                                            compact
                                        />

                                        <div className="card-footer-v5">
                                            <div className="footer-fare-v5">
                                                <span className="f-label">Starting from</span>
                                                <span className="f-val">{cruise.price}</span>
                                            </div>
                                            <div className="footer-action-v5">
                                                View Itinerary <ArrowRight size={14} />
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            </div>
                        ))
                    ) : (
                        <div className="exhibit-empty-v5" style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '100px 0' }}>
                            <Compass size={60} color="#c5a059" strokeWidth={1} style={{ marginBottom: '20px' }} />
                            <h3 style={{ fontFamily: 'Playfair Display', fontSize: '2.5rem', marginBottom: '15px' }}>Archive Not Found</h3>
                            <p style={{ color: '#888', maxWidth: '400px', margin: '0 auto 30px' }}>Our archives show no voyages matching your current criteria. Please broaden your search.</p>
                            <button onClick={resetFilters} style={{ background: '#1a1a1a', color: '#fff', border: 'none', padding: '15px 40px', cursor: 'pointer', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.1em' }}>Reset Archive</button>
                        </div>
                    )}
                </div>
            </main>
            <div style={{ height: '100px' }}></div>
            <Footer />
        </div>
    );
};

export default DestinationDiscoveryPage;
