-- Storage bucket "images" RLS policies
-- Create the bucket in Dashboard: Storage -> New bucket -> name "images", Public = true
-- Optional: set file size limit (e.g. 5MB) and allowed MIME types (image/*) in bucket settings.
-- This migration only adds RLS policies on storage.objects for the images bucket.

-- Allow authenticated users to upload to the images bucket (any folder: blogs, itineraries, events, destinations, routes, profiles)
DROP POLICY IF EXISTS "Allow authenticated uploads to images bucket" ON storage.objects;
CREATE POLICY "Allow authenticated uploads to images bucket"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'images');

-- Allow public read for images bucket (required for public URLs used in hero_image_url, gallery_images, etc.)
DROP POLICY IF EXISTS "Allow public read for images bucket" ON storage.objects;
CREATE POLICY "Allow public read for images bucket"
ON storage.objects
FOR SELECT
TO public
USING (bucket_id = 'images');

-- Allow authenticated users to update their uploads (e.g. replace file)
DROP POLICY IF EXISTS "Allow authenticated update in images bucket" ON storage.objects;
CREATE POLICY "Allow authenticated update in images bucket"
ON storage.objects
FOR UPDATE
TO authenticated
USING (bucket_id = 'images');

-- Allow authenticated users to delete objects in images bucket
DROP POLICY IF EXISTS "Allow authenticated delete in images bucket" ON storage.objects;
CREATE POLICY "Allow authenticated delete in images bucket"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'images');
