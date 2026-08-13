import React, { useEffect } from 'react';
import { Clock, ArrowRight, MapPin, MoveRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import { popularRoutes } from '../data/routeData';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { SEO_KEYWORDS } from '../config/seoKeywords';
import heroBg from '../assets/about/cruise9.webp';
import sketchShip from '../assets/shipsketch_footer.png';
import sketchAnchor from '../assets/sketchdesign/ankorimage.png';

// Import NEW CSS (Ensure we are NOT using the old Routes.css for the cards)
import './AllRoutes.css';

const AllRoutes: React.FC = () => {
    const navigate = useNavigate();

    useEffect(() => {
        window.scrollTo(0, 0);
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
        <div className="all-routes-page">
            <SEO
                title="River Routes - Explore India's Iconic Cruise Routes | CrossIndia Cruises"
                description="Explore India's cruise routes: Ganges, Brahmaputra, Kerala backwaters, Sundarbans, Andaman and more. Route details, duration, pricing and booking. CrossIndia Cruises."
                keywords={`cruise routes india, river cruise routes, ganges cruise, brahmaputra cruise, sundarban cruise, andaman cruise, ${SEO_KEYWORDS.riverCruise.primary}`}
                url="/all-river-routes"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Cruise Routes', url: '/all-river-routes' }
                ]}
                isCollectionPage={true}
                items={popularRoutes.map(route => ({
                    name: route.name,
                    url: `/route/${route.id}`,
                    image: route.image,
                    description: route.fullDescription || `${route.startPoint} to ${route.endPoint} - ${route.duration}`
                }))}
            />
            <TopBar />
            <Navbar />

            {/* --- HERO SECTION --- */}
            <div className="all-routes-hero">
                <div className="hero-bg-wrapper">
                    <img src={heroBg} alt="River Cruise" className="hero-bg-img" />
                    <div className="hero-overlay" />
                </div>
                <div className="hero-content">
                    <motion.div
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1, delay: 0.2 }}
                    >
                        <span className="hero-badge">Expedition Map</span>
                        <h1>Our River Expeditions</h1>
                        <p>
                            Embark on a journey through the arteries of India. Each route offers a unique
                            tapestry of culture, history, and natural beauty.
                        </p>
                    </motion.div>
                </div>
            </div>

            {/* --- INTRO SECTION --- */}
            <section className="routes-intro-section">
                <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    transition={{ duration: 1 }}
                    viewport={{ once: true }}
                >
                    <p className="intro-quote">
                        "The river is the only road that moves, the only living link between the past and the future."
                    </p>
                    <div className="intro-divider"></div>
                </motion.div>
            </section>

            {/* --- PREMIUM GRID --- */}
            <div className="relative">
                {/* Decorative Background Sketches */}
                <img src={sketchShip} className="ar-sketch-ship" alt="" aria-hidden="true" />
                <img src={sketchAnchor} className="ar-sketch-anchor" alt="" aria-hidden="true" />

                <motion.div
                    className="all-routes-grid-container"
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                >
                    {popularRoutes.map((route) => (
                        <motion.div
                            key={route.id}
                            className="route-card-link-wrapper"
                            variants={cardVariants}
                            initial="hidden"
                            animate="show"
                            whileHover={{ y: -8 }}
                            onClick={() => navigate(`/route/${route.id}`)}
                            style={{ cursor: 'pointer' }}
                        >
                            <article className="premium-route-card">
                                {/* Image Block */}
                                <div className="premium-card-image-wrap">
                                    <img
                                        src={route.image}
                                        alt={`${route.name} - ${route.startPoint} to ${route.endPoint} cruise route. Duration: ${route.duration}. Distance: ${route.distance}.`}
                                        className="premium-card-image"
                                        loading="lazy"
                                    />
                                    <div className="premium-duration-badge">
                                        <Clock size={12} />
                                        <span>{route.duration.split(' ')[0]} {route.duration.split(' ')[1]}</span>
                                    </div>
                                </div>

                                {/* Content Block */}
                                <div className="premium-card-content">
                                    <header className="premium-card-header">
                                        <h3 className="premium-card-title">{route.name}</h3>
                                    </header>

                                    {/* Visual Journey Line (Updated to match Landing Page content style) */}
                                    <div className="premium-journey-visual">
                                        <MapPin size={14} className="text-teal-600" />
                                        <span className="journey-text">{route.startPoint}</span>
                                        <MoveRight size={14} className="text-teal-600" />
                                        <span className="journey-text">{route.endPoint}</span>
                                    </div>

                                    {/* Highlights Pill List */}
                                    <div className="premium-highlights">
                                        {route.highlights.map((tag, idx) => (
                                            <span key={idx} className="highlight-pill">{tag}</span>
                                        ))}
                                    </div>

                                    {/* Footer (Showing Distance like Landing Page) */}
                                    <footer className="premium-card-footer">
                                        <div className="price-block">
                                            <span>Travel Distance</span>
                                            <span className="price-block-value">{route.distance}</span>
                                        </div>
                                        <div className="explore-btn-icon">
                                            <ArrowRight size={18} />
                                        </div>
                                    </footer>
                                </div>
                            </article>
                        </motion.div>
                    ))}
                </motion.div>
            </div>

            <div style={{ height: '100px' }}></div>
            <Footer />
        </div>
    );
};

export default AllRoutes;
