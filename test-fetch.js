import { createClient } from '@supabase/supabase-js';
const supabaseUrl = 'https://api.crossindiacruises.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNheHB1c2djaHZuZG9wbXRzb3hyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5NzEyNTUsImV4cCI6MjA4NDU0NzI1NX0.pWJb-GdvRIZBAKZAPDDNOoAc7VHX-oinyP5ovAdh-Yw';
const supabase = createClient(supabaseUrl, supabaseKey);
async function run() {
  const { data, error } = await supabase.from('blogs').select('title, content').eq('title', 'Back to Where It Started, But With a Difference');
  console.log(data);
}
run();
