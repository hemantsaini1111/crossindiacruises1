import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight } from 'lucide-react';
import './SailPassBanner.css';

interface SailPassBannerProps {
    savings?: number;
    familySize?: number;
    isMember?: boolean;
    memberTier?: 'signature' | 'privilege' | 'elite';
    discountPercentage?: number;
}

const SailPassBanner: React.FC<SailPassBannerProps> = ({
    savings,
    familySize = 4,
    isMember = false,
    memberTier,
    discountPercentage,
}) => {
    if (isMember && memberTier) {
        const tierNames = {
            signature: 'Signature',
            privilege: 'Privilege',
            elite: 'Elite',
        };

        return (
            <div className="sailpass-banner sailpass-banner-member">
                <div className="sailpass-banner-content">
                    <Sparkles className="sailpass-banner-icon" size={20} />
                    <div className="sailpass-banner-text">
                        <span className="sailpass-banner-label">SAILPASS {tierNames[memberTier].toUpperCase()} MEMBER</span>
                        <span className="sailpass-banner-message">
                            ✦ Your {discountPercentage || 10}% member discount will auto-apply at checkout.
                        </span>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="sailpass-banner">
            <div className="sailpass-banner-content">
                <Sparkles className="sailpass-banner-icon" size={20} />
                <div className="sailpass-banner-text">
                    <span className="sailpass-banner-label">SAILPASS MEMBER BENEFIT</span>
                    <span className="sailpass-banner-message">
                        SailPass members save {savings ? `₹${savings.toLocaleString('en-IN')}` : 'up to 15%'} on this booking for a family of {familySize}.
                        <br />
                        Membership starts for Free.
                    </span>
                </div>
                <Link to="/sailpass" className="sailpass-banner-link">
                    Learn More <ArrowRight size={16} />
                </Link>
            </div>
        </div>
    );
};

export default SailPassBanner;
