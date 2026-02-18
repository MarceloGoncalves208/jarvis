#!/usr/bin/env node
/**
 * Jarvis CLI
 * Personal AI Assistant Command Line Interface
 */

import { Command } from 'commander';
import { VERSION } from '../index.js';
import { startChat } from './commands/chat.js';
import { askQuestion } from './commands/ask.js';
import { colors, jarvisSmall } from './ui/colors.js';

const program = new Command();

program
  .name('jarvis')
  .description('Assistente de IA Pessoal')
  .version(VERSION, '-v, --version', 'Mostrar versão');

// Chat command (interactive mode)
program
  .command('chat')
  .alias('c')
  .description('Iniciar modo de conversa interativo')
  .action(async () => {
    await startChat();
  });

// Ask command (single query)
program
  .command('ask <pergunta...>')
  .alias('a')
  .description('Fazer uma pergunta rápida')
  .action(async (pergunta: string[]) => {
    await askQuestion(pergunta.join(' '));
  });

// Default command: if argument provided, treat as question
// Otherwise, start chat mode
program
  .argument('[pergunta...]', 'Pergunta rápida (opcional)')
  .action(async (pergunta: string[]) => {
    if (pergunta && pergunta.length > 0) {
      // Quick question mode
      await askQuestion(pergunta.join(' '));
    } else {
      // Interactive chat mode
      await startChat();
    }
  });

// Help in Portuguese
program.configureHelp({
  sortSubcommands: true,
});

program.addHelpText('beforeAll', `\n${jarvisSmall} - Assistente de IA Pessoal\n`);
program.addHelpText('after', `
${colors.muted('Exemplos:')}
  $ jarvis                        # Inicia chat interativo
  $ jarvis chat                   # Mesmo que acima
  $ jarvis "Qual a capital do Brasil?"  # Pergunta rápida
  $ jarvis ask "Explique Python"  # Pergunta rápida

${colors.muted('Comandos no chat:')}
  sair, exit, quit    Encerrar conversa
  limpar, clear       Limpar tela e histórico
`);

// Parse arguments
program.parse();
