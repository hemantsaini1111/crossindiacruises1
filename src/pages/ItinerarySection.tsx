import React, { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, MapPin, MoveRight, Ship, Compass, Waves, Anchor, Home, Activity, Search, Loader2 } from "lucide-react";
import { Link } from "react-router-dom";
import sketchShip from '../assets/sketchdesign/boat-routing.png';
import sketchAnchor from '../assets/sketchdesign/boats.png';
import { useItinerariesList } from '../hooks/useItineraries';
import { useItineraryRatingsMap } from '../hooks/useItineraryRatingsMap';
import { getDisplayRatingValue } from '../utils/itineraryRating';
import ItineraryRatingBar from '../components/ItineraryRatingBar';
import './ItinerarySection.css';

import cruiseActive from '../assets/tabicons/cruises/logo_blue.png';
import cruiseInactive from '../assets/tabicons/cruises/logo_black.png';
import packageActive from '../assets/tabicons/packages/travel_blue.png';
import packageInactive from '../assets/tabicons/packages/travel_black.png';
import sportActive from '../assets/tabicons/sport/jetski_blue.png';
import sportInactive from '../assets/tabicons/sport/jetski_black.png';
import yachtActive from '../assets/tabicons/yachts/sailboat_blue.png';
import yachtInactive from '../assets/tabicons/yachts/sailboat_black.png';
import houseboatActive from '../assets/tabicons/houseboat/houseboat_blue.png';
import houseboatInactive from '../assets/tabicons/houseboat/houseboat_black.png';
import cruiseEventsActive from '../assets/tabicons/rafting/riverraftingblue.png';
import cruiseEventsInactive from '../assets/tabicons/rafting/riverraftingblack.png';
import { useItineraryCategories } from '../hooks/useItineraryCategories';

const STATIC_CATEGORY_TABS = [
  {
    name: "Cruise Events",
    icon: Activity,
    activeIcon: cruiseEventsActive,
    inactiveIcon: cruiseEventsInactive
  },
  {
    name: "Cruises",
    icon: Ship,
    activeIcon: cruiseActive,
    inactiveIcon: cruiseInactive,
    isNew: true
  },
  {
    name: "Tour Packages",
    icon: Compass,
    activeIcon: packageActive,
    inactiveIcon: packageInactive
  },
  {
    name: "Water Sport",
    icon: Waves,
    activeIcon: sportActive,
    inactiveIcon: sportInactive
  },
  {
    name: "Yachts",
    icon: Anchor,
    activeIcon: yachtActive,
    inactiveIcon: yachtInactive,
    isNew: true
  },
  {
    name: "House Boat",
    icon: Home,
    activeIcon: houseboatActive,
    inactiveIcon: houseboatInactive
  }
] as const;

const Itenary: React.FC = () => {
  const { categories: dbCategories } = useItineraryCategories();

  const categoryConfig = useMemo(() => {
    const dbByName = new Map(dbCategories.map((c) => [c.name, c]));
    const merged = STATIC_CATEGORY_TABS.map((tab) => {
      const row = dbByName.get(tab.name);
      if (row?.iconUrl && row?.iconHoverUrl) {
        return {
          ...tab,
          activeIcon: row.iconHoverUrl,
          inactiveIcon: row.iconUrl,
        };
      }
      return { ...tab };
    });
    const staticNames = new Set<string>(STATIC_CATEGORY_TABS.map((t) => t.name));
    const extras = dbCategories
      .filter((c) => !staticNames.has(c.name))
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .map((c) => ({
        name: c.name,
        icon: Ship,
        activeIcon: c.iconHoverUrl,
        inactiveIcon: c.iconUrl,
      }));
    return [...merged, ...extras];
  }, [dbCategories]);

  const [activeCategory, setActiveCategory] = useState<string>("Cruise Events");
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const { items: itinerariesFromApi, loading, error } = useItinerariesList();
  const PINNED_FIRST_SLUG = 'ilish-festival-sundarbans';
  const filteredItineraries = itinerariesFromApi
    .filter((item) => (item.category || 'Cruises') === activeCategory)
    .filter((item) => item.showOnHomepage ?? true)
    .sort((a, b) => {
      // Pin ilish-festival-sundarbans to the very first position
      if (a.slug === PINNED_FIRST_SLUG) return -1;
      if (b.slug === PINNED_FIRST_SLUG) return 1;

      const aOrder = a.homepageOrder ?? Number.MAX_SAFE_INTEGER;
      const bOrder = b.homepageOrder ?? Number.MAX_SAFE_INTEGER;

      if (aOrder !== bOrder) return aOrder - bOrder;
      return a.name.localeCompare(b.name);
    });
  const allNeededSlugs = Array.from(new Set([
    ...filteredItineraries.map((i) => i.slug),
    ...itinerariesFromApi.filter((i) => (i.category || 'Cruises') === 'Cruises').map((i) => i.slug)
  ]));
  const { ratingsBySlug } = useItineraryRatingsMap(allNeededSlugs);

  const cruisesItineraries = itinerariesFromApi
    .filter((item) => (item.category || 'Cruises') === 'Cruises')
    .filter((item) => item.showOnHomepage ?? true)
    .sort((a, b) => {
      const aOrder = a.homepageOrder ?? Number.MAX_SAFE_INTEGER;
      const bOrder = b.homepageOrder ?? Number.MAX_SAFE_INTEGER;
      if (aOrder !== bOrder) return aOrder - bOrder;
      return a.name.localeCompare(b.name);
    });

  const renderItineraryCard = (item: any, index: number, keyPrefix: string) => (
    <Link
      key={`${keyPrefix}-${item.slug}`}
      to={item.link}
      className="itenary-card-link"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: index * 0.2 }}
        className="itenary-card"
      >
        <div className="itenary-card-image-wrapper">
          <img src={item.image} alt={item.name} className="itenary-card-image" />
          {item.tag ? <div className="itenary-card-tag">{item.tag}</div> : null}
          <div className="itenary-card-overlay"></div>
        </div>

        <div className="itenary-card-content">
          <div className="premium-journey-visual">
            <MapPin size={14} className="text-teal-600" />
            <span className="journey-text">{item.startPoint || item.location || '—'}</span>
            <MoveRight size={14} className="text-teal-600" />
            <span className="journey-text">{item.endPoint || item.location || '—'}</span>
          </div>

          <h3 className="itenary-card-title">{item.name}</h3>
          <ItineraryRatingBar
            className="itenary-card-rating"
            rating={getDisplayRatingValue(ratingsBySlug[item.slug])}
            reviewCount={ratingsBySlug[item.slug]?.reviewCount ?? 0}
            compact
          />
          <p className="itenary-card-description">{item.subtitle?.trim() || item.fullDescription?.trim() || ''}</p>

          <div className="itenary-card-footer">
            <div className="itenary-price-wrapper">
              <span className="price-label">Starting from</span>
              <span className="price-amount">{item.price ? (item.price.startsWith('₹') ? item.price : `₹ ${item.price}`) : '—'}</span>
            </div>
            <div className="itenary-view-btn">
              <span>View Details</span>
              <ArrowRight size={18} />
            </div>
          </div>
        </div>
      </motion.div>
    </Link>
  );

  return (
    <section id="itinerary" className="itenary-section">
      <img src={sketchShip} alt="" className="itenary-sketch-ship" />
      <img src={sketchAnchor} alt="" className="itenary-sketch-anchor" />
      <div className="itenary-container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="itenary-header"
        >
          <div className="itenary-label">
            <span>Curated Journeys</span>
          </div>
          <h2 className="itenary-title">Exclusive Itineraries</h2>
          <p className="itenary-subtitle">Embark on a voyage of discovery through India's most iconic waterways.</p>
        </motion.div>
      </div>

      {/* Category Navigation Tabs - Full Width */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6, delay: 0.2 }}
        className="category-nav-container"
      >
        <div className="category-nav">
          {categoryConfig.map(({ name, icon: Icon, activeIcon, inactiveIcon }) => {
            const isActive = activeCategory === name;
            const useActiveIcon = isActive || hoveredCategory === name;
            return (
              <button
                key={name}
                type="button"
                onClick={() => setActiveCategory(name)}
                onMouseEnter={() => setHoveredCategory(name)}
                onMouseLeave={() => setHoveredCategory(null)}
                className={`category-tab ${isActive ? 'active' : ''}`}
              >
                <div className="category-icon-wrapper">
                  {activeIcon && inactiveIcon ? (
                    <img
                      src={useActiveIcon ? activeIcon : inactiveIcon}
                      alt={name}
                      className="category-custom-icon"
                    />
                  ) : (
                    <Icon
                      size={44}
                      className={`category-icon ${isActive ? 'active' : ''}`}
                    />
                  )}
                </div>
                <span className="category-label">{name}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="itenary-container">

        {/* Filtered Itineraries Grid */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeCategory}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="itenary-grid"
          >
            {loading ? (
              <div className="itenary-grid-loading" style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'center', padding: '2rem' }}>
                <Loader2 size={32} className="animate-spin" style={{ color: 'var(--teal-600, #0d9488)' }} />
              </div>
            ) : error ? (
              <p className="itenary-grid-error" style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#64748b', padding: '2rem' }}>{error}</p>
            ) : (
              filteredItineraries.slice(0, 12).map((item, index) => renderItineraryCard(item, index, 'tabbed'))
            )}
          </motion.div>
        </AnimatePresence>

        {/* Permanent Cruises Showcase */}
        {activeCategory !== 'Cruises' && cruisesItineraries.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <div className="itenary-header" style={{ marginBottom: '2rem' }}>
              <div className="itenary-label">
                <span>Discover</span>
              </div>
              <h2 className="itenary-title">Featured Cruises</h2>
            </div>
            <div className="itenary-grid">
              {cruisesItineraries.slice(0, 4).map((item, index) => renderItineraryCard(item, index, 'featured-cruises'))}
            </div>
          </div>
        )}

        <div className="itenary-actions-container">
          <Link to="/browse" className="wp-view-more-routes-btn">
            Browse All <Search size={16} />
          </Link>
        </div>
      </div>

    </section>
  );
}


export default Itenary;