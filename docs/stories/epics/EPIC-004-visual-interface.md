# EPIC-004: Visual Interface (Orb + Audio Visualizer)

**Status:** Draft
**Priority:** P1 - High
**Owner:** @ux-design-expert
**PRD Reference:** PRD-001-jarvis, Section 6

---

## Overview

Create the signature visual interface for Jarvis - an animated orb with Iron Man-inspired holographic design and liquid metal audio visualizer that responds to both user voice and Jarvis speech.

---

## Goals

1. Create iconic, recognizable visual identity
2. Real-time audio visualization (liquid metal effect)
3. Smooth state transitions
4. Cross-platform consistency (Web + Mobile)
5. High performance (60fps)

---

## Design Reference

### The Orb
```
        ╭──────────────╮
       ╱                ╲
      │    ✦ JARVIS ✦    │    ← Glowing core
      │   ◯ ◯ ◯ ◯ ◯ ◯   │    ← Concentric rings
       ╲                ╱
        ╰──────────────╯
             ║║║║║              ← Audio bars
```

### Color Palette
| Element | Hex |
|---------|-----|
| Core | `#00D4FF` |
| Rings | `#0066CC` |
| Active | `#00FFFF` |
| Background | `#0A1628` |

---

## Stories

### Story 4.1: Orb Core Component
**Points:** 5 | **Status:** Draft

Create the central glowing orb with pulsing animation.

**Acceptance Criteria:**
- [ ] Circular core with gradient glow
- [ ] Idle pulse animation (2s cycle)
- [ ] Glow intensity increases with state
- [ ] Smooth color transitions
- [ ] SVG/Canvas implementation

**Files:**
- `src/ui/components/orb/OrbCore.tsx`
- `src/ui/components/orb/orb-core.css`

---

### Story 4.2: Concentric Rings
**Points:** 5 | **Status:** Draft

Animated rings orbiting the core.

**Acceptance Criteria:**
- [ ] 3-5 concentric rings around core
- [ ] Each ring rotates at different speed
- [ ] Rings have dashed/dotted pattern
- [ ] Opacity varies by ring
- [ ] Speed increases with activity state

**Files:**
- `src/ui/components/orb/OrbRings.tsx`

---

### Story 4.3: Particle System
**Points:** 5 | **Status:** Draft

Floating particles around the orb.

**Acceptance Criteria:**
- [ ] Small glowing particles orbit orb
- [ ] Random movement with attraction to center
- [ ] Particle count increases when processing
- [ ] Particles leave trails
- [ ] Performance optimized (< 100 particles)

**Files:**
- `src/ui/components/orb/ParticleSystem.tsx`

---

### Story 4.4: Audio Visualizer - Liquid Metal
**Points:** 8 | **Status:** Draft

Real-time audio visualization with liquid metal effect.

**Acceptance Criteria:**
- [ ] Capture audio amplitude from microphone
- [ ] Capture audio amplitude from TTS output
- [ ] Smooth, fluid bar animation (not jagged)
- [ ] Bars morph organically (bezier curves)
- [ ] Color shifts based on intensity
- [ ] Mirror effect (top and bottom)
- [ ] Web Audio API integration

**Files:**
- `src/ui/components/visualizer/AudioVisualizer.tsx`
- `src/ui/components/visualizer/audio-analyzer.ts`
- `src/ui/components/visualizer/liquid-bars.ts`

---

### Story 4.5: State Machine
**Points:** 3 | **Status:** Draft

Manage visual states and transitions.

**Acceptance Criteria:**
- [ ] Define states: idle, listening, processing, speaking, error
- [ ] Smooth transitions between states (300ms)
- [ ] State determines: colors, speeds, particle count
- [ ] External state control API
- [ ] State persistence

**Files:**
- `src/ui/components/orb/state-machine.ts`
- `src/ui/components/orb/states.ts`

---

### Story 4.6: Web Implementation (Three.js/Canvas)
**Points:** 8 | **Status:** Draft

High-performance web rendering.

**Acceptance Criteria:**
- [ ] Three.js or PixiJS setup
- [ ] Shader-based glow effects
- [ ] WebGL acceleration
- [ ] Fallback to Canvas 2D
- [ ] 60fps on mid-range devices
- [ ] Responsive sizing

**Files:**
- `apps/web/src/components/JarvisOrb/`

---

### Story 4.7: Mobile Implementation (React Native)
**Points:** 8 | **Status:** Draft

Native mobile rendering with React Native Skia.

**Acceptance Criteria:**
- [ ] React Native Skia setup
- [ ] Reanimated 3 for animations
- [ ] Native audio amplitude extraction
- [ ] 60fps on mid-range phones
- [ ] Battery-efficient idle mode
- [ ] Same visual as web

**Files:**
- `apps/mobile/src/components/JarvisOrb/`

---

### Story 4.8: Shared Animation Core
**Points:** 5 | **Status:** Draft

Platform-agnostic animation logic.

**Acceptance Criteria:**
- [ ] Shared animation timing functions
- [ ] Platform adapters (web/mobile)
- [ ] Configuration for all visual params
- [ ] Theme/color customization
- [ ] Animation presets

**Files:**
- `src/ui/core/animations.ts`
- `src/ui/core/theme.ts`

---

## Technical Notes

### Animation Specs
| Animation | Duration | Easing |
|-----------|----------|--------|
| Idle pulse | 2s | ease-in-out |
| Ring rotation | 8s | linear |
| State change | 300ms | ease-out |
| Audio bars | 50ms | linear |

### Audio Processing
```
Microphone → Web Audio API → Analyzer → FFT → Bar Heights
    ↓
TTS Audio → Audio Element → Analyzer → FFT → Bar Heights
```

### Performance Targets
- 60fps animations
- < 5% CPU idle
- < 15% CPU active
- < 50MB memory

---

## Dependencies

- EPIC-005: Web Application (for web integration)
- EPIC-006: Voice Integration (for audio input)
- EPIC-007: Mobile Application (for mobile integration)

---

## Risks

| Risk | Mitigation |
|------|------------|
| Performance on low-end devices | Quality settings, reduced effects |
| Battery drain on mobile | Pause when app backgrounded |
| Cross-platform consistency | Shared animation core |
| WebGL not supported | Canvas 2D fallback |

---

## Definition of Done

- [ ] All stories completed
- [ ] Consistent look on Web and Mobile
- [ ] 60fps on target devices
- [ ] Audio visualization working
- [ ] All states implemented and tested
- [ ] Accessibility: reduced motion option
