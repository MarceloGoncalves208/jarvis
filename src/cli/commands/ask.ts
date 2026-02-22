/**
 * Single Query Command
 * Quick question without entering chat mode
 */

import { getSystemPrompt } from '../../core/prompts/system.js';
import { colors, errorMessage } from '../ui/colors.js';
import { renderMarkdown } from '../ui/renderer.js';
import { getProvider } from '../get-provider.js';

/**
 * Ask a single question and exit
 */
export async function askQuestion(question: string): Promise<void> {
  const provider = getProvider();
  if (!provider) {
    console.log(errorMessage('Configure primeiro: jarvis config setup'));
    process.exit(1);
  }

  const isAvailable = await provider.isAvailable();
  if (!isAvailable) {
    console.log(errorMessage(`${provider.name} não disponível`));
    process.exit(1);
  }

  // Get response
  try {
    let fullResponse = '';
    for await (const chunk of provider.chatStream(
      [{ role: 'user', content: question }],
      {
        systemPrompt: getSystemPrompt(),
        temperature: 0.7,
      }
    )) {
      fullResponse += chunk.content;
    }

    // Show response with markdown rendering
    console.log(`\n${colors.primary('JARVIS:')}`);
    console.log(renderMarkdown(fullResponse.trim()));
  } catch (error) {
    console.log(
      errorMessage(error instanceof Error ? error.message : 'Erro desconhecido')
    );
    process.exit(1);
  }
}
