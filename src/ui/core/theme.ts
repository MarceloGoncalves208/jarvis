/**
 * Jarvis Visual Theme
 * Iron Man-inspired color palette and design tokens
 */

/**
 * Color palette
 */
export const colors = {
  // Primary colors
  core: '#00D4FF',
  coreLight: '#66E5FF',
  coreDark: '#0099CC',

  // Ring colors
  ring: '#0066CC',
  ringLight: '#3399FF',
  ringDark: '#004499',

  // Active/highlight
  active: '#00FFFF',
  activeGlow: 'rgba(0, 255, 255, 0.5)',

  // Background
  background: '#0A1628',
  backgroundLight: '#1A2638',
  backgroundDark: '#050D14',

  // State colors
  idle: '#00D4FF',
  listening: '#00FF88',
  processing: '#FFD700',
  speaking: '#00D4FF',
  error: '#FF4444',

  // Particle colors
  particle: '#00D4FF',
  particleTrail: 'rgba(0, 212, 255, 0.3)',

  // Audio visualizer
  audioLow: '#0066CC',
  audioMid: '#00D4FF',
  audioHigh: '#00FFFF',
} as const;

/**
 * Animation durations (ms)
 */
export const durations = {
  idlePulse: 2000,
  ringRotation: 8000,
  stateTransition: 300,
  audioUpdate: 50,
  particleFade: 1000,
  glowPulse: 1500,
} as const;

/**
 * Easing functions
 */
export const easings = {
  default: 'cubic-bezier(0.4, 0, 0.2, 1)',
  easeIn: 'cubic-bezier(0.4, 0, 1, 1)',
  easeOut: 'cubic-bezier(0, 0, 0.2, 1)',
  easeInOut: 'cubic-bezier(0.4, 0, 0.2, 1)',
  spring: 'cubic-bezier(0.175, 0.885, 0.32, 1.275)',
  linear: 'linear',
} as const;

/**
 * Size presets
 */
export const sizes = {
  // Orb sizes
  orbSmall: 120,
  orbMedium: 200,
  orbLarge: 300,

  // Ring sizes (relative to orb)
  ringGap: 15,
  ringWidth: 2,

  // Particle sizes
  particleMin: 2,
  particleMax: 6,
  particleCount: 50,

  // Audio bars
  barCount: 32,
  barWidth: 4,
  barGap: 2,
  barMaxHeight: 60,
} as const;

/**
 * Glow effects
 */
export const glows = {
  coreBlur: 20,
  coreSpread: 10,
  ringBlur: 8,
  particleBlur: 4,
  activeMultiplier: 1.5,
} as const;

/**
 * Theme configuration
 */
export interface ThemeConfig {
  colors: typeof colors;
  durations: typeof durations;
  easings: typeof easings;
  sizes: typeof sizes;
  glows: typeof glows;
}

/**
 * Default theme
 */
export const defaultTheme: ThemeConfig = {
  colors,
  durations,
  easings,
  sizes,
  glows,
};

/**
 * Get state color
 */
export function getStateColor(state: string): string {
  switch (state) {
    case 'listening':
      return colors.listening;
    case 'processing':
      return colors.processing;
    case 'speaking':
      return colors.speaking;
    case 'error':
      return colors.error;
    default:
      return colors.idle;
  }
}

/**
 * Interpolate between colors (simple hex)
 */
export function lerpColor(color1: string, color2: string, t: number): string {
  const c1 = parseInt(color1.slice(1), 16);
  const c2 = parseInt(color2.slice(1), 16);

  const r1 = (c1 >> 16) & 255;
  const g1 = (c1 >> 8) & 255;
  const b1 = c1 & 255;

  const r2 = (c2 >> 16) & 255;
  const g2 = (c2 >> 8) & 255;
  const b2 = c2 & 255;

  const r = Math.round(r1 + (r2 - r1) * t);
  const g = Math.round(g1 + (g2 - g1) * t);
  const b = Math.round(b1 + (b2 - b1) * t);

  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}
