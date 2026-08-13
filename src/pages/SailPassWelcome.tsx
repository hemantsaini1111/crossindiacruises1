import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Gift, Ship, Calendar, Users, Share2, Download, ArrowRight, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import SEO from '../components/SEO';
import { getTierConfig } from '../data/sailpassTiers';
import { useAuth } from '../context/AuthContext';
import { sailpassService } from '../services/sailpassService';
import type { SailPassTier } from '../types/sailpass';
import type { SailPassMembership } from '../types/sailpass';
import welcomeCardImg from '../assets/WelcomeCard/Welcome card.png';
import './SailPassWelcome.css';

const SailPassWelcome: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user } = useAuth();

    const tierParam = searchParams.get('tier') as SailPassTier | null;
    const membershipId = searchParams.get('membership_id');

    const [membership, setMembership] = useState<SailPassMembership | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isDownloading, setIsDownloading] = useState(false);
    const [countdown, setCountdown] = useState(0);
    const cardRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
        if (!tierParam) {
            navigate('/sailpass');
            return;
        }

        if (membershipId) {
            loadMembershipData();
        } else {
            setLoading(false);
        }

        return () => {
            try { sessionStorage.removeItem('sailpass_welcome_name'); } catch { /* ignore */ }
        };
    }, [tierParam, membershipId, navigate]);

    const loadMembershipData = async () => {
        if (!membershipId) {
            setLoading(false);
            return;
        }

        try {
            const result = await sailpassService.getMembershipById(membershipId);
            if (result.data) {
                setMembership(result.data);
            } else if (result.error) {
                setError(result.error);
            }
        } catch (err: unknown) {
            console.error('Error loading membership:', err);
            const errorMessage = err instanceof Error ? err.message : 'Failed to load membership data';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    if (!tierParam) return null;

    if (loading) {
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                minHeight: '60vh',
                flexDirection: 'column',
                gap: '20px'
            }}>
                <Loader2 size={48} className="animate-spin" style={{ color: '#0f766e' }} />
                <p style={{ color: '#64748b' }}>Loading your membership...</p>
            </div>
        );
    }

    // Use tier from membership if available, otherwise use URL param
    const actualTier = membership?.tier || tierParam;
    const tier = getTierConfig(actualTier);

    // Use actual membership data if available, otherwise use temporary data
    const memberId = membership?.memberId || (() => {
        const now = new Date();
        const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
        const tierCode = tierParam.toUpperCase().slice(0, 4);
        return `SP-${tierCode}-${dateStr}-0001`;
    })();

    // Payer's name: from DB first, then from redirect (URL/sessionStorage) so it shows right after payment
    const nameFromUrl = searchParams.get('name');
    const decodedUrlName = nameFromUrl ? (() => { try { return decodeURIComponent(nameFromUrl); } catch { return nameFromUrl; } })() : null;
    const nameFromStorage = typeof sessionStorage !== 'undefined' ? sessionStorage.getItem('sailpass_welcome_name') : null;
    const memberName = membership?.primaryMember?.name?.trim() || decodedUrlName || nameFromStorage || user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'Member';
    const validFrom = membership?.validFrom || new Date().toISOString();
    const validUntilStr = membership?.validUntil || (() => {
        const date = new Date();
        date.setFullYear(date.getFullYear() + 1);
        return date.toISOString();
    })();

    const formatDate = (d: Date) => d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    const validDates = {
        start: formatDate(new Date(validFrom)),
        end: formatDate(new Date(validUntilStr))
    };

    const tierBenefits = [
        { value: '500', label: 'FREE NAUTICAL MILES (NM)', icon: Ship },
        ...(tier.yachtDiscount1 ? [{ value: `${tier.yachtDiscount1}%`, label: `OFF 1ST YACHT CHARTER`, icon: Gift }] : []),
        ...(tier.yachtDiscount2 ? [{ value: `${tier.yachtDiscount2}%`, label: `OFF 2ND YACHT CHARTER`, icon: Gift }] : []),
        ...(tier.celebrationCake ? [{ value: `FREE`, label: `CELEBRATION CAKE`, icon: Gift }] : []),
        ...(tier.cabinUpgrade ? [{ value: `PRIORITY`, label: `CABIN UPGRADE STATUS`, icon: Users }] : []),
        { value: `${tier.earlyAccessHours}h`, label: `EARLY ACCESS TO ROUTES`, icon: Calendar },
    ];

    const handleShare = () => {
        const text = encodeURIComponent(`Just joined SailPass by CrossIndia Cruises! 🚢 Premium cruise membership with exclusive discounts. ✦✦ ${tier.displayName} Member`);
        window.open(`https://wa.me/?text=${text}`, '_blank');
    };

    const handleDownload = async () => {
        if (isDownloading || !cardRef.current) return;

        setIsDownloading(true);
        setCountdown(3);

        const countdownInterval = setInterval(() => {
            setCountdown((prev) => {
                if (prev === 1) {
                    clearInterval(countdownInterval);
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);

        setTimeout(async () => {
            try {
                const canvas = await html2canvas(cardRef.current!, {
                    useCORS: true,
                    backgroundColor: null,
                    scale: 3,
                    logging: false,
                });

                const link = document.createElement('a');
                link.download = `SailPass-${tier.displayName}-${memberName.replace(/\s+/g, '-')}.png`;
                link.href = canvas.toDataURL('image/png');
                link.click();
            } catch (err) {
                console.error('Failed to download card:', err);
            } finally {
                setIsDownloading(false);
            }
        }, 3200);
    };

    return (
        <>
            <SEO
                title={`Welcome aboard, ${memberName} - SailPass ${tier.displayName}`}
                description="Your premium maritime journey begins here. Discover your exclusive benefits."
                keywords="SailPass Elite, Gold Membership, CrossIndia"
                url="/sailpass/welcome"
            />

            <div className="sailpass-welcome" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-start', alignItems: 'center', minHeight: '100vh', paddingTop: '80px', paddingBottom: '80px', overflowY: 'auto', overflowX: 'hidden' }}>
                {/* Initial White Burst Entrance */}
                <motion.div
                    initial={{ scale: 0, opacity: 1 }}
                    animate={{ scale: 200, opacity: 0 }}
                    transition={{ duration: 1.5, ease: "circIn" }}
                    className="initial-burst"
                />

                <div className="singularity-void">
                    <div className="star-grid"></div>
                    <div className="gold-dust-field"></div>
                </div>

                <div className="singularity-stage" style={{ marginTop: '20px' }}>
                    <div className="welcome-headline-group" style={{ marginBottom: '60px', zIndex: 50, position: 'relative' }}>
                        <motion.span
                            initial={{ opacity: 0, letterSpacing: "50px" }}
                            animate={{ opacity: 1, letterSpacing: "15px" }}
                            transition={{ duration: 2, delay: 1 }}
                            className="elite-label"
                        >
                            ✦✦ SAILPASS {tier.displayName.toUpperCase()} ✦✦
                        </motion.span>

                        <motion.h1
                            initial={{ opacity: 0, scale: 0.8, filter: "blur(20px)" }}
                            animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
                            transition={{ duration: 1.5, delay: 1.2, ease: "easeOut" }}
                            className="bebas-title"
                            style={{ fontSize: 'clamp(40px, 8vw, 80px)', lineHeight: '1.1' }}
                        >
                            Welcome To The SailPass,<br/>{memberName.split(' ')[0]}
                        </motion.h1>
                    </div>

                    <div className="hologram-card-stage" style={{ height: '300px' }}>
                        <div className="reflection-beam"></div>

                        {/* Hidden Capture Vessel - Flat & Static specifically for high-res imaging */}
                        <div style={{ position: 'absolute', left: '-9999px', top: '0' }}>
                            <div
                                ref={cardRef}
                                style={{
                                    width: '1000px',
                                    height: '630px',
                                    position: 'relative',
                                    borderRadius: '23px',
                                    overflow: 'hidden',
                                    backgroundColor: '#000'
                                }}
                            >
                                <img src={welcomeCardImg} style={{ width: '100%', height: '100%', objectFit: 'cover' }} alt="Card Template" />

                                {/* Overlay data in static capture positions - Optimized for html2canvas compatibility */}
                                <div style={{
                                    position: 'absolute', top: '65%', left: '59%', transform: 'translateX(-50%)',
                                    fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '32px', fontWeight: '800',
                                    color: '#ffd700', textTransform: 'uppercase', whiteSpace: 'nowrap',
                                    letterSpacing: '5px',
                                    textShadow: '2px 2px 4px rgba(0,0,0,0.8)'
                                }}>
                                    {memberName}
                                </div>

                                <div style={{
                                    position: 'absolute', bottom: '8%', left: '8%',
                                    fontFamily: '"Space Mono", monospace', fontSize: '24px', fontWeight: '700',
                                    color: '#ffd700', letterSpacing: '2px',
                                    textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                                }}>
                                    {memberId}
                                </div>

                                <div style={{
                                    position: 'absolute', bottom: '4%', right: '15%',
                                    fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '26px', fontWeight: '700',
                                    color: '#ffd700', textAlign: 'center', letterSpacing: '3px',
                                    textShadow: '1px 1px 2px rgba(0,0,0,0.8)'
                                }}>
                                    {new Date().getFullYear()}
                                </div>
                            </div>
                        </div>

                        {/* Interactive 3D Card (For Display) */}
                        <div className="hologram-interactive-container">
                            {[1, 2, 3].map((i) => (
                                <motion.div
                                    key={i}
                                    initial={{ scale: 0, opacity: 0 }}
                                    animate={{ scale: 4, opacity: [0, 0.5, 0] }}
                                    transition={{ duration: 1, delay: 1.8 + (i * 0.1) }}
                                    className="impact-ring"
                                />
                            ))}

                            <motion.div
                                initial={{
                                    opacity: 0,
                                    z: -1500,
                                    rotateY: -180,
                                    rotateX: -45,
                                    scale: 0.1
                                }}
                                animate={{
                                    opacity: 1,
                                    z: 0,
                                    rotateY: 0,
                                    rotateX: 0,
                                    scale: 1
                                }}
                                transition={{
                                    duration: 2.2,
                                    delay: 1,
                                    ease: [0.16, 1, 0.3, 1]
                                }}
                                style={{
                                    position: 'relative',
                                    zIndex: 5,
                                    transformStyle: 'preserve-3d'
                                }}
                            >
                                <motion.div
                                    initial={{ backgroundPosition: "200% 0%" }}
                                    animate={{ backgroundPosition: "-200% 0%" }}
                                    transition={{ duration: 1.5, delay: 1.8 }}
                                    className="prism-flare"
                                />

                                <img src={welcomeCardImg} alt="Elite Card" className="sailpass-welcome-static-card" style={{ width: '360px', borderRadius: '16px', position: 'relative', zIndex: 1 }} />

                                {/* Card Data Overlays */}
                                <div className="card-name-overlay" style={{ 
                                    position: 'absolute', bottom: '26%', left: '59%', transform: 'translateX(-50%)',
                                    fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '14px', fontWeight: '800',
                                    color: '#ffd700', textTransform: 'uppercase', whiteSpace: 'nowrap',
                                    letterSpacing: '3px', textShadow: '2px 2px 4px rgba(0,0,0,0.8)', zIndex: 20 
                                }}>{memberName}</div>
                                <div className="card-number-overlay" style={{ 
                                    position: 'absolute', bottom: '8%', left: '8%',
                                    fontFamily: '"Space Mono", monospace', fontSize: '11px', fontWeight: '700',
                                    color: '#ffd700', letterSpacing: '1px',
                                    textShadow: '1px 1px 2px rgba(0,0,0,0.8)', zIndex: 20
                                }}>{memberId}</div>
                                <div className="card-since-overlay" style={{
                                    position: 'absolute', bottom: '4%', right: '15%',
                                    fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '12px', fontWeight: '700',
                                    color: '#ffd700', textAlign: 'center', letterSpacing: '2px',
                                    textShadow: '1px 1px 2px rgba(0,0,0,0.8)', zIndex: 20
                                }}>
                                    <span className="since-year">{new Date().getFullYear()}</span>
                                </div>
                            </motion.div>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, scale: 0 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 2.5 }}
                            className="card-floor-reflection"
                        ></motion.div>
                    </div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 3 }}
                        style={{ textAlign: 'center', marginBottom: '80px', width: '100%' }}
                    >
                        <div className="validity-badge-cinematic">
                            <span className="validity-label">VALID UNTIL</span>
                            <span className="validity-date">{validDates.start} — {validDates.end}</span>
                        </div>

                        {error && (
                            <div style={{
                                marginTop: '20px',
                                padding: '15px',
                                background: '#fef3c7',
                                border: '1px solid #fde68a',
                                borderRadius: '4px',
                                color: '#92400e',
                                fontSize: '0.9rem',
                                maxWidth: '600px',
                                margin: '20px auto 0'
                            }}>
                                Note: {error}
                            </div>
                        )}

                        <div className="elite-shards-grid">
                            {tierBenefits.map((b: any, i: number) => {
                                const Icon = b.icon;
                                return (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, x: -30 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        transition={{ delay: 3.2 + (i * 0.1), duration: 0.8 }}
                                        className="status-shard"
                                    >
                                        <div className="shard-header">
                                            <span className="shard-rank">STATUS / {String(i + 1).padStart(2, '0')}</span>
                                            <Icon className="shard-icon-silk" size={18} />
                                        </div>
                                        <div className="shard-body">
                                            <h2 className="shard-value">{b.value}</h2>
                                            <p className="shard-label">{b.label}</p>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 4 }}
                        className="singularity-actions"
                        style={{ marginTop: '0' }}
                    >
                        <div onClick={handleDownload} className="hyper-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Download size={20} /> DOWNLOAD CARD
                        </div>
                        <div onClick={handleShare} className="hyper-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <Share2 size={20} /> SHARE ON WHATSAPP
                        </div>
                        <div onClick={() => navigate('/dashboard/sailpass')} className="hyper-link" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            GO TO DASHBOARD
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 4.5 }}
                        style={{ marginTop: '40px', textAlign: 'center' }}
                    >
                        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>Ready to book your first trip?</p>
                        <div
                            onClick={() => navigate('/browse')}
                            className="hyper-link"
                            style={{
                                color: '#ffd700',
                                marginTop: '10px',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                fontSize: '18px'
                            }}
                        >
                            BROWSE CRUISES <ArrowRight size={20} />
                        </div>
                    </motion.div>
                </div>

                {isDownloading && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="download-countdown-overlay"
                    >
                        <motion.div
                            key={countdown}
                            initial={{ scale: 0.5, opacity: 0 }}
                            animate={{ scale: 1.5, opacity: 1 }}
                            transition={{ duration: 0.5 }}
                            className="countdown-number"
                        >
                            {countdown > 0 ? countdown : "✦"}
                        </motion.div>
                        <p className="countdown-sub">PREPARING YOUR SAILPASS IDENTITY</p>
                    </motion.div>
                )}
            </div>
        </>
    );
};

export default SailPassWelcome;
