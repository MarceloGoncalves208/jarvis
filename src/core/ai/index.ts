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

// Router & Health Check
export { healthCheck } from './health-check.js';
export {
  router,
  ProviderRouter,
  type RoutingStrategy,
  type TaskComplexity,
  type RouterConfig,
} from './router.js';

// Providers
export { OllamaProvider, createOllamaProvider } from './providers/ollama.js';
export { GroqProvider, createGroqProvider } from './providers/groq.js';
export { GeminiProvider, createGeminiProvider } from './providers/gemini.js';

// Register built-in providers
import { providerRegistry } from './provider-factory.js';
import { createOllamaProvider } from './providers/ollama.js';
import { createGroqProvider } from './providers/groq.js';
import { createGeminiProvider } from './providers/gemini.js';

// Auto-register providers
providerRegistry.register('ollama', createOllamaProvider);
providerRegistry.register('groq', createGroqProvider);
providerRegistry.register('gemini', createGeminiProvider);
