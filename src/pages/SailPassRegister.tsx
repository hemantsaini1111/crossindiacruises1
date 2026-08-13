import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Anchor, Check, Loader2, Eye, EyeOff, ChevronDown } from 'lucide-react';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import { sailPassTiers, getTierConfig } from '../data/sailpassTiers';
import { useAuth } from '../context/AuthContext';
import { supabase } from '../lib/supabase';
import { paymentService } from '../services/paymentService';
import { sailpassService } from '../services/sailpassService';
import { loadRazorpay, isRazorpayReady } from '../utils/loadRazorpay';
import { validatePassword } from '../utils/authUtils';
import type { SailPassTier } from '../types/sailpass';
import './SailPassRegister.css';

const signatureMembershipBenefits = [
    {
        id: 'cruise',
        title: 'Exclusive Cruise Opportunities',
        items: [
            'Member-only promotional cruises',
            'Early access to departures',
            'Limited edition SailPass voyages',
            'Flash offers',
            'Exclusive group sailings',
        ],
    },
    {
        id: 'miles',
        title: 'Nautical Miles Rewards',
        intro: 'Every eligible booking and activity earns Nautical Miles. Members can redeem them for:',
        items: [
            'Cruise discounts',
            'Upgrades',
            'Merchandise',
            'Partner experiences',
            'Special rewards',
        ],
    },
    {
        id: 'info',
        title: 'Cruise Information',
        intro: 'Stay informed through:',
        items: [
            'Cruise news',
            'Industry updates',
            'New ship announcements',
            'Destination guides',
            'Blogs',
            'Podcasts',
            'Videos',
            'Reels',
            'Weekly newsletters',
        ],
    },
    {
        id: 'community',
        title: 'Community',
        intro: 'Meet people who share your passion. Members can:',
        items: [
            'Join local chapters',
            'Attend meetups',
            'Participate in webinars',
            'Join discussion groups',
            'Share reviews',
            'Exchange travel tips',
            'Build friendships',
        ],
    },
    {
        id: 'access',
        title: 'Access',
        intro: 'Gain access to:',
        items: [
            'Cruise planning guides',
            'Maritime history',
            'Sailing basics',
            'Travel advice',
            'Destination insights',
            'Interviews with captains and industry leaders',
        ],
    },
    {
        id: 'explore',
        title: 'Explore India',
        intro: 'Discover:',
        items: [
            'Ocean cruises',
            'River cruises',
            'Houseboats',
            'Yachts',
            'Sailing adventures',
            'Adventure boat tours',
            'Island destinations',
            'Coastal experiences',
        ],
    },
    {
        id: 'who',
        title: 'Who Can Join?',
        intro: 'Everyone. SailPass is designed for:',
        items: [
            'Cruise travellers',
            'Families',
            'Adventure seekers',
            'Luxury travellers',
            'Students',
            'Senior citizens',
            'Photographers',
            'Sailors',
            'Maritime professionals',
            'Travel creators',
            'Cruise enthusiasts',
            'Tourism professionals',
        ],
        footer: 'Membership is free.',
    },
];

const SailPassRegister: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { user, loading: authLoading, refreshSession } = useAuth();
    /** For guest flow: store form data so payment handler can create account + profile after payment */
    const guestFormRef = useRef<{
        password: string;
        primaryName: string;
        primaryEmail: string;
        primaryPhone: string;
        primaryDob: string;
        spouseName: string;
        children: { name: string; dob: string }[];
        referralCode: string;
        addressLine1: string;
        addressLine2: string;
        city: string;
        state: string;
        country: string;
        postalCode: string;
        emergencyContactName: string;
        emergencyContactPhone: string;
        emergencyContactRelation: string;
    } | null>(null);

    /** Safety: clear payment processing state after max duration so UI never stays stuck */
    const paymentProcessingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const clearProcessingState = () => {
        setIsProcessingPayment(false);
        setIsSubmitting(false);
        if (paymentProcessingTimeoutRef.current) {
            clearTimeout(paymentProcessingTimeoutRef.current);
            paymentProcessingTimeoutRef.current = null;
        }
    };

    const startProcessingSafetyTimeout = () => {
        if (paymentProcessingTimeoutRef.current) clearTimeout(paymentProcessingTimeoutRef.current);
        paymentProcessingTimeoutRef.current = setTimeout(() => {
            paymentProcessingTimeoutRef.current = null;
            setIsProcessingPayment(false);
            setIsSubmitting(false);
            setSubmitError('This is taking longer than expected. If you already paid, please contact support with your Payment ID.');
        }, 180000); // 3 min – allows signUp delay + Edge Function retries + service retries to finish
    };

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    // Load Razorpay SDK
    useEffect(() => {
        loadRazorpay().then((loaded) => {
            if (loaded) {
                setRazorpayReady(true);
            }
        });
    }, []);

    const tierParam = searchParams.get('tier') as SailPassTier | null;
    const validTiers: SailPassTier[] = ['signature', 'privilege', 'elite'];
    const initialTier: SailPassTier = tierParam && validTiers.includes(tierParam) ? tierParam : 'signature';
    const [selectedTier, setSelectedTier] = useState<SailPassTier>(initialTier);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isProcessingPayment, setIsProcessingPayment] = useState(false);
    const [razorpayReady, setRazorpayReady] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);
    const [openBenefitId, setOpenBenefitId] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        primaryName: '',
        primaryEmail: '',
        primaryPhone: '',
        primaryDob: '',
        spouseName: '',
        children: [] as { name: string; dob: string }[],
        hasSpouse: false,
        referralCode: '',
        agreeToTerms: false,
        // Guest-only: account + profile
        password: '',
        confirmPassword: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        country: 'India',
        postalCode: '',
        emergencyContactName: '',
        emergencyContactPhone: '',
        emergencyContactRelation: '',
    });

    // Prefill from logged-in user and check for duplicate membership
    useEffect(() => {
        if (user) {
            setFormData(prev => ({
                ...prev,
                primaryName: user.user_metadata?.full_name || prev.primaryName,
                primaryEmail: user.email || prev.primaryEmail,
            }));
            
            // Check if user already has an active membership of the selected tier
            sailpassService.checkMembershipStatus(user.id).then((status) => {
                if (status.hasMembership && status.tier === selectedTier) {
                    navigate('/dashboard/sailpass', { replace: true });
                }
            }).catch(console.error);
        }
    }, [user, selectedTier, navigate]);

    const tier = getTierConfig(selectedTier);
    const formatPrice = (p: number) => p === 0 ? 'Free' : `₹ ${new Intl.NumberFormat('en-IN').format(p)}`;
    const isGuest = !user;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (isSubmitting || isProcessingPayment) {
            return;
        }

        // Required fields for everyone
        if (!formData.primaryName.trim() || !formData.primaryEmail.trim() ||
            !formData.primaryPhone.trim() || !formData.primaryDob) {
            setSubmitError('Please fill in all required fields (name, email, phone, date of birth)');
            return;
        }

        if (!formData.agreeToTerms) {
            setSubmitError('Please agree to the Terms & Conditions');
            return;
        }

        // Guest: require password and profile details
        if (isGuest) {
            if (!formData.password) {
                setSubmitError('Please set a password to create your account');
                return;
            }
            const pwdCheck = validatePassword(formData.password);
            if (!pwdCheck.isValid) {
                setSubmitError(pwdCheck.errors[0]);
                return;
            }
            if (formData.password !== formData.confirmPassword) {
                setSubmitError('Passwords do not match');
                return;
            }
        }

        setIsSubmitting(true);
        setSubmitError(null);

        try {
            const tier = getTierConfig(selectedTier);
            const amount = tier.price;
            const tempMembershipId = `SAILPASS-${Date.now()}`;

            if (amount === 0) {
                setIsProcessingPayment(true);
                let currentUserId = user?.id ?? null;
                if (!currentUserId) {
                    const { data: { session } } = await supabase.auth.getSession();
                    currentUserId = session?.user?.id ?? null;
                }

                // Prepare guest data if guest
                const guestData = isGuest ? {
                    password: formData.password,
                    primaryName: formData.primaryName.trim(),
                    primaryEmail: formData.primaryEmail.trim().toLowerCase(),
                    primaryPhone: formData.primaryPhone.trim(),
                    primaryDob: formData.primaryDob,
                    spouseName: formData.spouseName.trim(),
                    children: formData.children,
                    referralCode: formData.referralCode.trim(),
                    addressLine1: formData.addressLine1.trim(),
                    addressLine2: formData.addressLine2.trim(),
                    city: formData.city.trim(),
                    state: formData.state.trim(),
                    country: formData.country.trim() || 'India',
                    postalCode: formData.postalCode.trim(),
                    emergencyContactName: formData.emergencyContactName.trim(),
                    emergencyContactPhone: formData.emergencyContactPhone.trim(),
                    emergencyContactRelation: formData.emergencyContactRelation.trim(),
                } : null;

                if (isGuest && guestData) {
                    const spouse = guestData.spouseName?.trim()
                        ? { name: guestData.spouseName, dateOfBirth: '' }
                        : null;
                    const children = guestData.children
                        .filter(c => c.name.trim() && c.dob)
                        .map(c => ({ name: c.name, dateOfBirth: c.dob }));
                    const primaryMember = {
                        name: guestData.primaryName,
                        email: guestData.primaryEmail,
                        phone: guestData.primaryPhone,
                        dateOfBirth: guestData.primaryDob,
                    };

                    let membershipResult: Awaited<ReturnType<typeof sailpassService.createMembership>> | null = null;

                    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
                        email: guestData.primaryEmail,
                        password: guestData.password,
                    });

                    if (!signInError && signInData.session) {
                        membershipResult = await sailpassService.createMembership({
                            userId: signInData.session.user.id,
                            tier: selectedTier,
                            primaryMember,
                            spouse,
                            children,
                            paymentId: 'FREE_SIGNATURE_' + Date.now(),
                            amountPaid: 0,
                            currency: 'INR',
                            referralCode: guestData.referralCode || null,
                        }, supabase);

                        if (!membershipResult.error && membershipResult.data) {
                            await paymentService.createSailPassPaymentRecord({
                                membershipId: membershipResult.data.id,
                                amount: 0,
                                currency: 'INR',
                                providerOrderId: 'FREE_ORDER_' + Date.now(),
                                providerPaymentId: 'FREE_SIGNATURE_' + Date.now(),
                                providerSignature: 'FREE_SIG_' + Date.now(),
                                status: 'captured',
                                method: 'complimentary'
                            });
                        }
                    } else {
                        membershipResult = await sailpassService.createFreeMembershipForGuest({
                            password: guestData.password,
                            tier: selectedTier,
                            primaryMember,
                            spouse,
                            children,
                        });

                        if (!membershipResult.error && membershipResult.data) {
                            await supabase.auth.signInWithPassword({
                                email: guestData.primaryEmail,
                                password: guestData.password,
                            });
                        }
                    }

                    if (membershipResult.error || !membershipResult.data) {
                        throw new Error(membershipResult.error || 'Failed to create complimentary membership.');
                    }

                    clearProcessingState();
                    await refreshSession();
                    const welcomeName = membershipResult.data.primaryMember?.name?.trim() || guestData.primaryName?.trim() || '';
                    if (welcomeName) {
                        sessionStorage.setItem('sailpass_welcome_name', welcomeName);
                    }
                    navigate(`/sailpass/welcome?tier=${selectedTier}&membership_id=${membershipResult.data.id}&payment_id=free${welcomeName ? '&name=' + encodeURIComponent(welcomeName) : ''}`, { replace: true });
                    return;
                }

                if (!currentUserId) {
                    throw new Error('Please log in again and retry.');
                }

                const spouse = formData.spouseName.trim() && formData.spouseName !== formData.primaryName
                    ? { name: formData.spouseName, dateOfBirth: '' }
                    : null;

                const children = formData.children
                    .filter(child => child.name.trim() && child.dob)
                    .map(child => ({ name: child.name, dateOfBirth: child.dob }));

                const membershipResult = await sailpassService.createMembership({
                    userId: currentUserId,
                    tier: selectedTier,
                    primaryMember: {
                        name: formData.primaryName,
                        email: formData.primaryEmail,
                        phone: formData.primaryPhone,
                        dateOfBirth: formData.primaryDob,
                    },
                    spouse,
                    children,
                    paymentId: 'FREE_SIGNATURE_' + Date.now(),
                    amountPaid: 0,
                    currency: 'INR',
                    referralCode: formData.referralCode.trim() || null,
                }, undefined);

                if (membershipResult.error || !membershipResult.data) {
                    throw new Error(membershipResult.error || 'Failed to create complimentary membership.');
                }

                await paymentService.createSailPassPaymentRecord({
                    membershipId: membershipResult.data.id,
                    amount: 0,
                    currency: 'INR',
                    providerOrderId: 'FREE_ORDER_' + Date.now(),
                    providerPaymentId: 'FREE_SIGNATURE_' + Date.now(),
                    providerSignature: 'FREE_SIG_' + Date.now(),
                    status: 'captured',
                    method: 'complimentary'
                });

                clearProcessingState();
                await refreshSession();
                const welcomeNameLoggedIn = membershipResult.data.primaryMember?.name?.trim() || formData.primaryName?.trim() || '';
                if (welcomeNameLoggedIn) {
                    sessionStorage.setItem('sailpass_welcome_name', welcomeNameLoggedIn);
                }
                navigate(`/sailpass/welcome?tier=${selectedTier}&membership_id=${membershipResult.data.id}&payment_id=free${welcomeNameLoggedIn ? '&name=' + encodeURIComponent(welcomeNameLoggedIn) : ''}`, { replace: true });
                return;
            }

            if (!razorpayReady || !isRazorpayReady() || !(window as any).Razorpay) {
                const loaded = await loadRazorpay();
                if (!loaded) {
                    throw new Error('Payment system is still loading. Please wait a moment and try again.');
                }
                setRazorpayReady(true);
            }

            let orderData: { id: string; amount: number; currency: string };
            let orderError: any;

            if (isGuest) {
                // Store guest form data for after payment (create account + profile + membership)
                guestFormRef.current = {
                    password: formData.password,
                    primaryName: formData.primaryName.trim(),
                    primaryEmail: formData.primaryEmail.trim().toLowerCase(),
                    primaryPhone: formData.primaryPhone.trim(),
                    primaryDob: formData.primaryDob,
                    spouseName: formData.spouseName.trim(),
                    children: formData.children,
                    referralCode: formData.referralCode.trim(),
                    addressLine1: formData.addressLine1.trim(),
                    addressLine2: formData.addressLine2.trim(),
                    city: formData.city.trim(),
                    state: formData.state.trim(),
                    country: formData.country.trim() || 'India',
                    postalCode: formData.postalCode.trim(),
                    emergencyContactName: formData.emergencyContactName.trim(),
                    emergencyContactPhone: formData.emergencyContactPhone.trim(),
                    emergencyContactRelation: formData.emergencyContactRelation.trim(),
                };
                const result = await paymentService.createSailPassOrderGuest(tempMembershipId, amount);
                orderData = result.data!;
                orderError = result.error;
                // User is created only after payment succeeds (in payment handler). No sign-up before payment.
            } else {
                const { data } = await supabase.auth.getSession();
                if (!data?.session) {
                    throw new Error('Your session has expired. Please log in again.');
                }
                const result = await paymentService.createSailPassOrder(tempMembershipId, amount);
                orderData = result.data!;
                orderError = result.error;
            }

            if (orderError || !orderData) {
                throw new Error(
                    orderError?.message ||
                    (isGuest ? 'Payment could not be started. Please try again or contact support.' : 'Failed to initiate payment. Please try again.')
                );
            }

            if (!orderData.id || orderData.amount == null) {
                throw new Error('Invalid payment order. Please try again.');
            }

            setIsProcessingPayment(true);
            startProcessingSafetyTimeout();

            // Prepare family members data
            const spouse = formData.spouseName.trim() && formData.spouseName !== formData.primaryName
                ? { name: formData.spouseName, dateOfBirth: '' } // You may want to add DOB field for spouse
                : null;

            const children = formData.children
                .filter(child => child.name.trim() && child.dob)
                .map(child => ({ name: child.name, dateOfBirth: child.dob }));

            // Initialize Razorpay checkout
            const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
            if (!razorpayKeyId) {
                throw new Error('Razorpay key is not configured. Please set VITE_RAZORPAY_KEY_ID in environment variables.');
            }

            const options = {
                key: razorpayKeyId,
                amount: orderData.amount,
                currency: orderData.currency as string,
                name: "CrossIndia Cruises",
                description: `SailPass ${tier.displayName} Membership`,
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
                handler: async (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) => {
                    console.log("✅ Payment Successful:", response);

                    try {
                        setIsProcessingPayment(true);

                        let currentUserId = user?.id ?? null;
                        if (!currentUserId) {
                            const { data: { session } } = await supabase.auth.getSession();
                            currentUserId = session?.user?.id ?? null;
                        }
                        const guestData = guestFormRef.current;

                        // Guest: sign up, then create membership via Edge Function
                        if (guestData) {
                            const guestMembershipPayload = {
                                userId: null, // Edge Function will create the user
                                password: guestData.password, // Pass password to edge function
                                tier: selectedTier,
                                primaryMember: {
                                    name: guestData.primaryName,
                                    email: guestData.primaryEmail,
                                    phone: guestData.primaryPhone,
                                    dateOfBirth: guestData.primaryDob,
                                },
                                spouse: guestData.spouseName?.trim()
                                    ? { name: guestData.spouseName, dateOfBirth: '' }
                                    : null,
                                children: guestData.children.filter(c => c.name.trim() && c.dob).map(c => ({ name: c.name, dateOfBirth: c.dob })),
                                paymentId: response.razorpay_payment_id,
                                amountPaid: orderData.amount / 100,
                                currency: orderData.currency,
                            };

                            let membershipResult;
                            let attempts = 0;
                            let lastError = null;

                            while (attempts < 3) {
                                attempts++;

                                membershipResult = await sailpassService.createMembershipAfterPayment({
                                    ...guestMembershipPayload,
                                    razorpayPaymentId: response.razorpay_payment_id,
                                    razorpayOrderId: response.razorpay_order_id,
                                    razorpaySignature: response.razorpay_signature,
                                });

                                if (!membershipResult.error) break;

                                lastError = membershipResult.error;
                                await new Promise(res => setTimeout(res, 1500));
                            }

                            if (!membershipResult || membershipResult.error || !membershipResult.data) {
                                throw new Error(
                                    lastError || 'Failed to create membership after multiple attempts.'
                                );
                            }

                            // Log the user in now that their account exists and is confirmed
                            await supabase.auth.signInWithPassword({
                                email: guestData.primaryEmail,
                                password: guestData.password,
                            });

                            guestFormRef.current = null;
                            clearProcessingState();
                            await refreshSession();
                            const welcomeName = membershipResult.data.primaryMember?.name?.trim() || guestData.primaryName?.trim() || '';
                            if (welcomeName) {
                                sessionStorage.setItem('sailpass_welcome_name', welcomeName);
                            }
                            navigate(`/sailpass/welcome?tier=${selectedTier}&membership_id=${membershipResult.data.id}&payment_id=${response.razorpay_payment_id}${welcomeName ? '&name=' + encodeURIComponent(welcomeName) : ''}`, { replace: true });
                            return;
                        }

                        // Logged-in user: create membership via RLS (direct insert) and record payment
                        if (!currentUserId) {
                            throw new Error('Please log in again and retry. Payment ID: ' + response.razorpay_payment_id);
                        }

                        const membershipResult = await sailpassService.createMembership({
                            userId: currentUserId,
                            tier: selectedTier,
                            primaryMember: {
                                name: formData.primaryName,
                                email: formData.primaryEmail,
                                phone: formData.primaryPhone,
                                dateOfBirth: formData.primaryDob,
                            },
                            spouse,
                            children,
                            paymentId: response.razorpay_payment_id,
                            amountPaid: amount,
                            currency: 'INR',
                            referralCode: formData.referralCode.trim() || null,
                        }, undefined);

                        if (membershipResult.error || !membershipResult.data) {
                            throw new Error(membershipResult.error || 'Failed to create membership. Please contact support with Payment ID: ' + response.razorpay_payment_id);
                        }

                        await paymentService.createSailPassPaymentRecord({
                            membershipId: membershipResult.data.id,
                            amount: orderData.amount / 100,
                            currency: orderData.currency,
                            providerOrderId: response.razorpay_order_id,
                            providerPaymentId: response.razorpay_payment_id,
                            providerSignature: response.razorpay_signature,
                            status: 'captured',
                            method: 'razorpay'
                        });

                        clearProcessingState();
                        await refreshSession();
                        const welcomeNameLoggedIn = membershipResult.data.primaryMember?.name?.trim() || formData.primaryName?.trim() || '';
                        if (welcomeNameLoggedIn) {
                            sessionStorage.setItem('sailpass_welcome_name', welcomeNameLoggedIn);
                        }
                        navigate(`/sailpass/welcome?tier=${selectedTier}&membership_id=${membershipResult.data.id}&payment_id=${response.razorpay_payment_id}${welcomeNameLoggedIn ? '&name=' + encodeURIComponent(welcomeNameLoggedIn) : ''}`, { replace: true });
                    } catch (error: unknown) {
                        console.error('❌ Post-payment error:', error);
                        const errorMessage = error instanceof Error ? error.message : 'Payment successful but something went wrong.';
                        const withPaymentId = errorMessage.includes('Payment ID:') ? errorMessage : `${errorMessage} Save your Payment ID for support: ${response.razorpay_payment_id}`;
                        setSubmitError(withPaymentId);
                    } finally {
                        clearProcessingState();
                    }
                },
                prefill: {
                    name: formData.primaryName,
                    email: formData.primaryEmail,
                    contact: formData.primaryPhone,
                },
                theme: {
                    color: "#0f766e",
                },
                modal: {
                    ondismiss: () => {
                        clearProcessingState();
                    }
                }
            };

            const razorpay = new (window as any).Razorpay(options);
            razorpay.open();

        } catch (error: unknown) {
            console.error('Payment initiation error:', error);
            clearProcessingState();
            const errorMessage = error instanceof Error ? error.message : 'Failed to initiate payment. Please try again.';
            setSubmitError(errorMessage);
        }
    };

    const handleInputChange = (field: string, value: any) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };

    // Show loading state while checking authentication
    if (authLoading) {
        return (
            <div className="sailpass-register-page">
                <SEO title="SailPass Membership – Join India's Premier Cruise Club" description="Enroll in SailPass and unlock exclusive cruise discounts, priority access, reward points, and curated maritime experiences across India." image="/sailpass.png" url="/sailpass/register" />
                <TopBar />
                <Navbar />
                <div style={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    minHeight: '60vh',
                    flexDirection: 'column',
                    gap: '20px'
                }}>
                    <Loader2 size={48} className="animate-spin" style={{ color: '#0f766e' }} />
                    <p style={{ color: '#64748b' }}>Loading...</p>
                </div>
                <Footer />
            </div>
        );
    }

    return (
        <div className="sailpass-register-page">
            <SEO title="SailPass Membership – Join India's Premier Cruise Club" description="Enroll in SailPass and unlock exclusive cruise discounts, priority access, reward points, and curated maritime experiences across India." image="/sailpass.png" url="/sailpass/register" />
            <TopBar />
            <Navbar />

            {/* Header Section */}
            <section className="reg-top-section">
                <div className="sailpass-container">
                    <span className="reg-luxury-label">The Sovereign Discovery</span>
                    <h1 className="reg-main-title">Enroll in SailPass {tier.displayName}</h1>

                    <div className="reg-step-indicator">
                        <div className="step-item active">
                            <div className="step-number">01</div>
                            <span className="step-label">Enrollment</span>
                        </div>
                        {selectedTier !== 'signature' && (
                            <div className="step-item">
                                <div className="step-number">02</div>
                                <span className="step-label">Payment</span>
                            </div>
                        )}
                        <div className="step-item">
                            <div className="step-number">{selectedTier === 'signature' ? '02' : '03'}</div>
                            <span className="step-label">Welcome</span>
                        </div>
                    </div>
                </div>
            </section>

            <div className="reg-content-grid">
                {/* Left Side: Selected Tier Summary Card */}
                <aside className="reg-summary-sticky">
                    <div className="member-card-preview-v2">
                        <div className={`membership-card-visual-v2 tier-${selectedTier}`}>
                            <div className="card-visual-inner-v2">
                                <div className="card-visual-overlay-v2"></div>
                                <div className="card-visual-top-v2">
                                    <div className="card-chip-v2"></div>
                                    <Anchor className="card-logo-icon-v2" size={24} />
                                </div>
                                <div className="card-visual-middle-v2">
                                    <h3 className="card-visual-tier-name-v2">{tier.displayName}</h3>
                                </div>
                                <div className="card-visual-bottom-v2">
                                    <div className="card-member-info-v2">
                                        <span className="info-label-v2">MEMBERSHIP</span>
                                        <span className="info-value-v2">{formData.primaryName.toUpperCase() || 'SAILPASS MEMBER'}</span>
                                    </div>
                                    <div className="card-price-info-v2">
                                        <span className="info-label-v2">ANNUAL FEE</span>
                                        <span className="info-value-v2">{formatPrice(tier.price)}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="premium-receipt-card">
                        <div className="receipt-tier-badge">{tier.displayName} Program</div>

                        <div className="register-benefits-summary">
                            {selectedTier === 'signature' ? (
                                <>
                                    <div className="v5-benefit-item-mini">
                                        <Check size={14} className="benefit-check" />
                                        <span><strong>5X Nautical Miles</strong> Reward Points on 1st 2 bookings.</span>
                                    </div>
                                    <div className="v5-benefit-item-mini">
                                        <Check size={14} className="benefit-check" />
                                        <span>Offers across the SailPass Signature Listings</span>
                                    </div>
                                    <div className="v5-benefit-item-mini">
                                        <Check size={14} className="benefit-check" />
                                        <span>Dedicated Customer Support</span>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div className="v5-benefit-item-mini">
                                        <Check size={14} className="benefit-check" />
                                        <span><strong>{tier.cruiseDiscount}% OFF</strong> × {tier.cruiseDiscountCount} bookings</span>
                                    </div>
                                    <div className="v5-benefit-item-mini">
                                        <Check size={14} className="benefit-check" />
                                        <span>{tier.coverage} Covered</span>
                                    </div>
                                    <div className="v5-benefit-item-mini">
                                        <Check size={14} className="benefit-check" />
                                        <span>12-Month Validity</span>
                                    </div>
                                    {tier.cabinUpgrade && (
                                        <div className="v5-benefit-item-mini">
                                            <Check size={14} className="benefit-check" />
                                            <span>Priority Cabin Upgrade</span>
                                        </div>
                                    )}
                                    {tier.earlyAccessHours > 0 && (
                                        <div className="v5-benefit-item-mini">
                                            <Check size={14} className="benefit-check" />
                                            <span>{tier.earlyAccessHours >= 120 ? '5 Days' : `${tier.earlyAccessHours} Hours`} Priority Access</span>
                                        </div>
                                    )}
                                    {tier.relationshipManager && (
                                        <div className="v5-benefit-item-mini">
                                            <Check size={14} className="benefit-check" />
                                            <span>Dedicated Relationship Manager</span>
                                        </div>
                                    )}
                                </>
                            )}
                        </div>

                        <div className="receipt-membership-info">
                            <h3>{formatPrice(tier.price)}/year</h3>
                            <p>Premium maritime status for 12 months.</p>
                        </div>
                    </div>

                    {selectedTier === 'signature' && (
                        <div className="signature-experience-card">
                            <div className="signature-card-header">
                                <h3 className="signature-exp-title">Experience Highlights</h3>
                                <div className="signature-price-badge">Free / Complimentary</div>
                            </div>

                            <div className="signature-highlight-box">
                                <div className="highlight-off-label">WELCOME OFFER</div>
                                <p className="highlight-text">
                                    500 NM Reward Instant Credit<br />
                                    Welcome Gift Hamper
                                </p>
                            </div>

                            <div className="signature-benefits-row">
                                <div className="sig-benefit-tag">Benefits up to 10,000/-</div>
                                <div className="sig-benefit-tag">10+ Boat Tours & Attractions</div>
                            </div>

                            <div className="signature-perks-list">
                                <div className="sig-perk-item">
                                    <Check size={16} />
                                    <span>Assured Reward Points through all Signature tour experiences</span>
                                </div>
                                <div className="sig-perk-item">
                                    <ShieldCheck size={16} />
                                    <span>Priority Customer Support</span>
                                </div>
                            </div>

                            <div className="signature-tour-list-container">
                                <h4>SailPass Membership Benefits</h4>
                                <div className="signature-benefits-accordion">
                                    {signatureMembershipBenefits.map((benefit) => {
                                        const isOpen = openBenefitId === benefit.id;
                                        return (
                                            <div
                                                key={benefit.id}
                                                className={`sig-benefit-accordion-item${isOpen ? ' open' : ''}`}
                                            >
                                                <button
                                                    type="button"
                                                    className="sig-benefit-accordion-trigger"
                                                    onClick={() => setOpenBenefitId(isOpen ? null : benefit.id)}
                                                    aria-expanded={isOpen}
                                                >
                                                    <span>{benefit.title}</span>
                                                    <ChevronDown size={16} className="sig-benefit-chevron" />
                                                </button>
                                                {isOpen && (
                                                    <div className="sig-benefit-accordion-panel">
                                                        {benefit.intro && (
                                                            <p className="sig-benefit-intro">{benefit.intro}</p>
                                                        )}
                                                        <ul className="sig-benefit-list">
                                                            {benefit.items.map((item) => (
                                                                <li key={item}>{item}</li>
                                                            ))}
                                                        </ul>
                                                        {benefit.footer && (
                                                            <p className="sig-benefit-footer">{benefit.footer}</p>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    )}

                    {selectedTier === 'privilege' && (
                        <div className="signature-experience-card tier-privilege-highlights">
                            <div className="signature-card-header">
                                <h3 className="signature-exp-title">Experience Highlights</h3>
                                <div className="signature-price-badge privilege-gold">₹ 9,999/- p.a.</div>
                            </div>

                            <div className="signature-highlight-box privilege-highlight">
                                <div className="highlight-off-label">ULTIMATE VALUE</div>
                                <p className="highlight-text">Includes <strong>All Signature Offers</strong> + Expanded Pan-India Access</p>
                            </div>

                            <div className="signature-benefits-row">
                                <div className="sig-benefit-tag">Benefits up to 50,000/-</div>
                                <div className="sig-benefit-tag">50+ Pan-India Attractions</div>
                            </div>

                            <div className="signature-perks-list">
                                <div className="sig-perk-item">
                                    <Check size={16} />
                                    <span>Dedicated Customer Support</span>
                                </div>
                                <div className="sig-perk-item">
                                    <ShieldCheck size={16} />
                                    <span>Exclusive Yacht & Cruise Access</span>
                                </div>
                            </div>

                            <div className="signature-tour-list-container">
                                <h4>Premium Destinations & Activities</h4>
                                <div className="signature-tours-grid">
                                    {[
                                        { loc: "Andamans", items: ["Tour packages", "Activities", "Scuba diving", "Snorkeling", "Sea walking"] },
                                        { loc: "Kerala Backwaters", items: ["Houseboat Safaris"] },
                                        { loc: "Goa", items: ["Activities", "Jet Ski", "Water sports", "Yacht Charters"] },
                                        { loc: "Mumbai", items: ["Yacht Charters"] }
                                    ].map((dest, idx) => (
                                        <div key={idx} className="privilege-dest-group">
                                            <div className="dest-header">
                                                <Anchor size={12} />
                                                <span>{dest.loc}</span>
                                            </div>
                                            <div className="dest-items">
                                                {dest.items.map((item, i) => (
                                                    <span key={i} className="dest-sub-item">{item}</span>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <p className="signature-disclaimer">
                                *Applicable for PAN India attractions and premium maritime experiences.
                            </p>
                        </div>
                    )}

                    {selectedTier === 'elite' && (
                        <div className="signature-experience-card tier-elite-highlights">
                            <div className="signature-card-header">
                                <h3 className="signature-exp-title">Experience Highlights</h3>
                                <div className="signature-price-badge elite-black">₹ 24,999/- p.a.</div>
                            </div>

                            <div className="signature-highlight-box elite-highlight">
                                <div className="highlight-off-label">GLOBAL ACCESS & SUPREME VALUE</div>
                                <p className="highlight-text">Includes <strong>All Signature & Privilege Offers</strong> + International Cruises and Tours</p>
                            </div>

                            <div className="signature-benefits-row">
                                <div className="sig-benefit-tag">Benefits up to 1,00,000/-</div>
                                <div className="sig-benefit-tag">Worldwide Priority Access</div>
                            </div>

                            <div className="signature-perks-list">
                                <div className="sig-perk-item">
                                    <Check size={16} />
                                    <span>Dedicated Relationship Manager</span>
                                </div>
                                <div className="sig-perk-item">
                                    <ShieldCheck size={16} />
                                    <span>Complimentary Cabin Upgrades</span>
                                </div>
                                <div className="sig-perk-item">
                                    <Anchor size={16} />
                                    <span>5-Day Early Access to Global Inventory</span>
                                </div>
                            </div>

                            <div className="signature-tour-list-container">
                                <h4>Premium Elite Privileges</h4>
                                <div className="signature-tours-grid">
                                    {[
                                        "International Cruise Bookings",
                                        "Luxury Yacht Expeditions",
                                        "Private Island Excursions",
                                        "Bespoke Itinerary Planning",
                                        "VIP Port Transfers",
                                        "Priority Celebration Services",
                                        "Global Concierge Support"
                                    ].map((tour, idx) => (
                                        <div key={idx} className="sig-tour-item elite-tour-item">
                                            <Anchor size={12} />
                                            <span>{tour}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <p className="signature-disclaimer">
                                *Benefits applicable worldwide across all affiliated international cruise lines.
                            </p>
                        </div>
                    )}

                    {/* {selectedTier === 'privilege' && (
                        <p className="receipt-pan-india-below">Applicable for PAN India</p>
                    )} */}
                </aside>

                {/* Right Side: Registration Form */}
                <form className="reg-form-card" onSubmit={handleSubmit}>
                    <div className="reg-section-v3" style={{ marginBottom: '60px' }}>
                        <div className="section-head-v3">
                            <h2>Enrollment Details</h2>
                            <p>Kindly provide your legal details for membership verification.</p>
                        </div>

                        <div className="form-row-v3">
                            <div className="input-wrap-v3">
                                <label>Selected Tier</label>
                                <select
                                    className="input-field-v3"
                                    value={selectedTier}
                                    onChange={(e) => setSelectedTier(e.target.value as SailPassTier)}
                                    style={{ width: '100%', padding: '15px 0' }}
                                >
                                    {Object.values(sailPassTiers).map(t => (
                                        <option key={t.name} value={t.name}>{t.displayName}</option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div className="form-row-v3" style={{ marginTop: '20px' }}>
                            <div className="input-wrap-v3">
                                <label>Your Name</label>
                                <input
                                    type="text"
                                    className="input-field-v3"
                                    placeholder="e.g. SailPass Member"
                                    value={formData.primaryName}
                                    onChange={(e) => handleInputChange('primaryName', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-wrap-v3">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    className="input-field-v3"
                                    placeholder="rahul.kapoor@gmail.com"
                                    value={formData.primaryEmail}
                                    onChange={(e) => handleInputChange('primaryEmail', e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="form-row-v3">
                            <div className="input-wrap-v3">
                                <label>Phone / WhatsApp</label>
                                <input
                                    type="tel"
                                    className="input-field-v3"
                                    placeholder="+91 98765 43210"
                                    value={formData.primaryPhone}
                                    onChange={(e) => handleInputChange('primaryPhone', e.target.value)}
                                    required
                                />
                            </div>
                            <div className="input-wrap-v3">
                                <label>Date of Birth</label>
                                <input
                                    type="date"
                                    className="input-field-v3"
                                    value={formData.primaryDob}
                                    onChange={(e) => handleInputChange('primaryDob', e.target.value)}
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    {isGuest && (
                        <>
                            <div className="reg-section-v3" style={{ marginBottom: '40px' }}>
                                <div className="section-head-v3">
                                    <h2>Create your account</h2>
                                    <p>Set a password to access your account and SailPass after payment.</p>
                                </div>
                                <div className="form-row-v3">
                                    <div className="input-wrap-v3">
                                        <label>Password</label>
                                        <div style={{ position: 'relative' }}>
                                            <input
                                                type={showPassword ? 'text' : 'password'}
                                                className="input-field-v3"
                                                placeholder="Min 6 chars, include upper, lower, number, special"
                                                value={formData.password}
                                                onChange={(e) => handleInputChange('password', e.target.value)}
                                                required={isGuest}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}
                                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                            >
                                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                            </button>
                                        </div>
                                    </div>
                                    <div className="input-wrap-v3">
                                        <label>Confirm password</label>
                                        <input
                                            type={showPassword ? 'text' : 'password'}
                                            className="input-field-v3"
                                            placeholder="Re-enter password"
                                            value={formData.confirmPassword}
                                            onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                                            required={isGuest}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="reg-section-v3" style={{ marginBottom: '60px' }}>
                                <div className="section-head-v3">
                                    <h2>Profile & address</h2>
                                    <p>Optional. You can update these later in your account.</p>
                                </div>
                                <div className="form-row-v3">
                                    <div className="input-wrap-v3">
                                        <label>Address line 1</label>
                                        <input
                                            type="text"
                                            className="input-field-v3"
                                            placeholder="Street, building"
                                            value={formData.addressLine1}
                                            onChange={(e) => handleInputChange('addressLine1', e.target.value)}
                                        />
                                    </div>
                                    <div className="input-wrap-v3">
                                        <label>Address line 2</label>
                                        <input
                                            type="text"
                                            className="input-field-v3"
                                            placeholder="Landmark, optional"
                                            value={formData.addressLine2}
                                            onChange={(e) => handleInputChange('addressLine2', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="form-row-v3">
                                    <div className="input-wrap-v3">
                                        <label>City</label>
                                        <input
                                            type="text"
                                            className="input-field-v3"
                                            placeholder="City"
                                            value={formData.city}
                                            onChange={(e) => handleInputChange('city', e.target.value)}
                                        />
                                    </div>
                                    <div className="input-wrap-v3">
                                        <label>State</label>
                                        <input
                                            type="text"
                                            className="input-field-v3"
                                            placeholder="State"
                                            value={formData.state}
                                            onChange={(e) => handleInputChange('state', e.target.value)}
                                        />
                                    </div>
                                </div>
                                <div className="form-row-v3">
                                    <div className="input-wrap-v3">
                                        <label>Country</label>
                                        <input
                                            type="text"
                                            className="input-field-v3"
                                            placeholder="India"
                                            value={formData.country}
                                            onChange={(e) => handleInputChange('country', e.target.value)}
                                        />
                                    </div>
                                    <div className="input-wrap-v3">
                                        <label>Postal code</label>
                                        <input
                                            type="text"
                                            className="input-field-v3"
                                            placeholder="PIN / ZIP"
                                            value={formData.postalCode}
                                            onChange={(e) => handleInputChange('postalCode', e.target.value)}
                                        />
                                    </div>
                                </div>

                            </div>
                        </>
                    )}

                    <div className="reg-section-v3">
                        <div className="section-head-v3">
                            <h2>Discovery</h2>
                        </div>
                        <div className="input-wrap-v3">
                            <label>How did you get to know about Crossindia SailPass?</label>
                            <select
                                className="input-field-v3"
                                value={formData.referralCode}
                                onChange={(e) => handleInputChange('referralCode', e.target.value)}
                                style={{ width: '100%', padding: '15px 0' }}
                            >
                                <option value="" disabled>Select an option (Optional)</option>
                                <option value="Friend/Family">Friend or Family</option>
                                <option value="Google">Google Search</option>
                                <option value="Facebook/Instagram">Facebook / Instagram</option>
                                <option value="WhatsApp">WhatsApp</option>
                                <option value="Media/News">Media / News</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="custom-toggle-v3 custom-toggle-terms" onClick={() => handleInputChange('agreeToTerms', !formData.agreeToTerms)}>
                        <input type="checkbox" checked={formData.agreeToTerms} readOnly />
                        <span className="custom-toggle-terms-label">
                            I agree to SailPass{' '}
                            <a href="/sailpass/terms" target="_blank" rel="noopener noreferrer" onClick={(e) => e.stopPropagation()} className="sailpass-terms-link">
                                Terms & Conditions
                            </a>
                        </span>
                    </div>

                    {/* Order Summary Block */}
                    <div className="order-summary-v3" style={{ marginTop: '80px', padding: '40px', background: '#f8fafc', borderRadius: '4px', border: '1px solid #f1f1f1' }}>
                        <h3 className="section-head-v3-title" style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '2px', textTransform: 'uppercase', marginBottom: '25px', color: '#94a3b8' }}>Order Summary</h3>

                        <div style={{ marginBottom: '35px' }}>
                            <p style={{ fontSize: '1.1rem', color: '#0f172a', fontWeight: 600, marginBottom: '10px' }}>
                                SailPass {tier.displayName} Membership
                            </p>
                            <div style={{ display: 'grid', gap: '8px', color: '#64748b', fontSize: '0.95rem' }}>
                                <span>Validity: 12 months</span>
                                <span>Coverage: {formData.primaryName || 'SailPass Member'}</span>
                                <span style={{ fontSize: '1.5rem', color: '#0f172a', fontWeight: 700, marginTop: '15px' }}>Amount: {formatPrice(tier.price)}</span>
                            </div>
                        </div>

                        {submitError && (
                            <div style={{
                                marginTop: '20px',
                                padding: '15px',
                                background: '#fee2e2',
                                border: '1px solid #fecaca',
                                borderRadius: '4px',
                                color: '#991b1b',
                                fontSize: '0.9rem'
                            }}>
                                {submitError}
                            </div>
                        )}

                        <div className="form-submit-container" style={{ border: 'none', padding: 0 }}>
                            <button
                                type="submit"
                                className="secure-pay-btn secure-pay-btn-flex"
                                disabled={isSubmitting || isProcessingPayment || !formData.agreeToTerms}
                            >
                                {isProcessingPayment ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        {tier.price === 0 ? 'ACTIVATING MEMBERSHIP...' : 'PROCESSING PAYMENT...'}
                                    </>
                                ) : (
                                    <>
                                        <ShieldCheck size={20} />
                                        {isSubmitting ? 'SECURED — PROCESSING...' : (tier.price === 0 ? 'Activate Membership' : 'Proceed to Payment')}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </form>
            </div>

            <div style={{ height: '100px' }}></div>
            <Footer />
        </div>
    );
};

export default SailPassRegister;
