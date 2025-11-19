import React, { useState, useRef, useEffect } from 'react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { type ChatMessage } from '../types';
import { ExportIcon, PdfIcon, TxtIcon } from './icons';

interface ExportMenuProps {
  chatHistory: ChatMessage[];
}

export const ExportMenu: React.FC<ExportMenuProps> = ({ chatHistory }) => {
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
  }, []);

  const getThemeColors = () => {
    const rootStyles = getComputedStyle(document.documentElement);
    // FIX: Explicitly define the return type as a tuple [number, number, number] to match the expected type for jspdf-autotable colors.
    const toRgb = (hsl: string): [number, number, number] => {
      let sep = hsl.indexOf(",") > -1 ? "," : " ";
      let hslParts = hsl.substr(4).split(")")[0].split(sep);
      let h = parseInt(hslParts[0]),
        s = parseInt(hslParts[1]) / 100,
        l = parseInt(hslParts[2]) / 100;
      let c = (1 - Math.abs(2 * l - 1)) * s,
        x = c * (1 - Math.abs((h / 60) % 2 - 1)),
        m = l - c / 2,
        r = 0, g = 0, b = 0;

      if (0 <= h && h < 60) [r, g, b] = [c, x, 0];
      else if (60 <= h && h < 120) [r, g, b] = [x, c, 0];
      else if (120 <= h && h < 180) [r, g, b] = [0, c, x];
      else if (180 <= h && h < 240) [r, g, b] = [0, x, c];
      else if (240 <= h && h < 300) [r, g, b] = [x, 0, c];
      else if (300 <= h && h < 360) [r, g, b] = [c, 0, x];

      return [
        Math.round((r + m) * 255),
        Math.round((g + m) * 255),
        Math.round((b + m) * 255)
      ];
    };

    return {
      primary: toRgb(`hsl(${rootStyles.getPropertyValue('--color-primary')})`),
      text: toRgb(`hsl(${rootStyles.getPropertyValue('--color-text-main')})`),
      background: toRgb(`hsl(${rootStyles.getPropertyValue('--color-background')})`)
    };
  };

  // KEEP TXT EXPORT SAME — YOU SAID IT WORKS PERFECTLY
  const exportToTxt = () => {
    const content = chatHistory
      .map(msg => `[${msg.timestamp.toLocaleString()}] ${msg.role === 'user' ? 'You' : 'Assistant'}:\n${msg.translatedContent || msg.content}\n`)
      .join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'chat-history.txt';
    link.click();
    setIsOpen(false);
  };

  // UPDATED PDF EXPORT — FIXED TO INCLUDE BOTH USER + ASSISTANT
  const exportToPdf = () => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const colors = getThemeColors();

    const messagesToExport = chatHistory
      .filter(msg => (msg.translatedContent || msg.content)?.trim() !== '' && !msg.isTyping)
      .map(msg => [
        msg.timestamp.toLocaleString(),
        msg.role === 'user' ? 'User' : 'Assistant',
        msg.translatedContent || msg.content
      ]);

    autoTable(doc, {
      head: [['Timestamp', 'Sender', 'Message']],
      body: messagesToExport,
      startY: 40,
      theme: 'striped',
      styles: {
        font: 'helvetica',
        fontSize: 10,
        textColor: [40, 40, 40],
        overflow: 'linebreak',
        cellWidth: 'wrap'
      },
      headStyles: {
        fillColor: colors.primary,
        textColor: colors.background,
        fontStyle: 'bold'
      },
      margin: { left: 20, right: 20 }
    });

    doc.setFontSize(18);
    doc.setTextColor(colors.primary[0], colors.primary[1], colors.primary[2]);
    doc.text('Chat History', 20, 25);

    doc.save('chat-history.pdf');
    setIsOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-center p-2 text-text-main bg-surface-mid rounded-lg hover:bg-surface-mid transition-all"
      >
        <ExportIcon />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-surface-mid rounded-lg shadow-2xl border border-primary/30 p-2 z-50 animate-fade-in-up">
          <p className="text-xs font-semibold text-text-main/60 px-2 pb-1">Export Chat As</p>

          <button
            onClick={exportToTxt}
            className="w-full text-left flex items-center gap-3 p-2 rounded-md text-sm font-medium hover:bg-surface-light"
          >
            <TxtIcon /> Text (.txt)
          </button>

          <button
            onClick={exportToPdf}
            className="w-full text-left flex items-center gap-3 p-2 rounded-md text-sm font-medium hover:bg-surface-light"
          >
            <PdfIcon /> PDF Document
          </button>
        </div>
      )}
    </div>
  );
};