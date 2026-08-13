import React from 'react';
import { Link } from 'react-router-dom';
import { Linkedin, Instagram, Youtube, Facebook } from 'lucide-react';
import './Footer.css';
import compassImage from '../assets/directioon_compss2.png';
import logo from '../assets/logo.png';

const Footer: React.FC = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <img src={compassImage} alt="Compass" className="footer-compass" />
        <div className="footer-content">
          <div className="footer-section">
            <img src={logo} alt="Crossindia Cruises Logo" className="footer-logo" />
            <p>Your gateway to India's beautiful waterways</p>
          </div>
          <div className="footer-section">
            <h4>Quick Links</h4>
            <ul>
              <li><Link to="/">Home</Link></li>
              <li><Link to="/about">About Us</Link></li>
              <li><Link to="/destinations">Destinations</Link></li>
              <li><Link to="/routes">Routes</Link></li>
              <li><Link to="/gallery">Gallery</Link></li>
              <li><Link to="/collaborate">Collaborate with Us</Link></li>
              <li><Link to="/pnr-lookup">Track Your Tour</Link></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>SailPass</h4>
            <ul>
              <li><Link to="/sailpass">SailPass Membership</Link></li>
              <li><Link to="/sailpass/community">SailPass Community</Link></li>
              <li><Link to="/sailpass/register?tier=signature">Join SailPass</Link></li>
              <li><Link to="/dashboard/sailpass">Member Dashboard</Link></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Legal</h4>
            <ul>
              <li><Link to="/terms-and-conditions">Terms and Conditions</Link></li>
              <li><Link to="/privacy-policy">Privacy Policy</Link></li>
            </ul>
          </div>
          <div className="footer-section">
            <h4>Contact</h4>
            <p>Email: info@crossindiacruises.com</p>
            <p><Link to="/contact">Contact Us</Link></p>
            {/* <p>Phone: +91 XXX XXX XXXX</p> */}
            <div className="footer-social-links">
              <a
                href="https://www.instagram.com/crossindia_cruises/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow us on Instagram"
                className="social-link"
              >
                <Instagram size={20} />
              </a>
              <a
                href="https://www.youtube.com/channel/UCuYkV-7_QymBE25gtlldBPw"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Subscribe to our YouTube channel"
                className="social-link"
              >
                <Youtube size={20} />
              </a>
              <a
                href="https://www.facebook.com/crossindiacruises"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow us on Facebook"
                className="social-link"
              >
                <Facebook size={20} />
              </a>
              <a
                href="https://www.linkedin.com/company/crossindia-cruises/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Follow us on LinkedIn"
                className="social-link"
              >
                <Linkedin size={20} />
              </a>
            </div>
          </div>

        </div>
        <div className="footer-bottom">
          <p>All rights reserved Crossindia Cruises Pvt Ltd</p>
          <div style={{ height: '10px' }}></div>
          <p style={{ fontSize: '0.85rem', opacity: 0.8 }}>
            <Link to="/terms-and-conditions" style={{ marginRight: '15px' }}>Terms</Link>
            <Link to="/privacy-policy">Privacy</Link>
          </p>
          <div style={{ height: '20px' }}></div>
          <p className="developer-credit">Designed & Developed by Apparotech Innovation</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

