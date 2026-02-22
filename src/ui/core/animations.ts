/**
 * Shared Animation Core
 * Platform-agnostic animation utilities
 */

import { durations, easings } from './theme.js';

/**
 * Animation frame callback
 */
export type AnimationCallback = (progress: number, elapsed: number) => void;

/**
 * Animation options
 */
export interface AnimationOptions {
  duration: number;
  easing?: keyof typeof easings | ((t: number) => number);
  loop?: boolean;
  onComplete?: () => void;
}

/**
 * Easing functions (numeric)
 */
export const easingFunctions = {
  linear: (t: number) => t,
  easeIn: (t: number) => t * t,
  easeOut: (t: number) => t * (2 - t),
  easeInOut: (t: number) => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t,
  spring: (t: number) => {
    const c4 = (2 * Math.PI) / 3;
    return t === 0 ? 0 : t === 1 ? 1 :
      Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * c4) + 1;
  },
  bounce: (t: number) => {
    const n1 = 7.5625;
    const d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) return n1 * (t -= 1.5 / d1) * t + 0.75;
    if (t < 2.5 / d1) return n1 * (t -= 2.25 / d1) * t + 0.9375;
    return n1 * (t -= 2.625 / d1) * t + 0.984375;
  },
} as const;

/**
 * Animation controller
 */
export class Animation {
  private startTime: number = 0;
  private animationId: number = 0;
  private running: boolean = false;

  constructor(
    private callback: AnimationCallback,
    private options: AnimationOptions
  ) {}

  /**
   * Start animation
   */
  start(): void {
    if (this.running) return;
    this.running = true;
    this.startTime = performance.now();
    this.tick();
  }

  /**
   * Stop animation
   */
  stop(): void {
    this.running = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
      this.animationId = 0;
    }
  }

  /**
   * Animation tick
   */
  private tick = (): void => {
    if (!this.running) return;

    const elapsed = performance.now() - this.startTime;
    let progress = Math.min(elapsed / this.options.duration, 1);

    // Apply easing
    const easing = this.options.easing;
    if (typeof easing === 'function') {
      progress = easing(progress);
    } else if (easing && easing in easingFunctions) {
      progress = easingFunctions[easing as keyof typeof easingFunctions](progress);
    }

    this.callback(progress, elapsed);

    if (elapsed < this.options.duration) {
      this.animationId = requestAnimationFrame(this.tick);
    } else if (this.options.loop) {
      this.startTime = performance.now();
      this.animationId = requestAnimationFrame(this.tick);
    } else {
      this.running = false;
      this.options.onComplete?.();
    }
  };

  /**
   * Check if running
   */
  isRunning(): boolean {
    return this.running;
  }
}

/**
 * Create pulse animation
 */
export function createPulseAnimation(
  onUpdate: (scale: number, opacity: number) => void,
  options: { minScale?: number; maxScale?: number; duration?: number } = {}
): Animation {
  const minScale = options.minScale ?? 0.95;
  const maxScale = options.maxScale ?? 1.05;
  const duration = options.duration ?? durations.idlePulse;

  return new Animation(
    (progress) => {
      // Sine wave for smooth pulse
      const wave = Math.sin(progress * Math.PI * 2);
      const scale = minScale + (maxScale - minScale) * (0.5 + wave * 0.5);
      const opacity = 0.7 + wave * 0.3;
      onUpdate(scale, opacity);
    },
    { duration, loop: true }
  );
}

/**
 * Create rotation animation
 */
export function createRotationAnimation(
  onUpdate: (angle: number) => void,
  options: { duration?: number; direction?: 1 | -1 } = {}
): Animation {
  const duration = options.duration ?? durations.ringRotation;
  const direction = options.direction ?? 1;

  return new Animation(
    (progress) => {
      const angle = progress * 360 * direction;
      onUpdate(angle % 360);
    },
    { duration, loop: true, easing: 'linear' }
  );
}

/**
 * Create transition animation
 */
export function createTransition(
  from: number,
  to: number,
  onUpdate: (value: number) => void,
  options: { duration?: number; easing?: keyof typeof easingFunctions } = {}
): Animation {
  const duration = options.duration ?? durations.stateTransition;
  const diff = to - from;

  return new Animation(
    (progress) => {
      onUpdate(from + diff * progress);
    },
    { duration, easing: options.easing ?? 'easeOut' }
  );
}

/**
 * Interpolate value
 */
export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Clamp value
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/**
 * Map value from one range to another
 */
export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number
): number {
  return outMin + ((value - inMin) / (inMax - inMin)) * (outMax - outMin);
}

/**
 * Smooth step interpolation
 */
export function smoothStep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Generate random float
 */
export function random(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

/**
 * Generate random angle in radians
 */
export function randomAngle(): number {
  return Math.random() * Math.PI * 2;
}

/**
 * Calculate distance between points
 */
export function distance(x1: number, y1: number, x2: number, y2: number): number {
  return Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
}

/**
 * Normalize angle to 0-360
 */
export function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360;
}
