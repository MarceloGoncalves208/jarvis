/**
 * Audio Visualizer Component
 * Liquid metal audio visualization
 */

import React, { useEffect, useRef, useState } from 'react';
import { colors, sizes } from '../../core/theme.js';
import { type StateConfig, getStateConfig } from '../orb/states.js';
import { getOrbStateMachine, type OrbState } from '../orb/state-machine.js';
import { AudioAnalyzer } from './audio-analyzer.js';
import { LiquidBars } from './liquid-bars.js';

export interface AudioVisualizerProps {
  width?: number;
  height?: number;
  barCount?: number;
  state?: OrbState;
  audioSource?: 'microphone' | 'tts' | 'demo';
  className?: string;
  style?: React.CSSProperties;
}

/**
 * AudioVisualizer - Liquid metal bars responding to audio
 */
export function AudioVisualizer({
  width = 400,
  height = 120,
  barCount = sizes.barCount,
  state,
  audioSource = 'demo',
  className = '',
  style = {},
}: AudioVisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const analyzerRef = useRef<AudioAnalyzer | null>(null);
  const liquidBarsRef = useRef<LiquidBars | null>(null);
  const frameRef = useRef<number>(0);
  const [config, setConfig] = useState<StateConfig>(getStateConfig(state ?? 'idle'));
  const [connected, setConnected] = useState(false);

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

  // Initialize liquid bars
  useEffect(() => {
    liquidBarsRef.current = new LiquidBars({
      barCount,
      maxHeight: height / 2 - 10,
    });
  }, [barCount, height]);

  // Setup audio analyzer
  useEffect(() => {
    if (audioSource === 'microphone') {
      const analyzer = new AudioAnalyzer();
      analyzerRef.current = analyzer;

      analyzer.connectMicrophone().then(success => {
        setConnected(success);
      });

      return () => analyzer.dispose();
    } else if (audioSource === 'demo') {
      // Demo mode - no analyzer needed
      setConnected(true);
    }
  }, [audioSource]);

  // Animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.scale(dpr, dpr);

    let lastTime = performance.now();
    const barWidth = sizes.barWidth;
    const gap = sizes.barGap;
    const totalWidth = barCount * (barWidth + gap) - gap;
    const startX = (width - totalWidth) / 2;
    const centerY = height / 2;

    const animate = () => {
      const now = performance.now();
      const dt = now - lastTime;
      lastTime = now;

      // Get audio data
      let values: number[];

      if (audioSource === 'demo') {
        // Generate demo wave
        values = [];
        for (let i = 0; i < barCount; i++) {
          const phase = (i / barCount) * Math.PI * 2;
          const wave = Math.sin(now * 0.002 + phase) * 0.5 + 0.5;
          const variation = Math.sin(now * 0.003 + phase * 2) * 0.3;
          values.push(Math.max(0.1, wave * 0.7 + variation * config.glowIntensity * 0.3));
        }
      } else if (analyzerRef.current?.isConnected()) {
        values = analyzerRef.current.getBars(barCount);
      } else {
        values = new Array(barCount).fill(0.1);
      }

      // Update liquid bars
      liquidBarsRef.current?.setTargets(values);
      liquidBarsRef.current?.update(dt);

      const heights = liquidBarsRef.current?.getHeights() ?? [];

      // Clear canvas
      ctx.clearRect(0, 0, width, height);

      // Draw bars with liquid effect
      for (let i = 0; i < heights.length; i++) {
        const x = startX + i * (barWidth + gap);
        const h = heights[i];

        // Calculate color based on height
        const intensity = h / (height / 2 - 10);
        const color = interpolateColor(
          colors.audioLow,
          intensity > 0.5 ? colors.audioHigh : colors.audioMid,
          intensity
        );

        // Draw top bar
        ctx.fillStyle = color;
        ctx.shadowColor = config.color;
        ctx.shadowBlur = 8 * config.glowIntensity;

        drawRoundedRect(ctx, x, centerY - h, barWidth, h, 2);

        // Draw mirrored bottom bar (slightly smaller)
        ctx.globalAlpha = 0.6;
        drawRoundedRect(ctx, x, centerY, barWidth, h * 0.8, 2);
        ctx.globalAlpha = 1;

        ctx.shadowBlur = 0;
      }

      // Draw center line
      ctx.strokeStyle = config.color + '40';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(startX - 10, centerY);
      ctx.lineTo(startX + totalWidth + 10, centerY);
      ctx.stroke();

      frameRef.current = requestAnimationFrame(animate);
    };

    frameRef.current = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(frameRef.current);
  }, [width, height, barCount, audioSource, config, connected]);

  return (
    <canvas
      ref={canvasRef}
      className={`audio-visualizer ${className}`}
      style={{
        ...style,
        display: 'block',
      }}
    />
  );
}

/**
 * Draw rounded rectangle
 */
function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number
): void {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
  ctx.fill();
}

/**
 * Interpolate colors
 */
function interpolateColor(color1: string, color2: string, t: number): string {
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

export default AudioVisualizer;
