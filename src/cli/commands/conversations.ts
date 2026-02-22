/**
 * Conversations Command
 * Manage multiple conversations
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import { colors, successMessage, errorMessage } from '../ui/colors.js';
import { type Conversation } from '../../core/memory/conversation.js';

const CONVERSATIONS_DIR = path.join(os.homedir(), '.jarvis', 'conversations');
const CURRENT_FILE = path.join(CONVERSATIONS_DIR, 'current.json');

/**
 * List saved conversations
 */
export function listConversations(): void {
  console.log(colors.primary('\n💬 Conversas salvas:\n'));

  if (!fs.existsSync(CONVERSATIONS_DIR)) {
    console.log(colors.muted('  Nenhuma conversa ainda.\n'));
    return;
  }

  const files = fs.readdirSync(CONVERSATIONS_DIR).filter(f => f.endsWith('.json'));

  if (files.length === 0) {
    console.log(colors.muted('  Nenhuma conversa ainda.\n'));
    return;
  }

  for (const file of files) {
    try {
      const content = fs.readFileSync(path.join(CONVERSATIONS_DIR, file), 'utf-8');
      const conv: Conversation = JSON.parse(content);
      const date = new Date(conv.updatedAt).toLocaleDateString('pt-BR');
      const time = new Date(conv.updatedAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const isCurrent = file === 'current.json';
      const marker = isCurrent ? colors.success('●') : colors.muted('○');
      const name = isCurrent ? 'atual' : conv.id.slice(0, 12);

      // Get first user message as preview
      const firstMsg = conv.messages.find(m => m.role === 'user');
      const preview = firstMsg
        ? firstMsg.content.slice(0, 40) + (firstMsg.content.length > 40 ? '...' : '')
        : '(vazia)';

      console.log(`  ${marker} ${colors.accent(name.padEnd(14))} ${conv.messages.length} msgs  ${date} ${time}`);
      console.log(`      ${colors.muted(preview)}\n`);
    } catch {
      // Skip invalid files
    }
  }

  console.log(colors.muted('Comandos: jarvis new | jarvis continue\n'));
}

/**
 * Start a new conversation
 */
export function newConversation(): void {
  // Archive current conversation if exists
  if (fs.existsSync(CURRENT_FILE)) {
    try {
      const content = fs.readFileSync(CURRENT_FILE, 'utf-8');
      const conv: Conversation = JSON.parse(content);

      if (conv.messages.length > 0) {
        // Save with timestamp name
        const archiveName = `conv_${conv.createdAt}.json`;
        fs.writeFileSync(path.join(CONVERSATIONS_DIR, archiveName), content);
      }

      // Clear current
      fs.unlinkSync(CURRENT_FILE);
    } catch {
      // Ignore errors
    }
  }

  console.log(successMessage('Nova conversa iniciada.'));
  console.log(colors.muted('Use: jarvis chat\n'));
}

/**
 * Continue last conversation
 */
export function continueConversation(): void {
  if (!fs.existsSync(CURRENT_FILE)) {
    console.log(errorMessage('Nenhuma conversa para continuar.'));
    console.log(colors.muted('Use: jarvis chat\n'));
    return;
  }

  try {
    const content = fs.readFileSync(CURRENT_FILE, 'utf-8');
    const conv: Conversation = JSON.parse(content);

    console.log(successMessage(`Continuando conversa com ${conv.messages.length} mensagens.`));
    console.log(colors.muted('Use: jarvis chat\n'));
  } catch {
    console.log(errorMessage('Erro ao carregar conversa.'));
  }
}

/**
 * Clear all conversations
 */
export function clearConversations(): void {
  if (!fs.existsSync(CONVERSATIONS_DIR)) {
    console.log(colors.muted('Nenhuma conversa para limpar.\n'));
    return;
  }

  const files = fs.readdirSync(CONVERSATIONS_DIR).filter(f => f.endsWith('.json'));

  for (const file of files) {
    fs.unlinkSync(path.join(CONVERSATIONS_DIR, file));
  }

  console.log(successMessage(`${files.length} conversa(s) removida(s).`));
}
