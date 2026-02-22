/**
 * Orb Components
 */

export { OrbCore } from './OrbCore.js';
export { OrbRings } from './OrbRings.js';
export { ParticleSystem } from './ParticleSystem.js';
export { JarvisOrb, OrbControls } from './JarvisOrb.js';

// State management
export {
  OrbStateMachine,
  getOrbStateMachine,
  setOrbState,
  getOrbState,
  type StateChangeListener,
  type StateMachineOptions,
} from './state-machine.js';

// State types
export {
  type OrbState,
  type StateConfig,
  stateConfigs,
  getStateConfig,
  interpolateStates,
} from './states.js';
