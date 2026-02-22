/**
 * Particle System
 * Floating particles around the orb
 */

import React, { useEffect, useRef, useState } from 'react';
import { sizes, durations } from '../../core/theme.js';
import { random, randomAngle, distance, lerp } from '../../core/animations.js';
import { type StateConfig, getStateConfig } from './states.js';
import { getOrbStateMachine, type OrbState } from './state-machine.js';

export interface ParticleSystemProps {
  size?: number;
  maxParticles?: number;
  state?: OrbState;
  className?: string;
  style?: React.CSSProperties;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  opacity: number;
  life: number;
  maxLife: number;
  trail: Array<{ x: number; y: number }>;
}

/**
 * ParticleSystem - Floating particles with trails
 */
export function ParticleSystem({
  size = sizes.orbMedium,
  maxParticles = sizes.particleCount,
  state,
  className = '',
  style = {},
}: ParticleSystemProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const frameRef = useRef<number>(0);
  const [config, setConfig] = useState<StateConfig>(getStateConfig(state ?? 'idle'));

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

  // Create particle
  const createParticle = (centerX: number, centerY: number, orbRadius: number): Particle => {
    const angle = randomAngle();
    const dist = orbRadius + random(20, 80);
    const x = centerX + Math.cos(angle) * dist;
    const y = centerY + Math.sin(angle) * dist;

    return {
      x,
      y,
      vx: random(-0.5, 0.5),
      vy: random(-0.5, 0.5),
      radius: random(sizes.particleMin, sizes.particleMax),
      opacity: random(0.3, 0.8),
      life: 0,
      maxLife: random(2000, 5000),
      trail: [],
    };
  };

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const canvasSize = size * 2.5;

    canvas.width = canvasSize * dpr;
    canvas.height = canvasSize * dpr;
    canvas.style.width = `${canvasSize}px`;
    canvas.style.height = `${canvasSize}px`;
    ctx.scale(dpr, dpr);

    const centerX = canvasSize / 2;
    const centerY = canvasSize / 2;
    const orbRadius = size / 2;

    let lastTime = performance.now();

    const animate = () => {
      const now = performance.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      // Clear canvas
      ctx.clearRect(0, 0, canvasSize, canvasSize);

      // Adjust particle count based on state
      const targetCount = Math.min(config.particleCount, maxParticles);

      // Add particles
      while (particlesRef.current.length < targetCount) {
        particlesRef.current.push(createParticle(centerX, centerY, orbRadius));
      }

      // Remove excess particles
      while (particlesRef.current.length > targetCount) {
        particlesRef.current.pop();
      }

      const speedMultiplier = config.particleSpeed;

      // Update and draw particles
      particlesRef.current = particlesRef.current.filter(particle => {
        // Update life
        particle.life += dt * 1000;

        if (particle.life > particle.maxLife) {
          return false;
        }

        // Add to trail
        particle.trail.push({ x: particle.x, y: particle.y });
        if (particle.trail.length > 10) {
          particle.trail.shift();
        }

        // Calculate attraction to center
        const dx = centerX - particle.x;
        const dy = centerY - particle.y;
        const dist = distance(particle.x, particle.y, centerX, centerY);

        // Apply attraction (stronger near edge, weaker near center)
        const attraction = 0.02 * speedMultiplier;
        if (dist > orbRadius * 1.5) {
          particle.vx += (dx / dist) * attraction;
          particle.vy += (dy / dist) * attraction;
        }

        // Apply orbital force (tangent to center)
        const tangentX = -dy / dist;
        const tangentY = dx / dist;
        particle.vx += tangentX * 0.01 * speedMultiplier;
        particle.vy += tangentY * 0.01 * speedMultiplier;

        // Apply velocity with damping
        particle.vx *= 0.98;
        particle.vy *= 0.98;
        particle.x += particle.vx * speedMultiplier;
        particle.y += particle.vy * speedMultiplier;

        // Keep away from center
        if (dist < orbRadius + 10) {
          const pushX = (particle.x - centerX) / dist;
          const pushY = (particle.y - centerY) / dist;
          particle.x = centerX + pushX * (orbRadius + 15);
          particle.y = centerY + pushY * (orbRadius + 15);
        }

        // Calculate opacity based on life
        const lifeRatio = particle.life / particle.maxLife;
        const fadeIn = Math.min(lifeRatio * 5, 1);
        const fadeOut = 1 - Math.max((lifeRatio - 0.8) * 5, 0);
        const currentOpacity = particle.opacity * fadeIn * fadeOut;

        // Draw trail
        if (particle.trail.length > 1) {
          ctx.strokeStyle = config.color;
          ctx.lineWidth = particle.radius * 0.5;
          ctx.lineCap = 'round';

          for (let i = 1; i < particle.trail.length; i++) {
            const trailOpacity = (i / particle.trail.length) * currentOpacity * 0.3;
            ctx.globalAlpha = trailOpacity;
            ctx.beginPath();
            ctx.moveTo(particle.trail[i - 1].x, particle.trail[i - 1].y);
            ctx.lineTo(particle.trail[i].x, particle.trail[i].y);
            ctx.stroke();
          }
        }

        // Draw particle
        ctx.globalAlpha = currentOpacity;
        ctx.fillStyle = config.color;
        ctx.shadowColor = config.color;
        ctx.shadowBlur = particle.radius * 2;

        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;

        return true;
      });

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameRef.current);
    };
  }, [size, maxParticles, config]);

  return (
    <canvas
      ref={canvasRef}
      className={`particle-system ${className}`}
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

export default ParticleSystem;
