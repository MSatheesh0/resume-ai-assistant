import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Sidebar } from './components/Sidebar';
import { ChatInterface } from './components/ChatInterface';
import { Login } from './components/Login';
import { type ChatMessage, type ContextData, type Chat, type ThemeName, themes, VOICES, REPLY_LANGUAGES } from './types';
import { initializeChat, sendMessageStream, translateText, detectLanguage, extractNameFromResume } from './services/geminiService';
import { supabase, isSupabaseConfigured } from './services/supabaseClient';
import { parseFile } from './services/fileParser';
import { type Session } from '@supabase/supabase-js';
import { fetchAudio, isElevenLabsConfigured } from './services/elevenLabsService';
import { type GenerateContentResponse } from '@google/genai';

const App: React.FC = () => {
  const [contextData, setContextData] = useState<ContextData>({ resume: '', linkedIn: '', githubUrl: '' });

  // 🔥 UPDATED — loading message
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: "Fetching the latest Resume data from the database...",
      timestamp: new Date()
    }
  ]);

  const [isThinking, setIsThinking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [chat, setChat] = useState<Chat | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isLoadingContext, setIsLoadingContext] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [mode, setMode] = useState<'light' | 'dark'>(() => {
    const savedMode = localStorage.getItem('mode');
    return savedMode === 'light' ? 'light' : 'dark';
  });

  const [replyLanguage, setReplyLanguage] = useState<string>(() => {
    const saved = localStorage.getItem('replyLanguage');
    return saved || 'en';
  });

  const [theme, setTheme] = useState<ThemeName>(() => {
    const savedTheme = localStorage.getItem('theme');
    return (savedTheme && themes[savedTheme as ThemeName]) ? savedTheme as ThemeName : 'matrix';
  });

  const [voiceId, setVoiceId] = useState<string>(() => {
    return localStorage.getItem('voiceId') || VOICES[0].id;
  });

  const [isVoiceEnabled, setIsVoiceEnabled] = useState<boolean>(() => {
    if (!isElevenLabsConfigured) return false;
    const saved = localStorage.getItem('isVoiceEnabled');
    return saved !== null ? JSON.parse(saved) : true;
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const streamIteratorRef = useRef<AsyncIterator<GenerateContentResponse> | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.documentElement.setAttribute('data-mode', mode);
    localStorage.setItem('theme', theme);
    localStorage.setItem('mode', mode);
  }, [theme, mode]);

  useEffect(() => {
    localStorage.setItem('replyLanguage', replyLanguage);
  }, [replyLanguage]);

  useEffect(() => {
    localStorage.setItem('voiceId', voiceId);
  }, [voiceId]);

  useEffect(() => {
    if (isElevenLabsConfigured) {
      localStorage.setItem('isVoiceEnabled', JSON.stringify(isVoiceEnabled));
    }
  }, [isVoiceEnabled]);

  useEffect(() => {
    audioRef.current = new Audio();
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = '';
      }
    };
  }, []);

  const fetchAndSetContext = useCallback(async () => {
    setIsLoadingContext(true);
    setError(null);

    setChatHistory([
      { role: 'assistant', content: "Fetching context...", timestamp: new Date() }
    ]);

    if (!isSupabaseConfigured) {
      console.warn("Supabase not configured. Running in demo mode.");
      const demoResume = "Satheesh M is a skilled software engineer with experience in full-stack web development, proficient in technologies like React, Node.js, and Python. This is a demo resume.";
      setContextData({ resume: demoResume, linkedIn: '', githubUrl: '' });
      setChatHistory([
        {
          role: 'assistant',
          content: "Welcome! The database is not connected, so I'm using a demo resume. You can configure Supabase credentials in services/env.ts to enable admin features.",
          timestamp: new Date()
        }
      ]);
      setIsLoadingContext(false);
      return;
    }

    try {
      const { data: resumes, error: resumeError } = await supabase!
        .from("resume_store")
        .select("file_url")
        .order("uploaded_at", { ascending: false })
        .limit(1);

      if (resumeError) throw resumeError;
      const resumeData = resumes?.[0];

      if (!resumeData?.file_url) {
        setChatHistory([
          { role: "assistant", content: "Welcome! No resume has been uploaded. An administrator needs to log in and upload one to get started.", timestamp: new Date() }
        ]);
        setIsLoadingContext(false);
        return;
      }

      const filePath = resumeData.file_url;
      const { data: fileBlob, error: downloadError } = await supabase!.storage
        .from("resumes")
        .download(filePath);

      if (downloadError) throw downloadError;
      if (!fileBlob) throw new Error("Downloaded resume file is empty.");

      const file = new File([fileBlob], filePath.split("/").pop()!, { type: fileBlob.type });
      const resumeContent = await parseFile(file);
      const ownerName = await extractNameFromResume(resumeContent);
      const welcomeMessage = ownerName
        ? `I am the AI assistant for ${ownerName}. How can I help you today?`
        : "I am your AI assistant. How can I help you today?";

      const { data: profiles } = await supabase!
        .from("profiles")
        .select("linkedin_about, github_url")
        .limit(1);

      const profileData = profiles?.[0];

      setContextData({
        resume: resumeContent,
        linkedIn: profileData?.linkedin_about || "",
        githubUrl: profileData?.github_url || ""
      });

      setChatHistory([
        { role: "assistant", content: welcomeMessage, timestamp: new Date() }
      ]);

    } catch (err) {
      console.error("Error loading context:", err);
      const errorMsg = err instanceof Error ? err.message : "An unknown error occurred.";
      setChatHistory([
        { role: "assistant", content: `Error loading resume context: ${errorMsg}. Please check your Supabase configuration and try again.`, timestamp: new Date() }
      ]);
    } finally {
      setIsLoadingContext(false);
    }
  }, []);


  useEffect(() => {
    if (supabase) {
        supabase.auth.getSession().then(({ data: { session } }) => {
          setSession(session);
        });
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
          setSession(session);
        });
        return () => subscription.unsubscribe();
    }
  }, []);

  useEffect(() => {
    fetchAndSetContext();
  }, [fetchAndSetContext]);

  useEffect(() => {
    if (contextData.resume && !isLoadingContext) {
      try {
        const newChat = initializeChat(contextData);
        setChat(newChat);
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Unknown error.";
        setError("Error initializing AI session: " + msg);
      }
    }
  }, [contextData, isLoadingContext]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!chat) {
      setError("Chat is not initialized. Please wait for the context to load.");
      return;
    }

    setIsThinking(true);
    setError(null);

    const detectedLang = await detectLanguage(message);
    const userMessage: ChatMessage = {
      role: 'user',
      content: message,
      timestamp: new Date(),
      detectedLanguage: detectedLang !== 'en' ? (REPLY_LANGUAGES.find(l => l.code === detectedLang)?.name || detectedLang) : undefined,
    };

    const assistantPlaceholder: ChatMessage = {
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isTyping: true,
    };

    setChatHistory(prev => [...prev, userMessage, assistantPlaceholder]);

    let fullResponse = '';
    let streamEnded = false;

    try {
      const stream = await sendMessageStream(chat, message);
      streamIteratorRef.current = stream[Symbol.asyncIterator]();

      for await (const chunk of { [Symbol.asyncIterator]: () => streamIteratorRef.current! }) {
        fullResponse += chunk.text;
        setChatHistory(prev => {
          const newHistory = [...prev];
          const lastMessage = newHistory[newHistory.length - 1];
          if (lastMessage && lastMessage.role === 'assistant') {
            lastMessage.content = fullResponse;
            lastMessage.isTyping = true;
          }
          return newHistory;
        });
      }
      streamEnded = true;
      streamIteratorRef.current = null;

    } catch (e) {
      console.error("Error during streaming:", e);
      const errorMessage = e instanceof Error ? e.message : "An unknown error occurred.";
      setError(`AI Error: ${errorMessage}`);
      setChatHistory(prev => {
        const lastMessage = prev[prev.length - 1];
        if (lastMessage && lastMessage.role === 'assistant' && lastMessage.isTyping) {
          return prev.slice(0, -1);
        }
        return prev;
      });
      setIsThinking(false);
      return;
    }

    if (!streamEnded) return;

    setIsThinking(false);
    let finalContent = fullResponse;
    let translatedContent: string | undefined = undefined;

    if (replyLanguage !== 'en') {
      try {
        translatedContent = await translateText(fullResponse, replyLanguage);
        finalContent = translatedContent;
      } catch (e) {
        console.error("Translation failed:", e);
      }
    }

    setChatHistory(prev => {
      const newHistory = [...prev];
      const lastMessage = newHistory[newHistory.length - 1];
      if (lastMessage && lastMessage.role === 'assistant') {
        lastMessage.content = fullResponse;
        lastMessage.translatedContent = translatedContent;
        lastMessage.isTyping = false;
        lastMessage.isGeneratingAudio = isVoiceEnabled;
      }
      return newHistory;
    });

    if (isVoiceEnabled && finalContent.trim()) {
      try {
        const audioBlob = await fetchAudio(finalContent, voiceId);
        const audioUrl = URL.createObjectURL(audioBlob);

        setChatHistory(prev => {
          const newHistory = [...prev];
          const lastMessage = newHistory[newHistory.length - 1];
          if (lastMessage && lastMessage.role === 'assistant') {
            lastMessage.audioUrl = audioUrl;
            lastMessage.isGeneratingAudio = false;
          }
          return newHistory;
        });

        if (audioRef.current) {
          audioRef.current.src = audioUrl;
          audioRef.current.play();
        }
      } catch (e) {
        console.error("Audio generation failed:", e);
        setChatHistory(prev => {
          const newHistory = [...prev];
          const lastMessage = newHistory[newHistory.length - 1];
          if (lastMessage && lastMessage.role === 'assistant') {
            lastMessage.isGeneratingAudio = false;
            // Add error to message
            if (e instanceof Error) {
                lastMessage.content += `\n\n(Audio generation failed: ${e.message})`;
            }
          }
          return newHistory;
        });
      }
    }
  }, [chat, isVoiceEnabled, voiceId, replyLanguage]);

  const handleStopGenerating = useCallback(() => {
    if (streamIteratorRef.current) {
      streamIteratorRef.current.return?.();
      streamIteratorRef.current = null;
    }
    setIsThinking(false);
    setChatHistory(prev => {
      const lastMessage = prev[prev.length - 1];
      if (lastMessage && lastMessage.role === 'assistant' && (lastMessage.isTyping || lastMessage.content.trim() === '')) {
        return prev.slice(0, -1);
      }
      return prev.map((msg, index) =>
        index === prev.length - 1
          ? { ...msg, isTyping: false, isGeneratingAudio: false }
          : msg
      );
    });
  }, []);

  const handleRegenerateResponse = useCallback(async (messageIndex: number) => {
    const userMessageIndex = messageIndex - 1;
    if (userMessageIndex < 0 || chatHistory[userMessageIndex]?.role !== 'user') {
      return;
    }
    const userMessageContent = chatHistory[userMessageIndex].content;
    setChatHistory(prev => prev.slice(0, messageIndex));
    await handleSendMessage(userMessageContent);
  }, [chatHistory, handleSendMessage]);

  const handleLoginSuccess = () => setIsLoginModalOpen(false);

  const handleLogout = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setIsSidebarOpen(false);
  };

  const handleNewResume = () => {
    fetchAndSetContext();
  };

  const handleLoginClick = () => {
    if (!isSupabaseConfigured) {
        setError("Login is disabled. Please configure Supabase credentials in services/env.ts to enable admin features.");
        setTimeout(() => setError(null), 5000);
    } else {
        setIsLoginModalOpen(true);
    }
  }

  return (
    <div className="flex h-screen font-sans bg-background text-text-main">
      {session && isSupabaseConfigured && (
        <Sidebar
          onNewResumeUploaded={handleNewResume}
          session={session}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
      )}

      <main className="flex-1 flex flex-col h-full">
        <ChatInterface
          chatHistory={chatHistory}
          isThinking={isThinking || isLoadingContext}
          onSendMessage={handleSendMessage}
          onStopGenerating={handleStopGenerating}
          onRegenerateResponse={handleRegenerateResponse}
          error={error}
          isAuthenticated={!!session && isSupabaseConfigured}
          onLoginClick={handleLoginClick}
          onLogoutClick={handleLogout}
          onMenuClick={() => setIsSidebarOpen(prev => !prev)}
          currentTheme={theme}
          onSetTheme={setTheme}
          currentMode={mode}
          onSetMode={setMode}
          replyLanguage={replyLanguage}
          onSetReplyLanguage={setReplyLanguage}
          voiceId={voiceId}
          onSetVoiceId={setVoiceId}
          isVoiceConfigured={isElevenLabsConfigured}
          isVoiceEnabled={isVoiceEnabled}
          onToggleVoice={() => {
            if (isElevenLabsConfigured) {
              setIsVoiceEnabled(prev => !prev)
            }
          }}
        />
      </main>

      {isLoginModalOpen && isSupabaseConfigured && (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onClose={() => setIsLoginModalOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
