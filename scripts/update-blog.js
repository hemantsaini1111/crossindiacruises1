import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://api.crossindiacruises.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNheHB1c2djaHZuZG9wbXRzb3hyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5NzEyNTUsImV4cCI6MjA4NDU0NzI1NX0.pWJb-GdvRIZBAKZAPDDNOoAc7VHX-oinyP5ovAdh-Yw';

const supabase = createClient(supabaseUrl, supabaseKey);

const newContent = `
      <h2>Restarting the Pirates Party Adventure Boat Tour</h2>
      <p>Every entrepreneurial journey has defining moments. Some are celebrated as milestones with much fanfare, while others quietly become the hard-earned lessons that shape everything that follows. For us at Crossindia Cruises, the journey of the <strong>Pirates Party Adventure Boat Tour</strong> is one of those profound defining moments.</p>
      <p>More than just a new tourism product, it stands as a testament to our resilience and vision.</p>
      
      <h3>The Original Vision</h3>
      <p>Months ago, our vision was ambitious yet wonderfully simple: to create an adventure unlike anything available in Eastern India. We envisioned taking intimate groups aboard a traditional wooden boat, sailing through untouched waterways, anchoring under star-filled skies, and celebrating with music around a crackling campfire. We wanted our guests to discover hidden islands and experience the raw, unfiltered beauty of nature in a way that conventional hotels and typical tours simply cannot offer.</p>
      <p>The idea immediately captured imaginations. <strong>Then, reality arrived.</strong></p>
      
      <h3>Navigating the Storm</h3>
      <p>Like many bold startups, we navigated through turbulent waters. We faced financial constraints, complex operational challenges, shifting priorities, and the countless uncertainties that accompany building something entirely new from the ground up. Plans slowed down. Timelines shifted. There were moments when the easiest decision would have been to drop anchor and shelve the project indefinitely.</p>
      <p>But the best ideas refuse to disappear. They wait patiently until the team is stronger, wiser, and better prepared.</p>
      
      <h3>Returning with Purpose</h3>
      <p>Today, we are returning to where it all began—but with a crucial difference. We aren't simply launching another adventure tour; we are building it on vastly stronger foundations. Every challenge has been a masterclass, teaching us invaluable lessons:</p>
      <ul>
        <li><strong>Disciplined Planning:</strong> Ensuring every detail is meticulously organized.</li>
        <li><strong>Sustainable Growth:</strong> Building a model that respects both the environment and our community.</li>
        <li><strong>Customer-Centric Design:</strong> Putting the guest experience at the heart of everything we do.</li>
      </ul>
      
      <h3>A New Era of Experiences</h3>
      <p>Our approach has fundamentally evolved. Instead of trying to scale too quickly, we are intensely focused on curating unforgettable, intimate experiences for small groups. We are choosing quality over sheer volume. Furthermore, we are moving beyond traditional tourism models by seamlessly integrating technology—like digital bookings and our innovative <strong>SailPass</strong> membership ecosystem—to build lasting, meaningful relationships with our guests.</p>
      <p>The Pirates Party Adventure Boat Tour is no longer just a weekend escape. It has transformed into a signature experience that celebrates exploration, deep friendships, the raw beauty of nature, and the pure joy of discovering India's incredible, hidden waterways.</p>
      
      <h3>The Next Chapter</h3>
      <p>Every voyage will carry a profound sense of adventure. Whether you are cruising through tranquil rivers, watching a golden sunset from the deck, sharing stories beneath a canopy of stars, or waking to the gentle calls of birds in the mangroves—these are the moments that forge memories long after the journey concludes.</p>
      <p>This restart symbolizes something far larger than a single tour. It is a reflection of our core belief: setbacks are never failures; they are simply part of the entrepreneurial voyage. Every obstacle we have faced has only refined our vision and strengthened our resolve to pioneer a truly sustainable cruise tourism ecosystem in India.</p>
      <p>Sometimes, the most extraordinary adventures are not the ones that begin perfectly—they are the ones that survive every storm and continue sailing with pride.</p>
      <p>This is more than just a restart. It is the beginning of our next great chapter.</p>
      <p><strong>And we invite you to come aboard.</strong></p>
      <p style="text-align: center; margin-top: 40px;">
        <a href="https://crossindiacruises.com/itinerary/pirates-party-1-day-tour" class="blog-book-btn" target="_blank" rel="noopener noreferrer">Book Now</a>
      </p>
`;

async function run() {
  const title = "Back to Where It Started, But With a Difference";
  
  // Try to find the blog
  const { data: blogs, error: searchError } = await supabase.from('blogs').select('id').eq('title', title);
  
  if (searchError) {
    console.error('Error finding blog:', searchError);
    return;
  }
  
  if (blogs && blogs.length > 0) {
    const id = blogs[0].id;
    const { error: updateError } = await supabase.from('blogs').update({ content: newContent }).eq('id', id);
    if (updateError) {
      console.error('Error updating blog:', updateError);
    } else {
      console.log('Successfully updated existing blog!');
    }
  } else {
    // Need to insert it!
    const { error: insertError } = await supabase.from('blogs').insert({
      title: title,
      slug: "back-to-where-it-started-but-with-a-difference",
      excerpt: "Every entrepreneurial journey has defining moments. For us at Crossindia Cruises, restarting the Pirates Party Adventure Boat Tour is one of those moments.",
      content: newContent,
      category: "Experiences & Journeys",
      read_time: "5 min read",
      author: "Admin",
      date: "2026-07-29",
      image_url: "hero11.png"
    });
    if (insertError) {
      console.error('Error inserting blog:', insertError);
    } else {
      console.log('Successfully inserted new blog!');
    }
  }
}

run();
