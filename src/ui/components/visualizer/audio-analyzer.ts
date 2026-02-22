/**
 * Audio Analyzer
 * Web Audio API integration for real-time audio analysis
 */

/**
 * Audio analyzer options
 */
export interface AudioAnalyzerOptions {
  fftSize?: number;
  smoothingTimeConstant?: number;
  minDecibels?: number;
  maxDecibels?: number;
}

/**
 * Audio data
 */
export interface AudioData {
  frequencies: Float32Array;
  waveform: Float32Array;
  average: number;
  peak: number;
}

/**
 * Audio Analyzer
 * Extracts frequency and amplitude data from audio sources
 */
export class AudioAnalyzer {
  private context: AudioContext | null = null;
  private analyzer: AnalyserNode | null = null;
  private source: MediaStreamAudioSourceNode | MediaElementAudioSourceNode | null = null;
  private frequencyData: Float32Array = new Float32Array(0);
  private waveformData: Float32Array = new Float32Array(0);
  private connected: boolean = false;

  constructor(private options: AudioAnalyzerOptions = {}) {
    this.options = {
      fftSize: 256,
      smoothingTimeConstant: 0.8,
      minDecibels: -90,
      maxDecibels: -10,
      ...options,
    };
  }

  /**
   * Initialize audio context
   */
  private async initContext(): Promise<void> {
    if (this.context) return;

    this.context = new AudioContext();
    this.analyzer = this.context.createAnalyser();

    this.analyzer.fftSize = this.options.fftSize!;
    this.analyzer.smoothingTimeConstant = this.options.smoothingTimeConstant!;
    this.analyzer.minDecibels = this.options.minDecibels!;
    this.analyzer.maxDecibels = this.options.maxDecibels!;

    const bufferLength = this.analyzer.frequencyBinCount;
    this.frequencyData = new Float32Array(bufferLength);
    this.waveformData = new Float32Array(bufferLength);
  }

  /**
   * Connect to microphone
   */
  async connectMicrophone(): Promise<boolean> {
    try {
      await this.initContext();

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      this.source = this.context!.createMediaStreamSource(stream);
      this.source.connect(this.analyzer!);
      this.connected = true;

      return true;
    } catch (error) {
      console.error('Failed to connect microphone:', error);
      return false;
    }
  }

  /**
   * Connect to audio element
   */
  async connectAudioElement(element: HTMLAudioElement): Promise<boolean> {
    try {
      await this.initContext();

      // Resume context if suspended
      if (this.context!.state === 'suspended') {
        await this.context!.resume();
      }

      this.source = this.context!.createMediaElementSource(element);
      this.source.connect(this.analyzer!);
      this.analyzer!.connect(this.context!.destination);
      this.connected = true;

      return true;
    } catch (error) {
      console.error('Failed to connect audio element:', error);
      return false;
    }
  }

  /**
   * Get current audio data
   */
  getData(): AudioData {
    if (!this.analyzer || !this.connected) {
      return {
        frequencies: new Float32Array(0),
        waveform: new Float32Array(0),
        average: 0,
        peak: 0,
      };
    }

    this.analyzer.getFloatFrequencyData(this.frequencyData);
    this.analyzer.getFloatTimeDomainData(this.waveformData);

    // Normalize frequency data (0-1)
    const normalized = new Float32Array(this.frequencyData.length);
    let sum = 0;
    let peak = 0;

    for (let i = 0; i < this.frequencyData.length; i++) {
      // Convert from dB to 0-1
      const db = this.frequencyData[i];
      const value = Math.max(
        0,
        (db - this.options.minDecibels!) /
          (this.options.maxDecibels! - this.options.minDecibels!)
      );
      normalized[i] = value;
      sum += value;
      peak = Math.max(peak, value);
    }

    return {
      frequencies: normalized,
      waveform: this.waveformData,
      average: sum / this.frequencyData.length,
      peak,
    };
  }

  /**
   * Get simplified bar data (for visualizer)
   */
  getBars(barCount: number): number[] {
    const data = this.getData();
    const bars: number[] = [];

    if (data.frequencies.length === 0) {
      return new Array(barCount).fill(0);
    }

    const step = Math.floor(data.frequencies.length / barCount);

    for (let i = 0; i < barCount; i++) {
      let sum = 0;
      const start = i * step;
      const end = Math.min(start + step, data.frequencies.length);

      for (let j = start; j < end; j++) {
        sum += data.frequencies[j];
      }

      bars.push(sum / (end - start));
    }

    return bars;
  }

  /**
   * Check if connected
   */
  isConnected(): boolean {
    return this.connected;
  }

  /**
   * Disconnect and cleanup
   */
  disconnect(): void {
    this.source?.disconnect();
    this.analyzer?.disconnect();
    this.source = null;
    this.connected = false;
  }

  /**
   * Dispose completely
   */
  dispose(): void {
    this.disconnect();
    this.context?.close();
    this.context = null;
    this.analyzer = null;
  }
}

// Singleton instances
let microphoneAnalyzer: AudioAnalyzer | null = null;
let ttsAnalyzer: AudioAnalyzer | null = null;

/**
 * Get microphone analyzer
 */
export async function getMicrophoneAnalyzer(): Promise<AudioAnalyzer> {
  if (!microphoneAnalyzer) {
    microphoneAnalyzer = new AudioAnalyzer();
    await microphoneAnalyzer.connectMicrophone();
  }
  return microphoneAnalyzer;
}

/**
 * Get TTS analyzer
 */
export function getTtsAnalyzer(): AudioAnalyzer {
  if (!ttsAnalyzer) {
    ttsAnalyzer = new AudioAnalyzer();
  }
  return ttsAnalyzer;
}
