import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://bpduxxwvirplsjrluunb.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJwZHV4eHd2aXJwbHNqcmx1dW5iIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODAxMzA5NDgsImV4cCI6MjA5NTcwNjk0OH0.4jCfOSaRnda_vGLxL8dDfFP7LeojDkMlhkI21_cavv8';
const supabase = createClient(supabaseUrl, supabaseKey);

async function testProducts() {
    const p = {
        id: Date.now(),
        name: 'test hamburger',
        price: 15000,
        category: 'Burgerlar',
        img: 'xyz',
        status: true
    };
    
    console.log("Inserting product:", p);
    
    const { data, error } = await supabase
        .from('products')
        .insert([p])
        .select();
        
    if (error) {
        console.error("PRODUCTS ERROR:", error);
    } else {
        console.log("PRODUCTS SUCCESS");
    }
}

testProducts();
