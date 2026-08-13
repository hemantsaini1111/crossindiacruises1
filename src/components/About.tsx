import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import "./About.css";

// Fixed Imports: Changed "../../" to "../" because the file is currently in src/components/
import g1 from "../assets/gallery/albatross-and-jibon-tori.jpg";
import g2 from "../assets/gallery/bamboo-kebab-preparation.jpg";
import g3 from "../assets/gallery/bandel-church.jpg";
import g4 from "../assets/gallery/barren-island-aka-new (1).jpg";
import g5 from "../assets/gallery/barren-island-aka-new (2).jpg";
import g6 from "../assets/gallery/barren-island-aka-new (3).jpg";
import g7 from "../assets/gallery/barren-island-aka-new.jpg";
import g8 from "../assets/gallery/barren-island.jpg";
import g9 from "../assets/gallery/bengal-hooghly-heritage (1).jpg";
import g10 from "../assets/gallery/bengal-hooghly-heritage (2).jpg";
import g11 from "../assets/gallery/bengal-hooghly-heritage (3).jpg";
import g12 from "../assets/gallery/bengal-hooghly-heritage.jpg";
import g13 from "../assets/gallery/black-gate.jpg";
import g14 from "../assets/gallery/boat-tour-of-sundarbans.jpg";
import g15 from "../assets/gallery/bridge-at-bandel.jpg";
import g16 from "../assets/gallery/caption (1).jpg";
import g17 from "../assets/gallery/caption (2).jpg";
import g18 from "../assets/gallery/caption.jpg";
import g19 from "../assets/gallery/crossindia-travel-to (1).jpg";
import g20 from "../assets/gallery/crossindia-travel-to (2).jpg";
import g21 from "../assets/gallery/crossindia-travel-to (3).jpg";
import g22 from "../assets/gallery/crossindia-travel-to (4).jpg";
import g23 from "../assets/gallery/crossindia-travel-to (5).jpg";
import g24 from "../assets/gallery/crossindia-travel-to (6).jpg";
import g25 from "../assets/gallery/crossindia-travel-to (7).jpg";
import g26 from "../assets/gallery/crossindia-travel-to (8).jpg";
import g27 from "../assets/gallery/crossindia-travel-to (9).jpg";
import g28 from "../assets/gallery/crossindia-travel-to.jpg";
import g29 from "../assets/gallery/dawn.jpg";
import g30 from "../assets/gallery/getlstd-property-photo.jpg";
import g31 from "../assets/gallery/jesus.jpg";
import g32 from "../assets/gallery/night-sail.jpg";
import g33 from "../assets/gallery/photo1jpg (1).jpg";
import g34 from "../assets/gallery/photo1jpg.jpg";
import g35 from "../assets/gallery/photo5jpg.jpg";
import g36 from "../assets/gallery/pirate-party-by-crossindia.jpg";
import g37 from "../assets/gallery/pirates-party-stop-at.jpg";
import g38 from "../assets/gallery/red-crab.jpg";
import g39 from "../assets/gallery/sundarban-pirates-party14.jpg";
import g40 from "../assets/gallery/sundarbans-mangrove.jpg";
import g41 from "../assets/gallery/sunset-from-the-cruise.jpg";
import g42 from "../assets/gallery/wind-in-our-sails.jpg";

// Import the divider image
import tornPaperDivider from "../assets/tornpapersection_divider - Copy2.png";

// Import sketch ship image
import sketchShip from "../assets/sketchdesign/sketchship.png";

// Import ankor image
import ankorImage from "../assets/sketchdesign/ankorimage.png";

const About: React.FC = () => {
  const [currentIndices, setCurrentIndices] = useState([0, 0, 0, 0]);

  // All imported gallery images
  const allGalleryImages = [
    g1, g2, g3, g4, g5, g6, g7, g8, g9, g10,
    g11, g12, g13, g14, g15, g16, g17, g18, g19, g20,
    g21, g22, g23, g24, g25, g26, g27, g28, g29, g30,
    g31, g32, g33, g34, g35, g36, g37, g38, g39, g40,
    g41, g42
  ];

  // Distribute all images into 4 groups for the cube rotation
  const imageGroups = [
    allGalleryImages.filter((_, i) => i % 4 === 0),
    allGalleryImages.filter((_, i) => i % 4 === 1),
    allGalleryImages.filter((_, i) => i % 4 === 2),
    allGalleryImages.filter((_, i) => i % 4 === 3),
  ];

  const altTexts = [
    "Premium River Cruise",
    "Coastal Cruise",
    "Backwater Cruise",
    "Boutique Yacht"
  ];

  useEffect(() => {
    let cardToUpdate = 0;
    const intervalId = setInterval(() => {
      // Check current layout mode
      const isMobile = window.innerWidth <= 768;
      const count = isMobile ? 2 : 4;

      // Adjust index if we switched modes
      if (cardToUpdate >= count) {
        cardToUpdate = 0;
      }

      setCurrentIndices((prev) => {
        const next = [...prev];
        next[cardToUpdate] = next[cardToUpdate] + 1;
        return next;
      });
      cardToUpdate = (cardToUpdate + 1) % count;
    }, 1500);

    return () => clearInterval(intervalId);
  }, []);

  return (
    <section id="about" className="about">
      {/* Ankor Image Decoration */}
      <div className="ankor-image-decoration">
        <img
          src={ankorImage}
          alt="Ankor Image Illustration"
          className="ankor-image"
        />
      </div>

      <div className="about-container">
        {/* Text Section */}
        <div className="about-content">
          <h2 className="about-title">About Crossindia Cruises</h2>
          <p className="about-text desktop-text">
            Crossindia Cruises is a specialized platform dedicated to promoting
            boat and cruise tours across India. We connect travelers with
            verified tour operators while also offering our own curated cruise
            and boating experiences. Our focus is to make India’s rivers,
            coasts, and waterways accessible through well-presented, bookable,
            and reliable tour products that you can trust.
          </p>
          <p className="about-text mobile-text">
            Crossindia Cruises connects you with India's best verified river and coastal experiences. We make exploring India's waterways simple, reliable, and trustworthy.
          </p>
        </div>

        {/* Image Cubes Section */}
        <div className="cruise-gallery">
          {imageGroups.map((group, index) => (
            <div key={index} className="cruise-cube">
              <div className="cube-image-container">
                {group.map((src, imgIndex) => {
                  const isActive =
                    imgIndex === currentIndices[index] % group.length;
                  return (
                    <img
                      key={imgIndex}
                      src={src}
                      alt={altTexts[index] || "Cruise Experience"}
                      className={`cube-image ${isActive ? "active" : ""}`}
                    />
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="about-footer">
          <p className="footer-text">
            Each journey is carefully crafted to provide an immersive experience
            of India's diverse landscapes and rich cultural heritage.
          </p>
          <Link to="/about" className="about-know-more-btn">
            Know More <ArrowRight size={16} />
          </Link>
        </div>
      </div>

      {/* Sketch Ship Decoration */}
      <div className="sketch-ship-decoration">
        <img
          src={sketchShip}
          alt="Sketch Ship Illustration"
          className="sketch-ship-image"
        />
      </div>

      {/* Added Divider Section */}
      <div className="about-divider">
        <img
          src={tornPaperDivider}
          alt="Section Divider"
          className="divider-image"
        />
      </div>
    </section>
  );
};

export default About;
