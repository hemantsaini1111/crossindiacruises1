import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://api.crossindiacruises.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNheHB1c2djaHZuZG9wbXRzb3hyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5NzEyNTUsImV4cCI6MjA4NDU0NzI1NX0.pWJb-GdvRIZBAKZAPDDNOoAc7VHX-oinyP5ovAdh-Yw';

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const { data, error } = await supabase.from('itineraries').select('slug, name');
  if (error) {
    console.error(error);
  } else {
    console.log(JSON.stringify(data, null, 2));
  }
}

run();
