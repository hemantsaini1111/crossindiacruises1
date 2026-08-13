import React, { useRef } from 'react';
import { Sparkles } from 'lucide-react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import type { SailPassTier } from '../types/sailpass';
import './SailPassCard.css';

interface SailPassCardProps {
    memberId: string;
    memberName: string;
    tier: SailPassTier;
    validFrom: string;
    validUntil: string;
    onDownload?: () => void;
}

const SailPassCard: React.FC<SailPassCardProps> = ({
    memberId,
    memberName,
    tier,
    validFrom,
    validUntil,
    onDownload,
}) => {
    const cardRef = useRef<HTMLDivElement>(null);

    const tierNames: Record<SailPassTier, string> = {
        signature: 'Signature',
        privilege: 'Privilege',
        elite: 'Elite',
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
    };

    const handleDownload = async (format: 'png' | 'pdf') => {
        if (!cardRef.current) return;

        try {
            const canvas = await html2canvas(cardRef.current, {
                backgroundColor: '#1a1a2e',
                scale: 2,
            });

            if (format === 'png') {
                const link = document.createElement('a');
                link.download = `SailPass-${memberId}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
            } else {
                const imgData = canvas.toDataURL('image/png');
                const pdf = new jsPDF('landscape', 'mm', [85.6, 53.98]); // Credit card size
                pdf.addImage(imgData, 'PNG', 0, 0, 85.6, 53.98);
                pdf.save(`SailPass-${memberId}.pdf`);
            }

            onDownload?.();
        } catch (error) {
            console.error('Error generating card:', error);
        }
    };

    const handleShareWhatsApp = () => {
        const message = `Just joined SailPass by CrossIndia Cruises! 🚢\n\nPremium cruise membership with exclusive discounts on cruises and luxury yachts across India.\n\n✦✦ ${tierNames[tier]} Member\nMember ID: ${memberId}`;
        const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
        window.open(url, '_blank');
    };

    return (
        <div className="sailpass-card-container">
            <div ref={cardRef} className="sailpass-card">
                <div className="sailpass-card-background">
                    <div className="sailpass-card-particles"></div>
                </div>
                <div className="sailpass-card-content">
                    <div className="sailpass-card-header">
                        <div className="sailpass-card-logo">
                            <Sparkles size={24} />
                            <span>CROSSINDIA CRUISES</span>
                        </div>
                        <div className="sailpass-card-tier">
                            ✦✦ {tierNames[tier].toUpperCase()} ✦✦
                        </div>
                    </div>
                    <div className="sailpass-card-body">
                        <div className="sailpass-card-member-name">{memberName}</div>
                        <div className="sailpass-card-member-id">ID: {memberId}</div>
                        <div className="sailpass-card-validity">
                            <div>Valid: {formatDate(validFrom)} - {formatDate(validUntil)}</div>
                        </div>
                    </div>
                    <div className="sailpass-card-footer">
                        <div className="sailpass-card-qr">
                            <div className="sailpass-card-qr-placeholder">
                                QR
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="sailpass-card-actions">
                <button onClick={() => handleDownload('png')} className="sailpass-card-action-btn">
                    Download Card (PNG)
                </button>
                <button onClick={() => handleDownload('pdf')} className="sailpass-card-action-btn">
                    Download Card (PDF)
                </button>
                <button onClick={handleShareWhatsApp} className="sailpass-card-action-btn">
                    Share on WhatsApp
                </button>
            </div>
        </div>
    );
};

export default SailPassCard;
