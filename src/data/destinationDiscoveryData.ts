
import dest1 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/S1.jpg";
import dest2 from "../assets/sundarban_tour/s9.webp";
import dest4 from "../assets/waterways/4.webp";
import dest5 from "../assets//godavari.jpg";
import dest6 from "../assets/little_tour/WhatsApp Image 2026-01-13 at 11.10.33 AM.jpeg";
import dest9 from "../assets/Experience/dest9.jpg";
import dest10 from "../assets/Experience/9.jpg";
import dest11 from "../assets/route3/allepy.png";

export interface DestinationCruise {
    id: string;
    name: string;
    state: string;
    city: string;
    regionType: 'River' | 'Coast' | 'Island';
    duration: string;
    durationCategory: 'Short Ride' | 'Half Day' | 'Full Day' | 'Multi-Day';
    price: string;
    priceValue: number;
    image: string;
    itineraryId: string;
}

export const destinationDiscoveryData: DestinationCruise[] = [
    {
        id: "dd1",
        name: "Sundarban Adventure Boat",
        state: "West Bengal",
        city: "Namkhana",
        regionType: "River",
        duration: "1N/2D",
        durationCategory: "Multi-Day",
        price: "₹9,999",
        priceValue: 9999,
        image: dest1,
        itineraryId: "sunderbanspiratesparty"
    },
    {
        id: "dd2",
        name: "Sundarban Eco Village",
        state: "West Bengal",
        city: "Gosaba",
        regionType: "River",
        duration: "1N/2D",
        durationCategory: "Multi-Day",
        price: "₹4,100",
        priceValue: 4100,
        image: dest2,
        itineraryId: "sunderban-ecovillage-1n2d"
    },
    {
        id: "dd3",
        name: "Brahmaputra Wildlife Odyssey",
        state: "Assam",
        city: "Guwahati",
        regionType: "River",
        duration: "7 Days",
        durationCategory: "Multi-Day",
        price: "₹13,000",
        priceValue: 45000,
        image: dest4,
        itineraryId: "2"
    },
    {
        id: "dd4",
        name: "Andaman Blue Waters",
        state: "Andaman & Nicobar",
        city: "Port Blair",
        regionType: "Island",
        duration: "3N/4D",
        durationCategory: "Multi-Day",
        price: "₹16,000",
        priceValue: 16000,
        image: dest9,
        itineraryId: "andaman-3n4d"
    },
    {
        id: "dd5",
        name: "Little Europe Heritage",
        state: "West Bengal",
        city: "Kolkata",
        regionType: "River",
        duration: "Full Day",
        durationCategory: "Full Day",
        price: "₹3,500",
        priceValue: 3500,
        image: dest6,
        itineraryId: "little-europe-bengal"
    },
    {
        id: "dd6",
        name: "Godavari Twilight",
        state: "Andhra Pradesh",
        city: "Rajahmundry",
        regionType: "River",
        duration: "4 Hours",
        durationCategory: "Half Day",
        price: "₹2,500",
        priceValue: 2500,
        image: dest5,
        itineraryId: "sunderban-adventure" // Mock
    },
    {
        id: "dd7",
        name: "Kerala Backwater Stay",
        state: "Kerala",
        city: "Alleppey",
        regionType: "Coast",
        duration: "2N/3D",
        durationCategory: "Multi-Day",
        price: "₹12,000",
        priceValue: 12000,
        image: dest11,
        itineraryId: "sunderban-adventure" // Mock
    },
    {
        id: "dd8",
        name: "Varanasi Ghats Tour",
        state: "Uttar Pradesh",
        city: "Varanasi",
        regionType: "River",
        duration: "2 Hours",
        durationCategory: "Short Ride",
        price: "₹1,500",
        priceValue: 1500,
        image: dest10,
        itineraryId: "serampore-heritage-trail" // Mock
    }
];
