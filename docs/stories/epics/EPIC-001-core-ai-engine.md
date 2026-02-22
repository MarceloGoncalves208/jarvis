# EPIC-001: Core AI Engine

**Status:** Done
**Priority:** P0 - Critical
**Owner:** @architect
**PRD Reference:** PRD-001-jarvis

---

## Overview

Build the foundational AI engine that powers Jarvis. This includes multi-provider support, intelligent routing, cost optimization, and a unified interface for all AI interactions.

---

## Goals

1. Create unified AI provider abstraction
2. Implement cost-efficient provider routing
3. Support local (Ollama) and cloud providers
4. Enable context management and conversation memory
5. Provide streaming responses

---

## Stories

### Story 1.1: AI Provider Abstraction Layer
**Points:** 5 | **Status:** Done

Create a unified interface for interacting with multiple AI providers.

**Acceptance Criteria:**
- [ ] Define `AIProvider` interface with `chat()`, `stream()`, `embed()` methods
- [ ] Create `ProviderConfig` type for provider settings
- [ ] Implement provider factory pattern
- [ ] Unit tests with 80%+ coverage

**Files:**
- `src/core/ai/types.ts`
- `src/core/ai/provider-factory.ts`

---

### Story 1.2: Ollama Provider (Local)
**Points:** 3 | **Status:** Done

Implement Ollama provider for local AI execution.

**Acceptance Criteria:**
- [ ] Connect to local Ollama instance
- [ ] Support model selection (llama3, mistral, etc.)
- [ ] Implement streaming responses
- [ ] Handle connection errors gracefully
- [ ] Auto-detect if Ollama is running

**Files:**
- `src/core/ai/providers/ollama.ts`

---

### Story 1.3: Groq Provider (Cloud)
**Points:** 3 | **Status:** Done

Implement Groq provider for fast cloud inference.

**Acceptance Criteria:**
- [ ] API key configuration
- [ ] Support Llama and Mistral models
- [ ] Implement streaming responses
- [ ] Rate limiting and retry logic
- [ ] Cost tracking per request

**Files:**
- `src/core/ai/providers/groq.ts`

---

### Story 1.4: Gemini Flash Provider (Cloud)
**Points:** 3 | **Status:** Done

Implement Google Gemini Flash provider.

**Acceptance Criteria:**
- [x] API key configuration
- [x] Support Gemini Flash model
- [x] Implement streaming responses
- [x] Handle quota errors
- [x] Cost tracking per request

**Files:**
- `src/core/ai/providers/gemini.ts`
- `src/cli/commands/config.ts` (updated)
- `src/cli/commands/providers.ts` (updated)
- `src/cli/get-provider.ts` (updated)
- `src/cli/config.ts` (updated)

---

### Story 1.5: Provider Router
**Points:** 5 | **Status:** Done

Intelligent routing between providers based on availability, cost, and task complexity.

**Acceptance Criteria:**
- [x] Health check for each provider
- [x] Automatic fallback on failure
- [x] Cost-based routing (prefer cheaper first)
- [x] Complexity-based routing (simple → local, complex → cloud)
- [x] User preference overrides

**Files:**
- `src/core/ai/router.ts`
- `src/core/ai/health-check.ts`
- `src/cli/commands/providers.ts` (updated)
- `src/cli/get-provider.ts` (updated)

---

### Story 1.6: Conversation Memory
**Points:** 5 | **Status:** Done

Manage conversation context and history.

**Acceptance Criteria:**
- [ ] Store conversation messages
- [ ] Context window management (trim old messages)
- [ ] Persist to local storage
- [ ] Load previous conversations
- [ ] Clear/reset conversation

**Files:**
- `src/core/memory/conversation.ts`
- `src/core/memory/storage.ts`

---

### Story 1.7: System Prompts
**Points:** 3 | **Status:** Done

Define Jarvis personality and capabilities through system prompts.

**Acceptance Criteria:**
- [ ] Base Jarvis personality prompt
- [ ] Task-specific prompt templates
- [ ] Dynamic prompt injection
- [ ] User customization support

**Files:**
- `src/core/prompts/system.ts`
- `src/core/prompts/templates/`

---

## Technical Notes

### Provider Priority
1. Ollama (if available) - Free
2. Groq - Fast, cheap
3. Gemini Flash - Reliable, cheap
4. Claude Haiku - Quality fallback

### Architecture
```
┌─────────────────────────────────────┐
│           AI Engine                 │
├─────────────────────────────────────┤
│  ┌─────────┐  ┌─────────────────┐   │
│  │ Router  │──│ Health Checker  │   │
│  └────┬────┘  └─────────────────┘   │
│       │                             │
│  ┌────▼────────────────────────┐    │
│  │      Provider Factory       │    │
│  └──┬───────┬───────┬───────┬──┘    │
│     │       │       │       │       │
│  ┌──▼──┐ ┌──▼──┐ ┌──▼──┐ ┌──▼──┐   │
│  │Ollama│ │Groq │ │Gemini│ │Haiku│   │
│  └──────┘ └─────┘ └──────┘ └─────┘   │
└─────────────────────────────────────┘
```

---

## Dependencies

- None (foundational epic)

---

## Risks

| Risk | Mitigation |
|------|------------|
| Ollama not installed | Clear setup instructions, fallback to cloud |
| API rate limits | Implement backoff, queue requests |
| Provider API changes | Abstraction layer isolates changes |

---

## Definition of Done

- [ ] All stories completed
- [ ] Unit tests passing (80%+ coverage)
- [ ] Integration tests with at least 2 providers
- [ ] Documentation updated
- [ ] Code reviewed by @qa
