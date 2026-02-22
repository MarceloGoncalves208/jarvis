/**
 * Orb Rings Component
 * Animated concentric rings around the core
 */

import React, { useEffect, useRef, useState } from 'react';
import { colors, sizes, durations } from '../../core/theme.js';
import { createRotationAnimation, type Animation } from '../../core/animations.js';
import { type StateConfig, getStateConfig } from './states.js';
import { getOrbStateMachine, type OrbState } from './state-machine.js';

export interface OrbRingsProps {
  size?: number;
  ringCount?: number;
  state?: OrbState;
  className?: string;
  style?: React.CSSProperties;
}

interface Ring {
  radius: number;
  rotation: number;
  speed: number;
  direction: 1 | -1;
  dashArray: number[];
  opacity: number;
  width: number;
}

/**
 * OrbRings - Rotating rings around the orb
 */
export function OrbRings({
  size = sizes.orbMedium,
  ringCount = 4,
  state,
  className = '',
  style = {},
}: OrbRingsProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationsRef = useRef<Animation[]>([]);
  const [config, setConfig] = useState<StateConfig>(getStateConfig(state ?? 'idle'));
  const [rings, setRings] = useState<Ring[]>([]);

  // Initialize rings
  useEffect(() => {
    const newRings: Ring[] = [];
    const baseRadius = size / 2 + sizes.ringGap;

    for (let i = 0; i < ringCount; i++) {
      newRings.push({
        radius: baseRadius + i * sizes.ringGap,
        rotation: 0,
        speed: 1 + i * 0.3,
        direction: i % 2 === 0 ? 1 : -1,
        dashArray: [10 + i * 5, 5 + i * 2],
        opacity: 0.8 - i * 0.15,
        width: sizes.ringWidth,
      });
    }

    setRings(newRings);
  }, [size, ringCount]);

  // Subscribe to state machine
  useEffect(() => {
    if (state) {
      setConfig(getStateConfig(state));
    } else {
      const stateMachine = getOrbStateMachine();
      const unsubscribe = stateMachine.addListener((_, newConfig) => {
        setConfig(newConfig);
      });
      return unsubscribe;
    }
  }, [state]);

  // Rotation animations
  useEffect(() => {
    // Stop previous animations
    animationsRef.current.forEach(a => a.stop());
    animationsRef.current = [];

    const speedMultiplier = config.ringSpeed;

    rings.forEach((ring, index) => {
      const animation = createRotationAnimation(
        (angle) => {
          setRings(prev => {
            const updated = [...prev];
            if (updated[index]) {
              updated[index] = { ...updated[index], rotation: angle };
            }
            return updated;
          });
        },
        {
          duration: (durations.ringRotation / ring.speed) / speedMultiplier,
          direction: ring.direction,
        }
      );

      animation.start();
      animationsRef.current.push(animation);
    });

    return () => {
      animationsRef.current.forEach(a => a.stop());
    };
  }, [rings.length, config.ringSpeed]);

  // Canvas rendering
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const canvasSize = size * 2;

    canvas.width = canvasSize * dpr;
    canvas.height = canvasSize * dpr;
    canvas.style.width = `${canvasSize}px`;
    canvas.style.height = `${canvasSize}px`;
    ctx.scale(dpr, dpr);

    const centerX = canvasSize / 2;
    const centerY = canvasSize / 2;

    // Clear
    ctx.clearRect(0, 0, canvasSize, canvasSize);

    // Draw rings
    rings.forEach((ring) => {
      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate((ring.rotation * Math.PI) / 180);
      ctx.translate(-centerX, -centerY);

      ctx.strokeStyle = config.color;
      ctx.globalAlpha = ring.opacity;
      ctx.lineWidth = ring.width;
      ctx.setLineDash(ring.dashArray);

      // Add glow
      ctx.shadowColor = config.color;
      ctx.shadowBlur = 4;

      ctx.beginPath();
      ctx.arc(centerX, centerY, ring.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    });
  }, [rings, config, size]);

  return (
    <canvas
      ref={canvasRef}
      className={`orb-rings ${className}`}
      style={{
        ...style,
        display: 'block',
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }}
    />
  );
}

export default OrbRings;
