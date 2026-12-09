import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('File .env belum terbaca! Pastikan nama file benar-benar .env dan server sudah di-restart.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);