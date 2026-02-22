'use client';

import { useState, useCallback, useRef, useEffect } from 'react';
import {
  SpeechRecognitionManager,
  SpeechSynthesisManager,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
} from '@/lib/voice';

interface UseVoiceOptions {
  language?: string;
  onTranscript?: (transcript: string, isFinal: boolean) => void;
  onSpeakStart?: () => void;
  onSpeakEnd?: () => void;
  onListenStart?: () => void;
  onListenEnd?: () => void;
  onError?: (error: Error) => void;
}

export function useVoice(options: UseVoiceOptions = {}) {
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionManager | null>(null);
  const synthesisRef = useRef<SpeechSynthesisManager | null>(null);

  // Initialize on mount
  useEffect(() => {
    const supported =
      isSpeechRecognitionSupported() || isSpeechSynthesisSupported();
    setIsSupported(supported);

    // Initialize speech recognition
    if (isSpeechRecognitionSupported()) {
      recognitionRef.current = new SpeechRecognitionManager({
        language: options.language || 'en-US',
        continuous: false,
        interimResults: true,
        onResult: (result) => {
          setTranscript(result.transcript);
          options.onTranscript?.(result.transcript, result.isFinal);
        },
        onStart: () => {
          setIsListening(true);
          options.onListenStart?.();
        },
        onEnd: () => {
          setIsListening(false);
          options.onListenEnd?.();
        },
        onError: (error) => {
          setIsListening(false);
          options.onError?.(error);
        },
      });
    }

    // Initialize speech synthesis
    if (isSpeechSynthesisSupported()) {
      synthesisRef.current = new SpeechSynthesisManager({
        language: options.language || 'en-US',
        rate: 1.0,
        pitch: 1.0,
        onStart: () => {
          setIsSpeaking(true);
          options.onSpeakStart?.();
        },
        onEnd: () => {
          setIsSpeaking(false);
          options.onSpeakEnd?.();
        },
        onError: (error) => {
          setIsSpeaking(false);
          options.onError?.(error);
        },
      });

      synthesisRef.current.init();
    }

    // Cleanup
    return () => {
      recognitionRef.current?.destroy();
      synthesisRef.current?.destroy();
    };
  }, [options.language]);

  // Start listening
  const startListening = useCallback(() => {
    if (!recognitionRef.current) {
      options.onError?.(new Error('Speech recognition not available'));
      return;
    }
    setTranscript('');
    recognitionRef.current.start();
  }, [options]);

  // Stop listening
  const stopListening = useCallback(() => {
    recognitionRef.current?.stop();
  }, []);

  // Toggle listening
  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Speak text
  const speak = useCallback((text: string) => {
    if (!synthesisRef.current) {
      options.onError?.(new Error('Speech synthesis not available'));
      return;
    }
    synthesisRef.current.speak(text);
  }, [options]);

  // Stop speaking
  const stopSpeaking = useCallback(() => {
    synthesisRef.current?.stop();
  }, []);

  // Set language
  const setLanguage = useCallback(async (language: string) => {
    if (recognitionRef.current) {
      recognitionRef.current.setLanguage(language);
    }
    if (synthesisRef.current) {
      await synthesisRef.current.setLanguage(language);
    }
  }, []);

  return {
    // State
    isListening,
    isSpeaking,
    transcript,
    isSupported,

    // Recognition
    startListening,
    stopListening,
    toggleListening,

    // Synthesis
    speak,
    stopSpeaking,

    // Config
    setLanguage,
  };
}
