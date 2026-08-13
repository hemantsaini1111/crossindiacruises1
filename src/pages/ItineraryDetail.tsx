import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Check, X, Ship,
    MapPin, ChevronDown, Clock, Info, IndianRupee
} from 'lucide-react';
import { TopBar, Navbar, Footer, SailPassBanner } from '../components';
import SEO from '../components/SEO';
import { useItineraryBySlug } from '../hooks/useItineraries';
import type { QuickStat, DayPlan, ItineraryTimeEvent } from '../types/itinerary';
import { getItineraryMetaKeywords } from '../config/seoKeywords';
import { useAuth } from '../context/AuthContext';
import { sailpassService } from '../services/sailpassService';
import { sailPassTiers } from '../data/sailpassTiers';
import type { SailPassTier } from '../types/sailpass';
import { bookingService } from '../services/bookingService';
import { reviewService } from '../services/reviewService';
import ItineraryRatingBar from '../components/ItineraryRatingBar';
import { useItineraryRatingSummary } from '../hooks/useItineraryRatingSummary';
import { getDisplayRatingValue } from '../utils/itineraryRating';
import { richTextHtmlToPlainText } from '../utils/richTextToPlainText';
import './ItineraryDetail.css';
// Default sketch images (fallback if not provided in data)
import defaultSketchShip from '../assets/sketchdesign/sketchship.png';
import defaultSketchAnchor from '../assets/sketchdesign/ankorimage.png';
import defaultShipSketchFooter from '../assets/shipsketch_footer.png';

const ScrollAutoPlayVideo: React.FC<{ src: string }> = ({ src }) => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const el = videoRef.current;
        if (!el) return;

        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        el.play().catch((e) => console.log('Autoplay blocked:', e));
                    } else {
                        el.pause();
                    }
                });
            },
            { threshold: 0.5 }
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, []);

    return (
        <video
            ref={videoRef}
            src={src}
            autoPlay
            loop
            controls
            playsInline
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
        />
    );
};

const ReviewCard: React.FC<{ review: any }> = ({ review }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    
    const maxLength = 250;
    const shouldTruncate = review.reviewText.length > maxLength;
    
    let textToDisplay = review.reviewText;
    if (shouldTruncate && !isExpanded) {
        textToDisplay = review.reviewText.substring(0, maxLength) + '...';
    }

    return (
        <div className="voyage-review-card">
            <div className="voyage-review-card-head">
                <div>
                    <span className="voyage-review-name">{review.travelerName || 'Guest'}</span>
                    <span className="voyage-review-date">
                        {new Date(review.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                        })}
                    </span>
                </div>
                <div className="voyage-review-stars">
                    <ItineraryRatingBar
                        rating={review.overallRating}
                        reviewCount={0}
                        compact
                    />
                </div>
            </div>
            <div className="voyage-review-breakdown">
                <span>Experience {review.experienceRating}/5</span>
                <span>Service {review.serviceRating}/5</span>
                <span>Cleanliness {review.cleanlinessRating}/5</span>
                <span>Value {review.valueRating}/5</span>
            </div>
            <div className="voyage-review-text">
                {textToDisplay.startsWith('**') ? (
                    (() => {
                        const parts = textToDisplay.split('\n\n');
                        const title = parts[0].replace(/\*\*/g, '');
                        const body = parts.slice(1).join('\n\n');
                        return (
                            <>
                                <h4 className="voyage-review-title">{title}</h4>
                                <p className="voyage-review-body-text">{body}</p>
                            </>
                        );
                    })()
                ) : (
                    <p className="voyage-review-body-text">{textToDisplay}</p>
                )}
                {shouldTruncate && (
                    <button 
                        onClick={() => setIsExpanded(!isExpanded)}
                        className="voyage-review-view-more"
                        style={{ background: 'none', border: 'none', color: 'var(--voyage-teal)', fontWeight: 'bold', cursor: 'pointer', padding: '5px 0', fontSize: '0.9rem', marginTop: '5px' }}
                    >
                        {isExpanded ? 'View Less' : 'View More'}
                    </button>
                )}
            </div>
        </div>
    );
};

const ItineraryDetail: React.FC = () => {
    const { id: slug } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [hasMembership, setHasMembership] = useState(false);
    const [memberTier, setMemberTier] = useState<SailPassTier | null>(null);
    const [canReviewItinerary, setCanReviewItinerary] = useState(false);
    const [reviewEligibilityLoading, setReviewEligibilityLoading] = useState(true);

    const { data, loading, error } = useItineraryBySlug(slug);
    const { summary: ratingSummary } = useItineraryRatingSummary(slug);

    const renderIcon = (iconType: string) => {
        switch (iconType) {
            case "Clock": return <Clock size={24} className="text-teal-400" />;
            case "MapPin": return <MapPin size={24} className="text-teal-400" />;
            case "Ship": return <Ship size={24} className="text-teal-400" />;
            case "Price": return <IndianRupee size={24} className="text-teal-400" />;
            default: return <Info size={24} className="text-teal-400" />;
        }
    };


    const [activeVersion, setActiveVersion] = useState<string>('');
    const [openFaq, setOpenFaq] = useState<number | null>(null);
    const [reviews, setReviews] = useState<any[]>([]);
    const [reviewsLoading, setReviewsLoading] = useState(true);

    const scrollRef = useRef<HTMLDivElement>(null);
    const [isHovered, setIsHovered] = useState(false);

    useEffect(() => {
        const container = scrollRef.current;
        if (!container || reviews.length === 0) return;

        let animationFrameId: number;
        const scrollSpeed = 0.8; // Smooth scrolling speed

        const scroll = () => {
            if (!isHovered) {
                container.scrollLeft += scrollSpeed;
                const halfWidth = container.scrollWidth / 2;
                if (container.scrollLeft >= halfWidth) {
                    container.scrollLeft -= halfWidth;
                }
            }
            animationFrameId = requestAnimationFrame(scroll);
        };

        animationFrameId = requestAnimationFrame(scroll);
        return () => cancelAnimationFrame(animationFrameId);
    }, [reviews, isHovered]);

    const [isEnquiryModalOpen, setIsEnquiryModalOpen] = useState(false);
    const [enquirySuccess, setEnquirySuccess] = useState(false);
    const [enquiryForm, setEnquiryForm] = useState({
        fullName: '',
        email: '',
        phone: '',
        destination: '',
        travelDate: '',
        adults: '1',
        children: '0',
        cabinPreference: '',
        message: ''
    });

    useEffect(() => {
        if (data) {
            setEnquiryForm(prev => ({
                ...prev,
                destination: data.location || data.category || 'Sundarbans'
            }));
        }
    }, [data]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [slug]);

    // Auto-open enquiry modal when redirected from booking page with ?enquiry=open
    const location = useLocation();
    useEffect(() => {
        const params = new URLSearchParams(location.search);
        if (params.get('enquiry') === 'open') {
            setIsEnquiryModalOpen(true);
        }
    }, [location.search]);

    const [showHeroText, setShowHeroText] = useState(true);

    // Auto-hide hero text for itineraries with video background only on mobile
    useEffect(() => {
        const isVideoHero = slug === 'sunderban-1n2d' || slug === 'sunderbanspiratesparty' || data?.name?.toLowerCase().includes('pirate');
        if (isVideoHero) {
            setShowHeroText(true);
            const timer = setTimeout(() => {
                if (window.innerWidth <= 768) {
                    setShowHeroText(false);
                }
            }, 3500); // Wait 3.5 seconds before hiding
            
            // Re-show if resized to desktop
            const handleResize = () => {
                if (window.innerWidth > 768) {
                    setShowHeroText(true);
                }
            };
            window.addEventListener('resize', handleResize);
            
            return () => {
                clearTimeout(timer);
                window.removeEventListener('resize', handleResize);
            };
        } else {
            setShowHeroText(true);
        }
    }, [slug, data?.name]);

    useEffect(() => {
        if (!slug) return;
        setReviewsLoading(true);
        reviewService.getApprovedReviewsByItinerarySlug(slug).then(({ data, error }) => {
            if (!error && data) {
                setReviews(data);
            }
            setReviewsLoading(false);
        });
    }, [slug]);

    // Check for SailPass membership
    useEffect(() => {
        if (user?.id) {
            sailpassService.checkMembershipStatus(user.id).then(({ hasMembership, tier }) => {
                setHasMembership(hasMembership);
                setMemberTier(tier);
            });
        }
    }, [user]);

    // Show review CTA only for users who actually purchased this itinerary
    useEffect(() => {
        const checkReviewEligibility = async () => {
            if (!user || !slug) {
                setCanReviewItinerary(false);
                setReviewEligibilityLoading(false);
                return;
            }

            setReviewEligibilityLoading(true);
            const { data: bookings } = await bookingService.getByUser();
            const normalizedSlug = slug.trim().toLowerCase();
            const hasPurchased = (bookings || []).some((booking) => {
                const bookingItinerary = (booking.itineraryId || '').trim().toLowerCase();
                const validStatus = booking.bookingStatus === 'confirmed' || booking.bookingStatus === 'completed';
                const payAtDockPending = (booking.paymentMethod === 'cash' || booking.paymentMethod === 'pay_at_dock')
                    && booking.paymentStatus === 'pending'
                    && booking.bookingStatus === 'pending';
                const paidOrConfirmed = booking.paymentStatus === 'paid' || validStatus || payAtDockPending;
                const notCancelled = booking.bookingStatus !== 'cancelled';
                return bookingItinerary === normalizedSlug && paidOrConfirmed && notCancelled;
            });

            if (!hasPurchased) {
                setCanReviewItinerary(false);
                setReviewEligibilityLoading(false);
                return;
            }

            // Prevent multiple reviews from the same user
            const { data: myReview, error } = await reviewService.getMyReviewByItinerarySlug(slug);
            if (error) {
                // If fetch fails, don't block (backend will enforce uniqueness)
                console.warn('[ItineraryDetail] Failed to fetch existing review:', error);
                setCanReviewItinerary(true);
                setReviewEligibilityLoading(false);
                return;
            }

            setCanReviewItinerary(!myReview);
            setReviewEligibilityLoading(false);
        };

        checkReviewEligibility();
    }, [user, slug]);

    if (loading) {
        return (
            <div className="itinerary-detail-voyage itinerary-detail-loading-screen">
                <TopBar />
                <Navbar />
                <div
                    className="itinerary-detail-loading__main"
                    role="status"
                    aria-live="polite"
                    aria-busy="true"
                >
                    <div className="itinerary-detail-loading__inner">
                        <Ship
                            className="itinerary-detail-loading__icon"
                            size={40}
                            strokeWidth={1.25}
                            aria-hidden
                        />
                        <div className="itinerary-detail-loading__spinner" aria-hidden />
                        <p className="itinerary-detail-loading__text">Loading itinerary</p>
                        <p className="itinerary-detail-loading__hint">Preparing your voyage details</p>
                    </div>
                </div>
            </div>
        );
    }

    if (error || !data) {
        return (
            <>
                <SEO title="Expedition Not Found" description="This expedition could not be found." url="/browse" noindex />
                <div className="flex flex-col items-center justify-center min-h-screen">
                    <Navbar />
                    <div className="text-center p-10">
                        <h2 className="text-2xl font-bold mb-6 font-outfit text-gray-800">
                            {error ? error : 'Expedition Not Found'}
                        </h2>
                        <Link to="/" className="text-teal-600 hover:underline">Return to Home</Link>
                    </div>
                    <Footer />
                </div>
            </>
        );
    }


    const versions = Object.keys(data.itineraries);
    const effectiveVersion = (activeVersion && versions.includes(activeVersion)) ? activeVersion : (versions[0] || '');

    // Fallback when a day has no image: hero for day 0, then cycle gallery
    const getJourneyImage = (dayIndex: number) => {
        if (dayIndex === 0) return data.heroImage;
        if (!data.gallery || data.gallery.length === 0) return data.heroImage;
        return data.gallery[dayIndex % data.gallery.length] || data.heroImage;
    };

    // Get dynamic content with fallbacks
    const content = data.content || {};
    const sketchImages = data.sketchImages || {};

    // Default values for all dynamic content
    const heroBadge = content.heroBadge || "Bespoke Expedition";
    const narrativeBadge = content.narrativeBadge || "The Narrative";
    const narrativeTitle = content.narrativeTitle || "The Call of the Estuary";
    const uspBadge = content.uspBadge || "Expedition Highlights";
    const uspTitle = content.uspTitle || "What Sets This Journey Apart";
    const journeyBadge = content.journeyBadge || "Voyage Plan";
    const journeyTitle = content.journeyTitle || "Expedition Protocol";
    const journeyVersionLabel = content.journeyVersionLabel || "{version} Expedition";
    const checklistBadge = content.checklistBadge || "Provisioning";
    const checklistTitle = content.checklistTitle || "Logistics & Protocol";
    const checklistDescription = content.checklistDescription || "Essential details about what's included and excluded in your expedition journey";
    const inclusionsBadge = content.inclusionsBadge || "The Protocol";
    const inclusionsTitle = content.inclusionsTitle || "Inclusions";
    const exclusionsBadge = content.exclusionsBadge || "Exclusions";
    const exclusionsTitle = content.exclusionsTitle || "Not Included";
    const galleryBadge = content.galleryBadge || "Chronicles";
    const galleryTitle = content.galleryTitle || "Visual Evidence";
    const faqBadge = content.faqBadge || "Knowledge Base";
    const faqTitle = content.faqTitle || "The Expedition Briefing";
    const faqDescription = content.faqDescription || "Crucial intelligence gathered for your upcoming voyage. Everything you need to know about safety, comfort, and protocol.";
    const faqSupportTitle = content.faqSupportTitle || "Need direct assistance?";
    const faqSupportText = content.faqSupportText || "Our lead expedition coordinators are available 24/7 for bespoke enquiries.";
    const faqSupportLink = content.faqSupportLink || "Connect with Coordinator";
    const ctaButton = content.ctaButton || "Reserve Now";

    // Sketch images with fallbacks
    const sketchShip = sketchImages.heroShip || defaultSketchShip;
    const shipSketchFooter = sketchImages.journeyShip || sketchImages.faqShip || defaultShipSketchFooter;
    const sketchChecklistShip = sketchImages.checklistShip || defaultSketchShip;
    const sketchGalleryAnchor = sketchImages.galleryAnchor || defaultSketchAnchor;

    const itineraryImage = (slug === 'ilish-festival-sundarbans' || slug === 'hilsa-festival-sundarbans')
        ? 'https://crossindiacruises.com/1.png'
        : slug === 'pirates-party-1-day-tour'
        ? 'https://crossindiacruises.com/1day.png'
        : slug === 'sunderban-ecovillage-1n2d'
        ? 'https://crossindiacruises.com/tiger-og.jpg'
        : slug === 'little-europe-bengal'
        ? 'https://crossindiacruises.com/little.png'
        : (data.heroImage.startsWith('http') ? data.heroImage : `https://crossindiacruises.com${data.heroImage}`);

    // Narrative: store as plain text (no HTML tags) but keep backward compatibility
    // for older records that may still contain HTML from RichTextEditor.
    const introTextPlain = richTextHtmlToPlainText(data.introText || '');
    const introTextPlainOneLine = introTextPlain.replace(/\s+/g, ' ').trim();

    const renderIntroText = (plain: string) => {
        const paragraphs = plain
            .split(/\n\s*\n/)
            .map((p) => p.trim())
            .filter(Boolean);

        if (paragraphs.length === 0) return null;

        return paragraphs.map((paragraph, idx) => {
            const lines = paragraph.split('\n');
            return (
                <p key={idx}>
                    {lines.map((line, lineIdx) => (
                        <React.Fragment key={lineIdx}>
                            {lineIdx > 0 ? <br /> : null}
                            {line}
                        </React.Fragment>
                    ))}
                </p>
            );
        });
    };

    // Page-specific title for better search ranking (e.g. "Sundarban Cruise - ..." for Sundarban itineraries)
    const isSundarban = (slug || '').toLowerCase().includes('sunderban') || (slug || '').toLowerCase().includes('sundarban');
    const seoTitle = isSundarban
        ? `Sundarban Cruise - ${data.name} | ${data.subtitle} | CrossIndia Cruises`
        : `${data.name} - ${data.subtitle} | Cruise Itinerary & Booking | CrossIndia Cruises`;

    return (
        <div className="itinerary-detail-voyage">
            <SEO
                title={seoTitle}
                    description={introTextPlainOneLine || `Experience ${data.name} - ${data.subtitle}. Verified cruise itinerary with day-by-day schedule, inclusions, exclusions, transparent pricing, and PNR confirmation. Book your cruise today.`}
                keywords={getItineraryMetaKeywords(slug || '', data.name)}
                image={itineraryImage}
                url={`/itinerary/${slug}`}
                type="article"
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Itineraries', url: '/browse' },
                    { name: data.name, url: `/itinerary/${slug}` }
                ]}
                faqs={data.faqs?.map(faq => ({ question: faq.q, answer: faq.a }))}
                images={data.gallery?.map((img, idx) => ({
                    url: img,
                    caption: `${data.name} - Image ${idx + 1}`,
                    name: `${data.name} Gallery`
                }))}
                howTo={[
                    {
                        name: 'Select Your Cruise',
                        text: `Choose ${data.name} from our itineraries page and review the detailed schedule, inclusions, and pricing.`,
                        image: data.heroImage
                    },
                    {
                        name: 'Check Availability',
                        text: 'Review available dates and duration options. Check the quick stats for duration, location, and other details.',
                        image: data.gallery?.[0] || data.heroImage
                    },
                    {
                        name: 'Complete Booking',
                        text: 'Click "Reserve Now" to proceed to secure checkout. Fill in passenger details and complete payment.',
                        image: data.gallery?.[1] || data.heroImage
                    },
                    {
                        name: 'Receive Confirmation',
                        text: 'Receive booking confirmation with PNR. Present your booking ID at the cruise counter.',
                        image: data.gallery?.[2] || data.heroImage
                    }
                ]}
                offer={data.pricing ? {
                    price: `${data.pricing.basePriceOnline}`,
                    priceCurrency: data.pricing.currency === '₹' ? 'INR' : 'INR',
                    availability: 'https://schema.org/InStock',
                    url: `https://crossindiacruises.com/itinerary/${slug}`
                } : undefined}
                service={{
                    serviceType: 'Cruise Booking Service',
                    areaServed: 'India',
                    provider: 'CrossIndia Cruises'
                }}
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'TouristTrip',
                    name: data.name,
                        description: introTextPlainOneLine || data.subtitle,
                    image: itineraryImage,
                    itinerary: Object.values(data.itineraries).flat().map(dayPlan => ({
                        '@type': 'Trip',
                        name: dayPlan.day,
                        description: dayPlan.events.map(e => e.title).join(', ')
                    })),
                    offers: data.pricing ? {
                        '@type': 'Offer',
                        availability: 'https://schema.org/InStock',
                        url: `https://crossindiacruises.com/itinerary/${slug}`,
                        price: `${data.pricing.basePriceOnline}`,
                        priceCurrency: data.pricing.currency === '₹' ? 'INR' : 'INR',
                        validFrom: new Date().toISOString().split('T')[0]
                    } : {
                        '@type': 'Offer',
                        availability: 'https://schema.org/InStock',
                        url: `https://crossindiacruises.com/itinerary/${slug}`
                    },
                    duration: data.quickStats?.find(s => s.label.toLowerCase().includes('duration'))?.value || undefined,
                    itineraryLocation: {
                        '@type': 'Place',
                        name: 'India',
                        addressCountry: 'IN'
                    }
                }}
            />
            <TopBar />
            <Navbar />

            {/* --- CINEMATIC SPLIT HERO --- */}
            <section className="voyage-hero">
                <div className="hero-media-panel">
                    {(slug === 'sunderban-1n2d' || slug === 'sunderbanspiratesparty' || data?.name?.toLowerCase().includes('pirate')) ? (
                        <video
                            src="/download.mp4"
                            autoPlay
                            loop
                            muted
                            playsInline
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    ) : (
                        <motion.img
                            initial={{ scale: 1.2 }}
                            animate={{ scale: 1 }}
                            transition={{ duration: 1.5 }}
                            src={data.heroImage}
                            alt={data.name}
                        />
                    )}
                </div>
                <div className="hero-text-panel">
                    <AnimatePresence>
                        {showHeroText && (
                            <motion.div
                                initial={{ opacity: 0, x: 30 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, scale: 0.9, filter: "blur(10px)" }}
                                transition={{ duration: 0.8, delay: 0.5 }}
                            >
                                <span className="voyage-badge">{heroBadge}</span>
                                <h1 className="voyage-title">{data.name}</h1>
                                <p className="voyage-desc">{data.subtitle}</p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
                <img src={sketchShip} className="sketch-hero-ship" alt="" aria-hidden="true" />
            </section>

            {/* --- QUICK STATS --- */}
            <section className="overview-strip">
                <div className="overview-flex">
                    {(() => {
                        const statsToRender = [...data.quickStats];
                        
                        if (!statsToRender.some((s) => s.label.toLowerCase() === 'price')) {
                            let priceValue = '';
                            if (slug === 'pirates-party-1-day-tour') {
                                priceValue = '₹ 7,500 / Head';
                            } else if (slug === 'hilsa-festival-sundarbans' || slug === 'ilish-festival-sundarbans') {
                                priceValue = '₹ 6,300 / Head';
                            } else if (slug === 'little-europe-bengal') {
                                priceValue = '₹ 4,500 / Head';
                            } else if (slug === 'sunderban-ecovillage-1n2d') {
                                priceValue = '₹ 6,000 / Head';
                            } else if (data.pricing?.basePriceOnline) {
                                priceValue = `₹ ${data.pricing.basePriceOnline}`;
                            }

                            if (priceValue) {
                                const priceStat: QuickStat = { label: 'Price', value: priceValue, iconType: 'Price' };
                                const locationIdx = statsToRender.findIndex((s) => s.label.toLowerCase().includes('location'));
                                if (locationIdx !== -1) {
                                    statsToRender.splice(locationIdx, 0, priceStat);
                                } else {
                                    const vesselIdx = statsToRender.findIndex((s) => s.label.toLowerCase().includes('vessel'));
                                    if (vesselIdx !== -1) {
                                        statsToRender.splice(vesselIdx, 0, priceStat);
                                    } else {
                                        statsToRender.push(priceStat);
                                    }
                                }
                            }
                        }

                        return statsToRender.map((stat: QuickStat, i: number) => {
                            const isVessel = stat.label.toLowerCase().includes('vessel');
                            const displayRating = getDisplayRatingValue(ratingSummary);
                            const reviewCount = ratingSummary?.reviewCount ?? 0;
                            return (
                                <div key={i} className={`overview-item${isVessel ? ' overview-item--wide' : ''}`}>
                                    {renderIcon(stat.iconType)}
                                    <div>
                                        <span className="overview-stat-label">{stat.label}</span>
                                        {isVessel ? (
                                            <div className="overview-vessel-row">
                                                <h4 className="overview-vessel-name">{stat.value}</h4>
                                                <div className="overview-vessel-rating-group">
                                                    <Link
                                                        to={`/itinerary/${slug}/ratings`}
                                                        className="overview-rating-label"
                                                    >
                                                        Rating:
                                                    </Link>
                                                    <div className="voyage-overview-rating">
                                                        <ItineraryRatingBar
                                                            rating={displayRating}
                                                            reviewCount={reviewCount}
                                                            compact
                                                        />
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <h4>{stat.value}</h4>
                                        )}
                                    </div>
                                </div>
                            );
                        });
                    })()}
                    {!data.quickStats.some((s) => s.label.toLowerCase().includes('vessel')) && data.vessel ? (
                        <div className="overview-item overview-item--wide">
                            {renderIcon('Ship')}
                            <div>
                                <span className="overview-stat-label">Vessel</span>
                                <div className="overview-vessel-row">
                                    <h4 className="overview-vessel-name">{data.vessel}</h4>
                                    <div className="overview-vessel-rating-group">
                                        <Link
                                            to={`/itinerary/${slug}/ratings`}
                                            className="overview-rating-label"
                                        >
                                            Rating:
                                        </Link>
                                        <div className="voyage-overview-rating">
                                            <ItineraryRatingBar
                                                rating={getDisplayRatingValue(ratingSummary)}
                                                reviewCount={ratingSummary?.reviewCount ?? 0}
                                                compact
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : null}
                </div>
            </section>

            {/* --- NARRATIVE --- */}
            <section className="story-reveal">
                <div className="container-wide">
                    <div className="story-split">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={{ once: true }}
                            className="story-visual-stack"
                        >
                            <img src={data.narrativeImage || (data.gallery && data.gallery[2]) || data.heroImage} className="story-img-main" alt="Narrative" />
                        </motion.div>

                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="story-text-card"
                        >
                            <div className="voyage-badge">{narrativeBadge}</div>
                            <h2>{narrativeTitle}</h2>
                            <div className="para-large narrative-html">
                                {introTextPlain ? renderIntroText(introTextPlain) : null}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* --- USPs --- */}
            {data.usps && data.usps.length > 0 && (
                <section className="usp-section-modern">
                    <div className="container-wide">
                        <div className="text-center mb-12">
                            <div className="voyage-badge">{uspBadge}</div>
                            <h2 className="voyage-title">{uspTitle}</h2>
                        </div>
                        <div className="usp-grid">
                            {data.usps.map((usp, i) => (
                                <motion.div
                                    key={i}
                                    className="usp-card"
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                >
                                    <p className="usp-text">{usp.text}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* --- JOURNEY --- */}
            <section className="journey-section">
                <div className="container-wide">
                    <div className="text-center">
                        <div className="voyage-badge">{journeyBadge}</div>
                        <h2 className="voyage-title">{journeyTitle}</h2>
                    </div>

                    {versions.length > 1 && (
                        <div className="modern-tabs-wrap">
                            {versions.map((v: string) => (
                                <button
                                    key={v}
                                    className={`voyage-tab ${effectiveVersion === v ? 'active' : ''}`}
                                    onClick={() => setActiveVersion(v)}
                                >
                                    {journeyVersionLabel.replace('{version}', v)}
                                </button>
                            ))}
                        </div>
                    )}

                    <div className="journey-container">
                        <div className="journey-timeline-line"></div>
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={effectiveVersion}
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                transition={{ duration: 0.6 }}
                            >
                                {(data.itineraries[effectiveVersion] || []).map((dayPlan: DayPlan, idx: number) => (
                                    <div key={idx} className="discovery-day-block">
                                        <div className="discovery-marker"></div>

                                        {/* Discovery Visual */}
                                        <motion.div
                                            className="discovery-visual"
                                            initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                        >
                                            <div className="discovery-img-wrap">
                                                {(slug === 'pirates-party-1-day-tour' || slug === 'sunderbanspiratesparty') && idx === 0 ? (
                                                    <ScrollAutoPlayVideo src="/video1.mp4" />
                                                ) : (
                                                    <img
                                                        src={dayPlan.image || getJourneyImage(idx)}
                                                        alt={dayPlan.day}
                                                    />
                                                )}
                                            </div>
                                            {!( (slug === 'pirates-party-1-day-tour' || slug === 'sunderbanspiratesparty') && idx === 0 ) && (
                                                <span className="discovery-day-nb">0{idx + 1}</span>
                                            )}
                                        </motion.div>

                                        {/* Discovery Card */}
                                        <motion.div
                                            className="discovery-card"
                                            initial={{ opacity: 0, x: idx % 2 === 0 ? 50 : -50 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true }}
                                        >
                                            <span className="discovery-label">Day {idx + 1} Protocol</span>
                                            <h3 className="discovery-title">{dayPlan.day}</h3>

                                            <div className="discovery-event-list">
                                                {dayPlan.events.map((event: ItineraryTimeEvent, eIdx: number) => {
                                                    const timeParts = event.time.split(' to ');
                                                    const mobileTime = timeParts.length === 2
                                                        ? `${timeParts[0]}\nto\n${timeParts[1]}`
                                                        : event.time;
                                                    return (
                                                        <div key={eIdx} className="discovery-event">
                                                            <div className="discovery-time">
                                                                <span className="discovery-time-desktop">{event.time}</span>
                                                                <span className="discovery-time-mobile">{mobileTime}</span>
                                                            </div>
                                                            <div className="discovery-event-body">
                                                                <h4>{event.title}</h4>
                                                                <p>{event.description}</p>
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </motion.div>
                                    </div>
                                ))}
                            </motion.div>
                        </AnimatePresence>
                    </div>
                </div>
            </section>

            {/* --- CHECKLIST --- */}
            <div className="checklist-header pt-32 pb-16 bg-white">
                <div className="container-wide text-center">
                    <div className="voyage-badge">{checklistBadge}</div>
                    <h2 className="voyage-title">{checklistTitle}</h2>
                    <p className="voyage-desc">{checklistDescription}</p>
                </div>
            </div>
            <section className="inclusions-scale">
                <div className="scale-side">
                    <span className="voyage-badge">{inclusionsBadge}</span>
                    <h3>{inclusionsTitle}</h3>
                    <div className="list-wrap">
                        {data.inclusions.map((item: string, i: number) => (
                            <div key={i} className="list-modern-item">
                                <Check className="text-teal-600 mt-1" size={20} />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="scale-side dark">
                    <span className="voyage-badge text-white opacity-40">{exclusionsBadge}</span>
                    <h3>{exclusionsTitle}</h3>
                    <div className="list-wrap">
                        {data.exclusions.map((item: string, i: number) => (
                            <div key={i} className="list-modern-item">
                                <X className="text-rose-400 mt-1" size={20} />
                                <span>{item}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <img src={sketchChecklistShip} className="sketch-checklist-ship" alt="" aria-hidden="true" />
            </section>

            {/* --- SAILPASS BANNER --- */}
            {data && (() => {
                const pricing = data.pricing;
                const fromPrice = pricing?.adult ?? (pricing?.basePriceOnline ? Number(String(pricing.basePriceOnline).replace(/[^0-9]/g, '')) : 0);
                const pricePerPerson = (fromPrice ?? 0) || 0;
                const familySize = 4;
                const totalPrice = pricePerPerson * familySize;

                if (hasMembership && memberTier) {
                    const tier = sailPassTiers[memberTier];
                    const discountPercentage = tier.cruiseDiscount;
                    return (
                        <div className="container-wide" style={{ marginTop: '40px', marginBottom: '40px' }}>
                            <SailPassBanner
                                isMember={true}
                                memberTier={memberTier}
                                discountPercentage={discountPercentage}
                            />
                        </div>
                    );
                } else if (pricePerPerson > 0) {
                    const estimatedSavings = Math.round(totalPrice * 0.1); // 10% estimate
                    return (
                        <div className="container-wide" style={{ marginTop: '40px', marginBottom: '40px' }}>
                            <SailPassBanner
                                savings={estimatedSavings}
                                familySize={familySize}
                            />
                        </div>
                    );
                }
                return null;
            })()}

            {/* --- REVIEW INVITE (Only for eligible buyers) --- */}
            {!reviewEligibilityLoading && canReviewItinerary && (
                <section className="review-invite-section">
                    <div className="container-wide review-invite-inner">
                        <div className="voyage-badge">Review</div>
                        <h2 className="voyage-title">Add Your Review</h2>
                        <p className="review-invite-small">
                            Your feedback helps others choose better.
                        </p>
                        <p className="voyage-desc">
                            Enjoyed {data.name}? Add a quick review.
                        </p>
                        <div className="review-invite-actions">
                            <Link className="review-invite-btn" to={`/itinerary/${slug}/review`}>
                                Add Review
                            </Link>
                        </div>
                    </div>
                </section>
            )}

            {/* --- GALLERY --- */}
            <section className="gallery-section">
                <div className="container-wide">
                    <div className="text-center mb-12">
                        <div className="voyage-badge">{galleryBadge}</div>
                        <h2 className="voyage-title">{galleryTitle}</h2>
                    </div>
                    <div className="masonry-voyage">
                        {data.gallery.map((img: string, i: number) => (
                            <motion.div
                                key={i}
                                className="masonry-item"
                                whileHover={{ y: -5 }}
                            >
                                <img src={img} alt={`Chronicle ${i}`} />
                            </motion.div>
                        ))}
                    </div>
                </div>
                <img src={sketchGalleryAnchor} className="sketch-gallery-anchor" alt="" aria-hidden="true" />
            </section>

            {/* --- REVIEWS / TESTIMONIALS SECTION --- */}
            {!reviewsLoading && reviews.length > 0 && (
                <section className="voyage-reviews-section">
                    <div className="container-wide">
                        <div className="text-center mb-12">
                            <span className="voyage-badge">Testimonials</span>
                            <h2 className="voyage-title">What Our Guests Say</h2>
                        </div>
                        <div
                            ref={scrollRef}
                            className="voyage-reviews-list-scrollable"
                            onMouseEnter={() => setIsHovered(true)}
                            onMouseLeave={() => setIsHovered(false)}
                            onTouchStart={() => setIsHovered(true)}
                            onTouchEnd={() => setIsHovered(false)}
                        >
                            <div className="voyage-reviews-list">
                                {[...reviews, ...reviews].map((review, idx) => (
                                    <ReviewCard key={`${review.id}-${idx}`} review={review} />
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* --- FAQ SECTION --- */}
            <section className="faq-section-modern">
                <div className="container-wide">
                    <div className="faq-layout">
                        {/* Left Side: Briefing Info */}
                        <div className="faq-info-card">
                            <span className="voyage-badge">{faqBadge}</span>
                            <h2>{faqTitle}</h2>
                            {data.expeditionBriefing ? (
                                <p className="text-neutral-500 leading-relaxed expedition-briefing-html narrative-html">
                                    {data.expeditionBriefing
                                        .replace(/<[^>]*>/g, '') // Strip HTML tags
                                        .replace(/&nbsp;/g, ' ') // Convert non-breaking spaces to normal spaces
                                        .replace(/&amp;/g, '&')  // Convert &amp; to &
                                        .replace(/&quot;/g, '"') // Convert &quot; to "
                                    }
                                </p>
                            ) : (
                                <p className="text-neutral-500 leading-relaxed">
                                    {(faqDescription || '')
                                        .replace(/<[^>]*>/g, '')
                                        .replace(/&nbsp;/g, ' ')
                                    }
                                </p>
                            )}

                            <div className="voyage-support-box">
                                <span className="support-title">{faqSupportTitle}</span>
                                <p className="text-sm text-neutral-600 mb-6">
                                    {(faqSupportText || '')
                                        .replace(/<[^>]*>/g, '')
                                        .replace(/&nbsp;/g, ' ')
                                    }
                                </p>
                                <a className="flex items-center gap-3 font-bold text-teal-700 hover:text-teal-900 transition-colors">
                                    <Info size={18} />
                                    <span>{faqSupportLink}</span>
                                </a>
                            </div>
                        </div>
                        <img src={shipSketchFooter} className="sketch-faq-ship" alt="" aria-hidden="true" />

                        {/* Right Side: Accordion */}
                        <div className="faq-list">
                            {data.faqs.map((faq: { q: string; a: string }, i: number) => (
                                <div key={i} className="faq-row">
                                    <button
                                        className="faq-trigger"
                                        onClick={() => setOpenFaq(openFaq === i ? null : i)}
                                    >
                                        <div className="flex items-center">
                                            <span className="faq-num">{i < 9 ? `0${i + 1}` : i + 1}</span>
                                            <span>{faq.q}</span>
                                        </div>
                                        <ChevronDown className={`transition-transform duration-500 ${openFaq === i ? 'rotate-180' : ''}`} />
                                    </button>
                                    <AnimatePresence>
                                        {openFaq === i && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.4, ease: "easeOut" }}
                                                className="faq-panel"
                                            >
                                                <div className="pl-[55px]">
                                                    <p>{faq.a}</p>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <div style={{ height: '80px' }}></div>
            <Footer />

            {/* --- FLOATING CTA --- */}
            <div className="floating-status">
                <button
                    onClick={() => setIsEnquiryModalOpen(true)}
                    className="btn-enquiry"
                >
                    <Info size={18} />
                    <span>Send Enquiry</span>
                </button>
                <div className="h-8 w-px bg-neutral-200 hidden md:block"></div>
                <button
                    onClick={() => navigate(`/booking/${slug}`)}
                    className="btn-book-glow border-none outline-none"
                >
                    {ctaButton}
                </button>
            </div>

            {/* --- ENQUIRY MODAL --- */}
            <AnimatePresence>
                {isEnquiryModalOpen && (
                    <motion.div
                        className="enquiry-modal-overlay"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => {
                            setIsEnquiryModalOpen(false);
                            setEnquirySuccess(false);
                        }}
                    >
                        <motion.div
                            className="enquiry-modal-content"
                            initial={{ scale: 0.9, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.9, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                        >
                            <button
                                className="enquiry-modal-close"
                                onClick={() => {
                                    setIsEnquiryModalOpen(false);
                                    setEnquirySuccess(false);
                                }}
                            >
                                <X size={24} />
                            </button>

                            {enquirySuccess ? (
                                <div className="enquiry-success-message">
                                    <div className="success-icon-wrap">
                                        <Check size={48} className="text-teal-600" />
                                    </div>
                                    <h3>Thank You!</h3>
                                    <p>Your enquiry has been submitted successfully. Our lead coordinator will contact you shortly.</p>
                                    <button
                                        className="btn-enquiry-confirm"
                                        onClick={() => {
                                            setIsEnquiryModalOpen(false);
                                            setEnquirySuccess(false);
                                        }}
                                    >
                                        Close
                                    </button>
                                </div>
                            ) : (
                                <form
                                    onSubmit={async (e) => {
                                        e.preventDefault();
                                        try {
                                            const { error } = await bookingService.create({
                                                itineraryId: data.slug || data.id.toString(),
                                                itineraryName: data.name,
                                                customerName: enquiryForm.fullName,
                                                customerEmail: enquiryForm.email,
                                                customerPhone: enquiryForm.phone,
                                                journeyDate: new Date().toISOString().split('T')[0],
                                                passengers: [{
                                                    id: '1',
                                                    name: enquiryForm.fullName,
                                                    age: '30',
                                                    gender: 'Male',
                                                    type: 'Adult',
                                                    nationality: 'Indian',
                                                    idNumber: 'Enquiry',
                                                    mealPreference: 'None'
                                                }],
                                                primaryContactDetails: {
                                                    gender: 'Male',
                                                    dob: '1990-01-01',
                                                    nationality: 'Indian',
                                                    address: `Preferred Destination: ${enquiryForm.destination}, Cabin: ${enquiryForm.cabinPreference || 'None'}, Travel Date: ${enquiryForm.travelDate}`,
                                                    idType: 'Aadhaar',
                                                    idNumber: 'Enquiry'
                                                },
                                                specialRequests: `Preferred Destination: ${enquiryForm.destination}. Preferred Travel Date: ${enquiryForm.travelDate}. Cabin Preference: ${enquiryForm.cabinPreference || 'N/A'}. Adults: ${enquiryForm.adults}, Children: ${enquiryForm.children}. Message: ${enquiryForm.message || 'N/A'}`,
                                                paymentMethod: 'pay_at_dock',
                                                paymentStatus: 'pending',
                                                bookingStatus: 'pending',
                                                bookingKind: 'enquiry',
                                                totalAmount: 0,
                                                currency: '₹'
                                            });

                                            if (error) {
                                                console.error('[Enquiry] Failed to submit:', error);
                                                alert('Failed to submit enquiry: ' + error);
                                            } else {
                                                // Send email using Web3Forms
                                                try {
                                                    const web3FormsKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
                                                    if (web3FormsKey) {
                                                        await fetch("https://api.web3forms.com/submit", {
                                                            method: "POST",
                                                            headers: {
                                                                "Content-Type": "application/json",
                                                                Accept: "application/json"
                                                            },
                                                            body: JSON.stringify({
                                                                access_key: web3FormsKey,
                                                                subject: `New Cruise Enquiry: ${data.name}`,
                                                                from_name: "CrossIndia Cruises Website",
                                                                name: enquiryForm.fullName,
                                                                email: enquiryForm.email,
                                                                phone: enquiryForm.phone,
                                                                destination: enquiryForm.destination,
                                                                travel_date: enquiryForm.travelDate,
                                                                adults: enquiryForm.adults,
                                                                children: enquiryForm.children,
                                                                message: enquiryForm.message || "No special requests specified."
                                                            })
                                                        });
                                                    }
                                                } catch (web3Error) {
                                                    console.error('[Enquiry] Web3Forms submission failed:', web3Error);
                                                }
                                                setEnquirySuccess(true);
                                            }
                                        } catch (err) {
                                            console.error('[Enquiry] Unexpected error:', err);
                                            alert('An unexpected error occurred.');
                                        }
                                    }}
                                    className="enquiry-form"
                                >
                                    <div className="enquiry-form-header">
                                        <h2>Send Enquiry</h2>
                                        <p>Get personalized details for your custom voyage</p>
                                    </div>

                                    <div className="enquiry-form-grid">
                                        <div className="form-group">
                                            <label htmlFor="enquiry-fullname">Full Name *</label>
                                            <input
                                                id="enquiry-fullname"
                                                type="text"
                                                required
                                                placeholder="John Doe"
                                                value={enquiryForm.fullName}
                                                onChange={(e) => setEnquiryForm({ ...enquiryForm, fullName: e.target.value })}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="enquiry-email">Email *</label>
                                            <input
                                                id="enquiry-email"
                                                type="email"
                                                required
                                                placeholder="john@example.com"
                                                value={enquiryForm.email}
                                                onChange={(e) => setEnquiryForm({ ...enquiryForm, email: e.target.value })}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="enquiry-phone">Phone / WhatsApp Number *</label>
                                            <input
                                                id="enquiry-phone"
                                                type="tel"
                                                required
                                                placeholder="+91 XXXXX XXXXX"
                                                value={enquiryForm.phone}
                                                onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="enquiry-destination">Destination / Cruise *</label>
                                            <select
                                                id="enquiry-destination"
                                                value={enquiryForm.destination}
                                                onChange={(e) => setEnquiryForm({ ...enquiryForm, destination: e.target.value })}
                                            >
                                                <option value="Sundarbans">Sundarbans</option>
                                                <option value="Andaman">Andaman</option>
                                                <option value="Lakshadweep">Lakshadweep</option>
                                                <option value="Goa">Goa</option>
                                                <option value="Kerala">Kerala</option>
                                                <option value="Bhitarkanika">Bhitarkanika (Odisha)</option>
                                                <option value="Kolkata">Kolkata</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label htmlFor="enquiry-traveldate">Travel Date (Preferred Month/Year) *</label>
                                            <input
                                                id="enquiry-traveldate"
                                                type="text"
                                                required
                                                placeholder="e.g. October 2026"
                                                value={enquiryForm.travelDate}
                                                onChange={(e) => setEnquiryForm({ ...enquiryForm, travelDate: e.target.value })}
                                            />
                                        </div>

                                        <div className="form-group-row">
                                            <div className="form-group">
                                                <label htmlFor="enquiry-adults">Adults *</label>
                                                <input
                                                    id="enquiry-adults"
                                                    type="number"
                                                    min="1"
                                                    required
                                                    value={enquiryForm.adults}
                                                    onChange={(e) => setEnquiryForm({ ...enquiryForm, adults: e.target.value })}
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label htmlFor="enquiry-children">Children</label>
                                                <input
                                                    id="enquiry-children"
                                                    type="number"
                                                    min="0"
                                                    value={enquiryForm.children}
                                                    onChange={(e) => setEnquiryForm({ ...enquiryForm, children: e.target.value })}
                                                />
                                            </div>
                                        </div>


                                    </div>

                                    <div className="form-group full-width" style={{ marginBottom: '20px' }}>
                                        <label htmlFor="enquiry-message">Message / Special Requirements (Optional)</label>
                                        <textarea
                                            id="enquiry-message"
                                            rows={3}
                                            placeholder="Specify dietary requests, bed configurations, or general questions..."
                                            value={enquiryForm.message}
                                            onChange={(e) => setEnquiryForm({ ...enquiryForm, message: e.target.value })}
                                        />
                                    </div>

                                    <button type="submit" className="btn-enquiry-submit">
                                        Submit Enquiry
                                    </button>
                                </form>
                            )}
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ItineraryDetail;
