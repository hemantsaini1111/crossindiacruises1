import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
    ArrowLeft,
    Mail,
    Phone,
    MapPin,
    Calendar,
    User,
    Crown,
    CreditCard,
    Loader2,
    Shield,
    AlertCircle,
    Heart,
    Bell,
    Languages,
    Plus,
    X,
    Check
} from 'lucide-react';
import { profileService } from '../services/profileService';
import { sailpassService } from '../services/sailpassService';
import { supabaseAdmin } from '../lib/supabaseAdmin';
import { sailPassTiers } from '../data/sailpassTiers';
import type { UserProfile } from '../types/profile';
import type { SailPassTier } from '../types/sailpass';
import './AdminUserDetails.css';

const AdminUserDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [user, setUser] = useState<UserProfile | null>(null);
    const [membership, setMembership] = useState<{
        hasMembership: boolean;
        tier: string | null;
        memberId: string | null;
        membershipId: string | null;
        validFrom?: string;
        validUntil?: string;
        primaryMember?: { name: string };
    } | null>(null);
    const [bookings, setBookings] = useState<Array<{
        id: string;
        booking_reference?: string;
        itinerary_name: string;
        journey_date: string;
        total_amount: string | number;
        booking_status: string;
    }>>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showUpgradeModal, setShowUpgradeModal] = useState(false);
    const [selectedTier, setSelectedTier] = useState<SailPassTier>('privilege');
    const [upgrading, setUpgrading] = useState(false);
    const [upgradeError, setUpgradeError] = useState<string | null>(null);
    const [upgradeSuccess, setUpgradeSuccess] = useState(false);

    useEffect(() => {
        if (id) {
            loadUserDetails();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id]);

    const loadUserDetails = async () => {
        if (!id) return;

        setLoading(true);
        setError(null);

        try {
            // Load user profile
            const { data: profileData, error: profileError } = await profileService.getById(id, supabaseAdmin);
            if (profileError) {
                setError(profileError);
                setLoading(false);
                return;
            }

            if (profileData) {
                let currentProfile = profileData;

                // Load membership info
                try {
                    const { hasMembership, tier, memberId, membershipId } =
                        await sailpassService.checkMembershipStatus(id, supabaseAdmin);
                    if (hasMembership && membershipId) {
                        const { data: membershipData } = await sailpassService.getMembershipById(membershipId);
                        setMembership({
                            hasMembership,
                            tier,
                            memberId,
                            membershipId,
                            ...membershipData
                        });

                        // Fallback name if missing in profile
                        if ((!currentProfile.fullName || currentProfile.fullName === 'No Name') && membershipData?.primaryMember?.name) {
                            currentProfile = {
                                ...currentProfile,
                                fullName: membershipData.primaryMember.name
                            };
                        }
                    }
                } catch (err) {
                    console.error('Error loading membership:', err);
                }

                // Final fallback if name still missing
                if (!currentProfile.fullName || currentProfile.fullName === 'No Name') {
                    const emailName = currentProfile.email.split('@')[0];
                    currentProfile = {
                        ...currentProfile,
                        fullName: emailName.charAt(0).toUpperCase() + emailName.slice(1)
                    };
                }

                setUser(currentProfile);

                // Load bookings
                try {
                    const { data: bookingsData, error: bookingsError } = await supabaseAdmin
                        .from('bookings')
                        .select('*')
                        .eq('user_id', id)
                        .order('created_at', { ascending: false });

                    if (!bookingsError && bookingsData) {
                        setBookings(bookingsData);
                    }
                } catch (err) {
                    console.error('Error loading bookings:', err);
                }
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to load user details';
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const formatDate = (dateString: string | null | undefined) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
            });
        } catch {
            return dateString;
        }
    };

    const formatDateTime = (dateString: string | null | undefined) => {
        if (!dateString) return 'N/A';
        try {
            const date = new Date(dateString);
            return date.toLocaleString('en-IN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
        } catch {
            return dateString;
        }
    };

    const calculateAge = (dateOfBirth: string | null | undefined) => {
        if (!dateOfBirth) return null;
        try {
            const dob = new Date(dateOfBirth);
            const today = new Date();
            let age = today.getFullYear() - dob.getFullYear();
            const monthDiff = today.getMonth() - dob.getMonth();
            if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
                age--;
            }
            return age;
        } catch {
            return null;
        }
    };

    const handleUpgradeToPremium = async () => {
        if (!user || !id) return;

        setUpgrading(true);
        setUpgradeError(null);
        setUpgradeSuccess(false);

        try {
            // Use user's profile data to create membership
            const membershipData = {
                userId: id,
                tier: selectedTier,
                primaryMember: {
                    name: user.fullName || 'User',
                    email: user.email,
                    phone: user.phoneNumber || '',
                    dateOfBirth: user.dateOfBirth || ''
                },
                spouse: null,
                children: [],
                paymentId: `admin-${Date.now()}`,
                amountPaid: sailPassTiers[selectedTier].price,
                currency: 'INR',
                referralCode: null
            };

            const { error } = await sailpassService.createMembership(membershipData);

            if (error) {
                setUpgradeError(error);
            } else {
                setUpgradeSuccess(true);
                setShowUpgradeModal(false);
                // Reload user details to show new membership
                setTimeout(() => {
                    loadUserDetails();
                }, 1000);
            }
        } catch (err: unknown) {
            const errorMessage = err instanceof Error ? err.message : 'Failed to upgrade user';
            setUpgradeError(errorMessage);
        } finally {
            setUpgrading(false);
        }
    };

    if (loading) {
        return (
            <div className="aud-loading">
                <Loader2 className="animate-spin" size={32} />
                <p>Loading user details...</p>
            </div>
        );
    }

    if (error || !user) {
        return (
            <div className="aud-error">
                <AlertCircle size={32} />
                <h3>Error Loading User</h3>
                <p>{error || 'User not found'}</p>
                <button onClick={() => navigate('/admin/users')} className="aud-btn-back">
                    <ArrowLeft size={16} />
                    Back to Users
                </button>
            </div>
        );
    }

    return (
        <div className="admin-user-details">
            <div className="aud-header">
                <button onClick={() => navigate('/admin/users')} className="aud-btn-back">
                    <ArrowLeft size={18} />
                    Back to Users
                </button>
                <div className="aud-header-content">
                    <div className="aud-avatar-section">
                        <div className={`aud-avatar-large ${membership?.hasMembership ? 'aud-premium' : ''}`}>
                            {user.profileImage ? (
                                <img src={user.profileImage} alt={user.fullName} />
                            ) : (
                                <User size={40} />
                            )}
                            {membership?.hasMembership && (
                                <>
                                    <div className="aud-premium-ring"></div>
                                    <Crown size={20} className="aud-crown-icon" />
                                </>
                            )}
                        </div>
                        <div className="aud-user-title">
                            <h1>
                                {user.fullName || 'No Name'}
                                {membership?.hasMembership && (
                                    <span className="aud-premium-badge">
                                        <Crown size={14} />
                                        {membership.tier ? membership.tier.charAt(0).toUpperCase() + membership.tier.slice(1) : 'Premium'}
                                    </span>
                                )}
                            </h1>
                            <p>{user.email}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="aud-content-grid">
                {/* Left Column */}
                <div className="aud-left-column">
                    {/* Personal Information */}
                    <section className="aud-section">
                        <h2 className="aud-section-title">
                            <User size={20} />
                            Personal Information
                        </h2>
                        <div className="aud-info-grid">
                            <div className="aud-info-item">
                                <label>Full Name</label>
                                <p>{user.fullName || 'N/A'}</p>
                            </div>
                            <div className="aud-info-item">
                                <label>Email</label>
                                <p>
                                    <Mail size={14} />
                                    {user.email}
                                </p>
                            </div>
                            <div className="aud-info-item">
                                <label>Phone Number</label>
                                <p>
                                    <Phone size={14} />
                                    {user.phoneNumber || 'N/A'}
                                </p>
                            </div>
                            <div className="aud-info-item">
                                <label>Date of Birth</label>
                                <p>
                                    <Calendar size={14} />
                                    {user.dateOfBirth ? `${formatDate(user.dateOfBirth)} (Age: ${calculateAge(user.dateOfBirth)} years)` : 'N/A'}
                                </p>
                            </div>
                            <div className="aud-info-item">
                                <label>Gender</label>
                                <p>{user.gender ? user.gender.charAt(0).toUpperCase() + user.gender.slice(1).replace('_', ' ') : 'N/A'}</p>
                            </div>
                            <div className="aud-info-item full-width">
                                <label>Bio</label>
                                <p>{user.bio || 'No bio provided'}</p>
                            </div>
                        </div>
                    </section>

                    {/* Address Information */}
                    {(user.addressLine1 || user.city || user.state) && (
                        <section className="aud-section">
                            <h2 className="aud-section-title">
                                <MapPin size={20} />
                                Address Information
                            </h2>
                            <div className="aud-info-grid">
                                {user.addressLine1 && (
                                    <div className="aud-info-item full-width">
                                        <label>Address Line 1</label>
                                        <p>{user.addressLine1}</p>
                                    </div>
                                )}
                                {user.addressLine2 && (
                                    <div className="aud-info-item full-width">
                                        <label>Address Line 2</label>
                                        <p>{user.addressLine2}</p>
                                    </div>
                                )}
                                <div className="aud-info-item">
                                    <label>City</label>
                                    <p>{user.city || 'N/A'}</p>
                                </div>
                                <div className="aud-info-item">
                                    <label>State</label>
                                    <p>{user.state || 'N/A'}</p>
                                </div>
                                <div className="aud-info-item">
                                    <label>Country</label>
                                    <p>{user.country || 'N/A'}</p>
                                </div>
                                <div className="aud-info-item">
                                    <label>Postal Code</label>
                                    <p>{user.postalCode || 'N/A'}</p>
                                </div>
                            </div>
                        </section>
                    )}

                    {/* Emergency Contact */}
                    {(user.emergencyContactName || user.emergencyContactPhone) && (
                        <section className="aud-section">
                            <h2 className="aud-section-title">
                                <Heart size={20} />
                                Emergency Contact
                            </h2>
                            <div className="aud-info-grid">
                                {user.emergencyContactName && (
                                    <div className="aud-info-item">
                                        <label>Contact Name</label>
                                        <p>{user.emergencyContactName}</p>
                                    </div>
                                )}
                                {user.emergencyContactPhone && (
                                    <div className="aud-info-item">
                                        <label>Contact Phone</label>
                                        <p>
                                            <Phone size={14} />
                                            {user.emergencyContactPhone}
                                        </p>
                                    </div>
                                )}
                                {user.emergencyContactRelation && (
                                    <div className="aud-info-item">
                                        <label>Relationship</label>
                                        <p>{user.emergencyContactRelation}</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    )}

                    {/* Preferences */}
                    <section className="aud-section">
                        <h2 className="aud-section-title">
                            <Bell size={20} />
                            Preferences
                        </h2>
                        <div className="aud-info-grid">
                            <div className="aud-info-item">
                                <label>Newsletter Subscribed</label>
                                <p>{user.newsletterSubscribed ? 'Yes' : 'No'}</p>
                            </div>
                            <div className="aud-info-item">
                                <label>Email Notifications</label>
                                <p>{user.emailNotifications ? 'Enabled' : 'Disabled'}</p>
                            </div>
                            <div className="aud-info-item">
                                <label>Preferred Language</label>
                                <p>
                                    <Languages size={14} />
                                    {user.preferredLanguage ? user.preferredLanguage.toUpperCase() : 'N/A'}
                                </p>
                            </div>
                        </div>
                    </section>
                </div>

                {/* Right Column */}
                <div className="aud-right-column">
                    {/* Account Information */}
                    <section className="aud-section">
                        <h2 className="aud-section-title">
                            <Shield size={20} />
                            Account Information
                        </h2>
                        <div className="aud-info-grid">
                            <div className="aud-info-item">
                                <label>User ID</label>
                                <p className="aud-monospace">{user.id}</p>
                            </div>
                            <div className="aud-info-item">
                                <label>Role</label>
                                <p>
                                    <span className={`aud-role-badge role-${user.role}`}>
                                        {user.role === 'admin' && <Shield size={12} />}
                                        {user.role || 'user'}
                                    </span>
                                </p>
                            </div>
                            <div className="aud-info-item">
                                <label>Status</label>
                                <p>
                                    <span className={`aud-status-badge status-${user.status}`}>
                                        {user.status || 'active'}
                                    </span>
                                </p>
                            </div>
                            <div className="aud-info-item">
                                <label>Joined Date</label>
                                <p>
                                    <Calendar size={14} />
                                    {formatDate(user.createdAt)}
                                </p>
                            </div>
                            <div className="aud-info-item">
                                <label>Last Updated</label>
                                <p>
                                    <Calendar size={14} />
                                    {formatDateTime(user.updatedAt)}
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* SailPass Membership */}
                    {membership?.hasMembership ? (
                        <section className="aud-section aud-premium-section">
                            <h2 className="aud-section-title">
                                <Crown size={20} />
                                SailPass Membership
                            </h2>
                            <div className="aud-info-grid">
                                <div className="aud-info-item">
                                    <label>Tier</label>
                                    <p>
                                        <span className="aud-premium-badge">
                                            <Crown size={12} />
                                            {membership.tier ? membership.tier.charAt(0).toUpperCase() + membership.tier.slice(1) : 'Premium'}
                                        </span>
                                    </p>
                                </div>
                                {membership.memberId && (
                                    <div className="aud-info-item">
                                        <label>Member ID</label>
                                        <p className="aud-monospace">{membership.memberId}</p>
                                    </div>
                                )}
                                {membership.validFrom && (
                                    <div className="aud-info-item">
                                        <label>Valid From</label>
                                        <p>{formatDate(membership.validFrom)}</p>
                                    </div>
                                )}
                                {membership.validUntil && (
                                    <div className="aud-info-item">
                                        <label>Valid Until</label>
                                        <p>{formatDate(membership.validUntil)}</p>
                                    </div>
                                )}
                                {membership.primaryMember?.name && (
                                    <div className="aud-info-item">
                                        <label>Primary Member</label>
                                        <p>{membership.primaryMember.name}</p>
                                    </div>
                                )}
                            </div>
                        </section>
                    ) : (
                        <section className="aud-section">
                            <h2 className="aud-section-title">
                                <Crown size={20} />
                                SailPass Membership
                            </h2>
                            <div style={{ textAlign: 'center', padding: '20px' }}>
                                <p style={{ color: '#64748b', marginBottom: '16px' }}>This user is not a premium member</p>
                                <button
                                    onClick={() => setShowUpgradeModal(true)}
                                    className="aud-upgrade-btn"
                                >
                                    <Plus size={16} />
                                    Upgrade to Premium
                                </button>
                            </div>
                        </section>
                    )}

                    {/* Bookings Summary */}
                    <section className="aud-section">
                        <h2 className="aud-section-title">
                            <CreditCard size={20} />
                            Bookings ({bookings.length})
                        </h2>
                        {bookings.length === 0 ? (
                            <p className="aud-empty-text">No bookings found</p>
                        ) : (
                            <div className="aud-bookings-list">
                                {bookings.slice(0, 5).map((booking) => (
                                    <div key={booking.id} className="aud-booking-item">
                                        <div className="aud-booking-header">
                                            <Link to={`/admin/bookings/${booking.id}`} className="aud-booking-link">
                                                {booking.booking_reference || booking.id.slice(0, 8)}
                                            </Link>
                                            <span className={`aud-booking-status status-${booking.booking_status}`}>
                                                {booking.booking_status}
                                            </span>
                                        </div>
                                        <p className="aud-booking-name">{booking.itinerary_name}</p>
                                        <div className="aud-booking-details">
                                            <span>
                                                <Calendar size={12} />
                                                {formatDate(booking.journey_date)}
                                            </span>
                                            <span>
                                                ₹{parseFloat(String(booking.total_amount || 0)).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                                {bookings.length > 5 && (
                                    <Link to={`/admin/all-bookings?user=${user.id}`} className="aud-view-all">
                                        View all {bookings.length} bookings →
                                    </Link>
                                )}
                            </div>
                        )}
                    </section>
                </div>
            </div>

            {/* Upgrade to Premium Modal */}
            {showUpgradeModal && (
                <div className="aud-modal-overlay" onClick={() => !upgrading && setShowUpgradeModal(false)}>
                    <div className="aud-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="aud-modal-header">
                            <h2>Upgrade to Premium</h2>
                            <button
                                className="aud-modal-close"
                                onClick={() => setShowUpgradeModal(false)}
                                disabled={upgrading}
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="aud-modal-body">
                            {upgradeSuccess ? (
                                <div style={{ textAlign: 'center', padding: '20px' }}>
                                    <Check size={48} style={{ color: '#10b981', marginBottom: '16px' }} />
                                    <h3 style={{ color: '#10b981', marginBottom: '8px' }}>Success!</h3>
                                    <p style={{ color: '#64748b' }}>User has been upgraded to {selectedTier.charAt(0).toUpperCase() + selectedTier.slice(1)} tier.</p>
                                </div>
                            ) : (
                                <>
                                    <p style={{ marginBottom: '20px', color: '#64748b' }}>
                                        Select a tier to upgrade <strong>{user.fullName || user.email}</strong> to premium membership:
                                    </p>

                                    <div className="aud-tier-selection">
                                        {(['privilege', 'elite'] as SailPassTier[]).map((tier) => {
                                            const tierConfig = sailPassTiers[tier];
                                            return (
                                                <div
                                                    key={tier}
                                                    className={`aud-tier-option ${selectedTier === tier ? 'selected' : ''}`}
                                                    onClick={() => setSelectedTier(tier)}
                                                >
                                                    <div className="aud-tier-header">
                                                        <input
                                                            type="radio"
                                                            name="tier"
                                                            value={tier}
                                                            checked={selectedTier === tier}
                                                            onChange={() => setSelectedTier(tier)}
                                                        />
                                                        <span className="aud-tier-name">
                                                            {tierConfig.displayName}
                                                        </span>
                                                        {tierConfig.isPopular && (
                                                            <span className="aud-popular-badge">Popular</span>
                                                        )}
                                                    </div>
                                                    <div className="aud-tier-details">
                                                        <div className="aud-tier-price">
                                                            ₹{tierConfig.price.toLocaleString()}
                                                        </div>
                                                        <div className="aud-tier-benefits">
                                                            <div>• {tierConfig.cruiseDiscount}% cruise discount</div>
                                                            <div>• {tierConfig.cruiseDiscountCount} uses per month</div>
                                                            {tierConfig.cabinUpgrade && <div>• Cabin upgrade</div>}
                                                            {tierConfig.celebrationCake && <div>• Celebration cake</div>}
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {upgradeError && (
                                        <div className="aud-error-message">
                                            <AlertCircle size={16} />
                                            {upgradeError}
                                        </div>
                                    )}
                                </>
                            )}
                        </div>
                        {!upgradeSuccess && (
                            <div className="aud-modal-footer">
                                <button
                                    className="aud-btn aud-btn-secondary"
                                    onClick={() => setShowUpgradeModal(false)}
                                    disabled={upgrading}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="aud-btn aud-btn-primary"
                                    onClick={handleUpgradeToPremium}
                                    disabled={upgrading}
                                >
                                    {upgrading ? (
                                        <>
                                            <Loader2 className="animate-spin" size={16} />
                                            Upgrading...
                                        </>
                                    ) : (
                                        <>
                                            <Crown size={16} />
                                            Upgrade User
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminUserDetails;
