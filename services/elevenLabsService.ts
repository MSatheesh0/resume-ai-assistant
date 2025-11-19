// src/services/elevenLabsService.ts
import { ENV } from "./env"; // Correct env import

/**
 * ELEVENLABS API CONFIGURATION
 * (Client-side only — for real production, move to backend)
 */
const ELEVENLABS_API_KEY: string | null =
  ENV.ELEVENLABS_API_KEY && ENV.ELEVENLABS_API_KEY.trim() !== ""
    ? ENV.ELEVENLABS_API_KEY
    : null;

export const isElevenLabsConfigured: boolean =
  !!ELEVENLABS_API_KEY &&
  ELEVENLABS_API_KEY !== "YOUR_ELEVENLABS_API_KEY_HERE"; // placeholder detection

const API_URL = "https://api.elevenlabs.io/v1/text-to-speech/";
const MODEL_ID = "eleven_multilingual_v2"; // recommended multilingual model

/**
 * Convert text → speech (MP3 audio blob).
 * Caller can use:
 *    audio.src = URL.createObjectURL(blob);
 */
export const fetchAudio = async (text: string, voiceId: string): Promise<Blob> => {
  if (!text.trim()) {
    throw new Error("Text cannot be empty.");
  }

  if (!isElevenLabsConfigured) {
    throw new Error(
      "❌ ElevenLabs API key missing.\nAdd this in your .env file:\nVITE_ELEVENLABS_API_KEY=your_key"
    );
  }

  const headers = {
    Accept: "audio/mpeg",
    "Content-Type": "application/json",
    "xi-api-key": ELEVENLABS_API_KEY!,
  };

  const body = JSON.stringify({
    text,
    model_id: MODEL_ID,
    voice_settings: {
      stability: 0.5,
      similarity_boost: 0.75,
    },
  });

  try {
    const response = await fetch(`${API_URL}${voiceId}`, {
      method: "POST",
      headers,
      body,
    });

    if (!response.ok) {
      let errorMessage = `HTTP Error ${response.status}`;
      try {
        const errorData = await response.json();
        if (errorData?.detail?.message) {
          errorMessage = errorData.detail.message;
        }
      } catch {
        // ignore bad JSON
      }
      throw new Error(errorMessage);
    }

    return await response.blob();
  } catch (error) {
    console.error("ElevenLabs API Error:", error);
    throw new Error("Failed to fetch audio from ElevenLabs.");
  }
};
