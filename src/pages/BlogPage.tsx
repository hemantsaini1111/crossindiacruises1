import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { 
    Calendar, 
    Clock, 
    ArrowRight, 
    LayoutGrid, 
    Ship, 
    Landmark, 
    Trees, 
    Sparkles, 
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Newspaper,
    Handshake,
    Building,
    Anchor,
    MapPin,
    CalendarCheck,
    Scale,
    Leaf,
    Utensils,
    Compass,
    Mic,
    History,
    HelpCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { useBlogContext } from '../context/BlogContext';
import sketchShip from '../assets/sketchdesign/sketchship.png';
import './BlogPage.css';
import '../components/blog.css';

const CATEGORIES = [
    { name: "All Stories", icon: LayoutGrid },
    { name: "Experiences & Journeys", icon: Ship },
    { name: "Culture & Traditions", icon: Landmark },
    { name: "Nature & Wildlife", icon: Trees },
    { name: "Festivals & River Events", icon: Sparkles },
    { name: "Industry News", icon: Newspaper },
    { name: "Partnerships & Announcements", icon: Handshake },
    { name: "Company Updates", icon: Building },
    { name: "Ship Reviews & Comparisons", icon: Anchor },
    { name: "Ports & Destinations", icon: MapPin },
    { name: "Booking & Planning Tips", icon: CalendarCheck },
    { name: "Policy & Regulation", icon: Scale },
    { name: "Sustainability & Blue Economy", icon: Leaf },
    { name: "Food & Onboard Experience", icon: Utensils },
    { name: "Adventure & Activities", icon: Compass },
    { name: "Interviews & Spotlights", icon: Mic },
    { name: "History of River Cruising", icon: History },
    { name: "FAQs & Myths", icon: HelpCircle }
];

const BlogPage: React.FC = () => {
    const [activeCategory, setActiveCategory] = useState("All Stories");
    const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
    const { blogs, loading, error } = useBlogContext();
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const scrollLeft = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollBy({ left: -250, behavior: 'smooth' });
        }
    };

    const scrollRight = () => {
        if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollBy({ left: 250, behavior: 'smooth' });
        }
    };

    const filteredPosts = useMemo(() => {
        if (activeCategory === "All Stories") return blogs;
        return blogs.filter(post => post.category === activeCategory);
    }, [blogs, activeCategory]);

    const activeCategoryData = CATEGORIES.find(c => c.name === activeCategory) || CATEGORIES[0];
    const ActiveIcon = activeCategoryData.icon;

    return (
        <div className="blog-page-wrapper">
            <SEO
                title="Blog - River Cruise Stories & Travel Guides | CrossIndia Cruises"
                description="Cruise travel guides and stories about India's waterways. Ganges, Brahmaputra, Sundarbans, Kerala backwaters, Andaman and more. Booking tips and destination insights."
                keywords="cruise blog india, river cruise stories, cruise travel guide, sundarban cruise, andaman cruise, kerala backwater, cruise booking tips"
                url="/blog"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Blog', url: '/blog' }
                ]}
                isCollectionPage={true}
                items={blogs.map(post => ({
                    name: post.title,
                    url: `/blog/${post.slug ?? post.id}`,
                    image: post.image,
                    description: post.excerpt || post.title
                }))}
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'Blog',
                    name: 'Crossindia Cruises Blog',
                    description: 'Stories and guides about river cruises in India',
                    url: 'https://crossindiacruises.com/blog',
                    publisher: {
                        '@type': 'Organization',
                        name: 'Crossindia Cruises',
                        logo: {
                            '@type': 'ImageObject',
                            url: 'https://crossindiacruises.com/logo.png'
                        }
                    },
                    blogPost: blogs.slice(0, 5).map(post => ({
                        '@type': 'BlogPosting',
                        headline: post.title,
                        description: post.excerpt,
                        url: `https://crossindiacruises.com/blog/${post.slug ?? post.id}`,
                        datePublished: post.date,
                        author: {
                            '@type': 'Person',
                            name: post.author
                        }
                    }))
                }}
            />
            <TopBar />
            <Navbar />

            <main className="blog-page-content">
                {/* Premium Blog Hero */}
                <section className="blog-page-hero">
                    <div className="blog-page-hero-overlay"></div>
                    <div className="blog-page-hero-content">
                        <motion.span
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6 }}
                            className="blog-page-subtitle"
                        >
                            Exploration & Discovery
                        </motion.span>
                        <motion.h1
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8, delay: 0.2 }}
                            className="blog-page-title"
                        >
                            Our River Cruises Journal
                        </motion.h1>
                        <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 1, delay: 0.4 }}
                            className="blog-page-description"
                        >
                            Unveiling the hidden gems of India's waterways, one story at a time.
                            From spiritual journeys on the Ganges to wildlife adventures in the Sundarbans.
                        </motion.p>
                    </div>
                </section>

                <div className="blog-page-grid-container">
                    <div className="blog-section-header">
                        <h2 className="blog-section-title">Discover Our Journal</h2>
                        <p className="blog-section-desc">Search through our curated collections of river cruise experiences, traditions, and nature guides.</p>
                        <div className="blog-section-line"></div>
                    </div>

                    <div className="blog-filter-wrapper">
                        {/* Desktop Filter Navigation */}
                        <div className="blog-filter-container blog-desktop-only">
                            <button className="blog-filter-scroll-btn left" onClick={scrollLeft} aria-label="Scroll Left">
                                <ChevronLeft size={20} />
                            </button>
                            <div className="blog-filter-nav" ref={scrollContainerRef}>
                                {CATEGORIES.map((cat) => {
                                    const Icon = cat.icon;
                                    const isActive = activeCategory === cat.name;
                                    const count = cat.name === "All Stories"
                                        ? blogs.length
                                        : blogs.filter(p => p.category === cat.name).length;

                                    return (
                                        <button
                                            key={cat.name}
                                            className={`blog-filter-btn ${isActive ? 'active' : ''}`}
                                            onClick={() => setActiveCategory(cat.name)}
                                        >
                                            <Icon size={16} className="blog-filter-icon" />
                                            <span className="blog-filter-label">{cat.name}</span>
                                            <span className="blog-filter-badge">{count}</span>
                                            {isActive && (
                                                <motion.div
                                                    layoutId="activeFilterBg"
                                                    className="blog-filter-active-pill"
                                                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                                />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                            <button className="blog-filter-scroll-btn right" onClick={scrollRight} aria-label="Scroll Right">
                                <ChevronRight size={20} />
                            </button>
                        </div>

                        {/* Mobile Filter Dropdown */}
                        <div className="blog-mobile-filter blog-mobile-only">
                            <button
                                className="blog-mobile-dropdown-btn"
                                onClick={() => setIsMobileDropdownOpen(!isMobileDropdownOpen)}
                            >
                                <div className="btn-left">
                                    <ActiveIcon size={18} className="active-icon" />
                                    <span>{activeCategory}</span>
                                </div>
                                <ChevronDown size={18} className={`chevron ${isMobileDropdownOpen ? 'open' : ''}`} />
                            </button>

                            <AnimatePresence>
                                {isMobileDropdownOpen && (
                                    <motion.div
                                        className="blog-mobile-dropdown-list"
                                        initial={{ opacity: 0, y: -10, x: "-50%" }}
                                        animate={{ opacity: 1, y: 0, x: "-50%" }}
                                        exit={{ opacity: 0, y: -10, x: "-50%" }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        {CATEGORIES.map((cat) => {
                                            const isActive = activeCategory === cat.name;
                                            const count = cat.name === "All Stories"
                                                ? blogs.length
                                                : blogs.filter(p => p.category === cat.name).length;
                                            const Icon = cat.icon;

                                            return (
                                                <button
                                                    key={cat.name}
                                                    className={`dropdown-item ${isActive ? 'active' : ''}`}
                                                    onClick={() => {
                                                        setActiveCategory(cat.name);
                                                        setIsMobileDropdownOpen(false);
                                                    }}
                                                >
                                                    <div className="item-left">
                                                        <Icon size={16} />
                                                        <span>{cat.name}</span>
                                                    </div>
                                                    <span className="item-badge">{count}</span>
                                                </button>
                                            );
                                        })}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>

                    <section className="blog-section">
                        <div className="blog-container">
                            <div className="blog-content">
                                {error && (
                                    <div className="blog-error" style={{ padding: '1rem', color: '#c00', textAlign: 'center' }}>
                                        {error}
                                    </div>
                                )}
                                {loading && (
                                    <div className="blog-loading" style={{ padding: '2rem', textAlign: 'center' }}>
                                        Loading articles...
                                    </div>
                                )}
                                {!loading && !error && (
                                <AnimatePresence mode="wait">
                                    {filteredPosts.length > 0 ? (
                                        <motion.div
                                            key={activeCategory}
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, y: -20 }}
                                            transition={{ duration: 0.4 }}
                                            className="blog-grid-four"
                                        >
                                            {filteredPosts.map((post, index) => (
                                                <motion.div
                                                    key={post.id}
                                                    initial={{ opacity: 0, y: 20 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    transition={{ duration: 0.4, delay: index * 0.1 }}
                                                    className="blog-card-new"
                                                >
                                                    <Link to={`/blog/${post.slug ?? post.id}`} className="blog-card-link">
                                                        <div className="blog-card-header">
                                                            <span className="blog-card-category">{post.category}</span>
                                                            <div className="blog-card-readtime">
                                                                <Clock className="blog-icon" />
                                                                <span>{post.readTime}</span>
                                                            </div>
                                                        </div>

                                                        <h3 className="blog-card-title-new">{post.title}</h3>

                                                        <p className="blog-card-excerpt-new">
                                                            {post.excerpt}
                                                        </p>

                                                        <div className="blog-card-footer">
                                                            <div className="blog-card-meta">
                                                                <Calendar className="blog-icon" />
                                                                <span>{post.date}</span>
                                                                <span className="blog-card-separator">•</span>
                                                                <span>{post.author}</span>
                                                            </div>

                                                            <span className="blog-card-readmore">
                                                                Read More
                                                                <ArrowRight className="blog-arrow-icon" />
                                                            </span>
                                                        </div>
                                                    </Link>
                                                </motion.div>
                                            ))}
                                        </motion.div>
                                    ) : (
                                        <motion.div
                                            key="no-results"
                                            initial={{ opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={{ opacity: 0 }}
                                            className="blog-no-results"
                                        >
                                            <h3>No stories found in this category.</h3>
                                            <p>Try exploring our other categories for more insights.</p>
                                            <button
                                                className="blog-reset-btn"
                                                onClick={() => setActiveCategory("All Stories")}
                                            >
                                                View All Stories
                                            </button>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                                )}
                            </div>
                        </div>
                    </section>


                </div>
                <div style={{ height: "100px" }}></div>
                {/* Decoration */}
                <div className="blog-page-sketch">
                    <img src={sketchShip} alt="" />
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default BlogPage;
