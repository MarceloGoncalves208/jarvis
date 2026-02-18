# EPIC-005: Web Application

**Status:** Draft
**Priority:** P2 - Medium
**Owner:** @dev
**PRD Reference:** PRD-001-jarvis

---

## Overview

Build the web application for Jarvis using Next.js. This provides browser-based access to Jarvis with the full visual interface, voice support, and conversation management.

---

## Goals

1. Full-featured web interface
2. PWA for installability
3. Responsive design (mobile-first)
4. Real-time streaming responses
5. Offline capability for basic features

---

## Stories

### Story 5.1: Next.js Project Setup
**Points:** 3 | **Status:** Draft

Initialize Next.js project with app router.

**Acceptance Criteria:**
- [ ] Next.js 14+ with App Router
- [ ] TypeScript configuration
- [ ] Tailwind CSS setup
- [ ] ESLint + Prettier
- [ ] Environment variables setup
- [ ] Development scripts

**Files:**
- `apps/web/`
- `apps/web/app/`
- `apps/web/tailwind.config.js`

---

### Story 5.2: Main Layout
**Points:** 3 | **Status:** Draft

Create the main application layout.

**Acceptance Criteria:**
- [ ] Dark theme by default
- [ ] Responsive layout (mobile/tablet/desktop)
- [ ] Header with logo and settings
- [ ] Main content area
- [ ] Footer with status

**Files:**
- `apps/web/app/layout.tsx`
- `apps/web/components/Layout/`

---

### Story 5.3: Home Page - Jarvis Interface
**Points:** 5 | **Status:** Draft

Main Jarvis interaction page.

**Acceptance Criteria:**
- [ ] Centered Orb component
- [ ] Chat history below orb
- [ ] Input field at bottom
- [ ] Voice button
- [ ] Keyboard shortcuts

**Files:**
- `apps/web/app/page.tsx`
- `apps/web/components/JarvisInterface/`

---

### Story 5.4: Chat Component
**Points:** 5 | **Status:** Draft

Conversation display and management.

**Acceptance Criteria:**
- [ ] Message bubbles (user/jarvis)
- [ ] Markdown rendering in messages
- [ ] Code syntax highlighting
- [ ] Streaming message display
- [ ] Auto-scroll to latest
- [ ] Copy message button

**Files:**
- `apps/web/components/Chat/`

---

### Story 5.5: Input Component
**Points:** 3 | **Status:** Draft

Text input with voice toggle.

**Acceptance Criteria:**
- [ ] Auto-expanding textarea
- [ ] Send button
- [ ] Voice toggle button
- [ ] Keyboard: Enter to send, Shift+Enter newline
- [ ] Character count (optional)
- [ ] Disabled state while processing

**Files:**
- `apps/web/components/Input/`

---

### Story 5.6: API Routes
**Points:** 5 | **Status:** Draft

Backend API routes for AI interaction.

**Acceptance Criteria:**
- [ ] `/api/chat` - Send message, get response
- [ ] `/api/chat/stream` - SSE streaming
- [ ] `/api/conversations` - CRUD conversations
- [ ] `/api/config` - User settings
- [ ] Error handling and validation

**Files:**
- `apps/web/app/api/chat/route.ts`
- `apps/web/app/api/conversations/route.ts`

---

### Story 5.7: State Management
**Points:** 3 | **Status:** Draft

Global state with Zustand.

**Acceptance Criteria:**
- [ ] Conversation state
- [ ] Settings state
- [ ] UI state (loading, errors)
- [ ] Persistence to localStorage
- [ ] Devtools integration

**Files:**
- `apps/web/stores/`

---

### Story 5.8: Settings Page
**Points:** 3 | **Status:** Draft

User preferences and configuration.

**Acceptance Criteria:**
- [ ] AI provider selection
- [ ] API key input (encrypted storage)
- [ ] Theme selection
- [ ] Voice settings
- [ ] Clear conversation history

**Files:**
- `apps/web/app/settings/page.tsx`
- `apps/web/components/Settings/`

---

### Story 5.9: PWA Configuration
**Points:** 3 | **Status:** Draft

Make app installable as PWA.

**Acceptance Criteria:**
- [ ] Web manifest
- [ ] Service worker
- [ ] Offline page
- [ ] Install prompt
- [ ] App icons

**Files:**
- `apps/web/public/manifest.json`
- `apps/web/app/sw.ts`

---

### Story 5.10: Authentication (Optional)
**Points:** 5 | **Status:** Draft

User authentication for sync.

**Acceptance Criteria:**
- [ ] Sign in with email/password
- [ ] OAuth (Google/GitHub)
- [ ] Session management
- [ ] Protected routes
- [ ] User profile

**Files:**
- `apps/web/app/auth/`
- `apps/web/lib/auth.ts`

---

## Technical Notes

### Tech Stack
- Next.js 14+ (App Router)
- TypeScript
- Tailwind CSS
- Zustand (state)
- React Query (data fetching)
- Three.js (orb rendering)

### Layout Structure
```
┌─────────────────────────────────────┐
│  🌟 Jarvis        [Settings] [User] │ ← Header
├─────────────────────────────────────┤
│                                     │
│         ╭─────────────╮             │
│        │   ◉ JARVIS   │             │ ← Orb
│         ╰─────────────╯             │
│                                     │
│  ─────────────────────────────────  │
│  Conversation History               │ ← Chat
│  ─────────────────────────────────  │
│                                     │
├─────────────────────────────────────┤
│  [🎤]  Type a message...    [Send]  │ ← Input
└─────────────────────────────────────┘
```

---

## Dependencies

- EPIC-001: Core AI Engine
- EPIC-004: Visual Interface (Orb component)
- EPIC-006: Voice Integration (for voice input)

---

## Risks

| Risk | Mitigation |
|------|------------|
| SSE not supported | Fallback to polling |
| Large bundle size | Code splitting, lazy loading |
| Mobile browser quirks | Extensive testing |

---

## Definition of Done

- [ ] All stories completed
- [ ] Responsive on all screen sizes
- [ ] PWA installable
- [ ] Lighthouse score > 90
- [ ] Accessibility audit passed
- [ ] Cross-browser tested
