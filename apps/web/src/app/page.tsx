'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useConversationStore } from '@/stores/conversation';
import { ChatMessage } from '@/components/ChatMessage';
import { ChatInput } from '@/components/ChatInput';
import { JarvisOrb } from '@/components/JarvisOrb';
import { useStreamChat } from '@/hooks/useStreamChat';
import { useVoice } from '@/hooks/useVoice';

export default function Home() {
  const { messages, isLoading, addMessage, setLoading } = useConversationStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [orbState, setOrbState] = useState<'idle' | 'listening' | 'processing' | 'speaking'>('idle');
  const [streamingContent, setStreamingContent] = useState('');

  // Voice integration
  const [voiceTranscript, setVoiceTranscript] = useState('');
  const {
    isListening,
    isSpeaking,
    transcript,
    startListening,
    stopListening,
    speak,
    toggleListening,
  } = useVoice({
    onTranscript: (text, isFinal) => {
      setVoiceTranscript(text);
      if (isFinal && text.trim()) {
        // Auto-send when final transcript
        stopListening();
        handleSend(text);
      }
    },
    onListenStart: () => {
      setOrbState('listening');
    },
    onListenEnd: () => {
      if (orbState === 'listening') {
        setOrbState('idle');
      }
    },
    onSpeakStart: () => {
      setOrbState('speaking');
    },
    onSpeakEnd: () => {
      setOrbState('idle');
    },
  });

  // Streaming chat
  const { sendMessage: sendStreamMessage, isStreaming } = useStreamChat({
    onStart: () => {
      setOrbState('processing');
    },
    onToken: () => {
      setOrbState('speaking');
    },
    onComplete: (fullResponse) => {
      addMessage({ role: 'assistant', content: fullResponse });
      setStreamingContent('');

      // Speak the response if voice was used
      // Uncomment to enable auto-speak: speak(fullResponse);
      setTimeout(() => setOrbState('idle'), 1000);
    },
    onError: () => {
      addMessage({
        role: 'assistant',
        content: 'Sorry, I encountered an error. Please try again.',
      });
      setStreamingContent('');
      setOrbState('idle');
    },
  });

  // Update streaming content
  useEffect(() => {
    if (isStreaming) {
      // Streaming content is handled by onToken callback
    }
  }, [isStreaming]);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  // Clear voice transcript when not listening
  useEffect(() => {
    if (!isListening) {
      setVoiceTranscript('');
    }
  }, [isListening]);

  const handleSend = useCallback(async (content: string) => {
    // Add user message
    addMessage({ role: 'user', content });
    setLoading(true);
    setVoiceTranscript('');

    try {
      // Use streaming API
      const response = await sendStreamMessage(content, messages);
      setStreamingContent(response);
    } catch {
      // Error handled in onError callback
    } finally {
      setLoading(false);
    }
  }, [addMessage, setLoading, sendStreamMessage, messages]);

  const handleToggleVoice = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  return (
    <div className="flex-1 flex flex-col items-center p-4">
      {/* Orb Section */}
      <div className="flex-shrink-0 py-8">
        <JarvisOrb state={orbState} size={200} />
      </div>

      {/* Chat History */}
      <div className="flex-1 w-full max-w-3xl overflow-y-auto px-4 space-y-4">
        {messages.length === 0 && !isStreaming ? (
          <div className="text-center text-jarvis-ring/60 py-8">
            <p className="text-lg">Hello! I'm Jarvis, your personal AI assistant.</p>
            <p className="text-sm mt-2">Ask me anything or give me a task.</p>
            <p className="text-xs mt-4 text-jarvis-ring/40">
              Tip: Click the microphone button to use voice input
            </p>
          </div>
        ) : (
          <>
            {messages.map((message, index) => (
              <ChatMessage key={index} message={message} />
            ))}
            {/* Streaming message */}
            {isStreaming && streamingContent && (
              <ChatMessage
                message={{
                  role: 'assistant',
                  content: streamingContent,
                }}
              />
            )}
          </>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Section */}
      <div className="w-full max-w-3xl px-4 py-4">
        <ChatInput
          onSend={handleSend}
          disabled={isLoading || isStreaming}
          isListening={isListening}
          transcript={voiceTranscript}
          onToggleVoice={handleToggleVoice}
        />
      </div>
    </div>
  );
}
