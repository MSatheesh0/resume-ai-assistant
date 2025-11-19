import React, { useState, useRef, useEffect } from 'react';
import { VOICES, type Voice } from '../types';
import { SpeakerOnIcon, SpeakerOffIcon, CheckIcon } from './icons';

interface VoiceSelectorProps {
  currentVoiceId: string;
  onSetVoiceId: (voiceId: string) => void;
  isVoiceConfigured: boolean;
  isVoiceEnabled: boolean;
  onToggleVoice: () => void;
}

export const VoiceSelector: React.FC<VoiceSelectorProps> = ({
  currentVoiceId,
  onSetVoiceId,
  isVoiceConfigured,
  isVoiceEnabled,
  onToggleVoice,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const femaleVoices = VOICES.filter(v => v.gender === 'female');
  const maleVoices = VOICES.filter(v => v.gender === 'male');

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);
  
  const handleVoiceChange = (voiceId: string) => {
    onSetVoiceId(voiceId);
    setIsOpen(false);
  };

  const VoiceList: React.FC<{ voices: Voice[] }> = ({ voices }) => (
    <>
      {voices.map(voice => (
        <button
          key={voice.id}
          onClick={() => handleVoiceChange(voice.id)}
          className={`w-full text-left flex items-center justify-between p-2 rounded-md text-sm font-medium transition-colors ${
            currentVoiceId === voice.id
              ? 'bg-primary/20 text-primary'
              : 'text-text-main/80 hover:bg-surface-light'
          }`}
        >
          <span>{voice.name}</span>
          {currentVoiceId === voice.id && <CheckIcon />}
        </button>
      ))}
    </>
  );

  return (
    <div ref={wrapperRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={!isVoiceConfigured}
        className="flex items-center justify-center p-2 text-text-main bg-surface-mid rounded-lg hover:bg-surface-mid transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label={isVoiceConfigured ? "Change voice" : "Voice feature disabled"}
        title={isVoiceConfigured ? "Change voice" : "Voice reply is disabled. Please configure the ELEVENLABS_API_KEY."}
      >
        <SpeakerOnIcon />
      </button>

      {isOpen && isVoiceConfigured && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-surface-mid rounded-lg shadow-2xl border border-primary/30 p-2 z-50 animate-fade-in-up">
          <div className="flex items-center justify-between px-2 pb-2 border-b border-primary/20">
            <label htmlFor="voice-toggle" className="text-sm font-semibold text-text-main/80 cursor-pointer">
                Voice Reply
            </label>
            <button
                id="voice-toggle"
                onClick={onToggleVoice}
                className={`p-1.5 rounded-full transition-colors ${isVoiceEnabled ? 'text-primary' : 'text-text-main/50 hover:bg-surface-light'}`}
                title={isVoiceEnabled ? 'Disable Voice' : 'Enable Voice'}
            >
                {isVoiceEnabled ? <SpeakerOnIcon /> : <SpeakerOffIcon />}
            </button>
          </div>
          <div className="mt-2 max-h-60 overflow-y-auto">
            <p className="text-xs font-semibold text-text-main/60 px-2 pb-1">Female Voices</p>
            <div className="space-y-1 mb-2">
                <VoiceList voices={femaleVoices} />
            </div>
             <p className="text-xs font-semibold text-text-main/60 px-2 pb-1">Male Voices</p>
            <div className="space-y-1">
                <VoiceList voices={maleVoices} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};