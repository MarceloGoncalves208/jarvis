/**
 * AI Provider Factory
 * Creates and manages AI provider instances
 */

import type {
  AIProvider,
  ProviderConfig,
  ProviderFactory,
  ProviderRegistry,
  ProviderHealth,
} from './types.js';

/**
 * Default provider configurations
 */
export const DEFAULT_CONFIGS: Record<string, Partial<ProviderConfig>> = {
  ollama: {
    name: 'ollama',
    enabled: true,
    baseUrl: 'http://localhost:11434',
    defaultModel: 'llama3.2',
    timeout: 60000,
  },
  groq: {
    name: 'groq',
    enabled: false,
    baseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.1-70b-versatile',
    timeout: 30000,
  },
  gemini: {
    name: 'gemini',
    enabled: false,
    baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-1.5-flash',
    timeout: 30000,
  },
};

/**
 * Provider Registry Implementation
 */
class ProviderRegistryImpl implements ProviderRegistry {
  private factories: Map<string, ProviderFactory> = new Map();
  private instances: Map<string, AIProvider> = new Map();
  private configs: Map<string, ProviderConfig> = new Map();

  /**
   * Register a provider factory
   */
  register(name: string, factory: ProviderFactory): void {
    this.factories.set(name, factory);
  }

  /**
   * Configure a provider
   */
  configure(name: string, config: ProviderConfig): void {
    this.configs.set(name, config);
    // Clear cached instance to force recreation
    this.instances.delete(name);
  }

  /**
   * Get or create provider instance
   */
  get(name: string): AIProvider | undefined {
    // Return cached instance if exists
    if (this.instances.has(name)) {
      return this.instances.get(name);
    }

    // Get factory
    const factory = this.factories.get(name);
    if (!factory) {
      return undefined;
    }

    // Get config (use default if not configured)
    const config = this.configs.get(name) ?? {
      ...DEFAULT_CONFIGS[name],
      name,
      enabled: true,
    } as ProviderConfig;

    // Create and cache instance
    const instance = factory(config);
    this.instances.set(name, instance);
    return instance;
  }

  /**
   * List registered providers
   */
  list(): string[] {
    return Array.from(this.factories.keys());
  }

  /**
   * Get all healthy providers
   */
  async getHealthy(): Promise<AIProvider[]> {
    const healthy: AIProvider[] = [];

    for (const name of this.factories.keys()) {
      const provider = this.get(name);
      if (provider) {
        try {
          const health = await provider.healthCheck();
          if (health.healthy) {
            healthy.push(provider);
          }
        } catch {
          // Provider unhealthy, skip
        }
      }
    }

    return healthy;
  }

  /**
   * Get health status of all providers
   */
  async getAllHealth(): Promise<ProviderHealth[]> {
    const results: ProviderHealth[] = [];

    for (const name of this.factories.keys()) {
      const provider = this.get(name);
      if (provider) {
        try {
          const health = await provider.healthCheck();
          results.push(health);
        } catch (error) {
          results.push({
            name,
            healthy: false,
            lastCheck: new Date(),
            error: error instanceof Error ? error.message : 'Unknown error',
          });
        }
      }
    }

    return results;
  }
}

// Singleton registry instance
export const providerRegistry = new ProviderRegistryImpl();

/**
 * Get the best available provider
 * Priority: ollama (local) > groq > gemini
 */
export async function getBestProvider(): Promise<AIProvider | null> {
  const priority = ['ollama', 'groq', 'gemini'];

  for (const name of priority) {
    const provider = providerRegistry.get(name);
    if (provider) {
      const isAvailable = await provider.isAvailable();
      if (isAvailable) {
        return provider;
      }
    }
  }

  return null;
}

/**
 * Initialize providers with configuration
 */
export function initializeProviders(configs: ProviderConfig[]): void {
  for (const config of configs) {
    providerRegistry.configure(config.name, config);
  }
}
