import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://api.crossindiacruises.com';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImNheHB1c2djaHZuZG9wbXRzb3hyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5NzEyNTUsImV4cCI6MjA4NDU0NzI1NX0.pWJb-GdvRIZBAKZAPDDNOoAc7VHX-oinyP5ovAdh-Yw';

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function test() {
    const { data, error } = await supabase
        .from('itineraries')
        .update({ homepage_order: 0 })
        .eq('id', 73)
        .select('id, name, slug, homepage_order')
        .single();
        
    if (error) {
        console.error('Error fetching itineraries:', error);
    } else {
        console.log('Itineraries:', JSON.stringify(data, null, 2));
    }
}

test();
