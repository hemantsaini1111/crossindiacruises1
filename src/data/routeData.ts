import destination1 from '../assets/Experience/10B.jpg';
import destination2 from '../assets/Experience/11.jpg';
import destination3 from '../assets/route3/house-boat.jpg';
import destination4 from '../assets/route4/slider-154dc9aaa75c858ca73685ca46f939505202101290702.webp';
import destination41 from '../assets/route4/28741671716494349.webp';
// import destination11 from '../assets/route5/udaipur-city-view-from-hotel-balcony-rajasthan-india.jpg';
import ganga from '../assets/route1/ganga.jpg';
import hooghly from '../assets/route1/hooghly.jpg';
import varanashi from '../assets/route1/varanashi.jpg';
import dolphin from '../assets/route1/dolphin.avif';
import kalna from '../assets/route1/kalna.jpg';
import silence from '../assets/route1/silence.webp';
import assam from '../assets/route2/assam.webp';
import kaziranga from '../assets/route2/ocurc631l6rj5d8jog3dasnmkegp_Kaziranga national park - 1.avif';
import majuli from '../assets/route2/Majuli-Masks-1_PDhdh8EOA.webp';
// import umananda from '../assets/route2/Umananda-island-in-Guwahati.avif';
// import saraighat from '../assets/route2/saraighat.jpg';
// import silk from '../assets/route2/silk.avif';
import k1 from '../assets/route3/kuttanad-20230524122834474237.webp';
import k2 from '../assets/route3/299f2acd-d368-481a-bfe4-b53bb7c147bb.png';
// import k3 from '../assets/route3/allepy.png';
import k4 from '../assets/route3/birding.png';
import k5 from '../assets/route3/workshop.jpg';
import k51 from '../assets/route3/df4d59ec-b7af-11e7-affb-32c8d8b6484e_1280x720_173153.jpg';
import k6 from '../assets/route3/chinese-fishing-net-sunrise-cochin-fort-kochi-kerala-india-31369413.webp';
import fort4 from '../assets/route4/sajnekhali01.png';
import fort41 from '../assets/route4/fort.jpg';
import birds4 from '../assets/route4/birds.jpg';
import birds41 from '../assets/route4/71459504--Aerial-view-of-a-canoe-in-the-Sundarbans-mangrove-area-Pakhiralay-near-Gosaba-South-24-Parganas-District-West.jpg';
// import papiHills from '../assets/route6/papi-hills.jpg';
import sundarbanImg from '../assets/Experience/12.jpg';
import goaImg from '../assets/goa/g1.webp';
import entertainment from '../assets/route6/6c0a62e5-9181-4f8a-9002-fa4c869787de-amazing-live-shows-to-see-on-cruise-ships.jpg';
import poolDeck from '../assets/route6/oceania-cruises_vista_pool-deck_aaron-saunders_18913536.avif';
import dining from '../assets/route6/msc22011593_copy.avif';
import poolSpa from '../assets/route6/Lnh9TIEe6BHciNcDcQC4qJ1XlupLA8DnU3IGhaKvFmyc5fQW.webp';
import casinoParty from '../assets/route6/Goa-Cruise-Party-in-Goa.jpg';
import goaShore from '../assets/route6/shutterstock2542346155-cropped.jpg';

// Route 5 Images
import olavChurch from '../assets/route5/CtcxuohUIAA11qq.jpg';
import mangalGhat from '../assets/route5/mangal-pandey-ghat-barrackpore-kolkata-tourist-attraction-772opdt27l.webp';
import sunsetPrincep from '../assets/route5/Sunset-princep.jpg';
import seramporeWalk from '../assets/route5/outlooktraveller_import_outlooktraveller_public_uploads_articles_explore_Hooghly_river_3.avif';
import shivTemple from '../assets/route5/this-shiv-temple-has.jpg';
import howrahBridge from '../assets/route5/hooghly-bridge-prinsep.jpg';

// Extra imports for Route 2
import sattriyaDance from '../assets/route2/Sattriya-5_3000.jpg';
import mishingVillage from '../assets/route2/front-view.jpg';

export interface RouteData {
    id: number;
    name: string;
    startPoint: string;
    endPoint: string;
    duration: string;
    price: string;
    image: string;
    highlights: string[];
    fullDescription: string;
    mapImage?: string;
    itinerary: { day: string; title: string; description: string }[];
    chronicles?: { tag: string; title: string; description: string; image: string }[];
    distance: string;
}

export const popularRoutes: RouteData[] = [
    {
        id: 1,
        name: "The Holy Ganges",
        startPoint: "Kolkata",
        endPoint: "Varanasi",
        duration: "12 Days / 11 Nights",
        distance: "1,300 KM",
        price: "₹2,400",
        image: destination1,
        highlights: ["Colonial Heritage", "Sacred Ghats", "Rural River Life", "Sarnath & Temples"],
        fullDescription: `Journey along the Ganges is to travel the spine of a civilization — a living ribbon of water where myth and daily life meet at every bend. From Kolkata’s coal-dark riverfronts and colonial warehouses to Varanasi’s lantern-lit ghats, this voyage is not just transport; it is a slow unscrolling of India’s deepest stories. The river carries markets and monasteries, nawabi palaces and terracotta temples, silk looms and monastic ruins — each stop a chapter written in brick, boat and chant.

In the east, Kolkata introduces you to the Ganga as an urban artery: river-studded docks, flower markets that feed the city’s ritual life, and the layered architecture of the Hooghly where European trading houses once anchored. As the ship slips upriver you enter a quieter world of river towns — Murshidabad’s neoclassical Hazarduari Palace and the Nawabi courts that once shaped Bengal’s history are monuments visible from the water, their façades recalling the region’s cosmopolitan past. These palaces and imambaras are not museum pieces alone; they are river landmarks that narrate centuries of commerce, craft and cultural synthesis.

Further along the mid-Ganges the landscape changes again: Bhagalpur’s handloom alleys and the ancient seat of learning at Vikramashila reveal another current of India’s past. In Bhagalpur, the river’s economy hums through the age-old practice of silk weaving — Tussar and Bhagalpuri silk — where families still dye and spin threads much as their ancestors did, and these living crafts are part of your river story. Nearby, the excavated ruins of Vikramashila stand as reminders that the Ganges valley was once home to world-class universities and scholarly exchange, a heritage that gives the voyage intellectual depth as well as visual drama.

Approaching Varanasi, the journey turns inward and ceremonial. Dawn here is a festival in miniature: the river at first light becomes an amphitheatre of rituals, with boats carrying pilgrims and priests, and the famous Ganga Aarti transforming twilight into an act of collective devotion. The aarti — a choreography of lamps, scent and sound — is a culminating moment on any Ganga cruise: a single evening when the river reveals why it is venerated as mother, purifier and liberator across generations. For many travellers, watching the aarti from the water is the reason they chose this voyage.

Layered into these cultural high points is the modern story of river revival and river travel: organized long-distance itineraries such as the Ganga Vilas and contemporary cruise operations are stitching these regional stories into a single passenger experience that spans ecology, heritage and hospitality. On board, local guides interpret the rituals and histories; ashore, curators open palaces and workshops; and underfoot the river’s seasonal moods—monsoon swells, winter clarity, the gold of harvest—shape how each leg of the journey will be remembered. Together, they turn a sequence of ports into an arc of discovery: the Ganga is both route and narrator, and a cruise along her course is the slow reading of an epic.`,
        itinerary: [
            { day: "Day 1-2", title: "Kolkata Arrival & Colonial Echoes", description: "Walk beneath the domes of Victoria Memorial, explore the flower markets at dawn, and begin your voyage through the historical riverfront." },
            { day: "Day 3-5", title: "Murshidabad & Terracotta Wonders", description: "Glide past riverside villages to the Nawabi city of Murshidabad. Explore the Hazarduari Palace, Katra Mosque, and the terracotta marvels of Kalna’s temple circles." },
            { day: "Day 6-8", title: "Bhagalpur Silk & Ancient Learning", description: "Witness the art of Tussar silk weaving in Bhagalpur. Visit Vikramshila — once among the greatest Buddhist universities of ancient India." },
            { day: "Day 9-12", title: "The Eternal Varanasi", description: "Arrive in the world’s oldest living city. Witness the radiant Ganga Aarti, walk the labyrinthine alleys, take sunrise boat rides, and journey to Sarnath’s sacred stupas." }
        ],
        chronicles: [
            { tag: "CULTURAL", title: "Ganga Aarti Illumination", description: "Witness thousands of lamps flicker to life as priests perform one of India’s most powerful evening rituals.", image: ganga },
            { tag: "HERITAGE", title: "Hooghly Heritage Trail", description: "Explore French, Dutch, and British-era settlements as you sail through the historic Hooghly belt.", image: hooghly },
            { tag: "SPIRITUAL", title: "Subah-e-Banaras", description: "A soulful sunrise ritual along Varanasi’s 84 ghats, revealing the eternal cycle of life, devotion, and renewal.", image: varanashi },
            { tag: "EXPLORATION", title: "Sarnath Silence", description: "Walk through one of Buddhism’s holiest landscapes — the place where Buddha delivered his first sermon.", image: silence },
            { tag: "ARCHITECTURAL", title: "Terracotta Temples of Kalna", description: "Marvel at Kalna’s rare temple ensembles, featuring 108 shrines arranged in perfect symmetry.", image: kalna },
            { tag: "NATURE", title: "Dolphin Watch at Bhagalpur", description: "Spot the elusive Gangetic Dolphin as it leaps through the quiet currents of the mid-Ganges.", image: dolphin }
        ]
    },
    {
        id: 2,
        name: "Brahmaputra Expedition",
        startPoint: "Guwahati",
        endPoint: "Jorhat",
        duration: "8 Days / 7 Nights",
        distance: "420 KM",
        price: "₹1,850",
        image: destination2,
        highlights: ["Kaziranga Safari", "Majuli Island", "River Dolphins", "Tea Gardens"],
        fullDescription: `The Brahmaputra is not a river you simply travel — it is a living, breathing wilderness. Born in the Tibetan highlands and flowing through the mountains of Arunachal before expanding into Assam’s fertile plains, it carries the mythic power of a river older than memory.

Unlike any other Indian river, the Brahmaputra behaves like a shifting ocean. Wide sandbars appear overnight and vanish by morning. The water, sometimes calm and glassy, sometimes fierce and roaring, reflects the dramatic landscapes and cultures it sustains.

Sailing from Guwahati, the river greets you with ancient temples perched on rocky islands, fishermen launching conical nets at dawn, and river dolphins that break the surface like silver shadows. Villages built on bamboo stilts rise from the floodplain — living proof of a community shaped entirely by the moods of the river.

At Majuli, the world’s largest inhabited river island, the Brahmaputra opens a door into Assam’s spiritual heart. Monks perform the ancient Sattriya dance, craftsmen carve masks used in mythological theatre, and weaving families create shimmering Muga and Eri silk in traditional looms. Majuli is both a sanctuary and a living museum.

Further downstream, the river brings you to the fringes of Kaziranga National Park. Here, tall elephant grass hides the movements of the one-horned rhinoceros, Asian elephants graze near the banks, and migratory birds form sweeping patterns across the sky. The river widens as if to remind you that this land is shaped by monsoons, floods, and the eternal dance of water and wildlife.

By the time you reach Jorhat, the Brahmaputra has shown you its full spectrum — from serene spirituality to vibrant tribal cultures to some of India’s greatest wildlife corridors. This is not just a cruise. It is an immersion into a river that shapes destinies, cultures, and the raw beauty of the northeast.

The Brahmaputra does not offer predictability. 
It offers truth, grandeur, and adventure. 
A journey for those who seek the extraordinary.`,
        itinerary: [
            { day: "Day 1-2", title: "Guwahati & River Temples", description: "Explore the revered Kamakhya Temple, drift past Umananda — the world’s smallest river island temple — and begin your voyage along the mighty Brahmaputra." },
            { day: "Day 3-4", title: "Wildlife Sandbars & River Dolphins", description: "Cruise through shifting sandbanks, observe Gangetic River Dolphins, and visit Mishing tribal villages known for stilt houses and weaving traditions." },
            { day: "Day 5-6", title: "Majuli — World’s Largest River Island", description: "Visit ancient Vaishnavite monasteries, experience Sattriya performances, explore mask-makers’ villages, and take nature walks across this serene island." },
            { day: "Day 7", title: "Kaziranga Safari", description: "Disembark for a full-day safari through Kaziranga’s tall grasslands. Spot the iconic one-horned rhinoceros, elephants, wild buffalo, and rich birdlife." },
            { day: "Day 8", title: "Tea Gardens & Jorhat Arrival", description: "Walk through colonial-era tea estates, learn about Assam tea production, and conclude your expedition in Jorhat’s historical district." }
        ],
        chronicles: [
            { tag: "CULTURAL", title: "Mask-Maker’s Village", description: "Meet the artisans of Majuli who create the giant masks used in centuries-old mythological performances.", image: majuli },
            { tag: "HERITAGE", title: "Sattriya Dance Recital", description: "Experience an intimate performance of Assam’s classical dance — born in the monasteries of Majuli.", image: sattriyaDance },
            { tag: "NATURE", title: "River Dolphin Sightings", description: "Watch the rare Gangetic River Dolphin leap gracefully through the Brahmaputra’s deep channels.", image: dolphin },
            { tag: "WILDLIFE", title: "Kaziranga Jeep Safari", description: "A thrilling expedition to see rhinos, elephants, deer, and rich birdlife inside India’s legendary national park.", image: kaziranga },
            { tag: "EXPLORATION", title: "Mishing Tribal Homestay Visit", description: "Walk inside bamboo stilt houses, learn about tribal life, and share a traditional rice-beer tasting.", image: mishingVillage },
            { tag: "EXPERIENCE", title: "Tea Estate Trails", description: "Stroll through lush plantations, visit colonial tea factories, and taste Assam’s freshest brew.", image: assam }
        ]
    },
    {
        id: 3,
        name: "Kerala Backwaters",
        startPoint: "Alleppey",
        endPoint: "Kochi",
        duration: "4 Days / 3 Nights",
        distance: "65 KM",
        price: "₹850",
        image: destination3,
        highlights: ["Village Life", "Paddy Fields", "Houseboat Stay", "Traditional Cuisine"],
        fullDescription: `The Kerala Backwaters are not just a destination — they are a feeling. A living, breathing world where canals curve through villages, palms dance in the warm coastal wind, and water reflects the slow rhythm of life. Here, land and river merge into a shimmering mosaic, creating one of India’s most poetic landscapes.

Your journey begins in Alleppey, the “Venice of the East”, where traditional kettuvallam houseboats float gracefully along narrow canals lined with paddy fields and village homes. These boats, once used to transport rice and spices, are now floating sanctuaries — handcrafted sanctuaries that carry travelers through Kerala’s ancient waterways.

As you glide forward, the backwaters open into Vembanad Lake, India’s longest lake, shimmering under the tropical sun. Fishermen cast Chinese fishing nets in slow, choreographed motions. Women scrub brass pots at the water edge. Toddy tappers climb coconut trees with effortless grace. These are not performances — they are the daily stories of a land shaped by water.

In Kumarakom, bird calls echo across serene lagoons. The Kumarakom Bird Sanctuary — a lush refuge — is home to herons, egrets, cormorants, kingfishers, and migratory Siberian visitors. The river spirit here feels gentle, ancient, and deeply healing.

As the route approaches Kochi, the landscape transforms into a historic maritime hub. Portuguese mansions, Dutch warehouses, Jewish synagogues, and spice-laden streets merge with modern coastal life. It is a city shaped by the monsoon winds, where every sunset over the Arabian Sea brings a golden end to your riverborne journey.

This route is not rushed. 
It is not loud. 
It is an invitation to pause — 
to breathe with the river, 
to embrace quiet wonder, 
and to allow the backwaters to fill your journey with peace.

Here, time moves slower. 
And life feels fuller.`,
        itinerary: [
            { day: "Day 1", title: "Alleppey Houseboat Boarding & Village Canals", description: "Set sail through narrow canals shaded by coconut palms. Watch village life unfold — fishing, coir-making, toddy tapping — and enjoy a sunset over the backwaters." },
            { day: "Day 2", title: "Vembanad Lake & Kumarakom Sanctuary", description: "Drift through Vembanad’s vast waters. Visit the Kumarakom Bird Sanctuary and enjoy a traditional Kerala lunch prepared onboard by your private chef." },
            { day: "Day 3", title: "Village Walks & Traditional Farm Experiences", description: "Explore paddy fields, spice gardens, and fishing hamlets. Visit local artisans and learn about coir weaving, canoe crafting, and traditional cooking methods." },
            { day: "Day 4", title: "Kochi Arrival & Fort Kochi Heritage", description: "Sail into Kochi’s harbor. Explore Fort Kochi’s colonial streets, the iconic Chinese fishing nets, spice markets, and the ancient Paradesi Synagogue." }
        ],
        chronicles: [
            { tag: "CULINARY", title: "Houseboat Gourmet Lunch", description: "Enjoy an authentic Kerala meal cooked onboard, featuring fresh seafood and coconut-rich flavors.", image: k51 },
            { tag: "EXPLORATION", title: "Canoe Ride Through Narrow Canals", description: "Experience the quieter, thinner waterways where only small traditional vessels can go.", image: k1 },
            { tag: "NATURE", title: "Kumarakom Bird Sanctuary", description: "Spot kingfishers, herons, egrets, and exotic seasonal migrants as you glide along the sanctuary edges.", image: k4 },
            { tag: "HERITAGE", title: "Village Interaction & Coir Making", description: "Meet local artisans and learn how Kerala’s famous coir ropes and mats are crafted.", image: k5 },
            { tag: "MOMENT", title: "Sunset over Vembanad", description: "Witness the backwaters turn gold and crimson as the sun drops behind palm silhouettes.", image: k2 },
            { tag: "CULTURAL", title: "Fort Kochi Walking Tour", description: "Wander past colonial mansions, spice shops, historic churches, and the iconic Chinese fishing nets.", image: k6 }
        ]
    },
    {
        id: 4,
        name: "Sundarbans Delta",
        startPoint: "Kolkata",
        endPoint: "Tiger Reserve",
        duration: "3 Days / 2 Nights",
        distance: "110 KM",
        price: "₹1,200",
        image: sundarbanImg,
        highlights: ["Mangrove Forests", "Royal Bengal Tiger Habitat", "Bird Watching", "Village Culture"],
        fullDescription: `The Sundarbans is not merely a destination — it is a myth breathing in real time. A place where land dissolves into water, where tides decide the shape of day and night, and where the world’s most elusive predator — the Royal Bengal Tiger — rules an empire of mangroves.

Your voyage begins in Kolkata, where the Hooghly River slowly transforms into a web of twisting channels. As the vessel slips deeper into the delta, human noise fades and the wilderness speaks in whispers: the rustle of mangrove leaves, the screech of kingfishers, the distant splash of a crocodile slipping beneath the surface.

The Sundarbans is a UNESCO World Heritage Site and home to a unique ecosystem found nowhere else on earth. Every island here floats on mud and monsoon memory. Every creek hides a story — of fishermen who navigate tides like timekeepers, of honey collectors who enter the forest with prayer on their lips, of tigers who have mastered the art of swimming between islands.

As you move through narrow tidal channels, the world feels suspended between stillness and danger. Mudskippers dart across the banks, spotted deer gather beneath the shade, and saltwater crocodiles bask silently in the sun. Above, the Brahminy kite circles like a guardian spirit.

At dusk, when the sky bleeds orange and red, the Sundarbans reveals its most mystical side. The horizon glows, the waters shimmer with reflected mangroves, and the vast silence feels almost sacred. Nights in the delta are unforgettable — the air thick with warmth, the sky buzzing with stars, and the world around you alive with unseen movements.

This journey is not about spotting wildlife alone. 
It is about entering a world where humanity is humbled, 
nature is supreme, 
and every moment feels like a rediscovery of the wild.

Here, the forest doesn’t invite you — it tests you. 
And the river doesn’t carry you — it transforms you. 
Welcome to the Sundarbans — a dream carved in tide and shadow.`,
        itinerary: [
            { day: "Day 1", title: "Kolkata → Godkhali Boarding", description: "Depart from Kolkata and sail through the eastern waterways. Enter the Sundarbans mangrove belt and explore your first tidal creeks. Evening cruise through silent, narrow waterways." },
            { day: "Day 2", title: "Sajnekhali & Mangrove Watchtowers", description: "Visit the Sajnekhali Interpretation Center. Cruise through dense forest creeks — Dobanki, Sudhanyakhali, or Pirkhali — depending on tide patterns. Chance to spot tigers, crocodiles, monkeys, and hundreds of bird species." },
            { day: "Day 3", title: "Village Life & Return", description: "Visit a local island village built around the rhythms of tide and forest. Learn how communities live with cyclones and tides. Return upriver toward Kolkata." }
        ],
        chronicles: [
            { tag: "WILDERNESS", title: "Sunset Mangrove Cruise", description: "As the forest turns golden, witness the Sundarbans at its most mystical.", image: destination4 },
            { tag: "ADVENTURE", title: "Royal Bengal Tiger Tracking", description: "Cruise through tiger corridors guided by forest experts. The forest’s silence is part of the thrill.", image: destination41 },
            { tag: "NATURE", title: "Saltwater Crocodile & Birding Safari", description: "Spot massive estuarine crocodiles, kingfishers, herons, Brahminy kites, and migratory birds.", image: birds4 },
            { tag: "EXPLORATION", title: "Sajnekhali Interpretation Center", description: "Understand the delta’s ecology, human challenges, and tiger conservation programs.", image: fort4 },
            { tag: "CULTURAL", title: "Local Island Village Interaction", description: "Visit homes on mud embankments, learn about honey collection, fishing livelihoods, and mangrove crafts.", image: fort41 },
            { tag: "IMMERSIVE", title: "Tidal Creek Canoe Experience", description: "Glide silently through thin creeks where motorboats cannot reach — raw and breathtaking.", image: birds41 }
        ]
    },
    {
        id: 5,
        name: "Hooghly Heritage",
        startPoint: "Kolkata",
        endPoint: "Barrackpore",
        duration: "1 Day / 4-6 Hours",
        distance: "28 KM",
        price: "₹450",
        image: hooghly,
        highlights: ["Colonial Architecture", "Sunset Views", "Ghat Stories", "Riverside Temples"],
        fullDescription: `The Hooghly River is the oldest storyteller of Bengal. Long before cities rose or roads stretched across the land, the Hooghly carried merchants, monks, poets, and empires along its winding banks. A cruise on this river is a return to that era — a drifting journey through time.

From the bustling ghats of Kolkata, the river gradually unveils its quieter, more contemplative side. Colonial warehouses give way to old temples, Dutch cemeteries, Danish settlements, and French trading posts. Here, every bend whispers a forgotten chapter of India’s maritime and cultural heritage.

Sailing northward, you encounter Serampore, once a Danish colony — a rare reminder that Europe’s presence in India was more diverse than textbooks recall. Restored churches, cobbled streets, and river-facing colonial buildings stand as living witnesses of a global past.

Further upstream, Barrackpore brings the legacy of India’s freedom struggle alive. From the Mangal Pandey Ghat to British cantonments, the riverbanks hold echoes of the earliest sparks of rebellion. Banyan trees shade age-old memorials, and old barracks whisper stories of soldiers who changed India’s destiny.

Along the journey, the Hooghly reflects a constantly shifting landscape:
• Fishermen casting nets at dawn
• Temples ringing with bells
• Old ferry routes buzzing with passengers
• Gothic churches rising beside ancient ghats
• Birds gliding over calm river stretches

This cruise is not just about sightseeing — it is a cultural immersion. 
A journey into the layered, multi-continental history that shaped Bengal. 
A floating museum, where every ripple carries centuries of trade, art, faith, and revolution.

On this river, time slows down. 
Memories surface. 
And heritage becomes alive once more.`,
        itinerary: [
            { day: "Segment 1", title: "Kolkata Departure & Colonial Waterfronts", description: "Depart from Outram Ghat. Sail past Eden Gardens, the Raj Bhavan dome, and historic ghats dating back to British Calcutta." },
            { day: "Segment 2", title: "Serampore — The Forgotten Danish Town", description: "Disembark to explore St. Olav’s Church, the Danish Governor’s House, and riverside colonial promenades." },
            { day: "Segment 3", title: "Barrackpore — Revolution’s First Echo", description: "Visit Mangal Pandey Ghat, Gandhi Ghat, and the Barrackpore cantonment area. Walk through leafy pathways filled with Independence-era heritage." },
            { day: "Segment 4", title: "River Sail & Golden Hour", description: "Cruise back as the Hooghly glows in evening light. View Howrah Bridge, Bally Bridge, and riverside temples illuminated against the dusky sky." }
        ],
        chronicles: [
            { tag: "HERITAGE", title: "St. Olav’s Church", description: "Walk through one of India’s few surviving Danish churches, restored to its 19th-century elegance.", image: olavChurch },
            { tag: "HISTORY", title: "Mangal Pandey Ghat", description: "Stand at the site where the first sparks of the 1857 uprising began.", image: mangalGhat },
            { tag: "MOMENT", title: "Hooghly River Sunset", description: "Watch the city turn golden as ferries, temples, boats, and bridges glow in the soft evening light.", image: seramporeWalk },
            { tag: "CULTURE", title: "Serampore Riverside Walk", description: "Explore colonial streets lined with heritage homes, riverside bakeries, and architectural gems.", image: sunsetPrincep },
            { tag: "SPIRITUAL", title: "Temple Bells & River Rituals", description: "Witness local priests perform evening riverside rituals — a quiet, melodic way to end the journey.", image: shivTemple },
            { tag: "ICONIC", title: "Bridge Views", description: "Sail beneath the Howrah Bridge or Vidyasagar Setu, experiencing Kolkata’s skyline from its most iconic perspective.", image: howrahBridge }
        ]
    },
    {

        id: 6,
        name: "Coastal Escape",
        startPoint: "Mumbai",
        endPoint: "Goa",
        duration: "3 Days / 2 Nights",
        distance: "580 KM",
        price: "₹3,500",
        image: goaImg,
        highlights: ["Sea Views", "Onboard Entertainment", "Fine Dining", "Tropical Vibes"],
        fullDescription: `The Coastal Escape is not just a journey — it is a transformation. From Mumbai’s iconic skyline to Goa’s palm-fringed shores, this voyage connects two worlds: the energy of India’s largest coastal city and the relaxed spirit of its most beloved beach paradise.

Your adventure begins as the ship departs Mumbai’s historic harbor. The Gateway of India fades into the horizon, the sea breeze grows warmer, and the hum of the city gives way to the soft thunder of ocean waves. The Arabian Sea opens before you — vast, blue, and endlessly inviting.

By day, the voyage offers moments of pure leisure. Stand at the deck as the coastline drifts away, feel the salt air on your skin, relax by the pool, indulge in spa therapies, or watch flying fish leap alongside the ship. The rhythm of the waves becomes your new heartbeat.

By evening, the journey transforms into a celebration. The sky melts into gold, the sea turns silver, and the ship’s decks come alive with music, fine dining, entertainment shows, and night-long conversations under a billion stars. On the open sea, simple moments become vivid memories.

As you sail south, the air turns tropical. The breeze carries hints of coconut and monsoon, and the coastline reveals glimpses of untouched beaches, lighthouses, and fishing villages. The cruise offers a rare view — India’s west coast as seen from the sea, the way ancient traders once approached the shore.

When Goa’s green hills appear on the horizon, the ship glides toward Mormugao Port, marking the end of a voyage that feels both luxurious and deeply freeing. You arrive not just at a new destination — but in a new state of mind.

This is a journey for the dreamers, 
the wanderers, 
the seekers of slow sunsets and endless horizons. 
A voyage where the sea becomes your companion, 
the sky your ceiling, 
and the moments — unforgettable.`,
        itinerary: [
            { day: "Day 1", title: "Mumbai Departure & Arabian Sea Horizon", description: "Board from Princess Dock. Sail past the Gateway of India, Elephanta Island caves, and offshore lighthouses. Settle into your sea-view cabin and explore onboard lounges, restaurants, and decks." },
            { day: "Day 2", title: "Full Day at Sea — Leisure, Luxury & Ocean Views", description: "Wake to the sound of waves. Enjoy a poolside breakfast, spa therapies, casino sessions, shows, deck games, or quiet reading corners. Sunset cocktails on the open sea offer one of the voyage’s most breathtaking moments." },
            { day: "Day 3", title: "Arrival in Goa — Beaches, Forts & Freedom", description: "Watch Goa’s coastline appear at dawn. Disembark into the land of beaches, seafood, and susegad living. Optional excursions include Old Goa churches, spice plantations, beach bars, and heritage Portuguese forts." }
        ],
        chronicles: [
            { tag: "ICONIC", title: "Sunset Deck Lounge", description: "Watch the sun sink into the Arabian Sea as waves shimmer like liquid gold.", image: poolSpa },
            { tag: "LEISURE", title: "Live Entertainment & Shows", description: "Evening performances, music nights, dance shows, and themed parties under the sky.", image: entertainment },
            { tag: "CULINARY", title: "Sea-View Fine Dining", description: "Indulge in global cuisine, fresh seafood grills, and candlelit dinners overlooking the endless blue.", image: dining },
            { tag: "WELLNESS", title: "Pool & Spa Indulgence", description: "Relax in jacuzzis, enjoy massage therapies, or sunbathe on spacious open decks.", image: poolDeck },
            { tag: "EXPERIENCE", title: "Casino & Nightlife", description: "Try your luck at tables and slots or enjoy vibrant after-dark entertainment.", image: casinoParty },
            { tag: "EXPLORATION", title: "Goa Shore Excursion", description: "Visit heritage sites, beaches, cafes, and markets — or continue your journey deeper into Goa’s tropical charms.", image: goaShore }
        ]
    }
];