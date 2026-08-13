import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { sailpassService } from "../services/sailpassService";
import { profileService } from "../services/profileService";
import { User, LogOut, Menu, X, Calendar, Compass, Search, Anchor, ChevronRight, Activity, Crown } from "lucide-react";
import { searchContent } from "../data/searchUtility";
import './Navbar.css';
import logo from '../assets/logo.png';
import searchIcon from '../assets/icons/search.png';
import editorialImg from '../assets/river-cruise-hero-section.jpg';

// --- Types ---
type Tab = {
  id: string;
  label: string;
};

// --- Navigation Items for Crossindia Cruises ---
const TABS: Tab[] = [
  { id: "home", label: "Home" },
  // { id: "about", label: "About" },
  { id: "itinerary", label: "Itinerary" },
  { id: "events", label: "Events" },
  { id: "sailpass", label: "Sailpass" },
  { id: "destinations", label: "Destinations" },
  { id: "blog", label: "Blog" },
];

let globalPremiumLoginMode = false;

const Navbar: React.FC = () => {
  const { user, signOut } = useAuth();
  const [activeTab, setActiveTab] = useState("home");
  const [hoveredTab, setHoveredTab] = useState<string | null>(null);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [hasMembership, setHasMembership] = useState(false);
  const [membershipTier, setMembershipTier] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isPremiumLoginMode, setIsPremiumLoginMode] = useState(globalPremiumLoginMode);
  const navigate = useNavigate();
  const location = useLocation();

  // Memoize search results to avoid recalculation
  const searchResults = useMemo(() => {
    if (debouncedQuery.trim()) {
      return searchContent(debouncedQuery).slice(0, 8);
    }
    return [];
  }, [debouncedQuery]);

  const togglePremiumLoginMode = () => {
    const newVal = !isPremiumLoginMode;
    globalPremiumLoginMode = newVal;
    setIsPremiumLoginMode(newVal);
  };

  const handleNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setIsMobileMenuOpen(false);

    if (tabId === 'sailpass') {
      navigate('/sailpass/community');
      return;
    }

    if (location.pathname === '/') {
      const sectionId = tabId === 'itinerary' ? 'itinerary' : tabId;
      const element = document.getElementById(sectionId);

      if (element) {
        const offset = 80;
        const elementPosition = element.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - offset;

        window.scrollTo({
          top: offsetPosition,
          behavior: 'auto',
        });
      } else if (tabId === 'home') {
        window.scrollTo({
          top: 0,
          behavior: 'auto',
        });
      } else {
        const routeMap: Record<string, string> = {
          'home': '/',
          // 'about': '/about',
          'itinerary': '/browse',
          'events': '/events',
          'blog': '/blog',
          'routes': '/all-river-routes',
          'destinations': '/destinations',
          'discover': '/discover'
        };
        const route = routeMap[tabId] || '/';
        navigate(route);
      }
    } else {
      const routeMap: Record<string, string> = {
        'home': '/',
        // 'about': '/about',
        'itinerary': '/browse',
        'events': '/events',
        'blog': '/blog',
        'routes': '/all-river-routes',
        'destinations': '/destinations',
        'discover': '/discover',
        'explore-destinations': '/explore-destinations'
      };

      const route = routeMap[tabId] || '/';
      navigate(route);
    }
  };

  // Sync active tab with location pathname - Fixed to avoid setState in effect warning
  useEffect(() => {
    if (location.pathname === '/') return;

    let newTab = 'home';
    if (location.pathname.startsWith('/blog')) {
      newTab = 'blog';
    } else if (location.pathname.startsWith('/event')) {
      newTab = 'events';
    } else if (location.pathname.startsWith('/itinerary')) {
      newTab = 'itinerary';
    } else if (location.pathname.startsWith('/discover')) {
      newTab = 'discover';
    } else if (location.pathname.startsWith('/explore-destinations')) {
      newTab = 'explore-destinations';
    }

    setActiveTab(newTab);
  }, [location.pathname]);

  // Handle scroll events - Fixed to avoid setState in effect warning
  useEffect(() => {
    if (location.pathname !== '/') return;

    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > 50);

      const scrollPosition = scrollY;
      const windowHeight = window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const offset = 200;
      let activeSection = "home";

      if (scrollPosition + windowHeight >= documentHeight - 100) {
        const lastTab = TABS[TABS.length - 1];
        activeSection = lastTab.id;
      } else {
        for (let i = TABS.length - 1; i >= 0; i--) {
          const tab = TABS[i];
          const mappedId = tab.id === 'itinerary' ? 'itinerary' : (tab.id === 'discover' ? 'discover' : (tab.id === 'explore-destinations' ? 'explore-destinations' : tab.id));
          const section = document.getElementById(mappedId);

          if (section) {
            const rect = section.getBoundingClientRect();
            const sectionTop = rect.top + scrollPosition;

            if (scrollPosition + offset >= sectionTop) {
              activeSection = tab.id;
              break;
            }
          }
        }
      }
      setActiveTab(activeSection);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  useEffect(() => {
    // Preload editorial search image for instant availability
    const img = new Image();
    img.src = editorialImg;
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.body.classList.add('mobile-menu-open');
    } else {
      document.body.style.overflow = '';
      document.body.classList.remove('mobile-menu-open');
    }
    return () => {
      document.body.style.overflow = '';
      document.body.classList.remove('mobile-menu-open');
    };
  }, [isMobileMenuOpen]);

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Check SailPass membership status
  useEffect(() => {
    if (user?.id) {
      sailpassService.checkMembershipStatus(user.id).then(({ hasMembership, tier }) => {
        setHasMembership(hasMembership);
        setMembershipTier(tier);
      });
    } else {
      setHasMembership(false);
      setMembershipTier(null);
    }
  }, [user]);

  // Fetch user profile image
  useEffect(() => {
    if (user?.id) {
      profileService.getCurrentProfile().then(({ data }) => {
        if (data?.profileImage) {
          setProfileImage(data.profileImage);
        } else {
          setProfileImage(null);
        }
      }).catch(() => {
        setProfileImage(null);
      });
    } else {
      setProfileImage(null);
    }
  }, [user]);

  return (
    <>
      <div className={`navbar-wrapper ${isScrolled ? 'scrolled' : ''}`}>
        <nav
          className="navbar-nav"
          onMouseLeave={() => setHoveredTab(null)}
          style={{ position: 'relative' }}
        >
          <div className="logo-container" onClick={() => handleNavClick('home')} style={{ cursor: 'pointer' }}>
            <img src={logo} alt="Crossindia Cruises Logo" className="logo-image" />
          </div>

          <div className="nav-items-container desktop-nav">
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              const isHovered = hoveredTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => handleNavClick(tab.id)}
                  onMouseEnter={() => setHoveredTab(tab.id)}
                  className={`nav-item ${isActive ? 'active' : ''}`}
                  aria-label={tab.label}
                  style={{
                    WebkitTapHighlightColor: "transparent",
                    position: "relative",
                  }}
                >
                  {isActive && (
                    <motion.div
                      layoutId="floating-pill"
                      className="floating-pill"
                      initial={{ y: 0 }}
                      animate={{ y: -35 }}
                      transition={{ type: "spring", stiffness: 280, damping: 22 }}
                    />
                  )}

                  {isHovered && !isActive && (
                    <motion.div
                      layoutId="hover-pill"
                      className="hover-pill"
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                    />
                  )}

                  <motion.div
                    className="nav-content"
                    initial={false}
                    animate={{
                      y: isActive ? -35 : 0,
                      scale: isActive ? 1.2 : 1,
                    }}
                    transition={{ type: "spring", stiffness: 280, damping: 22 }}
                  >
                    <span className={`nav-label ${isActive ? 'active-label' : ''}`}>
                      {tab.label}
                    </span>
                  </motion.div>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5 md:gap-4">
            <div className="auth-section desktop-auth">
              {user ? (
                <div className="user-controls-row">
                  <div className="auth-container">
                    <button className="auth-trigger-btn">
                      <div className={`auth-avatar ${hasMembership ? 'premium-member' : ''}`}>
                        {hasMembership && (
                          <div className="premium-ring"></div>
                        )}
                        {profileImage ? (
                          <img src={profileImage} alt={user.email || 'User'} className="auth-avatar-img" />
                        ) : (
                          user.email?.[0].toUpperCase() || <User size={18} />
                        )}
                        {hasMembership && (
                          <Crown size={10} className="premium-crown-icon" />
                        )}
                      </div>
                    </button>
                    <div className="auth-dropdown">
                      <div className="auth-header">
                        <span className="auth-label">Signed in as</span>
                        <p className="auth-email">{user.email}</p>
                        {hasMembership && membershipTier && (
                          <div className="premium-badge-dropdown">
                            <Crown size={14} />
                            <span>SailPass {membershipTier.charAt(0).toUpperCase() + membershipTier.slice(1)} Member</span>
                          </div>
                        )}
                      </div>
                      {hasMembership && (
                        <Link to="/dashboard/sailpass" className="auth-item premium-item">
                          <Crown size={18} />
                          SailPass Dashboard
                        </Link>
                      )}
                      <Link to="/profile" className="auth-item">
                        <User size={18} />
                        My Profile
                      </Link>
                      <Link to="/my-bookings" className="auth-item">
                        <Calendar size={18} />
                        My Bookings
                      </Link>
                    </div>
                  </div>
                  <button onClick={async () => { await signOut() }} className="nav-signout-btn">
                    <LogOut size={18} />
                    Sign Out
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                  <div className="premium-login-container">
                    <button type="button" className={`premium-crown-wrapper ${isPremiumLoginMode ? 'active' : ''}`} onClick={togglePremiumLoginMode}>
                      <Crown size={22} className="premium-crown-svg" />
                    </button>
                    <div className="premium-crown-tooltip">Exclusive Member Login</div>
                  </div>
                  <Link to={`/login${isPremiumLoginMode ? '?mode=golden' : ''}`} className={`special-login-btn ${isPremiumLoginMode ? 'golden' : ''}`}>
                    Login / Sign Up
                  </Link>
                </div>
              )}
            </div>

            <button
              className="search-trigger-btn"
              onClick={() => setIsSearchOpen(true)}
              aria-label="Search"
            >
              <img src={searchIcon} alt="Search" className="search-icon-img" />
            </button>

            <button
              className="mobile-menu-btn"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </nav>
      </div>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <>
            <motion.div
              className="mobile-sidebar-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <motion.div
              className="mobile-sidebar"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'tween', duration: 0.3 }}
            >
              <div className="mobile-sidebar-header">
                <img src={logo} alt="Crossindia Cruises Logo" className="mobile-sidebar-logo" />
                <button
                  className="mobile-sidebar-close"
                  onClick={() => setIsMobileMenuOpen(false)}
                  aria-label="Close menu"
                >
                  <X size={24} />
                </button>
              </div>
              <div className="mobile-sidebar-nav">
                {TABS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => handleNavClick(tab.id)}
                      className={`mobile-nav-item ${isActive ? 'active' : ''}`}
                      aria-label={tab.label}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              <div className="mobile-sidebar-auth">
                {user ? (
                  <div className="mobile-auth-content">
                    <div style={{ fontFamily: "'Pirata One', cursive", fontSize: '1.5rem', textAlign: 'center', marginBottom: '8px', color: '#111327' }}>
                      Welcome {(() => {
                        const storedName = localStorage.getItem('cic_user_name');
                        if (storedName && storedName !== 'No Name') return storedName;

                        const meta = user.user_metadata || {};
                        const metaName = meta.full_name || meta.display_name || meta.name;
                        if (metaName && metaName !== 'No Name') return metaName;

                        const email = user.email || '';
                        if (email) {
                          return email.split('@')[0]
                            .replace(/[._]/g, ' ')
                            .split(' ')
                            .map(w => w.charAt(0).toUpperCase() + w.slice(1))
                            .join(' ');
                        }

                        return 'Explorer';
                      })()}
                    </div>
                    <div className="mobile-user-info">
                      <div className={`mobile-auth-avatar ${hasMembership ? 'premium-member' : ''}`}>
                        {hasMembership && (
                          <div className="premium-ring"></div>
                        )}
                        {profileImage ? (
                          <img src={profileImage} alt={user.email || 'User'} className="mobile-auth-avatar-img" />
                        ) : (
                          user.email?.[0].toUpperCase() || <User size={18} />
                        )}
                        {hasMembership && (
                          <Crown size={10} className="premium-crown-icon" />
                        )}
                      </div>
                      <div className="mobile-user-details">
                        <span className="mobile-auth-label">Signed in as</span>
                        <p className="mobile-auth-email">{user.email}</p>
                        {hasMembership && membershipTier && (
                          <div className="premium-badge-dropdown mobile-premium-badge">
                            <Crown size={12} />
                            <span>SailPass {membershipTier.charAt(0).toUpperCase() + membershipTier.slice(1)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                    {hasMembership && (
                      <Link
                        to="/dashboard/sailpass"
                        className="mobile-auth-link premium-item"
                        onClick={() => setIsMobileMenuOpen(false)}
                      >
                        <Crown size={18} />
                        <span>SailPass Dashboard</span>
                      </Link>
                    )}
                    <Link
                      to="/my-bookings"
                      className="mobile-auth-link"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Calendar size={18} />
                      <span>My Bookings</span>
                    </Link>
                    <Link
                      to="/profile"
                      className="mobile-auth-link"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <User size={18} />
                      <span>My Profile</span>
                    </Link>
                    <button
                      onClick={async () => {
                        await signOut();
                        setIsMobileMenuOpen(false);
                      }}
                      className="mobile-signout-btn"
                    >
                      <LogOut size={18} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '15px', width: '100%' }}>
                    <div className="premium-login-container">
                      <button type="button" className={`premium-crown-wrapper ${isPremiumLoginMode ? 'active' : ''}`} style={{ flexShrink: 0 }} onClick={togglePremiumLoginMode}>
                        <Crown size={22} className="premium-crown-svg" />
                      </button>
                      <div className="premium-crown-tooltip tooltip-mobile">Exclusive Member Login</div>
                    </div>
                    <Link
                      to={`/login${isPremiumLoginMode ? '?mode=golden' : ''}`}
                      className={`mobile-login-btn ${isPremiumLoginMode ? 'golden' : ''}`}
                      onClick={() => setIsMobileMenuOpen(false)}
                      style={{ flex: 1, margin: 0 }}
                    >
                      Login / Sign Up
                    </Link>
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* The Sovereign Discovery Search Overlay (Editorial Redesign) */}
      {isSearchOpen && (
        <div className="editorial-search-overlay">
          {/* Left: Visual Editorial Panel */}
          <div className="editorial-visual-panel">
            <div className="editorial-image-container">
              <img
                src={editorialImg}
                alt="Luxury Cruise Deck"
                {...({ fetchpriority: "high" } as any)}
                loading="eager"
              />
              <div className="editorial-overlay-gradient" />
              <div className="editorial-panel-content">
                <div className="editorial-label">ESSENCE OF VOYAGE</div>
                <h2>The Royal Expedition</h2>
                <p>Curating the world's most exclusive river and coastal heritage journeys since inception.</p>
              </div>
            </div>
          </div>

          {/* Right: Search & Discovery Panel */}
          <div className="editorial-interactive-panel">
            <div className="editorial-panel-header">
              <div className="editorial-logo">
                <Anchor size={18} className="text-[#c5a059]" />
                <span>Crossindia Cruises Archive</span>
              </div>
              <button
                className="editorial-close-btn"
                onClick={() => {
                  setIsSearchOpen(false);
                  setSearchQuery("");
                }}
              >
                <X size={20} />
                <span>CLOSE ARCHIVE</span>
              </button>
            </div>

            <div className="editorial-panel-main">
              <div className="editorial-search-section">
                <div className="editorial-search-box">
                  <Search className="editorial-search-icon" size={28} />
                  <input
                    type="text"
                    placeholder="Type to explore our curated paths..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    autoFocus
                  />
                </div>

                <div className="editorial-suggestions">
                  <span className="suggestion-label">JOURNEY CHANNELS:</span>
                  <div className="suggestion-tags">
                    {["Sundarbans", "Brahmaputra", "Ganges", "Chambal", "Heritage", "Premium"].map((tag) => (
                      <button
                        key={tag}
                        className={`suggestion-tag ${searchQuery === tag ? 'active' : ''}`}
                        onClick={() => setSearchQuery(tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="editorial-results-container">
                {searchResults.length > 0 ? (
                  <div className="editorial-results-list">
                    {searchResults.map((result) => (
                      <div key={`${result.type}-${result.id}`}>
                        <Link
                          to={result.link}
                          className="editorial-result-item"
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery("");
                          }}
                        >
                          <div className="result-img-mini">
                            <img src={result.image} alt="" />
                          </div>
                          <div className="result-text-main">
                            <div className="result-type-badge">{result.type} Discovery</div>
                            <h3>{result.title}</h3>
                            <div className="result-action">
                              <span>VIEW DETAIL</span>
                              <ChevronRight size={14} />
                            </div>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="editorial-idle-state">
                    <Compass className="editorial-idle-icon" strokeWidth={0.5} size={80} />
                    <h3>Awaiting Your Destination</h3>
                    <p>Our archive awaits your inquiry. Search for specific rivers, itineraries, or cultural landmarks.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="editorial-panel-footer">
              <div className="editorial-status">
                <Activity size={14} className="animate-pulse text-[#c5a059]" />
                <span>{searchResults.length} matches found in deep archive</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
