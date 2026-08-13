<?php
// Mappings for itineraries to their titles, descriptions, and images
$itineraries = [
    'sunderbanspiratesparty' => [
        'title' => 'Pirates Party Adventure Boat Tour | CrossIndia Cruises',
        'description' => 'A compact yet immersive South Sea Route expedition. Experience forest anchorage, sandbank activities, and a mystical night stay on board.',
        'image' => 'https://crossindiacruises.com/assets/S2-DVKVQlJR.jpg'
    ],
    'pirates-party-1-day-tour' => [
        'title' => 'Pirates Party 1 Day Tour | CrossIndia Cruises',
        'description' => 'Join the ultimate one-day Pirates Party adventure cruise. Experience thrilling activities, amazing food, and an unforgettable day on the water with CrossIndia Cruises.',
        'image' => 'https://crossindiacruises.com/1day.png'
    ],
    'ilish-festival-sundarbans' => [
        'title' => 'Ilish Festival – Sundarbans Special | CrossIndia Cruises',
        'description' => 'Bengal\'s Only Hilsa-Dedicated Culinary Voyage. Sail through mangrove waterways and feast on Ilish prepared in every traditional Bengali style, deep in the heart of the Sundarbans.',
        'image' => 'https://crossindiacruises.com/1.png'
    ],
    'hilsa-festival-sundarbans' => [
        'title' => 'Hilsa Festival – Sundarbans Special | CrossIndia Cruises',
        'description' => 'Bengal\'s Only Hilsa-Dedicated Culinary Voyage. Sail through mangrove waterways and feast on Ilish prepared in every traditional Bengali style, deep in the heart of the Sundarbans.',
        'image' => 'https://crossindiacruises.com/1.png'
    ],
    'sunderban-ecovillage-1n2d' => [
        'title' => 'Sundarban Tour 1 Night 2 Days – Eco Village Experience | CrossIndia Cruises',
        'description' => 'An authentic Eco Village experience in the Sundarbans. Stay at Satjelia Island, visit iconic watchtowers, enjoy village walks, country boat rides, and cultural performances.',
        'image' => 'https://crossindiacruises.com/tiger-og.jpg'
    ],
    'little-europe-bengal' => [
        'title' => 'Little Europe in Bengal Tour | CrossIndia Cruises',
        'description' => 'A captivating day trip from Kolkata exploring former French, Dutch, Danish and Portuguese colonies along the Hooghly River. Colonial buildings, churches, terracotta temples and riverfront promenades.',
        'image' => 'https://crossindiacruises.com/little.png'
    ]
];


// Get the request URI and strip query string for clean matching
$full_uri = $_SERVER['REQUEST_URI'];
$uri = strtok($full_uri, '?');  // Remove ?fbclid=... and any other query params

$image = 'https://crossindiacruises.com/crossindiahero.avif';
$title = "CrossIndia Cruises - India's First Verified Cruise Booking Platform";
$description = "CrossIndia Cruises is India's first verified cruise booking platform — connecting travellers to every cruise experience across India's coastline, rivers, and islands.";

// Check if it's an itinerary detail or booking page
if (preg_match('/^\/itinerary\/([a-zA-Z0-9_-]+)/', $uri, $matches) || preg_match('/^\/booking\/([a-zA-Z0-9_-]+)/', $uri, $matches)) {
    $slug = $matches[1];
    if (isset($itineraries[$slug])) {
        $title = $itineraries[$slug]['title'];
        $description = $itineraries[$slug]['description'];
        $image = $itineraries[$slug]['image'];
    }
}

// Hilsa Festival event page
if (preg_match('/^\/event\/9/', $uri)) {
    $title = 'Hilsa Festival, Sundarbans 2026 | CrossIndia Cruises';
    $description = "A celebration of the Sundarbans' most prized catch — where the mighty Ilish meets riverine culture, local cuisine, and the timeless rhythm of the delta.";
    $image = 'https://crossindiacruises.com/1.png';
}

// SailPass register page
if (preg_match('/^\/sailpass\/register/', $uri)) {
    $title = 'SailPass Membership – Join India\'s Premier Cruise Club | CrossIndia Cruises';
    $description = 'Enroll in SailPass and unlock exclusive cruise discounts, priority access, reward points, and curated maritime experiences across India.';
    $image = 'https://crossindiacruises.com/sailpass.png';
}

// SailPass community page
if (preg_match('/^\/sailpass\/community/', $uri)) {
    $title = 'SailPass Community – India\'s Premier Cruise Members Club | CrossIndia Cruises';
    $description = 'Join the SailPass Community — connect with fellow cruise travellers, discover exclusive member events, and explore India\'s waterways together.';
    $image = 'https://crossindiacruises.com/sailpass.png';
}

// SailPass main landing/coming-soon page
if (preg_match('/^\/sailpass\/?$/', $uri)) {
    $title = 'SailPass – India\'s Premier Cruise Club | CrossIndia Cruises';
    $description = 'Unlock exclusive cruise discounts, priority access, reward points, and curated maritime experiences across India.';
    $image = 'https://crossindiacruises.com/sailpass.png';
}

// Blog post: Back to Where It Started, But With a Difference
// Uses strpos as a reliable fallback in addition to regex
if (
    preg_match('/^\/blog\/back-to-where-it-started-but-with-a-difference/', $uri) ||
    strpos($uri, '/blog/back-to-where-it-started-but-with-a-difference') !== false
) {
    $title = 'Back to Where It Started, But With a Difference | CrossIndia Cruises Blog';
    $description = 'Every entrepreneurial journey has defining moments. For us at Crossindia Cruises, restarting the Pirates Party Adventure Boat Tour is one of those moments.';
    $image = 'https://crossindiacruises.com/pirates2.png';
}

// Read the generated index.html
$html = file_get_contents('index.html');

// Replace OG tags — handle both ` />` and `/>` self-closing formats
$html = preg_replace('/<meta property="og:image" content="[^"]+"(\s*\/?>)/', '<meta property="og:image" content="' . $image . '"$1', $html);
$html = preg_replace('/<meta property="og:title" content="[^"]+"(\s*\/?>)/', '<meta property="og:title" content="' . htmlspecialchars($title, ENT_QUOTES) . '"$1', $html);
$html = preg_replace('/<meta property="og:description" content="[^"]+"(\s*\/?>)/', '<meta property="og:description" content="' . htmlspecialchars($description, ENT_QUOTES) . '"$1', $html);

// Also update standard Title and Twitter Card tags
$html = preg_replace('/<title>[^<]+<\/title>/', '<title>' . htmlspecialchars($title, ENT_QUOTES) . '</title>', $html);
$html = preg_replace('/<meta name="title" content="[^"]+"(\s*\/?>)/', '<meta name="title" content="' . htmlspecialchars($title, ENT_QUOTES) . '"$1', $html);
$html = preg_replace('/<meta name="description" content="[^"]+"(\s*\/?>)/', '<meta name="description" content="' . htmlspecialchars($description, ENT_QUOTES) . '"$1', $html);
$html = preg_replace('/<meta name="twitter:image" content="[^"]+"(\s*\/?>)/', '<meta name="twitter:image" content="' . $image . '"$1', $html);
$html = preg_replace('/<meta name="twitter:title" content="[^"]+"(\s*\/?>)/', '<meta name="twitter:title" content="' . htmlspecialchars($title, ENT_QUOTES) . '"$1', $html);
$html = preg_replace('/<meta name="twitter:description" content="[^"]+"(\s*\/?>)/', '<meta name="twitter:description" content="' . htmlspecialchars($description, ENT_QUOTES) . '"$1', $html);

echo $html;
?>
