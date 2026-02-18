/**
 * Interactive Chat Command
 * REPL-style conversation with Jarvis
 */

import * as readline from 'readline';
import { providerRegistry, type ChatMessage } from '../../core/ai/index.js';
import { getSystemPrompt } from '../../core/prompts/system.js';
import {
  colors,
  jarvisLogo,
  jarvisSmall,
  jarvisSays,
  userSays,
  systemMessage,
  errorMessage,
  successMessage,
} from '../ui/colors.js';
import { jarvisThinking, stopSpinner } from '../ui/spinner.js';

/**
 * Start interactive chat session
 */
export async function startChat(): Promise<void> {
  // Show welcome
  console.log(jarvisLogo);
  console.log(colors.muted('  Assistente de IA Pessoal'));
  console.log(colors.muted('  Digite "sair" para encerrar\n'));

  // Check provider
  const provider = providerRegistry.get('ollama');
  if (!provider) {
    console.log(errorMessage('Nenhum provedor de IA configurado'));
    return;
  }

  // Check availability
  const health = await provider.healthCheck();
  if (!health.healthy) {
    console.log(errorMessage('Ollama não está rodando!'));
    console.log(colors.muted('  Inicie com: ollama serve'));
    console.log(colors.muted('  Baixe um modelo: ollama pull llama3.2'));
    return;
  }

  console.log(successMessage(`Conectado ao Ollama (${health.latencyMs}ms)`));
  console.log(jarvisSays('Olá! Como posso ajudar?\n'));

  // Conversation history
  const messages: ChatMessage[] = [];
  const systemPrompt = getSystemPrompt();

  // Create readline interface
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const prompt = () => {
    rl.question(colors.accent('Você: '), async (input) => {
      const trimmed = input.trim();

      // Exit commands
      if (['sair', 'exit', 'quit', 'q'].includes(trimmed.toLowerCase())) {
        console.log(jarvisSays('Até logo! 👋\n'));
        rl.close();
        return;
      }

      // Clear command
      if (['limpar', 'clear', 'cls'].includes(trimmed.toLowerCase())) {
        console.clear();
        console.log(jarvisSmall);
        console.log();
        messages.length = 0; // Clear history
        prompt();
        return;
      }

      // Empty input
      if (!trimmed) {
        prompt();
        return;
      }

      // Add user message
      messages.push({ role: 'user', content: trimmed });

      // Get response with streaming
      const spinner = jarvisThinking();
      try {
        process.stdout.write(`\n${colors.primary('JARVIS:')} `);
        stopSpinner();

        let fullResponse = '';
        for await (const chunk of provider.chatStream(messages, {
          systemPrompt,
          temperature: 0.7,
        })) {
          process.stdout.write(chunk.content);
          fullResponse += chunk.content;
        }
        console.log('\n');

        // Add assistant response to history
        messages.push({ role: 'assistant', content: fullResponse });
      } catch (error) {
        stopSpinner();
        console.log();
        console.log(
          errorMessage(
            error instanceof Error ? error.message : 'Erro desconhecido'
          )
        );
        console.log();
        // Remove failed user message
        messages.pop();
      }

      prompt();
    });
  };

  // Handle Ctrl+C gracefully
  rl.on('close', () => {
    process.exit(0);
  });

  // Start prompt loop
  prompt();
}
