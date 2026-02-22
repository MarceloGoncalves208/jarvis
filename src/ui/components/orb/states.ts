/**
 * Orb States
 * Visual state definitions for the Jarvis Orb
 */

import { colors } from '../../core/theme.js';

/**
 * Orb state names
 */
export type OrbState = 'idle' | 'listening' | 'processing' | 'speaking' | 'error';

/**
 * State visual configuration
 */
export interface StateConfig {
  color: string;
  glowIntensity: number;
  pulseSpeed: number;
  ringSpeed: number;
  particleCount: number;
  particleSpeed: number;
}

/**
 * State configurations
 */
export const stateConfigs: Record<OrbState, StateConfig> = {
  idle: {
    color: colors.idle,
    glowIntensity: 1.0,
    pulseSpeed: 1.0,
    ringSpeed: 1.0,
    particleCount: 30,
    particleSpeed: 1.0,
  },
  listening: {
    color: colors.listening,
    glowIntensity: 1.3,
    pulseSpeed: 1.5,
    ringSpeed: 1.2,
    particleCount: 50,
    particleSpeed: 1.3,
  },
  processing: {
    color: colors.processing,
    glowIntensity: 1.5,
    pulseSpeed: 2.0,
    ringSpeed: 2.0,
    particleCount: 80,
    particleSpeed: 2.0,
  },
  speaking: {
    color: colors.speaking,
    glowIntensity: 1.4,
    pulseSpeed: 1.2,
    ringSpeed: 1.5,
    particleCount: 60,
    particleSpeed: 1.5,
  },
  error: {
    color: colors.error,
    glowIntensity: 1.8,
    pulseSpeed: 3.0,
    ringSpeed: 0.5,
    particleCount: 20,
    particleSpeed: 0.5,
  },
};

/**
 * Get state config
 */
export function getStateConfig(state: OrbState): StateConfig {
  return stateConfigs[state] ?? stateConfigs.idle;
}

/**
 * Interpolate between two state configs
 */
export function interpolateStates(
  from: StateConfig,
  to: StateConfig,
  t: number
): StateConfig {
  return {
    color: to.color, // Color transitions are handled separately
    glowIntensity: from.glowIntensity + (to.glowIntensity - from.glowIntensity) * t,
    pulseSpeed: from.pulseSpeed + (to.pulseSpeed - from.pulseSpeed) * t,
    ringSpeed: from.ringSpeed + (to.ringSpeed - from.ringSpeed) * t,
    particleCount: Math.round(from.particleCount + (to.particleCount - from.particleCount) * t),
    particleSpeed: from.particleSpeed + (to.particleSpeed - from.particleSpeed) * t,
  };
}
