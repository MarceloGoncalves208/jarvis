# Jarvis - Epics Index

## Overview

Total: **7 Epics** | **52 Stories** | Estimated: **~200 story points**

---

## Epic Summary

| Epic | Name | Priority | Stories | Status |
|------|------|----------|---------|--------|
| [EPIC-001](./EPIC-001-core-ai-engine.md) | Core AI Engine | P0 | 7 | Draft |
| [EPIC-002](./EPIC-002-cli-interface.md) | CLI Interface | P0 | 8 | Draft |
| [EPIC-003](./EPIC-003-task-execution.md) | Task Execution Framework | P1 | 7 | Draft |
| [EPIC-004](./EPIC-004-visual-interface.md) | Visual Interface (Orb) | P1 | 8 | Draft |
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

- [x] EPIC-001: Core AI Engine
- [x] EPIC-002: CLI Interface

**Deliverable:** `jarvis` CLI that can chat with Ollama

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
