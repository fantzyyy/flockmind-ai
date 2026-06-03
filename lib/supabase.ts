import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Singleton Supabase client for use across the application.
 * Centralized here to avoid DRY violations and ensure consistent configuration.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
