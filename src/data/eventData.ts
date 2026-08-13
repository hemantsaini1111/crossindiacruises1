// import cruise1 from '../assets/about/cruise1.jpg';
// import cruise2 from '../assets/about/cruise2.jpg';
// import cruise3 from '../assets/about/cruise3.jpg';
// import cruise4 from '../assets/about/cruise4.jpg';
// import cruise5 from '../assets/tourist.jpg';
// import cruise6 from '../assets/bhramaputra.jpg';
// import cruise7 from '../assets/monsoon.jpg';
// import cruise8 from '../assets/safety.webp';
// import dest1 from '../assets/destinations/destination1.jpg';
// import dest2 from '../assets/destinations/destination2.jpg';
// import dest3 from '../assets/destinations/destination3.jpg';
// import dest4 from '../assets/destinations/destination4.jpg';
// import dest5 from '../assets/destinations/destination5.jpg';
// import dest6 from '../assets/destinations/destination6.jpg';
// import dest7 from '../assets/destinations/destination7.jpg';
// import dest8 from '../assets/destinations/destination8.jpg';
import b1 from '../assets/event1/event-center-1.jpg';
import b2 from '../assets/event1/Screenshot 2026-01-22 235019.png';
import b3 from '../assets/event1/event-center-3.jpg';
import b4 from '../assets/event1/about.png';
import b5 from '../assets/event1/ship-8170663_1280.jpg';
// import b6 from '../assets/event1/b6.webp';
import b7 from '../assets/event1/Screenshot 2026-01-22 235039.png';
import e1 from '../assets/event2/2.1.jpeg';
import e2 from '../assets/event2/2.3.jpg.jpeg';
import e3 from '../assets/event2/2.4.jpeg';
import e4 from '../assets/event2/download.webp';
import e5 from '../assets/event2/download (1).webp';
// import e6 from '../assets/event2/e6.jpg';
import e7 from '../assets/event2/2.2..webp';
import v3e1 from '../assets/event3/3.1.webp';
import v3e2 from '../assets/event3/WhatsApp Image 2026-01-22 at 11.54.54 PM.jpeg';
import v3e3 from '../assets/event3/WhatsApp Image 2026-01-22 at 11.54.58 PM.jpeg';
import v3e4 from '../assets/event3/WhatsApp Image 2026-01-22 at 11.55.03 PM.jpeg';
import v3e5 from '../assets/event3/WhatsApp Image 2026-01-22 at 11.55.07 PM.jpeg';
// import v3e6 from '../assets/event3/e6.jpg';
import v3e7 from '../assets/event3/WhatsApp Image 2026-01-22 at 11.55.10 PM.jpeg';
import v4e1 from '../assets/event4/WhatsApp Image 2026-01-22 at 11.57.41 PM.jpeg';
import v4e2 from '../assets/event4/WhatsApp Image 2026-01-22 at 11.58.19 PM.jpeg';
import v4e3 from '../assets/event4/4.7.avif';
import v4e4 from '../assets/event4/WhatsApp Image 2026-01-22 at 11.58.02 PM.jpeg';
import v4e5 from '../assets/event4/WhatsApp Image 2026-01-22 at 11.57.52 PM.jpeg';
// import v4e6 from '../assets/event4/e6.jpg';
import v4e7 from '../assets/event4/4.2.webp';
import v5e1 from '../assets/event5/5.2.webp';
import v5e2 from '../assets/event5/WhatsApp Image 2026-01-23 at 12.00.51 AM.jpeg';
import v5e3 from '../assets/event5/WhatsApp Image 2026-01-23 at 12.01.03 AM.jpeg';
import v5e4 from '../assets/event5/WhatsApp Image 2026-01-23 at 12.01.07 AM.jpeg';
import v5e5 from '../assets/event5/WhatsApp Image 2026-01-23 at 12.01.11 AM.jpeg';
// import v5e6 from '../assets/event5/ē6.webp';
import v5e7 from '../assets/event5/WhatsApp Image 2026-01-23 at 12.01.14 AM.jpeg';
import v6e1 from '../assets/event6/WhatsApp Image 2026-01-23 at 12.05.51 AM.jpeg';
import v6e2 from '../assets/event6/WhatsApp Image 2026-01-23 at 12.05.47 AM.jpeg';
import v6e3 from '../assets/event6/WhatsApp Image 2026-01-23 at 12.05.55 AM.jpeg';
import v6e4 from '../assets/event6/WhatsApp Image 2026-01-23 at 12.06.00 AM.jpeg';
import v6e5 from '../assets/event6/WhatsApp Image 2026-01-23 at 12.06.04 AM.jpeg';
// import v6e6 from '../assets/event6/e6.webp';
import v6e7 from '../assets/event6/WhatsApp Image 2026-01-23 at 12.06.15 AM.jpeg';
import v7e1 from '../assets/event7/e5.jpg';
import v7e2 from '../assets/event7/7.4.webp';
import v7e3 from '../assets/event7/WhatsApp Image 2026-01-23 at 12.10.58 AM.jpeg';
import v7e4 from '../assets/event7/WhatsApp Image 2026-01-23 at 12.11.03 AM.jpeg';
import v7e5 from '../assets/event7/WhatsApp Image 2026-01-23 at 12.11.09 AM.jpeg';
// import v7e6 from '../assets/event7/e6.jpg';
import v7e7 from '../assets/event7/7.5.webp';

export interface Event {
  id: number;
  title: string;
  summary: string;
  content: string;
  date: string;
  time?: string;
  location: string;
  category: string;
  readTime: string;
  imageUrl: string;
  highlights: string[];
  captainsNote?: string;
  itinerary?: { time: string; activity: string }[];
  gallery?: { image: string; caption: string }[];
}

export const events: Event[] = [
  {
    id: 9,
    title: "Hilsa Festival, Sundarbans 2026",
    summary: "A celebration of the Sundarbans' most prized catch — where the mighty Ilish meets riverine culture, local cuisine, and the timeless rhythm of the delta.",
    content: `
      <p>The Hilsa Festival brought the Sundarbans delta alive with the aroma of freshly caught Ilish, the hum of fishing boats returning home, and the warmth of communities who have built their lives around this silver fish for generations. Held across the waterways and villages that fringe the world's largest mangrove forest, the festival turned two days into a celebration of heritage, cuisine, and the delicate balance between tradition and tourism.</p>
      <p>The Sundarbans has long been synonymous with the Hilsa — a fish so central to Bengali identity that its arrival each season is treated as an occasion in itself. This year's festival brought that occasion to travellers directly, offering a rare window into the lives of fishing communities, the ecology of the mangroves, and the culinary traditions built around a single, beloved catch.</p>
      <h3>A Delta Defined by Its Fish</h3>
      <p>This edition of the festival placed equal emphasis on conservation and celebration. Local fishing cooperatives shared insights into sustainable Hilsa harvesting, seasonal fishing bans, and the delicate mangrove ecosystem that sustains the species. Visitors traveling with CrossIndia had the opportunity to witness traditional net-fishing techniques up close, tour riverside markets, and sit down to Ilish prepared in the many ways Bengali households have perfected over centuries — smoked, steamed in mustard, or slow-cooked in coconut.</p>
      <p>"The Ilish is not just a fish here — it is a season, a memory, a reason for families to gather," said a local guide accompanying the CrossIndia group through the delta villages.</p>
      <h3>Narrative Focus: River &amp; Ritual</h3>
      <p>A curated exploration of the Sundarbans' relationship with the Hilsa — from the fishing boats at dawn to the kitchens at dusk.</p>
      <blockquote>"The delta does not simply flow. It provides — and the Hilsa is its quiet, silver gift, returning each year like clockwork." — Sundarbans Field Notes, Vol. 03</blockquote>
    `,
    date: "August 1–2, 2026",
    time: "All Day",
    location: "Sundarbans National Park & Delta Villages, West Bengal",
    category: "Cultural",
    readTime: "5 min",
    imageUrl: "/1.png",
    captainsNote: "The delta does not simply flow. It provides — and the Hilsa is its quiet, silver gift, returning each year like clockwork.",
    highlights: [
      "Traditional Ilish Fishing Demonstrations",
      "Sundarbans Mangrove Boat Trail",
      "Bengali Riverside Cuisine Tasting",
      "Local Fishing Cooperative Interactions",
      "Delta Village Cultural Walks",
      "Sunset Cruise Through the Mangroves"
    ],
    gallery: [
      { image: "/6.png",  caption: "Fishing cooperative members sharing stories of the river" },
      { image: "/2.png",  caption: "Freshly caught Ilish laid out at the riverside market" },
      { image: "/3.png",  caption: "Traditional net-fishing demonstration by local fishermen" },
      { image: "/4.png",  caption: "Ilish prepared in mustard — a Bengali culinary tradition" },
      { image: "/5.png",  caption: "Mangrove boat trail winding through the heart of the Sundarbans" },
      { image: "/1.png",  caption: "The Sundarbans delta at dawn — fishing boats setting out for the Hilsa catch" },
      { image: "/7.png",  caption: "Delta village cultural walk — life along the waterways" },
      { image: "/8.png",  caption: "Sunset cruise through the mangrove channels" },
      { image: "/9.png",  caption: "Ilish smoked over open fires in the traditional style" },
      { image: "/10.png", caption: "Riverside market stalls brimming with the season's catch" },
      { image: "/11.png", caption: "Children watching the fishing boats return at dusk" },
      { image: "/12.png", caption: "Community feast celebrating the Hilsa harvest" },
      { image: "/13.png", caption: "Conservation talk with local fishing cooperative leaders" },
      { image: "/14.png", caption: "The Sundarbans in golden light — where the delta meets the sky" }
    ]
  },
  {
    id: 1,
    title: "India Boat & Marine Show 2026",
    summary: "India’s premier boating and marine exhibition featuring yachts, houseboats, water-sports gear, and innovations shaping the future of water tourism.",
    content: `
      <p>The India Boat & Marine Show 2026 brought a surge of excitement to Kochi’s waterfront, turning the harbour city into the marine capital of India for three days. Enthusiasts, families, industry leaders, and curious travellers came together to witness the country’s largest showcase of boats, yachts, houseboats, marine equipment, and water-sport innovations.</p>
      <p>The exhibition highlighted India’s growing passion for water-based tourism and showcased how boating, cruising, and marine leisure experiences are becoming an integral part of travel culture. Visitors explored everything from traditional Kerala houseboat craftsmanship to advanced eco-friendly vessels and futuristic water-sport technology.</p>
      <h3>A New Wave of Marine Tourism</h3>
      <p>This year’s edition put a spotlight on responsible cruising, coastal tourism growth, and the expanding network of inland waterways across India. Exhibitors presented sustainable engines, solar-powered vessels, and next-gen safety systems designed for river cruises and backwater operations.</p>
      <p>“Events like this open people’s eyes to the beauty and possibility of India’s waterways,” said an industry spokesperson. “The sea and the backwaters are not just routes — they are experiences waiting to be shaped.” — River Journal, Vol. 26</p>
      <h3>Narrative Focus: Marine Lifestyle</h3>
      <p>A curated exploration of India’s marine future — from traditional craftsmanship to modern cruising technology.</p>
    `,
    date: "January 29–31, 2026",
    time: "10:00 AM – 7:00 PM",
    location: "Bolgatty Convention Centre, Kochi, Kerala",
    category: "Cultural",
    readTime: "4 min",
    imageUrl: b1,
    captainsNote: "This event reminds us why India’s waterways matter. Every vessel showcased here is a promise — a promise of new journeys, new experiences, and a new era of cruising in India.",
    highlights: [
      "Live Boat Demos & Sea Trials",
      "Kerala Houseboat Craftsmanship Pavilion",
      "Marine Tech Innovation Expo",
      "Water-Sports Equipment Showcase",
      "Coastal & River Tourism Talks",
      "Yacht, Catamaran & Speedboat Exhibition"
    ],
    gallery: [
      { image: b7, caption: "Visitors exploring luxury yachts and leisure boats" },
      { image: b2, caption: "Live demonstrations of water-sport gear" },
      { image: b3, caption: "Houseboat craftsmanship exhibitions" },
      { image: b5, caption: "Marine-tech showcase featuring eco-friendly engines" },
      { image: b4, caption: "Sunset over Kochi Harbour filled with sailboats" }
    ]
  },
  {
    id: 2,
    title: "Kochi-Muziris Biennale 2025–26",
    summary: "India’s largest contemporary art festival returns with immersive installations, waterfront exhibitions, and global cultural dialogues.",
    content: `
      <p>The Kochi-Muziris Biennale 2025–26 transformed the historic streets and harbour edges of Kochi into one of the world’s most vibrant contemporary art destinations. Thousands of visitors — art lovers, students, cultural explorers, and international travellers — walked through Fort Kochi’s alleys, exploring installations that blended tradition with experimentation.</p>
      <p>Spread across colonial warehouses, heritage compounds, open-air riverfront spaces, and repurposed docks, the Biennale presented an inspiring fusion of painting, film, sculpture, sound, and performance art. With its proximity to the backwaters and the Arabian Sea, the festival offered a rare conversation between modern art and ancient waterways.</p>
      <h3>Art Meets Water</h3>
      <p>This year's Biennale embraced the theme of “Currents of Memory”, weaving dialogues between land, community, and water. Many exhibits overlooked the shimmering backwaters; some installations were staged directly along the harbour, turning Kochi’s coastline into a living gallery.</p>
      <p>“Art thrives where stories flow — and in Kochi, the water carries centuries of them,” said one participating artist. “The Biennale is more than an exhibition — it is a movement shaped by the sea, the backwaters, and the artists who listen to them.” — River Journal, Vol. 27</p>
      <h3>Narrative Focus: Cultural & Artistic</h3>
      <p>A curated journey through Kochi’s waterfront art spaces, celebrating the intersection of creativity, history, and water-bound life.</p>
    `,
    date: "December 12, 2025 – March 29, 2026",
    time: "10:00 AM – 6:00 PM (Daily)",
    location: "Aspinwall House, Fort Kochi & Multiple Waterfront Venues",
    category: "Cultural",
    readTime: "5 min",
    imageUrl: e1,
    captainsNote: "The Biennale reminds us that journeys aren’t just on water — they happen within us. After a day of art, a quiet backwater cruise becomes the perfect canvas to reflect.",
    highlights: [
      "International Contemporary Art Installations",
      "Harbourfront & Waterfront Art Spaces",
      "Film Screenings & Sound Art Performances",
      "Artist Talks & Community Workshops",
      "Fort Kochi Cultural Walks",
      "Parallel Exhibitions Across the Backwaters"
    ],
    gallery: [
      { image: e7, caption: "Sunset art walks along Fort Kochi’s waterfront" },
      { image: e2, caption: "Large-scale installations at Aspinwall House" },
      { image: e3, caption: "Performance art staged near the harbour" },
      { image: e4, caption: "Visitors taking ferry rides between venues" },
      { image: e5, caption: "Artists creating live works inspired by Kerala’s backwaters" }
    ]
  },
  {
    id: 3,
    title: "Nehru Trophy Boat Race 2026",
    summary: "Kerala’s iconic snake-boat spectacle returns — a vibrant celebration of tradition, teamwork, and the rhythmic heartbeat of the backwaters.",
    content: `
      <p>The Nehru Trophy Boat Race 2026 brought electrifying energy to the serene Punnamada Lake as thousands of spectators gathered along its emerald shores. The usually calm backwaters roared to life with the thunderous rhythm of chundan vallams — Kerala’s legendary snake-boats — slicing through the water with precision, passion, and unmatched unity.</p>
      <p>The atmosphere was electric. Tourists from across India and the world arrived to witness teams of 100+ oarsmen rowing in perfect synchronization while thousands cheered from the riverbanks, floating grandstands, and houseboats anchored along the race track. The Nehru Trophy isn’t just a sporting event — it’s a cultural phenomenon deeply woven into Kerala’s history.</p>
      <h3>A Symphony on Water</h3>
      <p>This year’s edition showcased the enduring pride of Kerala’s villages and the artistry behind the iconic longboats. Preparations began months earlier, with communities performing rituals, blessing their boats, and training tirelessly. When race day arrived, each team rowed not just to win, but to honour generations before them.</p>
      <p>“Watching a snake boat glide at full speed is witnessing the soul of Kerala itself,” said a visitor from Mumbai. “It is not a race — it is a river’s heartbeat felt through thousands of voices cheering as one.” — River Journal, Vol. 28</p>
      <h3>Narrative Focus: Tradition & Sport</h3>
      <p>A powerful celebration of Kerala’s heritage, teamwork, and the timeless culture of its backwaters.</p>
    `,
    date: "August 8, 2026",
    time: "2:00 PM – 6:00 PM",
    location: "Punnamada Lake, Alappuzha, Kerala",
    category: "Cultural",
    readTime: "4 min",
    imageUrl: v3e1,
    captainsNote: "Every year, the Nehru Trophy reminds us why Kerala’s backwaters are alive. To witness this race from a boat is to feel the pulse of a river that never stops moving.",
    highlights: [
      "Chundan Vallam (Snake Boat) Race",
      "Traditional “Vanchipattu” Rowing Songs",
      "Village Team Parades",
      "Floating Grandstand Viewing",
      "Special Race-Day Houseboat Cruises",
      "Cultural Performances & Local Cuisine Stalls"
    ],
    gallery: [
      { image: v3e7, caption: "Snake boats racing with 100+ rowers in perfect rhythm" },
      { image: v3e2, caption: "Spectators cheering from packed houseboats and stands" },
      { image: v3e3, caption: "Ritual boat blessings at dawn" },
      { image: v3e4, caption: "Drums and traditional “vanchipattu” songs echoing across the lake" },
      { image: v3e5, caption: "Sunset reflections on Punnamada Lake as the celebrations continued" }
    ]
  },
  {
    id: 4,
    title: "Gangasagar Mela 2026",
    summary: "India’s sacred confluence gathering returns — a spiritual celebration where devotion meets the vast horizon of the Bay of Bengal.",
    content: `
      <p>The Gangasagar Mela 2026 once again drew millions of pilgrims, travelers, photographers, and cultural observers to one of India’s holiest and most powerful landscapes — the point where the River Ganga meets the Bay of Bengal. Over two transformative days, Sagar Island became a living tapestry of devotion, rituals, chants, cultural expression, and the timeless rhythm of flowing water.</p>
      <p>At dawn, thousands walked towards the shoreline for the sacred Makar Sankranti holy dip, believing the confluence purifies the soul and brings spiritual renewal. As the sun rose over the Bay, the sky shifted from orange to gold, illuminating thousands of lamps, saffron robes, and countless pilgrims standing in reverence before the mighty river-sea union.</p>
      <h3>A Pilgrimage of Faith and Flow</h3>
      <p>The Mela is more than a religious gathering—it's a cultural meeting point where tradition, river heritage, and coastal spirituality blend seamlessly. Makeshift shrines, akharas, folk performers, and riverbank food stalls lined the paths. Sadhus from across India, wrapped in ash and silence, offered blessings, while locals guided visitors through the rituals with warmth and pride.</p>
      <p>“Here, the river doesn’t just meet the sea — it meets every believer’s hope,” shared a pilgrim from Varanasi. “Gangasagar is where devotion flows freely — a place where the river offers both surrender and strength.” — River Journal, Vol. 29</p>
      <h3>Narrative Focus: Spiritual & Cultural</h3>
      <p>A sacred journey through India’s most revered confluence — a place where nature, prayer, and heritage converge.</p>
    `,
    date: "January 14–15, 2026",
    time: "All Day",
    location: "Gangasagar / Sagar Island, West Bengal",
    category: "Cultural",
    readTime: "4 min",
    imageUrl: v4e1,
    captainsNote: "A journey to Gangasagar is a journey inward. After the crowds and prayers, a quiet river cruise from Kolkata brings the peace this sacred pilgrimage deserves.",
    highlights: [
      "Makar Sankranti Holy Dip",
      "Pilgrim Processions & Sadhus’ Camps",
      "Cultural Performances & Folk Music",
      "Riverbank Rituals & Offerings",
      "Traditional Craft & Food Stalls",
      "Special Ferries & River Transport Services"
    ],
    gallery: [
      { image: v4e7, caption: "Pilgrims entering the water at sunrise for the holy dip" },
      { image: v4e2, caption: "Sadhus offering blessings under makeshift canopies" },
      { image: v4e3, caption: "Boats ferrying visitors between jetty points" },
      { image: v4e4, caption: "Prayer flags fluttering against the coastal wind" },
      { image: v4e5, caption: "The confluence glowing at dusk as devotees lit lamps" }
    ]
  },
  {
    id: 5,
    title: "Island Tourism Festival 2025–26",
    summary: "A vibrant celebration of island life — where azure waters, marine culture, and coastal artistry come alive across the Andaman archipelago.",
    content: `
      <p>The Island Tourism Festival 2025–26 lit up the Andaman archipelago with colour, culture, and coastal energy as travelers from across India arrived to experience the best of island life. Spread across Port Blair, Corbyn’s Cove, Ross Island, and surrounding beaches, the festival transformed the region into a lively celebration of marine heritage and tropical charm.</p>
      <p>From sunrise to starlight, the islands pulsed with music, dance, art exhibitions, craft markets, and food fairs featuring fresh seafood and local island flavours. The beaches sparkled with performances and night markets, while the turquoise waters hosted adventure activities — from glass-bottom boat rides to guided snorkeling and lagoon explorations.</p>
      <h3>Where Culture Meets the Sea</h3>
      <p>This year’s festival theme, “Waves of Wonder”, honoured the unique identity of the Andamans — its biodiversity, indigenous traditions, and pristine waters. Families explored coral-viewing pontoons, couples embarked on sunset cruises, and adventure seekers queued for scuba diving and sea-walking experiences.</p>
      <p>For many visitors, the festival wasn’t just an event — it was a doorway into the islands’ soul. “The Andamans feel alive during the festival. Every beach becomes a stage. Every wave becomes a story,” said a traveller from Pune. “The islands breathe differently during this festival — every colour, every current, every moment feels like a celebration of the sea.” — River Journal, Vol. 30</p>
      <h3>Narrative Focus: Island & Marine Culture</h3>
      <p>A vivid journey through island traditions, ocean-inspired arts, and the thriving marine life of the Andamans.</p>
    `,
    date: "December 28, 2025 – January 7, 2026",
    time: "Various Timings (Full-Day Activities)",
    location: "Port Blair & Nearby Islands, Andaman & Nicobar",
    category: "Cultural",
    readTime: "4 min",
    imageUrl: v5e1,
    captainsNote: "There is no better time to explore the Andamans than during this festival. After the music and markets, a gentle island-hopping cruise becomes the perfect escape into the blue.",
    highlights: [
      "Glass-Bottom Boat Rides & Coral Viewing",
      "Snorkeling & Shallow Reef Adventures",
      "Live Music, Cultural Shows & Food Festivals",
      "Island-Hopping Ferries & Day Cruises",
      "Indigenous Craft Exhibitions",
      "Marine Conservation Walks & Workshops"
    ],
    gallery: [
      { image: v5e7, caption: "Coral reefs revealed through glass-bottom boat rides" },
      { image: v5e2, caption: "Folk dance performances on beachfront stages" },
      { image: v5e3, caption: "Island-hop ferries filled with excited visitors" },
      { image: v5e4, caption: "Snorkeling trails lined with vibrant marine life" },
      { image: v5e5, caption: "Sunset cruises shimmering along the Ross Island coastline" }
    ]
  },
  {
    id: 6,
    title: "Yamuna Pushkaram 2026",
    summary: "A once-in-12-years river festival honouring the sacred Yamuna — where devotion, heritage, and water rituals unite across North India.",
    content: `
      <p>The Yamuna Pushkaram 2026 drew millions of devotees and travelers to the revered ghats along the Yamuna River, marking one of the most spiritually significant water festivals in India. Celebrated only once every 12 years, this rare event transformed the riverbanks into vast corridors of prayer, music, colour, and ancient ritual.</p>
      <p>From the historic ghats of Mathura and Vrindavan to the riverfronts of Delhi and Agra, pilgrims gathered before sunrise to take the holy dip believed to bring purification, blessings, and liberation. Priests performed elaborate rituals, temple bells echoed across the water, and devotional chants created a powerful atmosphere that blended faith with the timeless rhythm of the river.</p>
      <h3>A Festival That Returns Once in a Generation</h3>
      <p>Pushkaram celebrates not just the river, but the cosmic cycles of time. For many families, attending Yamuna Pushkaram is a once-in-a-lifetime journey. Heritage walks, riverfront exhibitions, temple ceremonies, cultural performances, and traditional boat rides enriched the experience for spiritual seekers and culture lovers alike.</p>
      <p>“The Yamuna carries thousands of years of stories. During Pushkaram, you don’t just see the river — you feel its ancient pulse,” shared a devotee from Rajasthan. “Every 12 years the Yamuna calls — and those who answer witness a river reborn in prayer, faith, and timeless beauty.” — River Journal, Vol. 31</p>
      <h3>Narrative Focus: Spiritual & Heritage</h3>
      <p>A sacred festival connecting pilgrims, river heritage, and ancient traditions through a once-in-a-cycle celebration.</p>
    `,
    date: "June 2–13, 2026",
    time: "All Day",
    location: "Yamuna River Ghats — Delhi, Mathura, Vrindavan, Agra Region",
    category: "Cultural",
    readTime: "4 min",
    imageUrl: v6e1,
    captainsNote: "For travelers, Yamuna Pushkaram is a moment beyond sightseeing. After the rituals, a quiet boat ride along the historic ghats becomes a sacred journey of its own.",
    highlights: [
      "Sacred Pushkaram Holy Dip",
      "Temple Ceremonies & Ritual Offerings",
      "Riverfront Heritage Walks",
      "Guided Ghat Tours & Cultural Narratives",
      "Traditional Boat Rides for Pilgrims",
      "Folk Music, Devotional Performances & Community Events"
    ],
    gallery: [
      { image: v6e7, caption: "Pilgrims taking the sacred dip at sunrise" },
      { image: v6e2, caption: "Priests performing Pushkaram rituals on decorated ghats" },
      { image: v6e3, caption: "Heritage boats ferrying devotees along serene stretches" },
      { image: v6e4, caption: "Temple bells and devotional music echoing over the river" },
      { image: v6e5, caption: "Evening lamps floating on the Yamuna as part of mass aarti ceremonies" }
    ]
  },
  {
    id: 7,
    title: "Brahmaputra / Jeevan Kite River Festival 2026",
    summary: "A vibrant celebration along the Brahmaputra — where colours, culture, music, and river life come together in the heart of Assam.",
    content: `
      <p>The Brahmaputra / Jeevan Kite River Festival 2026 transformed the Guwahati riverfront into a spectacular tapestry of colour, culture, and celebration. With thousands of vibrant kites dancing above the majestic Brahmaputra, the sky became a canvas of joy — echoing the river’s timeless spirit of freedom and flow.</p>
      <p>Families, travellers, photographers, and cultural enthusiasts flocked to the ghats as festival tents, food stalls, folk performances, and river activities brought the waterfront alive. The evenings shimmered with music performances, community drumming circles, traditional Bihu dances, and illuminated boats gliding gently over the river.</p>
      <h3>Where Culture Rises With the Wind</h3>
      <p>This year’s festival spotlighted Assam’s deep bond with the Brahmaputra. Kite artists from across India showcased large-format creative kites — from traditional Assamese motifs to modern art forms shaped by wind and imagination. Visitors enjoyed riverbank markets, craft pavilions, local cuisine stalls, and storytelling sessions about the communities who have lived with the river for generations.</p>
      <p>“Watching hundreds of kites soar above the Brahmaputra feels like witnessing the river breathe,” said a visitor from Hyderabad. “On the Brahmaputra, every ripple carries history — and every kite carries a dream.” — River Journal, Vol. 32</p>
      <h3>Narrative Focus: Culture & River Life</h3>
      <p>A colourful celebration of Assam’s riverfront heritage, aerial artistry, and the living traditions along the Brahmaputra.</p>
    `,
    date: "January 5–12, 2026",
    time: "3:00 PM – 9:00 PM (Daily)",
    location: "Guwahati Riverfront, Brahmaputra River, Assam",
    category: "Cultural",
    readTime: "4 min",
    imageUrl: v7e1,
    captainsNote: "The Brahmaputra isn’t just a river — it’s an experience. Witnessing the festival from the water, then drifting into a dolphin safari the next morning, is the magic only Assam can offer.",
    highlights: [
      "Massive Kite Flying Sessions",
      "Bihu Music & Folk Dance Performances",
      "Riverfront Food & Craft Markets",
      "Sunset Boat Rides During the Festival",
      "Brahmaputra Wildlife Safari Extensions",
      "Cultural Storytelling & Community Workshops"
    ],
    gallery: [
      { image: v7e7, caption: "Hundreds of kites soaring above the Brahmaputra at sunset" },
      { image: v7e2, caption: "Folk musicians performing Bihu on floating stages" },
      { image: v7e3, caption: "Families enjoying riverside picnics and market stalls" },
      { image: v7e4, caption: "Boats carrying visitors for evening festival views" },
      { image: v7e5, caption: "River dolphins surfacing near the quieter festival edges" }
    ]
  }
];
