/**
 * Orb Core Component
 * Central glowing orb with pulsing animation
 */

import React, { useEffect, useRef, useState } from 'react';
import { colors, sizes, glows, durations } from '../../core/theme.js';
import { createPulseAnimation, type Animation } from '../../core/animations.js';
import { type StateConfig, getStateConfig } from './states.js';
import { getOrbStateMachine, type OrbState } from './state-machine.js';

export interface OrbCoreProps {
  size?: number;
  state?: OrbState;
  className?: string;
  style?: React.CSSProperties;
}

/**
 * OrbCore - The glowing center of Jarvis
 */
export function OrbCore({
  size = sizes.orbMedium,
  state,
  className = '',
  style = {},
}: OrbCoreProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<Animation | null>(null);
  const [config, setConfig] = useState<StateConfig>(getStateConfig(state ?? 'idle'));
  const [scale, setScale] = useState(1);
  const [opacity, setOpacity] = useState(1);

  // Subscribe to state machine
  useEffect(() => {
    if (state) {
      // Controlled mode - use prop
      setConfig(getStateConfig(state));
    } else {
      // Uncontrolled mode - subscribe to global state
      const stateMachine = getOrbStateMachine();
      const unsubscribe = stateMachine.addListener((_, newConfig) => {
        setConfig(newConfig);
      });
      return unsubscribe;
    }
  }, [state]);

  // Pulse animation
  useEffect(() => {
    animationRef.current?.stop();

    const pulseSpeed = config.pulseSpeed;
    const animation = createPulseAnimation(
      (newScale, newOpacity) => {
        setScale(newScale);
        setOpacity(newOpacity);
      },
      {
        duration: durations.idlePulse / pulseSpeed,
        minScale: 0.97,
        maxScale: 1.03,
      }
    );

    animation.start();
    animationRef.current = animation;

    return () => animation.stop();
  }, [config.pulseSpeed]);

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const canvasSize = size * 1.5; // Extra space for glow

    canvas.width = canvasSize * dpr;
    canvas.height = canvasSize * dpr;
    canvas.style.width = `${canvasSize}px`;
    canvas.style.height = `${canvasSize}px`;
    ctx.scale(dpr, dpr);

    const centerX = canvasSize / 2;
    const centerY = canvasSize / 2;
    const radius = (size / 2) * scale;

    // Clear
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    // Outer glow
    const glowRadius = radius * 1.5 * config.glowIntensity;
    const outerGlow = ctx.createRadialGradient(
      centerX, centerY, radius * 0.5,
      centerX, centerY, glowRadius
    );
    outerGlow.addColorStop(0, config.color + '80');
    outerGlow.addColorStop(0.5, config.color + '40');
    outerGlow.addColorStop(1, 'transparent');

    ctx.fillStyle = outerGlow;
    ctx.beginPath();
    ctx.arc(centerX, centerY, glowRadius, 0, Math.PI * 2);
    ctx.fill();

    // Main orb gradient
    const gradient = ctx.createRadialGradient(
      centerX - radius * 0.3, centerY - radius * 0.3, 0,
      centerX, centerY, radius
    );
    gradient.addColorStop(0, '#FFFFFF');
    gradient.addColorStop(0.2, config.color);
    gradient.addColorStop(0.8, colors.coreDark);
    gradient.addColorStop(1, colors.backgroundDark);

    // Draw orb
    ctx.globalAlpha = opacity;
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
    ctx.fill();

    // Inner highlight
    const highlight = ctx.createRadialGradient(
      centerX - radius * 0.2, centerY - radius * 0.2, 0,
      centerX, centerY, radius * 0.5
    );
    highlight.addColorStop(0, 'rgba(255, 255, 255, 0.8)');
    highlight.addColorStop(0.5, 'rgba(255, 255, 255, 0.2)');
    highlight.addColorStop(1, 'transparent');

    ctx.fillStyle = highlight;
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.globalAlpha = 1;
  }, [size, scale, opacity, config]);

  return (
    <canvas
      ref={canvasRef}
      className={`orb-core ${className}`}
      style={{
        ...style,
        display: 'block',
      }}
    />
  );
}

export default OrbCore;
