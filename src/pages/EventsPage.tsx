import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, ArrowRight } from 'lucide-react';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { ENQUIRY_KEYWORDS, SEO_KEYWORDS } from '../config/seoKeywords';
import { events } from '../data/eventData';
import './EventsPage.css';
import '../components/Recent_events.css';
// just  for marking  before payment pages in commit history
const EventsPage: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);
             /// seo basic done 
    return (
        <div className="events-page-wrapper">
            <SEO
                title="Best Cruise Events India - Festivals, Celebrations & Special Experiences | CrossIndia Cruises"
                description="Discover cruise events and festivals in India. India Boat & Marine Show Kochi, Nehru Trophy Boat Race, Gangasagar Mela, Island Tourism Festival Andaman, Kochi-Muziris Biennale, Brahmaputra Kite Festival and more. Book event tickets with confirmation."
                keywords={`${ENQUIRY_KEYWORDS}, ${SEO_KEYWORDS.eventsListing.all}`}
                url="/events"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Events', url: '/events' }
                ]}
                isCollectionPage={true}
                items={events.map(event => ({
                    name: event.title,
                    url: `/event/${event.id}`,
                    image: event.imageUrl,
                    description: event.summary || event.title
                }))}
            />
            <TopBar />
            <Navbar />

            <main className="events-page-content">
                {/* Premium Hero */}
                <section className="events-page-hero">
                    <div className="events-page-hero-overlay"></div>
                    <div className="events-page-hero-content">
                        <span className="events-page-subtitle">Stay Updated</span>
                        <h1 className="events-page-title">Recent Events</h1>
                        <p className="events-page-description">
                            The latest happenings, environmental initiatives, and cultural celebrations
                            from across India's magnificent river systems.
                        </p>
                    </div>
                </section>

                <div className="events-page-main-container">
                    <section id="events" className="events-section">
                        <div className="events-container">
                            {/* Events Grid */}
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
                        </div>
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default EventsPage;
