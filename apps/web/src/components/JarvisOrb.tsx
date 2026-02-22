'use client';

import { useEffect, useRef } from 'react';

interface JarvisOrbProps {
  state: 'idle' | 'listening' | 'processing' | 'speaking';
  size?: number;
}

// Color palette
const colors = {
  idle: '#00D4FF',
  listening: '#00FF88',
  processing: '#FFD700',
  speaking: '#00FFFF',
  ring: '#0066CC',
  background: '#0A1628',
};

export function JarvisOrb({ state, size = 200 }: JarvisOrbProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>(0);
  const timeRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const centerX = size / 2;
    const centerY = size / 2;
    const coreRadius = size * 0.15;
    const ringRadius = size * 0.3;

    const animate = (timestamp: number) => {
      timeRef.current = timestamp * 0.001; // Convert to seconds
      const t = timeRef.current;

      // Clear canvas
      ctx.clearRect(0, 0, size, size);

      // Get state-specific properties
      const stateColor = colors[state];
      const pulseSpeed = state === 'processing' ? 4 : state === 'speaking' ? 3 : 1;
      const ringSpeed = state === 'processing' ? 2 : 1;

      // Draw outer glow
      const glowGradient = ctx.createRadialGradient(
        centerX,
        centerY,
        coreRadius,
        centerX,
        centerY,
        ringRadius * 1.5
      );
      glowGradient.addColorStop(0, stateColor + '40');
      glowGradient.addColorStop(0.5, stateColor + '10');
      glowGradient.addColorStop(1, 'transparent');
      ctx.fillStyle = glowGradient;
      ctx.fillRect(0, 0, size, size);

      // Draw rings
      const ringCount = 3;
      for (let i = 0; i < ringCount; i++) {
        const ringOffset = (i / ringCount) * Math.PI * 2;
        const currentRadius = ringRadius * (0.8 + i * 0.15);
        const rotation = t * ringSpeed + ringOffset;
        const opacity = 0.3 + Math.sin(t * 2 + i) * 0.1;

        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.rotate(rotation);

        // Draw ring arc
        ctx.beginPath();
        ctx.arc(0, 0, currentRadius, 0, Math.PI * 1.5);
        ctx.strokeStyle = colors.ring + Math.floor(opacity * 255).toString(16).padStart(2, '0');
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.restore();
      }

      // Draw core
      const pulseScale = 1 + Math.sin(t * pulseSpeed) * 0.1;
      const currentCoreRadius = coreRadius * pulseScale;

      // Core gradient
      const coreGradient = ctx.createRadialGradient(
        centerX - coreRadius * 0.3,
        centerY - coreRadius * 0.3,
        0,
        centerX,
        centerY,
        currentCoreRadius
      );
      coreGradient.addColorStop(0, '#FFFFFF');
      coreGradient.addColorStop(0.3, stateColor);
      coreGradient.addColorStop(1, stateColor + '80');

      ctx.beginPath();
      ctx.arc(centerX, centerY, currentCoreRadius, 0, Math.PI * 2);
      ctx.fillStyle = coreGradient;
      ctx.fill();

      // Draw particles (only in processing/speaking states)
      if (state === 'processing' || state === 'speaking') {
        const particleCount = 8;
        for (let i = 0; i < particleCount; i++) {
          const angle = (i / particleCount) * Math.PI * 2 + t;
          const distance = ringRadius * (0.6 + Math.sin(t * 3 + i) * 0.2);
          const particleX = centerX + Math.cos(angle) * distance;
          const particleY = centerY + Math.sin(angle) * distance;
          const particleSize = 3 + Math.sin(t * 4 + i) * 2;

          ctx.beginPath();
          ctx.arc(particleX, particleY, particleSize, 0, Math.PI * 2);
          ctx.fillStyle = stateColor + '80';
          ctx.fill();
        }
      }

      animationRef.current = requestAnimationFrame(animate);
    };

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
    };
  }, [state, size]);

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <canvas
        ref={canvasRef}
        width={size}
        height={size}
        className="block"
      />
      {/* State indicator */}
      <div
        className="absolute bottom-0 left-1/2 -translate-x-1/2 text-xs px-2 py-1 rounded-full"
        style={{
          backgroundColor: colors[state] + '20',
          color: colors[state],
          border: `1px solid ${colors[state]}40`,
        }}
      >
        {state.charAt(0).toUpperCase() + state.slice(1)}
      </div>
    </div>
  );
}
