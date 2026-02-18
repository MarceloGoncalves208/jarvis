# EPIC-006: Voice Integration

**Status:** Draft
**Priority:** P2 - Medium
**Owner:** @dev
**PRD Reference:** PRD-001-jarvis

---

## Overview

Enable voice interaction with Jarvis - speech-to-text for user input and text-to-speech for Jarvis responses. Support both web (Web Speech API) and native mobile implementations.

---

## Goals

1. Accurate speech recognition
2. Natural-sounding voice output
3. Real-time voice activity detection
4. Low latency voice processing
5. Offline voice support (where possible)

---

## Stories

### Story 6.1: Voice Service Architecture
**Points:** 3 | **Status:** Draft

Design voice service abstraction layer.

**Acceptance Criteria:**
- [ ] Define `VoiceService` interface
- [ ] Abstract STT (speech-to-text) interface
- [ ] Abstract TTS (text-to-speech) interface
- [ ] Platform adapter pattern
- [ ] Event-based API (onStart, onResult, onEnd)

**Files:**
- `src/voice/types.ts`
- `src/voice/service.ts`

---

### Story 6.2: Web Speech-to-Text
**Points:** 5 | **Status:** Draft

Browser speech recognition using Web Speech API.

**Acceptance Criteria:**
- [ ] Web Speech API implementation
- [ ] Continuous listening mode
- [ ] Interim results display
- [ ] Language selection (PT-BR, EN)
- [ ] Error handling (permission denied, no speech)
- [ ] Browser compatibility check

**Files:**
- `src/voice/stt/web-speech.ts`

---

### Story 6.3: Web Text-to-Speech
**Points:** 3 | **Status:** Draft

Browser speech synthesis.

**Acceptance Criteria:**
- [ ] Web Speech Synthesis API
- [ ] Voice selection (prefer natural voices)
- [ ] Speed and pitch control
- [ ] Queue management
- [ ] Interrupt current speech

**Files:**
- `src/voice/tts/web-speech.ts`

---

### Story 6.4: Whisper STT (Local/API)
**Points:** 5 | **Status:** Draft

High-quality speech recognition with Whisper.

**Acceptance Criteria:**
- [ ] Whisper.cpp local integration (optional)
- [ ] OpenAI Whisper API fallback
- [ ] Audio recording and chunking
- [ ] Automatic language detection
- [ ] Timestamps in transcription

**Files:**
- `src/voice/stt/whisper.ts`

---

### Story 6.5: Premium TTS (Optional)
**Points:** 3 | **Status:** Draft

High-quality voice synthesis.

**Acceptance Criteria:**
- [ ] ElevenLabs integration
- [ ] OpenAI TTS integration
- [ ] Voice cloning support
- [ ] Streaming audio playback
- [ ] Cost tracking

**Files:**
- `src/voice/tts/elevenlabs.ts`
- `src/voice/tts/openai-tts.ts`

---

### Story 6.6: Voice Activity Detection
**Points:** 5 | **Status:** Draft

Detect when user starts/stops speaking.

**Acceptance Criteria:**
- [ ] Real-time audio level monitoring
- [ ] Automatic speech start detection
- [ ] Silence detection for speech end
- [ ] Configurable thresholds
- [ ] Visual feedback integration

**Files:**
- `src/voice/vad.ts`

---

### Story 6.7: Audio Amplitude Extraction
**Points:** 3 | **Status:** Draft

Extract audio levels for visualizer.

**Acceptance Criteria:**
- [ ] Real-time amplitude from microphone
- [ ] Real-time amplitude from TTS playback
- [ ] Frequency band analysis (for visualizer)
- [ ] Normalized output (0-1 range)
- [ ] Low latency (< 50ms)

**Files:**
- `src/voice/analyzer.ts`

---

### Story 6.8: Push-to-Talk Mode
**Points:** 3 | **Status:** Draft

Manual voice activation.

**Acceptance Criteria:**
- [ ] Hold button to speak
- [ ] Release to send
- [ ] Keyboard shortcut (Space)
- [ ] Visual indicator when active
- [ ] Cancel gesture (swipe away)

**Files:**
- `src/voice/modes/push-to-talk.ts`

---

### Story 6.9: Continuous Listening Mode
**Points:** 5 | **Status:** Draft

Always-on voice listening.

**Acceptance Criteria:**
- [ ] Wake word detection: "Hey Jarvis"
- [ ] Automatic end-of-speech detection
- [ ] Battery-efficient listening
- [ ] Privacy indicator (microphone active)
- [ ] Easy disable

**Files:**
- `src/voice/modes/continuous.ts`
- `src/voice/wake-word.ts`

---

### Story 6.10: Mobile Voice (React Native)
**Points:** 5 | **Status:** Draft

Native voice on mobile.

**Acceptance Criteria:**
- [ ] React Native Voice library
- [ ] iOS Speech Framework
- [ ] Android SpeechRecognizer
- [ ] Native TTS
- [ ] Background listening (with permission)

**Files:**
- `apps/mobile/src/voice/`

---

## Technical Notes

### Voice Flow
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ Microphone  │ ──▶ │    STT      │ ──▶ │  AI Engine  │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
┌─────────────┐     ┌─────────────┐            │
│   Speaker   │ ◀── │    TTS      │ ◀──────────┘
└─────────────┘     └─────────────┘
```

### Provider Priority
**STT:**
1. Web Speech API (free, real-time)
2. Whisper local (free, accurate)
3. Whisper API (paid, most accurate)

**TTS:**
1. Web Speech Synthesis (free)
2. Coqui TTS local (free, better quality)
3. ElevenLabs (paid, best quality)

---

## Dependencies

- EPIC-004: Visual Interface (audio visualizer needs amplitude data)
- EPIC-005: Web Application (for web voice)
- EPIC-007: Mobile Application (for mobile voice)

---

## Risks

| Risk | Mitigation |
|------|------------|
| Browser compatibility | Feature detection, fallbacks |
| Microphone permission denied | Clear UI guidance |
| Background noise | VAD tuning, noise suppression |
| Privacy concerns | Clear indicators, easy disable |

---

## Definition of Done

- [ ] All stories completed
- [ ] STT working on web and mobile
- [ ] TTS working on web and mobile
- [ ] Audio visualizer integrated
- [ ] Push-to-talk and continuous modes
- [ ] Privacy controls implemented
