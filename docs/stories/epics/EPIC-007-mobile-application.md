# EPIC-007: Mobile Application

**Status:** Draft
**Priority:** P3 - Low
**Owner:** @dev
**PRD Reference:** PRD-001-jarvis

---

## Overview

Build native mobile applications for iOS and Android using React Native/Expo. Provide the same Jarvis experience on mobile with native voice integration and platform-specific optimizations.

---

## Goals

1. Native mobile experience
2. Full feature parity with web
3. Offline mode support
4. Push notifications
5. Native voice integration

---

## Stories

### Story 7.1: Expo Project Setup
**Points:** 3 | **Status:** Draft

Initialize React Native project with Expo.

**Acceptance Criteria:**
- [ ] Expo SDK 50+
- [ ] TypeScript configuration
- [ ] Development builds setup
- [ ] iOS and Android targets
- [ ] EAS Build configuration

**Files:**
- `apps/mobile/`
- `apps/mobile/app.json`
- `apps/mobile/eas.json`

---

### Story 7.2: Navigation Structure
**Points:** 3 | **Status:** Draft

Setup app navigation.

**Acceptance Criteria:**
- [ ] Expo Router setup
- [ ] Tab navigation (Home, History, Settings)
- [ ] Stack navigation for modals
- [ ] Deep linking support
- [ ] Gesture navigation

**Files:**
- `apps/mobile/app/`

---

### Story 7.3: Home Screen
**Points:** 5 | **Status:** Draft

Main Jarvis interface screen.

**Acceptance Criteria:**
- [ ] Jarvis Orb component (centered)
- [ ] Audio visualizer
- [ ] Message input
- [ ] Voice button (prominent)
- [ ] Quick actions

**Files:**
- `apps/mobile/app/(tabs)/index.tsx`
- `apps/mobile/components/HomeScreen/`

---

### Story 7.4: Chat Interface
**Points:** 5 | **Status:** Draft

Conversation view.

**Acceptance Criteria:**
- [ ] Message list (FlatList)
- [ ] Message bubbles
- [ ] Markdown rendering
- [ ] Code blocks with syntax highlighting
- [ ] Pull to refresh
- [ ] Scroll to bottom button

**Files:**
- `apps/mobile/components/Chat/`

---

### Story 7.5: Native Input
**Points:** 3 | **Status:** Draft

Text and voice input.

**Acceptance Criteria:**
- [ ] Keyboard-aware input
- [ ] Voice button toggle
- [ ] Haptic feedback
- [ ] Send button
- [ ] Paste support

**Files:**
- `apps/mobile/components/Input/`

---

### Story 7.6: Orb Component (Skia)
**Points:** 8 | **Status:** Draft

Native Jarvis orb rendering.

**Acceptance Criteria:**
- [ ] React Native Skia setup
- [ ] Orb core with gradient
- [ ] Animated rings
- [ ] Particle system
- [ ] 60fps performance
- [ ] Battery-efficient idle

**Files:**
- `apps/mobile/components/JarvisOrb/`

---

### Story 7.7: Audio Visualizer (Native)
**Points:** 8 | **Status:** Draft

Native audio visualization.

**Acceptance Criteria:**
- [ ] Native audio amplitude extraction
- [ ] Reanimated 3 animations
- [ ] Liquid metal effect
- [ ] Sync with voice states
- [ ] 60fps performance

**Files:**
- `apps/mobile/components/AudioVisualizer/`

---

### Story 7.8: Native Voice
**Points:** 5 | **Status:** Draft

Platform-native speech services.

**Acceptance Criteria:**
- [ ] iOS Speech Framework
- [ ] Android SpeechRecognizer
- [ ] Native TTS
- [ ] Microphone permissions
- [ ] Background voice (optional)

**Files:**
- `apps/mobile/services/voice/`

---

### Story 7.9: Settings Screen
**Points:** 3 | **Status:** Draft

App configuration.

**Acceptance Criteria:**
- [ ] AI provider selection
- [ ] Voice settings
- [ ] Appearance (theme)
- [ ] Notifications toggle
- [ ] About/version info
- [ ] Clear data

**Files:**
- `apps/mobile/app/(tabs)/settings.tsx`

---

### Story 7.10: History Screen
**Points:** 3 | **Status:** Draft

Conversation history.

**Acceptance Criteria:**
- [ ] List of past conversations
- [ ] Search conversations
- [ ] Delete conversation
- [ ] Continue conversation
- [ ] Export conversation

**Files:**
- `apps/mobile/app/(tabs)/history.tsx`

---

### Story 7.11: Push Notifications
**Points:** 3 | **Status:** Draft

Notification support.

**Acceptance Criteria:**
- [ ] Expo Notifications setup
- [ ] Permission request flow
- [ ] Local notifications (reminders)
- [ ] Notification actions
- [ ] Badge updates

**Files:**
- `apps/mobile/services/notifications.ts`

---

### Story 7.12: Offline Mode
**Points:** 5 | **Status:** Draft

Basic offline functionality.

**Acceptance Criteria:**
- [ ] Detect offline state
- [ ] Cache recent conversations
- [ ] Queue messages for send
- [ ] Offline indicator
- [ ] Sync when online

**Files:**
- `apps/mobile/services/offline.ts`

---

### Story 7.13: App Store Preparation
**Points:** 3 | **Status:** Draft

Prepare for store submission.

**Acceptance Criteria:**
- [ ] App icons (all sizes)
- [ ] Splash screen
- [ ] Screenshots
- [ ] Store descriptions
- [ ] Privacy policy
- [ ] EAS Submit configuration

**Files:**
- `apps/mobile/assets/`

---

## Technical Notes

### Tech Stack
- Expo SDK 50+
- React Native 0.73+
- Expo Router (file-based routing)
- React Native Skia (graphics)
- Reanimated 3 (animations)
- React Native Voice (STT)
- Expo Speech (TTS)

### Screen Structure
```
┌─────────────────────────────────────┐
│  ◀  Jarvis                    ⚙️   │ ← Header
├─────────────────────────────────────┤
│                                     │
│         ╭─────────────╮             │
│        │   ◉ JARVIS   │             │ ← Orb
│         ╰─────────────╯             │
│                                     │
│       ▁▂▃▅▆▇█▇▆▅▃▂▁                │ ← Visualizer
│                                     │
├─────────────────────────────────────┤
│  Messages...                        │ ← Chat
├─────────────────────────────────────┤
│  [Type here...]        [🎤] [Send]  │ ← Input
├─────────────────────────────────────┤
│    🏠       📝        ⚙️           │ ← Tab Bar
│   Home    History    Settings       │
└─────────────────────────────────────┘
```

---

## Dependencies

- EPIC-001: Core AI Engine
- EPIC-004: Visual Interface (shared animation logic)
- EPIC-006: Voice Integration (voice services)

---

## Risks

| Risk | Mitigation |
|------|------------|
| App store rejection | Follow guidelines, privacy compliance |
| Performance on older devices | Testing, quality settings |
| Platform differences | Platform-specific code where needed |
| Large app size | Asset optimization, OTA updates |

---

## Definition of Done

- [ ] All stories completed
- [ ] iOS build working
- [ ] Android build working
- [ ] Feature parity with web
- [ ] Performance acceptable on target devices
- [ ] Ready for TestFlight/Internal testing
