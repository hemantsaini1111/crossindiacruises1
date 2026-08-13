import React, { useState, useEffect, useRef } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useSpring,
} from "framer-motion";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Anchor,
  MapPin,
  Wind,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import "./Hero.css";

// Assets
import image5 from "../assets/andaman/a16.jpeg";
import pirateImage from "../assets/Adventure Pirate Party - CrossIndia Cruises.png";
import mobile11 from "../assets/mobile11.png";
import hero11 from "../assets/hero11.png";

// Mobile Assets (You can replace these with your specific mobile images)
// import mobileImage1 from '../assets/indiancruise1.webp';
// import mobileImage2 from '../assets/indiancruise2.jpg';
import heroimage4 from "../assets/heroimage4.png";
import heroimagemobile2 from "../assets/heroimagemobile2.jpeg";
import herosliderimage4 from "../assets/indiancruise1.webp";

import tornPaperDivider from "../assets/tornpapersection_divider - Copy.png";
import { RIVER_HERITAGE_LOCATION_PARAM } from "../config/riverHeritageDiscover";

type HeroSlide = {
  image: string;
  mobileImage: string;
  tag: string;
  title: string;
  subtitle: string;
  description: string;
  btn1: { text: string; link: string };
  btn2?: { text: string; link: string };
  theme?: string;
  alignRight?: boolean;
  titleClassName?: string;
};

const slides: HeroSlide[] = [
  {
    image: "/hero12.png",
    mobileImage: "/mobile1.png",
    tag: "CROSSINDIA CRUISES · SINGAPORE MARITIME WEEK 2026",
    title: "REPRESENTING INDIA",
    subtitle: "ON THE GLOBAL STAGE",
    description:
      "CrossIndia Cruises showcased India's first verified cruise digital platform at Singapore Maritime Week — connecting India's rivers and coastlines to the world.",
    btn1: { text: "Explore Our Journey →", link: "/blog/crossindia-cruises-at-singapore-maritime-week-showcasing-indias-cruise-digital-platform-on-a-global-stage" },
    theme: "theme-sunset",
    alignRight: true,
    titleClassName: "h-title-representing-india",
  },
  {
    image: hero11,
    mobileImage: hero11,
    tag: "SUNDARBANS ILISH SEASON EXPEDITION",
    title: "Hilsa Festival",
    subtitle: "SUNDERBANS",
    description:
      "Bengal's Hilsa-Dedicated Culinary Voyage. Sail through mangrove waterways and feast on Ilish prepared in every traditional Bengali style, deep in the heart of the Sundarbans.",
    btn1: { text: "Explore Now", link: "/itinerary/ilish-festival-sundarbans" },
    theme: "theme-sunset",
  },
  {
    image: pirateImage,
    mobileImage: mobile11,
    tag: "⚓ SUNDERBANS SOUTH ROUTE EXPEDITION",
    title: "PIRATES PARTY",
    subtitle: "ADVENTURE BOAT EXPEDITION",
    description:
      "India's Only Pirate-Themed Coastal Expedition Experience. Sail through mangrove waterways, remote islands, and the untamed beauty of the Sundarbans.",
    btn1: { text: "Explore Now", link: "/itinerary/sunderbanspiratesparty" },
    theme: "theme-sunset",
  },
  {
    image: heroimage4,
    mobileImage: heroimagemobile2,
    tag: "STARDREAM CRUISES · OFFICIAL VOYAGE PARTNER",
    title: "DREAM BEYOND",
    subtitle: "THE HORIZON",
    description:
      "Handpicked voyages by StarDream Cruises, available on CrossIndia — India's first verified cruise platform.",
    btn1: {
      text: "Explore Voyages",
      link: "/discover?location=StarDream&partner=stardream",
    },
    theme: "theme-sunset",
  },

  {
    image: image5,
    mobileImage: image5,
    tag: "ANDAMAN AND NICOBAR TROPICAL WILDERNESS",
    title: "Tropical",
    subtitle: "Summer Escape",
    description:
      "Pristine beaches, vibrant coral reefs, and the raw allure of untouched nature. Sailing May & June 2026.",
    btn1: { text: "Explore Now", link: "/discover?location=Andaman" },
    theme: "theme-andaman",
  },
  /*
  {
    image: mobileImage1,
    mobileImage: mobileImage1,
    tag: "THE GOLD STANDARD OF RIVER CRUISING",
    title: "Celestial",
    subtitle: "Voyages",
    description: "Navigate the sacred currents of the Ganges on our flagship premium vessels.",
    btn1: { text: "Explore Experiences", link: "/discover" },
    btn2: { text: "Explore by destination", link: "/explore-destinations" }
  },
  {
    image: mobileImage2,
    mobileImage: mobileImage2,
    tag: "THE GOLD STANDARD OF RIVER CRUISING",
    title: "Untamed",
    subtitle: "Frontiers",
    description: "Witness the wild majesty of the Brahmaputra, where nature and tradition collide.",
    btn1: { text: "Explore Experiences", link: "/discover" },
    btn2: { text: "Explore by destination", link: "/explore-destinations" }
  },
  */
  {
    image: herosliderimage4,
    mobileImage: herosliderimage4,
    tag: "THE GOLD STANDARD OF RIVER CRUISING",
    title: "Eternal",
    subtitle: "Heritage",
    description:
      "Sail West Bengal’s great waterways—from the Hooghly’s heritage corridors to the Sundarbans’ tidal creeks—where Bengal’s river culture, wildlife, and timeless delta light come together in refined comfort.",
    btn1: {
      text: "Explore Experiences",
      link: `/discover?location=${RIVER_HERITAGE_LOCATION_PARAM}`,
    },
  },
];

const Hero: React.FC = () => {
  const currentSlides = (() => {
    const celestial = slides.find((s) => s.title === "Celestial");
    const others = slides.filter((s) => s.title !== "Celestial");
    return celestial ? [celestial, ...others] : slides;
  })();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const springConfig = { stiffness: 100, damping: 30, restDelta: 0.001 };
  const y = useSpring(
    useTransform(scrollYProgress, [0, 1], [0, 300]),
    springConfig,
  );
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  useEffect(() => {
    if (isPaused) return;

    const timer = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % currentSlides.length);
    }, 3600);
    return () => clearInterval(timer);
  }, [currentSlides.length, isPaused]);

  const pauseTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleMouseEnter = () => {
    // Only execute hover logic if the device supports hover (desktop)
    const supportsHover =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover)").matches;
    if (!supportsHover) return;

    if (pauseTimeoutRef.current) {
      clearTimeout(pauseTimeoutRef.current);
      pauseTimeoutRef.current = null;
    }
    setIsPaused(true);
  };

  const handleMouseLeave = () => {
    // Only execute hover logic if the device supports hover (desktop)
    const supportsHover =
      typeof window !== "undefined" &&
      window.matchMedia("(hover: hover)").matches;
    if (!supportsHover) return;

    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => {
      setIsPaused(false);
      // Advance to next slide when resuming from hover on desktop
      setCurrentIndex((prevIdx) => (prevIdx + 1) % currentSlides.length);
      pauseTimeoutRef.current = null;
    }, 2500);
  };

  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    if (currentIndex >= currentSlides.length) {
      setCurrentIndex(0);
    }
  }, [currentSlides.length, currentIndex]);

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPaused(true);
    setCurrentIndex((prev) => (prev + 1) % currentSlides.length);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsPaused(true);
    setCurrentIndex(
      (prev) => (prev - 1 + currentSlides.length) % currentSlides.length,
    );
  };

  return (
    <section
      className={`h-premium-container ${currentSlides[currentIndex]?.theme || ""}`}
      ref={containerRef}
      id="home"
      onClick={(e) => {
        // On mobile, toggle pause state on tap if not clicking a control
        const isMobile =
          typeof window !== "undefined" &&
          !window.matchMedia("(hover: hover)").matches;

        if (isMobile) {
          const target = e.target as HTMLElement;
          // Prevent pausing if clicking on a button or navigation arrow
          if (target.closest("button") || target.closest("a")) return;

          setIsPaused((prev) => !prev);
        }
      }}
    >
      {/* 0. DESKTOP NAVIGATION ARROWS */}
      <div
        className="h-desktop-arrows"
        onMouseEnter={(e) => e.stopPropagation()}
        onMouseLeave={(e) => e.stopPropagation()}
      >
        <button
          className="h-arrow-btn prev"
          onClick={handlePrev}
          aria-label="Previous slide"
        >
          <ChevronLeft size={24} />
        </button>
        <button
          className="h-arrow-btn next"
          onClick={handleNext}
          aria-label="Next slide"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* MOBILE NAVIGATION ARROWS */}
      <div className="h-mobile-arrows">
        <button
          className="h-mobile-arrow-btn prev"
          onClick={handlePrev}
          aria-label="Previous slide"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          className="h-mobile-arrow-btn next"
          onClick={handleNext}
          aria-label="Next slide"
        >
          <ChevronRight size={20} />
        </button>
      </div>
      {/* 1. LAYERED BACKGROUND SLIDESHOW */}
      <div
        className="h-premium-bg"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <AnimatePresence>
          <motion.div
            key={currentIndex}
            className="h-premium-slide"
            initial={{ opacity: 0, scale: 1.15 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              opacity: { duration: 1.5, ease: "easeInOut" },
              scale: { duration: 7, ease: "easeOut" },
            }}
          >
            <picture>
              <source
                media="(max-width: 768px)"
                srcSet={currentSlides[currentIndex]?.mobileImage}
              />
              <img
                src={currentSlides[currentIndex]?.image}
                alt={currentSlides[currentIndex]?.title}
                className="h-premium-media"
              />
            </picture>
          </motion.div>
        </AnimatePresence>
        <div className="h-premium-overlay" />
      </div>

      {/* 2. MAIN CONTENT AREA */}
      <div
        className={`h-premium-content-wrapper ${currentSlides[currentIndex]?.alignRight ? 'align-right' : ''}`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <motion.div className="h-premium-main" style={{ y, opacity }}>
          <div className={`h-premium-header ${currentSlides[currentIndex]?.alignRight ? 'align-right' : ''}`}>
            <AnimatePresence mode="wait">
              <motion.div
                key={currentIndex}
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: "easeIn" }}
                style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "inherit" }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
                  className="h-premium-tag"
                >
                  <Anchor size={14} className="h-tag-icon" />
                  <span>{currentSlides[currentIndex]?.tag}</span>
                </motion.div>

                <motion.h1
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.6, delay: 0.35, ease: "easeOut" }}
                  className={`h-premium-title ${currentSlides[currentIndex]?.titleClassName || ''}`}
                >
                  <span className="title-thin">
                    {currentSlides[currentIndex]?.title}
                  </span>
                  <br />
                  <span className="title-bold">
                    {currentSlides[currentIndex]?.subtitle}
                  </span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
                  className="h-premium-desc"
                >
                  {currentSlides[currentIndex]?.description}
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -15 }}
                  transition={{ duration: 0.6, delay: 0.85, ease: "easeOut" }}
                  className="h-premium-actions"
                >
                  <div className="h-actions-row">
                    <button
                      className="h-btn-primary"
                      onClick={(e) => {
                        e.stopPropagation();
                        navigate(currentSlides[currentIndex]?.btn1.link);
                      }}
                    >
                      <span>{currentSlides[currentIndex]?.btn1.text}</span>
                      <ArrowRight size={18} className="h-btn-arrow" />
                    </button>
                    {currentSlides[currentIndex]?.btn2 && (
                      <button
                        className="h-btn-secondary"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(currentSlides[currentIndex]?.btn2!.link);
                        }}
                      >
                        <span>{currentSlides[currentIndex]?.btn2!.text}</span>
                        <ArrowRight size={18} className="h-btn-arrow" />
                      </button>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>

        {/* 3. SIDEBAR NAVIGATION / PROGRESS */}
        <div
          className="h-premium-nav"
          onMouseEnter={(e) => e.stopPropagation()}
          onMouseLeave={(e) => e.stopPropagation()}
        >
          {currentSlides.map((_, idx) => (
            <div
              key={idx}
              className={`h-nav-dot ${idx === currentIndex ? "active" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
            >
              <div className="h-dot-inner" />
              <span className="h-dot-label">0{idx + 1}</span>
            </div>
          ))}
        </div>

        {/* 4. FLOATING INFO BAR */}
        <motion.div
          className="h-premium-footer"
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.2 }}
        >
          <div className="footer-item">
            <MapPin size={18} className="f-icon" />
            <div className="f-text">
              <span className="f-label">Next Sail</span>
              <span className="f-value">Ganges Delta, WB</span>
            </div>
          </div>
          <div className="footer-divider" />
          <div className="footer-item">
            <Wind size={18} className="f-icon" />
            <div className="f-text">
              <span className="f-label">Current Route</span>
              <span className="f-value">The Sacred Circuit</span>
            </div>
          </div>
          <div className="footer-scroll">
            <div className="scroll-line" />
            <span>SCROLL</span>
          </div>
        </motion.div>
      </div>

      {/* 5. TORN PAPER TRANSITION */}
      <div className="h-premium-divider">
        <img src={tornPaperDivider} alt="" className="h-torn-edge" />
      </div>
    </section>
  );
};

export default Hero;
