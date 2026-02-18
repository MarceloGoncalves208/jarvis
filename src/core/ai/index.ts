/**
 * AI Module
 * Exports all AI-related functionality
 */

// Types
export type {
  MessageRole,
  ChatMessage,
  StreamChunk,
  ChatOptions,
  ChatResponse,
  ProviderConfig,
  ProviderHealth,
  ProviderCost,
  AIProvider,
  ProviderFactory,
  ProviderRegistry,
} from './types.js';

// Provider Factory
export {
  providerRegistry,
  getBestProvider,
  initializeProviders,
  DEFAULT_CONFIGS,
} from './provider-factory.js';

// Providers
export { OllamaProvider, createOllamaProvider } from './providers/ollama.js';

// Register built-in providers
import { providerRegistry } from './provider-factory.js';
import { createOllamaProvider } from './providers/ollama.js';

// Auto-register Ollama provider
providerRegistry.register('ollama', createOllamaProvider);
