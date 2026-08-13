export interface ItineraryReviewRow {
    id: string;
    itinerary_slug: string;
    itinerary_name: string;
    user_id: string;
    traveler_name: string;
    overall_rating: number;
    experience_rating: number;
    service_rating: number;
    cleanliness_rating: number;
    value_rating: number;
    review_text: string;
    image_urls: string[] | null;
    is_approved: boolean;
    created_at: string;
    updated_at: string;
}

export interface ItineraryReview {
    id: string;
    itinerarySlug: string;
    itineraryName: string;
    userId: string;
    travelerName: string;
    overallRating: number;
    experienceRating: number;
    serviceRating: number;
    cleanlinessRating: number;
    valueRating: number;
    reviewText: string;
    imageUrls: string[];
    isApproved: boolean;
    createdAt: string;
    updatedAt: string;
}

/** Aggregated approved reviews for an itinerary (public display). */
export interface ItineraryRatingSummary {
    averageRating: number;
    reviewCount: number;
}

export interface CreateItineraryReviewInput {
    itinerarySlug: string;
    itineraryName: string;
    travelerName: string;
    overallRating: number;
    experienceRating: number;
    serviceRating: number;
    cleanlinessRating: number;
    valueRating: number;
    reviewText: string;
    imageUrls?: string[];
}
