// Web Speech Synthesis API wrapper for voice output

export interface SpeechSynthesisOptions {
  voice?: string;
  language?: string;
  rate?: number;
  pitch?: number;
  volume?: number;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (error: Error) => void;
  onBoundary?: (charIndex: number) => void;
}

// Check if speech synthesis is supported
export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

// Get available voices
export function getVoices(): Promise<SpeechSynthesisVoice[]> {
  return new Promise((resolve) => {
    if (!isSpeechSynthesisSupported()) {
      resolve([]);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      resolve(voices);
      return;
    }

    // Wait for voices to load
    window.speechSynthesis.onvoiceschanged = () => {
      resolve(window.speechSynthesis.getVoices());
    };

    // Timeout fallback
    setTimeout(() => {
      resolve(window.speechSynthesis.getVoices());
    }, 1000);
  });
}

// Find best voice for language
export async function findBestVoice(
  language: string = 'en-US'
): Promise<SpeechSynthesisVoice | null> {
  const voices = await getVoices();

  // Prefer voices that match the language exactly
  const exactMatch = voices.find(
    (v) => v.lang === language && v.localService
  );
  if (exactMatch) return exactMatch;

  // Then try language prefix match
  const langPrefix = language.split('-')[0];
  const prefixMatch = voices.find(
    (v) => v.lang.startsWith(langPrefix) && v.localService
  );
  if (prefixMatch) return prefixMatch;

  // Any matching voice
  const anyMatch = voices.find((v) => v.lang.startsWith(langPrefix));
  if (anyMatch) return anyMatch;

  // Default to first available
  return voices[0] || null;
}

// Speech synthesis manager class
export class SpeechSynthesisManager {
  private options: SpeechSynthesisOptions;
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking = false;
  private preferredVoice: SpeechSynthesisVoice | null = null;

  constructor(options: SpeechSynthesisOptions = {}) {
    this.options = {
      rate: 1.0,
      pitch: 1.0,
      volume: 1.0,
      language: 'en-US',
      ...options,
    };
  }

  // Initialize and find preferred voice
  async init(): Promise<void> {
    if (!isSpeechSynthesisSupported()) {
      console.warn('Speech synthesis not supported');
      return;
    }

    this.preferredVoice = await findBestVoice(this.options.language);
  }

  // Speak text
  speak(text: string): void {
    if (!isSpeechSynthesisSupported()) {
      this.options.onError?.(new Error('Speech synthesis not supported'));
      return;
    }

    // Cancel any ongoing speech
    this.stop();

    const utterance = new SpeechSynthesisUtterance(text);

    // Apply options
    if (this.preferredVoice) {
      utterance.voice = this.preferredVoice;
    }
    utterance.lang = this.options.language || 'en-US';
    utterance.rate = this.options.rate || 1.0;
    utterance.pitch = this.options.pitch || 1.0;
    utterance.volume = this.options.volume || 1.0;

    // Event handlers
    utterance.onstart = () => {
      this.isSpeaking = true;
      this.options.onStart?.();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.currentUtterance = null;
      this.options.onEnd?.();
    };

    utterance.onerror = (event) => {
      this.isSpeaking = false;
      this.currentUtterance = null;
      this.options.onError?.(new Error(`Speech error: ${event.error}`));
    };

    utterance.onboundary = (event) => {
      this.options.onBoundary?.(event.charIndex);
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  // Stop speaking
  stop(): void {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
    }
    this.isSpeaking = false;
    this.currentUtterance = null;
  }

  // Pause speaking
  pause(): void {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.pause();
    }
  }

  // Resume speaking
  resume(): void {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.resume();
    }
  }

  // Check if speaking
  getIsSpeaking(): boolean {
    return this.isSpeaking;
  }

  // Update options
  setRate(rate: number): void {
    this.options.rate = Math.max(0.1, Math.min(10, rate));
  }

  setPitch(pitch: number): void {
    this.options.pitch = Math.max(0, Math.min(2, pitch));
  }

  setVolume(volume: number): void {
    this.options.volume = Math.max(0, Math.min(1, volume));
  }

  async setLanguage(language: string): Promise<void> {
    this.options.language = language;
    this.preferredVoice = await findBestVoice(language);
  }

  // Cleanup
  destroy(): void {
    this.stop();
  }
}
