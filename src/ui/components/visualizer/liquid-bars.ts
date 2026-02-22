/**
 * Liquid Bars
 * Smooth, organic bar animation with bezier curves
 */

import { lerp, smoothStep } from '../../core/animations.js';

/**
 * Bar state
 */
export interface Bar {
  targetHeight: number;
  currentHeight: number;
  velocity: number;
  phase: number;
}

/**
 * Liquid Bars configuration
 */
export interface LiquidBarsConfig {
  barCount: number;
  maxHeight: number;
  smoothing: number;
  wobbleAmount: number;
  wobbleSpeed: number;
}

const DEFAULT_CONFIG: LiquidBarsConfig = {
  barCount: 32,
  maxHeight: 60,
  smoothing: 0.15,
  wobbleAmount: 3,
  wobbleSpeed: 0.003,
};

/**
 * Liquid Bars Manager
 * Creates smooth, organic bar animations
 */
export class LiquidBars {
  private bars: Bar[] = [];
  private config: LiquidBarsConfig;
  private time: number = 0;

  constructor(config: Partial<LiquidBarsConfig> = {}) {
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.initBars();
  }

  /**
   * Initialize bars
   */
  private initBars(): void {
    this.bars = [];
    for (let i = 0; i < this.config.barCount; i++) {
      this.bars.push({
        targetHeight: 0,
        currentHeight: 0,
        velocity: 0,
        phase: (i / this.config.barCount) * Math.PI * 2,
      });
    }
  }

  /**
   * Update bar targets from audio data
   */
  setTargets(values: number[]): void {
    for (let i = 0; i < this.bars.length; i++) {
      const value = values[i] ?? 0;
      this.bars[i].targetHeight = value * this.config.maxHeight;
    }
  }

  /**
   * Update animation (call every frame)
   */
  update(dt: number): void {
    this.time += dt;

    for (const bar of this.bars) {
      // Spring physics for smooth following
      const diff = bar.targetHeight - bar.currentHeight;
      bar.velocity += diff * this.config.smoothing;
      bar.velocity *= 0.85; // Damping
      bar.currentHeight += bar.velocity;

      // Add organic wobble
      const wobble =
        Math.sin(this.time * this.config.wobbleSpeed + bar.phase) *
        this.config.wobbleAmount *
        (bar.currentHeight / this.config.maxHeight);

      bar.currentHeight = Math.max(0, bar.currentHeight + wobble * 0.1);
    }
  }

  /**
   * Get current bar heights
   */
  getHeights(): number[] {
    return this.bars.map(bar => bar.currentHeight);
  }

  /**
   * Get smoothed bezier path for organic look
   */
  getBezierPath(
    startX: number,
    baseY: number,
    barWidth: number,
    gap: number,
    mirror: boolean = false
  ): string {
    const heights = this.getHeights();
    const points: Array<{ x: number; y: number }> = [];

    // Generate control points
    for (let i = 0; i < heights.length; i++) {
      const x = startX + i * (barWidth + gap) + barWidth / 2;
      const h = heights[i];
      const y = mirror ? baseY + h : baseY - h;
      points.push({ x, y });
    }

    if (points.length < 2) return '';

    // Build smooth curve path
    let path = `M ${points[0].x} ${baseY}`;
    path += ` L ${points[0].x} ${points[0].y}`;

    // Catmull-Rom to Bezier
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[Math.max(0, i - 1)];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[Math.min(points.length - 1, i + 2)];

      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }

    path += ` L ${points[points.length - 1].x} ${baseY}`;
    path += ' Z';

    return path;
  }

  /**
   * Reset all bars
   */
  reset(): void {
    for (const bar of this.bars) {
      bar.targetHeight = 0;
      bar.currentHeight = 0;
      bar.velocity = 0;
    }
  }

  /**
   * Get bar count
   */
  getBarCount(): number {
    return this.config.barCount;
  }

  /**
   * Update config
   */
  setConfig(config: Partial<LiquidBarsConfig>): void {
    this.config = { ...this.config, ...config };
    if (config.barCount && config.barCount !== this.bars.length) {
      this.initBars();
    }
  }
}
