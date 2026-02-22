/**
 * Provider Router
 * Intelligent routing between AI providers
 */

import type {
  AIProvider,
  ChatMessage,
  ChatOptions,
  ChatResponse,
  StreamChunk,
  ProviderCost,
} from './types.js';
import { providerRegistry } from './provider-factory.js';
import { healthCheck } from './health-check.js';

/**
 * Routing strategy options
 */
export type RoutingStrategy = 'cost' | 'performance' | 'quality' | 'local-first';

/**
 * Task complexity levels
 */
export type TaskComplexity = 'simple' | 'moderate' | 'complex';

/**
 * Router configuration
 */
export interface RouterConfig {
  strategy: RoutingStrategy;
  preferredProvider?: string;
  fallbackEnabled: boolean;
  maxRetries: number;
  complexityThreshold: {
    simple: number;    // Max tokens for simple tasks
    moderate: number;  // Max tokens for moderate tasks
  };
}

const DEFAULT_CONFIG: RouterConfig = {
  strategy: 'cost',
  fallbackEnabled: true,
  maxRetries: 2,
  complexityThreshold: {
    simple: 100,
    moderate: 500,
  },
};

/**
 * Provider priority by strategy
 */
const STRATEGY_PRIORITY: Record<RoutingStrategy, string[]> = {
  'cost': ['ollama', 'gemini', 'groq'],           // Cheapest first
  'performance': ['groq', 'gemini', 'ollama'],    // Fastest first
  'quality': ['groq', 'gemini', 'ollama'],        // Best quality first
  'local-first': ['ollama', 'groq', 'gemini'],    // Prefer local
};

/**
 * Provider Router
 * Routes requests to the best available provider
 */
export class ProviderRouter {
  private config: RouterConfig;

  constructor(config: Partial<RouterConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
  }

  /**
   * Estimate task complexity from messages
   */
  estimateComplexity(messages: ChatMessage[]): TaskComplexity {
    // Estimate total tokens (rough: 4 chars = 1 token)
    const totalChars = messages.reduce((sum, m) => sum + m.content.length, 0);
    const estimatedTokens = Math.ceil(totalChars / 4);

    if (estimatedTokens <= this.config.complexityThreshold.simple) {
      return 'simple';
    }
    if (estimatedTokens <= this.config.complexityThreshold.moderate) {
      return 'moderate';
    }
    return 'complex';
  }

  /**
   * Get provider priority based on complexity
   */
  private getPriorityForComplexity(complexity: TaskComplexity): string[] {
    const basePriority = STRATEGY_PRIORITY[this.config.strategy];

    // For simple tasks, always prefer local
    if (complexity === 'simple') {
      const local = basePriority.filter(p => p === 'ollama');
      const cloud = basePriority.filter(p => p !== 'ollama');
      return [...local, ...cloud];
    }

    // For complex tasks, prefer cloud (more capable)
    if (complexity === 'complex') {
      const cloud = basePriority.filter(p => p !== 'ollama');
      const local = basePriority.filter(p => p === 'ollama');
      return [...cloud, ...local];
    }

    return basePriority;
  }

  /**
   * Get the best available provider
   */
  async getBestProvider(messages?: ChatMessage[]): Promise<AIProvider | null> {
    // If user has a preferred provider, try it first
    if (this.config.preferredProvider) {
      const preferred = providerRegistry.get(this.config.preferredProvider);
      if (preferred) {
        const isAvailable = await preferred.isAvailable();
        if (isAvailable) {
          return preferred;
        }
      }
    }

    // Determine complexity-based priority
    const complexity = messages ? this.estimateComplexity(messages) : 'moderate';
    const priority = this.getPriorityForComplexity(complexity);

    // Try each provider in priority order
    for (const name of priority) {
      // Skip if marked as failing
      if (healthCheck.shouldSkip(name)) {
        continue;
      }

      const provider = providerRegistry.get(name);
      if (!provider) continue;

      try {
        const isAvailable = await provider.isAvailable();
        if (isAvailable) {
          return provider;
        }
      } catch {
        // Provider check failed, continue to next
      }
    }

    return null;
  }

  /**
   * Chat with automatic fallback
   */
  async chat(
    messages: ChatMessage[],
    options?: ChatOptions
  ): Promise<ChatResponse & { provider: string }> {
    const complexity = this.estimateComplexity(messages);
    const priority = this.getPriorityForComplexity(complexity);
    let lastError: Error | null = null;

    for (const name of priority) {
      if (healthCheck.shouldSkip(name)) continue;

      const provider = providerRegistry.get(name);
      if (!provider) continue;

      for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
        try {
          const isAvailable = await provider.isAvailable();
          if (!isAvailable) break;

          const response = await provider.chat(messages, options);
          healthCheck.resetFailures(name);

          return {
            ...response,
            provider: name,
          };
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));

          // Don't retry on quota errors
          if (lastError.message.includes('quota')) {
            break;
          }
        }
      }

      // If fallback is disabled, don't try other providers
      if (!this.config.fallbackEnabled) {
        break;
      }
    }

    throw lastError ?? new Error('No available providers');
  }

  /**
   * Stream chat with automatic fallback
   */
  async *chatStream(
    messages: ChatMessage[],
    options?: ChatOptions
  ): AsyncGenerator<StreamChunk & { provider?: string }, void, unknown> {
    const complexity = this.estimateComplexity(messages);
    const priority = this.getPriorityForComplexity(complexity);
    let lastError: Error | null = null;
    let succeeded = false;

    for (const name of priority) {
      if (healthCheck.shouldSkip(name)) continue;

      const provider = providerRegistry.get(name);
      if (!provider) continue;

      try {
        const isAvailable = await provider.isAvailable();
        if (!isAvailable) continue;

        // Yield provider info first
        yield { content: '', done: false, provider: name };

        for await (const chunk of provider.chatStream(messages, options)) {
          yield chunk;
        }

        healthCheck.resetFailures(name);
        succeeded = true;
        return;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error(String(error));

        // Don't retry on quota errors
        if (lastError.message.includes('quota')) {
          continue;
        }
      }

      if (!this.config.fallbackEnabled) {
        break;
      }
    }

    if (!succeeded) {
      throw lastError ?? new Error('No available providers');
    }
  }

  /**
   * Get cost comparison for all providers
   */
  getCostComparison(): ProviderCost[] {
    const costs: ProviderCost[] = [];

    for (const name of providerRegistry.list()) {
      const provider = providerRegistry.get(name);
      if (provider?.getCost) {
        costs.push(provider.getCost());
      }
    }

    return costs.sort((a, b) => a.inputCostPer1k - b.inputCostPer1k);
  }

  /**
   * Update router configuration
   */
  configure(config: Partial<RouterConfig>): void {
    this.config = { ...this.config, ...config };
  }

  /**
   * Set preferred provider
   */
  setPreferred(provider: string | undefined): void {
    this.config.preferredProvider = provider;
  }

  /**
   * Set routing strategy
   */
  setStrategy(strategy: RoutingStrategy): void {
    this.config.strategy = strategy;
  }
}

// Default router instance
export const router = new ProviderRouter();
