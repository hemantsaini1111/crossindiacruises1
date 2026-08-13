import React, { useEffect, useState, useMemo } from 'react';
import { Clock, ArrowRight, MapPin, MoveRight, Loader2 } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, type Variants, AnimatePresence } from 'framer-motion';
import { useItinerariesList } from '../hooks/useItineraries';
import { useItineraryRatingsMap } from '../hooks/useItineraryRatingsMap';
import { getDisplayRatingValue } from '../utils/itineraryRating';
import ItineraryRatingBar from '../components/ItineraryRatingBar';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { SEO_KEYWORDS } from '../config/seoKeywords';
import heroBg from '../assets/Sunderban Adventure Boat Tour - South Sea Route/sunderbans_tiger.jpg';
import heroBg2 from '../assets/Sunderban Adventure Boat Tour - South Sea Route/S6.jpg';
import sketchShip from '../assets/shipsketch_footer.png';
import sketchAnchor from '../assets/sketchdesign/ankorimage.png';

// Import Page CSS
import './AllItineraries.css';

const AllItineraries: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [searchQuery, setSearchQuery] = useState("");
    const { items: itinerariesFromApi, loading, error } = useItinerariesList();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const search = params.get('search') || "";
        setSearchQuery(search);
    }, [location.search]);

    const filteredItineraries = useMemo(() => {
        return itinerariesFromApi.filter(item => {
            if (!searchQuery) return true;
            const query = searchQuery.toLowerCase();
            return (
                item.name.toLowerCase().includes(query) ||
                item.fullDescription.toLowerCase().includes(query) ||
                (item.location && item.location.toLowerCase().includes(query)) ||
                item.tag.toLowerCase().includes(query) ||
                item.startPoint.toLowerCase().includes(query) ||
                item.endPoint.toLowerCase().includes(query)
            );
        });
    }, [searchQuery, itinerariesFromApi]);

    const { ratingsBySlug } = useItineraryRatingsMap(
        filteredItineraries.map((it) => it.slug)
    );

    const clearSearch = () => {
        navigate('/all-itineraries');
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Hero Background Animation State
    const images = [heroBg, heroBg2];
    const [currentImage, setCurrentImage] = useState(0);

    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentImage((prev) => (prev + 1) % images.length);
        }, 2000);
        return () => clearInterval(timer);
    }, []);

    // Staggered animation for grid items
    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: 0.15 }
        }
    };

    const cardVariants: Variants = {
        hidden: { opacity: 0, y: 50 },
        show: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.8,
                ease: [0.22, 1, 0.36, 1]
            }
        }
    };

    return (
        <div className="all-itineraries-page">
            <SEO
                title="Cruise Itineraries India - Browse & Book Cruise Packages | CrossIndia Cruises"
                description="Browse and book cruise itineraries in India. Sundarban, Andaman, Kerala backwaters, Ganges, Brahmaputra and more. Schedules, inclusions and PNR-confirmed booking."
                keywords={`cruise itineraries india, cruise packages, sundarban cruise, andaman cruise, kerala backwater, river cruise, ${SEO_KEYWORDS.itinerariesListing.primary}`}
                url="/all-itineraries"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Itineraries', url: '/all-itineraries' }
                ]}
                isCollectionPage={true}
                items={(itinerariesFromApi || []).map(it => ({
                    name: it.name,
                    url: `/itinerary/${it.slug}`,
                    image: it.image,
                    description: it.fullDescription || `Complete cruise itinerary for ${it.name}`
                }))}
                aggregateOffer={itinerariesFromApi.length > 0 ? {
                    lowPrice: '4100',
                    highPrice: '22000',
                    priceCurrency: 'INR',
                    offerCount: itinerariesFromApi.length
                } : undefined}
            />
            <TopBar />
            <Navbar />

            {/* --- HERO SECTION --- */}
            <div className="all-itineraries-hero">
                <div className="hero-bg-wrapper">
                    <AnimatePresence mode="popLayout">
                        <motion.img
                            key={currentImage}
                            src={images[currentImage]}
                            alt="Itineraries Hero"
                            className="hero-bg-img"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            transition={{ duration: 1.5 }}
                        />
                    </AnimatePresence>
                    <div className="hero-overlay" />
                </div>
                <div className="hero-content">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.2 }}
                    >
                        <span className="hero-badge">Curated Journeys</span>
                        <h1>Exclusive Cruises Itineraries</h1>
                        <p>
                            Discover the meticulously planned voyages that define premium discovery and adventure.
                            Choose your perfect path through the diverse landscapes of India.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* --- INTRO SECTION --- */}
            <section className="itineraries-intro-section">
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                    viewport={{ once: true }}
                >
                    {searchQuery ? (
                        <div className="search-status-bar">
                            <p className="intro-quote">
                                Showing results for "{searchQuery}"
                            </p>
                            <button onClick={clearSearch} className="clear-search-btn">
                                Clear Search
                            </button>
                        </div>
                    ) : (
                        <p className="intro-quote">
                            "Adventure is worthwhile in itself."
                        </p>
                    )}
                    <div className="intro-divider"></div>
                </motion.div>
            </section>

            {/* --- PREMIUM GRID --- */}
            <div className="relative">
                {/* Decorative Background Sketches */}
                <img src={sketchShip} className="ai-sketch-ship" alt="" aria-hidden="true" />
                <img src={sketchAnchor} className="ai-sketch-anchor" alt="" aria-hidden="true" />

                <motion.div
                    className="all-itineraries-grid-container"
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                >
                    {loading ? (
                        <div className="col-span-full flex justify-center py-20">
                            <Loader2 size={40} className="animate-spin" style={{ color: 'var(--teal-600, #0d9488)' }} />
                        </div>
                    ) : error ? (
                        <div className="no-results-container col-span-full py-20 text-center">
                            <p className="text-gray-500">{error}</p>
                        </div>
                    ) : filteredItineraries.length > 0 ? (
                        filteredItineraries.map((item) => (
                            <Link
                                key={item.slug}
                                to={item.link}
                                className="premium-itinerary-card-link"
                            >
                                <motion.article
                                    className="premium-itinerary-card"
                                    variants={cardVariants}
                                    whileHover={{ y: -8 }}
                                >
                                    {/* Image Block */}
                                    <div className="premium-card-image-wrap">
                                        <img
                                            src={item.image}
                                            alt={`${item.name}`}
                                            className="premium-card-image"
                                            loading="lazy"
                                        />
                                        <div className="premium-duration-badge">
                                            <Clock size={12} />
                                            <span>{item.duration}</span>
                                        </div>
                                    </div>

                                    {/* Content Block */}
                                    <div className="premium-card-content">
                                        <header className="premium-card-header">
                                            <h3 className="premium-card-title">{item.name}</h3>
                                            <ItineraryRatingBar
                                                className="premium-card-rating-bar"
                                                rating={getDisplayRatingValue(ratingsBySlug[item.slug])}
                                                reviewCount={ratingsBySlug[item.slug]?.reviewCount ?? 0}
                                                compact
                                            />
                                        </header>

                                        {/* Visual Journey Line */}
                                        <div className="premium-journey-visual">
                                            <MapPin size={14} className="text-teal-600" />
                                            <span className="journey-text">{item.startPoint}</span>
                                            <MoveRight size={14} className="text-teal-600" />
                                            <span className="journey-text">{item.endPoint}</span>
                                        </div>

                                        {/* Category Tag */}
                                        <div className="premium-card-categories">
                                            <span className="category-pill">{item.tag}</span>
                                        </div>

                                        {/* Footer */}
                                        <footer className="premium-card-footer">
                                            <div className="price-block">
                                                <span>Starting From</span>
                                                <span className="price-block-value">{item.price}</span>
                                            </div>
                                            <div className="explore-btn-icon">
                                                <ArrowRight size={18} />
                                            </div>
                                        </footer>
                                    </div>
                                </motion.article>
                            </Link>
                        ))
                    ) : (
                        <div className="no-results-container col-span-full py-20 text-center">
                            <h2 className="text-2xl font-serif text-charcoal">No itineraries found</h2>
                            <p className="text-gray-500 mt-2">Try searching for something else like "Sundarbans" or "History".</p>
                            <button onClick={clearSearch} className="mt-6 px-8 py-3 bg-teal-600 text-white rounded-full uppercase tracking-widest text-sm hover:bg-teal-700 transition-colors">
                                View All Itineraries
                            </button>
                        </div>
                    )}
                </motion.div>
            </div>

            <div style={{ height: '80px' }}></div>
            <Footer />
        </div>
    );
};

export default AllItineraries;
