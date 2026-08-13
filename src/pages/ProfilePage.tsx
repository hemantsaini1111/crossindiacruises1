import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import {
    User,
    Mail,
    Phone,
    MapPin,
    Camera,
    Edit3,
    Check,
    X,
    Save,
    AlertCircle,
    ArrowLeft,
    Calendar,
    Crown,
    Plus,
    Trash2
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/profileService';
import { sailpassService } from '../services/sailpassService';
import type { UserProfile, ProfileUpdateInput } from '../types/profile';
import Footer from '../components/Footer';
import './ProfilePage.css';

const ProfilePage: React.FC = () => {
    const navigate = useNavigate();
    const { user, loading: authLoading } = useAuth();
    const [profile, setProfile] = useState<UserProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [hasMembership, setHasMembership] = useState(false);
    const [membershipTier, setMembershipTier] = useState<string | null>(null);
    const [memberId, setMemberId] = useState<string | null>(null);

    // Form state - now includes all profile fields
    const [formData, setFormData] = useState({
        fullName: '',
        phoneNumber: '',
        dateOfBirth: '',
        gender: '',
        bio: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        country: 'India',
        postalCode: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        emergencyContactRelation: '',
        newsletterSubscribed: false,
        emailNotifications: true,
        preferredLanguage: 'en',
        familyMembers: [] as any[]
    });

    useEffect(() => {
        if (authLoading) return;

        if (!user) {
            navigate('/login');
            return;
        }
        fetchProfile();
    }, [user, authLoading, navigate]);

    // Check SailPass membership status
    useEffect(() => {
        if (user?.id) {
            sailpassService.checkMembershipStatus(user.id).then(({ hasMembership, tier, memberId }) => {
                setHasMembership(hasMembership);
                setMembershipTier(tier);
                setMemberId(memberId);
            });
        } else {
            setHasMembership(false);
            setMembershipTier(null);
            setMemberId(null);
        }
    }, [user]);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const { data, error } = await profileService.getCurrentProfile();
            if (error) {
                setStatus({ type: 'error', message: error });
            } else if (data) {
                setProfile(data);
                updateFormState(data);
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'Failed to load profile' });
        } finally {
            setLoading(false);
        }
    };

    const updateFormState = (data: UserProfile) => {
        setFormData({
            fullName: data.fullName || '',
            phoneNumber: data.phoneNumber || '',
            dateOfBirth: data.dateOfBirth || '',
            gender: data.gender || '',
            bio: data.bio || '',
            addressLine1: data.addressLine1 || '',
            addressLine2: data.addressLine2 || '',
            city: data.city || '',
            state: data.state || '',
            country: data.country || 'India',
            postalCode: data.postalCode || '',
            emergencyContactName: data.emergencyContactName || '',
            emergencyContactPhone: data.emergencyContactPhone || '',
            emergencyContactRelation: data.emergencyContactRelation || '',
            newsletterSubscribed: data.newsletterSubscribed || false,
            emailNotifications: data.emailNotifications !== false, // Default to true
            preferredLanguage: data.preferredLanguage || 'en',
            familyMembers: data.familyMembers || []
        });
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;

        if (type === 'checkbox') {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploadingImage(true);
        try {
            const { url, error } = await profileService.uploadImage(file);
            if (error) {
                setStatus({ type: 'error', message: error });
            } else if (url) {
                // Refresh profile to get updated image URL
                await fetchProfile();
                setStatus({ type: 'success', message: 'Profile picture updated successfully!' });
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'Failed to upload image' });
        } finally {
            setUploadingImage(false);
        }
    };

    const validateForm = (): string | null => {
        // Validate phone number if provided
        if (formData.phoneNumber) {
            const phoneValidation = profileService.validatePhone(formData.phoneNumber);
            if (!phoneValidation.valid) {
                return phoneValidation.error || 'Invalid phone number';
            }
        }

        // Validate date of birth if provided
        if (formData.dateOfBirth) {
            const dobValidation = profileService.validateDateOfBirth(formData.dateOfBirth);
            if (!dobValidation.valid) {
                return dobValidation.error || 'Invalid date of birth';
            }
        }

        return null;
    };

    const handleSave = async () => {
        const validationError = validateForm();
        if (validationError) {
            setStatus({ type: 'error', message: validationError });
            return;
        }

        setSaving(true);
        setStatus(null);

        try {
            const updates: ProfileUpdateInput = {
                fullName: formData.fullName || undefined,
                phoneNumber: formData.phoneNumber || undefined,
                dateOfBirth: formData.dateOfBirth || undefined,
                gender: formData.gender as any || undefined,
                bio: formData.bio || undefined,
                addressLine1: formData.addressLine1 || undefined,
                addressLine2: formData.addressLine2 || undefined,
                city: formData.city || undefined,
                state: formData.state || undefined,
                country: formData.country || undefined,
                postalCode: formData.postalCode || undefined,
                emergencyContactName: formData.emergencyContactName || undefined,
                emergencyContactPhone: formData.emergencyContactPhone || undefined,
                emergencyContactRelation: formData.emergencyContactRelation || undefined,
                newsletterSubscribed: formData.newsletterSubscribed,
                emailNotifications: formData.emailNotifications,
                preferredLanguage: formData.preferredLanguage,
                familyMembers: formData.familyMembers
            };

            const { data, error } = await profileService.update(updates);

            if (error) {
                setStatus({ type: 'error', message: error });
            } else if (data) {
                setProfile(data);
                setStatus({ type: 'success', message: 'Profile updated successfully!' });
                setIsEditing(false);

                // Clear status after 4 seconds
                setTimeout(() => setStatus(null), 4000);
            }
        } catch (error) {
            setStatus({ type: 'error', message: 'Failed to update profile' });
        } finally {
            setSaving(false);
        }
    };

    const toggleEdit = () => {
        if (isEditing && profile) {
            updateFormState(profile);
        }
        setIsEditing(!isEditing);
        setStatus(null);
    };

    const addFamilyMember = () => {
        setFormData(prev => ({
            ...prev,
            familyMembers: [...prev.familyMembers, { name: '', dateOfBirth: '', relationship: '' }]
        }));
    };

    const removeFamilyMember = (index: number) => {
        setFormData(prev => ({
            ...prev,
            familyMembers: prev.familyMembers.filter((_, i) => i !== index)
        }));
    };

    const handleFamilyMemberChange = (index: number, field: string, value: string) => {
        setFormData(prev => {
            const updatedMembers = [...prev.familyMembers];
            updatedMembers[index] = { ...updatedMembers[index], [field]: value };
            return { ...prev, familyMembers: updatedMembers };
        });
    };

    const getRelationshipCount = (rel: string) => {
        return formData.familyMembers.filter(m => m.relationship === rel).length;
    };

    if (loading || authLoading) {
        return (
            <div className="profile-page-container">
                <div className="profile-loading-overlay">
                    <div className="spinner"></div>
                    <p>Curating your personal details...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="profile-page-container">
            <div className="profile-content">
                <div className="profile-back-header">
                    <button className="back-btn" onClick={() => navigate(-1)}>
                        <ArrowLeft size={18} />
                        <span>Go Back</span>
                    </button>
                </div>

                <header className="profile-header">
                    <motion.h1
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                    >
                        My Profile
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.1 }}
                    >
                        Manage your personal information and account settings.
                    </motion.p>
                </header>

                <div className="profile-grid">
                    {/* Sidebar */}
                    <motion.aside
                        className="profile-sidebar"
                        initial={{ opacity: 0, x: -30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <div className="profile-avatar-section">
                            <div className="avatar-wrapper">
                                <div className={`profile-avatar-large ${hasMembership ? 'premium-member' : ''}`}>
                                    {hasMembership && (
                                        <div className="premium-ring-profile"></div>
                                    )}
                                    {profile?.profileImage ? (
                                        <img src={profile.profileImage} alt={profile.fullName} />
                                    ) : (
                                        profile?.fullName?.[0]?.toUpperCase() || 'U'
                                    )}
                                    {hasMembership && (
                                        <Crown size={16} className="premium-crown-profile" />
                                    )}
                                </div>
                                <label className="avatar-edit-btn" title="Change Avatar">
                                    <Camera size={18} />
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageUpload}
                                        style={{ display: 'none' }}
                                        disabled={uploadingImage}
                                    />
                                    {uploadingImage && (
                                        <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center">
                                            <div className="spinner !w-4 !h-4 !border-[2px] !border-white"></div>
                                        </div>
                                    )}
                                </label>
                            </div>
                            <div className="profile-user-info-sidebar">
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '8px' }}>
                                    <h3>{profile?.fullName || 'User'}</h3>
                                    {hasMembership && membershipTier && (
                                        <div className="premium-badge-profile">
                                            <Crown size={14} />
                                            <span>{membershipTier.charAt(0).toUpperCase() + membershipTier.slice(1)}</span>
                                        </div>
                                    )}
                                </div>
                                <p>{profile?.email}</p>
                                {hasMembership && memberId && (
                                    <div style={{
                                        marginTop: '8px',
                                        padding: '8px 12px',
                                        background: 'linear-gradient(135deg, rgba(212, 175, 55, 0.1) 0%, rgba(255, 215, 0, 0.1) 100%)',
                                        borderRadius: '8px',
                                        border: '1px solid rgba(212, 175, 55, 0.3)'
                                    }}>
                                        <p style={{ fontSize: '0.7rem', color: '#666', marginBottom: '4px', fontWeight: 600 }}>
                                            Member ID
                                        </p>
                                        <p style={{ fontSize: '0.75rem', color: '#D4AF37', fontWeight: 700 }}>
                                            {memberId}
                                        </p>
                                    </div>
                                )}
                                {profile?.dateOfBirth && (
                                    <p className="text-sm text-gray-500" style={{ marginTop: '8px' }}>
                                        Age: {profileService.calculateAge(profile.dateOfBirth)} years
                                    </p>
                                )}
                            </div>
                        </div>

                        {/* Premium Member Info Card */}
                        {hasMembership && membershipTier && (
                            <motion.div
                                className="premium-member-card-profile"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.3 }}
                            >
                                <div className="premium-card-header">
                                    <Crown size={18} />
                                    <span>SailPass {membershipTier.charAt(0).toUpperCase() + membershipTier.slice(1)}</span>
                                </div>
                                <div className="premium-card-content">
                                    <p className="sailpass-card-desc">
                                        500 bonus NM
                                    </p>
                                    <Link
                                        to="/dashboard/sailpass"
                                        className="premium-card-link"
                                        style={{ marginTop: '12px', display: 'inline-block' }}
                                    >
                                        View Dashboard →
                                    </Link>
                                </div>
                            </motion.div>
                        )}

                        <nav className="profile-nav-links">
                            <button className="profile-nav-item active">
                                <User size={18} />
                                <span>Personal Info</span>
                            </button>
                            {hasMembership && (
                                <button className="profile-nav-item premium-nav-item" onClick={() => navigate('/dashboard/sailpass')}>
                                    <Crown size={18} />
                                    <span>SailPass Dashboard</span>
                                </button>
                            )}
                            <button className="profile-nav-item" onClick={() => navigate('/my-bookings')}>
                                <Calendar size={18} />
                                <span>My Bookings</span>
                            </button>
                        </nav>
                    </motion.aside>

                    {/* Main Content */}
                    <motion.main
                        className="profile-main-card"
                        initial={{ opacity: 0, x: 30 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                    >
                        <AnimatePresence mode="wait">
                            {status && (
                                <motion.div
                                    className={`status-message ${status.type}`}
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                >
                                    {status.type === 'success' ? <Check size={18} /> : <AlertCircle size={18} />}
                                    <span>{status.message}</span>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <div className="section-title">
                            <h2>Personal Information</h2>
                            <button
                                className="edit-toggle-btn"
                                onClick={toggleEdit}
                                disabled={saving}
                            >
                                {isEditing ? (
                                    <><X size={16} /> Cancel</>
                                ) : (
                                    <><Edit3 size={16} /> Edit Profile</>
                                )}
                            </button>
                        </div>

                        <div className="profile-form-grid">
                            {/* Full Name */}
                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="fullName"
                                    className="form-control"
                                    value={formData.fullName}
                                    onChange={handleInputChange}
                                    disabled={!isEditing || saving}
                                />
                            </div>

                            {/* Email - Read Only */}
                            <div className="form-group">
                                <label>Email Address</label>
                                <div className="relative">
                                    <input
                                        type="email"
                                        className="form-control pr-10"
                                        value={profile?.email || ''}
                                        disabled
                                    />
                                    <Mail size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                </div>
                                <p className="text-[11px] text-gray-400 mt-1">Contact support to change email.</p>
                            </div>

                            {/* Phone Number */}
                            <div className="form-group">
                                <label>Mobile Number</label>
                                <div className="relative">
                                    <input
                                        type="tel"
                                        name="phoneNumber"
                                        className="form-control"
                                        placeholder="Enter mobile number"
                                        value={formData.phoneNumber}
                                        onChange={handleInputChange}
                                        disabled={!isEditing || saving}
                                    />
                                    <Phone size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                </div>
                            </div>

                            {/* Date of Birth */}
                            <div className="form-group">
                                <label>Date of Birth</label>
                                <div className="relative">
                                    <input
                                        type="date"
                                        name="dateOfBirth"
                                        id="dateOfBirth"
                                        className="form-control"
                                        value={formData.dateOfBirth}
                                        onChange={handleInputChange}
                                        disabled={!isEditing || saving}
                                    />
                                    <Calendar
                                        size={16}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer"
                                        onClick={(e) => {
                                            if (isEditing && !saving) {
                                                e.preventDefault();
                                                const input = document.getElementById('dateOfBirth') as HTMLInputElement;
                                                if (input) {
                                                    // Try modern API first, fallback to click
                                                    if (input.showPicker) {
                                                        input.showPicker();
                                                    } else {
                                                        input.click();
                                                    }
                                                }
                                            }
                                        }}
                                    />
                                </div>
                            </div>

                            {/* Gender */}
                            <div className="form-group">
                                <label>Gender</label>
                                <select
                                    name="gender"
                                    className="form-control"
                                    value={formData.gender}
                                    onChange={handleInputChange}
                                    disabled={!isEditing || saving}
                                >
                                    <option value="">Select Gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                    <option value="prefer_not_to_say">Prefer not to say</option>
                                </select>
                            </div>

                            {/* Bio */}
                            <div className="form-group full-width">
                                <label>Bio</label>
                                <textarea
                                    name="bio"
                                    className="form-control"
                                    rows={3}
                                    placeholder="Tell us about yourself..."
                                    value={formData.bio}
                                    onChange={handleInputChange}
                                    disabled={!isEditing || saving}
                                />
                            </div>

                            <div className="address-section full-width">
                                <h3>Address Details</h3>
                                <div className="profile-form-grid">
                                    <div className="form-group full-width">
                                        <label>Address Line 1</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                name="addressLine1"
                                                className="form-control"
                                                placeholder="Street name, building etc."
                                                value={formData.addressLine1}
                                                onChange={handleInputChange}
                                                disabled={!isEditing || saving}
                                            />
                                            <MapPin size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        </div>
                                    </div>

                                    <div className="form-group full-width">
                                        <label>Address Line 2</label>
                                        <input
                                            type="text"
                                            name="addressLine2"
                                            className="form-control"
                                            placeholder="Apartment, suite, etc. (optional)"
                                            value={formData.addressLine2}
                                            onChange={handleInputChange}
                                            disabled={!isEditing || saving}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>City</label>
                                        <input
                                            type="text"
                                            name="city"
                                            className="form-control"
                                            value={formData.city}
                                            onChange={handleInputChange}
                                            disabled={!isEditing || saving}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>State</label>
                                        <input
                                            type="text"
                                            name="state"
                                            className="form-control"
                                            value={formData.state}
                                            onChange={handleInputChange}
                                            disabled={!isEditing || saving}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Country</label>
                                        <input
                                            type="text"
                                            name="country"
                                            className="form-control"
                                            value={formData.country}
                                            onChange={handleInputChange}
                                            disabled={!isEditing || saving}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Pincode</label>
                                        <input
                                            type="text"
                                            name="postalCode"
                                            className="form-control"
                                            value={formData.postalCode}
                                            onChange={handleInputChange}
                                            disabled={!isEditing || saving}
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* <div className="emergency-contact-section full-width">
                                <h3>Emergency Contact</h3>
                                <div className="profile-form-grid">
                                    <div className="form-group">
                                        <label>Contact Name</label>
                                        <div className="relative">
                                            <input
                                                type="text"
                                                name="emergencyContactName"
                                                className="form-control"
                                                placeholder="Full name"
                                                value={formData.emergencyContactName}
                                                onChange={handleInputChange}
                                                disabled={!isEditing || saving}
                                            />
                                            <Users size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label>Contact Phone</label>
                                        <input
                                            type="tel"
                                            name="emergencyContactPhone"
                                            className="form-control"
                                            placeholder="Phone number"
                                            value={formData.emergencyContactPhone}
                                            onChange={handleInputChange}
                                            disabled={!isEditing || saving}
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label>Relationship</label>
                                        <select
                                            name="emergencyContactRelation"
                                            className="form-control"
                                            value={formData.emergencyContactRelation}
                                            onChange={handleInputChange}
                                            disabled={!isEditing || saving}
                                        >
                                            <option value="">Select Relationship</option>
                                            <option value="spouse">Spouse</option>
                                            <option value="parent">Parent</option>
                                            <option value="child">Child</option>
                                            <option value="sibling">Sibling</option>
                                            <option value="friend">Friend</option>
                                            <option value="other">Other</option>
                                        </select>
                                    </div>
                                </div>
                            </div> */}

                            {isEditing && (
                                <div className="preferences-section full-width">
                                    {/* <h3>Preferences</h3>
                                    <div className="profile-form-grid">
                                        <div className="form-group full-width">
                                            <label className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    name="newsletterSubscribed"
                                                    checked={formData.newsletterSubscribed}
                                                    onChange={handleInputChange}
                                                    disabled={saving}
                                                />
                                                <span>Subscribe to newsletter and travel updates</span>
                                            </label> */}
                                    {/* </div> */}
                                    {/* 
                                        <div className="form-group full-width">
                                            <label className="flex items-center gap-3">
                                                <input
                                                    type="checkbox"
                                                    name="emailNotifications"
                                                    checked={formData.emailNotifications}
                                                    onChange={handleInputChange}
                                                    disabled={saving}
                                                />
                                                <span>Receive email notifications for bookings</span>
                                            </label>
                                        </div> */}

                                    <div className="form-group">
                                        <label>Preferred Language</label>
                                        <select
                                            name="preferredLanguage"
                                            className="form-control"
                                            value={formData.preferredLanguage}
                                            onChange={handleInputChange}
                                            disabled={saving}
                                        >
                                            <option value="en">English</option>
                                            <option value="hi">Hindi</option>
                                            <option value="bn">Bengali</option>
                                        </select>
                                    </div>
                                </div>
                                // </div>
                            )}
                            <div className="family-members-section full-width">
                                <div className="section-header-inline">
                                    <h3>Family Members</h3>
                                    {isEditing && (
                                        <button
                                            type="button"
                                            className="add-member-btn"
                                            onClick={addFamilyMember}
                                            disabled={saving}
                                        >
                                            <Plus size={16} />
                                            <span>Add Member</span>
                                        </button>
                                    )}
                                </div>
                                <div className="family-members-list">
                                    {formData.familyMembers.length === 0 ? (
                                        <p className="no-members-text">No family members added yet.</p>
                                    ) : (
                                        formData.familyMembers.map((member: any, index: number) => (
                                            <div key={index} className="family-member-item">
                                                <div className="member-form-row">
                                                    <div className="form-group">
                                                        <label>Name</label>
                                                        <input
                                                            type="text"
                                                            className="form-control"
                                                            placeholder="Member Name"
                                                            value={member.name}
                                                            onChange={(e) => handleFamilyMemberChange(index, 'name', e.target.value)}
                                                            disabled={!isEditing || saving}
                                                        />
                                                    </div>
                                                    <div className="form-group">
                                                        <label>Relationship</label>
                                                        <select
                                                            className="form-control"
                                                            value={member.relationship || ''}
                                                            onChange={(e) => handleFamilyMemberChange(index, 'relationship', e.target.value)}
                                                            disabled={!isEditing || saving}
                                                        >
                                                            <option value="">Select</option>
                                                            <option value="spouse" disabled={member.relationship !== 'spouse' && getRelationshipCount('spouse') >= 1}>Spouse</option>
                                                            <option value="child" disabled={member.relationship !== 'child' && getRelationshipCount('child') >= 4}>Child</option>
                                                            <option value="father" disabled={member.relationship !== 'father' && getRelationshipCount('father') >= 1}>Father</option>
                                                            <option value="mother" disabled={member.relationship !== 'mother' && getRelationshipCount('mother') >= 1}>Mother</option>
                                                            <option value="sibling">Sibling</option>
                                                            <option value="other">Other</option>
                                                        </select>
                                                    </div>
                                                    <div className="form-group">
                                                        <label>Date of Birth</label>
                                                        <div className="relative">
                                                            <input
                                                                type="date"
                                                                id={`dob-${index}`}
                                                                className="form-control"
                                                                value={member.dateOfBirth}
                                                                onChange={(e) => handleFamilyMemberChange(index, 'dateOfBirth', e.target.value)}
                                                                disabled={!isEditing || saving}
                                                            />
                                                            <Calendar
                                                                size={16}
                                                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 cursor-pointer"
                                                                onClick={(e) => {
                                                                    if (isEditing && !saving) {
                                                                        e.preventDefault();
                                                                        const input = document.getElementById(`dob-${index}`) as HTMLInputElement;
                                                                        if (input) {
                                                                            if (input.showPicker) {
                                                                                input.showPicker();
                                                                            } else {
                                                                                input.click();
                                                                            }
                                                                        }
                                                                    }
                                                                }}
                                                            />
                                                        </div>
                                                    </div>
                                                    {isEditing && (
                                                        <div className="form-group delete-member-group">
                                                            <label style={{ visibility: 'hidden', height: '1.25rem' }}>Delete</label>
                                                            <button
                                                                type="button"
                                                                className="remove-member-btn"
                                                                onClick={() => removeFamilyMember(index)}
                                                                disabled={saving}
                                                            >
                                                                <Trash2 size={18} />
                                                            </button>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        </div>

                        {isEditing && (
                            <motion.div
                                className="form-actions"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                            >
                                <button
                                    className="cancel-btn"
                                    onClick={toggleEdit}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="save-btn"
                                    onClick={handleSave}
                                    disabled={saving}
                                >
                                    {saving ? (
                                        <><div className="spinner !w-4 !h-4 !border-[2px]"></div> Saving...</>
                                    ) : (
                                        <><Save size={18} /> Save Changes</>
                                    )}
                                </button>
                            </motion.div>
                        )}
                    </motion.main>
                </div>
            </div>
            <div style={{ height: '150px' }}></div>
            <Footer />
        </div>
    );
};

export default ProfilePage;
