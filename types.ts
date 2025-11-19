import { type Chat as GeminiChat } from '@google/genai';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  translatedContent?: string;
  audioUrl?: string;
  isGeneratingAudio?: boolean;
  isTyping?: boolean;
  // --- NEW: For user input translation ---
  originalContent?: string; 
  detectedLanguage?: string;
}

export interface ContextData {
  resume: string;
  linkedIn: string;
  githubUrl: string;
}

export interface Project {
  id: string;
  title: string;
  subtitle: string;
  about: {
    problem: string;
    objective: string;
    background: string;
    solution: string;
  };
  techStack: string[];
  features: string[];
  workflow: string[];
  images: string[];
  githubUrl: string;
}

export type Chat = GeminiChat;

// --- THEME TYPES ---
export type ThemeName = 'aurora' | 'cosmic' | 'matrix';

export interface Theme {
  name: string;
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
}

export const themes: Record<ThemeName, Theme> = {
  aurora: {
    name: 'Aurora Neon Glow',
    colors: {
      primary: '#6366F1',
      secondary: '#14B8A6',
      accent: '#F472B6',
      background: '#0F172A',
    }
  },
  cosmic: {
    name: 'Cosmic Sunset Tech',
    colors: {
      primary: '#F97316',
      secondary: '#EC4899',
      accent: '#8B5CF6',
      background: '#0A0A0A',
    }
  },
  matrix: {
    name: 'Deep Matrix AI',
    colors: {
      primary: '#00FFA3',
      secondary: '#0055FF',
      accent: '#FF1493',
      background: '#050505',
    }
  }
};

// --- VOICE TYPES ---
export interface Voice {
    id: string;
    name: string;
    gender: 'female' | 'male';
}

export const VOICES: Voice[] = [
    // Female
    { id: 'pFZP5JQG7iQjIQuC4Bku', name: 'Lily', gender: 'female' },
    { id: 'SAz9YHcvj6GT2YYXdXww', name: 'River', gender: 'female' },
    { id: 'cgSgspJ2msm6clMCkdW9', name: 'Jessica', gender: 'female' },
    { id: 'XrExE9yKIg1WjnnlVkGX', name: 'Matilda', gender: 'female' },
    { id: 'EXAVITQu4vr4xnSDxMaL', name: 'Sarah', gender: 'female' },
    { id: 'Xb7hH8MSUJpSbSDYk0k2', name: 'Alice', gender: 'female' },
    // Male
    { id: 'bIHbv24MWmeRgasZH58o', name: 'Will', gender: 'male' },
    { id: 'pqHfZKP75CvOlQylNhV4', name: 'Bill', gender: 'male' },
    { id: 'nPczCjzI2devNBz1zQrb', name: 'Brian', gender: 'male' },
    { id: 'IKne3meq5aSn9XLyUdCD', name: 'Charlie', gender: 'male' },
    { id: '2EiwWnXFnvU5JabPnv8n', name: 'Clyde', gender: 'male' },
    { id: 'JBFqnCBsd6RMkjVDRZzb', name: 'George', gender: 'male' },
];

// --- NEW: REPLY LANGUAGE TYPES ---
export interface ReplyLanguage {
    code: string;
    name: string;
}
export const REPLY_LANGUAGES: ReplyLanguage[] = [
    { code: 'en', name: 'English' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'hi', name: 'Hindi' },
    { code: 'ta', name: 'Tamil' },
    { code: 'ja', name: 'Japanese' },
    { code: 'ko', name: 'Korean' },
    { code: 'zh', name: 'Chinese' },
    { code: 'ar', name: 'Arabic' },
];
