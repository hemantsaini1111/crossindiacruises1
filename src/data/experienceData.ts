
import keralaImg from "../assets/about/banner-kerala-backwater-cruise.jpg";
import sundarbanImg from "../assets/sundarban.jpg";
import sundarbanImg2 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/S2.jpg";
import andamanImg2 from "../assets/Andaman_tour/WhatsApp Image 2026-01-12 at 9.24.32 PM.jpeg";
import heritageImg2 from "../assets/serampore/caption (2).jpg";

// New Waterway Images
import waterway1 from "../assets/waterways/1.jpg";
import waterway2 from "../assets/waterways/2.jpg";
import waterway3 from "../assets/waterways/3.jpg";
import waterway4 from "../assets/waterways/4.webp";
import waterway5 from "../assets/waterways/5.jpg";

// Experience Images
import exp1 from "../assets/Experience/1.jpg";
import exp2 from "../assets/Experience/2.webp";
import exp3 from "../assets/Experience/3.webp";
import exp4 from "../assets/Experience/dest9.jpg";
import exp5 from "../assets/Experience/5.webp";
import exp6 from "../assets/Experience/6.webp";
import exp7 from "../assets/Experience/7.jpg";
import exp8 from "../assets/Experience/8.jpg";

export interface CruiseExperience {
    id: string;
    title: string;
    location: string;
    price: string;
    duration: string;
    image: string;
    cardImage: string;
    itineraryId: string;
}

export interface ExperienceCategory {
    id: string;
    name: string;
    tagline: string;
    description: string;
    ctaText: string;
    cruises: CruiseExperience[];
}

export const experienceData: ExperienceCategory[] = [
    {
        id: "family",
        name: "Family Cruises",
        tagline: "Bonding Journeys",
        description: "Safe, relaxed journeys designed for all generations. From kids to elders, everyone finds their peace here.",
        ctaText: "Explore Family Cruises",
        cruises: [
            {
                id: "f1",
                title: "Sundarban Eco Village Stay",
                location: "West Bengal",
                price: "₹4,300",
                duration: "1N/2D",
                image: waterway1,
                cardImage: exp1,
                itineraryId: "sunderban-ecovillage-1n2d"
            },
            {
                id: "f2",
                title: "Kerala Backwaters Family Retreat",
                location: "Alleppey",
                price: "₹10,500",
                duration: "3D/2N",
                image: keralaImg,
                cardImage: exp2,
                itineraryId: "sunderban-adventure" // Mock ID since real Kerala data is TBD
            }
        ]
    },
    {
        id: "romantic",
        name: "Romantic & Sunset Cruises",
        tagline: "Intimate Escapes",
        description: "Breathtaking views and intimate settings. Perfect for couples, honeymoons, or a quiet sunset escape.",
        ctaText: "View Sunset Cruises",
        cruises: [
            {
                id: "r1",
                title: "Ganges Sunset Voyage",
                location: "Varanasi",
                price: "₹4,800",
                duration: "2 Hours",
                image: waterway2,
                cardImage: exp3,
                itineraryId: "serampore-heritage-trail" // Placeholder
            },
            {
                id: "r2",
                title: "Andaman Blue Waters",
                location: "Havelock Island",
                price: "₹16,000",
                duration: "3N/4D",
                image: andamanImg2,
                cardImage: exp4,
                itineraryId: "andaman-3n4d"
            }
        ]
    },
    {
        id: "religious",
        name: "Religious & Heritage",
        tagline: "Spiritual Pathways",
        description: "Spirituality meets history. Explore ancient temples, holy ghats, and the colonial legacy of India.",
        ctaText: "Discover Heritage",
        cruises: [
            {
                id: "h1",
                title: "Little Europe in Bengal",
                location: "Hooghly River",
                price: "₹3,800",
                duration: "Full",
                image: waterway3,
                cardImage: exp5,
                itineraryId: "little-europe-bengal"
            },
            {
                id: "h2",
                title: "Serampore Heritage Trail",
                location: "West Bengal",
                price: "₹4,800",
                duration: "1 Day",
                image: heritageImg2,
                cardImage: exp6,
                itineraryId: "serampore-heritage-trail"
            }
        ]
    },
    {
        id: "wildlife",
        name: "Wildlife & Nature",
        tagline: "Into The Wild",
        description: "Get closer to the wild. Dense mangroves, tiger reserves, and birdwatching in India's richest ecosystems.",
        ctaText: "Explore Wildlife",
        cruises: [
            {
                id: "w1",
                title: "Brahmaputra Wildlife Odyssey",
                location: "Assam",
                price: "₹13,000",
                duration: "7 Days",
                image: waterway4,
                cardImage: waterway4,
                itineraryId: "2"
            },
            {
                id: "w2",
                title: "Sundarban South Sea Expedition",
                location: "Sunderbans",
                price: "₹14,999",
                duration: "2N/3D",
                image: sundarbanImg,
                cardImage: exp7,
                itineraryId: "sunderban-adventure-2n3d"
            }
        ]
    },
    {
        id: "adventure",
        name: "Adventure & Local Transport",
        tagline: "Bold Explorations",
        description: "For the explorer in you. Island hopping, local ferries, and utility routes across the dynamic Indian waterways.",
        ctaText: "Start Adventure",
        cruises: [
            {
                id: "a1",
                title: "Andaman Island Hopper",
                location: "Port Blair",
                price: "₹22,000",
                duration: "4N/5D",
                image: waterway5,
                cardImage: exp8, // Repeating some as there are only 8 images
                itineraryId: "andaman-4n5d"
            },
            {
                id: "a2",
                title: "Sundarban Adventure Boat",
                location: "Namkhana",
                price: "₹9,999",
                duration: "1N/2D",
                image: sundarbanImg2,
                cardImage: sundarbanImg2, // Repeating
                itineraryId: "sunderban-adventure-1n2d"
            }
        ]
    }
];
