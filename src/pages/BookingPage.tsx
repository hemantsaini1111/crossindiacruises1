import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ChevronLeft,
    ShieldCheck,
    Trash2,
    UserPlus,
    AlertCircle,
    Gift,
    Tag,
    X,
    Award,
    Sparkles
} from 'lucide-react';
import SEO from '../components/SEO';
import { useItineraryBySlug } from '../hooks/useItineraries';
import { bookingService } from '../services/bookingService';
import { paymentService } from '../services/paymentService';
import { useAuth } from '../context/AuthContext';
import { loadRazorpay, isRazorpayReady } from '../utils/loadRazorpay';
import { countries } from '../data/countries';
// import { sailPassTiers } from '../data/sailpassTiers';
import { sailpassService } from '../services/sailpassService';
import { nmService } from '../services/nmService';
// import { profileService } from '../services/profileService';
// import { ArrowRight, Crown } from 'lucide-react';
import { Crown } from 'lucide-react';

import type { Itinerary } from '../types/itinerary';
import './BookingPage.css';

interface Passenger {
    id: string;
    name: string;
    age: string;
    gender: string;
    type: 'Adult' | 'Child' | 'Infant';
    nationality: string;
    idNumber: string;
    mealPreference: string;
    medicalConditions: string;
}

interface AutocompleteProps {
    value: string;
    onChange: (val: string) => void;
    placeholder?: string;
    required?: boolean;
}

const CountryAutocomplete: React.FC<AutocompleteProps> = ({ value, onChange, placeholder, required }) => {
    const [suggestions, setSuggestions] = useState<string[]>([]);
    const [isOpen, setIsOpen] = useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        onChange(val);
        if (val.trim()) {
            const filtered = countries.filter(c =>
                c.toLowerCase().includes(val.toLowerCase())
            ).slice(0, 10);
            setSuggestions(filtered);
            setIsOpen(true);
        } else {
            setSuggestions([]);
            setIsOpen(false);
        }
    };

    const handleSelect = (country: string) => {
        onChange(country);
        setIsOpen(false);
    };

    return (
        <div className="autocomplete-container">
            <input
                type="text"
                className="modern-input"
                placeholder={placeholder}
                required={required}
                value={value}
                onChange={handleInputChange}
                onBlur={() => setTimeout(() => setIsOpen(false), 200)}
            />
            {isOpen && suggestions.length > 0 && (
                <div className="autocomplete-dropdown">
                    {suggestions.map((c, i) => (
                        <div
                            key={i}
                            className="autocomplete-item"
                            onClick={() => handleSelect(c)}
                        >
                            {c}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

const CustomDatePicker: React.FC<{
    value: string;
    onChange: (val: string) => void;
    slug: string;
    minDate?: string;
    placeholder?: string;
    required?: boolean;
    onBlockedDateClick?: (dateStr: string) => void;
}> = ({ value, onChange, slug, minDate, placeholder, required, onBlockedDateClick }) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    // Initialize calendar to selected date or today
    const initialDate = useMemo(() => {
        if (value) {
            const parts = value.split('-');
            if (parts.length === 3) {
                return new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
            }
        }
        return new Date();
    }, [value]);

    const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());
    const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());

    // Close when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    // Sync state when value changes from outside
    useEffect(() => {
        if (value) {
            const parts = value.split('-');
            if (parts.length === 3) {
                setCurrentMonth(parseInt(parts[1]) - 1);
                setCurrentYear(parseInt(parts[0]));
            }
        }
    }, [value]);

    const months = [
        "January", "February", "March", "April", "May", "June", 
        "July", "August", "September", "October", "November", "December"
    ];

    const handlePrevMonth = () => {
        if (currentMonth === 0) {
            setCurrentMonth(11);
            setCurrentYear(prev => prev - 1);
        } else {
            setCurrentMonth(prev => prev - 1);
        }
    };

    const handleNextMonth = () => {
        if (currentMonth === 11) {
            setCurrentMonth(0);
            setCurrentYear(prev => prev + 1);
        } else {
            setCurrentMonth(prev => prev + 1);
        }
    };

    // Calculate days for the calendar grid
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const firstDayIndex = new Date(currentYear, currentMonth, 1).getDay();

    const calendarCells = useMemo(() => {
        const cells = [];
        // Empty slots for days of previous month
        for (let i = 0; i < firstDayIndex; i++) {
            cells.push({ day: null, dateStr: '', allowed: false });
        }
        // Days of current month
        for (let day = 1; day <= daysInMonth; day++) {
            const yyyy = currentYear;
            const mm = String(currentMonth + 1).padStart(2, '0');
            const dd = String(day).padStart(2, '0');
            const dateStr = `${yyyy}-${mm}-${dd}`;
            
            // Check allowed
            const validation = isDateAllowed(slug, dateStr);
            let allowed = validation.allowed;

            // Check minDate
            if (allowed && minDate && dateStr < minDate) {
                allowed = false;
            }

            cells.push({ day, dateStr, allowed });
        }
        return cells;
    }, [currentYear, currentMonth, slug, minDate, daysInMonth, firstDayIndex]);

    const handleDateSelect = (dateStr: string, isAllowed: boolean) => {
        if (!isAllowed) {
            if (onBlockedDateClick) onBlockedDateClick(dateStr);
            setIsOpen(false);
            return;
        }
        onChange(dateStr);
        setIsOpen(false);
    };

    // Format date for display: DD/MM/YYYY
    const displayValue = useMemo(() => {
        if (!value) return '';
        const parts = value.split('-');
        if (parts.length === 3) {
            return `${parts[2]}/${parts[1]}/${parts[0]}`;
        }
        return value;
    }, [value]);

    return (
        <div className="autocomplete-container" ref={containerRef} style={{ position: 'relative' }}>
            <div style={{ position: 'relative', cursor: 'pointer' }}>
                <input
                    type="text"
                    className="modern-input"
                    placeholder={placeholder || "Select Date"}
                    readOnly
                    required={required}
                    value={displayValue}
                    onClick={() => setIsOpen(!isOpen)}
                    style={{ cursor: 'pointer', paddingRight: '40px' }}
                />
                <span 
                    onClick={() => setIsOpen(!isOpen)}
                    style={{
                        position: 'absolute',
                        right: '16px',
                        top: '50%',
                        transform: 'translateY(-50%)',
                        color: '#64748b',
                        pointerEvents: 'none'
                    }}
                >
                    📅
                </span>
            </div>

            {isOpen && (
                <div 
                    className="autocomplete-dropdown" 
                    style={{ 
                        padding: '16px', 
                        width: '320px', 
                        maxWidth: '100vw',
                        display: 'flex', 
                        flexDirection: 'column', 
                        gap: '12px',
                        zIndex: 1010
                    }}
                >
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 'bold', fontSize: '15px' }}>
                        <button 
                            type="button" 
                            onClick={handlePrevMonth}
                            style={{ 
                                background: 'none', 
                                border: 'none', 
                                cursor: 'pointer', 
                                fontSize: '16px', 
                                color: 'var(--fk-teal)',
                                padding: '4px 8px'
                            }}
                        >
                            ◀
                        </button>
                        <span>{months[currentMonth]} {currentYear}</span>
                        <button 
                            type="button" 
                            onClick={handleNextMonth}
                            style={{ 
                                background: 'none', 
                                border: 'none', 
                                cursor: 'pointer', 
                                fontSize: '16px', 
                                color: 'var(--fk-teal)',
                                padding: '4px 8px'
                            }}
                        >
                            ▶
                        </button>
                    </div>

                    {/* Days of Week Headers */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center', fontWeight: '600', fontSize: '12px', color: '#64748b' }}>
                        <span>Su</span>
                        <span>Mo</span>
                        <span>Tu</span>
                        <span>We</span>
                        <span>Th</span>
                        <span>Fr</span>
                        <span>Sa</span>
                    </div>

                    {/* Days Grid */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px', textAlign: 'center' }}>
                        {calendarCells.map((cell, idx) => {
                            if (!cell.day) {
                                return <div key={`empty-${idx}`} style={{ height: '36px' }}></div>;
                            }

                            const isSelected = value === cell.dateStr;
                            const isClickable = cell.allowed;
                            // For itineraries with blocked dates that redirect on click,
                            // the button should still be visually clickable (not HTML-disabled)
                            // so the onClick fires and can redirect.
                            const hasBlockedRedirect = !!onBlockedDateClick;

                            return (
                                <button
                                    key={cell.dateStr}
                                    type="button"
                                    disabled={!isClickable && !hasBlockedRedirect}
                                    onClick={() => handleDateSelect(cell.dateStr, isClickable)}
                                    title={!isClickable ? (hasBlockedRedirect ? 'Only Fridays are bookable — click to send an enquiry' : 'Unavailable') : undefined}
                                    style={{
                                        height: '36px',
                                        width: '36px',
                                        borderRadius: '50%',
                                        border: 'none',
                                        cursor: isClickable ? 'pointer' : (hasBlockedRedirect ? 'pointer' : 'not-allowed'),
                                        backgroundColor: isSelected
                                            ? 'var(--fk-teal)'
                                            : 'transparent',
                                        color: isSelected
                                            ? '#fff'
                                            : isClickable
                                                ? '#1e293b'
                                                : '#94a3b8',
                                        fontWeight: isSelected ? '700' : 'normal',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        transition: 'all 0.15s ease',
                                        outline: 'none',
                                        opacity: isClickable ? 1 : 0.35,
                                        background: !isClickable && !isSelected
                                            ? (idx % 7 === 6 ? '#475569' : '#1e293b')
                                            : isSelected
                                                ? 'var(--fk-teal)'
                                                : 'transparent',
                                    }}
                                    className={isSelected ? 'selected-date-btn' : ''}
                                    onMouseEnter={(e) => {
                                        if (isClickable && !isSelected) {
                                            e.currentTarget.style.backgroundColor = '#f1f5f9';
                                        } else if (!isClickable && hasBlockedRedirect) {
                                            e.currentTarget.style.opacity = '0.6';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (isClickable && !isSelected) {
                                            e.currentTarget.style.backgroundColor = 'transparent';
                                        } else if (!isClickable && hasBlockedRedirect) {
                                            e.currentTarget.style.opacity = '0.35';
                                        }
                                    }}
                                >
                                    {cell.day}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

const isDateAllowed = (slug: string, dateStr: string): { allowed: boolean; reason?: string } => {
    if (!dateStr) return { allowed: true };

    if (slug === "sunderban-1n2d" || slug === "sunderbanspiratesparty") {
        const dateMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!dateMatch) return { allowed: true };

        const year = parseInt(dateMatch[1], 10);
        const month = parseInt(dateMatch[2], 10) - 1; // 0-indexed (0=Jan, 8=Sept, 11=Dec, 2=Mar)
        const day = parseInt(dateMatch[3], 10);
        
        const date = new Date(year, month, day);
        const dayOfWeek = date.getDay(); // 0 = Sunday, 6 = Saturday
        
        // Operational from September (8) to March (2)
        const isAllowedMonth = month >= 8 || month <= 2;
        if (!isAllowedMonth) {
            return { allowed: false, reason: "This cruise is only operational from September to March." };
        }

        // Only operates on weekends (Saturday & Sunday)
        const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
        if (!isWeekend) {
            return { allowed: false, reason: "This cruise only operates on weekends (Saturdays & Sundays)." };
        }
    }

    // Hilsa Festival / Ilish Festival: only August 1 and August 2, 2026 are bookable
    if (slug === "ilish-festival-sundarbans" || slug === "hilsa-festival-sundarbans") {
        const dateMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (!dateMatch) return { allowed: true };
        const year = parseInt(dateMatch[1], 10);
        const month = parseInt(dateMatch[2], 10) - 1; // 0-indexed (7 = August)
        const day = parseInt(dateMatch[3], 10);
        
        // Allowed: 2026-08-01 and 2026-08-02
        if (year === 2026 && month === 7 && (day === 1 || day === 2)) {
            return { allowed: true };
        }
        return { allowed: false, reason: "Bookings for this festival are only available for August 1 and 2, 2026." };
    }

    return { allowed: true };
};

const BookingPage: React.FC = () => {
    const { id: slug } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [agreedToTerms, setAgreedToTerms] = useState(false);
    const [isTermsModalOpen, setIsTermsModalOpen] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [dateValidationError, setDateValidationError] = useState<string | null>(null);
    const [razorpayReady, setRazorpayReady] = useState(false);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [hasMembership, setHasMembership] = useState(false);
    const [membershipTier, setMembershipTier] = useState<'signature' | 'privilege' | 'elite' | null>(null);
    const [membershipId, setMembershipId] = useState<string | null>(null);
    const [memberId, setMemberId] = useState<string | null>(null);
    // const [discountInfo, setDiscountInfo] = useState<{
    //     canUse: boolean;
    //     discountPercentage: number;
    //     usedCount: number;
    //     limitCount: number;
    // } | null>(null);

    const [nmBalance, setNmBalance] = useState(0);
    const [appliedNMMiles, setAppliedNMMiles] = useState(0);

    const [promoInput, setPromoInput] = useState('');
    const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
    const [promoError, setPromoError] = useState<string | null>(null);
    const [promoDiscountAmount, setPromoDiscountAmount] = useState(0);

    const handleApplyPromo = () => {
        const code = promoInput.trim().toUpperCase();
        if (code === 'EARLYBIRD10') {
            setAppliedPromo('Earlybird10');
            setPromoDiscountAmount(3000);
            setPromoError(null);
            setPromoInput('');
        } else {
            setPromoError('Invalid promo code');
        }
    };

    const handleRemovePromo = () => {
        setAppliedPromo(null);
        setPromoDiscountAmount(0);
        setPromoError(null);
    };

    const { data: apiItinerary, loading: itineraryLoading } = useItineraryBySlug(slug);
    const data = apiItinerary ?? null;

    // Common country → dial code map used to auto-fill the country code field.
    // This covers major source markets; you can extend it further if needed.
    const COUNTRY_DIAL_CODES: Record<string, string> = {
        India: '+91',
        'United States': '+1',
        'United Kingdom': '+44',
        'United Arab Emirates': '+971',
        Australia: '+61',
        Canada: '+1',
        Singapore: '+65',
        'New Zealand': '+64',
        Germany: '+49',
        France: '+33',
        Italy: '+39',
        Spain: '+34',
        Portugal: '+351',
        Netherlands: '+31',
        Belgium: '+32',
        Switzerland: '+41',
        Austria: '+43',
        Ireland: '+353',
        'Saudi Arabia': '+966',
        Qatar: '+974',
        'Kuwait': '+965',
        'Oman': '+968',
        'Bahrain': '+973',
        'Sri Lanka': '+94',
        Bangladesh: '+880',
        Nepal: '+977',
        Bhutan: '+975',
        Maldives: '+960',
        Thailand: '+66',
        Malaysia: '+60',
        Indonesia: '+62',
        Vietnam: '+84',
        Philippines: '+63',
        Japan: '+81',
        'South Korea': '+82',
        China: '+86',
        'Hong Kong': '+852',
        'Taiwan': '+886',
        'South Africa': '+27',
        Kenya: '+254',
        Nigeria: '+234',
        Brazil: '+55',
        Argentina: '+54',
        Chile: '+56',
        Mexico: '+52'
    };

    const DialCodeDropdown: React.FC<{
        value: string;
        onChange: (val: string) => void;
        options: { country: string; dial: string }[];
        disabled?: boolean;
    }> = ({ value, onChange, options, disabled }) => {
        const [isOpen, setIsOpen] = useState(false);

        const selectedLabel = value || '+91';

        return (
            <div className="autocomplete-container">
                <button
                    type="button"
                    className="modern-input"
                    style={{ maxWidth: '120px', textAlign: 'left', cursor: disabled ? 'not-allowed' : 'pointer' }}
                    onClick={() => !disabled && setIsOpen((s) => !s)}
                    onBlur={() => setTimeout(() => setIsOpen(false), 200)}
                    disabled={disabled}
                    aria-haspopup="listbox"
                    aria-expanded={isOpen}
                    aria-label="Country code"
                >
                    {selectedLabel}
                </button>
                {isOpen && (
                    <div className="autocomplete-dropdown" role="listbox">
                        {options.map((opt) => (
                            <div
                                key={`${opt.country}-${opt.dial}`}
                                className="autocomplete-item"
                                role="option"
                                aria-selected={opt.dial === value}
                                onMouseDown={(e) => e.preventDefault()}
                                onClick={() => {
                                    onChange(opt.dial);
                                    setIsOpen(false);
                                }}
                            >
                                {opt.country} ({opt.dial})
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        countryCode: '+91',
        gender: '',
        dob: '',
        nationality: '',
        address: '',
        date: '',
        idType: 'Passport',
        idNumber: '',
        dietaryPreference: 'Standard',
        medicalInformation: '',
        passengers: '1',
        specialRequests: '',
    });

    const [passengersList, setPassengersList] = useState<Passenger[]>([]);

    const addPassenger = () => {
        if (passengersList.length >= 6) {
            alert("Maximum 6 passengers allowed per booking (IRCTC limit)");
            return;
        }
        setPassengersList([
            ...passengersList,
            {
                id: Math.random().toString(36).substr(2, 9),
                name: '',
                age: '',
                gender: '',
                type: 'Adult',
                nationality: '',
                idNumber: '',
                mealPreference: 'Standard',
                medicalConditions: ''
            }
        ]);
    };

    const removePassenger = (id: string) => {
        setPassengersList(passengersList.filter(p => p.id !== id));
    };

    const updatePassenger = (id: string, field: keyof Passenger, value: string) => {
        setPassengersList(prev => prev.map(p => {
            if (p.id === id) {
                const updated = { ...p, [field]: value };
                // Auto-determine type based on age if age is provided
                if (field === 'age' && value !== '') {
                    const age = parseInt(value);
                    if (age < 5) updated.type = 'Infant';
                    else if (age < 12) updated.type = 'Child';
                    else updated.type = 'Adult';
                }
                return updated;
            }
            return p;
        }));
    };


    // Load Razorpay SDK on mount
    useEffect(() => {
        window.scrollTo(0, 0);

        // Load Razorpay SDK
        loadRazorpay().then((loaded) => {
            setRazorpayReady(loaded);
            if (!loaded) {
                console.error('Failed to load Razorpay SDK');
            }
        });
    }, []);

    // Check for SailPass membership and discount availability
    useEffect(() => {
        if (user?.id) {
            sailpassService.checkMembershipStatus(user.id).then(({ hasMembership, tier, memberId, membershipId }) => {
                setHasMembership(hasMembership);
                setMembershipTier(tier);
                setMemberId(memberId);
                setMembershipId(membershipId);

                // Check discount availability if member
                if (hasMembership && membershipId) {
                    sailpassService.checkCruiseDiscountAvailability(membershipId).then(() => {
                        // setDiscountInfo(info);
                    });
                }
                
                // Fetch NM balance
                nmService.getBalance(user.id).then(res => {
                    setNmBalance(res.data?.total || 0);
                }).catch(console.error);

            }).catch(err => {
                console.error('Error checking membership/eligibility:', err);
            });
        } else {
            setHasMembership(false);
            setMembershipTier(null);
            setMembershipId(null);
            setMemberId(null);
            // setDiscountInfo(null);
        }
    }, [user]);

    const location = useLocation();
    const missingFieldsSummary = useMemo(() => {
        const missing: { section: string; fields: string[] }[] = [];
        const primaryMissing: string[] = [];
        if (!formData.name.trim()) primaryMissing.push("Full Name");
        if (!formData.email.trim()) primaryMissing.push("Email");
        if (!formData.phone.trim()) primaryMissing.push("Phone");
        if (!formData.gender) primaryMissing.push("Gender");
        if (!formData.dob) primaryMissing.push("DOB");
        if (!formData.nationality.trim()) primaryMissing.push("Nationality");
        if (!formData.idNumber.trim()) primaryMissing.push("ID Number");
        if (!formData.address.trim()) primaryMissing.push("Address");
        if (primaryMissing.length > 0) missing.push({ section: "Primary Contact Details", fields: primaryMissing });
        passengersList.forEach((p, idx) => {
            const passengerMissing: string[] = [];
            if (!p.name.trim()) passengerMissing.push("Name");
            if (!p.age.trim()) passengerMissing.push("Age");
            if (!p.gender) passengerMissing.push("Gender");
            if (!p.idNumber.trim()) passengerMissing.push("ID Number");
            if (!p.nationality.trim()) passengerMissing.push("Nationality");
            if (passengerMissing.length > 0) missing.push({ section: `Passenger ${idx + 2}`, fields: passengerMissing });
        });
        if (!formData.date) missing.push({ section: "Journey Details", fields: ["Departure date"] });
        if (!agreedToTerms) missing.push({ section: "Agreement", fields: ["Terms & Conditions"] });
        return missing;
    }, [formData, passengersList, agreedToTerms]);

    useEffect(() => {
        if (slug) {
            const savedData = localStorage.getItem(`booking_pending_${slug}`);
            if (savedData) {
                try {
                    const parsed = JSON.parse(savedData);
                    if (parsed.formData) setFormData(parsed.formData);
                    if (parsed.passengersList) setPassengersList(parsed.passengersList);
                } catch (e) {
                    console.error("Failed to restore booking state", e);
                }
            }
        }
    }, [slug]);

    // Auto-save form data to localStorage
    useEffect(() => {
        if (slug && formData.name) { // only save if there's at least some data
            localStorage.setItem(`booking_pending_${slug}`, JSON.stringify({
                formData,
                passengersList
            }));
        }
    }, [formData, passengersList, slug]);

    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                name: prev.name || user.user_metadata?.full_name || user.user_metadata?.name || localStorage.getItem('cic_user_name') || '',
                email: prev.email || user.email || '',
                phone: prev.phone || user.user_metadata?.phone || (user as any).phone || ''
            }));
        }
    }, [user]);

    if (itineraryLoading) {
        return (
            <div className="booking-page-root full-immersion">
                <div style={{ padding: '120px 20px', textAlign: 'center', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#fff' }}>
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto mb-4" />
                    <p style={{ color: '#64748b', fontSize: '1rem' }}>Loading expedition...</p>
                </div>
            </div>
        );
    }

    if (!data) {
        return (
            <div className="booking-page-root full-immersion">
                <div style={{ padding: '120px 20px', textAlign: 'center', height: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', background: '#fff' }}>
                    <div style={{ padding: '0 40px', maxWidth: '450px' }}>
                        <h2 style={{ fontFamily: 'Playfair Display', fontSize: '2.4rem', marginBottom: '12px', color: '#1a2e35' }}>Expedition Not Found</h2>
                        <p style={{ color: '#94a3b8', marginBottom: '25px', fontSize: '1rem', lineHeight: '1.5', textTransform: 'uppercase', letterSpacing: '2px' }}>The expedition path you're looking for seems to have drifted off course.</p>
                        <Link to="/" className="btn-initialize-booking" style={{ textDecoration: 'none', display: 'inline-block' }}>
                            Return to Deck
                        </Link>
                    </div>
                </div>
            </div >
        );
    }

    const itinerary = data as Itinerary;
    const isLimitedItinerary = itinerary.itineraryType === 'limited';
    const useOnlinePayment = !isLimitedItinerary;

    // Dynamic Summary Data (pricing from API, itinerary price field, or fallback)
    const defaultPricing = { basePriceOnline: 12500, basePriceCash: 13000, taxRate: 0.05, currency: "₹" as const };
    const parsePriceFromString = (s: string | null | undefined): number => {
        if (!s || typeof s !== 'string') return 0;
        const num = parseInt(s.replace(/[^0-9]/g, ''), 10);
        return isNaN(num) ? 0 : num;
    };
    const dataPricing = 'pricing' in data ? data.pricing : undefined;
    const hasExplicitPricing = dataPricing && typeof (dataPricing as { basePriceCash?: number }).basePriceCash === 'number';
    const itineraryPriceAmount = parsePriceFromString('price' in data ? (data as { price?: string }).price : undefined);
    const isPirateParty = slug === 'sunderban-1n2d' || slug === 'sunderbanspiratesparty' || data?.name?.toLowerCase().includes('pirate');
    const pricing = hasExplicitPricing
        ? { ...defaultPricing, taxRate: isPirateParty ? 0 : defaultPricing.taxRate, ...(dataPricing as Record<string, unknown>) }
        : itineraryPriceAmount > 0
            ? { ...defaultPricing, taxRate: isPirateParty ? 0 : defaultPricing.taxRate, basePriceCash: itineraryPriceAmount, basePriceOnline: itineraryPriceAmount }
            : { ...defaultPricing, taxRate: isPirateParty ? 0 : defaultPricing.taxRate };

    // Use cash price as default/only option
    let unitPrice = pricing.basePriceCash;
    if (slug === 'hilsa-festival-sundarbans' || slug === 'ilish-festival-sundarbans') {
        unitPrice = 6300;
    } else if (slug === 'little-europe-bengal') {
        unitPrice = 4500;
    } else if (slug === 'sunderban-ecovillage-1n2d') {
        unitPrice = 6000;
    }

    // Calculate price based on passenger types
    const baseSubtotal = unitPrice + passengersList.reduce((acc, p) => {
        if (p.type === 'Adult') return acc + unitPrice;
        if (p.type === 'Child') return acc + (unitPrice * 0.5); // 50% for children
        return acc; // Infants are usually free or significantly reduced
    }, 0);

    // Nautical Miles calculation: 1 NM per ₹100 of base fare
    const expectedNMEarned = membershipTier === 'signature' ? Math.floor(baseSubtotal / 100) : 0;

    // Apply First Booking Discount if eligible
    const firstBookingDiscountAmount = 0;

    // Apply NM Redemption (1 NM = ₹1)
    const nmDiscountAmount = appliedNMMiles;

    const subtotal = Math.max(0, baseSubtotal - firstBookingDiscountAmount - promoDiscountAmount - nmDiscountAmount);
    const taxAmount = Math.round(subtotal * pricing.taxRate);
    const totalAmount = subtotal + taxAmount;

    const isFormValid = missingFieldsSummary.length === 0;


    const calculateAge = (dob: string) => {
        if (!dob) return '';

        const today = new Date();
        let birthDate: Date;

        // Parse YYYY-MM-DD format manually to avoid timezone issues
        const dateMatch = dob.match(/^(\d{4})-(\d{2})-(\d{2})/);
        if (dateMatch) {
            const year = parseInt(dateMatch[1], 10);
            const month = parseInt(dateMatch[2], 10) - 1; // Month is 0-indexed
            const day = parseInt(dateMatch[3], 10);
            birthDate = new Date(year, month, day);
        } else {
            birthDate = new Date(dob);
        }

        if (isNaN(birthDate.getTime())) {
            return '';
        }

        let age = today.getFullYear() - birthDate.getFullYear();
        const m = today.getMonth() - birthDate.getMonth();
        if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return String(age);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Retry-safe guard: prevent duplicate clicks
        if (isSubmitting || isProcessingPayment) {
            console.log('⚠️ Payment already in progress, ignoring duplicate click');
            return;
        }

        setIsSubmitting(true);
        setSubmitError(null);

        try {
            // Require authentication so booking can be linked to a profile and appear in "My Bookings"
            if (!user) {
                // Save state before redirecting
                if (slug) {
                    localStorage.setItem(`booking_pending_${slug}`, JSON.stringify({
                        formData,
                        passengersList
                    }));
                }

                setIsSubmitting(false);
                setSubmitError('Please sign in to complete your booking.');
                navigate(`/login?returnUrl=${encodeURIComponent(location.pathname)}`, { state: { from: location } });
                return;
            }

            // Simulate processing time for UX consistency
            await new Promise(resolve => setTimeout(resolve, 800));

            // Generate a temporary reference for Razorpay receipt (since we haven't created booking yet)
            // Using a timestamp + random string combo to ensure uniqueness for the "Receipt" field.
            const tempReceiptId = `temp_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

            // Common Booking Payload Construction
            const fullManifest = [
                {
                    id: 'primary',
                    name: formData.name,
                    age: calculateAge(formData.dob) || 'Unknown',
                    gender: formData.gender,
                    type: 'Adult' as const,
                    nationality: formData.nationality,
                    idNumber: formData.idNumber,
                    mealPreference: formData.dietaryPreference,
                    medicalConditions: formData.medicalInformation
                },
                ...passengersList
            ];

            const bookingPayloadBase: any = {
                itineraryId: slug || 'unknown',
                itineraryName: data.name,
                // productCode is now handled by the backend trigger
                customerName: formData.name,
                customerEmail: formData.email,
                customerPhone: formData.phone,
                journeyDate: formData.date,
                passengers: fullManifest,
                primaryContactDetails: {
                    address: formData.address,
                    dob: formData.dob,
                    nationality: formData.nationality,
                    gender: formData.gender,
                    idType: formData.idType,
                    idNumber: formData.idNumber
                },
                specialRequests: formData.specialRequests || undefined,
                medicalInfo: formData.medicalInformation || undefined,
                dietaryPreference: formData.dietaryPreference || undefined,
                paymentMethod: useOnlinePayment ? 'online' : 'pay_at_dock',
                bookingKind: isLimitedItinerary ? 'enquiry' : 'direct',
                totalAmount: totalAmount,
                currency: pricing.currency || '₹',
                // (Removed SailPass discount info since we use NM now)
                // Add First Booking discount info if applicable
                ...(firstBookingDiscountAmount > 0 ? {
                    firstBookingDiscountAmount: firstBookingDiscountAmount
                } : {}),
                ...(appliedNMMiles > 0 ? {
                    nmRedeemed: appliedNMMiles,
                    nmDiscountValue: nmDiscountAmount
                } : {})
            };

            // Handle Online Payment via Razorpay (always-available itineraries only)
            if (useOnlinePayment) {
                setIsProcessingPayment(true);

                // HARD BLOCK: Check if Razorpay SDK is ready
                if (!razorpayReady || !isRazorpayReady() || !(window as any).Razorpay) {
                    console.error('Razorpay SDK not loaded yet');
                    setIsProcessingPayment(false);
                    setIsSubmitting(false);
                    throw new Error('Payment system is still loading. Please wait a moment and try again.');
                }

                // Create Order with temporary receipt ID
                const { data: orderData, error: orderError } = await paymentService.createOrder(
                    tempReceiptId,
                    totalAmount
                );

                if (orderError || !orderData) {
                    throw new Error('Failed to initiate payment. Please try again or choose Pay at Dock.');
                }

                const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
                if (!razorpayKeyId) {
                    throw new Error('Razorpay key is not configured. Please set VITE_RAZORPAY_KEY_ID in environment variables.');
                }

                const options = {
                    key: razorpayKeyId,
                    amount: orderData.amount,
                    currency: orderData.currency as any,
                    name: "Crossindia Cruises",
                    description: `Booking for ${data.name}`,
                    image: "https://submissions.crossindiacruises.com/logo.png",
                    order_id: orderData.id,
                    config: {
                        display: {
                            blocks: {
                                upi: {
                                    name: 'Pay using UPI',
                                    instruments: [{ method: 'upi' }]
                                },
                                card: {
                                    name: 'Debit & Credit Cards',
                                    instruments: [{ method: 'card' }]
                                },
                                netbanking: {
                                    name: 'Netbanking',
                                    instruments: [{ method: 'netbanking' }]
                                },
                                wallet: {
                                    name: 'Wallets',
                                    instruments: [{ method: 'wallet' }]
                                }
                            },
                            sequence: ['block.upi', 'block.card', 'block.netbanking', 'block.wallet'],
                            preferences: { show_default_blocks: true }
                        }
                    },
                    handler: async (response: any) => {
                        console.log("✅ Payment Successful:", response);

                        try {
                            // Payment successful! Now Create the Booking with PAID status.
                            console.log('📝 Creating Confirmed Booking...');

                            const finalPayload = {
                                ...bookingPayloadBase,
                                paymentStatus: 'paid',
                                bookingStatus: 'confirmed',
                                transactionId: response.razorpay_payment_id
                            };

                            const { data: createdBooking, error: createError } = await bookingService.create(finalPayload);

                            if (createError || !createdBooking) {
                                // Critical Error: Payment taken but booking creation failed.
                                console.error("CRITICAL: Payment taken but booking failed:", createError);
                                throw new Error("Booking creation failed after payment. Please contact support with Payment ID: " + response.razorpay_payment_id);
                            }

                            // Award Nautical Miles
                            if (expectedNMEarned > 0 && membershipId && user?.id) {
                                await nmService.earnNM({
                                    memberId: membershipId,
                                    userId: user.id,
                                    bookingId: createdBooking.id,
                                    amountPaid: baseSubtotal,
                                    description: `Earned from cruise booking ${createdBooking.bookingReference || ''}`
                                }).catch(err => console.error("Failed to award NM:", err));
                            }
                            
                            // Redeem Nautical Miles if applied
                            if (appliedNMMiles > 0 && membershipId && user?.id) {
                                await nmService.redeemNM({
                                    memberId: membershipId,
                                    userId: user.id,
                                    milesToRedeem: appliedNMMiles,
                                    bookingId: createdBooking.id,
                                    discountValue: nmDiscountAmount
                                }).catch(err => console.error("Failed to redeem NM:", err));
                            }

                            console.log('✅ Booking Created Successfully:', createdBooking.id);

                            // Record Payment Transaction in Database
                            await paymentService.createPaymentRecord({
                                bookingId: createdBooking.id,
                                amount: orderData.amount / 100, // Convert back to main currency unit if needed
                                currency: orderData.currency,
                                providerOrderId: response.razorpay_order_id,
                                providerPaymentId: response.razorpay_payment_id,
                                providerSignature: response.razorpay_signature,
                                status: 'captured',
                                method: 'razorpay'
                            });

                            // Send Success Email
                            const emailPayload = {
                                access_key: 'f24a8714-bd6d-48d0-a27e-dac829cd538e',
                                subject: `Booking Confirmed #${createdBooking.bookingReference}`,
                                from_name: formData.name,
                                name: formData.name,
                                email: formData.email,
                                message: `Payment Successful! Booking confirmed for ${data.name}. Reference: ${createdBooking.bookingReference}. Payment ID: ${response.razorpay_payment_id}`
                            };
                            fetch('https://api.web3forms.com/submit', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(emailPayload)
                            }).catch(err => console.warn("Email notification failed", err));

                            // Clear saved booking state
                            if (slug) localStorage.removeItem(`booking_pending_${slug}`);

                            // Navigate to confirmation page
                            setIsProcessingPayment(false);
                            setIsSubmitting(false);
                            navigate(`/booking/confirmation/${createdBooking.id}`, {
                                state: {
                                    booking: {
                                        ...createdBooking,
                                        paymentStatus: 'paid',
                                        bookingStatus: 'confirmed',
                                        razorpayPaymentId: response.razorpay_payment_id,
                                        razorpayOrderId: response.razorpay_order_id
                                    }
                                }
                            });
                        } catch (error: any) {
                            console.error('❌ Post-payment booking error:', error);
                            setIsProcessingPayment(false);
                            setIsSubmitting(false);
                            setSubmitError(error.message || 'Payment successful but booking failed. Contact support: ' + response.razorpay_payment_id);
                        }
                    },
                    prefill: {
                        name: formData.name,
                        email: formData.email,
                        contact: formData.phone,
                    },
                    theme: {
                        color: "#0f766e",
                    },
                    modal: {
                        ondismiss: () => {
                            setIsProcessingPayment(false);
                            setIsSubmitting(false);
                            console.log("Payment modal closed");
                        }
                    }
                };

                try {
                    const rzp = new (window as any).Razorpay(options);
                    rzp.open();
                } catch (error) {
                    console.error('Failed to initialize Razorpay:', error);
                    throw new Error('Failed to open payment gateway. Please try again.');
                }
                return; // Stop here, logic continues in handler
            }

            // Pay at dock: limited (enquiry) or legacy cash-style flow — create booking as pending, no gateway
            const finalPayload = {
                ...bookingPayloadBase,
                paymentStatus: 'pending',
                bookingStatus: 'pending'
            };

            const { data: createdBooking, error } = await bookingService.create(finalPayload);

            if (error || !createdBooking) {
                throw new Error(error || 'Failed to create booking');
            }

            // Award Nautical Miles
            if (expectedNMEarned > 0 && membershipId && user?.id) {
                await nmService.earnNM({
                    memberId: membershipId,
                    userId: user.id,
                    bookingId: createdBooking.id,
                    amountPaid: baseSubtotal,
                    description: `Earned from cruise booking ${createdBooking.bookingReference || ''}`
                }).catch(err => console.error("Failed to award NM:", err));
            }
            
            // Redeem Nautical Miles if applied
            if (appliedNMMiles > 0 && membershipId && user?.id) {
                await nmService.redeemNM({
                    memberId: membershipId,
                    userId: user.id,
                    milesToRedeem: appliedNMMiles,
                    bookingId: createdBooking.id,
                    discountValue: nmDiscountAmount
                }).catch(err => console.error("Failed to redeem NM:", err));
            }

            const isEnquiry = isLimitedItinerary;
            const emailPayload = {
                access_key: 'f24a8714-bd6d-48d0-a27e-dac829cd538e',
                subject: isEnquiry
                    ? `New booking enquiry #${createdBooking.bookingReference}`
                    : `New Reservation Request #${createdBooking.bookingReference}`,
                from_name: formData.name,
                name: formData.name,
                email: formData.email,
                message: isEnquiry
                    ? `Limited-availability enquiry for ${data.name}. Reference: ${createdBooking.bookingReference}. Our team will contact the guest within 24 hours. Pay at dock if confirmed.`
                    : `New booking created for ${data.name}. Reference: ${createdBooking.bookingReference}. Status: Pending (Pay at Dock).`
            };

            fetch('https://api.web3forms.com/submit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(emailPayload)
            }).catch(err => console.warn("Email notification failed", err));

            // 3. Success - Navigate to Confirmation
            console.log("Booking successful (Supabase), navigating to confirmation:", createdBooking.id);
            if (slug) localStorage.removeItem(`booking_pending_${slug}`); // Clear saved state
            setIsSubmitting(false);
            navigate(`/booking/confirmation/${createdBooking.id}`, { state: { booking: createdBooking } });

        } catch (error: any) {
            console.error("Booking Process Error:", error);
            setSubmitError(error.message || "An unexpected error occurred. Please try again.");
            setIsSubmitting(false);
            setIsProcessingPayment(false);
        }
    };

    const hasAdditionalPassengers = passengersList.length > 0;
    const journeyStepNumber = 1;
    const primaryStepNumber = 2;
    const manifestStepNumber = 3;
    const paymentStepNumber = hasAdditionalPassengers ? 4 : 3;

    return (
        <div className="booking-page-root">
            <SEO
                title={`Secure Checkout - ${data.name} | CrossIndia Cruises`}
                description={`Complete your ${data.name} cruise booking securely. Verified payment options, PNR confirmation, and secure checkout with transparent pricing, cancellation policies, and booking support.`}
                keywords={`${data.name} booking, cruise booking, cruise ticket booking, secure cruise payment, cruise checkout, cruise booking india, cruise reservation, cruise online booking`}
                image={data.heroImage}
                url={`/booking/${slug}`}
            />

            <nav className="checkout-navbar">
                <div className="navbar-container">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <button onClick={() => navigate(-1)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ChevronLeft size={20} />
                            <span style={{ fontWeight: 500, fontSize: '14px' }}>EXIT</span>
                        </button>
                        <h2 style={{ fontSize: '18px', margin: 0, fontWeight: 700, letterSpacing: '0.5px' }}>Crossindia Cruises <span style={{ fontWeight: 300, fontSize: '13px', opacity: 0.8, marginLeft: '8px' }}>/ SECURE CHECKOUT</span></h2>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '11px', fontWeight: 600, letterSpacing: '0.5px' }}>
                        <ShieldCheck size={16} />
                        <span>SECURE TRANSACTION SYSTEM</span>
                    </div>
                </div>
            </nav>

            <div className="checkout-layout">
                {/* LEFT: SCROLLABLE COLUMN */}
                <main className="checkout-main-scroll">
                    {!user && (
                        <div className="guest-login-banner premium-login-banner">
                            <div className="banner-icon premium-icon-wrapper">
                                <Award size={24} className="premium-icon" />
                            </div>
                            <div className="banner-text">
                                <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                    <Sparkles size={16} className="premium-sparkle" />
                                    Unlock Exclusive Benefits
                                </h3>
                                <p>Create a Free Crossindia SailPass Signature Account for exciting Offers, Priority Booking, and Reward Points on every voyage.</p>
                            </div>
                            <Link to={`/sailpass/register?tier=signature&returnUrl=${encodeURIComponent(location.pathname)}`} className="banner-login-btn premium-btn">
                                CLAIM YOUR FREE PASS
                            </Link>
                        </div>
                    )}
                    {/* STEP 1: JOURNEY & SAFETY */}
                    <div className="step-card active">
                        <header className="step-header">
                            <div className="step-number">{journeyStepNumber}</div>
                            <h2>Departure date</h2>
                        </header>
                        <div className="step-content">
                            <div className="form-grid">
                                <div className="field-group">
                                    <label>Departure date</label>
                                    <CustomDatePicker
                                        slug={slug || ""}
                                        required
                                        minDate={new Date().toISOString().split('T')[0]}
                                        value={formData.date}
                                        onChange={(selectedDate) => {
                                            const validation = isDateAllowed(slug || "", selectedDate);
                                            if (!validation.allowed) {
                                                setDateValidationError(validation.reason || "This date is unavailable.");
                                                setFormData({ ...formData, date: '' });
                                            } else {
                                                setDateValidationError(null);
                                                setFormData({ ...formData, date: selectedDate });
                                            }
                                        }}
                                        onBlockedDateClick={(slug === 'ilish-festival-sundarbans' || slug === 'hilsa-festival-sundarbans') ? () => {
                                            navigate(`/itinerary/${slug}?enquiry=open`);
                                        } : undefined}
                                    />
                                    {dateValidationError && (
                                        <p style={{ color: '#ef4444', fontSize: '0.8rem', marginTop: '4px', fontWeight: 500 }}>
                                            {dateValidationError}
                                        </p>
                                    )}
                                </div>
                                <div className="field-group">
                                    <label>Total Guests</label>
                                    <div className="modern-input" style={{ background: '#f1f5f9', border: '1px solid #cbd5e1', color: '#64748b', fontWeight: 600 }}>
                                        {passengersList.length + 1} Guest{passengersList.length + 1 > 1 ? 's' : ''} {passengersList.length > 0 ? '(Including Manifest)' : '(Primary Only)'}
                                    </div>
                                </div>


                                <div className="field-group full">
                                    <label>Other Special Requests</label>
                                    <textarea
                                        className="modern-input"
                                        rows={2}
                                        placeholder="Cabin preferences, anniversary notes, etc..."
                                        value={formData.specialRequests}
                                        onChange={(e) => setFormData({ ...formData, specialRequests: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* STEP 2: PERSONAL DETAILS */}
                    <div className="step-card active">
                        <header className="step-header">
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <div className="step-number">{primaryStepNumber}</div>
                                    <h2>Primary Contact Details</h2>
                                </div>
                                <button
                                    type="button"
                                    className="add-new-header-btn"
                                    onClick={addPassenger}
                                    style={{
                                        cursor: 'pointer',
                                    }}
                                >
                                    <UserPlus size={16} />
                                    <span className="btn-text-desktop">ADD PASSENGER</span>
                                    <span className="btn-text-mobile">ADD</span>
                                </button>
                            </div>
                        </header>
                        <div className="step-content">
                            <div className="form-grid">
                                <div className="field-group full">
                                    <label>Full Name as per ID</label>
                                    <input
                                        type="text"
                                        className="modern-input"
                                        placeholder="Aditya Roy"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div className="field-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        className="modern-input"
                                        placeholder="aditya@expedition.com"
                                        required
                                        value={formData.email}
                                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    />
                                </div>
                                <div className="field-group">
                                    <label>Primary Phone</label>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <DialCodeDropdown
                                            value={formData.countryCode}
                                            onChange={(val) => setFormData({ ...formData, countryCode: val })}
                                            options={Object.entries(COUNTRY_DIAL_CODES)
                                                .map(([country, dial]) => ({ country, dial }))
                                                .sort((a, b) => a.country.localeCompare(b.country))}
                                        />
                                        <input
                                            type="tel"
                                            className="modern-input"
                                            placeholder="00000 00000"
                                            required
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                        />
                                    </div>
                                </div>
                                <div className="field-group">
                                    <label>Gender</label>
                                    <select
                                        className="modern-input"
                                        required
                                        value={formData.gender}
                                        onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                                    >
                                        <option value="">Select</option>
                                        <option value="Male">Male</option>
                                        <option value="Female">Female</option>
                                        {/* <option value="Other">Other</option> */}
                                    </select>
                                </div>
                                <div className="field-group">
                                    <label>Nationality</label>
                                    <CountryAutocomplete
                                        placeholder="Enter Country"
                                        required
                                        value={formData.nationality}
                                        onChange={(val) => {
                                            const dialCode = COUNTRY_DIAL_CODES[val] || formData.countryCode;
                                            setFormData({
                                                ...formData,
                                                nationality: val,
                                                countryCode: dialCode,
                                            });
                                        }}
                                    />
                                </div>
                                <div className="field-group">
                                    <label>Date of Birth</label>
                                    <input
                                        type="date"
                                        className="modern-input"
                                        required
                                        value={formData.dob}
                                        onChange={(e) => setFormData({ ...formData, dob: e.target.value })}
                                    />
                                </div>
                                <div className="field-group">
                                    <label>Identification Type</label>
                                    <select
                                        className="modern-input"
                                        value={formData.idType}
                                        onChange={(e) => setFormData({ ...formData, idType: e.target.value })}
                                    >
                                        <option value="Passport">Passport</option>
                                        <option value="Aadhar Card">Aadhar Card</option>
                                        <option value="Voter ID">Voter ID</option>
                                        <option value="Driving License">Driving License</option>
                                    </select>
                                </div>
                                <div className="field-group">
                                    <label>ID Number</label>
                                    <input
                                        type="text"
                                        className="modern-input"
                                        placeholder="Enter Number"
                                        required
                                        value={formData.idNumber}
                                        onChange={(e) => setFormData({ ...formData, idNumber: e.target.value })}
                                    />
                                </div>
                                <div className="field-group">
                                    <label>Meal Preference</label>
                                    <select
                                        className="modern-input"
                                        value={formData.dietaryPreference}
                                        onChange={(e) => setFormData({ ...formData, dietaryPreference: e.target.value })}
                                    >
                                        <option value="Standard">Standard (Mixed)</option>
                                        <option value="Vegetarian">Vegetarian</option>
                                        <option value="Non-Vegetarian">Non-Vegetarian</option>
                                        <option value="Jain">Jain Diet</option>
                                        <option value="Vegan">Vegan</option>
                                    </select>
                                </div>
                                <div className="field-group">
                                    <label>Medical Conditions / Allergies</label>
                                    <input
                                        type="text"
                                        className="modern-input"
                                        placeholder="Any medical concerns? (Optional)"
                                        value={formData.medicalInformation}
                                        onChange={(e) => setFormData({ ...formData, medicalInformation: e.target.value })}
                                    />
                                </div>
                                <div className="field-group full">
                                    <label>Permanent Address</label>
                                    <textarea
                                        className="modern-input"
                                        rows={2}
                                        placeholder="House No, Street, City, ZIP"
                                        required
                                        value={formData.address}
                                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* STEP 3: PASSENGER MANIFEST (IRCTC STYLE) */}
                    {passengersList.length > 0 && (
                        <div className="step-card active">
                            <header className="step-header">
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                        <div className="step-number">{manifestStepNumber}</div>
                                        <h2>Additional Passenger Manifest</h2>
                                    </div>
                                    <button
                                        type="button"
                                        className="add-new-header-btn"
                                        onClick={addPassenger}
                                        style={{
                                            opacity: 1,
                                            cursor: 'pointer'
                                        }}
                                    >
                                        <UserPlus size={16} />
                                        <span className="btn-text-desktop">ADD PASSENGER</span>
                                        <span className="btn-text-mobile">ADD</span>
                                    </button>
                                </div>
                            </header>
                            <div className="step-content">
                                <div className="passenger-manifest-section">
                                    {passengersList.map((passenger, index) => (
                                        <motion.div
                                            key={passenger.id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="passenger-card"
                                        >
                                            <div className="passenger-card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                                <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                    Passenger {index + 2}
                                                    <span className={`passenger-type-badge type-${passenger.type.toLowerCase()}`}>
                                                        {passenger.type}
                                                    </span>
                                                </h3>
                                                <button
                                                    type="button"
                                                    className="remove-passenger-btn"
                                                    onClick={(e) => { e.stopPropagation(); removePassenger(passenger.id); }}
                                                >
                                                    <Trash2 size={14} />
                                                    <span className="btn-text-desktop">Remove</span>
                                                    <span className="btn-text-mobile">Remove</span>
                                                </button>
                                            </div>
                                            <div className="form-grid">
                                                <div className="field-group full">
                                                    <label>Passenger Name</label>
                                                    <input
                                                        type="text"
                                                        className="modern-input"
                                                        placeholder="Full Name"
                                                        required
                                                        value={passenger.name}
                                                        onChange={(e) => updatePassenger(passenger.id, 'name', e.target.value)}
                                                    />
                                                </div>
                                                <div className="field-group">
                                                    <label>Age</label>
                                                    <input
                                                        type="number"
                                                        className="modern-input"
                                                        placeholder="Age"
                                                        required
                                                        value={passenger.age}
                                                        onChange={(e) => updatePassenger(passenger.id, 'age', e.target.value)}
                                                    />
                                                </div>
                                                <div className="field-group">
                                                    <label>Gender</label>
                                                    <select
                                                        className="modern-input"
                                                        required
                                                        value={passenger.gender}
                                                        onChange={(e) => updatePassenger(passenger.id, 'gender', e.target.value)}
                                                    >
                                                        <option value="">Select</option>
                                                        <option value="Male">Male</option>
                                                        <option value="Female">Female</option>
                                                        <option value="Transgender">Transgender</option>
                                                    </select>
                                                </div>
                                                <div className="field-group">
                                                    <label>ID / Aadhar / Passport</label>
                                                    <input
                                                        type="text"
                                                        className="modern-input"
                                                        placeholder="Identification Number"
                                                        required
                                                        value={passenger.idNumber}
                                                        onChange={(e) => updatePassenger(passenger.id, 'idNumber', e.target.value)}
                                                    />
                                                </div>
                                                <div className="field-group">
                                                    <label>Nationality</label>
                                                    <CountryAutocomplete
                                                        placeholder="Enter Country"
                                                        required
                                                        value={passenger.nationality}
                                                        onChange={(val) => updatePassenger(passenger.id, 'nationality', val)}
                                                    />
                                                </div>
                                                <div className="field-group full">
                                                    <label>Meal Preference</label>
                                                    <select
                                                        className="modern-input"
                                                        value={passenger.mealPreference}
                                                        onChange={(e) => updatePassenger(passenger.id, 'mealPreference', e.target.value)}
                                                    >
                                                        <option value="Standard">Standard (Mixed)</option>
                                                        <option value="Vegetarian">Vegetarian</option>
                                                        <option value="Non-Vegetarian">Non-Vegetarian</option>
                                                        <option value="Jain">Jain Diet</option>
                                                        <option value="Vegan">Vegan</option>
                                                    </select>
                                                </div>
                                                <div className="field-group full">
                                                    <label>Medical Conditions / Allergies</label>
                                                    <input
                                                        type="text"
                                                        className="modern-input"
                                                        placeholder="Any medical concerns? (Optional)"
                                                        value={passenger.medicalConditions}
                                                        onChange={(e) => updatePassenger(passenger.id, 'medicalConditions', e.target.value)}
                                                    />
                                                </div>
                                            </div>
                                        </motion.div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}



                    {/* STEP 4: PAYMENT */}
                    <div className="step-card active">
                        <header className="step-header">
                            <div className="step-number">{paymentStepNumber}</div>
                            <h2>Reservation Confirmation</h2>
                        </header>
                        <div className="step-content">
                            <div className="payment-selector">
                                {useOnlinePayment ? (
                                    <div className="payment-item active">
                                        <div className="radio-circle"></div>
                                        <div className="payment-label">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                                <div style={{ background: '#eff6ff', padding: '8px', borderRadius: '50%', color: '#2563eb' }}>
                                                    <ShieldCheck size={20} />
                                                </div>
                                                <h4>Online Payment</h4>
                                            </div>
                                            <p>Pay securely now using Credit/Debit Cards, Net Banking, or UPI for a faster check-in experience.</p>
                                            <div className="text-sm text-gray-600 mt-4 ml-2">
                                                <ul className="list-disc leading-relaxed" style={{ paddingLeft: '20px' }}>
                                                    <li>Confirmation of your voyage with PNR.</li>
                                                    <li>Priority boarding access.</li>
                                                    <li>Secure encrypted transaction.</li>
                                                </ul>
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="payment-item active">
                                        <div className="radio-circle"></div>
                                        <div className="payment-label">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                                                <div style={{ background: '#f0fdf4', padding: '8px', borderRadius: '50%', color: '#15803d' }}>
                                                    <ShieldCheck size={20} />
                                                </div>
                                                <h4>Pay at dock</h4>
                                            </div>
                                            <p>
                                                This itinerary has limited availability. Submit your request with no payment online. If we can confirm your dates,
                                                you will pay at the dock. Our team will contact you within <strong>24 hours</strong> using your email or phone.
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {submitError && (
                                <div className="flex items-start gap-2 bg-red-50 border border-red-200 text-red-800 p-4 rounded-lg mb-6">
                                    <AlertCircle size={20} className="mt-0.5 flex-shrink-0" />
                                    <div className="text-sm">
                                        <span className="font-bold">Reservation Failed:</span> {submitError}
                                    </div>
                                </div>
                            )}

                            {missingFieldsSummary.length > 0 && (
                                <div style={{
                                    background: '#fff1f2',
                                    border: '1px solid #fecaca',
                                    borderRadius: '8px',
                                    padding: '16px',
                                    marginBottom: '24px',
                                    textAlign: 'left'
                                }}>
                                    <h4 style={{
                                        color: '#be123c',
                                        fontSize: '13px',
                                        fontWeight: 700,
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '8px',
                                        marginBottom: '12px',
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.5px'
                                    }}>
                                        <AlertCircle size={16} />
                                        Incomplete Information Required
                                    </h4>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
                                        {missingFieldsSummary.map((item, idx) => (
                                            <div key={idx} style={{ fontSize: '12px', color: '#4b5563' }}>
                                                <strong style={{ color: '#be123c', display: 'block', marginBottom: '4px' }}>
                                                    * {item.section}
                                                </strong>
                                                <span style={{ opacity: 0.8 }}>Missing: {item.fields.join(', ')}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <div style={{ marginTop: '20px', borderTop: '1px solid #f1f5f9', paddingTop: '32px', textAlign: 'left' }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', justifyContent: 'flex-start', flexWrap: 'wrap', marginBottom: '16px' }}>
                                    <input
                                        type="checkbox"
                                        id="terms-checkbox"
                                        checked={agreedToTerms}
                                        onChange={(e) => {
                                            if (isPirateParty && e.target.checked) {
                                                setIsTermsModalOpen(true);
                                            } else {
                                                setAgreedToTerms(e.target.checked);
                                            }
                                        }}
                                        style={{ width: '16px', height: '16px', cursor: 'pointer' }}
                                    />
                                    <label htmlFor="terms-checkbox" style={{ fontSize: '11px', color: '#64748b', fontWeight: 600, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                        {isPirateParty ? (
                                            <>
                                                By proceeding, I agree to the{' '}
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        setIsTermsModalOpen(true);
                                                    }}
                                                    style={{
                                                        background: 'none',
                                                        border: 'none',
                                                        color: '#0f766e',
                                                        textDecoration: 'underline',
                                                        fontWeight: 700,
                                                        cursor: 'pointer',
                                                        padding: 0,
                                                        fontSize: '11px',
                                                        textTransform: 'uppercase',
                                                        display: 'inline'
                                                    }}
                                                >
                                                    Terms & Conditions
                                                </button>{' '}
                                                and Cancellation Policy
                                            </>
                                        ) : (
                                            "By proceeding, I agree to our Terms of Service and Cancellation Policy"
                                        )}
                                    </label>
                                </div>
                                <button
                                    onClick={handleSubmit}
                                    className="checkout-btn"
                                    disabled={isSubmitting || isProcessingPayment || !isFormValid || !agreedToTerms || (useOnlinePayment && !razorpayReady)}
                                    style={{
                                        opacity: (!isFormValid || !agreedToTerms || isSubmitting || isProcessingPayment || (useOnlinePayment && !razorpayReady)) ? 0.6 : 1,
                                        cursor: (!isFormValid || !agreedToTerms || isSubmitting || isProcessingPayment || (useOnlinePayment && !razorpayReady)) ? 'not-allowed' : 'pointer'
                                    }}
                                >
                                    {useOnlinePayment && !razorpayReady ? 'Loading payment system...' : (isSubmitting || isProcessingPayment) ? (useOnlinePayment ? 'Processing Payment...' : 'Submitting request...') : (isFormValid && agreedToTerms ? (isLimitedItinerary ? 'Submit booking request' : 'Confirm Booking') : 'Complete All Details')}
                                </button>
                            </div>
                        </div>
                    </div>
                </main>

                {/* RIGHT: FIXED SIDEBAR */}
                <aside className="checkout-sidebar-fixed">
                    <div className="package-mini-card">
                        <img src={data.heroImage} alt={data.name} className="mini-img" />
                        <div className="mini-info">
                            <h4>{data.name}</h4>
                            <p>{(data.quickStats ?? []).find(s => s.label === 'Location')?.value ?? (data as { location?: string }).location}</p>
                            <p style={{ color: 'var(--fk-teal)', fontWeight: '600', marginTop: '4px', fontSize: '11px' }}>
                                {(data.quickStats ?? []).find(s => s.label === 'Vessel')?.value ?? (data as { vessel?: string }).vessel}
                            </p>
                        </div>
                    </div>

                    <div className="price-card">
                        <header className="price-card-header">
                            <h3>Fare Summary</h3>
                        </header>
                        <div className="price-card-body">
                            {firstBookingDiscountAmount > 0 && (
                                <div style={{
                                    background: 'linear-gradient(135deg, #fef3c7 0%, #fffbeb 100%)',
                                    border: '1px solid #fde68a',
                                    padding: '12px',
                                    borderRadius: '8px',
                                    marginBottom: '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '12px',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                                }}>
                                    <div style={{
                                        background: '#fbbf24',
                                        color: 'white',
                                        width: '32px',
                                        height: '32px',
                                        borderRadius: '50%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        flexShrink: 0
                                    }}>
                                        <Gift size={16} />
                                    </div>
                                    <div>
                                        <div style={{ fontSize: '11px', fontWeight: 800, color: '#92400e', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            Welcome Gift Applied
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#b45309', fontWeight: 500 }}>
                                            10% First Voyage Discount
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div className="price-row">
                                <span style={{ color: '#64748b' }}>Base Fare</span>
                                <span style={{ fontWeight: 600 }}>{pricing.currency || '₹'}{baseSubtotal.toLocaleString()}</span>
                            </div>
                            {expectedNMEarned > 0 && (
                                <div className="price-row" style={{ color: '#059669', fontWeight: 600 }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Award size={14} />
                                        Nautical Miles Earned
                                    </span>
                                    <span>+{expectedNMEarned} NM</span>
                                </div>
                            )}
                            {firstBookingDiscountAmount > 0 && (
                                <div className="price-row" style={{ color: '#b45309', fontWeight: 600 }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Gift size={14} />
                                        First Voyage Discount (10%)
                                    </span>
                                    <span>-{pricing.currency || '₹'}{firstBookingDiscountAmount.toLocaleString()}</span>
                                </div>
                            )}
                            {nmDiscountAmount > 0 && (
                                <div className="price-row" style={{ color: '#059669', fontWeight: 600 }}>
                                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <Crown size={14} />
                                        Nautical Miles Applied ({appliedNMMiles} NM)
                                    </span>
                                    <span>-{pricing.currency || '₹'}{nmDiscountAmount.toLocaleString()}</span>
                                </div>
                            )}
                            {promoDiscountAmount > 0 && (
                                <div className="price-row" style={{ color: '#059669', fontWeight: 600 }}>
                                    <span>Promo Code ({appliedPromo})</span>
                                    <span>-{pricing.currency || '₹'}{promoDiscountAmount.toLocaleString()}</span>
                                </div>
                            )}
                            <div className="price-row">
                                <span style={{ color: '#64748b' }}>Subtotal</span>
                                <span style={{ fontWeight: 600 }}>{pricing.currency || '₹'}{subtotal.toLocaleString()}</span>
                            </div>
                            {isPirateParty ? (
                                <>
                                    <div className="price-row" style={{ color: '#0f766e', fontWeight: 600 }}>
                                        <span>Taxes & Fees</span>
                                        <span>Included</span>
                                    </div>
                                    <div style={{ fontSize: '11px', color: '#0f766e', textAlign: 'right', marginTop: '-8px', marginBottom: '8px', fontWeight: 500 }}>
                                        * Taxes are included in the fare
                                    </div>
                                </>
                            ) : (
                                <div className="price-row">
                                    <span style={{ color: '#64748b' }}>Taxes & Fees</span>
                                    <span style={{ fontWeight: 600 }}>{pricing.currency || '₹'}{taxAmount.toLocaleString()}</span>
                                </div>
                            )}

                            {/* Nautical Miles Application Section */}
                            {user && hasMembership && nmBalance >= 1000 && (
                                <div style={{ marginTop: '16px', background: '#f8fafc', padding: '16px', borderRadius: '12px', border: '1px solid #e2e8f0' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <Award size={18} style={{ color: '#0c1a3a' }} />
                                            <span style={{ fontWeight: 600, color: '#0c1a3a', fontSize: '14px' }}>Nautical Miles Available: {nmBalance}</span>
                                        </div>
                                        <span style={{ fontSize: '12px', color: '#64748b' }}>1 NM = {pricing.currency || '₹'}1</span>
                                    </div>
                                    
                                    {appliedNMMiles > 0 ? (
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: '#ecfdf5', padding: '12px', borderRadius: '8px', border: '1px solid #10b981' }}>
                                            <span style={{ color: '#047857', fontWeight: 600, fontSize: '13px' }}>{appliedNMMiles} NM Applied (-{pricing.currency || '₹'}{appliedNMMiles})</span>
                                            <button 
                                                type="button" 
                                                onClick={() => setAppliedNMMiles(0)}
                                                style={{ background: 'none', border: 'none', color: '#ef4444', fontWeight: 600, fontSize: '12px', cursor: 'pointer' }}
                                            >
                                                Remove
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            style={{ width: '100%', background: '#0c1a3a', color: 'white', padding: '10px', borderRadius: '8px', fontWeight: 600, border: 'none', cursor: 'pointer' }}
                                            onClick={() => {
                                                const maxUsable = Math.min(nmBalance, baseSubtotal);
                                                if (maxUsable >= 1000) {
                                                    setAppliedNMMiles(maxUsable);
                                                } else {
                                                    alert(`You need at least 1000 NM to redeem. Minimum base fare must be ₹1000.`);
                                                }
                                            }}
                                        >
                                            Apply NM for {pricing.currency || '₹'}{Math.min(nmBalance, baseSubtotal)} off
                                        </button>
                                    )}
                                </div>
                            )}

                            {/* Promo Code input block */}
                            {!appliedPromo ? (
                                <div style={{ marginTop: '16px', borderTop: '1px dashed #e2e8f0', paddingTop: '16px', marginBottom: '16px' }}>
                                    <div style={{ display: 'flex', gap: '8px' }}>
                                        <input
                                            type="text"
                                            placeholder="Enter Promo Code"
                                            value={promoInput}
                                            onChange={(e) => setPromoInput(e.target.value)}
                                            style={{
                                                flex: 1,
                                                padding: '8px 12px',
                                                border: '1px solid #cbd5e1',
                                                borderRadius: '6px',
                                                fontSize: '13px',
                                                outline: 'none',
                                                textTransform: 'uppercase'
                                            }}
                                        />
                                        <button
                                            onClick={handleApplyPromo}
                                            style={{
                                                padding: '8px 16px',
                                                background: '#0f766e',
                                                color: 'white',
                                                border: 'none',
                                                borderRadius: '6px',
                                                fontSize: '13px',
                                                fontWeight: 600,
                                                cursor: 'pointer'
                                            }}
                                        >
                                            Apply
                                        </button>
                                    </div>
                                    {promoError && (
                                        <div style={{ color: '#ef4444', fontSize: '11px', marginTop: '6px', fontWeight: 500 }}>
                                            {promoError}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <div style={{
                                    marginTop: '16px',
                                    borderTop: '1px dashed #e2e8f0',
                                    paddingTop: '16px',
                                    marginBottom: '16px',
                                    background: '#ecfdf5',
                                    border: '1px solid #a7f3d0',
                                    borderRadius: '6px',
                                    padding: '10px 12px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between'
                                }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                        <Tag size={16} color="#059669" />
                                        <div>
                                            <div style={{ fontSize: '12px', fontWeight: 700, color: '#065f46' }}>Code Applied!</div>
                                            <div style={{ fontSize: '11px', color: '#047857' }}>₹3,000 discount applied.</div>
                                        </div>
                                    </div>
                                    <button
                                        onClick={handleRemovePromo}
                                        style={{
                                            background: 'none',
                                            border: 'none',
                                            color: '#b91c1c',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            textDecoration: 'underline'
                                        }}
                                    >
                                        Remove
                                    </button>
                                </div>
                            )}

                            <div className="price-row total">
                                <span>Total Amount</span>
                                <span>{pricing.currency || '₹'}{totalAmount.toLocaleString()}</span>
                            </div>
                            {hasMembership && membershipTier && (
                                <div style={{
                                    background: 'linear-gradient(135deg, #0f766e 0%, #14b8a6 100%)',
                                    padding: '12px',
                                    borderRadius: '4px',
                                    marginTop: '16px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    color: 'white'
                                }}>
                                    <Crown size={16} />
                                    <div style={{ flex: 1 }}>
                                        <div style={{ fontSize: '11px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            SailPass {membershipTier.charAt(0).toUpperCase() + membershipTier.slice(1)} Member
                                        </div>
                                        <div style={{ fontSize: '10px', opacity: 0.9 }}>
                                            {memberId}
                                        </div>
                                    </div>
                                </div>
                            )}
                            <div style={{ background: '#f0fdf4', padding: '12px', borderRadius: '4px', marginTop: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <ShieldCheck size={16} color="#16a34a" />
                                <span style={{ fontSize: '12px', color: '#166534', fontWeight: 600 }}>OUR PRICE PROMISE</span>
                            </div>
                        </div>
                    </div>

                    {/* The Royal Golden Member Card */}
                    {/* {!hasMembership && (
                        <motion.div
                            className="sailpass-gold-card"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            whileHover={{ scale: 1.01 }}
                        >
                            <div className="gold-card-shine"></div>
                            <div className="gold-card-content">
                                <div className="gold-card-top-section">
                                    <div className="gold-card-left">
                                        <div className="gold-card-header">
                                            <div className="gold-emblem">
                                                <Crown size={18} fill="currentColor" />
                                            </div>
                                            <span className="gold-label">SAILPASS</span>
                                        </div>
                                        <div className="gold-perk-summary">
                                            <h3>Exclusive Member Benefits</h3>
                                            <p>Enjoy up to 15% discount on all future bookings and priority access.</p>
                                        </div>
                                    </div>

                                    <div className="gold-card-right">
                                        <div className="gold-savings-block">
                                            <div className="savings-top">MEMBER DISCOUNT ON THIS VOYAGE</div>
                                            <div className="savings-amount">
                                                <span className="gold-currency">{pricing.currency || '₹'}</span>
                                                <span className="gold-value">
                                                    {Math.round((subtotal * sailPassTiers.elite.cruiseDiscount) / 100).toLocaleString('en-IN')}
                                                </span>
                                            </div>
                                            <div className="gold-off-badge">OFF THIS VOYAGE</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="gold-card-footer">
                                    <button
                                        onClick={() => navigate('/sailpass')}
                                        className="gold-primary-btn"
                                    >
                                        CHECKOUT 
                                        <ArrowRight size={18} />
                                    </button>
                                    <div className="gold-starting-at">
                                        Subscription starting at <span>₹4,999</span> per annum
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    )} */}
                 </aside>
            </div>

            {isTermsModalOpen && (
                <div className="terms-modal-overlay">
                    <div className="terms-modal-card">
                        <div className="terms-modal-header">
                            <h3>Terms & Conditions</h3>
                            <button
                                type="button"
                                className="terms-modal-close-btn"
                                onClick={() => setIsTermsModalOpen(false)}
                            >
                                <X size={20} />
                            </button>
                        </div>
                        <div className="terms-modal-body">
                            <h4 className="terms-title">Terms & Conditions – Pirates Party Adventure Tour Crossindia Cruises Pvt Ltd</h4>
                            <div className="terms-warning-box">
                                <strong>IMPORTANT:</strong> Participation in the Pirates Party Adventure Tour involves travel by boat, outdoor activities, camping, exposure to natural environments, and inherent risks associated with adventure tourism. By booking and participating in the tour, all guests acknowledge and agree to the following Terms & Conditions.
                            </div>
                            
                            <div className="terms-section">
                                <h5>1. Booking & Payment</h5>
                                <p><strong>1.1</strong> A booking shall be considered confirmed only upon receipt of the full payment as communicated by the operator.</p>
                                <p><strong>1.2</strong> The balance payment, if any, must be paid at least 15 days before the departure date as specified by the operator in case of private charter schedules.</p>
                                <p><strong>1.3</strong> Failure to make payment within the stipulated time may result in cancellation of the booking without notice.</p>
                            </div>

                            <div className="terms-section">
                                <h5>2. Participant Eligibility</h5>
                                <p><strong>2.1</strong> Participants must be at least 18 years of age or accompanied by a parent or legal guardian.</p>
                                <p><strong>2.2</strong> Guests must disclose any medical condition, physical limitation, allergy, or dietary restriction that may affect their participation.</p>
                                <p><strong>2.3</strong> The operator reserves the right to refuse participation to any person deemed medically unfit or whose participation may pose a risk to themselves, other guests, crew members, or the vessel.</p>
                                <p><strong>2.4</strong> Children below the age of 3 years are not permitted to participate in the tour, irrespective of guardian accompaniment.</p>
                            </div>

                            <div className="terms-section">
                                <h5>3. Nature of the Adventure</h5>
                                <p><strong>3.1</strong> The Pirates Party Adventure Tour is an outdoor adventure experience involving travel through rivers, mangroves, coastal waters, beaches, campsites, and other natural environments.</p>
                                <p><strong>3.2</strong> Guests acknowledge that such activities involve inherent risks including but not limited to:</p>
                                <ul>
                                    <li>Slips, trips, and falls</li>
                                    <li>Exposure to weather conditions</li>
                                    <li>Insect bites and wildlife encounters</li>
                                    <li>Water-related accidents</li>
                                    <li>Fire and cooking-related incidents</li>
                                    <li>Injuries during recreational activities</li>
                                    <li>Delays caused by tides, weather, navigation, or mechanical issues</li>
                                </ul>
                                <p><strong>3.3</strong> Participation is voluntary and entirely at the participant's own risk.</p>
                            </div>

                            <div className="terms-section">
                                <h5>4. Safety Compliance</h5>
                                <p><strong>4.1</strong> All guests must comply with safety instructions issued by the captain, crew, guides, or tour coordinator at all times.</p>
                                <p><strong>4.2</strong> Life jackets and other safety equipment provided by the operator must be used whenever instructed.</p>
                                <p><strong>4.3</strong> Guests shall not engage in reckless, dangerous, unlawful, or disruptive behavior.</p>
                                <p><strong>4.4</strong> The captain shall have absolute authority concerning onboard safety and navigation matters.</p>
                            </div>

                            <div className="terms-section">
                                <h5>5. Alcohol and Substance Use</h5>
                                <p><strong>5.1</strong> Alcohol is not sold onboard by the company/operator.</p>
                                <p><strong>5.2</strong> Any participant found under the influence or possession of illegal drugs will be de-boarded and the organisers will report to the relevant authorities. Participants behaving in a manner that endangers themselves, other participants, crew, or property may be removed from the tour without refund.</p>
                            </div>

                            <div className="terms-section">
                                <h5>6. Weather and Operational Changes</h5>
                                <p><strong>6.1</strong> The operator reserves the right to alter, postpone, reschedule, shorten, or cancel any departure due to: Adverse weather, Cyclones, Rough sea conditions, Government restrictions, Port authority directives, Safety concerns, Mechanical issues, Force majeure events.</p>
                                <p><strong>6.2</strong> No compensation shall be payable for itinerary changes required in the interest of safety.</p>
                            </div>

                            <div className="terms-section">
                                <h5>7. Cancellation Policy</h5>
                                <p><strong>7.1 Cancellation by Participant:</strong></p>
                                <ul>
                                    <li>More than 30 days before departure: refund less administrative charges of 20% of the booking amount.</li>
                                    <li>15–30 days before departure: 50% refund.</li>
                                    <li>Less than 15 days before departure: no refund.</li>
                                </ul>
                                <p><strong>7.2 Cancellation by Operator:</strong></p>
                                <p>Where a departure is cancelled by the operator, participants may be offered: Rescheduling to a future departure; or Refund of amounts paid.</p>
                                <p>The operator's liability shall be limited to the amount paid by the participant.</p>
                            </div>

                            <div className="terms-section">
                                <h5>8. Personal Property</h5>
                                <p><strong>8.1</strong> Guests are solely responsible for their personal belongings.</p>
                                <p><strong>8.2</strong> The operator shall not be liable for loss, theft, damage, or deterioration of personal property.</p>
                            </div>

                            <div className="terms-section">
                                <h5>9. Photography & Media Release</h5>
                                <p><strong>9.1</strong> The operator may photograph, film, or record participants during the tour.</p>
                                <p><strong>9.2</strong> Participants grant the operator a perpetual, royalty-free right to use such photographs, videos, and recordings for promotional, marketing, educational, and commercial purposes without compensation.</p>
                            </div>

                            <div className="terms-section">
                                <h5>10. Medical Emergencies</h5>
                                <p><strong>10.1</strong> Participants authorize the operator to arrange emergency medical treatment if deemed necessary.</p>
                                <p><strong>10.2</strong> Any costs relating to medical treatment, evacuation, hospitalization, transportation, or emergency services shall be borne solely by the participant.</p>
                            </div>

                            <div className="terms-section">
                                <h5>11. Assumption of Risk</h5>
                                <p>The participant acknowledges and understands that adventure tourism activities involve risks that cannot be entirely eliminated.</p>
                                <p>The participant voluntarily accepts all risks associated with participation in the Pirates Party Adventure Tour, including risks of personal injury, illness, disability, property damage, or death.</p>
                            </div>

                            <div className="terms-section">
                                <h5>12. Release and Waiver of Liability</h5>
                                <p>To the fullest extent permitted by law, the participant releases and discharges Crossindia Cruises Pvt Ltd, its directors, officers, employees, guides, tour leaders, crew members, contractors, vessel owners, and affiliated entities from any liability arising from:</p>
                                <ul>
                                    <li>Personal injury</li>
                                    <li>Illness</li>
                                    <li>Death</li>
                                    <li>Property damage</li>
                                    <li>Property loss</li>
                                    <li>Delays</li>
                                    <li>Changes to itinerary</li>
                                    <li>Natural hazards</li>
                                    <li>Acts of third parties</li>
                                </ul>
                                <p>except where caused by proven gross negligence or willful misconduct.</p>
                            </div>

                            <div className="terms-section">
                                <h5>13. Indemnity</h5>
                                <p>The participant agrees to indemnify, defend, and hold harmless Crossindia Cruises Pvt Ltd, its directors, officers, employees, agents, tour leaders, guides, vessel owners, affiliates, contractors, and representatives from and against any and all claims, liabilities, losses, damages, costs, expenses, penalties, legal fees, demands, actions, or proceedings arising directly or indirectly from:</p>
                                <ul>
                                    <li>The participant's acts, omissions, negligence, misconduct, or breach of these Terms & Conditions;</li>
                                    <li>Injury or damage caused by the participant to any person or property;</li>
                                    <li>Violation of any law, regulation, port rule, environmental rule, or governmental directive by the participant;</li>
                                    <li>Any claim brought by third parties resulting from the participant's conduct during the tour.</li>
                                </ul>
                                <p>The participant shall be responsible for all resulting costs, damages, and legal expenses incurred by the operator.</p>
                            </div>

                            <div className="terms-section">
                                <h5>14. Force Majeure</h5>
                                <p>The operator shall not be liable for any delay, cancellation, loss, damage, or expense resulting from events beyond its reasonable control, including but not limited to: Cyclones, Floods, Storms, Tidal conditions, Epidemics, Pandemics, Government restrictions, War, Civil disturbances, Strikes, Port closures, Mechanical breakdowns, Acts of God.</p>
                            </div>

                            <div className="terms-section">
                                <h5>15. Governing Law and Jurisdiction</h5>
                                <p>These Terms & Conditions shall be governed by and construed in accordance with the laws of India.</p>
                                <p>Any dispute arising out of or in connection with the Pirates Party Adventure Tour shall be subject to the exclusive jurisdiction of the courts of Kolkata.</p>
                            </div>

                            <div className="terms-section terms-declaration">
                                <h5>Participant Declaration</h5>
                                <p>I have read, understood, and voluntarily agree to these Terms & Conditions, including the Assumption of Risk, Release of Liability, and Indemnity provisions. I acknowledge that participation in the Pirates Party Adventure Tour is voluntary and undertaken at my own risk.</p>
                            </div>
                        </div>
                        <div className="terms-modal-actions">
                            <button
                                type="button"
                                className="btn-terms-decline"
                                onClick={() => {
                                    setAgreedToTerms(false);
                                    setIsTermsModalOpen(false);
                                }}
                            >
                                Decline
                            </button>
                            <button
                                type="button"
                                className="btn-terms-accept"
                                onClick={() => {
                                    setAgreedToTerms(true);
                                    setIsTermsModalOpen(false);
                                }}
                            >
                                I Agree & Accept
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default BookingPage;
