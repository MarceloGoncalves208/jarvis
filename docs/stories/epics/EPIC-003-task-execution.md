# EPIC-003: Task Execution Framework

**Status:** Done
**Priority:** P1 - High
**Owner:** @architect
**PRD Reference:** PRD-001-jarvis

---

## Overview

Enable Jarvis to execute real tasks beyond conversation - file operations, command execution, project creation, and API integrations. This transforms Jarvis from a chatbot into a capable assistant.

---

## Goals

1. Safe file system operations
2. Controlled command execution
3. Project scaffolding and templates
4. API/webhook integrations
5. User approval workflow for sensitive operations

---

## Stories

### Story 3.1: Task Framework Core
**Points:** 5 | **Status:** Done

Base framework for defining and executing tasks.

**Acceptance Criteria:**
- [x] Define `Task` interface with `execute()`, `validate()`, `rollback()`
- [x] Task registry for available tasks
- [x] Task context with user info, permissions
- [x] Execution logging and audit trail
- [x] Error handling and recovery

**Files:**
- `src/core/tasks/types.ts`
- `src/core/tasks/registry.ts`
- `src/core/tasks/executor.ts`

---

### Story 3.2: File Operations
**Points:** 5 | **Status:** Done

Read, write, and edit files.

**Acceptance Criteria:**
- [ ] Read file contents
- [ ] Write/create files
- [ ] Edit files (find/replace, insert)
- [ ] Delete files (with confirmation)
- [ ] List directory contents
- [ ] Search files by pattern

**Files:**
- `src/core/tasks/file-ops.ts`

---

### Story 3.3: Command Execution
**Points:** 5 | **Status:** Done

Execute shell commands with user approval.

**Acceptance Criteria:**
- [x] Execute shell commands
- [x] Capture stdout/stderr
- [x] Timeout handling
- [x] User approval prompt for dangerous commands
- [x] Whitelist safe commands (ls, cat, etc.)
- [x] Blacklist dangerous commands (rm -rf, etc.)

**Files:**
- `src/core/tasks/shell.ts`
- `src/core/tasks/command-safety.ts`

---

### Story 3.4: User Approval Workflow
**Points:** 3 | **Status:** Done

Require user confirmation for sensitive operations.

**Acceptance Criteria:**
- [x] Categorize operations by risk level
- [x] Prompt for approval on medium/high risk
- [x] Show preview of what will happen
- [x] Allow always-allow for specific operations
- [x] Timeout with default deny

**Files:**
- `src/core/tasks/approval.ts`

---

### Story 3.5: Project Templates
**Points:** 5 | **Status:** Done

Create project structures from templates.

**Acceptance Criteria:**
- [ ] Template definition format (JSON/YAML)
- [ ] Variable substitution in templates
- [ ] Built-in templates: Node.js, React, Python
- [ ] Custom template support
- [ ] Post-creation hooks (npm install, git init)

**Files:**
- `src/core/tasks/templates/`
- `src/core/tasks/scaffolder.ts`

---

### Story 3.6: Web Search Integration
**Points:** 3 | **Status:** Done

Search the web for information.

**Acceptance Criteria:**
- [x] Integrate search API (DuckDuckGo/Brave)
- [x] Parse and summarize results
- [x] Return source citations
- [x] Cache recent searches
- [x] Rate limiting

**Files:**
- `src/core/tasks/web-search.ts`

---

### Story 3.7: Tool Use Protocol
**Points:** 5 | **Status:** Done

Enable AI to use tools in conversation.

**Acceptance Criteria:**
- [x] Define tool schemas for AI
- [x] Parse AI tool call requests
- [x] Execute tools and return results
- [x] Multi-step tool chains
- [x] Error reporting to AI

**Files:**
- `src/core/tools/schema.ts`
- `src/core/tools/parser.ts`
- `src/core/tools/executor.ts`
- `src/core/tools/index.ts`

---

## Technical Notes

### Task Risk Levels
| Level | Examples | Approval |
|-------|----------|----------|
| Low | Read files, list dirs, search | Auto-approve |
| Medium | Write files, create dirs | Prompt |
| High | Delete, execute commands | Always prompt |
| Critical | System commands, network | Block by default |

### Tool Schema Example
```json
{
  "name": "create_file",
  "description": "Create a new file with content",
  "parameters": {
    "path": { "type": "string", "required": true },
    "content": { "type": "string", "required": true }
  }
}
```

---

## Dependencies

- EPIC-001: Core AI Engine (for tool use with AI)
- EPIC-002: CLI Interface (for approval prompts)

---

## Risks

| Risk | Mitigation |
|------|------------|
| Destructive operations | Approval workflow, sandboxing |
| Security vulnerabilities | Input sanitization, command whitelist |
| Path traversal attacks | Validate paths, restrict to allowed dirs |

---

## Definition of Done

- [ ] All stories completed
- [ ] Security review completed
- [ ] Integration tests for all task types
- [ ] Documentation for creating custom tasks
- [ ] Audit logging functional
