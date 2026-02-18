/**
 * Single Query Command
 * Quick question without entering chat mode
 */

import { providerRegistry } from '../../core/ai/index.js';
import { getSystemPrompt } from '../../core/prompts/system.js';
import { colors, jarvisSays, errorMessage } from '../ui/colors.js';
import { jarvisThinking, stopSpinner } from '../ui/spinner.js';

/**
 * Ask a single question and exit
 */
export async function askQuestion(question: string): Promise<void> {
  // Check provider
  const provider = providerRegistry.get('ollama');
  if (!provider) {
    console.log(errorMessage('Nenhum provedor de IA configurado'));
    process.exit(1);
  }

  // Check availability
  const isAvailable = await provider.isAvailable();
  if (!isAvailable) {
    console.log(errorMessage('Ollama não está rodando!'));
    console.log(colors.muted('  Inicie com: ollama serve'));
    process.exit(1);
  }

  // Get response with streaming
  const spinner = jarvisThinking();
  try {
    process.stdout.write(`${colors.primary('JARVIS:')} `);
    stopSpinner();

    for await (const chunk of provider.chatStream(
      [{ role: 'user', content: question }],
      {
        systemPrompt: getSystemPrompt(),
        temperature: 0.7,
      }
    )) {
      process.stdout.write(chunk.content);
    }
    console.log('\n');
  } catch (error) {
    stopSpinner();
    console.log(
      errorMessage(error instanceof Error ? error.message : 'Erro desconhecido')
    );
    process.exit(1);
  }
}
