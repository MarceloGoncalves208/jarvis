# Jarvis - Epics Index

## Overview

Total: **7 Epics** | **52 Stories** | Estimated: **~200 story points**

---

## Epic Summary

| Epic | Name | Priority | Stories | Status |
|------|------|----------|---------|--------|
| [EPIC-001](./EPIC-001-core-ai-engine.md) | Core AI Engine | P0 | 7 | **Done** (7/7) ✓ |
| [EPIC-002](./EPIC-002-cli-interface.md) | CLI Interface | P0 | 8 | **Done** (8/8) ✓ |
| [EPIC-003](./EPIC-003-task-execution.md) | Task Execution Framework | P1 | 7 | **Done** (7/7) ✓ |
| [EPIC-004](./EPIC-004-visual-interface.md) | Visual Interface (Orb) | P1 | 8 | InProgress (6/8) |
| [EPIC-005](./EPIC-005-web-application.md) | Web Application | P2 | 10 | Draft |
| [EPIC-006](./EPIC-006-voice-integration.md) | Voice Integration | P2 | 10 | Draft |
| [EPIC-007](./EPIC-007-mobile-application.md) | Mobile Application | P3 | 13 | Draft |

---

## Dependency Graph

```
EPIC-001 (AI Engine)
    │
    ├──▶ EPIC-002 (CLI) ────────────────────────────────┐
    │                                                    │
    ├──▶ EPIC-003 (Tasks) ──────────────────────────────┤
    │                                                    │
    └──▶ EPIC-005 (Web) ◀─────┐                         │
              │               │                          │
              ▼               │                          │
         EPIC-006 (Voice) ────┼──▶ EPIC-004 (Visual) ◀──┘
              │               │          │
              ▼               │          ▼
         EPIC-007 (Mobile) ◀──┴──────────┘
```

---

## Phase Plan

### Phase 1: MVP (P0)
**Goal:** Working CLI with AI

- [~] EPIC-001: Core AI Engine (4/7 stories done)
- [~] EPIC-002: CLI Interface (4/8 stories done)
- [~] EPIC-003: Task Execution (2/7 stories done - MVP complete)

**Deliverable:** `jarvis` CLI that can chat with Groq + file ops + templates

**Current Status:** MVP COMPLETE. Jarvis CLI functional with:
- Groq AI provider
- Chat interativo e perguntas rápidas
- File operations (read, write, list, create, delete)
- Project templates (node-basic, node-cli, react-app)

**Stories Concluídas (recentes):**
- [1.6.conversation-memory.md](../1.6.conversation-memory.md) - Memória de conversa ✓
- [2.4.rich-terminal-output.md](../2.4.rich-terminal-output.md) - Markdown no terminal ✓

---

### Phase 2: Tasks & Visual (P1)
**Goal:** Task execution + visual foundation

- [ ] EPIC-003: Task Execution Framework
- [ ] EPIC-004: Visual Interface (Orb)

**Deliverable:** CLI can execute tasks, visual components ready

---

### Phase 3: Web & Voice (P2)
**Goal:** Full web experience

- [ ] EPIC-005: Web Application
- [ ] EPIC-006: Voice Integration

**Deliverable:** Web app with voice support

---

### Phase 4: Mobile (P3)
**Goal:** Mobile apps

- [ ] EPIC-007: Mobile Application

**Deliverable:** iOS and Android apps

---

## Quick Start

To begin development:

1. Start with **EPIC-001** (no dependencies)
2. Then **EPIC-002** (depends on EPIC-001)
3. EPIC-003 and EPIC-004 can run in parallel after EPIC-002
4. Continue based on priority

---

## Story Point Distribution

| Priority | Points | % of Total |
|----------|--------|------------|
| P0 (Critical) | ~50 | 25% |
| P1 (High) | ~60 | 30% |
| P2 (Medium) | ~55 | 27.5% |
| P3 (Low) | ~35 | 17.5% |

---

*Last updated: 2026-02-17*
