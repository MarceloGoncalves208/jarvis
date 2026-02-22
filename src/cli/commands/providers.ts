/**
 * Providers Command
 * List and select AI providers
 */

import { providerRegistry, router } from '../../core/ai/index.js';
import { loadConfig, saveConfig } from '../config.js';
import { colors, successMessage, errorMessage } from '../ui/colors.js';
import { configureProviders } from '../get-provider.js';

/**
 * List available providers
 */
export async function listProviders(): Promise<void> {
  console.log(colors.primary('\n🤖 Provedores de IA:\n'));

  const config = loadConfig();
  const providers = [
    { id: 'groq', name: 'Groq Cloud', desc: 'Rápido, barato (~$0.05/1M tokens)' },
    { id: 'gemini', name: 'Gemini Flash', desc: 'Google AI, muito barato (~$0.075/1M tokens)' },
    { id: 'ollama', name: 'Ollama Local', desc: 'Grátis, requer instalação local' },
  ];

  for (const p of providers) {
    const isCurrent = config.provider === p.id;
    const marker = isCurrent ? colors.success('●') : colors.muted('○');
    const name = isCurrent ? colors.primary(p.name) : p.name;

    // Check availability
    const provider = providerRegistry.get(p.id);
    let status = colors.muted('não configurado');

    if (provider) {
      const health = await provider.healthCheck();
      status = health.healthy
        ? colors.success(`online (${health.latencyMs}ms)`)
        : colors.error('offline');
    } else if (p.id === 'groq' && config.groqApiKey) {
      status = colors.muted('configurado');
    } else if (p.id === 'gemini' && config.geminiApiKey) {
      status = colors.muted('configurado');
    }

    console.log(`  ${marker} ${name.padEnd(20)} ${status}`);
    console.log(`      ${colors.muted(p.desc)}\n`);
  }

  console.log(colors.muted('Uso: jarvis providers use <provider>\n'));
}

/**
 * Switch to a provider
 */
export async function useProvider(providerId: string): Promise<void> {
  const config = loadConfig();

  if (providerId === 'groq') {
    if (!config.groqApiKey) {
      console.log(errorMessage('Groq não configurado. Use: jarvis config setup'));
      return;
    }
    config.provider = 'groq';
    saveConfig(config);
    console.log(successMessage('Provider alterado para Groq'));
  } else if (providerId === 'gemini') {
    if (!config.geminiApiKey) {
      console.log(errorMessage('Gemini não configurado. Use: jarvis config setup-gemini'));
      return;
    }
    config.provider = 'gemini';
    saveConfig(config);
    console.log(successMessage('Provider alterado para Gemini'));
  } else if (providerId === 'ollama') {
    // Check if Ollama is available
    const ollama = providerRegistry.get('ollama');
    if (ollama) {
      const health = await ollama.healthCheck();
      if (!health.healthy) {
        console.log(errorMessage('Ollama não está rodando. Inicie com: ollama serve'));
        return;
      }
    }
    config.provider = 'ollama';
    saveConfig(config);
    console.log(successMessage('Provider alterado para Ollama'));
  } else {
    console.log(errorMessage(`Provider "${providerId}" não reconhecido`));
    console.log(colors.muted('Disponíveis: groq, gemini, ollama'));
  }
}

/**
 * Show cost comparison
 */
export function showCosts(): void {
  configureProviders();

  console.log(colors.primary('\n💰 Comparação de Custos:\n'));

  const costs = router.getCostComparison();

  if (costs.length === 0) {
    console.log(colors.muted('  Nenhum provider com info de custo.\n'));
    return;
  }

  console.log(colors.muted('  Provider      Input/1k   Output/1k  Moeda'));
  console.log(colors.muted('  ─────────────────────────────────────────'));

  for (const cost of costs) {
    const name = cost.provider.padEnd(12);
    const input = `$${cost.inputCostPer1k.toFixed(6)}`.padEnd(10);
    const output = `$${cost.outputCostPer1k.toFixed(6)}`.padEnd(10);

    console.log(`  ${colors.accent(name)} ${input} ${output} ${cost.currency}`);
  }

  console.log();
  console.log(colors.muted('  * Ollama é grátis (roda localmente)'));
  console.log(colors.muted('  * Valores em tokens (1k = 1000 tokens)\n'));
}

/**
 * Test automatic fallback
 */
export async function testFallback(): Promise<void> {
  configureProviders();

  console.log(colors.primary('\n🔄 Testando Fallback Automático:\n'));

  const provider = await router.getBestProvider();

  if (provider) {
    console.log(successMessage(`Melhor provider disponível: ${provider.name}`));
    const health = await provider.healthCheck();
    if (health.latencyMs) {
      console.log(colors.muted(`  Latência: ${health.latencyMs}ms\n`));
    }
  } else {
    console.log(errorMessage('Nenhum provider disponível'));
    console.log(colors.muted('  Configure um provider com: jarvis config setup\n'));
  }
}
