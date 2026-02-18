/**
 * AI Provider Types
 * Unified interface for interacting with multiple AI providers
 */

// Message roles
export type MessageRole = 'system' | 'user' | 'assistant';

// Chat message structure
export interface ChatMessage {
  role: MessageRole;
  content: string;
  timestamp?: Date;
}

// Streaming chunk
export interface StreamChunk {
  content: string;
  done: boolean;
  metadata?: {
    tokensUsed?: number;
    finishReason?: string;
  };
}

// Chat options
export interface ChatOptions {
  model?: string;
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stream?: boolean;
  systemPrompt?: string;
}

// Chat response
export interface ChatResponse {
  content: string;
  model: string;
  tokensUsed: {
    prompt: number;
    completion: number;
    total: number;
  };
  finishReason: string;
  latencyMs: number;
}

// Provider configuration
export interface ProviderConfig {
  name: string;
  enabled: boolean;
  baseUrl?: string;
  apiKey?: string;
  defaultModel?: string;
  maxRetries?: number;
  timeout?: number;
}

// Provider health status
export interface ProviderHealth {
  name: string;
  healthy: boolean;
  latencyMs?: number;
  lastCheck: Date;
  error?: string;
}

// Provider cost info
export interface ProviderCost {
  provider: string;
  inputCostPer1k: number;
  outputCostPer1k: number;
  currency: string;
}

/**
 * AI Provider Interface
 * All providers must implement this interface
 */
export interface AIProvider {
  /** Provider name */
  readonly name: string;

  /** Check if provider is available */
  isAvailable(): Promise<boolean>;

  /** Get provider health status */
  healthCheck(): Promise<ProviderHealth>;

  /** Send chat message and get response */
  chat(messages: ChatMessage[], options?: ChatOptions): Promise<ChatResponse>;

  /** Stream chat response */
  chatStream(
    messages: ChatMessage[],
    options?: ChatOptions
  ): AsyncGenerator<StreamChunk, void, unknown>;

  /** List available models */
  listModels(): Promise<string[]>;

  /** Get cost information */
  getCost(): ProviderCost;
}

/**
 * Provider Factory Type
 */
export type ProviderFactory = (config: ProviderConfig) => AIProvider;

/**
 * Provider Registry
 */
export interface ProviderRegistry {
  register(name: string, factory: ProviderFactory): void;
  get(name: string): AIProvider | undefined;
  list(): string[];
  getHealthy(): Promise<AIProvider[]>;
}
