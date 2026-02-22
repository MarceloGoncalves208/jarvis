/**
 * Jarvis Orb Component
 * Complete orb assembly with core, rings, particles, and visualizer
 */

import React, { useEffect, useState } from 'react';
import { sizes, colors } from '../../core/theme.js';
import { OrbCore } from './OrbCore.js';
import { OrbRings } from './OrbRings.js';
import { ParticleSystem } from './ParticleSystem.js';
import { AudioVisualizer } from '../visualizer/AudioVisualizer.js';
import {
  getOrbStateMachine,
  setOrbState,
  type OrbState,
} from './state-machine.js';

export interface JarvisOrbProps {
  size?: number;
  state?: OrbState;
  showRings?: boolean;
  showParticles?: boolean;
  showVisualizer?: boolean;
  audioSource?: 'microphone' | 'tts' | 'demo';
  className?: string;
  style?: React.CSSProperties;
  onStateChange?: (state: OrbState) => void;
}

/**
 * JarvisOrb - The complete visual interface
 */
export function JarvisOrb({
  size = sizes.orbMedium,
  state,
  showRings = true,
  showParticles = true,
  showVisualizer = true,
  audioSource = 'demo',
  className = '',
  style = {},
  onStateChange,
}: JarvisOrbProps) {
  const [currentState, setCurrentState] = useState<OrbState>(state ?? 'idle');

  // Set initial state
  useEffect(() => {
    if (state) {
      setOrbState(state);
      setCurrentState(state);
    }
  }, [state]);

  // Subscribe to state changes
  useEffect(() => {
    const stateMachine = getOrbStateMachine();
    const unsubscribe = stateMachine.addListener((newState) => {
      setCurrentState(newState);
      onStateChange?.(newState);
    });
    return unsubscribe;
  }, [onStateChange]);

  const containerSize = size * 2.5;
  const visualizerWidth = size * 1.5;

  return (
    <div
      className={`jarvis-orb ${className}`}
      style={{
        ...style,
        position: 'relative',
        width: containerSize,
        height: containerSize + (showVisualizer ? 80 : 0),
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Orb container */}
      <div
        style={{
          position: 'relative',
          width: containerSize,
          height: containerSize,
        }}
      >
        {/* Particles (behind everything) */}
        {showParticles && (
          <ParticleSystem
            size={size}
            state={state}
          />
        )}

        {/* Rings */}
        {showRings && (
          <OrbRings
            size={size}
            state={state}
          />
        )}

        {/* Core (center) */}
        <div
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }}
        >
          <OrbCore
            size={size}
            state={state}
          />
        </div>
      </div>

      {/* Audio Visualizer (below orb) */}
      {showVisualizer && (
        <div
          style={{
            marginTop: -20,
          }}
        >
          <AudioVisualizer
            width={visualizerWidth}
            height={80}
            state={state}
            audioSource={audioSource}
          />
        </div>
      )}
    </div>
  );
}

/**
 * Control functions for external use
 */
export const OrbControls = {
  setState: setOrbState,
  getState: () => getOrbStateMachine().getState(),
  getStateMachine: getOrbStateMachine,
};

export default JarvisOrb;
