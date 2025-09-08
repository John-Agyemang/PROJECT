// C:\Smart Queue Management System\smartqueue-frontend\src\supabaseClient.js

import { createClient } from '@supabase/supabase-js';

// Retrieve Supabase credentials from environment variables
// VITE_ prefix is required for Vite to expose these to the client-side
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Basic check to ensure environment variables are loaded
if (!supabaseUrl || !supabaseAnonKey) {
  console.error('ERROR: Supabase URL or Anon Key not found in frontend environment variables.');
  console.error('Please ensure you have a .env file in the frontend directory with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
  // In a production app, you might want a more robust error handling or UI message here.
} else {
  console.log('supabaseClient.js: Supabase URL and Anon Key loaded successfully.');
  console.log('supabaseClient.js: URL:', supabaseUrl); // Log the URL to verify
  // console.log('supabaseClient.js: Anon Key:', supabaseAnonKey); // Avoid logging sensitive keys in production
}

// Initialize the Supabase client for frontend use
const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  // --- ADDED: Explicitly configure Realtime options ---
  realtime: {
    // This can be left empty or include headers if needed for advanced scenarios.
    // For basic postgres_changes, just including the 'realtime' object is often enough
    // to ensure the client is properly set up for Realtime.
  }
  // --- END ADDED ---
});
console.log('supabaseClient.js: Supabase client initialized with Realtime options.');

export default supabase;
