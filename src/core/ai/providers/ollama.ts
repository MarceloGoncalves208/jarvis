/**
 * Ollama AI Provider
 * Local AI execution using Ollama
 * https://ollama.ai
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

interface OllamaMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface OllamaChatResponse {
  model: string;
  created_at: string;
  message: OllamaMessage;
  done: boolean;
  total_duration?: number;
  load_duration?: number;
  prompt_eval_count?: number;
  prompt_eval_duration?: number;
  eval_count?: number;
  eval_duration?: number;
}

interface OllamaStreamChunk {
  model: string;
  created_at: string;
  message: OllamaMessage;
  done: boolean;
  total_duration?: number;
  eval_count?: number;
}

/**
 * Ollama Provider Implementation
 */
export class OllamaProvider implements AIProvider {
  readonly name = 'ollama';
  private baseUrl: string;
  private defaultModel: string;
  private timeout: number;

  constructor(config: ProviderConfig) {
    this.baseUrl = config.baseUrl ?? 'http://localhost:11434';
    this.defaultModel = config.defaultModel ?? 'llama3.2';
    this.timeout = config.timeout ?? 60000;
  }

  /**
   * Check if Ollama is running
   */
  async isAvailable(): Promise<boolean> {
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });
      return response.ok;
    } catch {
      return false;
    }
  }

  /**
   * Health check with latency measurement
   */
  async healthCheck(): Promise<ProviderHealth> {
    const start = Date.now();
    try {
      const response = await fetch(`${this.baseUrl}/api/tags`, {
        method: 'GET',
        signal: AbortSignal.timeout(5000),
      });

      return {
        name: this.name,
        healthy: response.ok,
        latencyMs: Date.now() - start,
        lastCheck: new Date(),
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
   * Send chat message and get response
   */
  async chat(messages: ChatMessage[], options?: ChatOptions): Promise<ChatResponse> {
    const start = Date.now();
    const model = options?.model ?? this.defaultModel;

    // Build messages array
    const ollamaMessages: OllamaMessage[] = [];

    // Add system prompt if provided
    if (options?.systemPrompt) {
      ollamaMessages.push({
        role: 'system',
        content: options.systemPrompt,
      });
    }

    // Add conversation messages
    for (const msg of messages) {
      ollamaMessages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: ollamaMessages,
        stream: false,
        options: {
          temperature: options?.temperature ?? 0.7,
          num_predict: options?.maxTokens ?? 2048,
          top_p: options?.topP ?? 0.9,
        },
      }),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Ollama error: ${error}`);
    }

    const data = (await response.json()) as OllamaChatResponse;

    return {
      content: data.message.content,
      model: data.model,
      tokensUsed: {
        prompt: data.prompt_eval_count ?? 0,
        completion: data.eval_count ?? 0,
        total: (data.prompt_eval_count ?? 0) + (data.eval_count ?? 0),
      },
      finishReason: 'stop',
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

    // Build messages array
    const ollamaMessages: OllamaMessage[] = [];

    if (options?.systemPrompt) {
      ollamaMessages.push({
        role: 'system',
        content: options.systemPrompt,
      });
    }

    for (const msg of messages) {
      ollamaMessages.push({
        role: msg.role,
        content: msg.content,
      });
    }

    const response = await fetch(`${this.baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        messages: ollamaMessages,
        stream: true,
        options: {
          temperature: options?.temperature ?? 0.7,
          num_predict: options?.maxTokens ?? 2048,
          top_p: options?.topP ?? 0.9,
        },
      }),
      signal: AbortSignal.timeout(this.timeout),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Ollama error: ${error}`);
    }

    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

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
          if (line.trim()) {
            const chunk = JSON.parse(line) as OllamaStreamChunk;
            yield {
              content: chunk.message.content,
              done: chunk.done,
              metadata: chunk.done
                ? { tokensUsed: chunk.eval_count, finishReason: 'stop' }
                : undefined,
            };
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
    const response = await fetch(`${this.baseUrl}/api/tags`, {
      method: 'GET',
      signal: AbortSignal.timeout(5000),
    });

    if (!response.ok) {
      throw new Error('Failed to list models');
    }

    const data = (await response.json()) as { models: Array<{ name: string }> };
    return data.models.map((m) => m.name);
  }

  /**
   * Get cost information (Ollama is free/local)
   */
  getCost(): ProviderCost {
    return {
      provider: this.name,
      inputCostPer1k: 0,
      outputCostPer1k: 0,
      currency: 'USD',
    };
  }
}

/**
 * Factory function
 */
export function createOllamaProvider(config: ProviderConfig): AIProvider {
  return new OllamaProvider(config);
}
