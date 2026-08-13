import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Ship, Map, MoveHorizontal } from 'lucide-react';
import { experienceData } from '../data/experienceData';
import sketchWheel from '../assets/compass-removebg-preview.png';
import './DiscoverySection.css';

const DiscoverySection: React.FC = () => {
    const scrollContainer = useRef<HTMLDivElement>(null);

    const scrollLeft = () => {
        if (scrollContainer.current) {
            scrollContainer.current.scrollBy({ left: -300, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (scrollContainer.current) {
            scrollContainer.current.scrollBy({ left: 300, behavior: 'smooth' });
        }
    };

    return (
        <section id="discover" className="ds-arch-section">
            <img src={sketchWheel} alt="" className="ds-sketch-top-left" />
            <div className="ds-arch-container">
                {/* HEADER */}
                <div className="ds-arch-header">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="ds-header-center"
                    >
                        <span className="ds-arch-subtitle">The Royal Selection</span>
                        <h2>Windows to the Waterways</h2>
                    </motion.div>

                    <div className="ds-scroll-controls">
                        <button onClick={scrollLeft} className="ds-control-btn">←</button>
                        <button onClick={scrollRight} className="ds-control-btn">→</button>
                    </div>
                </div>

                {/* MOBILE SWIPE HINT */}
                <div className="ds-mobile-swipe-hint">
                    <motion.div
                        initial={{ opacity: 0 }}
                        whileInView={{ opacity: 1 }}
                        animate={{ x: [-15, 15, -15] }}
                        transition={{
                            x: { repeat: Infinity, duration: 3, ease: "easeInOut" },
                            opacity: { duration: 0.5 }
                        }}
                        className="ds-hint-content"
                    >
                        <MoveHorizontal size={18} className="ds-hint-icon" />
                        <span>Swipe to Discover</span>
                    </motion.div>
                </div>

                {/* ARCHED SCROLL TRACK */}
                <div className="ds-arch-track-wrapper" ref={scrollContainer}>
                    <div className="ds-arch-track">
                        {experienceData.map((category) => (
                            <Link to={`/discover#${category.id}`} key={category.id} className="ds-arch-card">
                                <div className="ds-arch-frame">
                                    <div className="ds-arch-window">
                                        <img src={category.cruises[0]?.image} alt={category.name} loading="lazy" />
                                        <div className="ds-arch-overlay" />
                                    </div>
                                </div>
                                <div className="ds-arch-info">
                                    <h3>{category.name}</h3>
                                    <p>{category.cruises.length} Journeys Available</p>
                                    <span className="ds-arch-link">Explore <ArrowRight size={14} /></span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* DUAL PATHWAYS FOOTER */}
                <div className="ds-pathways">
                    <div className="ds-pathways-bg" />
                    <div className="ds-pathways-content">
                        <div className="ds-pathway-card experience">
                            <div className="ds-pc-icon"><Ship size={24} /></div>
                            <div className="ds-pc-text">
                                <h3>Curated Experiences</h3>
                                <p>Find a voyage that matches your travel style.</p>
                            </div>
                            <Link to="/discover" className="ds-pc-btn">
                                Browse All <ArrowRight size={14} />
                            </Link>
                        </div>

                        <div className="ds-divider-vertical" />

                        <div className="ds-pathway-card destination">
                            <div className="ds-pc-icon"><Map size={24} /></div>
                            <div className="ds-pc-text">
                                <h3>Iconic Destinations</h3>
                                <p>Search by river, region, or route.</p>
                            </div>
                            <Link to="/explore-destinations" className="ds-pc-btn">
                                Explore Map <ArrowRight size={14} />
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DiscoverySection;
