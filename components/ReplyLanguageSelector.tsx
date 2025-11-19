import React, { useState, useRef, useEffect } from 'react';
import { REPLY_LANGUAGES } from '../types';
import { GlobeIcon, CheckIcon } from './icons';

interface ReplyLanguageSelectorProps {
  currentLanguage: string;
  onSetLanguage: (langCode: string) => void;
}

export const ReplyLanguageSelector: React.FC<ReplyLanguageSelectorProps> = ({
  currentLanguage,
  onSetLanguage,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);
  
  const handleLanguageChange = (langCode: string) => {
    onSetLanguage(langCode);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center p-2 text-text-main bg-surface-mid rounded-lg hover:bg-surface-mid transition-all"
        aria-label="Change response language"
        title="Change response language"
      >
        <GlobeIcon />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-56 bg-surface-mid rounded-lg shadow-2xl border border-primary/30 p-2 z-50 animate-fade-in-up">
          <p className="text-xs font-semibold text-text-main/60 px-2 pb-1">Response Language</p>
          <div className="space-y-1 max-h-60 overflow-y-auto">
            {REPLY_LANGUAGES.map(lang => (
              <button
                key={lang.code}
                onClick={() => handleLanguageChange(lang.code)}
                className={`w-full text-left flex items-center justify-between p-2 rounded-md text-sm font-medium transition-colors ${
                  currentLanguage === lang.code
                    ? 'bg-primary/20 text-primary'
                    : 'text-text-main/80 hover:bg-surface-light'
                }`}
              >
                <span>{lang.name}</span>
                {currentLanguage === lang.code && <CheckIcon />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};