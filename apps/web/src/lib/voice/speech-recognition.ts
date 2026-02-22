// Web Speech API wrapper for voice input
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SpeechRecognitionInstance = any;

export interface SpeechRecognitionResult {
  transcript: string;
  confidence: number;
  isFinal: boolean;
}

export interface SpeechRecognitionOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
  onResult?: (result: SpeechRecognitionResult) => void;
  onError?: (error: Error) => void;
  onStart?: () => void;
  onEnd?: () => void;
}

// Check if speech recognition is supported
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return !!(window as any).SpeechRecognition || !!(window as any).webkitSpeechRecognition;
}

// Create speech recognition instance
export function createSpeechRecognition(
  options: SpeechRecognitionOptions = {}
): SpeechRecognitionInstance | null {
  if (!isSpeechRecognitionSupported()) {
    console.warn('Speech recognition is not supported in this browser');
    return null;
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const SpeechRecognitionClass = (window as any).SpeechRecognition ||
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).webkitSpeechRecognition;

  const recognition = new SpeechRecognitionClass();

  // Configure recognition
  recognition.lang = options.language || 'en-US';
  recognition.continuous = options.continuous ?? false;
  recognition.interimResults = options.interimResults ?? true;
  recognition.maxAlternatives = 1;

  // Event handlers
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recognition.onresult = (event: any) => {
    const result = event.results[event.results.length - 1];
    const transcript = result[0].transcript;
    const confidence = result[0].confidence;
    const isFinal = result.isFinal;

    options.onResult?.({
      transcript,
      confidence,
      isFinal,
    });
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  recognition.onerror = (event: any) => {
    const error = new Error(`Speech recognition error: ${event.error}`);
    options.onError?.(error);
  };

  recognition.onstart = () => {
    options.onStart?.();
  };

  recognition.onend = () => {
    options.onEnd?.();
  };

  return recognition;
}

// Speech recognition manager class
export class SpeechRecognitionManager {
  private recognition: SpeechRecognitionInstance | null = null;
  private isListening = false;
  private options: SpeechRecognitionOptions;

  constructor(options: SpeechRecognitionOptions = {}) {
    this.options = options;
  }

  // Initialize recognition
  init(): boolean {
    if (this.recognition) return true;

    this.recognition = createSpeechRecognition({
      ...this.options,
      onStart: () => {
        this.isListening = true;
        this.options.onStart?.();
      },
      onEnd: () => {
        this.isListening = false;
        this.options.onEnd?.();
      },
    });

    return this.recognition !== null;
  }

  // Start listening
  start(): void {
    if (!this.init()) {
      this.options.onError?.(new Error('Speech recognition not supported'));
      return;
    }

    if (this.isListening) {
      this.stop();
    }

    try {
      this.recognition?.start();
    } catch (error) {
      this.options.onError?.(error as Error);
    }
  }

  // Stop listening
  stop(): void {
    try {
      this.recognition?.stop();
    } catch {
      // Ignore errors when stopping
    }
    this.isListening = false;
  }

  // Abort recognition
  abort(): void {
    try {
      this.recognition?.abort();
    } catch {
      // Ignore errors when aborting
    }
    this.isListening = false;
  }

  // Check if listening
  getIsListening(): boolean {
    return this.isListening;
  }

  // Update options
  setLanguage(language: string): void {
    if (this.recognition) {
      this.recognition.lang = language;
    }
    this.options.language = language;
  }

  // Cleanup
  destroy(): void {
    this.abort();
    this.recognition = null;
  }
}
