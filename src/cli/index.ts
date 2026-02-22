#!/usr/bin/env node
/**
 * Jarvis CLI
 * Personal AI Assistant Command Line Interface
 */

import { Command } from 'commander';
import { VERSION } from '../index.js';
import { startChat } from './commands/chat.js';
import { askQuestion } from './commands/ask.js';
import { showConfig, setupGroq, setApiKey, setupGemini, setGeminiApiKey } from './commands/config.js';
import { showTemplates, createFromTemplate } from './commands/create.js';
import { showHistory, clearHistoryCommand } from './commands/history.js';
import { listProviders, useProvider, showCosts, testFallback } from './commands/providers.js';
import { listConversations, newConversation, continueConversation, clearConversations } from './commands/conversations.js';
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

// Config command
const configCmd = program.command('config').description('Configurações');
configCmd.command('show').description('Mostrar configuração').action(showConfig);
configCmd.command('setup').description('Configurar Groq API').action(setupGroq);
configCmd.command('setup-gemini').description('Configurar Gemini API').action(setupGemini);
configCmd.command('set-key <apiKey>').description('Definir Groq API key').action(setApiKey);
configCmd.command('set-gemini-key <apiKey>').description('Definir Gemini API key').action(setGeminiApiKey);

// Create command (project scaffolding)
program
  .command('create [template] [name]')
  .description('Criar projeto a partir de template')
  .action(async (template?: string, name?: string) => {
    if (!template || !name) {
      showTemplates();
    } else {
      await createFromTemplate(template, name);
    }
  });

// History command
const historyCmd = program.command('history').description('Histórico de comandos');
historyCmd.command('show').description('Ver histórico').action(showHistory);
historyCmd.command('clear').description('Limpar histórico').action(clearHistoryCommand);
historyCmd.action(showHistory);

// Providers command
const providersCmd = program.command('providers').description('Gerenciar provedores de IA');
providersCmd.command('list').description('Listar provedores').action(listProviders);
providersCmd.command('use <provider>').description('Usar provedor').action(useProvider);
providersCmd.command('costs').description('Comparar custos').action(showCosts);
providersCmd.command('test').description('Testar fallback automático').action(testFallback);
providersCmd.action(listProviders);

// Conversations command
program.command('conversations').description('Listar conversas').action(listConversations);
program.command('new').description('Iniciar nova conversa').action(newConversation);
program.command('continue').description('Continuar última conversa').action(continueConversation);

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
  $ jarvis "Qual a capital do Brasil?"  # Pergunta rápida
  $ jarvis create node-basic app  # Cria projeto
  $ jarvis history                # Ver histórico

${colors.muted('No chat: sair, limpar | Setas ↑↓ para histórico')}
`);

// Parse arguments
program.parse();
