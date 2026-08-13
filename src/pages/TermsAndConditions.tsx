import React, { useEffect } from "react";
import { TopBar, Navbar, Footer } from "../components";
import SEO from "../components/SEO";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import "./TermsAndConditions.css";

// Assets
import heroImg from "../assets/crossindiahero.avif";

const TermsAndConditions: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="terms-root">
      <SEO
        title="Terms and Conditions - Cruise Booking Terms | CrossIndia Cruises"
        description="Terms and conditions for CrossIndia Cruises. Booking policies, cancellation, refunds, payment terms and passenger responsibilities. Read before you book."
        keywords="terms and conditions, cruise booking terms, cruise cancellation policy, cruise refund policy, cruise travel terms, cruise booking conditions, cruise terms of service, cruise booking rules, cruise passenger terms, cruise booking agreement"
        url="/terms-and-conditions"
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'Terms and Conditions', url: '/terms-and-conditions' }
        ]}
      />
      <TopBar />
      <Navbar />

      <main className="terms-content">
        {/* Hero Section */}
        <section
          className="terms-hero"
          style={{ backgroundImage: `url(${heroImg})` }}
        >
          <div className="terms-hero-overlay"></div>
          <div className="terms-hero-text">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="terms-icon-wrapper">
                <FileText size={48} />
              </div>
              <span className="terms-pre-title">Legal Information</span>
              <h1 className="terms-main-title">Terms and Conditions</h1>
              <div className="terms-title-underline"></div>
            </motion.div>
          </div>
        </section>

        {/* Content Section */}
        <section className="terms-section">
          <div className="terms-container">
            <div className="terms-content-wrapper">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="terms-intro"
              >
                <p className="terms-last-updated">
                  Last Updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
                <p className="terms-intro-text">
                  Please read these Terms and Conditions carefully before using our services. 
                  By accessing or using Crossindia Cruises, you agree to be bound by these terms.
                </p>
              </motion.div>

              <div className="terms-articles">
                {/* Article 1 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">1. Acceptance of Terms</h2>
                  <div className="terms-article-content">
                    <p>
                      By accessing and using the Crossindia Cruises website and services, 
                      you accept and agree to be bound by the terms and provision of this agreement. 
                      If you do not agree to abide by the above, please do not use this service.
                    </p>
                  </div>
                </motion.article>

                {/* Article 2 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">2. Booking and Reservations</h2>
                  <div className="terms-article-content">
                    <p>
                      All bookings are subject to availability and confirmation. When you make a booking, 
                      you are making an offer to purchase a cruise package or service. We will send you 
                      a confirmation email once your booking is confirmed.
                    </p>
                    <ul className="terms-list">
                      <li>Bookings must be made through our official website or authorized agents.</li>
                      <li>All prices are subject to change without notice until booking is confirmed.</li>
                      <li>Full payment may be required at the time of booking or as specified in the booking terms.</li>
                      <li>Cancellation policies vary by package and will be clearly stated at the time of booking.</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 3 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">3. Payment Terms</h2>
                  <div className="terms-article-content">
                    <p>
                      Payment can be made through the methods specified on our website. All prices are 
                      in Indian Rupees (INR) unless otherwise stated.
                    </p>
                    <ul className="terms-list">
                      <li>Payment must be received by the due date specified in your booking confirmation.</li>
                      <li>We reserve the right to cancel bookings if payment is not received by the due date.</li>
                      <li>All transactions are processed securely through our payment gateway partners.</li>
                      <li>Refunds, if applicable, will be processed according to our cancellation policy.</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 4 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">4. Cancellation and Refund Policy</h2>
                  <div className="terms-article-content">
                    <p>
                      Cancellation policies vary depending on the type of booking and the time of cancellation. 
                      Please refer to your specific booking confirmation for detailed cancellation terms.
                    </p>
                    <ul className="terms-list">
                      <li>Cancellations must be made in writing or through our official channels.</li>
                      <li>Refunds will be processed according to the cancellation policy applicable to your booking.</li>
                      <li>Administrative fees may apply to cancellations.</li>
                      <li>No refunds will be provided for no-shows or unused services.</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 5 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">5. Travel Documents and Requirements</h2>
                  <div className="terms-article-content">
                    <p>
                      It is your responsibility to ensure you have all necessary travel documents, 
                      including valid identification, visas, and any required permits.
                    </p>
                    <ul className="terms-list">
                      <li>Passengers must carry valid government-issued photo identification.</li>
                      <li>International travelers must have valid passports and necessary visas.</li>
                      <li>We are not responsible for denied boarding due to missing or invalid documents.</li>
                      <li>Health and vaccination requirements may apply to certain destinations.</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 6 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">6. Health and Safety</h2>
                  <div className="terms-article-content">
                    <p>
                      Your safety and well-being are our top priorities. All passengers must comply 
                      with safety regulations and instructions provided by our crew and staff.
                    </p>
                    <ul className="terms-list">
                      <li>Passengers must follow all safety instructions and guidelines.</li>
                      <li>We reserve the right to refuse service to anyone who poses a safety risk.</li>
                      <li>Medical conditions must be disclosed at the time of booking.</li>
                      <li>We recommend purchasing travel insurance for your journey.</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 7 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">7. Limitation of Liability</h2>
                  <div className="terms-article-content">
                    <p>
                      Crossindia Cruises shall not be liable for any indirect, incidental, special, 
                      or consequential damages arising from your use of our services.
                    </p>
                    <ul className="terms-list">
                      <li>We are not responsible for delays or cancellations due to weather, natural disasters, or circumstances beyond our control.</li>
                      <li>Our liability is limited to the amount paid for the specific service.</li>
                      <li>We are not responsible for loss or damage to personal belongings.</li>
                      <li>Passengers participate in activities at their own risk.</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 8 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">8. Intellectual Property</h2>
                  <div className="terms-article-content">
                    <p>
                      All content on this website, including text, graphics, logos, images, and software, 
                      is the property of Crossindia Cruises and is protected by copyright and trademark laws.
                    </p>
                    <ul className="terms-list">
                      <li>You may not reproduce, distribute, or use our content without written permission.</li>
                      <li>Unauthorized use of our intellectual property may result in legal action.</li>
                    </ul>
                  </div>
                </motion.article>

                {/* Article 9 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">9. Privacy Policy</h2>
                  <div className="terms-article-content">
                    <p>
                      Your use of our services is also governed by our Privacy Policy. Please review 
                      our Privacy Policy to understand how we collect, use, and protect your information.
                    </p>
                  </div>
                </motion.article>

                {/* Article 10 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">10. Modifications to Terms</h2>
                  <div className="terms-article-content">
                    <p>
                      We reserve the right to modify these terms and conditions at any time. 
                      Changes will be effective immediately upon posting on our website. 
                      Your continued use of our services constitutes acceptance of any modifications.
                    </p>
                  </div>
                </motion.article>

                {/* Article 11 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">11. Governing Law</h2>
                  <div className="terms-article-content">
                    <p>
                      These terms and conditions shall be governed by and construed in accordance 
                      with the laws of India. Any disputes arising from these terms shall be subject 
                      to the exclusive jurisdiction of the courts in India.
                    </p>
                  </div>
                </motion.article>

                {/* Article 12 */}
                <motion.article
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="terms-article"
                >
                  <h2 className="terms-article-title">12. Contact Information</h2>
                  <div className="terms-article-content">
                    <p>
                      If you have any questions about these Terms and Conditions, please contact us:
                    </p>
                    <ul className="terms-list">
                      <li>Email: info@crossindiacruises.com</li>
                      <li>We will respond to your inquiries as soon as possible.</li>
                    </ul>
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

export default TermsAndConditions;
