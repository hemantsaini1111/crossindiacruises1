import { Helmet } from 'react-helmet-async';

/** Schema.org-style object for structured data (LD+JSON). Mutable for adding offers/rating. */
type SchemaOrgObject = Record<string, unknown> & {
  '@type'?: string;
  offers?: unknown[] | unknown;
  aggregateRating?: unknown;
  foundingDate?: string;
  numberOfEmployees?: string;
  award?: string[];
};

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  author?: string;
  publishedTime?: string;
  modifiedTime?: string;
  structuredData?: object;
  breadcrumbs?: Array<{ name: string; url: string }>;
  faqs?: Array<{ question: string; answer: string }>;
  rating?: { value: number; count: number };
  priceRange?: string;
  availability?: string;
  geoLocation?: { latitude: number; longitude: number };
  items?: Array<{ name: string; url?: string; image?: string; description?: string }>; // For ItemList schema
  isCollectionPage?: boolean; // For CollectionPage schema
  mainEntity?: object; // For WebPage mainEntity
  alternateLanguages?: Array<{ lang: string; url: string }>; // For hreflang
  offer?: { // For Product/Offer schema
    price?: string;
    priceCurrency?: string;
    availability?: string;
    url?: string;
    validFrom?: string;
    validThrough?: string;
  };
  service?: { // For Service schema
    serviceType?: string;
    areaServed?: string;
    provider?: string;
  };
  video?: { // For VideoObject schema
    name?: string;
    description?: string;
    thumbnailUrl?: string;
    uploadDate?: string;
    duration?: string;
    contentUrl?: string;
    embedUrl?: string;
  };
  howTo?: Array<{ // For HowTo schema
    name: string;
    text: string;
    image?: string;
  }>;
  reviews?: Array<{ // For Review schema
    author: string;
    rating: number;
    reviewBody: string;
    datePublished?: string;
  }>;
  images?: Array<{ // For ImageObject/Carousel
    url: string;
    caption?: string;
    name?: string;
  }>;
  aggregateOffer?: { // For multiple price points
    lowPrice?: string;
    highPrice?: string;
    priceCurrency?: string;
    offerCount?: number;
  };
  person?: { // For Person schema (authors, team)
    name: string;
    jobTitle?: string;
    image?: string;
    sameAs?: string[];
  };
  organization?: { // Enhanced Organization
    foundingDate?: string;
    numberOfEmployees?: string;
    awards?: string[];
  };
  /** Set to true on not-found/error pages to avoid Soft 404 in Search Console */
  noindex?: boolean;
}

const SEO: React.FC<SEOProps> = ({
  title = 'CrossIndia Cruises - India\'s First Verified Cruise Booking Platform',
  description = 'CrossIndia Cruises is India\'s first verified cruise booking platform — connecting travellers to every cruise experience across India\'s coastline, rivers, and islands.',
  keywords = 'cruise booking india, mumbai to goa cruise, goa cruise packages, kerala backwater cruise, andaman cruise, lakshadweep cruise, river cruise india, ganges river cruise, brahmaputra river cruise, best cruise in india, luxury cruises in india, cruise ship booking in india',
  image = 'https://crossindiacruises.com/crossindiahero.avif',
  url = 'https://crossindiacruises.com',
  type = 'website',
  author,
  publishedTime,
  modifiedTime,
  structuredData,
  breadcrumbs,
  faqs,
  rating,
  priceRange,
  availability,
  geoLocation,
  items,
  isCollectionPage,
  mainEntity,
  alternateLanguages,
  offer,
  service,
  video,
  howTo,
  reviews,
  images,
  aggregateOffer,
  person,
  organization,
  noindex = false,
}) => {
  const fullTitle = title.includes('CrossIndia Cruises') || title.includes('Crossindia Cruises')
    ? title
    : `${title} | CrossIndia Cruises`;

  // Normalize canonical URL to fix "Duplicate without user-selected canonical" in Search Console:
  // - Single preferred origin (https, no www)
  // - No trailing slash (except homepage)
  // - Strip tracking query params so ?utm_* etc. don't create duplicate canonicals
  const CANONICAL_ORIGIN = 'https://crossindiacruises.com';
  const TRACKING_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'msclkid'];
  const rawFullUrl = url.startsWith('http') ? url : `${CANONICAL_ORIGIN}${url.startsWith('/') ? url : `/${url}`}`;
  let fullUrl: string;
  try {
    const parsed = new URL(rawFullUrl);
    parsed.protocol = 'https:';
    parsed.hostname = parsed.hostname?.replace(/^www\./i, '') || 'crossindiacruises.com';
    TRACKING_PARAMS.forEach(p => parsed.searchParams.delete(p));
    let path = parsed.pathname.replace(/\/+/g, '/');
    if (path.length > 1 && path.endsWith('/')) path = path.slice(0, -1);
    parsed.pathname = path;
    parsed.search = parsed.searchParams.toString();
    parsed.hash = '';
    fullUrl = parsed.origin === CANONICAL_ORIGIN
      ? parsed.toString()
      : `${CANONICAL_ORIGIN}${path}${parsed.search ? `?${parsed.search}` : ''}`;
  } catch {
    fullUrl = rawFullUrl;
  }
  const fullImage = image.startsWith('http') ? image : `https://crossindiacruises.com${image}`;

  // Default structured data for Organization
  const defaultStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'TravelAgency',
    name: 'CrossIndia Cruises',
    url: 'https://crossindiacruises.com',
    logo: 'https://crossindiacruises.com/logo.png',
    description: 'CrossIndia Cruises is India\'s first verified cruise booking platform connecting travellers to cruise experiences across India\'s coastline, rivers, and islands.',
    sameAs: [
      'https://www.instagram.com/crossindia_cruises/',
      'https://www.facebook.com/crossindia/',
      'https://x.com/Crossindia1',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'Customer Service',
      email: 'info@crossindiacruises.com',
    },
    areaServed: {
      '@type': 'Country',
      name: 'India'
    },
    serviceType: 'Cruise Booking Platform',
    slogan: 'India\'s First Verified Cruise Booking Platform'
  };

  const finalStructuredData = (structuredData || defaultStructuredData) as SchemaOrgObject;

  // Build structured data array
  const structuredDataArray: SchemaOrgObject[] = [finalStructuredData];

  // Add BreadcrumbList schema
  if (breadcrumbs && breadcrumbs.length > 0) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url.startsWith('http') ? crumb.url : `https://crossindiacruises.com${crumb.url}`
      }))
    });
  }

  // Add FAQPage schema
  if (faqs && faqs.length > 0) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer
        }
      }))
    });
  }

  // Add AggregateRating if rating provided
  if (rating && rating.value && rating.count) {
    const ratingData = {
      '@context': 'https://schema.org',
      '@type': 'AggregateRating',
      ratingValue: rating.value,
      reviewCount: rating.count,
      bestRating: 5,
      worstRating: 1
    };
    
    // If structuredData is a TouristTrip or Product, add rating to it
    const structuredDataType = finalStructuredData['@type'];
    if (structuredDataType === 'TouristTrip' || structuredDataType === 'Product') {
      finalStructuredData.aggregateRating = ratingData;
    } else {
      structuredDataArray.push(ratingData);
    }
  }

  // Add ItemList schema for listing pages
  if (items && items.length > 0) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: items.map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.name,
        url: item.url ? (item.url.startsWith('http') ? item.url : `https://crossindiacruises.com${item.url}`) : undefined,
        image: item.image,
        description: item.description
      }))
    });
  }

  // Add CollectionPage schema
  if (isCollectionPage) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'CollectionPage',
      name: title,
      description: description,
      url: fullUrl
    });
  }

  // Add WebPage schema with mainEntity
  const webpageSchema: SchemaOrgObject = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: title,
    description: description,
    url: fullUrl,
    inLanguage: 'en-US',
    isPartOf: {
      '@type': 'WebSite',
      name: 'CrossIndia Cruises',
      url: 'https://crossindiacruises.com'
    }
  };

  if (mainEntity) {
    webpageSchema.mainEntity = mainEntity;
  }

  if (breadcrumbs && breadcrumbs.length > 0) {
    webpageSchema.breadcrumb = {
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbs.map((crumb, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: crumb.name,
        item: crumb.url.startsWith('http') ? crumb.url : `https://crossindiacruises.com${crumb.url}`
      }))
    };
  }

  structuredDataArray.push(webpageSchema);

  // Add Product/Offer schema if offer provided
  if (offer && offer.price) {
    const offerSchema: SchemaOrgObject = {
      '@context': 'https://schema.org',
      '@type': 'Offer',
      price: offer.price,
      priceCurrency: offer.priceCurrency || 'INR',
      availability: offer.availability || 'https://schema.org/InStock',
      url: offer.url || fullUrl,
    };
    
    if (offer.validFrom) (offerSchema as Record<string, unknown>).validFrom = offer.validFrom;
    if (offer.validThrough) (offerSchema as Record<string, unknown>).validThrough = offer.validThrough;
    
    // If structuredData is a Product or TouristTrip, add offer to it
    const structuredDataType = finalStructuredData['@type'];
    if (structuredDataType === 'Product' || structuredDataType === 'TouristTrip') {
      if (!finalStructuredData.offers) {
        finalStructuredData.offers = [];
      }
      if (Array.isArray(finalStructuredData.offers)) {
        finalStructuredData.offers.push(offerSchema);
      } else {
        finalStructuredData.offers = [finalStructuredData.offers as SchemaOrgObject, offerSchema];
      }
    } else {
      structuredDataArray.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: title,
        description: description,
        image: fullImage,
        offers: offerSchema
      });
    }
  }

  // Add Service schema if service provided
  if (service) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'Service',
      name: title,
      description: description,
      serviceType: service.serviceType || 'Cruise Booking Service',
      areaServed: service.areaServed || {
        '@type': 'Country',
        name: 'India'
      },
      provider: {
        '@type': 'TravelAgency',
        name: service.provider || 'CrossIndia Cruises',
        url: 'https://crossindiacruises.com'
      }
    });
  }

  // Add VideoObject schema if video provided
  if (video) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'VideoObject',
      name: video.name || title,
      description: video.description || description,
      thumbnailUrl: video.thumbnailUrl || fullImage,
      uploadDate: video.uploadDate || publishedTime,
      duration: video.duration,
      contentUrl: video.contentUrl,
      embedUrl: video.embedUrl
    });
  }

  // Add HowTo schema if howTo provided
  if (howTo && howTo.length > 0) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'HowTo',
      name: `How to ${title}`,
      description: description,
      step: howTo.map((step, index) => ({
        '@type': 'HowToStep',
        position: index + 1,
        name: step.name,
        text: step.text,
        image: step.image || fullImage
      }))
    });
  }

  // Add Review schema if reviews provided
  if (reviews && reviews.length > 0) {
    const reviewSchemas = reviews.map(review => ({
      '@type': 'Review',
      author: {
        '@type': 'Person',
        name: review.author
      },
      reviewRating: {
        '@type': 'Rating',
        ratingValue: review.rating,
        bestRating: 5,
        worstRating: 1
      },
      reviewBody: review.reviewBody,
      datePublished: review.datePublished || publishedTime
    }));

    // Add AggregateRating from reviews
    const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
    const aggregateRating = {
      '@context': 'https://schema.org',
      '@type': 'AggregateRating',
      ratingValue: Math.round(avgRating * 10) / 10,
      reviewCount: reviews.length,
      bestRating: 5,
      worstRating: 1
    };

    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: title,
      aggregateRating: aggregateRating,
      review: reviewSchemas
    });
  }

  // Add ImageObject/Carousel schema if images provided
  if (images && images.length > 0) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'ImageGallery',
      name: `${title} - Image Gallery`,
      description: description,
      image: images.map(img => ({
        '@type': 'ImageObject',
        url: img.url.startsWith('http') ? img.url : `https://crossindiacruises.com${img.url}`,
        caption: img.caption || img.name || title,
        name: img.name || title
      }))
    });
  }

  // Add AggregateOffer if multiple price points
  if (aggregateOffer && aggregateOffer.lowPrice) {
    const offerSchema: SchemaOrgObject = {
      '@context': 'https://schema.org',
      '@type': 'AggregateOffer',
      lowPrice: aggregateOffer.lowPrice,
      highPrice: aggregateOffer.highPrice || aggregateOffer.lowPrice,
      priceCurrency: aggregateOffer.priceCurrency || 'INR',
      offerCount: aggregateOffer.offerCount || 1,
      availability: 'https://schema.org/InStock',
      url: fullUrl
    };

    const structuredDataType = finalStructuredData['@type'];
    if (structuredDataType === 'Product' || structuredDataType === 'TouristTrip') {
      finalStructuredData.offers = offerSchema;
    } else {
      structuredDataArray.push({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: title,
        description: description,
        image: fullImage,
        offers: offerSchema
      });
    }
  }

  // Add Person schema if person provided
  if (person) {
    structuredDataArray.push({
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: person.name,
      jobTitle: person.jobTitle,
      image: person.image,
      sameAs: person.sameAs || [],
      worksFor: {
        '@type': 'TravelAgency',
        name: 'CrossIndia Cruises'
      }
    });
  }

  // Enhance Organization schema if organization data provided
  const structuredDataType = finalStructuredData['@type'];
  if (organization && structuredDataType === 'TravelAgency') {
    if (organization.foundingDate) finalStructuredData.foundingDate = organization.foundingDate;
    if (organization.numberOfEmployees) finalStructuredData.numberOfEmployees = organization.numberOfEmployees;
    if (organization.awards) finalStructuredData.award = organization.awards;
  }

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="title" content={fullTitle} />
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="author" content={author || 'CrossIndia Cruises'} />
      <meta name="robots" content={noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'} />
      <meta name="language" content="English" />
      <meta name="revisit-after" content="7 days" />
      <meta name="rating" content="general" />
      <meta name="distribution" content="global" />
      <meta name="coverage" content="worldwide" />
      <link rel="canonical" href={fullUrl} />
      
      {/* Geo Location */}
      {geoLocation && (
        <>
          <meta name="geo.region" content="IN" />
          <meta name="geo.placename" content="India" />
          <meta name="geo.position" content={`${geoLocation.latitude};${geoLocation.longitude}`} />
          <meta name="ICBM" content={`${geoLocation.latitude}, ${geoLocation.longitude}`} />
        </>
      )}

      {/* Price and Availability */}
      {priceRange && <meta name="product:price:amount" content={priceRange} />}
      {availability && <meta name="product:availability" content={availability} />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={title} />
      <meta property="og:site_name" content="CrossIndia Cruises" />
      <meta property="og:locale" content="en_US" />
      <meta property="og:locale:alternate" content="en_IN" />
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
      {author && <meta property="article:author" content={author} />}
      {priceRange && <meta property="product:price:amount" content={priceRange} />}
      {priceRange && <meta property="product:price:currency" content="INR" />}
      {availability && <meta property="product:availability" content={availability} />}

      {/* Twitter */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={fullUrl} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullImage} />
      <meta name="twitter:image:alt" content={title} />
      <meta name="twitter:site" content="@Crossindia1" />
      <meta name="twitter:creator" content="@Crossindia1" />

      {/* LinkedIn */}
      <meta property="og:type" content={type} />
      
      {/* Additional Social Media */}
      <meta name="pinterest" content="nohover" />
      <meta name="pinterest-rich-pin" content="true" />

      {/* Language Alternates (hreflang) */}
      {alternateLanguages && alternateLanguages.map((alt, index) => (
        <link key={index} rel="alternate" hrefLang={alt.lang} href={alt.url.startsWith('http') ? alt.url : `https://crossindiacruises.com${alt.url}`} />
      ))}
      <link rel="alternate" hrefLang="en" href={fullUrl} />
      <link rel="alternate" hrefLang="x-default" href={fullUrl} />

      {/* Additional Meta Tags */}
      <meta name="theme-color" content="#111327" />
      <meta name="msapplication-TileColor" content="#111327" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
      <meta name="apple-mobile-web-app-title" content="CrossIndia Cruises" />
      <meta name="application-name" content="CrossIndia Cruises" />
      <meta name="format-detection" content="telephone=yes" />
      
      {/* Security Headers - X-Frame-Options must be set via HTTP response header, not meta */}
      <meta httpEquiv="X-Content-Type-Options" content="nosniff" />
      <meta httpEquiv="X-XSS-Protection" content="1; mode=block" />
      <meta name="referrer" content="strict-origin-when-cross-origin" />
      
      {/* Additional Performance */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link rel="dns-prefetch" href="https://crossindiacruises.com" />
      <link rel="dns-prefetch" href="https://www.google-analytics.com" />
      <link rel="dns-prefetch" href="https://www.googletagmanager.com" />
      
      {/* Prefetch critical pages */}
      <link rel="prefetch" href="/browse" />
      <link rel="prefetch" href="/all-river-routes" />
      <link rel="prefetch" href="/destinations" />
      <link rel="prefetch" href="/events" />

      {/* Structured Data - Multiple schemas */}
      {structuredDataArray.map((data, index) => (
        <script key={index} type="application/ld+json">
          {JSON.stringify(data)}
        </script>
      ))}
    </Helmet>
  );
};

export default SEO;
