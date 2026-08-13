import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const distDir = path.resolve(__dirname, '../dist');
const indexPath = path.join(distDir, 'index.html');

if (fs.existsSync(indexPath)) {
  let indexHtml = fs.readFileSync(indexPath, 'utf-8');

  // Replace OG image
  indexHtml = indexHtml.replace(
    /<meta property="og:image" content="[^"]+" \/>/,
    '<meta property="og:image" content="https://crossindiacruises.com/pirates2.png" />'
  );

  // Replace Twitter image
  indexHtml = indexHtml.replace(
    /<meta name="twitter:image" content="[^"]+" \/>/,
    '<meta name="twitter:image" content="https://crossindiacruises.com/pirates2.png" />'
  );

  // Replace Title
  indexHtml = indexHtml.replace(
    /<meta property="og:title" content="[^"]+" \/>/,
    '<meta property="og:title" content="Back to Where It Started, But With a Difference | CrossIndia Cruises Blog" />'
  );
  
  indexHtml = indexHtml.replace(
    /<title>.*<\/title>/,
    '<title>Back to Where It Started, But With a Difference | CrossIndia Cruises Blog</title>'
  );

  // Fix canonical URL and og:url so WhatsApp doesn't scrape the homepage instead
  indexHtml = indexHtml.replace(
    /<meta property="og:url" content="[^"]+" \/>/,
    '<meta property="og:url" content="https://crossindiacruises.com/blog/back-to-where-it-started-but-with-a-difference" />'
  );
  
  indexHtml = indexHtml.replace(
    /<link rel="canonical" href="[^"]+" \/>/,
    '<link rel="canonical" href="https://crossindiacruises.com/blog/back-to-where-it-started-but-with-a-difference" />'
  );

  // Create directory for the specific blog route
  const blogDir = path.join(distDir, 'blog/back-to-where-it-started-but-with-a-difference');
  fs.mkdirSync(blogDir, { recursive: true });

  // Write the specific prerendered HTML
  fs.writeFileSync(path.join(blogDir, 'index.html'), indexHtml);

  console.log('Successfully prerendered OG tags for Pirates Party blog route.');
} else {
  console.log('dist/index.html not found. Make sure to run this after vite build.');
}
