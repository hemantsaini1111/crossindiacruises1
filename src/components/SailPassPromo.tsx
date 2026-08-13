import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, TrendingDown, Gift, ArrowRight, Check } from 'lucide-react';
import './SailPassPromo.css';

const SailPassPromo: React.FC = () => {
    return (
        <section className="sailpass-promo">
            <div className="sailpass-promo-container">
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="sailpass-promo-content"
                >
                    <div className="sailpass-promo-badge">
                        <Sparkles size={20} />
                        EXCLUSIVE MEMBERSHIP
                    </div>
                    <h2 className="sailpass-promo-title">
                        SailPass
                    </h2>
                    <p className="sailpass-promo-subtitle">
                        India's First Cruise Membership Programme
                    </p>
                    <p className="sailpass-promo-description">
                        Save up to 15% on every cruise booking. Exclusive discounts, priority access, and premium benefits across cruises and luxury yachts.
                    </p>

                    <div className="sailpass-promo-benefits">
                        <div className="sailpass-promo-benefit">
                            <TrendingDown size={20} className="sailpass-promo-benefit-icon" />
                            <span>Save up to ₹15,000+ per trip</span>
                        </div>
                        <div className="sailpass-promo-benefit">
                            <Gift size={20} className="sailpass-promo-benefit-icon" />
                            <span>Exclusive member-only benefits</span>
                        </div>
                        <div className="sailpass-promo-benefit">
                            <Check size={20} className="sailpass-promo-benefit-icon" />
                            <span>Signature Tier is Free / Privilege at ₹9,999/year</span>
                        </div>
                    </div>

                    <div className="sailpass-promo-cta">
                        <Link to="/sailpass" className="sailpass-promo-button-primary">
                            Explore SailPass
                            <ArrowRight size={20} />
                        </Link>
                        <Link to="/sailpass" className="sailpass-promo-button-secondary">
                            View Plans & Pricing
                        </Link>
                    </div>

                    <div className="sailpass-promo-note">
                        <p>✨ Membership pays for itself on your very first family trip</p>
                    </div>
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, delay: 0.2 }}
                    className="sailpass-promo-visual"
                >
                    <div className="sailpass-promo-card-preview">
                        <div className="sailpass-promo-card-glow"></div>
                        <div className="sailpass-promo-card">
                            <div className="sailpass-promo-card-header">
                                <Sparkles size={16} />
                                <span>CROSSINDIA CRUISES</span>
                            </div>
                            <div className="sailpass-promo-card-body">
                                <div className="sailpass-promo-card-tier">✦✦ PRIVILEGE ✦✦</div>
                                <div className="sailpass-promo-card-name">Member Name</div>
                                <div className="sailpass-promo-card-id">SP-PRIV-20260218-0001</div>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};

export default SailPassPromo;
