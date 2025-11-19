// src/services/geminiService.ts
import { GoogleGenAI, type Chat, type GenerateContentResponse } from "@google/genai";
import { type ContextData } from "../types";
import { MASTER_PROMPT } from "../constants";
import { ENV } from "./env"; // <-- Correct way to read env variables

// ===========================================
//  ENV VALIDATION (Vite client-side)
// ===========================================
const GEMINI_API_KEY: string | null =
  ENV.GEMINI_API_KEY && ENV.GEMINI_API_KEY.trim() !== ""
    ? ENV.GEMINI_API_KEY
    : null;

// ===========================================
//  LAZY INITIALIZATION (prevents crashes)
// ===========================================
let ai: GoogleGenAI | null = null;

function getAiInstance(): GoogleGenAI {
  if (ai) return ai;

  if (!GEMINI_API_KEY) {
    throw new Error(
      "❌ Missing Gemini API key.\nAdd this in your root `.env` file:\n\nVITE_GEMINI_API_KEY=your_key_here\n"
    );
  }

  ai = new GoogleGenAI({
    apiKey: GEMINI_API_KEY,
  });

  return ai;
}

// ===========================================
//  CONTEXT BUILDER
// ===========================================
function buildContextString(context: ContextData): string {
  let result = "--- CANDIDATE'S PROFILE CONTEXT ---\n\n";

  if (context.resume) result += `[RESUME CONTENT]:\n${context.resume}\n\n`;
  if (context.linkedIn) result += `[LINKEDIN ABOUT]:\n${context.linkedIn}\n\n`;
  if (context.githubUrl) result += `[GITHUB PROFILE URL]:\n${context.githubUrl}\n\n`;

  result += "--- END OF CONTEXT ---";
  return result;
}

// ===========================================
//  INITIALIZE CHAT
// ===========================================
export const initializeChat = (context: ContextData): Chat => {
  const aiClient = getAiInstance();
  const contextString = buildContextString(context);

  const modelConfig = {
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: MASTER_PROMPT,
      temperature: 0.3,
    },
  };

  return aiClient.chats.create({
    ...modelConfig,
    history: [
      {
        role: "user",
        parts: [
          {
            text: `Here is the context for the candidate's portfolio:\n\n${contextString}`,
          },
        ],
      },
      {
        role: "model",
        parts: [
          {
            text: "Context received. I’m ready to help you.",
          },
        ],
      },
    ],
  });
};

// ===========================================
//  SEND MESSAGE STREAM
// ===========================================
export const sendMessageStream = (
  chat: Chat,
  userQuestion: string
): Promise<AsyncIterable<GenerateContentResponse>> => {
  try {
    const currentDate = new Date().toISOString().split("T")[0];

    const enriched = `(Today's date: ${currentDate})\n\n${userQuestion}`;

    return chat.sendMessageStream({ message: enriched });
  } catch (err) {
    console.error("Gemini stream error:", err);
    throw new Error("Failed to stream response from Gemini.");
  }
};

// ===========================================
//  TRANSLATE TEXT
// ===========================================
export const translateText = async (
  text: string,
  targetLanguage: string
): Promise<string> => {
  if (!text.trim()) return "";

  try {
    const aiClient = getAiInstance();

    const prompt = `Translate to ${targetLanguage}. Give final translation ONLY (no notes).\n\n${text}`;

    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return (response.text ?? "").trim();
  } catch (err) {
    console.error("Translation error:", err);
    throw new Error("Translation failed.");
  }
};

// ===========================================
//  DETECT LANGUAGE
// ===========================================
export const detectLanguage = async (text: string): Promise<string> => {
  if (!text.trim()) return "en";

  try {
    const aiClient = getAiInstance();

    const prompt = `Detect the language. Return ONLY ISO 639-1 code.\n\n${text}`;

    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    const code = (response.text ?? "").trim().toLowerCase();

    return /^[a-z]{2}$/.test(code) ? code : "en";
  } catch (err) {
    console.error("Language detection error:", err);
    return "en";
  }
};

// ===========================================
//  EXTRACT NAME FROM RESUME
// ===========================================
export const extractNameFromResume = async (
  resumeText: string
): Promise<string> => {
  if (!resumeText.trim()) return "";

  try {
    const aiClient = getAiInstance();

    const prompt = `Extract the FULL NAME ONLY from the resume text:\n\n${resumeText}`;

    const response = await aiClient.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    return (response.text ?? "").trim();
  } catch (err) {
    console.error("Name extraction error:", err);
    return "";
  }
};
