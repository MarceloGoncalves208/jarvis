'use client';

import { useState, useRef, useEffect, KeyboardEvent } from 'react';
import { VoiceButton } from './VoiceButton';

interface ChatInputProps {
  onSend: (message: string) => void;
  disabled?: boolean;
  isListening?: boolean;
  transcript?: string;
  onToggleVoice?: () => void;
}

export function ChatInput({
  onSend,
  disabled = false,
  isListening = false,
  transcript = '',
  onToggleVoice,
}: ChatInputProps) {
  const [input, setInput] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Update input when transcript changes
  useEffect(() => {
    if (transcript) {
      setInput(transcript);
    }
  }, [transcript]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (trimmed && !disabled) {
      onSend(trimmed);
      setInput('');
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
    }
  };

  return (
    <div className="flex items-end gap-3 bg-jarvis-bgLight rounded-2xl border border-jarvis-ring/20 p-3">
      {/* Text input */}
      <textarea
        ref={textareaRef}
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={handleKeyDown}
        onInput={handleInput}
        placeholder={isListening ? 'Listening...' : 'Type a message...'}
        disabled={disabled || isListening}
        rows={1}
        className={`flex-1 bg-transparent text-white placeholder-jarvis-ring/50 resize-none outline-none min-h-[24px] max-h-[200px] ${
          isListening ? 'text-jarvis-listening' : ''
        }`}
      />

      {/* Voice button */}
      <div className="relative">
        <VoiceButton
          isListening={isListening}
          onToggle={onToggleVoice || (() => {})}
          disabled={disabled}
        />
      </div>

      {/* Send button */}
      <button
        type="button"
        onClick={handleSend}
        disabled={disabled || !input.trim() || isListening}
        className={`p-2 rounded-full transition-colors ${
          disabled || !input.trim() || isListening
            ? 'bg-jarvis-ring/20 text-jarvis-ring/50 cursor-not-allowed'
            : 'bg-jarvis-core text-jarvis-bg hover:bg-jarvis-active'
        }`}
      >
        {disabled && !isListening ? (
          // Loading spinner
          <svg
            className="w-5 h-5 animate-spin"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
            />
          </svg>
        ) : (
          // Send icon
          <svg
            className="w-5 h-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
            />
          </svg>
        )}
      </button>
    </div>
  );
}
