/**
 * Generates sitemap.xml with static URLs + dynamic URLs from blog, events, routes, destinations.
 * Run after build or manually: node scripts/generate-sitemap.js
 * Reads src/data/*.ts to extract IDs (regex); does not import so no Vite needed.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const publicDir = path.join(root, 'public');
const srcData = path.join(root, 'src', 'data');

const BASE = 'https://crossindiacruises.com';
const LASTMOD = '2026-02-23';

function extractIdsFromFile(filePath, arrayName) {
  const fullPath = path.join(srcData, filePath);
  if (!fs.existsSync(fullPath)) return [];
  const content = fs.readFileSync(fullPath, 'utf8');
  const start = content.indexOf(`export const ${arrayName}`);
  if (start === -1) return [];
  const slice = content.slice(start);
  const ids = [...slice.matchAll(/\bid:\s*(\d+)/g)].map((m) => parseInt(m[1], 10));
  return [...new Set(ids)].sort((a, b) => a - b);
}

const blogIds = extractIdsFromFile('blogData.ts', 'blogPosts');
const eventIds = extractIdsFromFile('eventData.ts', 'events');
const routeIds = extractIdsFromFile('routeData.ts', 'popularRoutes');
const destinationIds = extractIdsFromFile('destinationData.ts', 'destinations');

function urlEntry(loc, changefreq = 'weekly', priority = '0.8') {
  return `  <url>
    <loc>${loc}</loc>
    <lastmod>${LASTMOD}</lastmod>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`;
}

const dynamicEntries = [
  ...blogIds.map((id) => urlEntry(`${BASE}/blog/${id}`)),
  ...eventIds.map((id) => urlEntry(`${BASE}/event/${id}`)),
  ...routeIds.map((id) => urlEntry(`${BASE}/route/${id}`)),
  ...destinationIds.map((id) => urlEntry(`${BASE}/destination/${id}`)),
].join('\n\n  ');

const sitemapPath = path.join(publicDir, 'sitemap.xml');
let sitemap = fs.readFileSync(sitemapPath, 'utf8');

const marker = '  <!-- Note: Dynamic pages';
const endMarker = '</urlset>';
const idx = sitemap.indexOf(marker);
const endIdx = sitemap.indexOf(endMarker);

if (idx !== -1 && endIdx !== -1) {
  sitemap =
    sitemap.slice(0, idx) +
    (dynamicEntries ? `  <!-- Dynamic pages (blog, event, route, destination) -->\n\n  ${dynamicEntries}\n\n  ` : '') +
    sitemap.slice(endIdx);
}

fs.writeFileSync(sitemapPath, sitemap, 'utf8');
console.log('Sitemap updated: blog %s, events %s, routes %s, destinations %s', blogIds.length, eventIds.length, routeIds.length, destinationIds.length);
