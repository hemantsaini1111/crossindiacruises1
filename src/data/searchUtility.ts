import Fuse from 'fuse.js';
import { itineraries } from './itineraryData';
import { destinations } from './destinationData';
import { blogPosts } from './blogData';
import { experienceData } from './experienceData';
import { popularRoutes } from './routeData';
import { events } from './eventData';

export interface SearchResult {
    id: string | number;
    type: 'itinerary' | 'destination' | 'blog' | 'experience' | 'route' | 'event';
    title: string;
    description: string;
    image: string;
    link: string;
    score?: number;
}

const fuseOptions = {
    keys: [
        { name: 'title', weight: 0.7 },
        { name: 'description', weight: 0.3 }
    ],
    threshold: 0.4,
    includeScore: true,
    ignoreLocation: true,
    useExtendedSearch: true
};

// Lazy initialization of search data and index
let allData: SearchResult[] | null = null;
let fuse: Fuse<SearchResult> | null = null;

const initializeSearch = () => {
    if (fuse) return;

    allData = [
        ...itineraries.map(item => ({
            id: item.id,
            type: 'itinerary' as const,
            title: item.name,
            description: item.fullDescription,
            image: item.image,
            link: item.link
        })),
        ...destinations.map(item => ({
            id: item.id,
            type: 'destination' as const,
            title: item.name,
            description: item.shortDescription + " " + item.fullDescription.replace(/<[^>]*>?/gm, ''),
            image: item.image,
            link: `/destination/${item.id}`
        })),
        ...blogPosts.map(item => ({
            id: item.id,
            type: 'blog' as const,
            title: item.title,
            description: item.excerpt + " " + item.content.replace(/<[^>]*>?/gm, ''),
            image: item.image,
            link: `/blog/${item.id}`
        })),
        ...popularRoutes.map(item => ({
            id: item.id,
            type: 'route' as const,
            title: item.name,
            description: item.fullDescription,
            image: item.image,
            link: `/route/${item.id}`
        })),
        ...events.map(item => ({
            id: item.id,
            type: 'event' as const,
            title: item.title,
            description: item.summary + " " + item.content.replace(/<[^>]*>?/gm, ''),
            image: item.imageUrl,
            link: `/event/${item.id}`
        })),
        ...experienceData.flatMap(category =>
            category.cruises.map(cruise => ({
                id: cruise.id,
                type: 'experience' as const,
                title: cruise.title,
                description: `${category.name}: ${category.description} at ${cruise.location}`,
                image: cruise.image,
                link: `/itinerary/${cruise.itineraryId}`
            }))
        )
    ];

    fuse = new Fuse(allData, fuseOptions);
};

export const searchContent = (query: string): SearchResult[] => {
    if (!query) return [];

    initializeSearch();

    if (!fuse) return [];

    const results = fuse.search(query);
    return results.map(result => ({
        ...result.item,
        score: result.score
    }));
};
