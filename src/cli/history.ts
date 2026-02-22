/**
 * Command History
 * Persists input history for readline
 */

import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';

const JARVIS_DIR = path.join(os.homedir(), '.jarvis');
const HISTORY_FILE = path.join(JARVIS_DIR, 'history');
const MAX_HISTORY = 100;

/**
 * Ensure .jarvis directory exists
 */
function ensureDir(): void {
  if (!fs.existsSync(JARVIS_DIR)) {
    fs.mkdirSync(JARVIS_DIR, { recursive: true });
  }
}

/**
 * Load history from file
 */
export function loadHistory(): string[] {
  try {
    if (fs.existsSync(HISTORY_FILE)) {
      const content = fs.readFileSync(HISTORY_FILE, 'utf-8');
      return content.split('\n').filter(line => line.trim());
    }
  } catch {
    // Ignore errors
  }
  return [];
}

/**
 * Save history to file
 */
export function saveHistory(history: string[]): void {
  ensureDir();
  try {
    const trimmed = history.slice(-MAX_HISTORY);
    fs.writeFileSync(HISTORY_FILE, trimmed.join('\n'));
  } catch {
    // Ignore errors
  }
}

/**
 * Add entry to history
 */
export function addToHistory(entry: string): void {
  if (!entry.trim()) return;

  const history = loadHistory();
  // Avoid duplicates of last entry
  if (history[history.length - 1] !== entry) {
    history.push(entry);
  }
  saveHistory(history);
}

/**
 * Clear history
 */
export function clearHistory(): void {
  ensureDir();
  try {
    fs.writeFileSync(HISTORY_FILE, '');
  } catch {
    // Ignore errors
  }
}

/**
 * Get history for display
 */
export function getHistoryList(): { index: number; entry: string }[] {
  const history = loadHistory();
  return history.map((entry, index) => ({
    index: index + 1,
    entry: entry.length > 60 ? entry.substring(0, 57) + '...' : entry,
  }));
}
