import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import './SailPassTerms.css';

const SailPassTerms: React.FC = () => {
    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    return (
        <div className="sailpass-terms-root">
            <SEO
                title="CrossIndia SailPass – Terms & Conditions | CrossIndia Cruises"
                url="/sailpass/terms"
                description="Official SailPass Terms & Conditions. Nautical Miles rewards, membership rules, redemption policy, and programme guidelines for CrossIndia SailPass members."
            />
            <TopBar />
            <Navbar />

            <main>
                <section className="sp-terms-hero">
                    <div className="sp-terms-hero-text">
                        <p className="sp-terms-pre-title">SailPass Programme</p>
                        <h1 className="sp-terms-main-title">Terms &amp; Conditions</h1>
                        <div className="sp-terms-title-underline" />
                    </div>
                </section>

                <section className="sp-terms-section">
                    <div className="sp-terms-container">
                        <div className="sp-terms-intro">
                            <p className="sp-terms-last-updated">Effective Date: July 2026</p>
                            <h2 className="sp-terms-doc-title">CrossIndia SailPass – Terms &amp; Conditions</h2>
                            <p className="sp-terms-intro-text">
                                Welcome to CrossIndia SailPass, the official rewards and community programme of CrossIndia Cruises Pvt. Ltd.
                                By enrolling in SailPass, members agree to the following Terms &amp; Conditions.
                            </p>
                        </div>

                        <div className="sp-terms-articles">
                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">1. Membership</h2>
                                <div className="sp-terms-article-content">
                                    <ul className="sp-terms-list">
                                        <li>SailPass Signature membership is free of charge.</li>
                                        <li>Membership is open to individuals aged 18 years and above. Members below 18 years may participate only with the consent of a parent or legal guardian.</li>
                                        <li>Membership is personal and non-transferable.</li>
                                        <li>CrossIndia Cruises reserves the right to refuse, suspend, or terminate membership in cases of fraud, misuse, or breach of these Terms.</li>
                                    </ul>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">2. Nautical Miles Reward Programme</h2>
                                <div className="sp-terms-article-content">
                                    <p>2.1 Members earn Nautical Miles (NM) on eligible purchases made through CrossIndia Cruises and participating partners.</p>
                                    <p><strong>2.2 Earning Rate</strong></p>
                                    <ul className="sp-terms-list">
                                        <li>Every ₹100 (Indian Rupees One Hundred) spent on eligible transactions earns 1 Nautical Mile.</li>
                                    </ul>
                                    <p className="sp-terms-example-label">Example:</p>
                                    <ul className="sp-terms-list sp-terms-list-nested">
                                        <li>₹1,000 spent = 10 Nautical Miles</li>
                                        <li>₹10,000 spent = 100 Nautical Miles</li>
                                    </ul>
                                    <p><strong>2.3 Reward Value</strong></p>
                                    <ul className="sp-terms-list">
                                        <li>1 Nautical Mile = ₹1 (One Indian Rupee) in redemption value, subject to these Terms.</li>
                                    </ul>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">3. Eligible Transactions</h2>
                                <div className="sp-terms-article-content">
                                    <p>Nautical Miles may be earned on eligible purchases including, but not limited to:</p>
                                    <ul className="sp-terms-list">
                                        <li>Cruise bookings</li>
                                        <li>Boat tours</li>
                                        <li>River cruises</li>
                                        <li>Yacht charters</li>
                                        <li>Promotional SailPass departures</li>
                                        <li>Selected holiday packages</li>
                                        <li>Participating partner services</li>
                                        <li>Merchandise sold through CrossIndia Cruises</li>
                                    </ul>
                                    <p>CrossIndia Cruises may update the list of eligible purchases from time to time.</p>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">4. Redemption of Nautical Miles</h2>
                                <div className="sp-terms-article-content">
                                    <ul className="sp-terms-list">
                                        <li>4.1 Nautical Miles may be redeemed only through CrossIndia Cruises.</li>
                                        <li>4.2 Minimum redemption is 1,000 Nautical Miles. 1,000 Nautical Miles = ₹1,000 redemption value.</li>
                                        <li>4.3 Nautical Miles cannot be exchanged for cash.</li>
                                        <li>4.4 Nautical Miles may only be redeemed against eligible bookings, products, services, or promotional offers as determined by CrossIndia Cruises.</li>
                                        <li>4.5 Nautical Miles cannot be used to purchase gift cards, taxes, government fees, insurance, or other excluded items unless specifically stated.</li>
                                    </ul>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">5. Promotional Offers</h2>
                                <div className="sp-terms-article-content">
                                    <p>CrossIndia Cruises may introduce bonus campaigns, including:</p>
                                    <ul className="sp-terms-list">
                                        <li>Double Nautical Miles</li>
                                        <li>Festival bonus rewards</li>
                                        <li>Birthday rewards</li>
                                        <li>Referral bonuses</li>
                                        <li>Limited-time promotional campaigns</li>
                                        <li>Partner-specific bonus offers</li>
                                    </ul>
                                    <p>The terms of each promotion will be communicated separately.</p>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">6. Validity of Nautical Miles</h2>
                                <div className="sp-terms-article-content">
                                    <ul className="sp-terms-list">
                                        <li>6.1 Nautical Miles remain valid for 24 months from the date they are earned.</li>
                                        <li>6.2 Expired Nautical Miles cannot be reinstated unless otherwise determined by CrossIndia Cruises.</li>
                                    </ul>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">7. Cancellation &amp; Refunds</h2>
                                <div className="sp-terms-article-content">
                                    <ul className="sp-terms-list">
                                        <li>7.1 If a booking is cancelled or refunded, the corresponding Nautical Miles earned from that transaction may be reversed or deducted from the member&apos;s account.</li>
                                        <li>7.2 If Nautical Miles have already been redeemed against a cancelled booking, CrossIndia Cruises reserves the right to recover or adjust the redeemed value.</li>
                                    </ul>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">8. Member Account</h2>
                                <div className="sp-terms-article-content">
                                    <p>Members are responsible for:</p>
                                    <ul className="sp-terms-list">
                                        <li>Maintaining accurate account information.</li>
                                        <li>Keeping login credentials secure.</li>
                                        <li>Reporting any unauthorised activity immediately.</li>
                                    </ul>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">9. Non-Transferability</h2>
                                <div className="sp-terms-article-content">
                                    <p>Nautical Miles:</p>
                                    <ul className="sp-terms-list">
                                        <li>cannot be transferred between members,</li>
                                        <li>cannot be sold,</li>
                                        <li>cannot be gifted,</li>
                                        <li>cannot be inherited,</li>
                                        <li>have no cash value except as provided under the SailPass programme.</li>
                                    </ul>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">10. Membership Benefits</h2>
                                <div className="sp-terms-article-content">
                                    <p>SailPass members may receive benefits including:</p>
                                    <ul className="sp-terms-list">
                                        <li>Exclusive member pricing</li>
                                        <li>Early access to promotional cruises</li>
                                        <li>Priority booking opportunities</li>
                                        <li>Invitations to member-only events</li>
                                        <li>Cruise news and newsletters</li>
                                        <li>Educational webinars</li>
                                        <li>Community meet-ups</li>
                                        <li>Special partner discounts</li>
                                        <li>Birthday offers</li>
                                        <li>Promotional merchandise</li>
                                        <li>Other benefits announced from time to time</li>
                                    </ul>
                                    <p>Benefits may vary based on availability and promotional campaigns.</p>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">11. Programme Changes</h2>
                                <div className="sp-terms-article-content">
                                    <p>CrossIndia Cruises reserves the right to:</p>
                                    <ul className="sp-terms-list">
                                        <li>change the earning rate,</li>
                                        <li>modify redemption values,</li>
                                        <li>revise eligible purchases,</li>
                                        <li>introduce membership tiers,</li>
                                        <li>amend reward rules,</li>
                                        <li>discontinue benefits,</li>
                                        <li>suspend or terminate the SailPass programme,</li>
                                    </ul>
                                    <p>at its sole discretion. Any material changes will be communicated through official CrossIndia Cruises channels.</p>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">12. Fraud &amp; Misuse</h2>
                                <div className="sp-terms-article-content">
                                    <p>
                                        CrossIndia Cruises reserves the right to cancel Nautical Miles, suspend membership, or terminate accounts
                                        if fraudulent activity, abuse of the programme, or any unlawful conduct is suspected.
                                    </p>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">13. Privacy</h2>
                                <div className="sp-terms-article-content">
                                    <p>
                                        Personal information collected during membership will be handled in accordance with the{' '}
                                        <Link to="/privacy-policy">CrossIndia Cruises Privacy Policy</Link> and applicable data protection laws.
                                    </p>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">14. Limitation of Liability</h2>
                                <div className="sp-terms-article-content">
                                    <p>
                                        CrossIndia Cruises shall not be liable for any indirect, incidental, or consequential losses arising from
                                        participation in the SailPass programme, except where liability cannot be excluded by law.
                                    </p>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">15. Governing Law</h2>
                                <div className="sp-terms-article-content">
                                    <p>
                                        These Terms &amp; Conditions shall be governed by and construed in accordance with the laws of India.
                                        Any disputes arising under or in connection with the SailPass programme shall be subject to the exclusive
                                        jurisdiction of the competent courts in Kolkata, West Bengal.
                                    </p>
                                </div>
                            </article>

                            <article className="sp-terms-article">
                                <h2 className="sp-terms-article-title">16. Contact</h2>
                                <div className="sp-terms-article-content">
                                    <p>For questions regarding SailPass Membership or Nautical Miles, please contact:</p>
                                    <p>
                                        <strong>CrossIndia Cruises Pvt. Ltd.</strong><br />
                                        Email: <a href="mailto:support@crossindiacruises.com">support@crossindiacruises.com</a><br />
                                        Website: <a href="https://www.crossindiacruises.com" target="_blank" rel="noopener noreferrer">www.crossindiacruises.com</a>
                                    </p>
                                </div>
                            </article>
                        </div>

                        <div className="sp-terms-summary">
                            <h3>Quick Summary</h3>
                            <ul className="sp-terms-summary-list">
                                <li>Joining SailPass is FREE</li>
                                <li>Earn 1 Nautical Mile for every ₹100 spent</li>
                                <li>1 Nautical Mile = ₹1 redemption value</li>
                                <li>Minimum redemption: 1,000 Nautical Miles (₹1,000)</li>
                                <li>Nautical Miles are non-transferable and cannot be exchanged for cash</li>
                                <li>Miles are valid for 24 months</li>
                                <li>Exclusive member-only cruise offers, discounts, and experiences</li>
                            </ul>
                        </div>

                        <div className="sp-terms-note">
                            <p>
                                For long-term sustainability, CrossIndia Cruises may introduce Silver, Gold, and Platinum membership tiers later,
                                where members earn bonus Nautical Miles (for example, 1.25×, 1.5×, and 2× earning rates) and receive premium
                                benefits such as early access, complimentary upgrades (where available), and invitations to exclusive SailPass cruises.
                                This encourages repeat bookings while keeping the base programme free and accessible.
                            </p>
                        </div>

                        <div className="sp-terms-back">
                            <Link to="/sailpass/register?tier=signature" className="sp-terms-back-link">
                                Return to SailPass Registration
                            </Link>
                        </div>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
};

export default SailPassTerms;
