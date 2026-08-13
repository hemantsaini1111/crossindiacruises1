import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { TopBar, Navbar, Hero, Blog, Recentevents, Destinations, Routes, Footer, ItinerarySection, DiscoverySection } from '../components';
                // import { About } from '../components';
/// added SEO component and structured data for better search engine optimization
import SEO from '../components/SEO';
import { SEO_KEYWORDS } from '../config/seoKeywords';

const LandingPage = () => {
    const location = useLocation();

    useEffect(() => {
        if (location.hash) {
            const id = location.hash.replace('#', '');
            const element = document.getElementById(id);
            if (element) {
                setTimeout(() => {
                    const offset = 80;
                    const bodyRect = document.body.getBoundingClientRect().top;
                    const elementRect = element.getBoundingClientRect().top;
                    const elementPosition = elementRect - bodyRect;
                    const offsetPosition = elementPosition - offset;

                    window.scrollTo({
                        top: offsetPosition,
                    });
                }, 100);
            }
        }
    }, [location]);

    return (
        <>
            <SEO
                title="CrossIndia Cruises - India's First Verified Cruise Booking Platform"
                description="CrossIndia Cruises is India's first verified cruise booking platform — connecting travellers to every cruise experience across India's coastline, rivers, and islands."
                keywords={SEO_KEYWORDS.homepage.meta || SEO_KEYWORDS.homepage.primary}
                url="/"
                organization={{
                    foundingDate: '2024',
                    numberOfEmployees: '50-100',
                    awards: [
                        'India\'s First Verified Cruise Booking Platform',
                        'Premium Travel Service Provider'
                    ]
                }}
                structuredData={{
                    '@context': 'https://schema.org',
                    '@type': 'TravelAgency',
                    name: 'CrossIndia Cruises',
                    url: 'https://crossindiacruises.com',
                    logo: {
                        '@type': 'ImageObject',
                        url: 'https://crossindiacruises.com/logo.png',
                        width: 200,
                        height: 200
                    },
                    description: 'CrossIndia Cruises is India\'s first verified cruise booking platform — connecting travellers to every cruise experience across India\'s coastline, rivers, and islands.',
                    address: {
                        '@type': 'PostalAddress',
                        addressCountry: 'IN',
                        addressLocality: 'India'
                    },
                    contactPoint: {
                        '@type': 'ContactPoint',
                        contactType: 'Customer Service',
                        email: 'info@crossindiacruises.com',
                        availableLanguage: ['English', 'Hindi']
                    },
                    sameAs: [
                        'https://www.instagram.com/crossindia_cruises/',
                        'https://www.facebook.com/crossindia/',
                        'https://x.com/Crossindia1'
                    ],
                    knowsAbout: [
                        'Cruise Booking',
                        'River Cruises',
                        'Coastal Cruises',
                        'Luxury Travel',
                        'India Tourism'
                    ]
                }}
            />
            <TopBar />
            <Navbar />
            <Hero />
            <ItinerarySection />
            {/* <About /> */}
            <DiscoverySection />
            <Recentevents />
            <Routes />
            <Destinations />
            <Blog />
            <Footer />
        </>
    );
};

export default LandingPage;
