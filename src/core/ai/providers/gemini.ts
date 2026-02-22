/**
 * Google Gemini AI Provider
 * Cloud inference using Google Generative AI API
 * https://ai.google.dev
 */

import type {
  AIProvider,
  ChatMessage,
  ChatOptions,
  ChatResponse,
  ProviderConfig,
  ProviderHealth,
  ProviderCost,
  StreamChunk,
} from '../types.js';

interface GeminiContent {
  role: 'user' | 'model';
  parts: Array<{ text: string }>;
}

interface GeminiCandidate {
  content: { parts: Array<{ text: string }>; role: string };
  finishReason: string;
}

interface GeminiUsage {
  promptTokenCount: number;
  candidatesTokenCount: number;
  totalTokenCount: number;
}

interface GeminiResponse {
  candidates: GeminiCandidate[];
  usageMetadata: GeminiUsage;
}

interface GeminiStreamChunk {
  candidates: Array<{
    content: { parts: Array<{ text: string }> };
    finishReason?: string;
  }>;
}

/**
 * Gemini Provider Implementation
 */
export class GeminiProvider implements AIProvider {
  readonly name = 'gemini';
  private baseUrl: string;
  private apiKey: string;
  private defaultModel: string;
  private timeout: number;

  constructor(config: ProviderConfig) {
    this.baseUrl = config.baseUrl ?? 'https://generativelanguage.googleapis.com/v1beta';
    this.apiKey = config.apiKey ?? '';
    this.defaultModel = config.defaultModel ?? 'gemini-1.5-flash';
    this.timeout = config.timeout ?? 30000;
  }

  /**
   * Check if Gemini API is accessible
   */
  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) return false;
    try {
      const response = await fetch(
        `${this.baseUrl}/models?key=${this.apiKey}`,
        { signal: AbortSignal.timeout(5000) }
      );
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Health check
   */
  async healthCheck(): Promise<ProviderHealth> {
    if (!this.apiKey) {
      return {
        name: this.name,
        healthy: false,
        lastCheck: new Date(),
        error: 'API key não configurada',
      };
    }

    const start = Date.now();
    try {
      const response = await fetch(
        `${this.baseUrl}/models?key=${this.apiKey}`,
        { signal: AbortSignal.timeout(5000) }
      );

      return {
        name: this.name,
        healthy: response.ok,
        latencyMs: Date.now() - start,
        lastCheck: new Date(),
        error: response.ok ? undefined : `HTTP ${response.status}`,
      };
    } catch (error) {
      return {
        name: this.name,
        healthy: false,
        latencyMs: Date.now() - start,
        lastCheck: new Date(),
        error: error instanceof Error ? error.message : 'Connection failed',
      };
    }
  }

  /**
   * Convert messages to Gemini format
   */
  private toGeminiContents(messages: ChatMessage[], systemPrompt?: string): GeminiContent[] {
    const contents: GeminiContent[] = [];

    // Gemini handles system prompts differently - prepend to first user message
    let systemPrefix = systemPrompt ? systemPrompt + '\n\n' : '';

    for (const msg of messages) {
      const role = msg.role === 'assistant' ? 'model' : 'user';
      let text = msg.content;

      // Prepend system prompt to first user message
      if (role === 'user' && systemPrefix) {
        text = systemPrefix + text;
        systemPrefix = '';
      }

      contents.push({
        role,
        parts: [{ text }],
      });
    }

    return contents;
  }

  /**
   * Send chat message
   */
  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<ChatResponse> {
    const start = Date.now();
    const model = options?.model ?? this.defaultModel;

    const contents = this.toGeminiContents(messages, options?.systemPrompt);

    const response = await fetch(
      `${this.baseUrl}/models/${model}:generateContent?key=${this.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: options?.temperature ?? 0.7,
            maxOutputTokens: options?.maxTokens ?? 2048,
            topP: options?.topP ?? 0.9,
          },
        }),
        signal: AbortSignal.timeout(this.timeout),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      // Handle quota errors
      if (response.status === 429) {
        throw new Error('Gemini quota exceeded. Aguarde ou use outro provider.');
      }
      throw new Error(`Gemini error: ${error}`);
    }

    const data = (await response.json()) as GeminiResponse;
    const candidate = data.candidates?.[0];

    if (!candidate) {
      throw new Error('Gemini returned no response');
    }

    return {
      content: candidate.content.parts.map(p => p.text).join(''),
      model,
      tokensUsed: {
        prompt: data.usageMetadata?.promptTokenCount ?? 0,
        completion: data.usageMetadata?.candidatesTokenCount ?? 0,
        total: data.usageMetadata?.totalTokenCount ?? 0,
      },
      finishReason: candidate.finishReason ?? 'stop',
      latencyMs: Date.now() - start,
    };
  }

  /**
   * Stream chat response
   */
  async *chatStream(
    messages: ChatMessage[],
    options?: ChatOptions
  ): AsyncGenerator<StreamChunk, void, unknown> {
    const model = options?.model ?? this.defaultModel;
    const contents = this.toGeminiContents(messages, options?.systemPrompt);

    const response = await fetch(
      `${this.baseUrl}/models/${model}:streamGenerateContent?key=${this.apiKey}&alt=sse`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents,
          generationConfig: {
            temperature: options?.temperature ?? 0.7,
            maxOutputTokens: options?.maxTokens ?? 2048,
            topP: options?.topP ?? 0.9,
          },
        }),
        signal: AbortSignal.timeout(this.timeout),
      }
    );

    if (!response.ok) {
      const error = await response.text();
      if (response.status === 429) {
        throw new Error('Gemini quota exceeded. Aguarde ou use outro provider.');
      }
      throw new Error(`Gemini error: ${error}`);
    }

    const reader = response.body?.getReader();
    if (!reader) throw new Error('No response body');

    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const line of lines) {
          const trimmed = line.trim();
          if (trimmed.startsWith('data: ')) {
            const data = trimmed.slice(6);
            if (data === '[DONE]') {
              yield { content: '', done: true };
              return;
            }
            try {
              const chunk = JSON.parse(data) as GeminiStreamChunk;
              const text = chunk.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
              const isDone = chunk.candidates?.[0]?.finishReason != null;
              yield { content: text, done: isDone };
            } catch {
              // Skip invalid JSON
            }
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  /**
   * List available models
   */
  async listModels(): Promise<string[]> {
    const response = await fetch(
      `${this.baseUrl}/models?key=${this.apiKey}`,
      { signal: AbortSignal.timeout(5000) }
    );

    if (!response.ok) throw new Error('Failed to list models');

    const data = (await response.json()) as { models: Array<{ name: string }> };
    return data.models
      .filter(m => m.name.includes('gemini'))
      .map(m => m.name.replace('models/', ''));
  }

  /**
   * Get cost info (Gemini Flash is cheap)
   */
  getCost(): ProviderCost {
    return {
      provider: this.name,
      inputCostPer1k: 0.000075, // ~$0.075/1M tokens
      outputCostPer1k: 0.0003,
      currency: 'USD',
    };
  }
}

/**
 * Factory function
 */
export function createGeminiProvider(config: ProviderConfig): AIProvider {
  return new GeminiProvider(config);
}
