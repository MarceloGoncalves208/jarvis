/**
 * Markdown Renderer
 * Simple markdown to terminal conversion with colors
 */

import chalk from 'chalk';
import { highlight } from 'cli-highlight';

// Jarvis color palette
const jarvisColors = {
  primary: chalk.hex('#00D4FF'),
  accent: chalk.hex('#00FFFF'),
  muted: chalk.hex('#6B7280'),
  success: chalk.hex('#00CC88'),
  error: chalk.hex('#FF4444'),
};

/**
 * Simple markdown renderer for terminal
 */
export function renderMarkdown(content: string): string {
  let result = content;

  // Code blocks (```code```)
  result = result.replace(/```(\w+)?\n([\s\S]*?)```/g, (_match, lang, code) => {
    try {
      return '\n' + highlight(code.trim(), { language: lang || 'plaintext', ignoreIllegals: true }) + '\n';
    } catch {
      return '\n' + jarvisColors.accent(code.trim()) + '\n';
    }
  });

  // Inline code (`code`)
  result = result.replace(/`([^`]+)`/g, (_match, code) => {
    return jarvisColors.accent(code);
  });

  // Bold (**text** or __text__)
  result = result.replace(/\*\*([^*]+)\*\*/g, (_match, text) => {
    return jarvisColors.primary.bold(text);
  });
  result = result.replace(/__([^_]+)__/g, (_match, text) => {
    return jarvisColors.primary.bold(text);
  });

  // Italic (*text* or _text_)
  result = result.replace(/\*([^*]+)\*/g, (_match, text) => {
    return chalk.italic(text);
  });
  result = result.replace(/_([^_]+)_/g, (_match, text) => {
    return chalk.italic(text);
  });

  // Headers (# ## ### etc)
  result = result.replace(/^(#{1,6})\s+(.+)$/gm, (_match, hashes, text) => {
    return '\n' + jarvisColors.primary.bold(text) + '\n';
  });

  // Bullet lists (- or *)
  result = result.replace(/^[-*]\s+(.+)$/gm, (_match, text) => {
    return `  ${jarvisColors.accent('•')} ${text}`;
  });

  // Numbered lists
  result = result.replace(/^(\d+)\.\s+(.+)$/gm, (_match, num, text) => {
    return `  ${jarvisColors.accent(num + '.')} ${text}`;
  });

  // Horizontal rule
  result = result.replace(/^[-*_]{3,}$/gm, () => {
    return jarvisColors.muted('─'.repeat(40));
  });

  // Links [text](url)
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_match, text, url) => {
    return `${jarvisColors.accent(text)} ${jarvisColors.muted(`(${url})`)}`;
  });

  return result;
}

/**
 * Render a code block with syntax highlighting
 */
export function renderCode(code: string, language?: string): string {
  try {
    return highlight(code, { language: language || 'plaintext', ignoreIllegals: true });
  } catch {
    return jarvisColors.accent(code);
  }
}
