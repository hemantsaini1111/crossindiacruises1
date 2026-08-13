
import React, { useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { MapPin, Clock, Waves, Star, Droplets } from 'lucide-react';
import { popularRoutes } from '../data/routeData';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { SEO_KEYWORDS } from '../config/seoKeywords';
import './RouteDetail.css';
import shipSketch from '../assets/sketchdesign/sketchship.png';
import anchorSketch from '../assets/sketchdesign/ankorimage.png';
import compassSketch from '../assets/compass-removebg-preview.png';
import compassSketch1 from '../assets/directioon_compss.png';
// import tornPaperDivider from '../assets/tornpapersection_divider - Copy.png';
import cruiseShipImg from '../assets/cruise-ship.png';

const RouteDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const route = popularRoutes.find(r => r.id === Number(id));
    const containerRef = useRef<HTMLDivElement>(null);

    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    });

    const heroImageY = useTransform(scrollYProgress, [0, 0.2], [0, 100]);
    const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 1.1]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    if (!route) {
        return (
            <>
                <SEO title="Voyage Not Found" description="This voyage could not be found." url="/all-river-routes" noindex />
                <div className="flex flex-col items-center justify-center min-h-screen">
                    <h2 className="text-2xl font-bold mb-4 font-outfit">Voyage Not Found</h2>
                    <Link to="/" className="text-teal-600 hover:underline">Return to Expeditions</Link>
                </div>
            </>
        );
    }

    const routeImage = route.image.startsWith('http') ? route.image : `https://crossindiacruises.com${route.image}`;

    return (
        <div className="dynamic-route-page" ref={containerRef}>
            <SEO
                title={`${route.name} - ${route.startPoint} to ${route.endPoint} Cruise Route | CrossIndia Cruises`}
                description={route.fullDescription || `Experience the ${route.name} cruise route from ${route.startPoint} to ${route.endPoint}. Duration: ${route.duration}. Itinerary details, transparent pricing, verified operator information, and booking with PNR confirmation.`}
                keywords={`${route.name}, ${route.startPoint} to ${route.endPoint} cruise, ${route.name} cruise package, cruise route india, river cruise, ${SEO_KEYWORDS.riverCruise.primary}`}
                image={routeImage}
                url={`/route/${route.id}`}
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Cruise Routes', url: '/all-river-routes' },
                    { name: route.name, url: `/route/${route.id}` }
                ]}
                offer={route.price ? {
                    price: route.price.replace('₹', '').replace(',', ''),
                    priceCurrency: 'INR',
                    availability: 'https://schema.org/InStock',
                    url: `https://crossindiacruises.com/route/${route.id}`
                } : undefined}
                service={{
                    serviceType: 'Cruise Route Service',
                    areaServed: `${route.startPoint} to ${route.endPoint}`,
                    provider: 'CrossIndia Cruises'
                }}
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'TouristTrip',
                    name: route.name,
                    description: route.fullDescription,
                    image: routeImage,
                    itinerary: route.itinerary.map(item => ({
                        '@type': 'Trip',
                        name: item.title,
                        description: item.description
                    })),
                    duration: route.duration,
                    offers: route.price ? {
                        '@type': 'Offer',
                        price: route.price.replace('₹', '').replace(',', ''),
                        priceCurrency: 'INR',
                        availability: 'https://schema.org/InStock',
                        url: `https://crossindiacruises.com/route/${route.id}`
                    } : undefined
                }}
            />
            <TopBar />
            <Navbar />

            <main className="dynamic-main">
                {/* Version 3: Cinematic Journal Hero */}
                <section className="cinematic-journal-hero">
                    <div className="hero-split-layout">
                        {/* Left: Cinematic Visual */}
                        <motion.div
                            className="hero-visual-panel"
                            initial={{ clipPath: 'inset(0 100% 0 0)' }}
                            animate={{ clipPath: 'inset(0 0% 0 0)' }}
                            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
                        >
                            <motion.div
                                className="parallax-img-container"
                                style={{ y: heroImageY, scale: heroScale }}
                            >
                                <img src={route.image} alt={route.name} className="journal-hero-img" />
                                <div className="panel-overlay"></div>
                            </motion.div>

                            <div className="sketch-overlay anchor-sketch-v3">
                                <img src={anchorSketch} alt="" />
                            </div>

                            <div className="voyage-badge-v3">
                                <span className="badge-nb">0{route.id}</span>
                                <span className="badge-txt">EXPEDITION</span>
                            </div>
                        </motion.div>

                        {/* Right: Narrative Content */}
                        <div className="hero-narrative-panel">
                            <motion.div
                                className="narrative-content-inner"
                                initial={{ opacity: 0, x: 40 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 1, delay: 0.4 }}
                            >
                                <div className="narrative-header">
                                    <div className="gold-accent-line"></div>
                                    <span className="narrative-tag">A PRIVATE ADVENTURE</span>
                                </div>

                                <div className="title-composition">
                                    <span className="decorative-letter">{route.name.charAt(0)}</span>
                                    <h1 className="narrative-title">
                                        {route.name}
                                    </h1>
                                </div>

                                <p className="narrative-intro">
                                    Experience the timeless allure of {route.startPoint} to {route.endPoint}.
                                    A journey curated for those who seek the extraordinary in every ripple of the water.
                                </p>

                                <div className="route-timeline-v3">
                                    <div className="timeline-point">
                                        <span className="time-lbl">DEPARTURE</span>
                                        <span className="city-name">{route.startPoint}</span>
                                    </div>
                                    <div className="timeline-connector">
                                        <motion.div
                                            className="connector-ship"
                                            initial={{ opacity: 0, scale: 0.8 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.8, delay: 0.6 }}
                                        >
                                            <img src={cruiseShipImg} alt="ship" className="timeline-ship-img" />
                                        </motion.div>
                                        <div className="dashed-line"></div>
                                    </div>
                                    <div className="timeline-point text-right">
                                        <span className="time-lbl">ARRIVE</span>
                                        <span className="city-name">{route.endPoint}</span>
                                    </div>
                                </div>

                                <div className="journal-meta-footer">
                                    <div className="meta-item">
                                        <div className="meta-icon"><Clock size={16} /></div>
                                        <span>{route.duration}</span>
                                    </div>
                                    <div className="meta-item">
                                        <div className="meta-icon"><Star size={16} fill="#c19b6d" stroke="none" /></div>
                                        <span>Exclusive Selection</span>
                                    </div>
                                </div>
                            </motion.div>

                            <motion.div
                                className="floating-ship-sketch"
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 0.6, scale: 1 }}
                                transition={{ duration: 1.5, delay: 0.8 }}
                            >
                                <img src={shipSketch} alt="" />
                            </motion.div>
                        </div>
                    </div>
                </section>
                {/* <div className="hero-sibling-divider"><img src={tornPaperDivider} alt="divider" /></div> */}

                {/* 2. Floating Stats Bar (Glassmorphism) */}
                <section className="stats-glass-bar">
                    <div className="stats-inner">
                        <div className="stat-unit">
                            <Clock className="unit-icon" />
                            <div className="unit-info">
                                <span className="unit-val">{route.duration}</span>
                                <span className="unit-label">Expedition Time</span>
                            </div>
                        </div>
                        <div className="stat-unit">
                            <MapPin className="unit-icon" />
                            <div className="unit-info">
                                <span className="unit-val">{route.startPoint}</span>
                                <span className="unit-label">Meeting Hub</span>
                            </div>
                        </div>
                        <div className="stat-unit">
                            <div className="distance-badge">
                                <Waves className="unit-icon-special" />
                                <span className="km-val">{route.distance}</span>
                            </div>
                            <div className="unit-info">
                                <span className="unit-val">Travel distance</span>
                                <span className="unit-label">Voyage Scale</span>
                            </div>
                        </div>
                    </div>
                </section>


                {/* 3. Narrative Overlap Section */}
                <section className="overlap-narrative">
                    <div className="overlap-container">
                        <div className="overlap-grid">
                            <div className="overlap-visual">
                                <motion.div
                                    className="v-box-main"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    whileInView={{ opacity: 1, scale: 1 }}
                                    viewport={{ once: true }}
                                >
                                    <img src={route.image} alt="" />
                                </motion.div>
                                <div className="v-box-accent"></div>
                                {/* <div className="v-box-text">
                                    <span className="huge-nb">0{route.id}</span>
                                    <span className="text-rotate">JOURNEY LOG</span>
                                </div> */}
                            </div>

                            <motion.div
                                className="overlap-text-box"
                                initial={{ opacity: 0, x: -50 }}
                                whileInView={{ opacity: 1, x: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.8 }}
                            >
                                <div className="anchor-watermark">
                                    <img src={anchorSketch} alt="" />
                                </div>
                                <div className="anchor-watermark1">
                                    <img src={compassSketch1} alt="" />
                                </div>
                                <span className="section-tag">The Story</span>
                                <h2 className="section-heading">Cruising the Soul of India</h2>
                                <p className="article-p">
                                    {route.fullDescription}
                                </p>
                                <div className="highlight-bubbles">
                                    {route.highlights.map((h, i) => (
                                        <span key={i} className="bubble">
                                            {h}
                                        </span>
                                    ))}
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>
                {/* <div className="section-divider"><img src={tornPaperDivider} alt="divider" /></div> */}

                {/* 4. Horizontal Filmstrip Itinerary */}
                <section className="filmstrip-itinerary">
                    <div className="compass-decoration">
                        <img src={compassSketch} alt="" />
                    </div>
                    <div className="strip-header">
                        <div className="header-left">
                            <span className="section-tag">The Protocol</span>
                            <h2 className="section-heading-white">Day-by-Day Journey</h2>
                        </div>
                        <div className="header-right">
                            <p>Swipe or scroll through your private expedition schedule</p>
                        </div>
                    </div>

                    <div className="sketch-decoration">
                        <img src={shipSketch} alt="" />
                    </div>

                    <div className="itinerary-scroll-track">
                        {route.itinerary.map((item, idx) => (
                            <motion.div
                                key={idx}
                                className="itinerary-card"
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.1 }}
                            >
                                <div className="card-day">
                                    <span className="nb">{item.day.includes(' ') ? item.day.split(' ').slice(1).join(' ') : item.day}</span>
                                    <span className="lbl">{item.day.includes(' ') ? item.day.split(' ')[0] : 'DAY'}</span>
                                </div>
                                <div className="card-body">
                                    <h3 className="card-title">{item.title}</h3>
                                    <p className="card-desc">{item.description}</p>
                                </div>
                                <div className="card-footer-icon">
                                    <Droplets size={24} className="water-icon" />
                                </div>
                            </motion.div>
                        ))}
                    </div>
                </section>
                {/* <div className="section-divider"><img src={tornPaperDivider} alt="divider" /></div> */}

                {/* New Section: Riverbank Chronicles (Experience Focused) */}
                <section className="riverbank-chronicles-v4">
                    <div className="chronicles-container">
                        <div className="chronicles-header">
                            <motion.div
                                className="header-text-block"
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                            >
                                <span className="chronicle-tag">CURATED EXPERIENCES</span>
                                <h2 className="chronicle-title">Timeless Memories</h2>
                                <p className="chronicle-intro">
                                    A collection of special moments and beautiful experiences
                                    that you will remember forever.
                                </p>
                            </motion.div>
                        </div>

                        <div className="chronicles-grid">
                            {(route.chronicles || [
                                {
                                    tag: "CULTURAL",
                                    title: "Twilight Rituals",
                                    description: "Witness the flickering oil lamps and ancient chants that bring the river to life at dusk.",
                                    image: route.image
                                },
                                {
                                    tag: "WILDLIFE",
                                    title: "Silent Watch",
                                    description: "Early morning glides past the sanctuary banks, where the wild comes to drink in solitude.",
                                    image: route.image
                                },
                                {
                                    tag: "HERITAGE",
                                    title: "Hidden Forts",
                                    description: "Disembark at forgotten river-ports where centuries of history whisper from the stone.",
                                    image: route.image
                                }
                            ]).map((item, i) => (
                                <motion.div
                                    key={i}
                                    className="chronicle-card"
                                    initial={{ opacity: 0, y: 40 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.2 }}
                                >
                                    <div className="card-visual">
                                        <img src={item.image} alt={item.title} />
                                        <div className="card-overlay"></div>
                                        <span className="visual-tag">{item.tag}</span>
                                    </div>
                                    <div className="card-info">
                                        <h3>{item.title}</h3>
                                        <p>{item.description}</p>
                                    </div>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
                {/* <div className="section-divider"><img src={tornPaperDivider} alt="divider" /></div> */}
            </main>
            <Footer />
        </div>
    );
};

export default RouteDetail;