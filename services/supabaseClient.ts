// services/supabaseClient.ts
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { ENV } from "./env";

const supabaseUrl = ENV.SUPABASE_URL;
const supabaseAnonKey = ENV.SUPABASE_ANON_KEY;

export const isSupabaseConfigured =
  !!supabaseUrl && !!supabaseAnonKey;

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

if (!isSupabaseConfigured) {
  console.warn(
    "⚠️ Supabase is NOT configured.\n" +
      "Check your .env file for VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY."
  );
}
