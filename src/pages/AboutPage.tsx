import React, { useEffect } from "react";
import { TopBar, Navbar, Footer } from "../components";
import SEO from "../components/SEO";
import { motion } from "framer-motion";

import { Link } from "react-router-dom";
import "./AboutPage.css";

// Assets
import heroImg from "../assets/gallery/dawn.jpg";
import cruise6 from "../assets/gallery/night-sail.jpg";
import cruise2 from "../assets/kerala/k5.jpg";
import vishalImg from "../assets/about/v1.png";
import cruise3 from "../assets/gallery/wind-in-our-sails.jpg";
import cruise4 from "../assets/gallery/crossindia-travel-to.jpg";
import ankorImg from "../assets/sketchdesign/ankorimage.png";
import sketchShip from "../assets/sketchdesign/sketchship.png";
import compassImg from "../assets/compass-removebg-preview.png";
import sundarbansImg from "../assets/gallery/sundarbans-mangrove.jpg";
import godavariImg from "../assets/gallery/sunset-from-the-cruise.jpg";
import visionIcon from "../assets/icons/light-bulb.png";
import missionIcon from "../assets/icons/mission.png";
import safetyIcon from "../assets/icons/safety-at-work.png";
import hospitalityIcon from "../assets/icons/praying.png";
import sustainabilityIcon from "../assets/icons/environment.png";
import cultureIcon from "../assets/icons/location.png";
import platformIcon from "../assets/icons/location-pin.png";
import demandIcon from "../assets/icons/graph.png";
import operatorIcon from "../assets/icons/support.png";
import trustIcon from "../assets/icons/trust (1).png";
import regionalIcon from "../assets/icons/growth.png";
import partnerIcon from "../assets/icons/negotiation.png";
import scaleIcon from "../assets/icons/scalable.png";

const AboutPage: React.FC = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const pillars = [
    {
      icon: <img src={safetyIcon} alt="Safety" className="pillar-icon-img" />,
      title: "Safety & Precision",
      desc: "Our fleet is engineered by global maritime experts, ensuring every voyage meets the highest international safety benchmarks.",
      tag: "RELIABILITY",
    },
    {
      icon: <img src={hospitalityIcon} alt="Hospitality" className="pillar-icon-img" />,
      title: "The Art of Indian Hospitality",
      desc: "Inspired by 'Atithi Devo Bhava', we deliver a tailored service that anticipates your needs before they arise.",
      tag: "EXPERIENCE",
    },
    {
      icon: <img src={sustainabilityIcon} alt="Sustainability" className="pillar-icon-img" />,
      title: "Pioneering Sustainability",
      desc: "We lead the industry in eco-conscious cruising, utilizing advanced water treatment and zero-plastic policies.",
      tag: "COMMITMENT",
    },
    {
      icon: <img src={cultureIcon} alt="Culture" className="pillar-icon-img" />,
      title: "Cultural Immersion",
      desc: "We go beyond the shoreline, offering deep dives into India's heritage through exclusive, expert-led expeditions.",
      tag: "DISCOVERY",
    },
  ];

  return (
    <div className="ap-redesign-root">
      <SEO
        title="About CrossIndia Cruises | India's First Verified Cruise Booking Platform"
        description="About CrossIndia Cruises: India's first verified cruise booking platform. Our story, mission and values. We work with verified operators and offer PNR-confirmed bookings across handpicked cruise experiences. Sundarbans, Andaman, Kerala, Ganges, Brahmaputra and more."
        keywords="about crossindia cruises, crossindia cruises about us, who is crossindia cruises, crossindia cruises company, crossindia cruises story, crossindia cruises mission, india verified cruise booking platform, cruise booking platform india, verified cruise operators, mumbai to goa cruise, goa cruise booking, kerala cruise booking, river cruise company india, ganges cruise operator, brahmaputra cruise, sustainable cruising india"
        url="/about"
        image={heroImg}
        breadcrumbs={[
          { name: 'Home', url: '/' },
          { name: 'About CrossIndia Cruises', url: '/about' }
        ]}
        faqs={[
          { question: 'What is CrossIndia Cruises?', answer: 'CrossIndia Cruises is India\'s first verified cruise booking platform. We connect travellers to verified cruise experiences across India\'s coastline, rivers and islands, with PNR-confirmed bookings, transparent pricing and operator verification.' },
          { question: 'Who founded CrossIndia Cruises?', answer: 'CrossIndia Cruises was founded by Vishal Tupper with a vision to bring verified, transparent cruise booking to India. The company focuses on safety, Indian hospitality, sustainability and cultural immersion.' },
          { question: 'Where does CrossIndia Cruises operate?', answer: 'CrossIndia Cruises offers verified cruise bookings across India: Mumbai-Goa coastal routes, Kerala backwaters, Ganges and Brahmaputra river cruises, Sundarbans, Andaman and Lakshadweep. We work with verified operators nationwide.' }
        ]}
        organization={{
          foundingDate: '2024',
          numberOfEmployees: '50-100',
          awards: [
            'India\'s First Verified Cruise Booking Platform',
            'Premium Travel Service Provider',
            'Sustainable Tourism Leader'
          ]
        }}
      />
      <TopBar />
      <Navbar />

      <main className="ap-content-stream">
        {/* 1. IMMERSIVE HERO */}
        <section
          className="ap-hero-v2"
          style={{ backgroundImage: `url(${heroImg})` }}
        >
          <div className="ap-hero-overlay-v2"></div>
          <div className="ap-hero-text-v2">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <span className="ap-pre-title">Our Heritage</span>
              <h1 className="ap-main-title">
                About CrossIndia <br /> Cruises
              </h1>
              <p className="ap-hero-tagline">The Art of River Expedition</p>
              <div className="ap-title-underline"></div>
            </motion.div>
          </div>
          <div className="ap-scroll-indicator">
            <div className="ap-scroll-line"></div>
          </div>
        </section>

        {/* 2. THE STORY (EDITORIAL LAYOUT) */}
        <section className="ap-vision">
          <div className="ap-container">
            <motion.h2
              className="ap-sec-title"
              initial={{ opacity: 0, y: 10 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              About Vishal Tupper
            </motion.h2>
            <div className="ap-vision-grid">
              <div className="ap-vision-left">
                <motion.div
                  initial={{ opacity: 0, x: -30 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="ap-sticky-content"
                >
                  <p className="ap-accent-p">
                    "Shaping India's maritime transformation through cruise tourism, yacht operations, and regional collaboration."
                  </p>
                  <div className="ap-philosophy-p">
                    As the founder of Crossindia Cruises and a specialised maritime consultant, Vishal Tupper brings over a decade of expertise in operations, investment, and policy to India's leisure industry. He actively strengthens Indo-ASEAN ties and fosters sustainable growth, empowering operators to navigate the complexities of the emerging maritime ecosystem.
                    <br /><br />
                    His experience includes creating maritime products, improving operational capabilities, expanding sales networks, and enabling companies to tap new routes and new geographies. From inland waterways to open-sea tourism experiences, his work has contributed to growing the visibility, accessibility, and professionalism of India's emerging maritime leisure industry.
                  </div>
                  <div className="ap-founder-sig">
                    <div className="sig-line"></div>
                    <span>Vishal Tupper - Maritime Consultant</span>
                  </div>
                </motion.div>
              </div>
              <div className="ap-vision-right">
                <div className="ap-single-image-container">
                  <div className="ap-vision-image-wrapper">
                    <img src={vishalImg} alt="Vishal Tupper" className="ap-vision-main-img" />
                    <div className="ap-img-light-overlay"></div>
                  </div>
                  <div className="ap-mosaic-decoration">
                    <img src={ankorImg} alt="Decoration" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section >

        {/* 3. MISSION & VISION */}
        < section className="ap-mission-vision" >
          <div className="ap-container">
            <div className="ap-mv-grid">
              <motion.div
                className="ap-mv-card mission"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <div className="mv-icon">
                  <img src={missionIcon} alt="Mission" className="mv-icon-img" />
                </div>
                <h3>Mission</h3>
                <p>
                  To promote and grow cruise tourism in India by seamlessly connecting travellers and cruise operators on a unified platform, delivering transparent information, curated experiences, and dependable booking solutions that benefit both customers and industry stakeholders.
                </p>
              </motion.div>

              <motion.div
                className="ap-mv-card vision"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                <div className="mv-icon">
                  <img src={visionIcon} alt="Vision" className="mv-icon-img" />
                </div>
                <h3>Vision</h3>
                <p>
                  To become India’s most trusted and comprehensive cruise tourism platform, fostering sustainable growth of the cruise and boating sector while positioning India as a premier cruise destination for domestic and international travellers.
                </p>
              </motion.div>
            </div>
          </div>
        </section >

        <section className="ap-pillars">
          <div className="ap-pillars-decoration left">
            <img src={compassImg} alt="" />
          </div>
          <div className="ap-pillars-decoration right">
            <img src={ankorImg} alt="" />
          </div>
          <div className="ap-container">
            <div className="ap-section-header-cntrd">
              <span className="ap-sub-label">OUR FOUNDATION</span>
              <h2 className="ap-sec-title-centered">Pillars of the Passage</h2>
            </div>
            <div className="ap-pillars-grid">
              {pillars.map((p, i) => (
                <motion.div
                  key={i}
                  className="ap-pillar-card"
                  initial={{ opacity: 0, y: 40 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.15 }}
                  viewport={{ once: true }}
                >
                  <div className="pillar-index">0{i + 1}</div>
                  <div className="pillar-icon-box">{p.icon}</div>
                  <span className="pillar-tag">{p.tag}</span>
                  <h3 className="pillar-title">{p.title}</h3>
                  <p className="pillar-desc">{p.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* 4. STRATEGIC GOALS */}
        <section className="ap-goals">
          <div className="ap-container">
            <div className="ap-goals-intro">
              <span className="ap-sub-label">STRATEGIC ROADMAP</span>
              <h2 className="ap-sec-title">Goals & Strategies</h2>
            </div>

            <div className="ap-goals-grid">
              {[
                {
                  icon: <img src={platformIcon} alt="Platform" className="goal-icon-img" />,
                  title: "Unified National Platform",
                  obj: "To build a single, trusted digital platform that aggregates cruise and boating experiences across India, making them easily discoverable, comparable, and bookable for travellers.",
                  strat: (
                    <>
                      Crossindia Cruises will onboard cruise operators, boat tour providers, and destination-specific service providers from across India, standardising how their products are presented. The platform will focus on clear tour descriptions, itineraries, inclusions, safety disclosures, pricing transparency, and operational terms.
                      <br /><br />
                      By eliminating fragmented communication and inconsistent information, the platform will simplify decision-making for customers and significantly improve conversion rates for operators. The company will prioritise intuitive user experience, mobile-first access, and structured categorisation of tours by geography, duration, experience type, and traveller profile.
                    </>
                  )
                },
                {
                  icon: <img src={demandIcon} alt="Demand" className="goal-icon-img" />,
                  title: "Visibility and Demand",
                  obj: "To actively promote cruise tourism as a mainstream travel option for domestic and international travellers.",
                  strat: (
                    <>
                      Crossindia Cruises will invest in destination storytelling, digital marketing, and content-led promotion to showcase India’s diverse waterways, coastlines, and island routes. This includes curated editorial content, blogs, videos, and experiential narratives that highlight unique journeys such as river expeditions, mangrove cruises, island hopping, heritage routes, and adventure-based boating.
                      <br /><br />
                      The company will also run targeted campaigns around seasonal travel, festivals, wildlife periods, and special interest segments such as photography, wellness, adventure, and cultural tourism. By repositioning cruises not merely as high-end products but as accessible, experience-driven travel options, Crossindia Cruises aims to broaden market appeal and stimulate demand across multiple traveller segments.
                    </>
                  )
                },
                {
                  icon: <img src={operatorIcon} alt="Operator" className="goal-icon-img" />,
                  title: "Operator Support",
                  obj: "To empower cruise and boat operators with market access, operational support, and commercial sustainability.",
                  strat: (
                    <>
                      Crossindia Cruises will function not only as a sales platform but also as an ecosystem enabler. Operators will benefit from structured onboarding, pricing guidance, product positioning support, and insights into traveller preferences and booking trends.
                      <br /><br />
                      The platform will help smaller and regional operators compete effectively by providing them visibility alongside established players. Where feasible, Crossindia Cruises will assist operators in improving presentation standards, safety disclosures, and customer communication.
                    </>
                  )
                },
                {
                  icon: <img src={trustIcon} alt="Trust" className="goal-icon-img" />,
                  title: "Trust and Transparency",
                  obj: "To establish trust among travellers by ensuring reliable information, verified operators, and transparent booking processes.",
                  strat: (
                    <>
                      Crossindia Cruises will implement a robust verification and quality-check framework for listed operators and tours. This includes validation of licenses, safety compliance declarations, insurance disclosures, and operational credentials wherever applicable.
                      <br /><br />
                      Clear terms, cancellation policies, and inclusions will be displayed upfront to avoid ambiguity and disputes. Customer reviews, feedback mechanisms, and post-trip evaluations will be integrated to promote accountability and continuous improvement.
                    </>
                  )
                },
                {
                  icon: <img src={sustainabilityIcon} alt="Sustainability" className="goal-icon-img" />,
                  title: "Sustainable Tourism",
                  obj: "To encourage environmentally responsible, community-inclusive, and culturally sensitive cruise tourism practices.",
                  strat: (
                    <>
                      Crossindia Cruises will actively promote tours that align with sustainable tourism principles, including low-impact operations, community engagement, and respect for sensitive ecosystems such as mangroves, rivers, and coral regions.
                      <br /><br />
                      The platform will also highlight community-based experiences, local guides, indigenous knowledge systems, and regional cuisine, ensuring that tourism benefits flow to local economies. Sustainability will be positioned as a core differentiator.
                    </>
                  )
                },
                {
                  icon: <img src={regionalIcon} alt="Regional" className="goal-icon-img" />,
                  title: "Regional Growth",
                  obj: "To unlock the untapped potential of India’s inland waterways and lesser-known cruise destinations.",
                  strat: (
                    <>
                      While coastal and island cruises often receive greater attention, Crossindia Cruises will actively focus on river systems, backwaters, lakes, and regional circuits that offer high experiential value but low market exposure.
                      <br /><br />
                      The platform will work to package multi-day and short-duration itineraries that integrate cruising with cultural, natural, and rural tourism. Collaboration with local stakeholders will help identify new routes and experiences that are commercially viable.
                    </>
                  )
                },
                {
                  icon: <img src={partnerIcon} alt="Partner" className="goal-icon-img" />,
                  title: "Strategic Partnerships",
                  obj: "To collaborate with tourism boards, hospitality providers, transport partners, and allied services to strengthen the cruise tourism value chain.",
                  strat: (
                    <>
                      Crossindia Cruises will pursue partnerships with hotels, resorts, homestays, transport providers, and activity operators to create integrated travel solutions.
                      <br /><br />
                      Engagement with government tourism departments, port authorities, and policy stakeholders will also be prioritised to align with national and state-level tourism initiatives. These collaborations will enhance credibility and expanded reach.
                    </>
                  )
                },
                {
                  icon: <img src={scaleIcon} alt="Scalable" className="goal-icon-img" />,
                  title: "Scalable Model",
                  obj: "To create a commercially viable platform that grows alongside the cruise tourism sector.",
                  strat: (
                    <>
                      Crossindia Cruises will adopt a commission-based and value-added service revenue model that aligns incentives with operator success and customer satisfaction.
                      <br /><br />
                      Technology, data insights, and operational efficiency will remain central to scalability. The company will continuously refine its platform based on user behaviour, booking data, and market feedback.
                    </>
                  )
                }
              ].map((goal, i) => (
                <motion.div
                  key={i}
                  className="ap-goal-card"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <div className="goal-icon">{goal.icon}</div>
                  <div className="goal-content">
                    <h3>{goal.title}</h3>
                    <div className="goal-label">OBJECTIVE</div>
                    <p className="goal-objective">{goal.obj}</p>
                    <div className="goal-label secondary">STRATEGY</div>
                    <p className="goal-strategy">{goal.strat}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="ap-goals-conclusion">
              <p>
                The goals and strategies of Crossindia Cruises Pvt Ltd are designed to address both demand-side and supply-side challenges within India’s cruise tourism ecosystem. By acting as a bridge between travellers and operators, promoting transparency and professionalism, and championing sustainable growth, Crossindia Cruises aims to play a defining role in shaping the future of cruise tourism in India. Through disciplined execution of these strategies, the company seeks to transform fragmented offerings into a cohesive national cruise tourism network that benefits travellers, operators, destinations, and the broader tourism economy.
              </p>
            </div>
          </div>
        </section>

        <div style={{ height: "80px" }}></div>

        {/* 4. THE CRAFT (STORYTELLING SECTION) */}
        <section className="ap-craft">
          <div className="ap-container">
            <div className="ap-craft-wrapper">
              <div className="ap-craft-image">
                <img src={cruise2} alt="Vessel Craft" />
                <div className="ap-image-caption">
                  Our flagship vessels are engineered for the shallow waters of
                  the Ganges and the vastness of the Brahmaputra.
                </div>
              </div>
              <div className="ap-craft-text">
                <h2 className="ap-sec-title">Engineering Excellence</h2>
                <ul className="ap-craft-list">
                  <li>
                    <div className="l-idx">1</div>
                    <div className="l-content">
                      <strong>Diverse Operator Vessels</strong> Crossindia
                      Cruises lists experiences operated by verified cruise and
                      boat operators across India, ranging from premium river
                      cruises to regional and community-led boating experiences.
                      Partner vessels are designed and operated according to the
                      requirements of their routes and waterways, including
                      shallow-draft configurations suitable for India’s inland
                      rivers, while adhering to applicable safety and
                      operational standards.
                    </div>
                  </li>
                  <li>
                    <div className="l-idx">2</div>
                    <div className="l-content">
                      <strong>Fresh Local Food</strong> We believe food is a
                      gateway to culture. Our onboard chefs source fresh,
                      seasonal ingredients daily from local riverside villages
                      to create a menu that celebrates regional flavors while
                      meeting global gourmet standards.
                    </div>
                  </li>
                  <li>
                    <div className="l-idx">3</div>
                    <div className="l-content">
                      <strong>Expert Guides</strong> More than just a cruises,
                      we offer a learning experience. Every shore excursion is
                      led by professional naturalists and historians who provide
                      deep context on the wildlife, heritage, and stories of the
                      India you see from the deck.
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 5. MOMENTS (EXTENDED GALLERY) */}
        <section className="ap-moments">
          <div className="ap-container">
            <div className="ap-section-header-cntrd">
              <span className="ap-sub-label">JOURNEY SNAPSHOTS</span>
              <h2 className="ap-sec-title-centered">Unforgettable Moments</h2>
            </div>
          </div>
          <div className="ap-container-wide">
            <div className="ap-moments-grid">
              <div className="moment-cell big">
                <img src={cruise3} alt="Wind in Our Sails" loading="lazy" />
                <div className="cell-overlay">
                  <span>Wind in Our Sails</span>
                </div>
              </div>
              <div className="moment-cell">
                <img src={cruise4} alt="Journey Beyond" loading="lazy" />
                <div className="cell-overlay">
                  <span>Journey Beyond the Ordinary</span>
                </div>
              </div>
              <div className="moment-cell">
                <img src={cruise6} alt="Night Sail" loading="lazy" />
                <div className="cell-overlay">
                  <span>The Serenity of Night Sailing</span>
                </div>
              </div>
              <div className="moment-cell">
                <img src={sundarbansImg} alt="Sundarbans Mangrove" loading="lazy" />
                <div className="cell-overlay">
                  <span>Sundarban Mangrove Trails</span>
                </div>
              </div>
              <div className="moment-cell">
                <img src={godavariImg} alt="Sunset Cruise" loading="lazy" />
                <div className="cell-overlay">
                  <span>Golden Hour on the Deck</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 6. FINAL CALL (CLEAN CTA) */}
        <section className="ap-final-cta">
          {/* <img src={ankorImg} alt="" className="ap-cta-section-decoration1 left" /> */}
          <img
            src={sketchShip}
            alt=""
            className="ap-cta-section-decoration right"
          />
          <div className="ap-cta-container">
            <motion.div className="ap-cta-card" whileHover={{ scale: 1.01 }}>
              <h2 className="ap-cta-heading">The River is Calling</h2>
              <p className="ap-cta-text">
                Embark on a voyage where soulful discovery meets the untamed
                beauty of India’s legendary waterways.
              </p>
              <div className="ap-cta-actions">
                <Link to="/#routes" className="ap-btn-primary">
                  EXPLORE ROUTES
                </Link>
              </div>
            </motion.div>
          </div>
        </section>
      </main >
      <div style={{ height: "80px" }}></div>
      <Footer />
    </div >
  );
};

export default AboutPage;
