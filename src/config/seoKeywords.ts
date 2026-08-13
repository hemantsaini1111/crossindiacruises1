/**
 * SEO Keywords Configuration
 * Organized by page category for easy reference and maintenance.
 * Use "meta" (short) for meta keywords to avoid stuffing; "all" kept for internal/search use.
 */

export const ENQUIRY_KEYWORDS = "indian cruises enquiry, indian cruise enquiry, cruise enquiry india, cruise enquiry, indian cruise inquiry, cruise inquiry india, cruise enquiry form, indian cruise booking enquiry, cruise information enquiry, cruise tour enquiry india, cruise enquiry contact, indian cruises inquiry, cruise enquiry number, cruise enquiry email, cruise booking enquiry india, cruise enquiry online, indian cruise enquiry form, cruise enquiry helpline, cruise enquiry support, cruise enquiry service";

export const SEO_KEYWORDS = {
  // Homepage / Landing
  homepage: {
    primary: "cruise booking india, mumbai to goa cruise, goa cruise packages, kerala backwater cruise, andaman cruise, lakshadweep cruise",
    secondary: "river cruise india, ganges river cruise, brahmaputra river cruise, best cruise in india, luxury cruises in india, cruise ship booking in india",
    meta: "cruise booking india, goa cruise packages, kerala backwater cruise, andaman cruise, sundarban cruise, river cruise india, cruise packages india",
    all: `${ENQUIRY_KEYWORDS}, cruise booking india, mumbai to goa cruise, mumbai to goa cruise price, goa cruise packages, kerala backwater cruise, alleppey backwater, andaman cruise, andaman cruise booking, lakshadweep cruise, lakshadweep cruise package, river cruise india, ganges river cruise, brahmaputra river cruise, sundarban cruise, best cruise in india, luxury cruises in india, cheapest cruise in india, cruise ship booking in india, cordelia cruise mumbai to goa, cruise ticket booking, cruise packages india, kochi cruise, chennai cruise, vizag cruise, mumbai cruise port, goa river cruise, mandovi river cruise, alleppey houseboat, kerala houseboat, luxury yacht charter india, romantic cruise, honeymoon cruise`
  },

  // Mumbai to Goa
  mumbaiGoa: {
    primary: "mumbai to goa cruise, mumbai to goa cruise price, mumbai to goa cruise ticket price, cordelia cruise mumbai to goa, goa to mumbai cruise",
    secondary: "mumbai to goa cruise package, mumbai to goa cruise booking, best cruise from mumbai to goa, cheapest cruise from mumbai to goa, 5 star cruise from mumbai to goa",
    all: `${ENQUIRY_KEYWORDS}, mumbai to goa cruise, mumbai to goa cruise price, mumbai to goa cruise ticket price, cordelia cruise mumbai to goa, goa to mumbai cruise, cordelia cruise mumbai to lakshadweep, cordelia cruise mumbai to lakshadweep price, cruise ship mumbai to goa, mumbai to goa cruise package for couple, mumbai to goa cruise ticket booking, cruise trip from mumbai to goa, mumbai to goa cruise package, mumbai to goa cruise cordelia, mumbai to goa cruise package for family, goa to mumbai cruise booking, best cruise from mumbai to goa, mumbai to goa cruise price for couple, 5 star cruise from mumbai to goa, mumbai to goa ship cheapest ticket price, bombay to goa cruise package, bombay to goa cruise tour package, cheapest cruise from mumbai to goa, mumbai to goa cheapest cruise, mumbai to goa cruise cheapest, mumbai to goa cruise cheapest price`
  },

  // Goa
  goa: {
    primary: "goa cruise packages, cruise ship packages in goa, cruise booking in goa, goa cruise booking, best cruise in goa",
    secondary: "goa cruise party package, goa casino cruise packages, goa cruise honeymoon package, 5 star cruise in goa, goa river cruise, mandovi river cruise",
    all: `${ENQUIRY_KEYWORDS}, goa cruise packages, cruise ship packages in goa, cruise booking in goa, goa cruise booking, cruise ride goa, adventure cruise goa, bombay to goa cruise package, bombay to goa cruise tour package, bombay to goa cruise tour packages, cruise from goa to andaman, goa cruise tour packages, goa cruise party package, goa casino cruise packages, goa cruise honeymoon package, goa cruise one night stay price, goa boat party ticket price, yacht goa booking, goa to mumbai cruise, best cruise in goa, famous cruise in goa, best cruise for dinner in goa, goa best cruise, 5 star cruise in goa, goa package with cruise, goa cruise trip price, goa cruise stay packages, goa cruise packages cost`
  },

  // Kerala
  kerala: {
    primary: "kerala backwater cruise, alleppey backwater, alleppey backwater boat ride, alleppey backwaters houseboat, kerala backwaters luxury houseboat",
    secondary: "kochi backwater cruise, houseboat ride in alleppey, kerala river cruise, alleppey houseboat booking, kerala houseboat package",
    all: `${ENQUIRY_KEYWORDS}, kerala backwater cruise, alleppey backwater, alleppey backwater boat ride, alleppey backwater cruise, alleppey backwaters houseboat, backwaters kerala houseboat, backwater tour kochi, boat ride in alleppey, kerala backwaters luxury houseboat, kerala river cruise, kochi backwater cruise, kochi backwater tour, houseboat ride in alleppey, day houseboat in alleppey, kerala boat trip, kerala backwater cruise price, alleppey backwaters houseboat booking, government boat ride in alleppey, houseboat day trip in alleppey, 1 night luxury houseboat in goa, kerala backwaters luxury houseboat`
  },

  // Sundarban (include alternate spellings: sunderban/sundarban for search intent)
  sundarban: {
    primary: "sundarban cruise, sundarban cruises in india, sunderban cruise, cruises in sunderban, sunderban cruises",
    secondary: "sundarban cruise booking, sundarban cruise price, sunderbans luxury cruise, sundarban cruise ship",
    all: `${ENQUIRY_KEYWORDS}, sundarban cruise, sundarban cruises in india, sunderban cruise, cruises in sunderban, sunderban cruises, sunderban cruises india, sundarbans cruise, cruises in sundarban, antara cruise sundarbans, best sundarban cruise, cruise in sundarban, sundarban cruise package, sundarban luxury cruise, sunderbans luxury cruise, sundarban cruise ship, sundarban cruise tour, sundarban cruise price, sundarban cruise irctc, sundarban cruise booking, sunderbans luxury cruise price, sunderbans luxury cruise booking, cruise ship in sundarban, antara cruises sundarbans, sundarban cruise service, sundarban cruise trip, sundarban by cruise, sunderbans luxury cruise cost, mangrove cruise india, sundarban boat tour, sundarban wildlife cruise, sundarban tiger safari cruise`
  },

  // Destinations listing page - "best destinations", "destinations in India"
  destinationsListing: {
    primary: "best destinations in india, cruise destinations india, destinations in india, top cruise destinations india",
    secondary: "best cruise destinations india, cruise destinations to visit, india cruise destinations, popular cruise destinations",
    all: `${ENQUIRY_KEYWORDS}, best destinations in india, cruise destinations india, destinations in india, top cruise destinations india, best cruise destinations india, india cruise destinations, popular cruise destinations, cruise destinations to visit, where to cruise in india, best cruise destinations, top destinations for cruise, river cruise destinations india, coastal cruise destinations india, island cruise destinations, luxury cruise destinations india, family cruise destinations india, honeymoon cruise destinations, adventure cruise destinations`
  },

  // Itineraries listing page
  itinerariesListing: {
    primary: "cruise itineraries india, cruise packages india, cruise tours india, cruise schedules india",
    secondary: "best cruise itineraries, cruise trip plans, cruise day by day schedule",
    all: `${ENQUIRY_KEYWORDS}, cruise itineraries india, cruise packages india, cruise tours india, cruise schedules india, cruise itineraries, cruise trip plans, cruise day by day schedule, cruise route itinerary, cruise tour itinerary, detailed cruise itinerary, cruise plans india, book cruise itinerary, cruise package booking`
  },

  // Events page - targets "best cruise events", "cruise events india", "cruise festivals"
  eventsListing: {
    primary: "cruise events india, best cruise events india, cruise festivals india, cruise events in india, cruise celebrations",
    secondary: "cruise activities india, cruise cultural events, river cruise events, cruise festivals",
    all: `${ENQUIRY_KEYWORDS}, cruise events india, best cruise events india, cruise festivals india, cruise events in india, cruise celebrations, river cruise events, cruise activities india, cruise cultural events, cruise entertainment, cruise parties india, cruise bollywood nights, mumbai to goa cruise events, goa cruise party, kerala backwater festivals, kochi cruise events, nehru trophy boat race, gangasagar mela, island tourism festival andaman, brahmaputra kite festival, ganges river events, sundarban cruise events, andaman cruise events, lakshadweep cruise events, cruise cultural programs, cruise live music, india boat marine show, kochi muziris biennale, aranmula vallamkali, cruise special experiences`
  },

  // Andaman
  andaman: {
    primary: "andaman cruise, andaman cruise booking, andaman cruise packages, cruise ship to andaman, port blair to havelock cruise",
    secondary: "cruise to andaman and nicobar islands, andaman and nicobar cruise packages, cruise from chennai to port blair, luxury cruise to andaman",
    all: `${ENQUIRY_KEYWORDS}, andaman cruise, andaman cruise booking, andaman cruise packages, port blair to havelock cruise, cruise ship to andaman, andaman ship ticket, andaman islands cruise, andaman nicobar cruise, cruise to andaman and nicobar islands, andaman and nicobar cruise packages, andaman nicobar cruise package, andaman tour package by cruise, andaman by ship, book ship to andaman, cruise for andaman, cruise to port blair, port blair to havelock cruise booking, india to andaman cruise, luxury cruise to andaman, cruise from chennai to port blair, port blair cruise packages, cruise trip to andaman, cruise to andaman booking, andaman and nicobar cruise`
  },

  // River Cruise
  riverCruise: {
    primary: "river cruise india, ganges river cruise, brahmaputra river cruise, india river cruise, ganga cruise",
    secondary: "ganges river cruise prices, varanasi cruise, uniworld ganges river cruise, pandaw cruises india, luxury river cruises in india",
    all: `${ENQUIRY_KEYWORDS}, river cruise india, india cruise, ganges river cruise, brahmaputra river cruise, india river cruise, ganga cruise, ganga river cruise, brahmaputra cruise, ganges river cruise prices, varanasi cruise, uniworld ganges river cruise, ganges cruise kolkata to varanasi, ganges cruises, river cruise india ganges, pandaw cruises india, star cruise india, river cruises india luxury, alaknanda river cruise varanasi, luxury river cruises in india, best river cruise in india, viking cruises passage to india, india river cruises ganges voyager ii, ganga cruise cost`
  },

  // Lakshadweep
  lakshadweep: {
    primary: "lakshadweep cruise, lakshadweep cruise package, lakshadweep cruise price, lakshadweep cruise booking, lakshadweep cruise from mumbai",
    secondary: "mumbai to lakshadweep cruise, kochi to lakshadweep cruise, lakshadweep cruise ship, lakshadweep cruise tour, lakshadweep cruise itinerary",
    all: `${ENQUIRY_KEYWORDS}, lakshadweep cruise, lakshadweep cruise package, lakshadweep cruise price, lakshadweep cruise booking, lakshadweep ship booking, lakshadweep cruise from mumbai, lakshadweep cruise from kochi, lakshadweep island cruise, lakshadweep passenger ship booking, mumbai to lakshadweep cruise, kochi to lakshadweep cruise, lakshadweep cruise ship, lakshadweep cruise tour, lakshadweep cruise itinerary, lakshadweep cruise cost, lakshadweep cruise ship ticket, lakshadweep cruise online booking, lakshadweep cruise schedule, lakshadweep cruise from goa, lakshadweep cruise honeymoon package, agatti island cruise, bangaram island cruise, lakshadweep ship ticket, m.v. kavaratti cruise, m.v. lagoons cruise, m.v. coral cruise, lakshadweep cruise permit, lakshadweep cruise package from mumbai, lakshadweep cruise package from kochi, lakshadweep cruise 2026, lakshadweep cruise availability`
  },

  // Cruise Ports
  ports: {
    kochi: `${ENQUIRY_KEYWORDS}, kochi cruise, kochi cruise booking, kochi cruise port, kochi cruise terminal, kochi cruise ship, cruise from kochi, kochi to lakshadweep cruise, kochi to mumbai cruise, kochi to goa cruise, kochi cruise package, kochi cruise terminal willingdon island, kochi international cruise terminal, kochi cruise ship schedule, kochi cruise ship arrival, kochi cruise terminal facilities, kochi cruise parking, kochi cruise check in, kochi cruise departure, kochi to maldives cruise, kochi cruise day trips, kochi harbor cruise, kochi marine drive cruise, kochi sunset cruise, kochi dinner cruise, kochi backwater cruise, kochi port cruise ship, kochi cruise terminal address, kochi cruise terminal contact number, kochi cruise booking online, kochi cruise packages price, kochi cruise season`,
    chennai: `${ENQUIRY_KEYWORDS}, chennai cruise, chennai cruise booking, chennai cruise port, chennai cruise terminal, chennai to andaman cruise, chennai to port blair cruise, chennai cruise ship, cruise from chennai, chennai cruise package, chennai international cruise terminal, chennai cruise terminal royapuram, chennai cruise ship schedule, chennai cruise arrival, chennai cruise departure, chennai to colombo cruise, chennai to male cruise, chennai to singapore cruise, chennai cruise terminal address, chennai cruise terminal contact, chennai cruise booking online, chennai cruise packages, chennai day cruise, chennai harbor cruise, chennai port cruise ship, chennai cruise terminal facilities, chennai cruise parking, chennai cruise check in, chennai cruise season, chennai cruise 2026, chennai to vizag cruise, chennai to kochi cruise`,
    vizag: `${ENQUIRY_KEYWORDS}, vizag cruise, vizag cruise booking, vizag cruise ship, vizag cruise terminal, vizag to andaman cruise, vizag cruise package, vizag cruise port, vizag cruise ticket booking, vizag cruise online booking, vizag cruise ship ticket, vizag to port blair cruise, vizag cruise terminal gangavaram, vizag cruise schedule, vizag cruise arrival, vizag cruise departure, vizag harbor cruise, vizag dolphin cruise, vizag sunset cruise, vizag dinner cruise, vizag backwater cruise, vizag to goa cruise, vizag to chennai cruise, vizag cruise terminal facilities, vizag cruise parking, vizag cruise check in, vizag cruise season, vizag cruise 2026, vizag cruise packages price, vizag cruise booking contact, vizag cruise ship schedule`,
    mumbai: `${ENQUIRY_KEYWORDS}, mumbai cruise, mumbai cruise booking, mumbai cruise port, mumbai cruise terminal, mumbai international cruise terminal, mumbai cruise ship, cruise from mumbai, mumbai cruise package, mumbai cruise terminal ballard estate, mumbai cruise terminal green gate, mumbai cruise terminal address, mumbai cruise terminal contact, mumbai cruise ship schedule, mumbai cruise arrival, mumbai cruise departure, mumbai to maldives cruise, mumbai to sri lanka cruise, mumbai to dubai cruise, mumbai harbor cruise, mumbai sunset cruise, mumbai dinner cruise, mumbai luxury cruise, mumbai cruise terminal facilities, mumbai cruise parking, mumbai cruise check in, mumbai cruise season, mumbai cruise 2026, mumbai to lakshadweep cruise, mumbai to andaman cruise, mumbai cruise packages price, mumbai cruise online booking, mumbai cruise terminal nearest railway station, mumbai cruise terminal metro`
  },

  // Goa River Cruises (Mandovi/Chapora)
  goaRiverCruises: {
    all: `${ENQUIRY_KEYWORDS}, mandovi river cruise, mandovi river cruise goa, mandovi river cruise price, mandovi river cruise booking, mandovi river cruise timings, mandovi river cruise sunset, mandovi river cruise dinner, mandovi river cruise panjim, mandovi river cruise casino, mandovi river cruise party, mandovi river cruise couple, mandovi river cruise family, mandovi river cruise online booking, mandovi river cruise ticket, mandovi river cruise cost, mandovi river cruise duration, mandovi river cruise route, mandovi river cruise review, chapora river cruise, chapora river cruise goa, chapora river cruise price, siolim river cruise, backwater cruise goa, goa river cruise, goa river cruise price, goa river cruise booking, goa backwater tour, goa houseboat cruise, goa backwater cruise, goa mangrove cruise, goa bird watching cruise, goa dolphin cruise, goa fishing cruise, goa private yacht cruise, goa luxury yacht booking, goa catamaran cruise`
  },

  // Kerala Houseboats (Alleppey/Kumarakom)
  keralaHouseboats: {
    all: `${ENQUIRY_KEYWORDS}, alleppey houseboat, alleppey houseboat booking, alleppey houseboat price, alleppey houseboat package, alleppey houseboat rates, alleppey houseboat one night, alleppey houseboat day trip, alleppey houseboat luxury, alleppey houseboat cheap, alleppey houseboat online booking, alleppey houseboat contact, alleppey houseboat review, alleppey houseboat honeymoon package, alleppey houseboat family package, alleppey houseboat 1 bedroom, alleppey houseboat 2 bedroom, alleppey houseboat 3 bedroom, alleppey houseboat 4 bedroom, alleppey houseboat with pool, alleppey houseboat with ac, kumarakom houseboat, kumarakom houseboat booking, kumarakom houseboat price, kumarakom houseboat package, kumarakom houseboat rates, kumarakom houseboat luxury, kumarakom houseboat cheap, kumarakom houseboat online booking, kottayam houseboat, alappuzha houseboat, vembanad lake houseboat, ashtamudi lake houseboat, kollam houseboat, poovar houseboat, kerala houseboat package 2 days 1 night, kerala houseboat package 3 days 2 night, kerala houseboat honeymoon package, kerala houseboat family package, kerala premium houseboat, kerala deluxe houseboat, kerala budget houseboat`
  },

  // Brahmaputra River Cruise (Assam)
  brahmaputraRiverCruise: {
    all: `${ENQUIRY_KEYWORDS}, brahmaputra river cruise assam, brahmaputra river cruise guwahati, brahmaputra river cruise kaziranga, brahmaputra river cruise price, brahmaputra river cruise booking, brahmaputra river cruise itinerary, brahmaputra river cruise 2026, brahmaputra river cruise cost, brahmaputra river cruise package, brahmaputra river cruise mv mahabaahu, brahmaputra river cruise antara, brahmaputra river cruise uniworld, brahmaputra river cruise pandaw, brahmaputra river cruise luxury, brahmaputra river cruise budget, brahmaputra river cruise dibrugarh, brahmaputra river cruise jorhat, brahmaputra river cruise neamati, brahmaputra river cruise majuli, brahmaputra river cruise sivasagar, brahmaputra river cruise tezpur, brahmaputra river cruise silghat, brahmaputra river cruise wildlife, brahmaputra river cruise dolphin, brahmaputra river cruise bird watching, brahmaputra river cruise photography, brahmaputra river cruise best time, brahmaputra river cruise season, brahmaputra river cruise contact, brahmaputra river cruise review`
  },

  // Ganges River Cruise (Varanasi/Kolkata)
  gangesRiverCruise: {
    all: `${ENQUIRY_KEYWORDS}, ganges river cruise varanasi, ganges river cruise kolkata, ganges river cruise patna, ganges river cruise price, ganges river cruise booking, ganges river cruise itinerary, ganges river cruise 2026, ganges river cruise cost, ganges river cruise package, ganges river cruise uniworld, ganges river cruise pandaw, ganges river cruise antara, ganges river cruise luxury, ganges river cruise budget, ganges river cruise from varanasi to kolkata, ganges river cruise kolkata to varanasi, ganges river cruise farakka, ganges river cruise murshidabad, ganges river cruise mayapur, ganges river cruise kalna, ganges river cruise matiari, ganges river cruise baranagar, ganges river cruise chandannagar, ganges river cruise serampore, ganges river cruise bandel, ganges river cruise hooghly, ganges river cruise sunderbans, ganga aarti cruise varanasi, varanasi evening cruise, varanasi morning cruise, varanasi boat ride, varanasi boat booking, varanasi boat price, varanasi boat tour, alaknanda cruise varanasi, ganga cruise varanasi, ganga river cruise varanasi`
  },

  // Luxury Yacht Charter India
  luxuryYachtCharter: {
    all: `${ENQUIRY_KEYWORDS}, luxury yacht charter india, luxury yacht charter mumbai, luxury yacht charter goa, luxury yacht charter kochi, luxury yacht charter chennai, luxury yacht charter andaman, luxury yacht charter lakshadweep, private yacht charter india, private yacht charter mumbai, private yacht charter goa, private yacht booking, private yacht rental india, private yacht hire mumbai, private yacht hire goa, luxury yacht rental, luxury yacht booking, luxury yacht price india, luxury yacht party, luxury yacht dinner, luxury yacht wedding, luxury yacht corporate event, luxury yacht birthday party, luxury yacht anniversary, luxury yacht proposal, luxury yacht photoshoot, superyacht charter india, mega yacht charter india, sailing yacht charter india, catamaran charter india, yacht charter kerala, yacht charter andaman, yacht charter lakshadweep, yacht charter mumbai to goa, yacht charter goa to mumbai, yacht day trip, yacht overnight stay, yacht weekend getaway, yacht cruise party`
  },

  // Cruise Packages by Duration
  cruisePackagesByDuration: {
    all: `${ENQUIRY_KEYWORDS}, day cruise, half day cruise, full day cruise, sunset cruise, dinner cruise, lunch cruise, breakfast cruise, overnight cruise, 2 day cruise, 3 day cruise, 4 day cruise, 5 day cruise, 7 day cruise, 10 day cruise, 14 day cruise, weekend cruise, weekday cruise, monsoon cruise, winter cruise, summer cruise, festival cruise, new year cruise, christmas cruise, diwali cruise, holi cruise, valentine day cruise, anniversary cruise, birthday cruise, honeymoon cruise, family cruise, couple cruise, group cruise, corporate cruise, team building cruise, conference cruise, wedding cruise, pre wedding cruise, post wedding cruise, bachelor party cruise, bachelorette party cruise, reunion cruise, alumni cruise, senior citizen cruise, student cruise, adventure cruise, leisure cruise, pilgrimage cruise, ayurveda cruise, wellness cruise, spa cruise, yoga cruise, meditation cruise`
  },

  // Cruise Types & Themes
  cruiseTypesThemes: {
    all: `${ENQUIRY_KEYWORDS}, casino cruise, party cruise, music cruise, dance cruise, entertainment cruise, live band cruise, dj cruise, bollywood cruise, karaoke cruise, comedy cruise, magic show cruise, cultural cruise, heritage cruise, historical cruise, wildlife cruise, bird watching cruise, dolphin watching cruise, whale watching cruise, turtle watching cruise, crocodile cruise, tiger cruise, elephant cruise, safari cruise, jungle cruise, mangrove cruise, coral reef cruise, snorkeling cruise, scuba diving cruise, fishing cruise, angling cruise, water sports cruise, kayaking cruise, canoeing cruise, paddle boarding cruise, jet ski cruise, banana boat cruise, bumper ride cruise, parasailing cruise, cruise with watersports, adventure sports cruise, trekking cruise, cycling cruise, village tour cruise, farm visit cruise, cooking class cruise, wine tasting cruise, beer cruise, cocktail cruise, mocktail cruise, high tea cruise, brunch cruise`
  },

  // Cruise Companies & Operators
  cruiseCompaniesOperators: {
    all: `${ENQUIRY_KEYWORDS}, cordelia cruises, cordelia cruises booking, cordelia cruises price, cordelia cruises schedule, cordelia cruises review, cordelia cruises empress, cordelia cruises mumbai to goa, cordelia cruises mumbai to lakshadweep, cordelia cruises chennai, cordelia cruises vizag, cordelia cruises kochi, angriya cruise, angriya cruise booking, angriya cruise price, angriya cruise schedule, angriya cruise mumbai to goa, angriya cruise review, jalesh cruises, jalesh cruises booking, jalesh cruises price, jalesh cruises india, star cruises india, star cruises booking, costa cruises india, costa cruises booking, royal caribbean india, royal caribbean cruise booking, norwegian cruise line india, msc cruises india, celebrity cruises india, princess cruises india, holland america india, cunard india, seabourn india, regent seven seas india, oceania cruises india, silversea india, azamara india, viking cruises india, viking ocean cruises india, pandaw cruises india, pandaw river cruise booking, antara cruises india, antara luxury river cruises, uniworld india, uniworld river cruise booking, g adventures india, intrepid travel india, adventure cruise india`
  },

  // Cruise Booking & Travel Terms
  cruiseBookingTravelTerms: {
    all: `${ENQUIRY_KEYWORDS}, cruise ticket booking, cruise ticket price, cruise ticket online, cruise ticket confirmation, cruise pnr, cruise booking confirmation, cruise booking cancellation, cruise booking modification, cruise booking refund, cruise booking discount, cruise booking offer, cruise booking deal, cruise package deal, cruise last minute deal, cruise early bird offer, cruise group booking, cruise group discount, cruise corporate booking, cruise bulk booking, cruise charter booking, cruise cabin booking, cruise suite booking, cruise balcony cabin, cruise ocean view cabin, cruise interior cabin, cruise deck plan, cruise cabin selection, cruise dining option, cruise meal plan, cruise all inclusive, cruise full board, cruise half board, cruise drinks package, cruise beverage package, cruise wifi package, cruise shore excursion, cruise port tour, cruise city tour, cruise transfer, cruise parking, cruise insurance, cruise travel insurance, cruise visa assistance, cruise passport requirement, cruise id proof, cruise baggage allowance, cruise check in time, cruise boarding time, cruise departure time, cruise arrival time, cruise itinerary, cruise schedule, cruise route, cruise map, cruise guide, cruise review, cruise rating, cruise testimonial, cruise feedback, cruise complaint, cruise customer care, cruise helpline, cruise contact number, cruise email, cruise website, cruise app, cruise mobile booking`
  },

  // Luxury/Best/Cheapest
  luxury: {
    primary: "best cruise in india, best cruise in goa, luxury cruises in india, luxury cruise in india price, best cruise packages in india",
    secondary: "best luxury cruise in india, luxury dinner cruise in goa, best cruise dinner in goa, 5 star cruise from mumbai to goa, 5 star cruise in goa",
    all: `${ENQUIRY_KEYWORDS}, best cruise in india, best cruise in goa, luxury cruises in india, luxury cruise in india price, luxury dinner cruise in goa, best cruise dinner in goa, luxury cruise india, best cruise in goa for family, best cruise trip in india, cheapest cruise in india, cheapest cruise from mumbai to goa, cheapest cruise packages in india, cruise trip price in india, cruise ship booking in india, best international cruise trip from india, best cruise in panjim, best cruise from mumbai to goa, best cruise packages in india, best luxury cruise in india, best ganges river cruise, best cruise tour in india, best cruise experience in india, best cruise dinner in mumbai, 5 star cruise from mumbai to goa, 5 star cruise in goa, luxury cruise from chennai to andaman, luxury cruise from mumbai, luxury cruise in goa, luxury cruise from chennai, luxury cruise in kerala, luxury river cruises in india, luxury cruise from kolkata to andaman, kerala backwaters luxury houseboat, 1 night luxury houseboat in goa, silversea india, oceania cruises india, luxury cruise from kochi`
  },

  // Booking
  booking: {
    primary: "cruise booking india, goa cruise booking, cruise booking in goa, cruise booking in india, mumbai to goa cruise booking",
    secondary: "cruise ship booking in india, cruise ticket booking, cruise ticket price, cruise ticket online, cordelia cruise booking",
    all: `${ENQUIRY_KEYWORDS}, cruise booking india, goa cruise booking, cruise booking in goa, cruise booking in india, mumbai to goa cruise booking, cordelia cruise chennai booking, mumbai cruise booking, goa to mumbai cruise booking, kochi cruise booking, cruise ship booking in india, cruise ride goa, yacht goa booking, cordelia cruise vizag booking online, vizag cruise ship ticket booking online, vizag cruise ship booking, cordelia cruise booking mumbai to goa, cordelia cruise mumbai to goa booking, cruise tour packages from india, varanasi cruise, book cordelia cruise, cruise ticket booking, cruise ticket price, cruise ticket online, cruise ticket confirmation, cruise pnr, cruise booking confirmation, cruise booking cancellation, cruise booking modification, cruise booking refund, cruise booking discount, cruise booking offer, cruise booking deal`
  },

  // Romantic/Honeymoon
  romantic: {
    primary: "romantic cruise, romantic cruise ships, romantic boat dinner, romantic dinner cruise, best couples cruises",
    secondary: "mumbai to goa cruise package for couple, goa cruise honeymoon package, romantic getaway cruise, anniversary cruises couples",
    all: `${ENQUIRY_KEYWORDS}, romantic cruise, romantic cruise ships, romantic boat dinner, romantic dinner cruise, best couples cruises, mumbai to goa cruise package for couple, mumbai to goa cruise price for couple, romantic getaway cruise, romantic couple cruises, dinner date on boat, romantic boat cruise, anniversary cruises couples, goa cruise honeymoon package, goa honeymoon packages with cruise`
  },

  // Companies
  companies: {
    primary: "cordelia cruises, cordelia cruises booking, cordelia cruises price, angriya cruise, jalesh cruises",
    secondary: "star cruises india, pandaw cruises india, antara cruises india, uniworld india, viking cruises india",
    all: `${ENQUIRY_KEYWORDS}, cordelia cruises, cordelia cruises booking, cordelia cruises price, cordelia cruises schedule, cordelia cruises review, cordelia cruises empress, cordelia cruises mumbai to goa, cordelia cruises mumbai to lakshadweep, angriya cruise, angriya cruise booking, angriya cruise price, jalesh cruises, star cruises india, pandaw cruises india, antara cruises india, uniworld india, viking cruises india`
  }
};

/**
 * Get SEO keywords for a specific page type.
 * For meta tags use useMeta=true (short list); for internal use useAll=true.
 */
export const getSEOKeywords = (pageType: keyof typeof SEO_KEYWORDS, useAll: boolean = false, useMeta: boolean = false): string => {
  const keywords = SEO_KEYWORDS[pageType];
  if (!keywords) return SEO_KEYWORDS.homepage.primary;
  if (useMeta && 'meta' in keywords) return (keywords as { meta?: string }).meta || keywords.primary;
  if (useAll && 'all' in keywords) return keywords.all;
  if ('primary' in keywords) return keywords.primary;
  return '';
};

/**
 * Map itinerary ID to destination-specific SEO keywords (e.g. sunderban-1n2d -> Sundarban keywords)
 * Used for page-specific SEO so "sundarban cruises in india" ranks the Sundarban itinerary page
 */
export const getItineraryDestinationKeywords = (itineraryId: string): string => {
  const id = (itineraryId || '').toLowerCase();
  if (id.includes('sunderban') || id.includes('sundarban')) return SEO_KEYWORDS.sundarban.all;
  if (id.includes('andaman')) return SEO_KEYWORDS.andaman.all;
  if (id.includes('kerala') || id.includes('alleppey')) return SEO_KEYWORDS.kerala.all;
  if (id.includes('goa')) return SEO_KEYWORDS.goa.all;
  if (id.includes('little-europe') || id.includes('serampore') || id.includes('kolkata') || id.includes('bengal')) return SEO_KEYWORDS.gangesRiverCruise.all;
  if (id.includes('brahmaputra') || id.includes('assam')) return SEO_KEYWORDS.brahmaputraRiverCruise.all;
  if (id.includes('ganges') || id.includes('varanasi')) return SEO_KEYWORDS.gangesRiverCruise.all;
  return SEO_KEYWORDS.homepage.all;
};

/** Short meta keywords for itinerary/destination pages (avoids stuffing). */
export const getItineraryMetaKeywords = (itineraryId: string, name: string): string => {
  const id = (itineraryId || '').toLowerCase();
  let base = SEO_KEYWORDS.homepage.primary;
  if (id.includes('sunderban') || id.includes('sundarban')) base = SEO_KEYWORDS.sundarban.primary;
  else if (id.includes('andaman')) base = SEO_KEYWORDS.andaman.primary;
  else if (id.includes('kerala') || id.includes('alleppey')) base = SEO_KEYWORDS.kerala.primary;
  else if (id.includes('goa')) base = SEO_KEYWORDS.goa.primary;
  else if (id.includes('serampore') || id.includes('little-europe') || id.includes('bengal')) base = SEO_KEYWORDS.riverCruise.primary;
  return `${name}, ${name} cruise, cruise booking, cruise package, ${base}`;
};

/**
 * Map event (title, location, category) to event-specific SEO keywords
 * So searches like "India Boat Marine Show", "cruise events kochi", "Nehru Trophy Boat Race" rank the right event page
 */
export const getEventKeywords = (event: { title: string; location: string; category: string }): string => {
  const title = (event?.title || '').toLowerCase();
  const location = (event?.location || '').toLowerCase();
  let keywords = SEO_KEYWORDS.eventsListing.all;
  // Location-based: add destination/region keywords
  if (location.includes('kochi') || location.includes('kerala')) {
    keywords += `, ${SEO_KEYWORDS.kerala.primary}, kochi cruise events, kerala cruise events, cruise events kochi, kerala boat events`;
  }
  if (location.includes('andaman') || location.includes('port blair')) {
    keywords += `, ${SEO_KEYWORDS.andaman.primary}, andaman cruise events, port blair events`;
  }
  if (location.includes('gangasagar') || location.includes('sagar island') || location.includes('west bengal')) {
    keywords += `, gangasagar mela, gangasagar cruise, west bengal cruise events, kolkata cruise events`;
  }
  if (location.includes('assam') || location.includes('guwahati') || location.includes('brahmaputra')) {
    keywords += `, brahmaputra cruise events, guwahati cruise events, assam cruise events, brahmaputra river cruise guwahati`;
  }
  if (location.includes('delhi') || location.includes('mathura') || location.includes('agra') || location.includes('yamuna')) {
    keywords += `, yamuna river cruise, yamuna pushkaram, delhi cruise events, mathura cruise`;
  }
  // Event-title specific keywords for direct search
  if (title.includes('boat') && title.includes('marine')) keywords += `, india boat marine show, india boat show, marine show kochi, boat show india`;
  if (title.includes('muziris') || title.includes('biennale')) keywords += `, kochi muziris biennale, biennale kochi, kochi art festival`;
  if (title.includes('nehru trophy') || title.includes('boat race')) keywords += `, nehru trophy boat race, alleppey boat race, kerala boat race`;
  if (title.includes('gangasagar')) keywords += `, gangasagar mela, gangasagar mela 2026, gangasagar pilgrimage`;
  if (title.includes('island tourism')) keywords += `, island tourism festival, andaman island festival, port blair festival`;
  if (title.includes('kite') || title.includes('jeevan')) keywords += `, brahmaputra kite festival, jeevan kite festival, guwahati kite festival`;
  if (title.includes('aranmula') || title.includes('vallamkali')) keywords += `, aranmula vallamkali, aranmula boat race, kerala snake boat race`;
  return keywords;
};

/**
 * Map destination name to destination-specific SEO keywords
 */
export const getDestinationKeywords = (destinationName: string): string => {
  const name = (destinationName || '').toLowerCase();
  const destMap: Record<string, string> = {
    'varanasi': SEO_KEYWORDS.gangesRiverCruise.all,
    'kolkata': `${SEO_KEYWORDS.gangesRiverCruise.all}, ${SEO_KEYWORDS.sundarban.primary}`,
    'assam': SEO_KEYWORDS.brahmaputraRiverCruise.all,
    'kerala': SEO_KEYWORDS.kerala.all,
    'andaman islands': SEO_KEYWORDS.andaman.all,
    'goa': SEO_KEYWORDS.goa.all,
    'mumbai': SEO_KEYWORDS.mumbaiGoa.all,
    'maharashtra': SEO_KEYWORDS.mumbaiGoa.all,
    'tamil nadu': SEO_KEYWORDS.ports.chennai,
    'karnataka': SEO_KEYWORDS.ports.kochi,
    'odisha': SEO_KEYWORDS.ports.vizag,
    'andhra pradesh': SEO_KEYWORDS.ports.vizag,
    'madhya pradesh': SEO_KEYWORDS.riverCruise.all,
    'himachal': SEO_KEYWORDS.riverCruise.all,
    'uttarakhand': SEO_KEYWORDS.riverCruise.all,
  };
  return destMap[name] || SEO_KEYWORDS.homepage.all;
};

/** Short meta keywords for destination pages. */
export const getDestinationMetaKeywords = (destinationName: string): string => {
  const name = (destinationName || '').toLowerCase();
  const primaryMap: Record<string, string> = {
    'varanasi': SEO_KEYWORDS.riverCruise.primary,
    'kolkata': SEO_KEYWORDS.sundarban.primary,
    'assam': SEO_KEYWORDS.riverCruise.primary,
    'kerala': SEO_KEYWORDS.kerala.primary,
    'andaman islands': SEO_KEYWORDS.andaman.primary,
    'goa': SEO_KEYWORDS.goa.primary,
    'mumbai': SEO_KEYWORDS.mumbaiGoa.primary,
    'maharashtra': SEO_KEYWORDS.mumbaiGoa.primary,
  };
  const base = primaryMap[name] || SEO_KEYWORDS.homepage.primary;
  return `${destinationName}, ${destinationName} cruise, cruise destination, cruise booking, ${base}`;
};
