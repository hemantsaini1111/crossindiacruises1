import React from "react";
import { Calendar, MapPin, Clock, ArrowRight, ExternalLink } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { events } from '../data/eventData';
import './Recent_events.css';

const RecentEvents: React.FC = () => {
  const location = useLocation();
  const isEventsPage = location.pathname === '/events';

  return (
    <section id="events" className="events-section">
      <div className="events-container">
        {/* Simple Header */}
        <div className="events-header">
          <h2 className="events-title">Recent Events</h2>
          <p className="events-subtitle">Discover the latest stories, upcoming voyages, and cultural celebrations<br /> from across India's majestic riverways.</p>
        </div>

        {/* 4-Column Grid */}
        <div className="events-grid">
          {events.map((event) => (
            <Link
              key={event.id}
              to={`/event/${event.id}`}
              className="event-card-link"
            >
              <article className="event-card">
                {/* Event Image */}
                <div className="event-image">
                  <img src={event.imageUrl} alt={event.title} />
                  <span className="event-category">{event.category}</span>
                </div>

                {/* Event Content */}
                <div className="event-content">
                  <h3 className="event-title">{event.title}</h3>
                  <p className="event-summary">{event.summary}</p>

                  <div className="event-details">
                    <div className="event-detail">
                      <Calendar size={14} />
                      <span>{event.date}</span>
                    </div>
                    <div className="event-detail">
                      <MapPin size={14} />
                      <span>{event.location}</span>
                    </div>
                    {event.time && (
                      <div className="event-detail">
                        <Clock size={14} />
                        <span>{event.time}</span>
                      </div>
                    )}
                  </div>

                  <div className="event-link">
                    Read More
                    <ArrowRight size={14} />
                  </div>
                </div>
              </article>
            </Link>
          ))}
        </div>

        {/* Simple Footer */}
        {!isEventsPage && (
          <div className="events-footer">
            <Link to="/events" className="view-all-button">
              View All Updates
              <ExternalLink size={16} />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
};

export default RecentEvents;