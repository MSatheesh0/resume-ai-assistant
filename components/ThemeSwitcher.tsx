import React, { useState, useRef, useEffect } from 'react';
import { themes, type ThemeName } from '../types';
import { PaletteIcon, CheckIcon } from './icons';

interface ThemeSwitcherProps {
  currentTheme: ThemeName;
  onSetTheme: (theme: ThemeName) => void;
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({ currentTheme, onSetTheme }) => {
  const [isOpen, setIsOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const themeEntries = Object.entries(themes) as [ThemeName, typeof themes[ThemeName]][];

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);
  
  const handleThemeChange = (themeName: ThemeName) => {
    onSetTheme(themeName);
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center p-2 text-text-main bg-surface-mid rounded-lg hover:bg-surface-mid transition-all"
        aria-label="Change theme"
        title="Change theme"
      >
        <PaletteIcon />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-56 bg-surface-mid rounded-lg shadow-2xl border border-primary/30 p-2 z-50 animate-fade-in-up">
          <p className="text-xs font-semibold text-text-main/60 px-2 pb-1">Select a Theme</p>
          <div className="space-y-1">
            {themeEntries.map(([themeName, theme]) => (
              <button
                key={themeName}
                onClick={() => handleThemeChange(themeName)}
                className={`w-full text-left flex items-center justify-between p-2 rounded-md text-sm font-medium transition-colors ${
                  currentTheme === themeName
                    ? 'bg-primary/20 text-primary'
                    : 'text-text-main/80 hover:bg-surface-light'
                }`}
              >
                <div className="flex items-center gap-3">
                    <div
                        className="w-4 h-4 rounded-full border border-white/20"
                        style={{
                            background: `linear-gradient(45deg, ${theme.colors.primary}, ${theme.colors.secondary})`,
                        }}
                    ></div>
                    <span>{theme.name}</span>
                </div>
                {currentTheme === themeName && <CheckIcon />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};