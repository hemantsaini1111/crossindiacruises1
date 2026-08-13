import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { HelpCircle, CreditCard, Anchor, ShieldCheck, ArrowRight } from 'lucide-react';

import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import SailPassTierCard from '../components/SailPassTierCard';
import SailPassCalculator from '../components/SailPassCalculator';
import { sailPassTiers } from '../data/sailpassTiers';
import type { SailPassTier } from '../types/sailpass';
import './SailPassLanding.css';
import sailboatSketch from '../assets/sailboat_sketch.png';
import compassSketch from '../assets/compass_sketch.png';

const SailPassLanding: React.FC = () => {
    const [selectedTier, setSelectedTier] = useState<SailPassTier>('privilege');
    const [openFaq, setOpenFaq] = useState<number | null>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const faqs = [
        {
            question: 'What if I don\'t use my benefits?',
            answer: 'Unused benefits lapse at membership expiry. The membership fee is non-refundable. However, even a single family trip covers the membership cost.',
        },
        {
            question: 'Can I upgrade my tier later?',
            answer: 'Yes, you can upgrade to a higher tier at any time. The difference in price will be prorated based on your remaining membership period.',
        },
        {
            question: 'Are discounts applicable on all bookings?',
            answer: 'Discounts apply to most cruise and yacht bookings. Some special promotions or already discounted packages may be excluded. Check individual product pages for eligibility.',
        },
        {
            question: 'How do I use my benefits?',
            answer: 'Benefits are automatically applied at checkout when you\'re logged in with an active SailPass membership. No codes needed!',
        },
        {
            question: 'Can I share my membership with others?',
            answer: 'Your membership covers your immediate family (spouse and up to 2 children) as listed during registration. Benefits cannot be transferred to non-family members.',
        },
        {
            question: 'What happens when my membership expires?',
            answer: 'You\'ll receive renewal reminders starting 60 days before expiry. Renew early to get a 10% early-bird discount. Unused benefits will expire with your membership.',
        },
    ];

    const handleTierSelect = (tier: SailPassTier) => {
        setSelectedTier(tier);
    };



    return (
        <div className="sailpass-landing">
            <SEO
                title="SailPass - India's First Cruise Membership | CrossIndia Cruises"
                description="SailPass is India's first cruise membership programme. Exclusive discounts, priority access and privileges across cruises and luxury yachts. Join and save on every voyage."
                keywords="SailPass, cruise membership, exclusive discounts, luxury yacht charters, CrossIndia Cruises"
                url="/sailpass"
            />
            <TopBar />
            <Navbar />

            <main>
                {/* Hero Section */}
                <section className="sailpass-hero">
                    <div className="sailpass-hero-bg-accent"></div>
                    <div className="sailpass-hero-content">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 1, ease: "easeOut" }}
                        >
                            <div className="sailpass-hero-badge">
                                <span className="premium-brand">CROSSINDIA CRUISES</span>
                            </div>
                            <h1 className="sailpass-hero-title">
                                SailPass
                            </h1>
                            <p className="sailpass-hero-subtitle">
                                India's first cruise membership programme. Exclusive discounts, priority access and privileges across cruises and luxury yachts.
                            </p>
                            <div className="sailpass-hero-cta">
                                <button
                                    className="sailpass-btn-primary"
                                    onClick={() => document.getElementById('membership-tiers')?.scrollIntoView({ behavior: 'smooth' })}
                                >
                                    Explore Memberships
                                    <ArrowRight size={20} />
                                </button>
                                <button
                                    className="sailpass-btn-secondary"
                                    onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                                >
                                    How it Works
                                </button>
                            </div>
                            <div className="sailpass-hero-underline"></div>
                        </motion.div>
                    </div>
                    {/* Floating decorative elements */}
                    <div className="sailpass-hero-particles">
                        {[...Array(20)].map((_, i) => (
                            <div key={i} className={`particle p${i}`}></div>
                        ))}
                    </div>
                </section>

                {/* Tier Cards Section */}
                <section className="sailpass-tiers-section" id="membership-tiers">
                    <div className="sailpass-container">
                        <motion.div
                            className="sailpass-section-header"
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8 }}
                        >
                            <span className="sailpass-section-label">MEMBERSHIP TIERS</span>
                            <h2 className="sailpass-section-title">Choose Your Plan</h2>
                            <p className="sailpass-section-subtitle">Select the perfect membership tier for your nautical adventures.</p>
                        </motion.div>

                        <motion.div
                            className="sailpass-tiers-grid"
                            initial="hidden"
                            whileInView="visible"
                            viewport={{ once: true }}
                            variants={{
                                visible: {
                                    transition: {
                                        staggerChildren: 0.2
                                    }
                                }
                            }}
                        >
                            {Object.values(sailPassTiers).map((tier) => (
                                <motion.div
                                    key={tier.name}
                                    variants={{
                                        hidden: { opacity: 0, y: 40 },
                                        visible: { opacity: 1, y: 0 }
                                    }}
                                    transition={{ duration: 0.6, ease: "easeOut" }}
                                >
                                    <SailPassTierCard
                                        tier={tier}
                                        onSelect={handleTierSelect}
                                        isSelected={selectedTier === tier.name}
                                    />
                                </motion.div>
                            ))}
                        </motion.div>


                    </div>
                </section>

                {/* Calculator Section */}
                <section className="sailpass-calculator-section">
                    <img src={compassSketch} alt="" className="calculator-decor-top" />
                    <img src={sailboatSketch} alt="" className="calculator-decor-bottom" />
                    <div className="sailpass-container">
                        <div className="sailpass-section-header">
                            <span className="sailpass-section-label">SAVINGS ESTIMATOR</span>
                            <h2 className="sailpass-section-title">Calculate Your Privileges</h2>
                            <p className="sailpass-section-subtitle">Estimate your annual savings with our interactive calculator.</p>
                        </div>
                        <SailPassCalculator
                            defaultTier={selectedTier}
                            onTierChange={setSelectedTier}
                        />
                    </div>
                </section>

                {/* How It Works Section */}
                <section className="sailpass-how-it-works" id="how-it-works">
                    <div className="sailpass-container">
                        <div className="sailpass-section-header">
                            <span className="sailpass-section-label">THE PROCESS</span>
                            <h2 className="sailpass-section-title">How It Works</h2>
                            <p className="sailpass-section-subtitle">Three simple steps to start enjoying exclusive cruise benefits.</p>
                        </div>

                        <div className="sailpass-steps">
                            <motion.div
                                className="sailpass-step"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                            >
                                <div className="sailpass-step-number">01</div>
                                <div className="sailpass-step-icon-box">
                                    <ShieldCheck size={32} />
                                </div>
                                <h3 className="sailpass-step-title">Choose Your Plan</h3>
                                <p className="sailpass-step-description">
                                    Choose between Signature, Privilege or Elite based on your travel frequency and required benefits.                                </p>
                            </motion.div>

                            <motion.div
                                className="sailpass-step"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.15 }}
                            >
                                <div className="sailpass-step-number">02</div>
                                <div className="sailpass-step-icon-box">
                                    <CreditCard size={32} />
                                </div>
                                <h3 className="sailpass-step-title">Get Your Digital Card</h3>
                                <p className="sailpass-step-description">
                                    Receive your digital membership card instantly. Add it to your wallet and share access with your family.                                </p>
                            </motion.div>

                            <motion.div
                                className="sailpass-step"
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: 0.3 }}
                            >
                                <div className="sailpass-step-number">03</div>
                                <div className="sailpass-step-icon-box">
                                    <Anchor size={32} />
                                </div>
                                <h3 className="sailpass-step-title">Book & Save</h3>
                                <p className="sailpass-step-description">
                                    Your status is automatically recognized. Benefits and discounts apply seamlessly at checkout for every booking.                                </p>
                            </motion.div>
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="sailpass-faq-section">
                    <img src={sailboatSketch} alt="" className="faq-decor-top" />
                    <img src={compassSketch} alt="" className="faq-decor-bottom" />
                    <div className="sailpass-container">
                        <div className="sailpass-section-header">
                            <span className="sailpass-section-label">SUPPORT</span>
                            <h2 className="sailpass-section-title">Common Inquiries</h2>
                            <p className="sailpass-section-subtitle">Find answers to frequently asked questions about SailPass.</p>
                        </div>

                        <div className="sailpass-faq-list">
                            {faqs.map((faq, index) => (
                                <div key={index} className="sailpass-faq-item">
                                    <button
                                        className="sailpass-faq-question"
                                        onClick={() => setOpenFaq(openFaq === index ? null : index)}
                                    >
                                        <span>{faq.question}</span>
                                        <HelpCircle
                                            size={20}
                                            className={`sailpass-faq-icon ${openFaq === index ? 'open' : ''}`}
                                        />
                                    </button>
                                    {openFaq === index && (
                                        <motion.div
                                            className="sailpass-faq-answer"
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                        >
                                            <p>{faq.answer}</p>
                                        </motion.div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Terms & Conditions Section */}
                <section className="sailpass-terms-section" id="terms">
                    <div className="sailpass-container">
                        <motion.div
                            className="sailpass-section-header"
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <span className="sailpass-section-label">LEGAL</span>
                            <h2 className="sailpass-section-title">Terms & Conditions</h2>
                        </motion.div>
                        <motion.div
                            className="sailpass-terms-content"
                            initial={{ opacity: 0, y: 15 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.5, delay: 0.1 }}
                        >
                            <ul className="sailpass-terms-list">
                                <li>SailPass Membership is non refundable and non transferable.</li>
                                <li>Discounts are offered across the listed tours only for the particular category.</li>
                                <li>Tour product bookings subject to availability.</li>
                                <li>Discounts valid for 1 year from the date of membership subscription.</li>
                            </ul>
                        </motion.div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default SailPassLanding;
