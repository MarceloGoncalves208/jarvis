/**
 * Orb State Machine
 * Manages visual states and transitions
 */

import { durations } from '../../core/theme.js';
import { Animation, easingFunctions } from '../../core/animations.js';
import {
  type OrbState,
  type StateConfig,
  getStateConfig,
  interpolateStates,
} from './states.js';

/**
 * State change listener
 */
export type StateChangeListener = (
  state: OrbState,
  config: StateConfig,
  transitioning: boolean
) => void;

/**
 * State machine options
 */
export interface StateMachineOptions {
  initialState?: OrbState;
  transitionDuration?: number;
  onStateChange?: StateChangeListener;
}

/**
 * State Machine
 * Controls orb visual state with smooth transitions
 */
export class OrbStateMachine {
  private currentState: OrbState;
  private targetState: OrbState;
  private currentConfig: StateConfig;
  private targetConfig: StateConfig;
  private transition: Animation | null = null;
  private listeners: Set<StateChangeListener> = new Set();
  private transitionDuration: number;

  constructor(options: StateMachineOptions = {}) {
    this.currentState = options.initialState ?? 'idle';
    this.targetState = this.currentState;
    this.currentConfig = getStateConfig(this.currentState);
    this.targetConfig = this.currentConfig;
    this.transitionDuration = options.transitionDuration ?? durations.stateTransition;

    if (options.onStateChange) {
      this.listeners.add(options.onStateChange);
    }
  }

  /**
   * Get current state
   */
  getState(): OrbState {
    return this.currentState;
  }

  /**
   * Get current config (may be interpolated during transition)
   */
  getConfig(): StateConfig {
    return this.currentConfig;
  }

  /**
   * Check if transitioning
   */
  isTransitioning(): boolean {
    return this.transition?.isRunning() ?? false;
  }

  /**
   * Set state with transition
   */
  setState(newState: OrbState): void {
    if (newState === this.targetState) return;

    // Stop current transition
    this.transition?.stop();

    // Set target
    this.targetState = newState;
    this.targetConfig = getStateConfig(newState);

    // Capture starting config
    const fromConfig = { ...this.currentConfig };

    // Create transition
    this.transition = new Animation(
      (progress) => {
        this.currentConfig = interpolateStates(fromConfig, this.targetConfig, progress);
        this.notifyListeners(true);
      },
      {
        duration: this.transitionDuration,
        easing: 'easeOut',
        onComplete: () => {
          this.currentState = this.targetState;
          this.currentConfig = this.targetConfig;
          this.transition = null;
          this.notifyListeners(false);
        },
      }
    );

    this.transition.start();
    this.notifyListeners(true);
  }

  /**
   * Set state immediately (no transition)
   */
  setStateImmediate(newState: OrbState): void {
    this.transition?.stop();
    this.transition = null;

    this.currentState = newState;
    this.targetState = newState;
    this.currentConfig = getStateConfig(newState);
    this.targetConfig = this.currentConfig;

    this.notifyListeners(false);
  }

  /**
   * Add state change listener
   */
  addListener(listener: StateChangeListener): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Remove listener
   */
  removeListener(listener: StateChangeListener): void {
    this.listeners.delete(listener);
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(transitioning: boolean): void {
    for (const listener of this.listeners) {
      listener(this.currentState, this.currentConfig, transitioning);
    }
  }

  /**
   * Dispose
   */
  dispose(): void {
    this.transition?.stop();
    this.listeners.clear();
  }
}

// Singleton instance for global state
let globalStateMachine: OrbStateMachine | null = null;

/**
 * Get or create global state machine
 */
export function getOrbStateMachine(options?: StateMachineOptions): OrbStateMachine {
  if (!globalStateMachine) {
    globalStateMachine = new OrbStateMachine(options);
  }
  return globalStateMachine;
}

/**
 * Set global orb state
 */
export function setOrbState(state: OrbState): void {
  getOrbStateMachine().setState(state);
}

/**
 * Get current global orb state
 */
export function getOrbState(): OrbState {
  return getOrbStateMachine().getState();
}
