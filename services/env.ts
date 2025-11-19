// services/env.ts
// ---------------------------------------------
// Reads environment variables from Vite (.env).
// Do NOT put API keys inside this file.
// ---------------------------------------------

export const ENV = {
    GEMINI_API_KEY: import.meta.env.VITE_GEMINI_API_KEY || "",
    SUPABASE_URL: import.meta.env.VITE_SUPABASE_URL || "",
    SUPABASE_ANON_KEY: import.meta.env.VITE_SUPABASE_ANON_KEY || "",
    ELEVENLABS_API_KEY: import.meta.env.VITE_ELEVENLABS_API_KEY || "",
  };
  