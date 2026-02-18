# PRD-001: Jarvis - Personal AI Assistant

**Status:** Draft
**Author:** @pm (Morgan)
**Created:** 2026-02-17
**Version:** 0.2.0

---

## 1. Vision

**Jarvis** is a personal AI assistant accessible via voice and text, capable of executing diverse tasks, answering questions, and helping users create projects and applications. Available on mobile and web platforms with a focus on low-cost, reliable AI infrastructure.

### 1.1 Problem Statement

Users need a unified AI assistant that:
- Works across multiple platforms (mobile, web)
- Supports both voice and text interaction
- Can execute real tasks (not just chat)
- Is affordable for personal/daily use

### 1.2 Target Users

- Developers who want AI assistance for project structuring
- Professionals who need quick information retrieval
- Anyone seeking a personal AI assistant for daily tasks

---

## 2. Goals & Success Metrics

| Goal | Metric | Target |
|------|--------|--------|
| Low cost operation | Monthly API cost | < $10/month for average user |
| Fast response | Response latency | < 2 seconds |
| Multi-platform | Platform coverage | Web + iOS + Android |
| Voice accuracy | Speech recognition | > 95% accuracy |

---

## 3. Functional Requirements

### FR-001: Text Interaction
- User can type messages and receive AI responses
- Support for markdown formatting in responses
- Conversation history persistence

### FR-002: Voice Interaction
- Speech-to-text input (user speaks, system transcribes)
- Text-to-speech output (system reads responses)
- Wake word activation (optional): "Hey Jarvis"
- Push-to-talk mode

### FR-003: Information Search
- Web search integration
- Knowledge base queries
- Real-time information retrieval
- Source citation in responses

### FR-004: Project Structuring
- Create project folder structures
- Generate boilerplate code
- Setup configuration files
- Technology recommendations based on requirements

### FR-005: Application Creation
- Code generation assistance
- Step-by-step guided development
- Template-based app scaffolding
- Integration with popular frameworks

### FR-006: Task Execution
- File operations (create, read, edit)
- Command execution (with user approval)
- API calls and integrations
- Scheduled tasks and reminders

---

## 4. Non-Functional Requirements

### NFR-001: Cost Efficiency
- Primary: Local AI (Ollama) for development/testing
- Fallback: Low-cost cloud AI (Groq, Gemini Flash)
- Token optimization and caching
- Cost tracking dashboard

### NFR-002: Privacy & Security
- Local processing when possible
- End-to-end encryption for cloud calls
- No conversation storage on third-party servers
- User data export/delete capabilities

### NFR-003: Performance
- Response time < 2s for text
- Voice processing < 500ms latency
- Offline mode for basic features
- Progressive loading for complex tasks

### NFR-004: Accessibility
- Screen reader support
- Voice-only navigation mode
- High contrast themes
- Multiple language support (PT-BR, EN)

---

## 5. Technical Architecture

### 5.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENTS                                  │
├──────────────────┬──────────────────┬───────────────────────────┤
│   Mobile App     │    Web App       │       CLI                 │
│   (React Native) │    (Next.js)     │    (Node.js)              │
└────────┬─────────┴────────┬─────────┴───────────┬───────────────┘
         │                  │                     │
         └──────────────────┼─────────────────────┘
                            │
                   ┌────────▼────────┐
                   │   API Gateway   │
                   │   (Express/     │
                   │    Fastify)     │
                   └────────┬────────┘
                            │
         ┌──────────────────┼──────────────────┐
         │                  │                  │
   ┌─────▼─────┐    ┌───────▼───────┐   ┌─────▼─────┐
   │   Voice   │    │   AI Engine   │   │   Task    │
   │  Service  │    │   (Router)    │   │  Executor │
   │           │    │               │   │           │
   │ - Whisper │    │ - Ollama      │   │ - Files   │
   │ - TTS     │    │ - Groq        │   │ - Shell   │
   └───────────┘    │ - Gemini      │   │ - APIs    │
                    └───────────────┘   └───────────┘
```

### 5.2 AI Provider Strategy

| Tier | Provider | Use Case | Cost |
|------|----------|----------|------|
| 1 (Primary) | Ollama (local) | Development, simple queries | Free |
| 2 (Fallback) | Groq | Fast responses, medium complexity | ~$0.05/1M tokens |
| 3 (Premium) | Gemini Flash | Complex tasks, web search | ~$0.075/1M tokens |
| 4 (Backup) | Claude Haiku | When others fail | ~$0.25/1M tokens |

### 5.3 Voice Stack

| Component | Technology | Platform |
|-----------|------------|----------|
| Speech-to-Text | Whisper (local) / Web Speech API | All |
| Text-to-Speech | Coqui TTS (local) / Web Speech API | All |
| Wake Word | Porcupine / Custom | Mobile |

---

## 6. Visual Interface (UI/UX)

### 6.1 Design Philosophy

**Style:** Iron Man Jarvis-inspired holographic interface
- Blue holographic color palette
- Concentric circles and particle effects
- Liquid metal audio visualizer
- Futuristic, clean, premium feel

### 6.2 Core Visual Element: The Orb

The central interface is an animated **Orb** that represents Jarvis:

```
        ╭──────────────╮
       ╱                ╲
      │    ✦ JARVIS ✦    │    ← Glowing core
      │   ◯ ◯ ◯ ◯ ◯ ◯   │    ← Concentric rings
       ╲                ╱
        ╰──────────────╯
             ║║║║║              ← Audio wave bars
```

### 6.3 Visual States

| State | Visual Behavior | Description |
|-------|-----------------|-------------|
| **Idle** | Gentle pulse + slow rotation | Star/orb breathing softly, rings rotating slowly |
| **Listening** | Liquid metal waves | Audio visualizer reacting to user's voice amplitude |
| **Processing** | Fast rotation + particles | Rings spin faster, particles orbit around |
| **Speaking** | Liquid metal + glow | Audio visualizer for Jarvis voice, increased glow |
| **Error** | Red pulse | Brief red flash, then return to idle |

### 6.4 Liquid Metal Audio Visualizer

When voice is active (user speaking OR Jarvis speaking):

```
     ▁▂▃▅▆▇█▇▆▅▃▂▁
    ╱               ╲
   │   ◉ JARVIS ◉   │
    ╲               ╱
     ▁▂▄▆█▆▄▂▁▂▄▆█
```

**Behavior:**
- Bars react in real-time to audio amplitude
- Smooth, fluid motion (like liquid mercury/metal)
- Color shifts from blue to cyan based on intensity
- Morphs organically, never sharp/jagged

### 6.5 Color Palette

| Element | Color | Hex |
|---------|-------|-----|
| Primary (Core) | Electric Blue | `#00D4FF` |
| Secondary (Rings) | Deep Blue | `#0066CC` |
| Accent (Active) | Cyan Glow | `#00FFFF` |
| Background | Dark Navy | `#0A1628` |
| Text | White/Light Blue | `#E0F7FF` |
| Error | Soft Red | `#FF4444` |
| Success | Teal | `#00CC88` |

### 6.6 Animation Specifications

| Animation | Duration | Easing |
|-----------|----------|--------|
| Idle pulse | 2s loop | ease-in-out |
| Ring rotation | 8s loop | linear |
| State transition | 300ms | ease-out |
| Audio bars | 50ms update | linear |
| Particle float | 4s loop | ease-in-out |

### 6.7 Technical Implementation

**Web (Canvas/WebGL):**
- Three.js or PixiJS for 3D orb rendering
- Web Audio API for audio visualization
- GSAP for smooth animations
- Shader effects for glow/particles

**Mobile (React Native):**
- React Native Skia for high-performance 2D
- Reanimated 3 for 60fps animations
- Native audio amplitude extraction
- Lottie for complex pre-rendered animations

### 6.8 Responsive Behavior

| Screen Size | Orb Size | Layout |
|-------------|----------|--------|
| Mobile | 150-200px | Centered, full-width below |
| Tablet | 250-300px | Centered, chat beside |
| Desktop | 300-400px | Left panel orb, right panel chat |

### 6.9 Interaction Zones

```
┌─────────────────────────────────────┐
│                                     │
│         ╭─────────────╮             │
│        │   ◉ JARVIS   │  ← Tap to talk
│         ╰─────────────╯             │
│                                     │
│  ▁▂▃▅▆▇█▇▆▅▃▂▁  ← Audio visualizer  │
│                                     │
├─────────────────────────────────────┤
│  💬 Conversation history            │
│  ─────────────────────────          │
│  User: Hello Jarvis                 │
│  Jarvis: Hello! How can I help?     │
│                                     │
├─────────────────────────────────────┤
│  [🎤]  Type a message...    [Send]  │
└─────────────────────────────────────┘
```

---

## 7. Platform Specifications

### 7.1 Web Application
- **Framework:** Next.js 14+ (App Router)
- **Styling:** Tailwind CSS
- **State:** Zustand
- **Voice:** Web Speech API
- **PWA:** Installable, offline capable

### 7.2 Mobile Application
- **Framework:** React Native / Expo
- **Voice:** Native speech APIs
- **Background:** Background task execution
- **Notifications:** Push for reminders

### 7.3 CLI (Development/Power Users)
- **Runtime:** Node.js
- **Framework:** Commander.js / Oclif
- **Voice:** Optional (system TTS)

---

## 8. MVP Scope (Phase 1)

### In Scope
- [ ] CLI with text interaction
- [ ] Single AI provider (Ollama)
- [ ] Basic information queries
- [ ] Simple file operations
- [ ] Project template generation

### Out of Scope (Future Phases)
- Voice interaction
- Web/Mobile apps
- Multi-provider routing
- Wake word detection
- Scheduled tasks

---

## 9. Epics Breakdown

| Epic | Description | Priority |
|------|-------------|----------|
| EPIC-001 | Core AI Engine | P0 - Critical |
| EPIC-002 | CLI Interface | P0 - Critical |
| EPIC-003 | Task Execution Framework | P1 - High |
| EPIC-004 | Visual Interface (Orb + Audio Visualizer) | P1 - High |
| EPIC-005 | Web Application | P2 - Medium |
| EPIC-006 | Voice Integration | P2 - Medium |
| EPIC-007 | Mobile Application | P3 - Low |

---

## 10. Risks & Mitigations

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| AI costs exceed budget | High | Medium | Local-first approach, usage limits |
| Voice accuracy issues | Medium | Medium | Fallback to text, noise filtering |
| Platform fragmentation | Medium | Low | Shared core logic, platform adapters |
| API provider changes | Medium | Low | Multi-provider abstraction layer |

---

## 11. Open Questions

1. **Authentication:** How to handle user identity across platforms?
2. **Sync:** Real-time sync of conversations across devices?
3. **Monetization:** Free tier vs paid features?
4. **Data storage:** Local-only vs cloud backup?

---

## 12. References

- [Ollama Documentation](https://ollama.ai/docs)
- [Groq API](https://groq.com)
- [Web Speech API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API)
- [React Native](https://reactnative.dev)

---

## Changelog

| Version | Date | Author | Changes |
|---------|------|--------|---------|
| 0.1.0 | 2026-02-17 | @pm | Initial draft |
| 0.2.0 | 2026-02-17 | @pm | Added Visual Interface (Section 6) - Iron Man Jarvis style with liquid metal audio visualizer |
