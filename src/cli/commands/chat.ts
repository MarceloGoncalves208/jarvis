/**
 * Interactive Chat Command
 * REPL-style conversation with Jarvis
 */

import * as readline from 'readline';
import { getProvider } from '../get-provider.js';
import { ConversationMemory } from '../../core/memory/index.js';
import { loadHistory, addToHistory } from '../history.js';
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
import { renderMarkdown } from '../ui/renderer.js';

/**
 * Start interactive chat session
 */
export async function startChat(): Promise<void> {
  // Show welcome
  console.log(jarvisLogo);
  console.log(colors.muted('  Assistente de IA Pessoal'));
  console.log(colors.muted('  Digite "sair" para encerrar\n'));

  // Check provider
  const provider = getProvider();
  if (!provider) {
    console.log(errorMessage('Nenhum provedor configurado. Use: jarvis config setup'));
    return;
  }

  // Check availability
  const health = await provider.healthCheck();
  if (!health.healthy) {
    console.log(errorMessage(`${provider.name} não disponível: ${health.error}`));
    return;
  }

  console.log(successMessage(`Conectado ao ${provider.name} (${health.latencyMs}ms)`));

  // Conversation memory
  const memory = new ConversationMemory();
  const systemPrompt = getSystemPrompt();

  // Check for previous conversation
  if (memory.hasPreviousConversation()) {
    const summary = memory.getSummary();
    if (summary.messageCount > 0) {
      console.log(colors.muted(`  (${summary.messageCount} mensagens da última sessão)`));
      memory.load();
    }
  }

  console.log(jarvisSays('Olá! Como posso ajudar?\n'));

  // Create readline interface with history
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    history: loadHistory(),
    historySize: 100,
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
        memory.clear();
        console.log(colors.muted('  Histórico limpo.\n'));
        prompt();
        return;
      }

      // Empty input
      if (!trimmed) {
        prompt();
        return;
      }

      // Save to history
      addToHistory(trimmed);

      // Get all messages for context
      const messages = memory.getMessages();
      messages.push({ role: 'user', content: trimmed });

      // Get response
      try {
        let fullResponse = '';
        for await (const chunk of provider.chatStream(messages, {
          systemPrompt,
          temperature: 0.7,
        })) {
          fullResponse += chunk.content;
        }

        // Render markdown response
        console.log(`\n${colors.primary('JARVIS:')}`);
        console.log(renderMarkdown(fullResponse.trim()));

        // Save exchange to memory
        memory.addExchange(trimmed, fullResponse);
      } catch (error) {
        console.log(
          errorMessage(
            error instanceof Error ? error.message : 'Erro desconhecido'
          )
        );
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
