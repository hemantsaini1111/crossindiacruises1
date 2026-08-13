import React, { useMemo, useState, useRef } from "react";
import { 
  Calendar, 
  Clock, 
  ArrowRight,
  LayoutGrid, 
  Ship, 
  Landmark, 
  Trees, 
  Sparkles, 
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
  HelpCircle,
  ChevronDown,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { useBlogContext } from "../context/BlogContext";
import { motion, AnimatePresence } from "framer-motion";
import './blog.css';

interface BlogProps {
  showHero?: boolean;
}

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

const Blog: React.FC<BlogProps> = ({ showHero = true }) => {
  const location = useLocation();
  const isBlogPage = location.pathname === '/blog';
  const { blogs, loading, error } = useBlogContext();

  const [activeCategory, setActiveCategory] = useState("All Stories");
  const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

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

  const displayPosts = useMemo(() => {
    if (!filteredPosts.length) return [];
    return isBlogPage ? filteredPosts : filteredPosts.slice(0, 6);
  }, [filteredPosts, isBlogPage]);

  const activeCategoryData = CATEGORIES.find(c => c.name === activeCategory) || CATEGORIES[0];
  const ActiveIcon = activeCategoryData.icon;

  return (
    <section id="blog" className="blog-section">
      {/* Background Hero */}
      {showHero && (
        <div className="blog-hero-section" style={{
          backgroundImage: `linear-gradient(rgba(40, 75, 99, 0.8), rgba(40, 75, 99, 0.8)), url('https://images.unsplash.com/photo-1507525428034-b723cf961d3e?ixlib=rb-4.0.3&auto=format&fit=crop&w=1600&q=80')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}>
          <div className="blog-hero-content">
            <span className="blog-hero-subtitle">
              Latest Articles
            </span>
            {isBlogPage ? (
              <h1 className="blog-hero-title">River Cruises Insights</h1>
            ) : (
              <h2 className="blog-hero-title">River Cruises Insights</h2>
            )}
            <p className="blog-hero-description">
              Expert insights, travel guides, and practical tips for exploring India's magnificent waterways.
            </p>
          </div>
        </div>
      )}

      {/* Blog Cards Container */}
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
          <>
            {/* Filter Section */}
            <div className="blog-filter-wrapper" style={{ marginTop: showHero ? '0' : '2rem' }}>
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
                            layoutId="activeFilterBgLanding"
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

            <AnimatePresence mode="wait">
              {displayPosts.length > 0 ? (
                <motion.div
                  key={activeCategory}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.4 }}
                  className="blog-grid-four"
                >
                  {displayPosts.map((post) => (
                    <div key={post.id} className="blog-card-new">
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
                    </div>
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  key="no-results"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="blog-no-results"
                  style={{ width: '100%', margin: '20px auto 40px' }}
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

            {!isBlogPage && (
              <div className="blog-view-all">
                <Link to="/blog" className="blog-view-all-btn">
                  View All Articles <ArrowRight size={16} />
                </Link>
              </div>
            )}
          </>
          )}
        </div>
      </div>
    </section>
  );
};

export default Blog;