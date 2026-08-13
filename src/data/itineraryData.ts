import sunderban1n2d from "../assets/Sunderban Adventure Boat Tour - South Sea Route/S11.jpg";
import sunderban2n3d from "../assets/Sunderban Adventure Boat Tour - South Sea Route/S6.jpg";
import sunderbanEco from "../assets/Sunderban Adventure Boat Tour - South Sea Route/S2.jpg";
import sunderbanTiger from "../assets/Sunderban Adventure Boat Tour - South Sea Route/sunderbans_tiger.jpg";
import andamanTour from "../assets/Andaman_tour/WhatsApp Image 2026-01-12 at 9.24.32 PM.jpeg";
// import andamanTour1 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/standard.jpg";
import andamanTour4n5d from "../assets/Andaman_tour/WhatsApp Image 2026-01-12 at 9.24.59 PM.jpeg";
// import andamanTour4n5d1 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/port.png";
// import andamanRushPremium from "../assets/Sunderban Adventure Boat Tour - South Sea Route/makruzz-andaman-islands.jpg";
// import andamanRushPremium1 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/delux.jpeg";
// import andamanRushLuxury from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1771873512621-ri495oulcc.jpg";
import littleEuropeTour from "../assets/little_tour/WhatsApp Image 2026-01-13 at 11.10.33 AM.jpeg";
import seramporeTour from "../assets/serampore/caption (2).jpg";
import goaDinnerCruise from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1771998229737-zyzjsntrwh.png";
import goaDudhsagar from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1772007149091-2zwd56gg40j.png";
import goaPrivateYacht from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1771996434522-au2jbqisn9u.jpeg";
import goaSearay400 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1771998501150-d93u4r7qzkf.jpeg";
import lak1 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1771956439890-a98yiful80a.png";
import lak2 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1771991278780-8g5sx7xwgsv.png";
import lak3 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1772007490416-am4w5c0fxsb.jpg";
import lak4 from "../assets/Sunderban Adventure Boat Tour - South Sea Route/1771956373792-g7l5msa5n9.png";
import stardream1 from "../assets/stardream1.jpeg";
import stardream2 from "../assets/stardream2.jpeg";
import stardream3 from "../assets/stardream3.jpeg";

export const itineraries = [
    // Cruises
    {
        id: "sunderbanspiratesparty",
        name: "Adventure boat tour 1 Night 2 Days",
        fullDescription: "A compact yet immersive South Sea Route expedition. Experience forest anchorage, sandbank activities, and a mystical night stay on board.",
        duration: "1 Night / 2 Days",
        location: "South Sea Route",
        vessel: "Wooden Motorboat",
        startPoint: "Namkhana",
        endPoint: "Sandbank Island",
        price: "₹9,999",
        image: sunderbanEco,
        tag: "Nature & Wildlife",
        link: "/itinerary/sunderbanspiratesparty",
        category: "Cruises"
    },
    {
        id: "sunderban-2n3d",
        name: "Adventure boat tour 2 Nights 3 Days",
        fullDescription: "The complete wilderness experience. Includes the Reserve Forest watch tower tour, sanctuary visitations, and deep mangrove exploration.",
        duration: "2 Nights / 3 Days",
        startPoint: "Namkhana",
        endPoint: "Reserve Forest",
        price: "₹14,999",
        image: sunderban1n2d,
        tag: "Extended Expedition",
        link: "/itinerary/sunderban-2n3d",
        category: "Cruises"
    },
    {
        id: "sunderban-ecovillage-1n2d",
        name: "Sundarban Tour 1 Night 2 Days",
        fullDescription: "In Nutshell - An authentic Eco Village experience. Stay at Satjelia Island, visit iconic watchtowers (Sajnekhali, Sudhanyakhali, Dobanki), enjoy village walks, country boat rides, and cultural performances.",
        duration: "1 Night / 2 Days",
        startPoint: "Kolkata",
        endPoint: "Eco Village, Satjelia",
        price: "₹6,500",
        image: sunderban2n3d,
        tag: "Eco Village Experience",
        link: "/itinerary/sunderban-ecovillage-1n2d",
        category: "Cruises"
    },
    {
        id: "sunderban-ecovillage-2n3d",
        name: "Sundarban Tour 2 Nights 3 Days",
        fullDescription: "Leisurely - Take time to see, indulge, experience and enjoy without rushing. Extended stay at Eco Village with full day boat cruise to watchtowers, local music sessions, and peaceful morning village walks or Lily Pond visit.",
        duration: "2 Nights / 3 Days",
        startPoint: "Kolkata",
        endPoint: "Eco Village, Satjelia",
        price: "₹7,500",
        image: sunderbanTiger,
        tag: "Leisurely Experience",
        link: "/itinerary/sunderban-ecovillage-2n3d",
        category: "Cruises"
    },
    {
        id: "andaman-3n4d",
        name: "Andaman Tour 3 Nights 4 Days",
        fullDescription: "Experience pristine, untouched island ecosystem with crystal-clear waters, coral reefs, and unspoiled beaches. Enjoy world-class marine experiences including snorkeling, scuba diving, and sea walking. Explore Port Blair, Havelock Island, Elephant Beach, and the world-famous Radhanagar Beach. A perfect blend of nature, history, and culture with visits to Cellular Jail and light/sound show.",
        duration: "3 Nights / 4 Days",
        startPoint: "Port Blair",
        endPoint: "Havelock",
        price: "₹20,081",
        image: andamanTour,
        tag: "Island Paradise",
        link: "/itinerary/andaman-3n4d",
        category: "Cruises"
    },
    {
        id: "andaman-4n5d",
        name: "Andaman Tour 4 Nights 5 Days",
        fullDescription: "Extended island-hopping adventure covering Port Blair, Havelock, and Neil Island. Experience pristine beaches, world-class marine activities, natural coral bridge, and breathtaking sunsets. Visit Carbyns Cove Beach, Cellular Jail, Elephant Beach, Radhanagar Beach, Laxmanpur Beach, and Bharatpur Beach. A comprehensive journey through the best of Andaman Islands.",
        duration: "4 Nights / 5 Days",
        startPoint: "Port Blair",
        endPoint: "Neil Island",
        price: "₹24,428",
        image: andamanTour4n5d,
        tag: "Extended Island Paradise",
        link: "/itinerary/andaman-4n5d",
        category: "Cruises"
    },
    // Commented out extra Andaman packages – keep only two main Andaman tours active
    // {
    //     id: "andaman-rush-3d2n-premium-1adult-cp-offseason",
    //     name: "Andaman Rush — 3 Days 2 Nights — Premium Category (4 Star) — CP Plan — Off Season",
    //     fullDescription: "Elevate your Andaman experience with this Premium Category package at Hill Top pool property with complete sightseeing coverage.",
    //     duration: "3D2N | 1 Adult | Recommended",
    //     startPoint: "Port Blair",
    //     endPoint: "Port Blair",
    //     price: "₹16,670",
    //     image: andamanRushPremium,
    //     tag: "Recommended",
    //     link: "/itinerary/andaman-rush-3d2n-premium-1adult-cp-offseason",
    //     category: "Tour Packages"
    // },
    // {
    //     id: "andaman-rush-3d2n-luxury-1adult-cp-offseason",
    //     name: "Andaman Rush — 3 Days 2 Nights — Luxury Category (5 Star) — CP Plan — Off Season",
    //     fullDescription: "Luxury stay at Seashell Port Blair with private beach access and premium hospitality.",
    //     duration: "3D2N | 1 Adult | High Standard",
    //     startPoint: "Port Blair",
    //     endPoint: "Port Blair",
    //     price: "₹27,670",
    //     image: andamanRushLuxury,
    //     tag: "High Standard",
    //     link: "/itinerary/andaman-rush-3d2n-luxury-1adult-cp-offseason",
    //     category: "Tour Packages"
    // },
    // {
    //     id: "andaman-rush-3d2n-standard-1adult-cp-offseason",
    //     name: "Andaman Rush — 3 Days 2 Nights — Standard Category (2 Star) — CP Plan — Off Season",
    //     fullDescription: "Compact and budget-friendly Andaman experience with essential sightseeing in Port Blair.",
    //     duration: "3D2N | 1 Adult | Budget",
    //     startPoint: "Port Blair, Andaman & Nicobar Islands",
    //     endPoint: "Port Blair, Andaman & Nicobar Islands",
    //     price: "₹8,670",
    //     image: andamanTour1,
    //     tag: "Budget",
    //     link: "/itinerary/andaman-rush-3d2n-standard-1adult-cp-offseason",
    //     category: "Tour Packages"
    // },
    // {
    //     id: "andaman-rush-3d2n-deluxe-1adult-cp-offseason",
    //     name: "Andaman Rush — 3 Days 2 Nights — Deluxe Category (3 Star) — CP Plan — Off Season",
    //     fullDescription: "Best-selling mid-range package offering a balance of comfort and value for your island getaway.",
    //     duration: "3D2N | 1 Adult | Hot Sale",
    //     startPoint: "Port Blair, Andaman & Nicobar Islands",
    //     endPoint: "Port Blair, Andaman & Nicobar Islands",
    //     price: "₹10,670",
    //     image: andamanRushPremium1,
    //     tag: "Hot Sale",
    //     link: "/itinerary/andaman-rush-3d2n-deluxe-1adult-cp-offseason",
    //     category: "Tour Packages"
    // },
    // {
    //     id: "4n5d-port-blair-havelock-neil",
    //     name: "Andaman Islands 4 Nights 5 Days — Port Blair, Havelock & Neil Island",
    //     fullDescription: "Premium island hopping covering the 'Golden Triangle' of Andaman. Experience the best beaches and historical sites in complete luxury.",
    //     duration: "4N5D | Premium",
    //     startPoint: "Port Blair, Andaman",
    //     endPoint: "Port Blair, Andaman",
    //     price: "₹81,750",
    //     image: andamanTour4n5d1,
    //     tag: "Premium",
    //     link: "/itinerary/andaman-islands-4n5d-pb-hav-neil",
    //     category: "Tour Packages"
    // },
    {
        id: "little-europe-bengal",
        name: "Little Europe in Bengal Tour",
        fullDescription: "A captivating day trip from Kolkata to the serene Hooghly River belt, exploring former French, Dutch, Danish, and Portuguese colonies. Experience elegant colonial buildings, magnificent churches, unique terracotta temples, and bustling riverfront promenades.",
        duration: "1 Day",
        startPoint: "Kolkata",
        endPoint: "Kolkata",
        price: "₹4,500",
        image: littleEuropeTour,
        tag: "Historical Heritage",
        link: "/itinerary/little-europe-bengal",
        category: "Cruises"
    },
    {
        id: "serampore-heritage-trail",
        name: "Serampore Heritage Trail",
        fullDescription: "A unique heritage journey to Serampore, once the bustling Danish colony of Frederiksore. Explore beautifully restored colonial buildings, historic churches, and pioneering educational institutions. Visit St. Olav's Church, Serampore College, Mission Cemetery, and the restored Denmark Tavern.",
        duration: "1 Day",
        startPoint: "Kolkata",
        endPoint: "Kolkata",
        price: "3,500",
        image: seramporeTour,
        tag: "Bespoke Expedition",
        link: "/itinerary/serampore-heritage-trail",
        category: "Cruises"
    },
    {
        id: "goa-dinner-cruise",
        name: "Goa Luxury Dinner Cruise Party",
        fullDescription: "4-hour dinner cruise on the Mandovi River with unlimited buffet dinner, 4 drinks per person, live DJ, dancing, games, and stunning Goa riverside night views.",
        duration: "4 Hours | DJ Night",
        startPoint: "Goa",
        endPoint: "Goa",
        price: "1,100",
        image: goaDinnerCruise,
        tag: "Nightlife",
        link: "/itinerary/goa-luxury-dinner-cruise-party",
        category: "Cruises"
    },
    {
        id: "goa-dudhsagar-safari",
        name: "Goa — Dudhsagar Waterfall Trip with Jungle Safari",
        fullDescription: "Dudhsagar Waterfall Trip with Jungle Safari, Instant Booking, Hotel Main Road, North/South Goa.",
        duration: "11-12 Hours (6:00 AM — 5:30 PM)",
        startPoint: "North/South Goa",
        endPoint: "Dudhsagar",
        price: "1,799",
        image: goaDudhsagar,
        tag: "Adventure",
        link: "/itinerary/goa-dudhsagar-waterfall-trip-ac-coach",
        category: "Water Sport"
    },
    {
        id: "goa-private-yacht",
        name: "Prestige 36 \"White Marlin\" — Private Yacht Cruise, Goa",
        fullDescription: "2-hour cruise — 1 hour sailing + 1 hour anchored. Compact luxury yacht ideal for couples and small celebrations.",
        duration: "2 Hours | Luxury",
        startPoint: "Goa",
        endPoint: "Goa",
        price: "18,750",
        image: goaPrivateYacht,
        tag: "Luxury",
        link: "/itinerary/prestige-36-white-marlin-yacht-goa",
        category: "Yachts"
    },
    {
        id: "goa-searay-400",
        name: "Searay 400 — Private Yacht Experience, Goa",
        fullDescription: "Private yacht cruise for up to 10 guests on the Mandovi River, Goa. 2-hour minimum, open-air experience with sightseeing of Atal Setu Bridge, Salim Ali Bird Sanctuary, and Portuguese heritage houses. BYO beverages. Ideal for small group celebrations and intimate gatherings.",
        duration: "2 Hours | 10 Guests",
        startPoint: "Britona, Goa",
        endPoint: "Goa",
        price: "20,000",
        image: goaSearay400,
        tag: "Private Yacht",
        link: "/itinerary/searay-non-ac-yacht-goa",
        category: "Yachts"
    },
    {
        id: "lakshadweep-3n4d-homestay",
        name: "Lakshadweep 3 Nights 4 Days — Homestay Package",
        fullDescription: "Lakshadweep is one of the last untouched destinations in India — crystal clear turquoise water, white sand beaches, coral reefs, and barely any crowd. This package covers Agatti and Kalpitti Island with all meals, activities, permits, and transfers included.",
        duration: "3N4D | Homestay",
        startPoint: "Agatti Island",
        endPoint: "Agatti Island",
        price: "₹18,000",
        image: lak1,
        tag: "Recommended",
        link: "/itinerary/lakshadweep-3n4d-homestay",
        category: "Tour Packages"
    },
    {
        id: "lakshadweep-3n4d-beachfront-homestay",
        name: "Lakshadweep 3 Nights 4 Days — Beach Homestay Package",
        fullDescription: "Same full Lakshadweep itinerary — Kalpitti Island, dolphin watching, snorkeling, kayaking — but with beachfront homestay accommodation. Step out of your room directly onto the sand.",
        duration: "3N4D | Beachfront",
        startPoint: "Agatti Island",
        endPoint: "Agatti Island",
        price: "₹22,700",
        image: lak2,
        tag: "Beachfront",
        link: "/itinerary/lakshadweep-3n4d-beach-homestay",
        category: "Tour Packages"
    },
    {
        id: "lakshadweep-3n4d-beach-resort",
        name: "Lakshadweep 3 Nights 4 Days — Beach Resort Package",
        fullDescription: "Upgrade from homestay to resort comfort while enjoying the same Lakshadweep adventures.",
        duration: "3N4D | Beach Resort",
        startPoint: "Agatti Island",
        endPoint: "Agatti Island",
        price: "₹30,700",
        image: lak3,
        tag: "Beach Resort",
        link: "/itinerary/lakshadweep-3n4d-beach-resort",
        category: "Tour Packages"
    },
    {
        id: "lakshadweep-3n4d-premium-resort",
        name: "Lakshadweep 3 Nights 4 Days — Premium Beach Resort Package",
        fullDescription: "The most exclusive Lakshadweep package with top-tier accommodation and complete itinerary coverage.",
        duration: "3N4D | Premium",
        startPoint: "Agatti Island",
        endPoint: "Agatti Island",
        price: "₹44,000",
        image: lak4,
        tag: "Premium",
        link: "/itinerary/lakshadweep-3n4d-premium-beach-resort",
        category: "Tour Packages"
    },
    {
        id: "genting-dream-4n-phuket-singapore-premium-thailand",
        name: "4 Night Phuket Premium Cruise: Singapore to Thailand's Paradise",
        fullDescription: "Experience the ultimate Southeast Asian cruise aboard Genting Dream. Sail from Singapore through Thailand's island paradise with premium dining and entertainment.",
        duration: "4N5D",
        startPoint: "Singapore",
        endPoint: "Singapore",
        price: "₹ 89999",
        image: stardream1,
        tag: "Premium Cruise",
        link: "/itinerary/genting-dream-4n-phuket-singapore-premium-thailand",
        category: "Cruises",
        location: "StarDream"
    },
    {
        id: "star-navigator-7n-tokyo-kochi-shimizu-osaka-premium-japan",
        name: "7 Night Premium Japan Cruise: Tokyo, Osaka, Kochi & Shimizu",
        fullDescription: "The ultimate Japan immersion cruise. Experience Tokyo's electric energy, Osaka's food culture, Kochi's rugged coast, and Shimizu's views of Mount Fuji.",
        duration: "7N8D",
        startPoint: "Keelung, Taiwan",
        endPoint: "Keelung, Taiwan",
        price: "₹ 199999",
        image: stardream2,
        tag: "Premium Cruise",
        link: "/itinerary/star-navigator-7n-tokyo-kochi-shimizu-osaka-premium-japan",
        category: "Cruises",
        location: "StarDream"
    },
    {
        id: "star-navigator-5n-korea-japan-jeju-kagoshima-naha",
        name: "5 Night Korea & Japan Cruise: Jeju, Kagoshima & Naha",
        fullDescription: "Experience the best of Korea and Japan aboard Star Navigator. Discover Jeju's natural wonders, Kagoshima's volcanic landscapes, and Naha's Okinawan culture.",
        duration: "5N6D",
        startPoint: "Keelung, Taiwan",
        endPoint: "Keelung, Taiwan",
        price: "₹ 99999",
        image: stardream2,
        tag: "Premium Cruise",
        link: "/itinerary/star-navigator-5n-korea-japan-jeju-kagoshima-naha",
        category: "Cruises",
        location: "StarDream"
    },
    {
        id: "singapore-weekend-cruise-2n-star-voyager",
        name: "2 Nights Weekend Cruise Singapore | Star Voyager",
        fullDescription: "Enjoy a short luxury weekend getaway from Singapore with entertainment dining and...",
        duration: "2 NIGHTS",
        startPoint: "Singapore",
        endPoint: "Singapore",
        price: "₹ 79999",
        image: stardream3,
        tag: "Weekend Cruise",
        link: "/itinerary/singapore-weekend-cruise-2n-star-voyager",
        category: "Cruises",
        location: "StarDream"
    },
    {
        id: "singapore-phuket-penang-cruise-4n-star-voyager",
        name: "4 Nights Singapore Phuket Penang Cruise | Star Voyager",
        fullDescription: "A premium Star Voyager cruise connecting Singapore to Phuket and Penang—designed for relaxed sea days, curated shore experiences, and effortless onboard comfort.",
        duration: "4N5D",
        startPoint: "Singapore",
        endPoint: "Penang",
        price: "₹ 109999",
        image: stardream1,
        tag: "Star Voyager",
        link: "/itinerary/singapore-phuket-penang-cruise-4n-star-voyager",
        category: "Cruises",
        location: "StarDream"
    }
];