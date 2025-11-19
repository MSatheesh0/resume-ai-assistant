import React, { useState } from 'react';
import { UserIcon, AssistantIcon, CopyIcon, CheckIcon, SpeakerOnIcon, SpinnerIcon, RegenerateIcon } from './icons';

interface MessageProps {
  role: 'user' | 'assistant';
  content: string;
  translatedContent?: string;
  detectedLanguage?: string;
  isTyping?: boolean;
  audioUrl?: string;
  isGeneratingAudio?: boolean;
  onRegenerate?: () => void;
}

export const Message: React.FC<MessageProps> = ({ role, content, translatedContent, detectedLanguage, isTyping = false, audioUrl, isGeneratingAudio, onRegenerate }) => {
  const isUser = role === 'user';
  const [isCopied, setIsCopied] = useState(false);
  const displayContent = translatedContent || content;

  const handleCopy = () => {
    if (navigator.clipboard && displayContent) {
      navigator.clipboard.writeText(displayContent).then(() => {
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000); // Reset icon after 2 seconds
      }).catch(err => {
        console.error('Failed to copy text: ', err);
      });
    }
  };

  const handlePlayAudio = () => {
    if (audioUrl) {
        const audio = new Audio(audioUrl);
        audio.play();
    }
  };

  const formatContent = (text: string) => {
    const lines = text.split('\n');
    const elements: React.ReactNode[] = [];
    let currentList: string[] = [];

    const flushList = () => {
      if (currentList.length > 0) {
        elements.push(
          <ul key={`ul-${elements.length}`} className="list-disc pl-6 space-y-2 my-3">
            {currentList.map((item, index) => (
              <li key={index}>{parseInlineMarkdown(item)}</li>
            ))}
          </ul>
        );
        currentList = [];
      }
    };

    const parseInlineMarkdown = (line: string): React.ReactNode => {
      // Split by **bold text** capture group, and filter out empty strings
      const parts = line.split(/(\*\*.*?\*\*)/g).filter(part => part);
      return parts.map((part, i) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={i} className="font-semibold">{part.slice(2, -2)}</strong>;
        }
        return part;
      });
    };
    
    const renderProjectHeader = (line: string, headingLevel: number, key: number) => {
        const TitleComponent = `h${headingLevel}` as React.ElementType;
        const titleClass = {
            1: "text-2xl font-bold mt-8 mb-4 text-primary",
            2: "text-xl font-bold mt-6 mb-3 text-secondary",
            3: "text-lg font-bold mt-4 mb-2 text-accent",
        }[headingLevel] || "";
        
        return <TitleComponent key={key} className={titleClass}>{parseInlineMarkdown(line.substring(headingLevel + 1))}</TitleComponent>;
    };

    lines.forEach((line, index) => {
      if (line.trim().startsWith('* ') || line.trim().startsWith('- ') || line.trim().startsWith('• ')) {
        currentList.push(line.trim().substring(2));
        return;
      }

      flushList();

      if (line.trim().startsWith('### ')) {
        elements.push(renderProjectHeader(line.trim(), 3, index));
      } else if (line.trim().startsWith('## ')) {
        elements.push(renderProjectHeader(line.trim(), 2, index));
      } else if (line.trim().startsWith('# ')) {
        elements.push(renderProjectHeader(line.trim(), 1, index));
      } else if (line.trim() !== '') {
        elements.push(<p key={index} className="whitespace-pre-wrap my-1">{parseInlineMarkdown(line)}</p>);
      }
    });

    flushList(); // Flush any remaining list at the end of the text

    return elements;
  };

  if (role === 'assistant' && isTyping) {
    return (
      <div className="flex items-start gap-2 group chat-bubble-animate">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-surface-light flex items-center justify-center border border-primary/50">
          <AssistantIcon />
        </div>
        <div className="bg-surface-mid rounded-xl p-4 shadow-md rounded-bl-none">
            <div className="typing-bubble">
              <div className="dot"></div>
              <div className="dot"></div>
              <div className="dot"></div>
            </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-start gap-2 ${isUser ? 'justify-end' : 'group'} chat-bubble-animate`}>
      {!isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-surface-light flex items-center justify-center border border-primary/50">
          <AssistantIcon />
        </div>
      )}
      <div
        className={`max-w-xl lg:max-w-3xl rounded-xl p-4 shadow-md ${
          isUser
            ? 'bg-gradient-to-br from-gradient-start to-gradient-end text-background font-semibold rounded-br-none'
            : 'bg-gradient-to-br from-surface-light to-surface-mid border border-primary/30 text-text-main rounded-bl-none'
        }`}
      >
        <div className="prose-styles">{formatContent(displayContent)}</div>
        {isUser && detectedLanguage && (
            <span className="text-xs text-background/80 mt-2 block opacity-70">
                (Translated from {detectedLanguage})
            </span>
        )}
      </div>

      {!isUser && content && (
         <div className="self-center flex-shrink-0 flex flex-col items-center gap-1">
            {isGeneratingAudio && (
                <div className="p-1.5 text-text-main/50" title="Generating audio...">
                    <SpinnerIcon />
                </div>
            )}
            {audioUrl && !isGeneratingAudio && (
                 <button 
                    onClick={handlePlayAudio}
                    className="p-1.5 text-text-main/50 rounded-full hover:bg-surface-light hover:text-text-main transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100"
                    aria-label="Play audio"
                    title="Play audio"
                >
                    <SpeakerOnIcon />
                </button>
            )}
            <button 
                onClick={handleCopy}
                className="p-1.5 text-text-main/50 rounded-full hover:bg-surface-light hover:text-text-main transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100"
                aria-label="Copy message"
                title="Copy message"
            >
                {isCopied ? <CheckIcon /> : <CopyIcon />}
            </button>
             {onRegenerate && (
                <button 
                    onClick={onRegenerate}
                    className="p-1.5 text-text-main/50 rounded-full hover:bg-surface-light hover:text-text-main transition-all duration-200 opacity-0 group-hover:opacity-100 focus:opacity-100"
                    aria-label="Regenerate response"
                    title="Regenerate response"
                >
                    <RegenerateIcon />
                </button>
            )}
         </div>
      )}

      {isUser && (
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-secondary flex items-center justify-center border border-primary/50">
          <UserIcon />
        </div>
      )}
    </div>
  );
};