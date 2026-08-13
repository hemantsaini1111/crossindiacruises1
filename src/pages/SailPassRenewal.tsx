import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, Ship, Gift, TrendingDown, ArrowRight } from 'lucide-react';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { useAuth } from '../context/AuthContext';
import { sailpassService } from '../services/sailpassService';
import { sailPassTiers } from '../data/sailpassTiers';
import type { SailPassMembership, SavingsSummary, SailPassTier } from '../types/sailpass';
import './SailPassRenewal.css';

const SailPassRenewal: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [membership, setMembership] = useState<SailPassMembership | null>(null);
    const [savings, setSavings] = useState<SavingsSummary | null>(null);
    const [selectedTier, setSelectedTier] = useState<SailPassTier | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            navigate('/login');
            return;
        }

        loadMembershipData();
    }, [user, navigate]);

    const loadMembershipData = async () => {
        if (!user?.id) return;

        try {
            const membershipResult = await sailpassService.getMembership(user.id);

            if (membershipResult.data) {
                setMembership(membershipResult.data);
                setSelectedTier(membershipResult.data.tier);

                // Load savings after membership is confirmed
                const savingsResult = await sailpassService.getSavingsSummary(membershipResult.data.id);
                if (savingsResult.data) setSavings(savingsResult.data);
            }
        } catch (error) {
            console.error('Error loading membership data:', error);
        } finally {
            setLoading(false);
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 0,
        }).format(amount);
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
        });
    };

    const handleRenew = async () => {
        if (!selectedTier) return;
        // TODO: Implement renewal payment flow
        navigate(`/sailpass/register?tier=${selectedTier}&renew=true`);
    };

    if (loading) {
        return (
            <>
                <TopBar />
                <Navbar />
                <div className="sailpass-renewal-loading">
                    <div className="sailpass-renewal-spinner"></div>
                </div>
                <Footer />
            </>
        );
    }

    if (!membership) {
        return (
            <>
                <TopBar />
                <Navbar />
                <div className="sailpass-renewal">
                    <div className="sailpass-renewal-container">
                        <div className="sailpass-renewal-empty">
                            <h2>No Active Membership</h2>
                            <p>You don't have an active membership to renew.</p>
                            <button onClick={() => navigate('/sailpass')} className="sailpass-renewal-join-button">
                                Join SailPass
                            </button>
                        </div>
                    </div>
                </div>
                <Footer />
            </>
        );
    }

    const tierNames: Record<SailPassTier, string> = {
        signature: 'Signature',
        privilege: 'Privilege',
        elite: 'Elite',
    };

    const currentTier = sailPassTiers[membership.tier];
    const selectedTierConfig = selectedTier ? sailPassTiers[selectedTier] : currentTier;
    const earlyBirdDiscount = 0.1; // 10%
    const renewalPrice = Math.round(selectedTierConfig.price * (1 - earlyBirdDiscount));

    // Determine upgrade options
    const upgradeOptions: SailPassTier[] = [];
    if (membership.tier === 'signature') {
        upgradeOptions.push('privilege', 'elite');
    } else if (membership.tier === 'privilege') {
        upgradeOptions.push('elite');
    }

    return (
        <>
            <SEO
                title="Renew Your SailPass Membership - CrossIndia Cruises"
                description="Renew your SailPass membership and continue saving on cruises and luxury yachts. Early-bird discount available."
                keywords="SailPass renewal, cruise membership, CrossIndia Cruises"
                url="/sailpass/renew"
            />
            <TopBar />
            <Navbar />

            <div className="sailpass-renewal">
                <div className="sailpass-renewal-container">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="sailpass-renewal-header"
                    >
                        <div className="sailpass-renewal-badge">
                            <Sparkles size={20} />
                            Renew Your SailPass
                        </div>
                        <h1 className="sailpass-renewal-title">Your Year with SailPass</h1>
                    </motion.div>

                    {/* Year in Review */}
                    {savings && (
                        <div className="sailpass-renewal-review">
                            <h2 className="sailpass-renewal-section-title">Year in Review</h2>
                            <div className="sailpass-renewal-stats">
                                <div className="sailpass-renewal-stat">
                                    <Ship size={32} className="sailpass-renewal-stat-icon" />
                                    <div className="sailpass-renewal-stat-value">{savings.bookings.length}</div>
                                    <div className="sailpass-renewal-stat-label">Trips Completed</div>
                                </div>
                                <div className="sailpass-renewal-stat">
                                    <TrendingDown size={32} className="sailpass-renewal-stat-icon" />
                                    <div className="sailpass-renewal-stat-value">{formatCurrency(savings.totalSaved)}</div>
                                    <div className="sailpass-renewal-stat-label">Total Saved</div>
                                </div>
                                {savings.bookings.some(b => b.savings > 0) && (
                                    <div className="sailpass-renewal-stat">
                                        <Gift size={32} className="sailpass-renewal-stat-icon" />
                                        <div className="sailpass-renewal-stat-value">1</div>
                                        <div className="sailpass-renewal-stat-label">Birthday Celebrated</div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Renewal Options */}
                    <div className="sailpass-renewal-options">
                        <h2 className="sailpass-renewal-section-title">Renew Your Membership</h2>
                        <div className="sailpass-renewal-options-grid">
                            <div className="sailpass-renewal-option">
                                <div className="sailpass-renewal-option-header">
                                    <h3>Renew {tierNames[membership.tier]}</h3>
                                    <div className="sailpass-renewal-option-price">
                                        <span className="sailpass-renewal-original-price">
                                            {formatCurrency(selectedTierConfig.price)}
                                        </span>
                                        <span className="sailpass-renewal-discounted-price">
                                            {formatCurrency(renewalPrice)}
                                        </span>
                                    </div>
                                    <div className="sailpass-renewal-discount-badge">
                                        10% Early-Bird Discount Applied
                                    </div>
                                </div>
                                <button
                                    onClick={handleRenew}
                                    className="sailpass-renewal-option-button"
                                >
                                    Renew {tierNames[membership.tier]}
                                    <ArrowRight size={20} />
                                </button>
                            </div>

                            {upgradeOptions.map(tierKey => {
                                const upgradeTier = sailPassTiers[tierKey];
                                return (
                                    <div key={tierKey} className="sailpass-renewal-option">
                                        <div className="sailpass-renewal-option-header">
                                            <h3>Upgrade to {upgradeTier.displayName}</h3>
                                            <div className="sailpass-renewal-option-price">
                                                <span className="sailpass-renewal-discounted-price">
                                                    {formatCurrency(upgradeTier.price)}
                                                </span>
                                            </div>
                                            <div className="sailpass-renewal-upgrade-benefits">
                                                <p>{tierKey === 'elite' ? 'Unlock 15% on everything + dedicated manager' : 'Unlock Yacht charters + celebration cake'}</p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => navigate(`/sailpass/register?tier=${tierKey}&renew=true`)}
                                            className="sailpass-renewal-option-button"
                                        >
                                            Upgrade to {upgradeTier.displayName}
                                            <ArrowRight size={20} />
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="sailpass-renewal-footer">
                        <p>Your membership expires on {formatDate(membership.validUntil)}</p>
                        <p className="sailpass-renewal-footer-note">
                            Renew now to get 10% early-bird discount and continue enjoying exclusive benefits.
                        </p>
                    </div>
                </div>
            </div>

            <Footer />
        </>
    );
};

export default SailPassRenewal;
