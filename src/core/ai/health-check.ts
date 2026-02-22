/**
 * Provider Health Check
 * Monitors provider availability and performance
 */

import type { AIProvider, ProviderHealth } from './types.js';
import { providerRegistry } from './provider-factory.js';

interface HealthStatus {
  provider: string;
  health: ProviderHealth;
  lastCheck: Date;
  consecutiveFailures: number;
}

/**
 * Health Check Manager
 * Tracks provider health and availability
 */
class HealthCheckManager {
  private status: Map<string, HealthStatus> = new Map();
  private checkInterval: number = 60000; // 1 minute
  private maxFailures: number = 3;

  /**
   * Check health of a specific provider
   */
  async checkProvider(name: string): Promise<ProviderHealth> {
    const provider = providerRegistry.get(name);
    if (!provider) {
      return {
        name,
        healthy: false,
        lastCheck: new Date(),
        error: 'Provider not found',
      };
    }

    try {
      const health = await provider.healthCheck();

      // Update status
      const current = this.status.get(name);
      this.status.set(name, {
        provider: name,
        health,
        lastCheck: new Date(),
        consecutiveFailures: health.healthy ? 0 : (current?.consecutiveFailures ?? 0) + 1,
      });

      return health;
    } catch (error) {
      const health: ProviderHealth = {
        name,
        healthy: false,
        lastCheck: new Date(),
        error: error instanceof Error ? error.message : 'Unknown error',
      };

      const current = this.status.get(name);
      this.status.set(name, {
        provider: name,
        health,
        lastCheck: new Date(),
        consecutiveFailures: (current?.consecutiveFailures ?? 0) + 1,
      });

      return health;
    }
  }

  /**
   * Check all registered providers
   */
  async checkAll(): Promise<ProviderHealth[]> {
    const providers = providerRegistry.list();
    const results: ProviderHealth[] = [];

    for (const name of providers) {
      const health = await this.checkProvider(name);
      results.push(health);
    }

    return results;
  }

  /**
   * Get cached health status
   */
  getStatus(name: string): HealthStatus | undefined {
    return this.status.get(name);
  }

  /**
   * Check if provider should be skipped due to failures
   */
  shouldSkip(name: string): boolean {
    const status = this.status.get(name);
    if (!status) return false;
    return status.consecutiveFailures >= this.maxFailures;
  }

  /**
   * Get healthy providers sorted by latency
   */
  async getHealthyProviders(): Promise<string[]> {
    const health = await this.checkAll();

    return health
      .filter(h => h.healthy)
      .sort((a, b) => (a.latencyMs ?? Infinity) - (b.latencyMs ?? Infinity))
      .map(h => h.name);
  }

  /**
   * Reset failure count for a provider
   */
  resetFailures(name: string): void {
    const status = this.status.get(name);
    if (status) {
      status.consecutiveFailures = 0;
    }
  }

  /**
   * Clear all cached status
   */
  clear(): void {
    this.status.clear();
  }
}

// Singleton instance
export const healthCheck = new HealthCheckManager();
