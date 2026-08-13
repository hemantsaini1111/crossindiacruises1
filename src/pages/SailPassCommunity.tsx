import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import './SailPassCommunity.css';
import heroImg from '../assets/gallery/sunset-from-the-cruise.jpg';

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 24 },
    visible: (i: number) => ({
        opacity: 1,
        y: 0,
        transition: { duration: 0.55, delay: i * 0.07, ease: 'easeOut' as const },
    }),
};

const benefitCards = [
    {
        num: '01',
        title: 'Exclusive Cruise Opportunities',
        items: [
            'Member-only promotional cruises',
            'Early access to departures',
            'Limited edition SailPass voyages',
            'Flash offers',
            'Exclusive group sailings',
        ],
    },
    {
        num: '02',
        title: 'Nautical Miles Rewards',
        intro: 'Every eligible booking and activity earns Nautical Miles. Members can redeem them for:',
        items: [
            'Cruise discounts',
            'Upgrades',
            'Merchandise',
            'Partner experiences',
            'Special rewards',
        ],
    },
    {
        num: '03',
        title: 'Cruise Information',
        intro: 'Stay informed through:',
        items: [
            'Cruise news',
            'Industry updates',
            'New ship announcements',
            'Destination guides',
            'Blogs, podcasts, videos & reels',
            'Weekly newsletters',
        ],
    },
    {
        num: '04',
        title: 'Community',
        intro: 'Meet people who share your passion. Members can:',
        items: [
            'Join local chapters',
            'Attend meetups',
            'Participate in webinars',
            'Join discussion groups',
            'Share reviews & travel tips',
            'Build lasting friendships',
        ],
    },
    {
        num: '05',
        title: 'Learn',
        intro: 'Gain access to:',
        items: [
            'Cruise planning guides',
            'Maritime history',
            'Sailing basics',
            'Travel advice & destination insights',
            'Interviews with captains and industry leaders',
        ],
    },
    {
        num: '06',
        title: 'Explore India',
        intro: 'Discover:',
        items: [
            'Ocean cruises',
            'River cruises',
            'Houseboats & yachts',
            'Sailing adventures',
            'Adventure boat tours',
            'Island destinations & coastal experiences',
        ],
    },
];

const whoCanJoin = [
    'Cruise travellers',
    'Families',
    'Adventure seekers',
    'Luxury travellers',
    'Students',
    'Senior citizens',
    'Photographers',
    'Sailors',
    'Maritime professionals',
    'Travel creators',
    'Cruise enthusiasts',
    'Tourism professionals',
];

const SailPassCommunity: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="spc-page">
            <SEO
                title="SailPass Community | CrossIndia Cruises"
                description="Join the CrossIndia SailPass Community — a free membership network for cruise enthusiasts, sailors, and cruising lovers across India."
                keywords="SailPass community, cruise community India, free cruise membership, nautical miles"
                url="/sailpass/community"
                image="/sailpass.png"
            />
            <TopBar />
            <Navbar />

            <main>
                {/* Hero with card showcase */}
                <section className="spc-hero">
                    <div className="spc-hero-bg" style={{ backgroundImage: `url(${heroImg})` }} />
                    <div className="spc-hero-overlay" />
                    <div className="spc-container spc-hero-grid">
                        <motion.div
                            className="spc-hero-text"
                            initial={{ opacity: 0, y: 32 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <p className="spc-eyebrow">Free Membership Network</p>
                            <h1 className="spc-hero-title">CrossIndia SailPass Community</h1>
                            <p className="spc-hero-tagline">
                                More Than a Membership. A Community Built for Cruise Lovers.
                            </p>
                            <p className="spc-hero-desc">
                                A free membership network for people who share a passion for cruising, boating, sailing, rivers, islands, maritime heritage, and cruising experiences across India.
                            </p>
                            <div className="spc-hero-actions">
                                <Link to="/sailpass/register?tier=signature" className="spc-btn spc-btn-primary">
                                    Join Free Today
                                </Link>
                                <Link to="/sailpass" className="spc-btn spc-btn-ghost">
                                    Explore SailPass
                                </Link>
                            </div>
                        </motion.div>

                        <motion.div
                            className="spc-card-showcase"
                            initial={{ opacity: 0, y: 40, rotateY: -8 }}
                            animate={{ opacity: 1, y: 0, rotateY: 0 }}
                            transition={{ duration: 0.9, delay: 0.15 }}
                        >
                            <div className="spc-card-frame">
                                <div className="spc-membership-card">
                                    <div className="spc-card-top">
                                        <div className="spc-card-chip" />
                                        <span className="spc-card-brand">CROSSINDIA CRUISES</span>
                                    </div>
                                    <div className="spc-card-middle">
                                        <h2 className="spc-card-tier">Signature</h2>
                                    </div>
                                    <div className="spc-card-bottom">
                                        <div>
                                            <span className="spc-card-label">Membership</span>
                                            <span className="spc-card-value">SailPass Member</span>
                                        </div>
                                        <div className="spc-card-fee">
                                            <span className="spc-card-label">Annual Fee</span>
                                            <span className="spc-card-value spc-card-free">Free</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <p className="spc-card-caption">
                                Your complimentary Signature membership — no payment required.
                            </p>
                        </motion.div>
                    </div>
                </section>

                {/* Intro */}
                <section className="spc-section spc-intro">
                    <div className="spc-container spc-intro-layout">
                        <motion.div
                            className="spc-intro-copy"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true, margin: '-60px' }}
                            variants={fadeUp}
                            custom={0}
                        >
                            <p className="spc-eyebrow">Welcome Aboard</p>
                            <h2>India&apos;s Cruising Community</h2>
                            <p>
                                Whether you&apos;re a first-time cruiser, an experienced traveller, a yacht enthusiast, a photographer, a maritime professional, or simply someone who enjoys being on the water — SailPass is your place to connect, learn, and explore.
                            </p>
                            <p className="spc-intro-highlight">
                                Our vision is to create India&apos;s largest and most engaged community dedicated to cruise tourism and the blue economy.
                            </p>
                        </motion.div>
                        <motion.div
                            className="spc-intro-stats"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={fadeUp}
                            custom={1}
                        >
                            <div className="spc-stat">
                                <span className="spc-stat-num">Free</span>
                                <span className="spc-stat-label">Membership</span>
                            </div>
                            <div className="spc-stat">
                                <span className="spc-stat-num">12</span>
                                <span className="spc-stat-label">Months Validity</span>
                            </div>
                            <div className="spc-stat">
                                <span className="spc-stat-num">6+</span>
                                <span className="spc-stat-label">Member Benefits</span>
                            </div>
                        </motion.div>
                    </div>
                </section>

                {/* Why */}
                <section className="spc-section spc-why">
                    <div className="spc-container">
                        <div className="spc-section-head">
                            <p className="spc-eyebrow">Our Purpose</p>
                            <h2>Why SailPass Exists</h2>
                        </div>
                        <div className="spc-why-split">
                            <motion.article
                                className="spc-why-block"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeUp}
                                custom={0}
                            >
                                <span className="spc-block-num">01</span>
                                <p>
                                    India&apos;s cruise industry is growing rapidly, but enthusiasts often have no single place to stay informed, connect with others, or discover meaningful experiences.
                                </p>
                            </motion.article>
                            <motion.article
                                className="spc-why-block spc-why-block-accent"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeUp}
                                custom={1}
                            >
                                <span className="spc-block-num">02</span>
                                <p>
                                    SailPass bridges that gap by bringing together travellers, operators, industry experts, and maritime enthusiasts into one trusted community.
                                </p>
                            </motion.article>
                        </div>
                    </div>
                </section>

                {/* Benefits */}
                <section className="spc-section spc-benefits">
                    <div className="spc-container">
                        <div className="spc-section-head spc-section-head-center">
                            <p className="spc-eyebrow">Member Benefits</p>
                            <h2>What Members Receive</h2>
                        </div>
                        <div className="spc-benefits-grid">
                            {benefitCards.map((card, index) => (
                                <motion.article
                                    key={card.title}
                                    className="spc-benefit-card"
                                    initial="hidden"
                                    whileInView="visible"
                                    viewport={{ once: true, margin: '-30px' }}
                                    variants={fadeUp}
                                    custom={index}
                                >
                                    <span className="spc-benefit-num">{card.num}</span>
                                    <h3>{card.title}</h3>
                                    {card.intro && <p className="spc-benefit-intro">{card.intro}</p>}
                                    <ul>
                                        {card.items.map((item) => (
                                            <li key={item}>{item}</li>
                                        ))}
                                    </ul>
                                </motion.article>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Who Can Join */}
                <section className="spc-section spc-who">
                    <div className="spc-container">
                        <motion.div
                            className="spc-who-inner"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={fadeUp}
                            custom={0}
                        >
                            <div className="spc-section-head spc-section-head-center">
                                <p className="spc-eyebrow">Open to All</p>
                                <h2>Who Can Join?</h2>
                                <p className="spc-who-sub">Everyone. SailPass is designed for:</p>
                            </div>
                            <div className="spc-who-tags">
                                {whoCanJoin.map((item) => (
                                    <span key={item} className="spc-who-tag">{item}</span>
                                ))}
                            </div>
                            <p className="spc-who-free">Membership is <strong>free</strong>.</p>
                        </motion.div>
                    </div>
                </section>

                {/* Philosophy */}
                <section className="spc-section spc-philosophy">
                    <div className="spc-container">
                        <div className="spc-philosophy-grid">
                            <motion.article
                                className="spc-quote-card"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeUp}
                                custom={0}
                            >
                                <p className="spc-eyebrow">The SailPass Philosophy</p>
                                <h2>Travel Becomes Richer When It Is Shared</h2>
                                <p>
                                    SailPass is not only about collecting rewards; it is about discovering India&apos;s waterways, exchanging stories, learning from fellow travellers, and building lasting relationships with people who are inspired by life on the water.
                                </p>
                                <p>
                                    Every member becomes part of a growing movement that celebrates India&apos;s maritime heritage and supports the development of cruise tourism across the country.
                                </p>
                            </motion.article>
                            <motion.article
                                className="spc-quote-card spc-quote-card-accent"
                                initial="hidden"
                                whileInView="visible"
                                viewport={{ once: true }}
                                variants={fadeUp}
                                custom={1}
                            >
                                <p className="spc-eyebrow">Long-Term Vision</p>
                                <h2>India&apos;s Most Trusted Cruising Community </h2>
                                <p>
                                    Over the next decade, SailPass aims to become India&apos;s most trusted cruise and cruising lifestyle community. Beyond exclusive offers and rewards, it will serve as a platform where travellers, operators, experts, and enthusiasts connect to exchange knowledge, discover new destinations, and contribute to the growth of the nation&apos;s cruise ecosystem.
                                </p>
                            </motion.article>
                        </div>
                    </div>
                </section>

                {/* CTA with card reminder */}
                <section className="spc-cta">
                    <div className="spc-container spc-cta-layout">
                        <motion.div
                            className="spc-cta-copy"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={fadeUp}
                            custom={0}
                        >
                            <h2>Claim Your Free Signature Card</h2>
                            <p>Join the community today. No payment. No hidden fees. Just pure cruising passion.</p>
                            <Link to="/sailpass/register?tier=signature" className="spc-btn spc-btn-primary spc-btn-lg">
                                Become a SailPass Member
                            </Link>
                        </motion.div>
                        <motion.div
                            className="spc-cta-card-mini"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={fadeUp}
                            custom={1}
                        >
                            <div className="spc-membership-card spc-membership-card--mini">
                                <div className="spc-card-top">
                                    <div className="spc-card-chip" />
                                </div>
                                <div className="spc-card-middle">
                                    <h2 className="spc-card-tier">Signature</h2>
                                </div>
                                <div className="spc-card-bottom">
                                    <div>
                                        <span className="spc-card-label">Membership</span>
                                        <span className="spc-card-value">SailPass Member</span>
                                    </div>
                                    <div className="spc-card-fee">
                                        <span className="spc-card-label">Annual Fee</span>
                                        <span className="spc-card-value spc-card-free">Free</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default SailPassCommunity;
