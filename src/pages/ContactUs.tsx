import React, { useState, useEffect } from "react";
import { TopBar, Navbar, Footer } from "../components";
import SEO from "../components/SEO";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin, Send, RefreshCw } from "lucide-react";
import "./ContactUs.css";

// Assets
import heroImg from "../assets/crossindiahero.avif";
import sketchShip from "../assets/sketchdesign/sketchship.png";
import ankorImg from "../assets/sketchdesign/ankorimage.png";

interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const ContactUs: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<"success" | "error" | null>(
    null,
  );

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error when user starts typing
    if (errors[name as keyof FormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};

    if (!formData.name.trim()) {
      newErrors.name = "Name is required";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\D/g, ""))) {
      newErrors.phone = "Please enter a valid 10-digit phone number";
    }

    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required";
    }

    if (!formData.message.trim()) {
      newErrors.message = "Message is required";
    } else if (formData.message.trim().length < 10) {
      newErrors.message = "Message must be at least 10 characters long";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitStatus(null);

    // Simulate form submission (replace with actual API call)
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      // Here you would typically send the data to your backend
      console.log("Form submitted:", formData);

      setSubmitStatus("success");
      setFormData({
        name: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
      });

      // Reset success message after 5 seconds
      setTimeout(() => {
        setSubmitStatus(null);
      }, 5000);
    } catch (error) {
      setSubmitStatus("error");
      setTimeout(() => {
        setSubmitStatus(null);
      }, 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="contact-us-root">
      <SEO
        title="Contact CrossIndia Cruises | Phone, Email & Booking Support"
        description="Contact CrossIndia Cruises for cruise bookings, enquiries and support. Phone, email and contact form. Booking help for Sundarbans, Andaman, Kerala, Ganges, Brahmaputra and more. PNR confirmation, group bookings and customer care."
        keywords="contact crossindia cruises, crossindia cruises contact, crossindia cruises contact number, crossindia cruises email, crossindia cruises customer care, crossindia cruises phone, cruise booking inquiry, mumbai to goa cruise booking, goa cruise booking, kerala cruise booking, river cruise information, cruise customer service, cruise helpline, cruise booking support"
        url="/contact"
        image={heroImg}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Contact CrossIndia Cruises', url: '/contact' }
        ]}
        structuredData={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact CrossIndia Cruises",
          description:
            "Contact CrossIndia Cruises for booking enquiries, cruise information and customer support. Phone, email and contact form. Mumbai-Goa, Kerala, Ganges, Brahmaputra, Sundarbans, Andaman, Lakshadweep cruises.",
          url: "https://crossindiacruises.com/contact",
          mainEntity: {
            "@type": "TravelAgency",
            name: "CrossIndia Cruises",
            email: "info@crossindiacruises.com",
            url: "https://crossindiacruises.com",
            contactPoint: [
              {
                "@type": "ContactPoint",
                contactType: "Customer Service",
                email: "info@crossindiacruises.com",
                availableLanguage: ["English", "Hindi"],
                areaServed: "IN"
              },
              {
                "@type": "ContactPoint",
                contactType: "Booking",
                email: "booking@crossindiacruises.com",
                availableLanguage: ["English", "Hindi"]
              }
            ],
          },
        }}
      />
      <TopBar />
      <Navbar />

      <main className="contact-us-content">
        {/* Hero Section */}
        <section
          className="contact-us-hero"
          style={{ backgroundImage: `url(${heroImg})` }}
        >
          <div className="contact-us-hero-overlay"></div>
          <div className="contact-us-hero-text">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="contact-us-icon-wrapper">
                <Mail size={48} />
              </div>
              <span className="contact-us-pre-title">Get in Touch</span>
              <h1 className="contact-us-main-title">Contact CrossIndia Cruises</h1>
              <div className="contact-us-title-underline"></div>
              <p className="contact-us-hero-description">
                Have questions about our cruises? We're here to help you plan
                your perfect river journey.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Contact Section */}
        <section className="contact-us-section">
          <img src={sketchShip} alt="" className="contact-decorative-ship" />
          <img src={ankorImg} alt="" className="contact-decorative-anchor" />
          <div className="contact-us-container">
            <div className="contact-us-wrapper">
              {/* Contact Information */}
              <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="contact-us-info"
              >
                <h2 className="contact-us-info-title">Let's Connect</h2>
                <p className="contact-us-info-description">
                  Reach out to us through any of these channels. Our team is
                  ready to assist you with booking inquiries, route information,
                  and any other questions you may have.
                </p>

                <div className="contact-us-info-items">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="contact-info-item"
                  >
                    <div className="contact-info-icon">
                      <Mail size={24} />
                    </div>
                    <div className="contact-info-content">
                      <h3>Email</h3>
                      <p>info@crossindiacruises.com</p>
                      <span className="contact-info-subtitle">
                        We respond within 24 hours
                      </span>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.2 }}
                    className="contact-info-item"
                  >
                    <div className="contact-info-icon">
                      <Phone size={24} />
                    </div>
                    <div className="contact-info-content">
                      <h3>Phone</h3>
                      <p>+91 82829 06050</p>
                      <span className="contact-info-subtitle">
                        Mon-Sat, 9 AM - 6 PM IST
                      </span>
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 }}
                    className="contact-info-item"
                  >
                    <div className="contact-info-icon">
                      <MapPin size={24} />
                    </div>
                    <div className="contact-info-content">
                      <h3>Registered Office</h3>
                      <p>
                        24/D/1289 Durganagar Fatickpur South 24 Parganas -
                        743347
                      </p>
                      <span className="contact-info-subtitle">
                        Serving all major waterways
                      </span>
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              {/* Contact Form */}
              <motion.div
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="contact-us-form-wrapper"
              >
                <form className="contact-us-form" onSubmit={handleSubmit}>
                  {submitStatus === "success" && (
                    <div className="form-alert form-alert-success">
                      <Mail size={20} />
                      <span>
                        Thank you! Your message has been sent successfully.
                        We'll get back to you soon.
                      </span>
                    </div>
                  )}

                  {submitStatus === "error" && (
                    <div className="form-alert form-alert-error">
                      <span>Something went wrong. Please try again later.</span>
                    </div>
                  )}

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="name">Full Name *</label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className={errors.name ? "error" : ""}
                        placeholder="Enter your full name"
                      />
                      {errors.name && (
                        <span className="error-message">{errors.name}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="email">Email Address *</label>
                      <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className={errors.email ? "error" : ""}
                        placeholder="your.email@example.com"
                      />
                      {errors.email && (
                        <span className="error-message">{errors.email}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="phone">Phone Number *</label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className={errors.phone ? "error" : ""}
                        placeholder="10-digit phone number"
                      />
                      {errors.phone && (
                        <span className="error-message">{errors.phone}</span>
                      )}
                    </div>

                    <div className="form-group">
                      <label htmlFor="subject">Subject *</label>
                      <select
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className={errors.subject ? "error" : ""}
                      >
                        <option value="">Select a subject</option>
                        <option value="booking">Booking Inquiry</option>
                        <option value="routes">Route Information</option>
                        <option value="pricing">Pricing & Packages</option>
                        <option value="group">Group Bookings</option>
                        <option value="other">Other</option>
                      </select>
                      {errors.subject && (
                        <span className="error-message">{errors.subject}</span>
                      )}
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="message">Message *</label>
                    <textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      className={errors.message ? "error" : ""}
                      placeholder="Tell us about your inquiry..."
                      rows={6}
                    />
                    {errors.message && (
                      <span className="error-message">{errors.message}</span>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="contact-submit-btn"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw size={20} className="spinning" />
                        Sending...
                      </>
                    ) : (
                      <>
                        <Send size={20} />
                        Send Message
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            </div>
          </div>
        </section>
      </main>

      <div style={{ height: "80px" }}></div>
      <Footer />
    </div>
  );
};

export default ContactUs;
