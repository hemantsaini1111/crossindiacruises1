import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Calendar, MapPin, Clock, ArrowLeft, CheckCircle, Anchor, X, MoveRight, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { events } from '../data/eventData';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { getEventKeywords } from '../config/seoKeywords';
import compassBg from '../assets/directioon_compss3.png';
import shipSketch from '../assets/sketchdesign/sketchship.png';
import './EventDetail.css';

const EventDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const event = events.find(e => e.id === Number(id));
    const [selectedImage, setSelectedImage] = useState<{ image: string, caption: string } | null>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [id]);

    if (!event) {
        return (
            <>
                <SEO title="Event Not Found" description="This event could not be found." url="/events" noindex />
                <div className="flex flex-col items-center justify-center min-h-screen">
                    <h2 className="text-2xl font-bold mb-4">Event not found</h2>
                    <Link to="/" className="text-blue-600 hover:underline">Back to Home</Link>
                </div>
            </>
        );
    }

    const eventImage = event.imageUrl.startsWith('http') ? event.imageUrl : `https://crossindiacruises.com${event.imageUrl}`;

    return (
        <div className="event-detail-wrapper">
            <SEO
                title={`${event.title} - Cruise Event in ${event.location} | CrossIndia Cruises`}
                description={event.summary || `Book tickets for ${event.title} - a cruise event in ${event.location}. Cruise celebrations, cultural festivals, and experiences on India's waterways. PNR confirmation and event details.`}
                keywords={getEventKeywords(event)}
                image={eventImage}
                url={`/event/${event.id}`}
                type="article"
                publishedTime={event.date}
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Events', url: '/events' },
                    { name: event.title, url: `/event/${event.id}` }
                ]}
                images={event.gallery?.map((galleryItem) => ({
                    url: galleryItem.image,
                    caption: galleryItem.caption || event.title,
                    name: event.title
                }))}
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'Event',
                    name: event.title,
                    description: event.summary,
                    startDate: event.date,
                    eventStatus: 'https://schema.org/EventScheduled',
                    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
                    location: {
                        '@type': 'Place',
                        name: event.location,
                        address: {
                            '@type': 'PostalAddress',
                            addressLocality: event.location,
                            addressCountry: 'IN'
                        }
                    },
                    image: eventImage,
                    organizer: {
                        '@type': 'Organization',
                        name: 'CrossIndia Cruises',
                        url: 'https://crossindiacruises.com',
                        logo: 'https://crossindiacruises.com/logo.png'
                    },
                    offers: {
                        '@type': 'Offer',
                        availability: 'https://schema.org/InStock',
                        url: `https://crossindiacruises.com/event/${event.id}`
                    }
                }}
            />
            <TopBar />
            <Navbar />

            <main className="event-detail-main">
                {/* Scrapbook Style Header */}
                <section className="event-header-magazine">
                    <div className="event-header-container">
                        <div className="event-header-text">
                            <div className="event-breadcrumb">
                                <Link to="/events">Our News</Link> / <span>{event.category}</span>
                            </div>
                            <h1 className="event-magazine-title">{event.title}</h1>
                            <p className="event-magazine-summary">{event.summary}</p>

                            {/* <div className="event-action-bar">
                                <div className="event-read-time-badge">{event.readTime} Read</div>
                            </div> */}
                        </div>

                        <div className="event-header-image-box">
                            <div className="image-frame-magazine">
                                <div className="magazine-tape tape-tl"></div>
                                <div className="magazine-tape tape-tr"></div>
                                <div className="magazine-tape tape-bl"></div>
                                <div className="magazine-tape tape-br"></div>
                                <img src={event.imageUrl} alt={event.title} className="magazine-main-img" />
                                {/* <img src={cloudFrame} alt="" className="frame-overlay-magazine" /> */}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Event Pass Details Bar */}
                <section className="event-details-bar">
                    <div className="details-bar-container">
                        <div className="detail-pill">
                            <Calendar className="pill-icon" />
                            <div className="pill-content">
                                <span>Date</span>
                                <p>{event.date}</p>
                            </div>
                        </div>
                        <div className="detail-divider"></div>
                        <div className="detail-pill">
                            <MapPin className="pill-icon" />
                            <div className="pill-content">
                                <span>Location</span>
                                <p>{event.location}</p>
                            </div>
                        </div>
                        <div className="detail-divider"></div>
                        <div className="detail-pill">
                            <Clock className="pill-icon" />
                            <div className="pill-content">
                                <span>Time</span>
                                <p>{event.time || 'All Day'}</p>
                            </div>
                        </div>
                    </div>
                </section>

                {event.id === 9 && (
                    <section className="event-featured-itinerary-horizontal-section">
                        <div className="horizontal-itinerary-container">
                            <div className="horizontal-itinerary-card">
                                <div className="horizontal-card-image-wrap">
                                    <img src="/1.png" alt="Hilsa Festival Sundarbans" className="horizontal-card-img" />
                                    <span className="horizontal-card-duration-badge">1N2D</span>
                                </div>
                                <div className="horizontal-card-details">
                                    <div className="horizontal-card-header-row">
                                        <div className="horizontal-card-route">
                                            <span>Kolkata</span>
                                            <MoveRight size={14} className="route-arrow-icon" />
                                            <span>Kolkata</span>
                                        </div>
                                        <div className="horizontal-card-rating">
                                            <span className="star-icon">★</span>
                                            <span className="star-icon">★</span>
                                            <span className="star-icon">★</span>
                                            <span className="star-icon">★</span>
                                            <span className="star-icon half">★</span>
                                            <span className="rating-value">4.6</span>
                                        </div>
                                    </div>

                                    <h3 className="horizontal-card-title">Hilsa Festival Sundarbans</h3>
                                    
                                    <p className="horizontal-card-description">
                                        A complete 1 Night / 2 Days group tour from Kolkata celebrating the Hilsa Festival — boat cruise, mouthwatering culinary delights, cultural events and wildlife exploration.
                                    </p>
                                    
                                    <div className="horizontal-card-footer">
                                        <div className="horizontal-price-group">
                                            <span className="price-label">STARTING FROM</span>
                                            <span className="price-amount">₹ 6000</span>
                                        </div>
                                        <Link to="/itinerary/hilsa-festival-sundarbans" className="horizontal-view-btn">
                                            <span>VIEW DETAILS</span>
                                            <ArrowRight size={16} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                <section className="event-body-section">
                    <img src={compassBg} alt="" className="body-decoration-compass" />
                    <div className="event-body-container">
                        <div className="event-back-top">
                            <Link to="/events" className="back-link-nautical">
                                <ArrowLeft size={16} />
                                Back to Journal
                            </Link>
                        </div>

                        {/* Magazine Style Editorial Content */}
                        <div className="magazine-editorial-layout">
                            {/* Column 1: Lead Content & Dropcap */}
                            <div className="editorial-main-column">
                                <div className="editorial-lead-box">
                                    {(() => {
                                        const plainText = event.content.replace(/<[^>]*>/g, '').trim();
                                        return (
                                            <>
                                                <div className="lead-dropcap">{plainText.charAt(0)}</div>
                                                <div
                                                    className="lead-text"
                                                    dangerouslySetInnerHTML={{
                                                        __html: plainText.substring(1, 200) + '...'
                                                    }}
                                                />
                                            </>
                                        );
                                    })()}
                                </div>

                                <div className="editorial-divider-line"></div>

                                <div className="editorial-content-columns">
                                    <div className="article-body" dangerouslySetInnerHTML={{ __html: event.content }} />
                                </div>

                                <div className="editorial-pull-quote">
                                    <div className="quote-mark">"</div>
                                    <blockquote className="quote-text">
                                        The river has a way of speaking to those who listen. This event was a symphony of water, wind, and wonder.
                                    </blockquote>
                                    <cite className="quote-author">— River Journal, Vol 24</cite>
                                </div>
                            </div>

                            {/* Column 2: Visual Sidebars */}
                            <aside className="editorial-sidebar">
                                <div
                                    className="sidebar-image-card card-tilt-right cursor-pointer"
                                    onClick={() => event.gallery?.[0] && setSelectedImage(event.gallery[0])}
                                >
                                    <div className="magazine-tape tape-tl"></div>
                                    {event.gallery && event.gallery[0] && (
                                        <img src={event.gallery[0].image} alt={event.gallery[0].caption} />
                                    )}
                                </div>

                                <div className="sidebar-chronicle-abstract">
                                    <div className="abstract-line"></div>
                                    <div className="abstract-inner">
                                        <span className="abstract-label">Narrative Focus</span>
                                        <h4 className="abstract-title">{event.category}</h4>
                                        <p className="abstract-desc">
                                            A curated exploration of {event.location}, unveiling the deeper stories of the waterway.
                                        </p>
                                        <div className="abstract-meta">
                                            <span>Vol. 0{event.id}</span>
                                            <div className="meta-dot"></div>
                                            <span>Archives</span>
                                        </div>
                                    </div>
                                    <div className="abstract-line"></div>
                                </div>

                                <div
                                    className="sidebar-image-card card-tilt-left cursor-pointer"
                                    onClick={() => event.gallery?.[1] && setSelectedImage(event.gallery[1])}
                                >
                                    <div className="magazine-tape tape-tr"></div>
                                    {event.gallery && event.gallery[3] && (
                                        <img src={event.gallery[3].image} alt={event.gallery[1].caption} />
                                    )}
                                </div>
                            </aside>
                        </div>

                        {/* The Visual Narrative - Masonry Style Gallery */}
                        <div className="visual-narrative-section">
                            <div className="narrative-header">
                                <span className="narrative-subtitle">The Visual Narrative</span>
                                <h2 className="narrative-title">Moments Captured</h2>
                                <div className="journal-line"></div>
                            </div>

                            <div className="narrative-grid">
                                {event.gallery && event.gallery.map((item, index) => {
                                    // Calculate position class (1-4 repeats)
                                    const posIndex = (index % 4) + 1;
                                    return (
                                        <div
                                            key={index}
                                            className={`narrative-item pos-${posIndex} cursor-pointer`}
                                            onClick={() => setSelectedImage(item)}
                                        >
                                            <div className="narrative-img-wrapper">
                                                <img src={item.image} alt={item.caption} />
                                            </div>
                                        </div>
                                    );
                                })}
                                {(!event.gallery || event.gallery.length === 0) && (
                                    <p className="text-gray-500 italic text-center w-full col-span-12">No additional moments captured for this event.</p>
                                )}
                            </div>
                        </div>

                        {/* Highlights & Note Overlapping */}
                        <div className="event-outro-grid">
                            <div className="outro-highlights shadow-soft">
                                <h3>Event Highlights</h3>
                                <div className="highlights-pills">
                                    {event.highlights.map((item, idx) => (
                                        <div key={idx} className="highlight-pill-dark">
                                            <CheckCircle size={18} className="check-icon-gold" />
                                            <span>{item}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="captain-note-magazine">
                                <img src={shipSketch} alt="" className="ship-sketch-bg" />
                                <div className="note-content">
                                    <div className="note-header">
                                        <Anchor size={20} />
                                        <span>Captain's Signature</span>
                                    </div>
                                    <p className="note-text-italic">
                                        "{event.captainsNote || "This event represents the very essence of why we sail. It's not just about the destination, but the collective spirit of the river and the stories we create together."}"
                                    </p>
                                    <div className="note-author">— Capt. A. Sharma</div>
                                </div>
                            </div>
                        </div>


                    </div>
                    <div style={{ height: '60px' }}></div>
                </section>
            </main >

            {/* Lightbox Modal */}
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-4 md:p-10"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedImage(null)}
                    >
                        <motion.button
                            className="absolute top-6 right-6 text-white hover:text-[#3c6e71] transition-colors"
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setSelectedImage(null)}
                        >
                            <X size={40} />
                        </motion.button>

                        <motion.div
                            className="relative max-w-5xl w-full h-full flex flex-col items-center justify-center gap-6"
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img
                                src={selectedImage.image}
                                alt={selectedImage.caption}
                                className="max-h-[80vh] w-auto max-w-full object-contain shadow-2xl rounded-lg border border-white/10"
                            />
                            <div className="text-center bg-black/50 backdrop-blur-md p-4 rounded-xl border border-white/10">
                                <h4 className="text-white font-serif text-2xl italic">{selectedImage.caption}</h4>
                                <div className="w-16 h-0.5 bg-[#3c6e71] mx-auto mt-3"></div>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Footer />
        </div >
    );
};

export default EventDetail;
