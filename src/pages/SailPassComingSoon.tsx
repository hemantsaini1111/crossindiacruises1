import React, { useState, useRef } from 'react';
import { motion, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { Link } from 'react-router-dom';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import sailpassCard from '../assets/sailpass_card.png';
import './SailPassComingSoon.css';

const SailPassComingSoon: React.FC = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [isHoveringCard, setIsHoveringCard] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-150, 150], [15, -15]), { stiffness: 300, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX, [-150, 150], [-15, 15]), { stiffness: 300, damping: 30 });
  const glareX = useTransform(mouseX, [-150, 150], [0, 100]);
  const glareY = useTransform(mouseY, [-150, 150], [0, 100]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    mouseX.set(e.clientX - centerX);
    mouseY.set(e.clientY - centerY);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
    setIsHoveringCard(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim()) {
      setSubmitted(true);
    }
  };

  const particles = Array.from({ length: 30 }, (_, i) => i);

  return (
    <div className="sailpass-cs-page">
      <SEO
        title="SailPass — Coming Soon | CrossIndia Cruises"
        description="India's first exclusive cruise membership programme is almost here. Join the waitlist to be among the first to unlock SailPass privileges."
        keywords="SailPass, coming soon, cruise membership, CrossIndia Cruises"
        url="/sailpass"
      />
      <TopBar />
      <Navbar />

      <main className="sailpass-cs-main">
        {/* Animated background */}
        <div className="sailpass-cs-bg">
          <div className="bg-gradient-orb orb-1" />
          <div className="bg-gradient-orb orb-2" />
          <div className="bg-gradient-orb orb-3" />
          {/* Floating particles */}
          {particles.map((i) => (
            <div
              key={`particle-${i}`}
              className="cs-particle"
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 8}s`,
                animationDuration: `${6 + Math.random() * 8}s`,
              }}
            />
          ))}
          {/* Wave SVG */}
          <div className="cs-waves-container">
            <svg className="cs-wave wave-1" viewBox="0 0 1440 120" preserveAspectRatio="none">
              <path d="M0,60 C360,120 1080,0 1440,60 L1440,120 L0,120 Z" />
            </svg>
            <svg className="cs-wave wave-2" viewBox="0 0 1440 120" preserveAspectRatio="none">
              <path d="M0,80 C480,20 960,100 1440,40 L1440,120 L0,120 Z" />
            </svg>
          </div>
        </div>

        <div className="sailpass-cs-content">
          {/* Back link */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="cs-back-link-wrapper"
          >
            <Link to="/" className="cs-back-link">
              ← Back to Home
            </Link>
          </motion.div>

          {/* Header */}
          <motion.div
            className="cs-header"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          >
            <div className="cs-brand-badge">
              <span>CROSSINDIA CRUISES</span>
            </div>

            <h1 className="cs-title">
              <span className="cs-title-sail">Sail</span>
              <span className="cs-title-pass">Pass</span>
            </h1>

            <p className="cs-subtitle">
              India's first exclusive cruise membership is setting sail.
              <br />
              <span className="cs-subtitle-highlight">Something extraordinary is on the horizon.</span>
            </p>
          </motion.div>

          {/* 3D Card */}
          <motion.div
            className="cs-card-scene"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.3, ease: 'easeOut' }}
          >
            <motion.div
              ref={cardRef}
              className="cs-card-wrapper"
              style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
              onMouseMove={handleMouseMove}
              onMouseEnter={() => setIsHoveringCard(true)}
              onMouseLeave={handleMouseLeave}
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            >
              <img
                src={sailpassCard}
                alt="SailPass Signature Membership Card"
                className="cs-card-img"
                draggable={false}
              />
              {/* Glare effect */}
              <motion.div
                className="cs-card-glare"
                style={{
                  background: `radial-gradient(circle at ${glareX.get()}% ${glareY.get()}%, rgba(255,255,255,0.25) 0%, transparent 60%)`,
                  opacity: isHoveringCard ? 1 : 0,
                }}
              />
              {/* Card reflection */}
              <div className="cs-card-reflection" />
            </motion.div>
          </motion.div>

          {/* Coming Soon Label */}
          <motion.div
            className="cs-coming-soon-label"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
          >
            <div className="cs-label-inner">
              <div className="cs-label-dot" />
              <span>COMING SOON</span>
              <div className="cs-label-dot" />
            </div>
          </motion.div>

          {/* Description */}
          <motion.div
            className="cs-description"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.8 }}
          >
            <p>
              Unlock exclusive discounts, priority access, and unparalleled privileges
              across cruises and luxury yachts across India. Be the first to know when
              your SailPass is ready to set sail.
            </p>
          </motion.div>

          {/* Email Form */}
          <motion.div
            className="cs-notify-section"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1 }}
          >
            {!submitted ? (
              <>
                <p className="cs-notify-label">Get notified when we launch</p>
                <form className="cs-email-form" onSubmit={handleSubmit}>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="cs-email-input"
                    required
                    id="sailpass-notify-email"
                  />
                  <motion.button
                    type="submit"
                    className="cs-notify-btn"
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.97 }}
                  >
                    Notify Me
                  </motion.button>
                </form>
              </>
            ) : (
              <motion.div
                className="cs-success-msg"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5 }}
              >
                <div className="cs-success-icon">🎉</div>
                <h3>You're on the list!</h3>
                <p>We'll notify you the moment SailPass launches. Prepare to sail in style.</p>
              </motion.div>
            )}
          </motion.div>


        </div>
      </main>

      <Footer />
    </div>
  );
};

export default SailPassComingSoon;
