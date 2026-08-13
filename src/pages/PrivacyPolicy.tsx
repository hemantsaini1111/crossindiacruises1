import React, { useEffect } from "react";
import { TopBar, Navbar, Footer } from "../components";
import SEO from "../components/SEO";
import { motion } from "framer-motion";
import { Shield } from "lucide-react";
import "./PrivacyPolicy.css";

// Assets
import heroImg from "../assets/crossindiahero.avif";

const PrivacyPolicy: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="privacy-root">
      <SEO
        title="Privacy Policy - Data Protection & Privacy | CrossIndia Cruises"
        description="How CrossIndia Cruises protects your privacy and data. How we collect, use and safeguard your information, booking and payment details. Read our policy."
        keywords="privacy policy, data protection, personal information protection, privacy rights, data security, cruise booking privacy, customer data protection, secure booking, privacy policy cruise booking, data privacy india"
        url="/privacy-policy"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Privacy Policy', url: '/privacy-policy' }
        ]}
      />
      <TopBar />
      <Navbar />

      <main className="privacy-content">
        {/* Hero Section */}
        <section
          className="privacy-hero"
          style={{ backgroundImage: `url(${heroImg})` }}
        >
          <div className="privacy-hero-overlay"></div>
          <div className="privacy-hero-text">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="privacy-icon-wrapper">
                <Shield size={48} />
              </div>
              <span className="privacy-pre-title">Your Privacy Matters</span>
              <h1 className="privacy-main-title">Privacy Policy</h1>
              <div className="privacy-title-underline"></div>
            </motion.div>
          </div>
        </section>

        {/* Content Section */}
        <section className="privacy-section">
          <div className="privacy-container">
            <div className="privacy-content-wrapper">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="privacy-intro"
              >
                <p className="privacy-last-updated">
                  Last Updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
                <p className="privacy-intro-text">
                  At Crossindia Cruises, we are committed to protecting your privacy and ensuring 
                  the security of your personal information. This Privacy Policy explains how we 
                  collect, use, disclose, and safeguard your information when you visit our website 
                  or use our services.
                </p>
              </motion.div>

              <div className="privacy-articles">
                {/* Article 1 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">1. Information We Collect</h2>
                  <div className="privacy-article-content">
                    <p>
                      We collect information that you provide directly to us, as well as information 
                      collected automatically when you use our services.
                    </p>
                    <h3 className="privacy-subtitle">Personal Information</h3>
                    <ul className="privacy-list">
                      <li>Name, email address, phone number, and mailing address</li>
                      <li>Payment information (credit card details, billing address)</li>
                      <li>Travel preferences and booking history</li>
                      <li>Passport and identification information for travel bookings</li>
                      <li>Emergency contact information</li>
                    </ul>
                    <h3 className="privacy-subtitle">Automatically Collected Information</h3>
                    <ul className="privacy-list">
                      <li>IP address and browser type</li>
                      <li>Device information and operating system</li>
                      <li>Website usage data and navigation patterns</li>
                      <li>Cookies and similar tracking technologies</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 2 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">2. How We Use Your Information</h2>
                  <div className="privacy-article-content">
                    <p>
                      We use the information we collect for various purposes, including:
                    </p>
                    <ul className="privacy-list">
                      <li>Processing and managing your bookings and reservations</li>
                      <li>Communicating with you about your bookings, including confirmations and updates</li>
                      <li>Providing customer support and responding to your inquiries</li>
                      <li>Sending you promotional materials and marketing communications (with your consent)</li>
                      <li>Improving our website, services, and user experience</li>
                      <li>Analyzing usage patterns and trends</li>
                      <li>Preventing fraud and ensuring security</li>
                      <li>Complying with legal obligations and resolving disputes</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 3 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">3. Information Sharing and Disclosure</h2>
                  <div className="privacy-article-content">
                    <p>
                      We do not sell your personal information. We may share your information in 
                      the following circumstances:
                    </p>
                    <h3 className="privacy-subtitle">Service Providers</h3>
                    <p>
                      We may share your information with third-party service providers who perform 
                      services on our behalf, such as payment processing, email delivery, and 
                      customer support.
                    </p>
                    <h3 className="privacy-subtitle">Travel Partners</h3>
                    <p>
                      We may share necessary information with cruise operators, hotels, and other 
                      travel service providers to fulfill your bookings.
                    </p>
                    <h3 className="privacy-subtitle">Legal Requirements</h3>
                    <p>
                      We may disclose your information if required by law or in response to valid 
                      legal requests, such as court orders or government regulations.
                    </p>
                    <h3 className="privacy-subtitle">Business Transfers</h3>
                    <p>
                      In the event of a merger, acquisition, or sale of assets, your information 
                      may be transferred to the acquiring entity.
                    </p>
                  </div>
                </motion.article>

                {/* Article 4 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">4. Data Security</h2>
                  <div className="privacy-article-content">
                    <p>
                      We implement appropriate technical and organizational measures to protect your 
                      personal information against unauthorized access, alteration, disclosure, or 
                      destruction. However, no method of transmission over the Internet or electronic 
                      storage is 100% secure.
                    </p>
                    <ul className="privacy-list">
                      <li>Encryption of sensitive data during transmission</li>
                      <li>Secure servers and databases</li>
                      <li>Regular security assessments and updates</li>
                      <li>Limited access to personal information on a need-to-know basis</li>
                      <li>Secure payment processing through certified payment gateways</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 5 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">5. Cookies and Tracking Technologies</h2>
                  <div className="privacy-article-content">
                    <p>
                      We use cookies and similar tracking technologies to enhance your browsing 
                      experience and analyze website traffic.
                    </p>
                    <h3 className="privacy-subtitle">Types of Cookies We Use</h3>
                    <ul className="privacy-list">
                      <li><strong>Essential Cookies:</strong> Required for the website to function properly</li>
                      <li><strong>Analytics Cookies:</strong> Help us understand how visitors interact with our website</li>
                      <li><strong>Marketing Cookies:</strong> Used to deliver relevant advertisements</li>
                    </ul>
                    <p>
                      You can control cookies through your browser settings. However, disabling 
                      cookies may affect the functionality of our website.
                    </p>
                  </div>
                </motion.article>

                {/* Article 6 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">6. Your Rights and Choices</h2>
                  <div className="privacy-article-content">
                    <p>
                      You have certain rights regarding your personal information:
                    </p>
                    <ul className="privacy-list">
                      <li><strong>Access:</strong> Request access to your personal information</li>
                      <li><strong>Correction:</strong> Request correction of inaccurate or incomplete information</li>
                      <li><strong>Deletion:</strong> Request deletion of your personal information</li>
                      <li><strong>Opt-out:</strong> Unsubscribe from marketing communications</li>
                      <li><strong>Data Portability:</strong> Request a copy of your data in a portable format</li>
                    </ul>
                    <p>
                      To exercise these rights, please contact us using the information provided 
                      in the "Contact Us" section below.
                    </p>
                  </div>
                </motion.article>

                {/* Article 7 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">7. Data Retention</h2>
                  <div className="privacy-article-content">
                    <p>
                      We retain your personal information for as long as necessary to fulfill the 
                      purposes outlined in this Privacy Policy, unless a longer retention period 
                      is required or permitted by law.
                    </p>
                    <ul className="privacy-list">
                      <li>Booking information is retained for the duration of your relationship with us and as required by law</li>
                      <li>Marketing preferences are retained until you opt-out</li>
                      <li>Legal and regulatory requirements may require longer retention periods</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 8 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">8. Children's Privacy</h2>
                  <div className="privacy-article-content">
                    <p>
                      Our services are not directed to individuals under the age of 18. We do not 
                      knowingly collect personal information from children. If you believe we have 
                      collected information from a child, please contact us immediately.
                    </p>
                  </div>
                </motion.article>

                {/* Article 9 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">9. International Data Transfers</h2>
                  <div className="privacy-article-content">
                    <p>
                      Your information may be transferred to and processed in countries other than 
                      your country of residence. We ensure that appropriate safeguards are in place 
                      to protect your information in accordance with this Privacy Policy.
                    </p>
                  </div>
                </motion.article>

                {/* Article 10 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">10. Changes to This Privacy Policy</h2>
                  <div className="privacy-article-content">
                    <p>
                      We may update this Privacy Policy from time to time. We will notify you of 
                      any material changes by posting the new Privacy Policy on this page and 
                      updating the "Last Updated" date. Your continued use of our services after 
                      such changes constitutes acceptance of the updated Privacy Policy.
                    </p>
                  </div>
                </motion.article>

                {/* Article 11 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">11. Third-Party Links</h2>
                  <div className="privacy-article-content">
                    <p>
                      Our website may contain links to third-party websites. We are not responsible 
                      for the privacy practices or content of these external sites. We encourage 
                      you to review the privacy policies of any third-party sites you visit.
                    </p>
                  </div>
                </motion.article>

                {/* Article 12 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="privacy-article"
                >
                  <h2 className="privacy-article-title">12. Contact Us</h2>
                  <div className="privacy-article-content">
                    <p>
                      If you have any questions, concerns, or requests regarding this Privacy Policy 
                      or our data practices, please contact us:
                    </p>
                    <ul className="privacy-list">
                      <li>Email: info@crossindiacruises.com</li>
                      <li>We will respond to your inquiries within a reasonable timeframe.</li>
                    </ul>
                    <p>
                      For data protection inquiries or to exercise your rights, please include 
                      "Privacy Policy Inquiry" in the subject line of your email.
                    </p>
                  </div>
                </motion.article>
              </div>
            </div>
          </div>
        </section>
      </main>

      <div style={{ height: "80px" }}></div>
      <Footer />
    </div>
  );
};

export default PrivacyPolicy;
