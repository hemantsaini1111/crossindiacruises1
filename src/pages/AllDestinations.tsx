import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { TopBar, Navbar, Footer } from "../components";
import SEO from "../components/SEO";
import { SEO_KEYWORDS } from "../config/seoKeywords";
import { destinations, type Destination } from "../data/destinationData";
import cloudFrame from "../assets/cloudframe2.png";
import heroBg from "../assets/about/cruise5.webp";
import anchorSketch from "../assets/sketchdesign/ankorimage.png";
import shipSketch1 from "../assets/compass-removebg-preview.png";
import tornPaperDivider from "../assets/tornpapersection_divider - Copy.png";
import { Anchor } from "lucide-react";
import "../components/Destinations.css";
import "./AllDestinations.css";

const AllDestinations: React.FC = () => {
    // Scroll to top on mount
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const { scrollY } = useScroll();
    const yParallax = useTransform(scrollY, [0, 500], [0, 150]);
    const opacityHero = useTransform(scrollY, [0, 300], [1, 0.8]);
    const rotateAnchor = useTransform(scrollY, [0, 1000], [0, 45]);

    const containerVariants: Variants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants: Variants = {
        hidden: { opacity: 0, y: 30 },
        show: {
            opacity: 1,
            y: 0,
            transition: {
                duration: 0.6,
                ease: "easeOut"
            }
        }
    };

    const renderCard = ({ id, name, image }: Destination) => (
        <motion.div variants={itemVariants} key={id}>
            <Link to={`/destination/${id}`} className="destination-item-link">
                <div className="destination-item">
                    <div className="destination-frame-wrapper">
                        <div className="destination-image-clip">
                            <img
                                src={image}
                                alt={name}
                                className="destination-img"
                                loading="lazy"
                            />
                        </div>
                        <img
                            src={cloudFrame}
                            className="dest-frame-aura"
                            alt=""
                            aria-hidden="true"
                        />
                    </div>
                    <h3 className="destination-name">{name}</h3>
                </div>
            </Link>
        </motion.div>
    );

    return (
        <>
            <SEO
                title="Best Cruise Destinations in India - Destinations Guide | CrossIndia Cruises"
                description="Discover cruise destinations in India: Sundarbans, Andaman, Kerala backwaters, Ganges, Brahmaputra, Goa and more. Verified operators, destination guides and cruise packages. Book with CrossIndia Cruises."
                keywords={`cruise destinations india, sundarban cruise, andaman cruise, kerala backwater, goa cruise, river cruise, ${SEO_KEYWORDS.destinationsListing.primary}`}
                url="/destinations"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Destinations', url: '/destinations' }
                ]}
                isCollectionPage={true}
                items={destinations.map(dest => ({
                    name: dest.name,
                    url: `/destination/${dest.id}`,
                    image: dest.image,
                    description: dest.shortDescription || `Explore ${dest.name}, one of India's most beautiful cruise destinations`
                }))}
            />
            <TopBar />
            <Navbar />

            <div className="ad-page-wrapper">
                {/* Hero Section */}
                <header className="ad-hero">
                    <motion.div
                        style={{ y: yParallax, opacity: opacityHero }}
                        className="ad-hero-bg-wrapper"
                    >
                        <img src={heroBg} alt="River Cruise" className="ad-hero-bg" />
                        <div className="ad-hero-overlay" />
                    </motion.div>

                    <motion.div
                        className="ad-hero-content"
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                    >
                        <span className="ad-title-label">Curated Experiences</span>
                        <h1 className="ad-hero-title">Timeless Journeys</h1>
                        <p className="ad-hero-subtitle">
                            Discover the soul of India through our collection of premium river expeditions,
                            where every voyage tells a unique story.
                        </p>
                    </motion.div>

                    <motion.div
                        className="ad-scroll-indicator"
                        animate={{ y: [0, 10, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                    >
                        {/* <MousePointer2 size={18} /> */}
                        {/* <span className="ad-scroll-text">Explore All</span> */}
                        {/* <div className="ad-scroll-line" /> */}
                    </motion.div>

                    <div className="ad-hero-torn-divider">
                        <img src={tornPaperDivider} alt="" className="ad-torn-edge" />
                    </div>
                </header>

                {/* Content Section */}
                <section className="ad-content">
                    <motion.img
                        src={shipSketch1}
                        className="ad-content-ship-sketch"
                        style={{ y: useTransform(scrollY, [500, 1500], [0, -100]) }}
                    />
                    <motion.img
                        src={anchorSketch}
                        className="ad-content-anchor-sketch"
                        style={{ rotate: rotateAnchor }}
                    />
                    <div className="ad-intro">
                        <p>
                            "To travel is to discover that everyone is wrong about other countries.
                            Our destinations are chosen not just for their beauty, but for the stories they tell
                            and the souls they stir."
                        </p>
                        <div className="ad-divider-icon">
                            <Anchor size={24} strokeWidth={1.5} />
                        </div>
                    </div>

                    <div className="ad-grid-layout">
                        <motion.div
                            className="ad-dynamic-pattern-grid"
                            variants={containerVariants}
                            initial="hidden"
                            animate="show"
                        >
                            {destinations.map(renderCard)}
                        </motion.div>
                    </div>
                </section>
            </div>
            <Footer />
        </>
    );
};

export default AllDestinations;
