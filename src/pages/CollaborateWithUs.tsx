import React, { useState, useEffect } from "react";
import { TopBar, Navbar, Footer } from "../components";
import SEO from "../components/SEO";
import { motion } from "framer-motion";
import { Ship, Anchor, CheckCircle, Send, RefreshCw, Briefcase, FileText, ShieldCheck, AlertCircle } from "lucide-react";
import ReCAPTCHA from "react-google-recaptcha";
import { collaborationService } from "../services/collaborationService";
import "./CollaborateWithUs.css";

// Assets
import heroImg from "../assets/crossindiahero.avif";
import sketchShip from "../assets/sketchdesign/sketchship.png";
import ankorImg from "../assets/sketchdesign/ankorimage.png";

const CollaborateWithUs: React.FC = () => {
    const initialState = {
        companyName: '',
        operatorType: 'River',
        operatingRegions: '',
        contactName: '',
        designation: '',
        email: '',
        phone: '',
        vesselTypes: '',
        passengerCapacity: '',
        cruiseDurations: [] as string[],
        collaborationNature: [] as string[],
        proposal: '',
        customDuration: '',
        gstStatus: '',
        agreement: false
    };

    const [formData, setFormData] = useState(initialState);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [recaptchaToken, setRecaptchaToken] = useState<string | null>(null);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target as HTMLInputElement;

        if (type === 'checkbox' && (name === 'cruiseDurations' || name === 'collaborationNature')) {
            const checked = (e.target as HTMLInputElement).checked;
            setFormData(prev => ({
                ...prev,
                [name]: checked
                    ? [...(prev[name as keyof typeof initialState] as string[]), value]
                    : (prev[name as keyof typeof initialState] as string[]).filter(v => v !== value)
            }));
        } else if (type === 'checkbox' && name === 'agreement') {
            setFormData(prev => ({ ...prev, agreement: (e.target as HTMLInputElement).checked }));
        } else if (type === 'radio' && name === 'gstStatus') {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.agreement) {
            alert('Please agree to the terms and verification process.');
            return;
        }

        if (!recaptchaToken) {
            alert('Please complete the reCAPTCHA verification.');
            return;
        }

        setIsSubmitting(true);
        setSubmitStatus(null);
        setSubmitError(null);

        try {
            const result = await collaborationService.submit({
                company_name: formData.companyName,
                operator_type: formData.operatorType,
                operating_regions: formData.operatingRegions,
                contact_name: formData.contactName,
                designation: formData.designation,
                email: formData.email,
                phone: formData.phone,
                vessel_types: formData.vesselTypes,
                passenger_capacity: formData.passengerCapacity,
                cruise_durations: formData.cruiseDurations,
                custom_duration: formData.customDuration,
                collaboration_nature: formData.collaborationNature,
                proposal: formData.proposal,
                gst_status: formData.gstStatus,
                agreement: formData.agreement,
            });

            if (result.error) {
                setSubmitStatus("error");
                setSubmitError(result.error);
                console.error("Error submitting collaboration form:", result.error);
            } else {
                console.log('Collaboration Form Submitted:', result.data);
                setSubmitStatus("success");
                setFormData(initialState);
                setRecaptchaToken(null);
                setSubmitError(null);
            }
        } catch (error) {
            setSubmitStatus("error");
            const errorMessage = error instanceof Error ? error.message : 'Failed to submit form. Please try again.';
            setSubmitError(errorMessage);
            console.error("Error submitting collaboration form:", error);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="collaborate-root">
            <SEO
                title="Collaborate With Us - Cruise Operator Partnerships | CrossIndia Cruises"
                description="Partner with India's first verified cruise booking platform. List your cruises, reach travellers and get PNR-confirmed bookings. Sundarbans, Andaman, Kerala, Ganges and more."
                keywords="cruise operator partnership, collaborate with crossindia cruises, cruise operator registration, cruise listing platform, cruise business partnership, river cruise operator, coastal cruise operator, cruise operator opportunity, cruise operator collaboration, cruise operator network, cruise operator platform, cruise business growth, cruise operator india"
                url="/collaborate"
                breadcrumbs={[
                  { name: 'Home', url: '/' },
                  { name: 'Collaborate', url: '/collaborate' }
                ]}
                service={{
                  serviceType: 'Cruise Operator Partnership Service',
                  areaServed: 'India',
                  provider: 'CrossIndia Cruises'
                }}
            />
            <TopBar />
            <Navbar />

            <main className="collaborate-content">
                {/* Hero Section */}
                <section
                    className="collaborate-hero"
                    style={{ backgroundImage: `url(${heroImg})` }}
                >
                    <div className="collaborate-hero-overlay"></div>
                    <div className="collaborate-hero-text">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.8 }}
                        >
                            <span className="collaborate-pre-title">Business Partnerships</span>
                            <h1 className="collaborate-main-title">Collaborate With Us</h1>
                            <div className="collaborate-title-underline"></div>
                            <p className="collaborate-hero-description">
                                Partner with India's premier river cruise aggregator. We connect world-class operators with discerning travelers seeking extraordinary experiences on the water.
                            </p>
                        </motion.div>
                    </div>
                </section>

                <section className="collaborate-form-section">
                    <img src={sketchShip} alt="" className="collaborate-sketch-ship" />
                    <img src={ankorImg} alt="" className="collaborate-sketch-anchor" />

                    <div className="collaborate-container-stacked">
                        <motion.div
                            initial={{ opacity: 0, y: 30 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="collaborate-form-wrapper"
                        >
                            {submitStatus === "success" ? (
                                <div className="success-state">
                                    <div className="success-icon">
                                        <CheckCircle size={64} />
                                    </div>
                                    <h3>Application Submitted!</h3>
                                    <p>Thank you for your interest in collaborating with Crossindia Cruises. Our partnerships team will review your application and get back to you within 3-5 business days.</p>
                                    <button onClick={() => setSubmitStatus(null)} className="restart-btn">New Application</button>
                                </div>
                            ) : (
                                <form onSubmit={handleSubmit} className="collaborate-form">
                                    {submitStatus === "error" && submitError && (
                                        <div className="form-alert form-alert-error" style={{ marginBottom: '2rem', padding: '1rem', background: '#fee2e2', color: '#dc2626', borderRadius: '12px', textAlign: 'center' }}>
                                            <AlertCircle size={20} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                            <span><strong>Error:</strong> {submitError}</span>
                                        </div>
                                    )}
                                    {/* Section 1 */}
                                    <div className="form-group-header">
                                        <Briefcase size={20} />
                                        <span>1. Operator / Company Details</span>
                                    </div>
                                    <div className="form-grid">
                                        <div className="form-field">
                                            <label>Company / Operator Name *</label>
                                            <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} required placeholder="Legal entity name" />
                                        </div>
                                        <div className="form-field">
                                            <label>Type of Cruise / Tour Operator *</label>
                                            <select name="operatorType" value={formData.operatorType} onChange={handleChange}>
                                                <option value="River">River</option>
                                                <option value="Coastal">Coastal</option>
                                                <option value="Premium">Premium</option>
                                                <option value="Houseboat">Houseboat</option>
                                                <option value="Boat Tour">Boat Tour</option>
                                            </select>
                                        </div>
                                        <div className="form-field full-width">
                                            <label>Operating Region(s) *</label>
                                            <input type="text" name="operatingRegions" value={formData.operatingRegions} onChange={handleChange} required placeholder="e.g. Ganges, Sundarbans, Kerala Backwaters" />
                                        </div>
                                        <div className="form-field full-width">
                                            <label>Do you have a GST number? *</label>
                                            <div className="options-grid" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                                                <label className="option-item" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                                    <input 
                                                        type="radio" 
                                                        name="gstStatus" 
                                                        value="Yes" 
                                                        checked={formData.gstStatus === 'Yes'} 
                                                        onChange={handleChange} 
                                                        required 
                                                    />
                                                    <span>Yes</span>
                                                </label>
                                                <label className="option-item" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                                    <input 
                                                        type="radio" 
                                                        name="gstStatus" 
                                                        value="No" 
                                                        checked={formData.gstStatus === 'No'} 
                                                        onChange={handleChange} 
                                                        required 
                                                    />
                                                    <span>No</span>
                                                </label>
                                                <label className="option-item" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                                                    <input 
                                                        type="radio" 
                                                        name="gstStatus" 
                                                        value="Preparing for it" 
                                                        checked={formData.gstStatus === 'Preparing for it'} 
                                                        onChange={handleChange} 
                                                        required 
                                                    />
                                                    <span>Preparing for it</span>
                                                </label>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Section 2 */}
                                    <div className="form-group-header">
                                        <FileText size={20} />
                                        <span>2. Contact Information</span>
                                    </div>
                                    <div className="form-grid">
                                        <div className="form-field">
                                            <label>Contact Person Name *</label>
                                            <input type="text" name="contactName" value={formData.contactName} onChange={handleChange} required placeholder="Full Name" />
                                        </div>
                                        <div className="form-field">
                                            <label>Designation *</label>
                                            <input type="text" name="designation" value={formData.designation} onChange={handleChange} required placeholder="e.g. CEO, Director of Sales" />
                                        </div>
                                        <div className="form-field">
                                            <label>Email Address *</label>
                                            <input type="email" name="email" value={formData.email} onChange={handleChange} required placeholder="official@company.com" />
                                        </div>
                                        <div className="form-field">
                                            <label>Phone / WhatsApp Number *</label>
                                            <input type="tel" name="phone" value={formData.phone} onChange={handleChange} required placeholder="+91 XXXXX XXXXX" />
                                        </div>
                                    </div>

                                    {/* Section 3 */}
                                    <div className="form-group-header">
                                        <Anchor size={20} />
                                        <span>3. Collaboration Interest</span>
                                    </div>
                                    <div className="form-field full-width">
                                        <div className="options-grid-vertical">
                                            {[
                                                { id: 'List cruises on platform', label: 'List cruises on our booking platform' },
                                                { id: 'Charter partnership', label: 'Exclusive charter partnership' },
                                                { id: 'Co-branded experiences', label: 'Co-branded premium experiences' }
                                            ].map(item => (
                                                <label key={item.id} className="option-item">
                                                    <input type="checkbox" name="collaborationNature" value={item.id} checked={formData.collaborationNature.includes(item.id)} onChange={handleChange} />
                                                    <span>{item.label}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Section 4 */}
                                    <div className="form-group-header">
                                        <Ship size={20} />
                                        <span>4. Cruise / Boat Operations</span>
                                    </div>
                                    <div className="form-grid">
                                        <div className="form-field">
                                            <label>Type of Vessel(s) Operated *</label>
                                            <input type="text" name="vesselTypes" value={formData.vesselTypes} onChange={handleChange} required placeholder="e.g. Premium Catamaran, River Cruiser" />
                                        </div>
                                        <div className="form-field">
                                            <label>Passenger Capacity *</label>
                                            <input type="text" name="passengerCapacity" value={formData.passengerCapacity} onChange={handleChange} required placeholder="e.g. 20-50 Pax" />
                                        </div>
                                        <div className="form-field full-width">
                                            <label>Cruise Duration Offered</label>
                                            <div className="options-grid">
                                                {['Short', 'Half-day', 'Full-day', 'Multi-day', 'Custom'].map(d => (
                                                    <label key={d} className="option-item">
                                                        <input type="checkbox" name="cruiseDurations" value={d} checked={formData.cruiseDurations.includes(d)} onChange={handleChange} />
                                                        <span>{d}</span>
                                                    </label>
                                                ))}
                                            </div>

                                            {formData.cruiseDurations.includes('Custom') && (
                                                <motion.div
                                                    initial={{ opacity: 0, height: 0 }}
                                                    animate={{ opacity: 1, height: 'auto' }}
                                                    className="form-field full-width"
                                                    style={{ marginTop: '1.5rem' }}
                                                >
                                                    <label>Specify Custom Duration(s) *</label>
                                                    <input
                                                        type="text"
                                                        name="customDuration"
                                                        value={formData.customDuration}
                                                        onChange={handleChange}
                                                        required
                                                        placeholder="e.g. 2 hours, Weekend specials, etc."
                                                    />
                                                </motion.div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Section 5 */}
                                    <div className="form-group-header">
                                        <FileText size={20} />
                                        <span>5. Additional Message</span>
                                    </div>
                                    <div className="form-field full-width">
                                        <textarea
                                            name="proposal"
                                            value={formData.proposal}
                                            onChange={handleChange}
                                            placeholder="Tell us more about your tours and proposal..."
                                            rows={5}
                                        />
                                    </div>

                                    <div className="consent-box">
                                        <label className="option-item">
                                            <input type="checkbox" name="agreement" checked={formData.agreement} onChange={handleChange} required />
                                            <span>I agree to the terms and verification process for professional partnerships.</span>
                                        </label>
                                    </div>

                                    <div className="form-field full-width" style={{ marginTop: '1rem', marginBottom: '1rem', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                        <ReCAPTCHA
                                            sitekey="6LcCgmMsAAAAACpeUc8Cr2aCQOYizIEM783VS-C3" // TODO: Replace with your actual site key
                                            onChange={(token) => setRecaptchaToken(token)}
                                        />
                                    </div>

                                    <button type="submit" className="collaborate-submit-btn" disabled={isSubmitting || !formData.agreement || !recaptchaToken}>
                                        {isSubmitting ? <RefreshCw className="spinning" /> : <Send size={20} />}
                                        {isSubmitting ? 'Submitting Application...' : 'Send Application'}
                                    </button>
                                </form>
                            )}
                        </motion.div>

                        <div className="collaborate-intro-full">
                            <motion.div
                                initial={{ opacity: 0, y: 30 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                className="collaborate-info-card"
                            >
                                <h2>Why Partner With Us?</h2>
                                <p>We connect travelers with verified operators to make India's waterways accessible through reliable, curated experiences.</p>

                                <div className="benefit-pills">
                                    <div className="benefit-pill">
                                        <ShieldCheck size={16} />
                                        <span>Verified Excellence</span>
                                    </div>
                                    <div className="benefit-pill">
                                        <RefreshCw size={16} />
                                        <span>Reliable Network</span>
                                    </div>
                                </div>

                                <ul className="benefits-list">
                                    <motion.li initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}><CheckCircle size={16} /> <strong>Cultural Integrity:</strong> Promoting riverbank heritage.</motion.li>
                                    <motion.li initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}><CheckCircle size={16} /> <strong>Ecological Harmony:</strong> Minimal impact operations.</motion.li>
                                    <motion.li initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}><CheckCircle size={16} /> <strong>Safety & Quality:</strong> Rigorous operator audits.</motion.li>
                                    <motion.li initial={{ opacity: 0, x: -10 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}><CheckCircle size={16} /> <strong>Partner Reach:</strong> Domestic & global premium access.</motion.li>
                                </ul>

                                <div className="partner-steps">
                                    <div className="step-item">
                                        <div className="step-num">01</div>
                                        <p>Apply</p>
                                    </div>
                                    <div className="step-item">
                                        <div className="step-num">02</div>
                                        <p>Verify</p>
                                    </div>
                                    <div className="step-item">
                                        <div className="step-num">03</div>
                                        <p>Set Sail</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </section>
            </main>
            <div style={{ height: '100px' }}></div>
            <Footer />
        </div>
    );
};

export default CollaborateWithUs;
