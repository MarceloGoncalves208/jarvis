/**
 * CLI Colors and Styling
 * Jarvis visual identity in terminal
 */

import chalk from 'chalk';

// Jarvis color palette (terminal approximation)
export const colors = {
  // Primary colors
  primary: chalk.hex('#00D4FF'),      // Electric blue
  secondary: chalk.hex('#0066CC'),    // Deep blue
  accent: chalk.hex('#00FFFF'),       // Cyan

  // Status colors
  success: chalk.hex('#00CC88'),      // Teal
  error: chalk.hex('#FF4444'),        // Soft red
  warning: chalk.hex('#FFAA00'),      // Orange

  // Text colors
  text: chalk.white,
  muted: chalk.gray,
  highlight: chalk.bold.white,
};

// Jarvis branding
export const jarvisLogo = colors.primary(`
       ██╗ █████╗ ██████╗ ██╗   ██╗██╗███████╗
       ██║██╔══██╗██╔══██╗██║   ██║██║██╔════╝
       ██║███████║██████╔╝██║   ██║██║███████╗
  ██   ██║██╔══██║██╔══██╗╚██╗ ██╔╝██║╚════██║
  ╚█████╔╝██║  ██║██║  ██║ ╚████╔╝ ██║███████║
   ╚════╝ ╚═╝  ╚═╝╚═╝  ╚═╝  ╚═══╝  ╚═╝╚══════╝
`);

export const jarvisSmall = colors.primary('◉ JARVIS');

// Formatted messages
export function jarvisSays(message: string): string {
  return `${colors.primary('JARVIS:')} ${message}`;
}

export function userSays(message: string): string {
  return `${colors.accent('Você:')} ${message}`;
}

export function systemMessage(message: string): string {
  return colors.muted(`[${message}]`);
}

export function errorMessage(message: string): string {
  return `${colors.error('✗')} ${message}`;
}

export function successMessage(message: string): string {
  return `${colors.success('✓')} ${message}`;
}

export function warningMessage(message: string): string {
  return `${colors.warning('⚠')} ${message}`;
}
