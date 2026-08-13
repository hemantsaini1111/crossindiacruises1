-- Rename itinerary category: River Rafting → Cruise Events (UI + filters alignment)
UPDATE public.itineraries
SET category = 'Cruise Events'
WHERE TRIM(category) ILIKE 'River Rafting';
