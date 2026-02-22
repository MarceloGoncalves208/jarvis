/**
 * Configuration Commands
 * Setup and manage Jarvis settings
 */

import * as readline from 'readline';
import { loadConfig, saveConfig, type JarvisConfig } from '../config.js';
import { providerRegistry } from '../../core/ai/index.js';
import {
  colors,
  successMessage,
  errorMessage,
  warningMessage,
} from '../ui/colors.js';

/**
 * Show current configuration
 */
export function showConfig(): void {
  const config = loadConfig();

  console.log(colors.primary('\n⚙️  Configuração do Jarvis\n'));
  console.log(`  Provider:   ${colors.accent(config.provider)}`);
  console.log(`  Groq API:   ${config.groqApiKey ? colors.success('✓ Configurada') : colors.muted('Não configurada')}`);
  console.log(`  Gemini API: ${config.geminiApiKey ? colors.success('✓ Configurada') : colors.muted('Não configurada')}`);
  console.log(`  Modelo:     ${config.model ?? colors.muted('(padrão)')}`);
  console.log();
}

/**
 * Setup Groq API key
 */
export async function setupGroq(): Promise<void> {
  console.log(colors.primary('\n🔑 Configurar Groq API\n'));
  console.log(colors.muted('  1. Acesse: https://console.groq.com'));
  console.log(colors.muted('  2. Crie uma conta (grátis)'));
  console.log(colors.muted('  3. Vá em API Keys e crie uma nova'));
  console.log(colors.muted('  4. Cole a key abaixo\n'));

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(colors.accent('  API Key: '), async (apiKey) => {
      rl.close();

      const trimmed = apiKey.trim();
      if (!trimmed) {
        console.log(errorMessage('API key não pode ser vazia'));
        resolve();
        return;
      }

      if (!trimmed.startsWith('gsk_')) {
        console.log(warningMessage('API key deve começar com "gsk_"'));
      }

      // Test the API key
      console.log(colors.muted('\n  Testando conexão...'));

      const config = loadConfig();
      config.groqApiKey = trimmed;
      config.provider = 'groq';

      // Configure provider
      providerRegistry.configure('groq', {
        name: 'groq',
        enabled: true,
        apiKey: trimmed,
      });

      const groq = providerRegistry.get('groq');
      if (groq) {
        const health = await groq.healthCheck();
        if (health.healthy) {
          saveConfig(config);
          console.log(successMessage(`Conectado! (${health.latencyMs}ms)`));
          console.log(colors.muted('  Provider alterado para Groq\n'));
        } else {
          console.log(errorMessage(`Falha: ${health.error}`));
          console.log(colors.muted('  Configuração não salva\n'));
        }
      }

      resolve();
    });
  });
}

/**
 * Setup Gemini API key
 */
export async function setupGemini(): Promise<void> {
  console.log(colors.primary('\n🔑 Configurar Gemini API\n'));
  console.log(colors.muted('  1. Acesse: https://aistudio.google.com/apikey'));
  console.log(colors.muted('  2. Faça login com sua conta Google'));
  console.log(colors.muted('  3. Crie uma API Key'));
  console.log(colors.muted('  4. Cole a key abaixo\n'));

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(colors.accent('  API Key: '), async (apiKey) => {
      rl.close();

      const trimmed = apiKey.trim();
      if (!trimmed) {
        console.log(errorMessage('API key não pode ser vazia'));
        resolve();
        return;
      }

      // Test the API key
      console.log(colors.muted('\n  Testando conexão...'));

      const config = loadConfig();
      config.geminiApiKey = trimmed;
      config.provider = 'gemini';

      // Configure provider
      providerRegistry.configure('gemini', {
        name: 'gemini',
        enabled: true,
        apiKey: trimmed,
      });

      const gemini = providerRegistry.get('gemini');
      if (gemini) {
        const health = await gemini.healthCheck();
        if (health.healthy) {
          saveConfig(config);
          console.log(successMessage(`Conectado! (${health.latencyMs}ms)`));
          console.log(colors.muted('  Provider alterado para Gemini\n'));
        } else {
          console.log(errorMessage(`Falha: ${health.error}`));
          console.log(colors.muted('  Configuração não salva\n'));
        }
      }

      resolve();
    });
  });
}

/**
 * Set Gemini API key directly (non-interactive)
 */
export async function setGeminiApiKey(apiKey: string): Promise<void> {
  const config = loadConfig();
  config.geminiApiKey = apiKey;
  config.provider = 'gemini';

  providerRegistry.configure('gemini', {
    name: 'gemini',
    enabled: true,
    apiKey,
  });

  const gemini = providerRegistry.get('gemini');
  if (gemini) {
    const health = await gemini.healthCheck();
    if (health.healthy) {
      saveConfig(config);
      console.log(successMessage(`Gemini configurado! (${health.latencyMs}ms)`));
    } else {
      console.log(errorMessage(`Falha: ${health.error}`));
    }
  }
}

/**
 * Set provider
 */
export function setProvider(provider: 'ollama' | 'groq' | 'gemini'): void {
  const config = loadConfig();

  if (provider === 'groq' && !config.groqApiKey) {
    console.log(errorMessage('Groq não configurado. Use: jarvis config setup'));
    return;
  }

  if (provider === 'gemini' && !config.geminiApiKey) {
    console.log(errorMessage('Gemini não configurado. Use: jarvis config setup-gemini'));
    return;
  }

  config.provider = provider;
  saveConfig(config);
  console.log(successMessage(`Provider alterado para ${provider}`));
}

/**
 * Set API key directly (non-interactive)
 */
export async function setApiKey(apiKey: string): Promise<void> {
  const config = loadConfig();
  config.groqApiKey = apiKey;
  config.provider = 'groq';

  providerRegistry.configure('groq', {
    name: 'groq',
    enabled: true,
    apiKey,
  });

  const groq = providerRegistry.get('groq');
  if (groq) {
    const health = await groq.healthCheck();
    if (health.healthy) {
      saveConfig(config);
      console.log(successMessage(`Groq configurado! (${health.latencyMs}ms)`));
    } else {
      console.log(errorMessage(`Falha: ${health.error}`));
    }
  }
}
