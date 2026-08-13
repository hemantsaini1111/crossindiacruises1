import { supabase } from '../lib/supabase';
import type { SupabaseClient } from '@supabase/supabase-js';
import type {
    CreateItineraryReviewInput,
    ItineraryRatingSummary,
    ItineraryReview,
    ItineraryReviewRow,
} from '../types/review';

function dbRowToReview(row: ItineraryReviewRow): ItineraryReview {
    return {
        id: row.id,
        itinerarySlug: row.itinerary_slug,
        itineraryName: row.itinerary_name,
        userId: row.user_id,
        travelerName: row.traveler_name,
        overallRating: row.overall_rating,
        experienceRating: row.experience_rating,
        serviceRating: row.service_rating,
        cleanlinessRating: row.cleanliness_rating,
        valueRating: row.value_rating,
        reviewText: row.review_text,
        imageUrls: row.image_urls || [],
        isApproved: row.is_approved,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

export const reviewService = {
    async create(input: CreateItineraryReviewInput): Promise<{ data: ItineraryReview | null; error: string | null }> {
        try {
            const { data: authData, error: authError } = await supabase.auth.getUser();
            if (authError || !authData.user) {
                return { data: null, error: 'Please login to submit a review.' };
            }

            const payload = {
                itinerary_slug: input.itinerarySlug,
                itinerary_name: input.itineraryName,
                user_id: authData.user.id,
                traveler_name: input.travelerName,
                overall_rating: input.overallRating,
                experience_rating: input.experienceRating,
                service_rating: input.serviceRating,
                cleanliness_rating: input.cleanlinessRating,
                value_rating: input.valueRating,
                review_text: input.reviewText,
                image_urls: input.imageUrls ?? [],
            };

            const { data, error } = await supabase
                .from('itinerary_reviews')
                .insert(payload)
                .select('*')
                .single();

            if (error) {
                // 23505 = unique violation (already reviewed this itinerary)
                if (error.code === '23505') {
                    return { data: null, error: 'You have already submitted a review for this itinerary.' };
                }
                return { data: null, error: error.message };
            }

            return { data: dbRowToReview(data as ItineraryReviewRow), error: null };
        } catch (err: any) {
            return { data: null, error: err?.message || 'Failed to submit review.' };
        }
    },

    async getAll(client?: SupabaseClient): Promise<{ data: ItineraryReview[]; error: string | null }> {
        try {
            const supabaseClient = client || supabase;
            const { data, error } = await supabaseClient
                .from('itinerary_reviews')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                return { data: [], error: error.message };
            }

            return { data: (data || []).map((row) => dbRowToReview(row as ItineraryReviewRow)), error: null };
        } catch (err: any) {
            return { data: [], error: err?.message || 'Failed to fetch reviews.' };
        }
    },

    async getByItinerarySlug(itinerarySlug: string, client?: SupabaseClient): Promise<{ data: ItineraryReview[]; error: string | null }> {
        try {
            const supabaseClient = client || supabase;
            const { data, error } = await supabaseClient
                .from('itinerary_reviews')
                .select('*')
                .eq('itinerary_slug', itinerarySlug)
                .order('created_at', { ascending: false });

            if (error) {
                return { data: [], error: error.message };
            }

            return { data: (data || []).map((row) => dbRowToReview(row as ItineraryReviewRow)), error: null };
        } catch (err: any) {
            return { data: [], error: err?.message || 'Failed to fetch itinerary reviews.' };
        }
    },

    /** Public list: approved reviews only (explicit filter; matches RLS for guests). */
    async getApprovedReviewsByItinerarySlug(
        itinerarySlug: string,
        client?: SupabaseClient
    ): Promise<{ data: ItineraryReview[]; error: string | null }> {
        try {
            const supabaseClient = client || supabase;
            const s = itinerarySlug.trim();
            if (!s) {
                return { data: [], error: null };
            }

            const dbSlug = s === 'sunderbanspiratesparty' ? 'sunderban-1n2d' : s;

            const { data, error } = await supabaseClient
                .from('itinerary_reviews')
                .select('*')
                .eq('itinerary_slug', s)
                .eq('is_approved', true)
                .order('created_at', { ascending: false });

            if (error) {
                return { data: [], error: error.message };
            }

            let reviews = (data || []).map((row) => dbRowToReview(row as ItineraryReviewRow));

            if (s === 'sunderbanspiratesparty' || s === 'sunderban-1n2d' || dbSlug === 'sunderban-1n2d' || s === 'pirates-party-1-day-tour') {
                const staticReviews: ItineraryReview[] = [
                    {
                        id: "static-pirate-1",
                        itinerarySlug: s,
                        itineraryName: "Pirates Party Adventure Boat Tour",
                        userId: "00000000-0000-0000-0000-000000000001",
                        travelerName: "Kaustava G",
                        overallRating: 5,
                        experienceRating: 5,
                        serviceRating: 5,
                        cleanlinessRating: 5,
                        valueRating: 5,
                        reviewText: "**Sunderbans Pirates Party**\n\nSunderbans is not just about the majestic Royal Bengal Tiger but there is much more than meets the eye. The experience Cross India has been offering is unique and a must-try (if they actually continue doing it). We were transported to a different world via a twin pair of launches from Namkhana. One and a half hour journey past the innumerable creeks and shallows, meandering through the avenue of Sundari trees ended up right in the midst of Bay of Bengal with nothing but a barren island of white sand waiting to greet us. With dusk slowly creeping out meekly to surrender to the night sky and we eight people and the crew the only beating hearts seeming to be around the island the feeling was mesmerizing. And guess what the night was to turn out even better. Vishal, co-founder of Cross India and our host, blessed with some talent to sing and string a tune or two with his guitar,made the evening all the more delightful. People sat around a cracling bonfire, with barbeque simmering in front of us and solemn tunes made the mood melancholic and serene. A night out in the island with not a soul but you and stars glimmering in the pitch black sky would refresh you, that is guaranteed. All in all I loved the exprience and would look forward to some more soft adventures from Cross India. Kudos!",
                        imageUrls: [],
                        isApproved: true,
                        createdAt: "2017-01-15T12:00:00.000Z",
                        updatedAt: "2017-01-15T12:00:00.000Z"
                    },
                    {
                        id: "static-pirate-2",
                        itinerarySlug: s,
                        itineraryName: "Pirates Party Adventure Boat Tour",
                        userId: "00000000-0000-0000-0000-000000000002",
                        travelerName: "Subhajit G",
                        overallRating: 5,
                        experienceRating: 5,
                        serviceRating: 5,
                        cleanlinessRating: 5,
                        valueRating: 5,
                        reviewText: "**A perfect pirates party**\n\nHad some amazing experiences during this trip. We started our journey at 8pm from Kolkata and reached Namkhana at 12pm. Ater that, we spent the whole night in Barren Island. The environment was just awesome, sky with full of stars , cool breeze and the addon was the bonfire and bar-b-q.\n\nThe crew members are awesome, and most special things are the foods made by them. Ummmmm, so delicious they are. We had some amazing delicious dishes like crab masala(that was the most mouth watering dish), parshe fry, tangra fry, Hilsha fry, Bhetki fry, chicken curry etc.\n\nBesides, those the scenic beauty and the environment was awesome. Thanks CrossIndia Team. I'll definetly come back for another ride.",
                        imageUrls: [],
                        isApproved: true,
                        createdAt: "2016-10-15T12:00:00.000Z",
                        updatedAt: "2016-10-15T12:00:00.000Z"
                    },
                    {
                        id: "static-pirate-3",
                        itinerarySlug: s,
                        itineraryName: "Pirates Party Adventure Boat Tour",
                        userId: "00000000-0000-0000-0000-000000000003",
                        travelerName: "Raja D",
                        overallRating: 5,
                        experienceRating: 5,
                        serviceRating: 5,
                        cleanlinessRating: 5,
                        valueRating: 5,
                        reviewText: "**Best Weekend Tour**\n\nI would say it was a great experience overall. Thank you Vishal Tupper for this unique concept of this trip and entertaining us through out the tour. From bamboo chicken on barren island, to bonfire, to night sail every thing was fantastic.Great job by the crew also, pure bengali food cooked very nicely.1st time I was in a boat for whole night, I never expect there could be a bed form slip and toilet also after all this was an adventurous tour. Value for money. The final attraction was the pirates hat, without that hat the trip could be incomplete.",
                        imageUrls: [],
                        isApproved: true,
                        createdAt: "2016-02-15T12:00:00.000Z",
                        updatedAt: "2016-02-15T12:00:00.000Z"
                    },
                    {
                        id: "static-pirate-4",
                        itinerarySlug: s,
                        itineraryName: "Pirates Party Adventure Boat Tour",
                        userId: "00000000-0000-0000-0000-000000000004",
                        travelerName: "abhi_edge",
                        overallRating: 5,
                        experienceRating: 5,
                        serviceRating: 5,
                        cleanlinessRating: 5,
                        valueRating: 5,
                        reviewText: "**BEST NIGHT OF MY LIFE**\n\nI came to know about this trip from Facebook .I always enjoy travelling and adventure,so I was really looking forward to this trip.We had a group of 13 members,including our group leader Vishal.He was with us since the journey began ,and we had a great fun in the car. From Namkhana , we boarded on to the cruise which was provided by The CrossIndia group .Vishal gave us a small briefing about the overall trip. The cruise ride was splendid and the view of the mangrove forest was awesome as well. We reached in an island known as Barren island and our group were the only ones on that island which seemed really exciting. The main theme of the trip was \"Pirate Full Moon Night\" and for the first time I wore a Pirate hat. The sun was about to say bye for the day, spreading its beautiful colours all over the island. I felt eternal bliss at that time and I realised that this is going to be THE BEST NIGHT OF MY LIFE.\n\nThe food was delicious , including finger licking delights such as bamboo kawabs and potato kawabs which were cooked specially by our very own group leader Vishal. He entertained us by his awesome singing along with the guitar playing . The campfire dance along with the awesome music was a memorable experience.Even the group whose members were strangers to me a few hours ago , they seemed like family then . The next morning on our way back home ,we experienced the forest from the inside. I was certified as a PIRATE which was a surprise at the end of the trip. I feel that I'm lucky and I thank Vishal , and the whole CrossIndia Team for organising such a trip. Can't wait for another one.....HUNGRY FOR MORE.",
                        imageUrls: [],
                        isApproved: true,
                        createdAt: "2016-01-15T12:00:00.000Z",
                        updatedAt: "2016-01-15T12:00:00.000Z"
                    }
                ];
                reviews = [...reviews, ...staticReviews];
                reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
            }

            return { data: reviews, error: null };
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to fetch reviews.';
            return { data: [], error: msg };
        }
    },

    async updateApproval(id: string, isApproved: boolean, client?: SupabaseClient): Promise<{ error: string | null }> {
        try {
            const supabaseClient = client || supabase;
            const { error } = await supabaseClient
                .from('itinerary_reviews')
                .update({ is_approved: isApproved })
                .eq('id', id);

            if (error) {
                return { error: error.message };
            }

            return { error: null };
        } catch (err: any) {
            return { error: err?.message || 'Failed to update review approval.' };
        }
    },

    /**
     * Approved reviews only (RLS also restricts anon users to approved rows).
     * Returns per-slug average of overall_rating and count for batch card UIs.
     */
    async getApprovedRatingSummariesForSlugs(
        slugs: string[]
    ): Promise<{ data: Record<string, ItineraryRatingSummary>; error: string | null }> {
        try {
            const unique = [...new Set(slugs.map((s) => s.trim()).filter(Boolean))];
            if (unique.length === 0) {
                return { data: {}, error: null };
            }

            const { data, error } = await supabase
                .from('itinerary_reviews')
                .select('itinerary_slug, overall_rating')
                .in('itinerary_slug', unique)
                .eq('is_approved', true);

            if (error) {
                return { data: {}, error: error.message };
            }

            const agg: Record<string, { sum: number; count: number }> = {};
            for (const s of unique) {
                if (s === 'sunderbanspiratesparty' || s === 'sunderban-1n2d' || s === 'pirates-party-1-day-tour') {
                    agg[s] = { sum: 20, count: 4 }; // 4 reviews * 5 stars
                }
            }

            for (const row of data || []) {
                const r = row as { itinerary_slug: string; overall_rating: number };
                const slug = r.itinerary_slug;
                if (!agg[slug]) agg[slug] = { sum: 0, count: 0 };
                agg[slug].sum += Number(r.overall_rating);
                agg[slug].count += 1;
            }

            const result: Record<string, ItineraryRatingSummary> = {};
            for (const slug of Object.keys(agg)) {
                const { sum, count } = agg[slug];
                result[slug] = {
                    averageRating: count ? sum / count : 0,
                    reviewCount: count,
                };
            }
            return { data: result, error: null };
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : 'Failed to load ratings.';
            return { data: {}, error: msg };
        }
    },

    async getMyReviewByItinerarySlug(itinerarySlug: string): Promise<{ data: ItineraryReview | null; error: string | null }> {
        try {
            const normalizedSlug = itinerarySlug.trim();
            const { data, error } = await supabase
                .from('itinerary_reviews')
                .select('*')
                .eq('itinerary_slug', normalizedSlug)
                .maybeSingle();

            if (error) {
                return { data: null, error: error.message };
            }
            if (!data) return { data: null, error: null };

            return { data: dbRowToReview(data as ItineraryReviewRow), error: null };
        } catch (err: any) {
            return { data: null, error: err?.message || 'Failed to fetch your review.' };
        }
    },
};
