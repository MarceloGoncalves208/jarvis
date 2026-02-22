'use client';

import { Message } from '@/stores/conversation';

interface ChatMessageProps {
  message: Message;
}

export function ChatMessage({ message }: ChatMessageProps) {
  const isUser = message.role === 'user';

  return (
    <div
      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
    >
      <div
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser
            ? 'bg-jarvis-core/20 text-white border border-jarvis-core/30'
            : 'bg-jarvis-bgLight text-white border border-jarvis-ring/20'
        }`}
      >
        {/* Role indicator */}
        <div
          className={`text-xs mb-1 ${
            isUser ? 'text-jarvis-core' : 'text-jarvis-ring'
          }`}
        >
          {isUser ? 'You' : 'Jarvis'}
        </div>

        {/* Message content */}
        <div className="text-sm whitespace-pre-wrap">{message.content}</div>

        {/* Timestamp */}
        {message.timestamp && (
          <div className="text-xs text-jarvis-ring/50 mt-2 text-right">
            {new Date(message.timestamp).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </div>
        )}
      </div>
    </div>
  );
}
