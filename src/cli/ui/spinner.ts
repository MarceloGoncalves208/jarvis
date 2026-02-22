/**
 * CLI Spinner
 * Loading indicators for async operations
 */

import ora, { type Ora } from 'ora';
import { colors } from './colors.js';

let currentSpinner: Ora | null = null;

/**
 * Start a spinner with message
 */
export function startSpinner(message: string): Ora {
  stopSpinner(); // Stop any existing spinner
  currentSpinner = ora({
    text: message,
    color: 'cyan',
    spinner: 'dots',
  }).start();
  return currentSpinner;
}

/**
 * Update spinner text
 */
export function updateSpinner(message: string): void {
  if (currentSpinner) {
    currentSpinner.text = message;
  }
}

/**
 * Stop spinner with success
 */
export function spinnerSuccess(message?: string): void {
  if (currentSpinner) {
    currentSpinner.succeed(message ? colors.success(message) : undefined);
    currentSpinner = null;
  }
}

/**
 * Stop spinner with error
 */
export function spinnerError(message?: string): void {
  if (currentSpinner) {
    currentSpinner.fail(message ? colors.error(message) : undefined);
    currentSpinner = null;
  }
}

/**
 * Stop spinner without status
 */
export function stopSpinner(): void {
  if (currentSpinner) {
    currentSpinner.stop();
    // Clear any residual text on the line
    process.stdout.write('\r\x1b[K');
    currentSpinner = null;
  }
}

/**
 * Jarvis "thinking" spinner
 */
export function jarvisThinking(): Ora {
  return startSpinner(colors.primary('Processando...'));
}
