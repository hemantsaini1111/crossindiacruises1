import React from 'react';
import { MapPin, Clock, ArrowRight, MoveRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { popularRoutes } from '../data/routeData';
import './Routes.css';

const Routes: React.FC = () => {
  return (
    <section id="routes" className="wp-routes-section">
      <div className="wp-block-container">
        {/* Header Block */}
        <header className="wp-routes-header">
          <div className="wp-block-header-content">
            <span className="wp-routes-label">Journey Map</span>
            <h2 className="wp-routes-title">Popular Indian River Routes</h2>
            <p className="wp-routes-description">
              Navigate through the heart of India. From the spiritual ghats of the Ganges to the
              lush greenery of the Backwaters, choose your path to adventure.
            </p>
          </div>
        </header>

        {/* Routes Grid Block */}
        <div className="wp-routes-grid">
          {popularRoutes.map((route) => (
            <Link
              key={route.id}
              to={`/route/${route.id}`}
              className="wp-route-card-link"
            >
              <article
                className="wp-route-card"
                role="article"
                aria-labelledby={`route-title-${route.id}`}
              >
                {/* Featured Image Block */}
                <div className="wp-route-image-wrapper">
                  <img
                    src={route.image}
                    alt={`${route.name} - River cruises route from ${route.startPoint} to ${route.endPoint}`}
                    className="wp-route-image"
                    loading="lazy"
                  />
                  <div className="wp-route-duration-badge">
                    <Clock size={14} aria-hidden="true" />
                    <span>{route.duration.split(' ')[0]} {route.duration.split(' ')[1]}</span>
                  </div>
                </div>

                {/* Content Block */}
                <div className="wp-route-content">
                  <header className="wp-route-header">
                    <h3 id={`route-title-${route.id}`} className="wp-route-name">{route.name}</h3>
                  </header>

                  {/* Route Path Block */}
                  <div className="wp-route-path-visual">
                    <MapPin size={16} className="wp-path-icon" aria-hidden="true" />
                    <span className="wp-route-point">{route.startPoint}</span>
                    <MoveRight size={16} className="wp-route-arrow" aria-hidden="true" />
                    <span className="wp-route-point">{route.endPoint}</span>
                  </div>

                  {/* Highlights Block */}
                  <div className="wp-route-highlights">
                    <ul className="wp-highlights-list" role="list">
                      {route.highlights.map((tag, idx) => (
                        <li key={idx} className="wp-highlight-tag" role="listitem">{tag}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Footer Block */}
                  <footer className="wp-route-footer">
                    <div className="wp-route-price">
                      <span className="wp-price-label">Travel Distance</span>
                      <span className="wp-price-value">{route.distance}</span>
                    </div>
                    <div className="wp-view-route-btn" aria-label={`View details for ${route.name} route`}>
                      <ArrowRight size={18} aria-hidden="true" />
                    </div>
                  </footer>
                </div>
              </article>
            </Link>
          ))}
        </div>

        {/* View More Button */}
        <div style={{ textAlign: 'center', marginTop: '40px' }}>
          <Link to="/all-river-routes" className="wp-view-more-routes-btn">
            View All Routes <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Routes;