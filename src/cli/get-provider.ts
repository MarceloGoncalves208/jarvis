/**
 * Get configured AI provider
 */

import { providerRegistry, router, type AIProvider } from '../core/ai/index.js';
import { loadConfig } from './config.js';

/**
 * Configure all providers with API keys from config
 */
export function configureProviders(): void {
  const config = loadConfig();

  if (config.groqApiKey) {
    providerRegistry.configure('groq', {
      name: 'groq',
      enabled: true,
      apiKey: config.groqApiKey,
    });
  }

  if (config.geminiApiKey) {
    providerRegistry.configure('gemini', {
      name: 'gemini',
      enabled: true,
      apiKey: config.geminiApiKey,
    });
  }

  // Set preferred provider in router
  router.setPreferred(config.provider);
}

/**
 * Get the user's preferred provider
 */
export function getProvider(): AIProvider | null {
  const config = loadConfig();
  configureProviders();

  if (config.provider === 'groq' && config.groqApiKey) {
    return providerRegistry.get('groq') ?? null;
  }

  if (config.provider === 'gemini' && config.geminiApiKey) {
    return providerRegistry.get('gemini') ?? null;
  }

  return providerRegistry.get('ollama') ?? null;
}

/**
 * Get the router (for automatic fallback)
 */
export function getRouter() {
  configureProviders();
  return router;
}
