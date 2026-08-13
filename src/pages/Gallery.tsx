import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, type Variants } from 'framer-motion';
import { X, ChevronLeft, ChevronRight } from 'lucide-react';
import { TopBar, Navbar, Footer } from '../components';
import SEO from '../components/SEO';
import './Gallery.css';

// Import editorial assets
import tornPaperDivider from '../assets/tornpapersection_divider - Copy.png';

// Full Editorial Archive Imports (42 captures)
import g1 from '../assets/gallery/albatross-and-jibon-tori.jpg';
import g2 from '../assets/gallery/bamboo-kebab-preparation.jpg';
import g3 from '../assets/gallery/bandel-church.jpg';
import g4 from '../assets/gallery/barren-island-aka-new (1).jpg';
import g5 from '../assets/gallery/barren-island-aka-new (2).jpg';
import g6 from '../assets/gallery/barren-island-aka-new (3).jpg';
import g7 from '../assets/gallery/barren-island-aka-new.jpg';
import g8 from '../assets/gallery/barren-island.jpg';
import g9 from '../assets/gallery/bengal-hooghly-heritage (1).jpg';
import g10 from '../assets/gallery/bengal-hooghly-heritage (2).jpg';
import g11 from '../assets/gallery/bengal-hooghly-heritage (3).jpg';
import g12 from '../assets/gallery/bengal-hooghly-heritage.jpg';
import g13 from '../assets/gallery/black-gate.jpg';
import g14 from '../assets/gallery/boat-tour-of-sundarbans.jpg';
import g15 from '../assets/gallery/bridge-at-bandel.jpg';
import g16 from '../assets/gallery/caption (1).jpg';
import g17 from '../assets/gallery/caption (2).jpg';
import g18 from '../assets/gallery/caption.jpg';
import g19 from '../assets/gallery/crossindia-travel-to (1).jpg';
import g20 from '../assets/gallery/crossindia-travel-to (2).jpg';
import g21 from '../assets/gallery/crossindia-travel-to (3).jpg';
import g22 from '../assets/gallery/crossindia-travel-to (4).jpg';
import g23 from '../assets/gallery/crossindia-travel-to (5).jpg';
import g24 from '../assets/gallery/crossindia-travel-to (6).jpg';
import g25 from '../assets/gallery/crossindia-travel-to (7).jpg';
import g26 from '../assets/gallery/crossindia-travel-to (8).jpg';
import g27 from '../assets/gallery/crossindia-travel-to (9).jpg';
import g28 from '../assets/gallery/crossindia-travel-to.jpg';
import g29 from '../assets/gallery/dawn.jpg';
import g30 from '../assets/gallery/getlstd-property-photo.jpg';
import g31 from '../assets/gallery/jesus.jpg';
import g32 from '../assets/gallery/night-sail.jpg';
import g33 from '../assets/gallery/photo1jpg (1).jpg';
import g34 from '../assets/gallery/photo1jpg.jpg';
import g35 from '../assets/gallery/photo5jpg.jpg';
import g36 from '../assets/gallery/pirate-party-by-crossindia.jpg';
import g37 from '../assets/gallery/pirates-party-stop-at.jpg';
import g38 from '../assets/gallery/red-crab.jpg';
import g39 from '../assets/gallery/sundarban-pirates-party14.jpg';
import g40 from '../assets/gallery/sundarbans-mangrove.jpg';
import g41 from '../assets/gallery/sunset-from-the-cruise.jpg';
import g42 from '../assets/gallery/wind-in-our-sails.jpg';

const galleryImages = [
    { id: 1, src: g1, title: 'Albatross & Jibon Tori', category: 'THE FLEET', desc: 'A majestic study of our premier vessels navigating the sacred Hooghly delta.' },
    { id: 2, src: g2, title: 'Bamboo Culinary Arts', category: 'CUISINE', desc: 'Traditional smoke-infused cooking techniques passed down through generations.' },
    { id: 3, src: g3, title: 'Echoes of Bandel', category: 'HERITAGE', desc: 'The architectural skeleton of historical Bengal, whispering stories of colonial trade.' },
    { id: 11, src: g11, title: 'Copper Twilight', category: 'SCENIC', desc: 'The heavy atmospheric glow of a Bengal sunset captured from the deck.' },
    { id: 4, src: g4, title: 'Volcanic Frontier I', category: 'EXOTIC', desc: 'The stark, dramatic landscape of Barren Island rising from the Andaman depths.' },
    { id: 5, src: g5, title: 'Azure Horizons', category: 'EXOTIC', desc: 'Crystalline waters meeting the volcanic ash shores of India\'s only active volcano.' },
    { id: 6, src: g6, title: 'Lava Fields', category: 'EXOTIC', desc: 'A rare glimpse into the geological heart of the subcontinent.' },
    { id: 7, src: g7, title: 'The Ash Coast', category: 'EXOTIC', desc: 'Where the black earth meets the vibrant life of the tropical sea.' },
    { id: 8, src: g8, title: 'Island Solitude', category: 'EXOTIC', desc: 'Remote exploration at the edge of the Indian maritime territory.' },
    { id: 9, src: g9, title: 'The Merchant\'s Path', category: 'HISTORY', desc: 'Navigating the same routes that once defined global commerce.' },
    { id: 10, src: g10, title: 'Riverside Ruins', category: 'HERITAGE', desc: 'Structural beauty in decay along the banks of the sacred river.' },
    { id: 12, src: g12, title: 'Hooghly Heritage', category: 'HISTORY', desc: 'Archival views of the riverfront that served as the gateway to the Orient.' },
    { id: 13, src: g13, title: 'The Black Gate', category: 'ARCHITECTURAL', desc: 'A portal through time, standing guard over the historical riverfront.' },
    { id: 14, src: g14, title: 'Deep Mangrove', category: 'WILDLIFE', desc: 'Penetrating the silence of the world\'s largest mangrove ecosystem.' },
    { id: 15, src: g15, title: 'Suspension & Flow', category: 'ENGINEERING', desc: 'The modern steel marvel of Bandel Bridge contrasting with ancient river life.' },
    { id: 16, src: g16, title: 'Voyager\'s Rest', category: 'LIFESTYLE', desc: 'Moments of quiet reflection in our luxury onboard quarters.' },
    { id: 17, src: g17, title: 'The Galley', category: 'CUISINE', desc: 'Behind the scenes where our chefs orchestrate a symphony of spices.' },
    { id: 18, src: g18, title: 'Open Water', category: 'SCENIC', desc: 'The infinite blue of the Bay of Bengal as seen from the bow.' },
    { id: 19, src: g19, title: 'Rivernomads', category: 'CULTURE', desc: 'A portrait of the vibrant communities that call the river their home.' },
    { id: 20, src: g20, title: 'Deckside Serenity', category: 'LEISURE', desc: 'Finding peace in the gentle rhythm of the ship\'s movement.' },
    { id: 21, src: g21, title: 'Maritime Design', category: 'INTERIOR', desc: 'A fusion of nautical utility and boutique luxury aesthetics.' },
    { id: 22, src: g22, title: 'Expedition Ready', category: 'ADVENTURE', desc: 'Equipped for the most challenging deltaic explorations.' },
    { id: 23, src: g23, title: 'Coastal Light', category: 'SCENIC', desc: 'The interplay of salt air and golden rays at the river\'s mouth.' },
    { id: 24, src: g24, title: 'Voyage Journal', category: 'CHRONICLE', desc: 'A visual record of the path taken through the shifting sands of the delta.' },
    { id: 25, src: g25, title: 'The River Hotel', category: 'LANDSCAPE', desc: 'A unique architectural perspective from our land-based boutique escape.' },
    { id: 26, src: g26, title: 'Riverfront Path', category: 'LANDSCAPE', desc: 'Tracing the boundaries where the land yields to the river\'s embrace.' },
    { id: 27, src: g27, title: 'Night Shift', category: 'EXPERIENCE', desc: 'The mystical atmosphere of navigating the Ganges under moonlight.' },
    { id: 28, src: g28, title: 'Delta Blues', category: 'SCENIC', desc: 'The shifting hues of the water as we enter the tidal zones.' },
    { id: 29, src: g29, title: 'Aurora River', category: 'DAWN', desc: 'The first break of light over the horizon, changing the river\'s face.' },
    { id: 30, src: g30, title: 'Still Waters', category: 'PEACE', desc: 'Anchored in the heart of the mangrove wilderness.' },
    { id: 31, src: g31, title: 'Sacred Icon', category: 'FAITH', desc: 'Spiritual landmarks that serve as navigational beacons for locals.' },
    { id: 32, src: g32, title: 'Moonlit Navigation', category: 'EXPERIENCE', desc: 'The silent dance of the vessel through the darkened waters.' },
    { id: 33, src: g33, title: 'Estuary Life', category: 'NATURE', desc: 'Discovering the delicate flora that thrives in the saline mudflats.' },
    { id: 34, src: g34, title: 'Sundarbans Path', category: 'NATURE', desc: 'Tracing the narrow creeks where the tiger is the ultimate king.' },
    { id: 35, src: g35, title: 'Deck View', category: 'LEISURE', desc: 'Uninterrupted vistas of the river unfolding from the upper deck.' },
    { id: 36, src: g36, title: 'Pirate Gathering', category: 'FESTIVE', desc: 'Celebratory moments under the open sky of the Bengal delta.' },
    { id: 37, src: g37, title: 'Sandbank Soiree', category: 'LIFESTYLE', desc: 'Occasional pop-up gatherings on a disappearing river island.' },
    { id: 38, src: g38, title: 'Crimson Crab', category: 'WILDLIFE', desc: 'The vibrant fauna of the mangroves, captured in a rare moment of stillness.' },
    { id: 39, src: g39, title: 'The Pirate Party', category: 'FESTIVE', desc: 'Themed celebrations that ignite the spirit of the high seas.' },
    { id: 40, src: g40, title: 'Mangrove Majesty', category: 'NATURE', desc: 'The stratified beauty of the Sundarbans forest meeting the tide.' },
    { id: 41, src: g41, title: 'Floating Banquet', category: 'CUISINE', desc: 'Fine dining with the landscape of India sliding past your window.' },
    { id: 42, src: g42, title: 'Wind in Sails', category: 'ADVENTURE', desc: 'Capturing the raw energy of the river winds on our open-deck cruises.' }
];

const Gallery: React.FC = () => {
    const [selectedImage, setSelectedImage] = useState<number | null>(null);

    const { scrollY } = useScroll();
    const yHero = useTransform(scrollY, [0, 800], [0, 250]);
    const opacityHero = useTransform(scrollY, [0, 400], [1, 0]);

    useEffect(() => {
        window.scrollTo(0, 0);
    }, []);

    const openLightbox = (index: number) => {
        setSelectedImage(index);
        document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
        setSelectedImage(null);
        document.body.style.overflow = 'auto';
    };

    const showNext = () => {
        if (selectedImage !== null) {
            setSelectedImage((selectedImage + 1) % galleryImages.length);
        }
    };

    const showPrev = () => {
        if (selectedImage !== null) {
            setSelectedImage((selectedImage - 1 + galleryImages.length) % galleryImages.length);
        }
    };

    const itemVariants: Variants = {
        hidden: {
            opacity: 0,
            y: 40,
            scale: 0.94,
            rotate: -2
        },
        show: {
            opacity: 1,
            y: 0,
            scale: 1,
            rotate: 0,
            transition: {
                type: 'spring',
                stiffness: 80,
                damping: 18,
                mass: 1
            }
        }
    };

    // Sub-component for individual item animations
    const AnimatedGridItem = ({ image, index, onClick }: any) => {
        const ref = useRef(null);
        const { scrollYProgress } = useScroll({
            target: ref,
            offset: ["start end", "end start"]
        });

        const yParallax = useTransform(scrollYProgress, [0, 1], [-35, 35]);
        const smoothY = useSpring(yParallax, { stiffness: 100, damping: 30 });

        return (
            <motion.div
                ref={ref}
                variants={itemVariants}
                className="grid-item"
                onClick={onClick}
                initial="hidden"
                whileInView="show"
                whileHover={{
                    y: -15,
                    scale: 1.01,
                    transition: { duration: 0.5, ease: [0.33, 1, 0.68, 1] }
                }}
                viewport={{ once: true, amount: 0.2, margin: "0px 0px -100px 0px" }}
            >
                <div className="item-archive-no">
                    AR-{String(image.id).padStart(3, '0')}
                </div>

                {index === 0 && <div className="featured-ribbon">FEATURED STORY</div>}
                {index === 11 && <div className="featured-ribbon" style={{ left: 'auto', right: '-10px', transform: 'rotate(2deg)' }}>EDITOR'S CHOICE</div>}
                {index === 31 && <div className="featured-ribbon">READER'S PICKS</div>}

                <div className="image-clip">
                    <motion.img
                        src={image.src}
                        alt={image.title}
                        loading="lazy"
                        style={{ y: smoothY, scale: 1.2 }}
                    />
                </div>

                <motion.div
                    className="item-minimal-info"
                >
                    <span className="item-cat">{image.category}</span>
                    <h4 className="item-title">{image.title}</h4>
                </motion.div>

                <div className="frame-overlay" />
            </motion.div>
        );
    };

    return (
        <div className="gallery-page">
            <SEO
                title="Images of Indian Destinations | Photos of Cruises in India | CrossIndia Cruises"
                description="Cruise and destination photos from India. Sundarbans, Andaman, Kerala backwaters, Ganges, Brahmaputra and more. Real images from CrossIndia Cruises voyages."
                keywords="cruise photos india, cruise gallery, sundarban cruise photos, andaman cruise images, kerala backwater photos, cruise destination images"
                url="/gallery"
                image={galleryImages[0]?.src}
                breadcrumbs={[
                    { name: 'Home', url: '/' },
                    { name: 'Images of Indian Destinations', url: '/gallery' }
                ]}
                images={galleryImages.map((img) => ({
                    url: img.src,
                    caption: img.desc || img.title,
                    name: img.title
                }))}
                isCollectionPage={true}
            />
            <TopBar />
            <Navbar />

            <div className="gallery-wrapper">
                {/* Magazine Cover Hero */}
                <header className="gallery-hero-v2">
                    <motion.div
                        style={{ y: yHero, opacity: opacityHero }}
                        className="hero-bg-wrapper"
                    >
                        <img src={g27} alt="Magazine Cover" className="hero-bg-img" />
                        <div className="hero-overlay" />
                    </motion.div>

                    <motion.div
                        className="hero-content"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.2, delay: 0.3 }}
                    >
                        <h1 className="hero-title">Images of Indian <br /> Destinations</h1>
                        <p className="hero-subtitle">
                            Photos of cruises in India — a curated collection of cruise photos from India's coastline, rivers and islands. Mumbai-Goa, Kerala, Ganges, Sundarbans, Andaman, Lakshadweep.
                        </p>
                    </motion.div>

                    <div className="hero-torn-divider">
                        <img src={tornPaperDivider} alt="" className="torn-edge" />
                    </div>
                </header>

                {/* Editorial Content Grid */}
                <main className="gallery-content">
                    <div className="mag-section-header">
                        <span className="mag-issue">THE MARITIME CHRONICLE</span>
                        <span className="mag-volume">THE MAGNUM OPUS</span>
                        <span className="mag-folio">CAPTURE 01-42 / PG. 01-24</span>
                    </div>

                    <div className="mag-editorial-prelude">
                        <div className="prelude-content">
                            <h3 className="prelude-title">Archive Notes</h3>
                            <p className="prelude-text">
                                A curated editorial collection of the moments that define the spirit of exploration
                                onto India's majestic waterways. Each frame captures a fragment of history,
                                from the salt-heavy deltas to the sacred river ghats.
                            </p>
                        </div>
                        <div className="prelude-sidebar">
                            <div className="mag-barcode" />
                            <span className="mag-serial">ISSUE REF: 2024-MAR-01</span>
                            <div className="mag-stamp-archived">VERIFIED ARCHIVE</div>
                        </div>
                    </div>

                    <motion.div
                        layout
                        className="gallery-grid"
                    >
                        {galleryImages.map((image, index) => {
                            // Chapter Labels
                            const chapterTitles: { [key: number]: string } = {
                                0: "LOG BOOK: THE FLEET & HERITAGE",
                                4: "FIELD NOTES: THE VOLCANO",
                                11: "FIELD NOTES: ARCHIVAL BENGAL",
                                22: "SKETCHES: LIFE ON DECK",
                                32: "MEMORIES: WILD SUNDARBANS"
                            };

                            return (
                                <React.Fragment key={image.id}>
                                    {chapterTitles[index] && (
                                        <motion.div
                                            className="mag-chapter-masthead"
                                            initial={{ opacity: 0, x: -30 }}
                                            whileInView={{ opacity: 1, x: 0 }}
                                            viewport={{ once: true, margin: "0px 0px -100px 0px" }}
                                            transition={{ duration: 0.8 }}
                                        >
                                            <h2>{chapterTitles[index]}</h2>
                                        </motion.div>
                                    )}

                                    {/* Sticky Note Quotes */}
                                    {index % 10 === 4 && (
                                        <motion.div
                                            initial={{ opacity: 0, scale: 0.8, rotate: -5 }}
                                            whileInView={{ opacity: 1, scale: 1, rotate: 3 }}
                                            className="mag-pull-quote"
                                        >
                                            <p className="quote-text">
                                                {index === 4 ? '"The river is everywhere at once..." '
                                                    : index === 14 ? '"To travel is to discover..." '
                                                        : index === 24 ? '"Water is the driving force..." '
                                                            : '"Photography takes an instant out of time..."'}
                                            </p>
                                        </motion.div>
                                    )}

                                    <AnimatedGridItem
                                        image={image}
                                        index={index}
                                        onClick={() => openLightbox(index)}
                                    />
                                </React.Fragment>
                            );
                        })}
                    </motion.div>
                </main>
            </div>

            {/* Premium Editorial Lightbox */}
            <AnimatePresence>
                {selectedImage !== null && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="gallery-lightbox"
                        onClick={closeLightbox}
                    >
                        <button className="lb-close" onClick={closeLightbox}><X size={32} /></button>

                        <motion.div
                            initial={{ x: 60, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -60, opacity: 0 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="lb-content"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <img src={galleryImages[selectedImage].src} alt={galleryImages[selectedImage].title} />

                            <div className="lb-footer">
                                <span className="item-cat">{galleryImages[selectedImage].category}</span>
                                <h3>{galleryImages[selectedImage].title}</h3>
                                <p>{galleryImages[selectedImage].desc}</p>

                                <div className="lb-meta" style={{ marginTop: '40px', opacity: 0.4, fontSize: '0.75rem' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid #000', paddingTop: '20px' }}>
                                        <span>LOC: INDIA DELTA</span>
                                        <span>DATE: 2024 ARCHIVE</span>
                                    </div>
                                    <div style={{ marginTop: '10px' }}>
                                        <span>EQUIPMENT: CINEMATIC ARCHIVE</span>
                                    </div>
                                </div>
                            </div>
                        </motion.div>

                        <div className="lb-nav">
                            <button onClick={(e) => { e.stopPropagation(); showPrev(); }}>
                                <ChevronLeft size={24} />
                            </button>
                            <button onClick={(e) => { e.stopPropagation(); showNext(); }}>
                                <ChevronRight size={24} />
                            </button>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

            <Footer />
        </div>
    );
};

export default Gallery;
