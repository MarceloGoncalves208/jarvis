/**
 * Groq AI Provider
 * Fast cloud inference using Groq API
 * https://groq.com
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

interface GroqMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface GroqChoice {
  index: number;
  message: GroqMessage;
  finish_reason: string;
}

interface GroqUsage {
  prompt_tokens: number;
  completion_tokens: number;
  total_tokens: number;
}

interface GroqChatResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: GroqChoice[];
  usage: GroqUsage;
}

interface GroqStreamChunk {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    delta: { content?: string; role?: string };
    finish_reason: string | null;
  }>;
}

/**
 * Groq Provider Implementation
 */
export class GroqProvider implements AIProvider {
  readonly name = 'groq';
  private baseUrl: string;
  private apiKey: string;
  private defaultModel: string;
  private timeout: number;

  constructor(config: ProviderConfig) {
    this.baseUrl = config.baseUrl ?? 'https://api.groq.com/openai/v1';
    this.apiKey = config.apiKey ?? '';
    this.defaultModel = config.defaultModel ?? 'llama-3.1-8b-instant';
    this.timeout = config.timeout ?? 30000;
  }

  /**
   * Check if Groq API is accessible
   */
  async isAvailable(): Promise<boolean> {
    if (!this.apiKey) return false;
    try {
      const response = await fetch(`${this.baseUrl}/models`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${this.apiKey}` },
        signal: AbortSignal.timeout(5000),
      });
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
      const response = await fetch(`${this.baseUrl}/models`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${this.apiKey}` },
        signal: AbortSignal.timeout(5000),
      });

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
   * Send chat message
   */
  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<ChatResponse> {
    const start = Date.now();
    const model = options?.model ?? this.defaultModel;

    const groqMessages: GroqMessage[] = [];

    if (options?.systemPrompt) {
      groqMessages.push({ role: 'system', content: options.systemPrompt });
    }

    for (const msg of messages) {
      groqMessages.push({ role: msg.role, content: msg.content });
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: groqMessages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048,
        top_p: options?.topP ?? 0.9,
        stream: false,
      }),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Groq error: ${error}`);
    }

    const data = (await response.json()) as GroqChatResponse;
    const choice = data.choices[0];

    return {
      content: choice?.message.content ?? '',
      model: data.model,
      tokensUsed: {
        prompt: data.usage.prompt_tokens,
        completion: data.usage.completion_tokens,
        total: data.usage.total_tokens,
      },
      finishReason: choice?.finish_reason ?? 'stop',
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

    const groqMessages: GroqMessage[] = [];

    if (options?.systemPrompt) {
      groqMessages.push({ role: 'system', content: options.systemPrompt });
    }

    for (const msg of messages) {
      groqMessages.push({ role: msg.role, content: msg.content });
    }

    const response = await fetch(`${this.baseUrl}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: groqMessages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 2048,
        top_p: options?.topP ?? 0.9,
        stream: true,
      }),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Groq error: ${error}`);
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
              const chunk = JSON.parse(data) as GroqStreamChunk;
              const content = chunk.choices[0]?.delta.content ?? '';
              const isDone = chunk.choices[0]?.finish_reason !== null;
              yield { content, done: isDone };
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
    const response = await fetch(`${this.baseUrl}/models`, {
      method: 'GET',
      headers: { Authorization: `Bearer ${this.apiKey}` },
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) throw new Error('Failed to list models');

    const data = (await response.json()) as { data: Array<{ id: string }> };
    return data.data.map((m) => m.id);
  }

  /**
   * Get cost info (Groq is very cheap)
   */
  getCost(): ProviderCost {
    return {
      provider: this.name,
      inputCostPer1k: 0.00005, // ~$0.05/1M tokens
      outputCostPer1k: 0.0001,
      currency: 'USD',
    };
  }
}

/**
 * Factory function
 */
export function createGroqProvider(config: ProviderConfig): AIProvider {
  return new GroqProvider(config);
}
