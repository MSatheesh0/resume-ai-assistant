import React, { useState, useRef, useEffect, useCallback } from 'react';
import { type ChatMessage, type ThemeName } from '../types';
import { Message } from './Message';
import { ThemeSwitcher } from './ThemeSwitcher';
import { ExportMenu } from './ExportMenu';
import { VoiceSelector } from './VoiceSelector';
import { ReplyLanguageSelector } from './ReplyLanguageSelector';
import { SendIcon, LoginIcon, LogoutIcon, MenuIcon, StopIcon, SunIcon, MoonIcon } from './icons';
import { FaMicrophone } from 'react-icons/fa6';
import { IoMdMicOff } from 'react-icons/io';


interface ChatInterfaceProps {
  chatHistory: ChatMessage[];
  isThinking: boolean;
  onSendMessage: (message: string) => void;
  onStopGenerating: () => void;
  onRegenerateResponse: (messageIndex: number) => void;
  error: string | null;
  isAuthenticated: boolean;
  onLoginClick: () => void;
  onLogoutClick: () => void;
  onMenuClick: () => void;
  currentTheme: ThemeName;
  onSetTheme: (theme: ThemeName) => void;
  currentMode: 'light' | 'dark';
  onSetMode: (mode: 'light' | 'dark') => void;
  replyLanguage: string;
  onSetReplyLanguage: (langCode: string) => void;
  voiceId: string;
  onSetVoiceId: (voiceId: string) => void;
  isVoiceConfigured: boolean;
  isVoiceEnabled: boolean;
  onToggleVoice: () => void;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message: string;
}

interface SpeechRecognitionEvent extends Event {
  readonly resultIndex: number;
  readonly results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly isFinal: boolean;
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: (event: SpeechRecognitionEvent) => void;
  onend: () => void;
  onerror: (event: SpeechRecognitionErrorEvent) => void;
  onstart: () => void;
}

declare global {
  interface Window {
    SpeechRecognition: { new (): SpeechRecognition };
    webkitSpeechRecognition: { new (): SpeechRecognition };
  }
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ 
  chatHistory, 
  isThinking, 
  onSendMessage, 
  onStopGenerating,
  onRegenerateResponse,
  error,
  isAuthenticated,
  onLoginClick,
  onLogoutClick,
  onMenuClick,
  currentTheme,
  onSetTheme,
  currentMode,
  onSetMode,
  replyLanguage,
  onSetReplyLanguage,
  voiceId,
  onSetVoiceId,
  isVoiceConfigured,
  isVoiceEnabled,
  onToggleVoice,
}) => {
  const [inputMessage, setInputMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [micError, setMicError] = useState<string | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const baseTextRef = useRef('');

  const isSpeechRecognitionSupported = typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);

  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTo({
            top: chatContainerRef.current.scrollHeight,
            behavior: 'smooth'
        });
    }
  }, [chatHistory, isThinking]);

  useEffect(() => {
    if (!isThinking && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isThinking]);

  useEffect(() => {
    if (micError?.includes("No speech")) {
        const timer = setTimeout(() => {
            setMicError(null);
        }, 3000);
        return () => clearTimeout(timer);
    }
  }, [micError]);


  const handleToggleListening = useCallback(async () => {
    setMicError(null);
    if (!isSpeechRecognitionSupported) {
        setMicError("Speech recognition is not supported by your browser.");
        return;
    }

    if (isListening) {
        recognitionRef.current?.stop();
        return; // onend will handle state changes
    }
    
    // Explicitly request microphone permissions first
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        // We got permission, we can stop the track as we only used it to trigger the prompt
        stream.getTracks().forEach(track => track.stop());
    } catch (err) {
        console.error("Microphone access error:", err);
        setMicError("Microphone access was denied. Please enable it in your browser's site settings.");
        return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    recognitionRef.current = new SpeechRecognition();
    
    recognitionRef.current.continuous = true;
    recognitionRef.current.interimResults = true;
    recognitionRef.current.lang = 'en-US';

    baseTextRef.current = inputMessage ? `${inputMessage} ` : '';

    recognitionRef.current.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
            transcript += event.results[i][0].transcript;
        }
        setInputMessage(baseTextRef.current + transcript);
    };
    
    recognitionRef.current.onstart = () => setIsListening(true);

    recognitionRef.current.onend = () => {
      setIsListening(false);
      // Let it be recreated on next click to ensure a clean state
    };

    recognitionRef.current.onerror = (event) => {
      console.error('Speech recognition error:', event.error, event.message);
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicError("Microphone access denied. Please enable it in your browser settings to use voice input.");
      } else if (event.error === 'no-speech') {
        setMicError("No speech was detected. Please try again.");
      } else {
        setMicError(`An error occurred: ${event.error}. Please try again.`);
      }
      setIsListening(false);
    };

    recognitionRef.current.start();
  }, [isListening, isSpeechRecognitionSupported, inputMessage]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isListening) {
      recognitionRef.current?.stop();
    }
    if (inputMessage.trim() && !isThinking) {
      onSendMessage(inputMessage.trim());
      setInputMessage('');
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSubmit(e as unknown as React.FormEvent);
    }
  };

  const micButtonClasses = [
    'p-3 rounded-full transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background disabled:opacity-50 disabled:cursor-not-allowed',
    isListening
      ? 'bg-accent/20 text-accent scale-110 shadow-lg shadow-accent/30'
      : micError
      ? 'text-accent hover:bg-accent/10 focus:ring-accent'
      : 'text-text-main/60 hover:bg-surface-light hover:text-text-main focus:ring-primary',
    isThinking ? '' : 'hover:scale-110'
  ].join(' ');

  return (
    <div className="flex flex-col h-full bg-background">
      <header className="p-4 z-10 flex justify-between items-center bg-background border-b border-primary/30">
        {isAuthenticated ? (
            <button
              onClick={onMenuClick}
              className="md:hidden flex items-center gap-2 px-3 py-2 text-sm font-medium text-text-main bg-surface-mid rounded-lg hover:bg-surface-mid transition-all"
              aria-label="Toggle menu"
            >
              <MenuIcon />
            </button>
        ) : <div />} 
        
        <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <ExportMenu chatHistory={chatHistory} />
            <ReplyLanguageSelector
              currentLanguage={replyLanguage}
              onSetLanguage={onSetReplyLanguage}
            />
            <button
              onClick={() => onSetMode(currentMode === 'dark' ? 'light' : 'dark')}
              className="flex items-center justify-center p-2 text-text-main bg-surface-mid rounded-lg hover:bg-surface-mid transition-all"
              aria-label={`Switch to ${currentMode === 'dark' ? 'light' : 'dark'} mode`}
              title={`Switch to ${currentMode === 'dark' ? 'light' : 'dark'} mode`}
            >
              {currentMode === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <VoiceSelector
              currentVoiceId={voiceId}
              onSetVoiceId={onSetVoiceId}
              isVoiceConfigured={isVoiceConfigured}
              isVoiceEnabled={isVoiceEnabled}
              onToggleVoice={onToggleVoice}
            />
            <ThemeSwitcher currentTheme={currentTheme} onSetTheme={onSetTheme} />
            {isAuthenticated ? (
            <button
                onClick={onLogoutClick}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-text-main bg-surface-mid rounded-lg hover:bg-surface-mid transition-all"
                aria-label="Logout"
            >
                <LogoutIcon />
                <span className="hidden sm:inline">Logout</span>
            </button>
            ) : (
            <button
                onClick={onLoginClick}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-primary bg-surface-mid rounded-lg hover:bg-surface-mid transition-all"
                aria-label="Login"
            >
                <LoginIcon />
                <span>Login</span>
            </button>
            )}
        </div>
      </header>

      <div ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {chatHistory.map((msg, index) => {
            const canRegenerate = msg.role === 'assistant' && 
                                index > 0 && 
                                chatHistory[index - 1]?.role === 'user' &&
                                !msg.isTyping && 
                                !isThinking;

            return (
              <Message
                key={index}
                role={msg.role}
                content={msg.content}
                translatedContent={msg.translatedContent}
                detectedLanguage={msg.detectedLanguage}
                isTyping={msg.isTyping}
                audioUrl={msg.audioUrl}
                isGeneratingAudio={msg.isGeneratingAudio}
                onRegenerate={canRegenerate ? () => onRegenerateResponse(index) : undefined}
              />
            )
        })}
        {error && <div className="text-accent p-3 bg-accent/20 border border-accent/50 rounded-lg">{error}</div>}
      </div>
      <div className="p-4 md:p-6 border-t border-primary/30 bg-background">
        <form onSubmit={handleSubmit} className="flex items-center space-x-3">
          <textarea
            ref={inputRef}
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={isThinking ? "Generating response..." : "Ask a question about the portfolio..."}
            rows={1}
            className="flex-1 bg-surface-light border border-primary/50 rounded-lg p-3 resize-none focus:ring-2 focus:ring-primary focus:border-primary transition-all duration-200 disabled:opacity-50"
            disabled={isThinking}
            style={{ minHeight: '48px', maxHeight: '200px' }}
            onInput={(e) => {
                const target = e.target as HTMLTextAreaElement;
                target.style.height = 'auto';
                target.style.height = `${target.scrollHeight}px`;
            }}
          />
           <button
            type="button"
            onClick={handleToggleListening}
            disabled={!isSpeechRecognitionSupported || isThinking}
            className={micButtonClasses}
            aria-label={isListening ? 'Stop listening' : 'Start voice input'}
            title={
                !isSpeechRecognitionSupported 
                ? "Voice input not supported by this browser" 
                : micError 
                ? micError
                : (isListening ? 'Stop listening' : 'Start voice input')
            }
          >
            {isListening ? (
              <IoMdMicOff className="h-6 w-6" />
            ) : (
              <FaMicrophone className="h-6 w-6" />
            )}
          </button>
          {isThinking ? (
             <button
                type="button"
                onClick={onStopGenerating}
                className="bg-accent/80 hover:bg-accent text-white font-bold p-3 rounded-full transition-all duration-200 shadow-lg shadow-accent/30 hover:shadow-accent/50 focus:outline-none focus:ring-4 focus:ring-accent/50"
                aria-label="Stop generating"
                title="Stop generating"
              >
                <StopIcon />
              </button>
          ) : (
            <button
              type="submit"
              disabled={!inputMessage.trim()}
              className="bg-primary hover:brightness-110 disabled:bg-surface-light disabled:text-text-main/50 disabled:cursor-not-allowed text-background font-bold p-3 rounded-full transition-all duration-200 shadow-lg shadow-primary/30 hover:shadow-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/50 hover:scale-105 active:scale-95"
              aria-label="Send message"
            >
              <SendIcon />
            </button>
          )}

        </form>
        {micError && (
            <p className="text-xs text-accent text-center mt-2">{micError}</p>
        )}
      </div>
    </div>
  );
};