
// Assets for Mock Data
import gangesImg from "../assets/about/Ganges_River.jpg";
import keralaImg from "../assets/about/banner-kerala-backwater-cruise.jpg";
import sundarbanImg from "../assets/sundarban.jpg";
import godavariImg from "../assets/godavari.jpg";
import assamImg from "../assets/bhramaputra.jpg";
import karnatakaImg from "../assets/chambal-river-safari-tour-in-agra.jpg"; // Placeholder for Karnataka

export interface Booking {
    id: string;
    itineraryId: string; // Link to actual itineraryDetails IDs
    cruiseName: string;
    date: string;
    duration: string;
    status: 'Confirmed' | 'Pending' | 'Completed' | 'Cancelled';
    route: string;
    passengers: number;
    totalPrice: string;
    image?: string;
    supportContact: {
        name: string;
        phone: string;
        email: string;
    };
}

export const mockBookings: { upcoming: Booking[]; past: Booking[] } = {
    upcoming: [
        {
            id: 'CIC-2025-001',
            itineraryId: 'little-europe-bengal',
            cruiseName: 'The Eternal Ganges',
            date: '12th May 2025',
            duration: '4 Days / 3 Nights',
            status: 'Confirmed',
            route: 'Kolkata - Farakka - Varanasi',
            passengers: 2,
            totalPrice: '₹45,000',
            image: gangesImg,
            supportContact: {
                name: 'Rahul Sen',
                phone: '+91 98765 43210',
                email: 'support@crossindiacruises.com'
            }
        },
        {
            id: 'CIC-2025-045',
            itineraryId: 'sunderban-adventure', // Mapping to Sunderban as Kerala data is TBD
            cruiseName: 'Kerala Backwaters Retreat',
            date: '20th June 2025',
            duration: '3 Days / 2 Nights',
            status: 'Pending',
            route: 'Alleppey - Kumarakom',
            passengers: 3,
            totalPrice: '₹38,500',
            image: keralaImg,
            supportContact: {
                name: 'Anjali Nair',
                phone: '+91 98765 12345',
                email: 'kerala-support@crossindiacruises.com'
            }
        },
        {
            id: 'CIC-2025-089',
            itineraryId: '2',
            cruiseName: 'Brahmaputra Wildlife Odyssey',
            date: '15th Aug 2025',
            duration: '7 Days / 6 Nights',
            status: 'Confirmed',
            route: 'Guwahati - Kaziranga - Majuli',
            passengers: 4,
            totalPrice: '₹85,000',
            image: assamImg,
            supportContact: {
                name: 'Vikram Singh',
                phone: '+91 98765 99999',
                email: 'assam-support@crossindiacruises.com'
            }
        },
        {
            id: 'CIC-2025-101',
            itineraryId: 'serampore-heritage-trail',
            cruiseName: 'Ganges Heritage Run',
            date: '1st Sep 2025',
            duration: '2 Days / 1 Night',
            status: 'Pending',
            route: 'Kolkata - Murshidabad',
            passengers: 2,
            totalPrice: '₹12,000',
            image: gangesImg,
            supportContact: {
                name: 'Rahul Sen',
                phone: '+91 98765 43210',
                email: 'support@crossindiacruises.com'
            }
        }
    ],
    past: [
        {
            id: 'CIC-2024-882',
            itineraryId: 'sunderban-adventure',
            cruiseName: 'Sundarban Wilderness Expedition',
            date: '10th Nov 2024',
            duration: '5 Days / 4 Nights',
            status: 'Completed',
            route: 'Kolkata - Sundarbans',
            passengers: 4,
            totalPrice: '₹52,000',
            image: sundarbanImg,
            supportContact: {
                name: 'Support Team',
                phone: '+91 98765 00000',
                email: 'support@crossindiacruises.com'
            }
        },
        {
            id: 'CIC-2023-102',
            itineraryId: 'sunderbanspiratesparty',
            cruiseName: 'Godavari Twilight',
            date: '15th Dec 2023',
            duration: '1 Day',
            status: 'Completed',
            route: 'Rajahmundry - Papikondalu',
            passengers: 2,
            totalPrice: '₹8,000',
            image: godavariImg,
            supportContact: {
                name: 'Support Team',
                phone: '+91 98765 00000',
                email: 'support@crossindiacruises.com'
            }
        },
        {
            id: 'CIC-2023-010',
            itineraryId: 'serampore-heritage-trail',
            cruiseName: 'Varanasi Devotion Cruise',
            date: '2nd Jan 2023',
            duration: '2 Hours',
            status: 'Cancelled',
            route: 'Varanasi Ghats',
            passengers: 1,
            totalPrice: '₹2,500',
            image: gangesImg,
            supportContact: {
                name: 'Support Team',
                phone: '+91 98765 00000',
                email: 'support@crossindiacruises.com'
            }
        },
        {
            id: 'CIC-2022-555',
            itineraryId: 'andaman-4n5d',
            cruiseName: 'Coastal Karnataka Voyager',
            date: '14th Feb 2022',
            duration: '3 Days / 2 Nights',
            status: 'Completed',
            route: 'Mangalore - Gokarna',
            passengers: 2,
            totalPrice: '₹28,000',
            image: karnatakaImg,
            supportContact: {
                name: 'Support Team',
                phone: '+91 98765 00000',
                email: 'support@crossindiacruises.com'
            }
        }
    ]
};
