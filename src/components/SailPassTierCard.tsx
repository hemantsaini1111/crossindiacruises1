import React from 'react';
import { Check, Anchor } from 'lucide-react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import type { SailPassTier, TierConfig } from '../types/sailpass';
import './SailPassTierCard.css';

interface SailPassTierCardProps {
    tier: TierConfig;
    onSelect: (tier: SailPassTier) => void;
    isSelected?: boolean;
}

const SailPassTierCard: React.FC<SailPassTierCardProps> = ({
    tier,
    onSelect,
    isSelected = false,
}) => {
    const navigate = useNavigate();

    const formatPrice = (price: number) => {
        if (price === 0) return 'Free';
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(price);
    };

    const handleJoinClick = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent card selection when clicking the button
        navigate(`/sailpass/register?tier=${tier.name}`);
    };

    return (
        <motion.div
            className={`sailpass-tier-card ${isSelected ? 'selected' : ''} ${tier.isPopular ? 'popular' : ''} tier-${tier.name}`}
            onClick={() => onSelect(tier.name as SailPassTier)}
            whileHover={{ y: -12 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
        >
            <div className="sailpass-tier-card-bg"></div>

            {tier.isPopular && (
                <div className="sailpass-tier-pop-badge">
                    <span>Most Popular</span>
                </div>
            )}

            {/* The "Physical" Card Visual */}
            <div className="membership-card-visual">
                <div className="card-visual-inner">
                    <div className="card-visual-overlay"></div>
                    <div className="card-visual-top">
                        <div className="card-chip"></div>
                        <Anchor className="card-logo-icon" size={24} />
                    </div>
                    <div className="card-visual-middle">
                        <h3 className="card-visual-tier-name">{tier.displayName}</h3>
                    </div>
                    <div className="card-visual-bottom">
                        <div className="card-member-info">
                            <span className="info-label">MEMBERSHIP</span>
                            <span className="info-value">SAILPASS MEMBER</span>
                        </div>
                        <div className="card-price-info">
                            <span className="info-label">ANNUAL FEE</span>
                            <span className="info-value">{tier.price === 0 ? 'Free' : `${formatPrice(tier.price)}/year`}</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="sailpass-tier-benefits-container">
                {tier.promoLines && tier.promoLines.length > 0 && (
                    <div className="sailpass-tier-promo">
                        {tier.promoLines.map((line, i) => (
                            <div key={i} className="sailpass-tier-promo-line">{line}</div>
                        ))}
                    </div>
                )}
                <div className="sailpass-tier-benefits">
                    {tier.name === 'signature' ? (
                        <>
                            <div className="sailpass-tier-benefit">
                                <Check size={16} className="sailpass-benefit-icon" />
                                <span><strong>5X Nautical Miles</strong> Reward Points on 1st 2 bookings.</span>
                            </div>
                            <div className="sailpass-tier-benefit">
                                <Check size={16} className="sailpass-benefit-icon" />
                                <span>Offers across the SailPass Signature Listings</span>
                            </div>
                            <div className="sailpass-tier-benefit">
                                <Check size={16} className="sailpass-benefit-icon" />
                                <span>Dedicated Customer Support</span>
                            </div>
                        </>
                    ) : tier.name === 'privilege' ? (
                        <>
                            <div className="sailpass-tier-benefit">
                                <Check size={16} className="sailpass-benefit-icon" />
                                <span>All benefits of SailPass Signature plus</span>
                            </div>
                            <div className="sailpass-tier-benefit">
                                <Check size={16} className="sailpass-benefit-icon" />
                                <span><strong>15% OFF</strong> on 2 listed luxury yacht bookings a year</span>
                            </div>
                            <div className="sailpass-tier-benefit">
                                <Check size={16} className="sailpass-benefit-icon" />
                                <span>Offers across listed packages of SailPass Privilege Category</span>
                            </div>
                            <div className="sailpass-tier-benefit">
                                <Check size={16} className="sailpass-benefit-icon" />
                                <span>Priority Customer Support</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="sailpass-tier-benefit">
                                <Check size={16} className="sailpass-benefit-icon" />
                                <span><strong>{tier.cruiseDiscount}% OFF</strong> × {tier.cruiseDiscountCount} bookings</span>
                            </div>

                            {tier.yachtCharterCount > 0 && (
                                <div className="sailpass-tier-benefit">
                                    <Check size={16} className="sailpass-benefit-icon" />
                                    <span><strong>{tier.yachtDiscount1}% + {tier.yachtDiscount2}%</strong> ({tier.yachtCharterCount} charters)</span>
                                </div>
                            )}

                            {tier.celebrationCake && (
                                <div className="sailpass-tier-benefit">
                                    <Check size={16} className="sailpass-benefit-icon" />
                                    <span>Celebration Cake (1 per year)</span>
                                </div>
                            )}

                            {tier.cabinUpgrade && (
                                <div className="sailpass-tier-benefit">
                                    <Check size={16} className="sailpass-benefit-icon" />
                                    <span>Priority Cabin Upgrade (subject to avail.)</span>
                                </div>
                            )}

                            {tier.earlyAccessHours > 0 && (
                                <div className="sailpass-tier-benefit">
                                    <Check size={16} className="sailpass-benefit-icon" />
                                    <span>
                                        <strong>{tier.earlyAccessHours === 120 ? '5 days' : `${tier.earlyAccessHours} hours`}</strong> Early Access
                                    </span>
                                </div>
                            )}

                            {tier.pencilBookingHours > 0 && (
                                <div className="sailpass-tier-benefit">
                                    <Check size={16} className="sailpass-benefit-icon" />
                                    <span>
                                        <strong>{tier.pencilBookingHours} hours</strong> Pencil Booking {tier.pencilBookingCount > 1 ? `(${tier.pencilBookingCount}x/year)` : ''}
                                    </span>
                                </div>
                            )}

                            {tier.relationshipManager && (
                                <div className="sailpass-tier-benefit">
                                    <Check size={16} className="sailpass-benefit-icon" />
                                    <span>Dedicated Relationship Manager</span>
                                </div>
                            )}
                        </>
                    )}
                </div>

                <div className="sailpass-tier-card-footer">
                    <div className="coverage-badge">
                        <span>Coverage: {tier.coverage}</span>
                    </div>
                    <div className="sailpass-tier-cta-button" onClick={handleJoinClick}>
                        <span>Join SailPass</span>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};


export default SailPassTierCard;
