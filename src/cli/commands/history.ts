/**
 * History Command
 * View and manage command history
 */

import { getHistoryList, clearHistory } from '../history.js';
import { colors, successMessage } from '../ui/colors.js';

/**
 * Show command history
 */
export function showHistory(): void {
  const history = getHistoryList();

  if (history.length === 0) {
    console.log(colors.muted('\nNenhum histórico ainda.\n'));
    return;
  }

  console.log(colors.primary('\n📜 Histórico de comandos:\n'));

  for (const item of history.slice(-20)) {
    console.log(`  ${colors.muted(String(item.index).padStart(3))}  ${item.entry}`);
  }

  if (history.length > 20) {
    console.log(colors.muted(`\n  ... e mais ${history.length - 20} entradas`));
  }

  console.log();
}

/**
 * Clear command history
 */
export function clearHistoryCommand(): void {
  clearHistory();
  console.log(successMessage('Histórico limpo.'));
}
