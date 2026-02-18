# EPIC-002: CLI Interface

**Status:** Draft
**Priority:** P0 - Critical
**Owner:** @dev
**PRD Reference:** PRD-001-jarvis

---

## Overview

Build the command-line interface for Jarvis. This is the primary interface for power users and developers, providing text-based interaction with the AI assistant.

---

## Goals

1. Create intuitive CLI with natural conversation
2. Support both interactive and single-command modes
3. Rich terminal output with formatting
4. Command history and auto-completion
5. Configuration management

---

## Stories

### Story 2.1: CLI Scaffolding
**Points:** 3 | **Status:** Draft

Setup CLI project structure with Commander.js.

**Acceptance Criteria:**
- [ ] Initialize CLI with `jarvis` command
- [ ] Setup Commander.js with subcommands
- [ ] Add `--version` and `--help` flags
- [ ] Create bin entry point
- [ ] NPM link for local development

**Files:**
- `src/cli/index.ts`
- `src/cli/commands/index.ts`
- `bin/jarvis.js`

---

### Story 2.2: Interactive Chat Mode
**Points:** 5 | **Status:** Draft

REPL-style interactive conversation mode.

**Acceptance Criteria:**
- [ ] `jarvis chat` enters interactive mode
- [ ] Readline interface for input
- [ ] Streaming response output
- [ ] Multi-line input support (shift+enter or \)
- [ ] Exit with `exit`, `quit`, or Ctrl+C
- [ ] Clear screen with `clear`

**Files:**
- `src/cli/commands/chat.ts`
- `src/cli/ui/readline.ts`

---

### Story 2.3: Single Query Mode
**Points:** 3 | **Status:** Draft

Execute single queries without entering chat mode.

**Acceptance Criteria:**
- [ ] `jarvis ask "question"` for quick queries
- [ ] `jarvis "question"` shorthand (default command)
- [ ] Pipe input support: `echo "question" | jarvis`
- [ ] Exit code based on success/failure

**Files:**
- `src/cli/commands/ask.ts`

---

### Story 2.4: Rich Terminal Output
**Points:** 5 | **Status:** Draft

Beautiful formatted output with colors and markdown.

**Acceptance Criteria:**
- [ ] Markdown rendering in terminal (bold, italic, code)
- [ ] Syntax highlighting for code blocks
- [ ] Spinner/loading indicators
- [ ] Progress bars for long operations
- [ ] Color themes (auto-detect dark/light terminal)

**Files:**
- `src/cli/ui/renderer.ts`
- `src/cli/ui/spinner.ts`
- `src/cli/ui/colors.ts`

---

### Story 2.5: Command History
**Points:** 3 | **Status:** Draft

Persist and navigate command history.

**Acceptance Criteria:**
- [ ] Save history to `~/.jarvis/history`
- [ ] Arrow up/down to navigate history
- [ ] `jarvis history` to view past conversations
- [ ] `jarvis history clear` to clear
- [ ] Configurable history limit

**Files:**
- `src/cli/history.ts`

---

### Story 2.6: Configuration Command
**Points:** 3 | **Status:** Draft

Manage Jarvis settings via CLI.

**Acceptance Criteria:**
- [ ] `jarvis config` shows current config
- [ ] `jarvis config set <key> <value>`
- [ ] `jarvis config get <key>`
- [ ] `jarvis config reset`
- [ ] Store in `~/.jarvis/config.json`

**Files:**
- `src/cli/commands/config.ts`
- `src/cli/config.ts`

---

### Story 2.7: Provider Selection
**Points:** 2 | **Status:** Draft

Allow users to select AI provider.

**Acceptance Criteria:**
- [ ] `jarvis --provider ollama` flag
- [ ] `jarvis config set provider ollama` persistent
- [ ] `jarvis providers` list available providers
- [ ] Show current provider in prompt

**Files:**
- `src/cli/commands/providers.ts`

---

### Story 2.8: Conversation Management
**Points:** 3 | **Status:** Draft

Manage multiple conversations.

**Acceptance Criteria:**
- [ ] `jarvis new` start fresh conversation
- [ ] `jarvis continue` resume last conversation
- [ ] `jarvis conversations` list saved
- [ ] `jarvis load <id>` load specific conversation
- [ ] Auto-save conversations

**Files:**
- `src/cli/commands/conversations.ts`

---

## Technical Notes

### CLI Structure
```
jarvis                    # Default: quick ask or enter chat
jarvis chat               # Interactive mode
jarvis ask "question"     # Single query
jarvis config             # Configuration
jarvis providers          # List/select providers
jarvis history            # View history
jarvis new                # New conversation
jarvis --help             # Help
```

### Dependencies
- `commander` - CLI framework
- `chalk` - Terminal colors
- `ora` - Spinners
- `marked` + `marked-terminal` - Markdown rendering
- `highlight.js` - Syntax highlighting

---

## Dependencies

- EPIC-001: Core AI Engine (for AI interactions)

---

## Risks

| Risk | Mitigation |
|------|------------|
| Terminal compatibility | Test on Windows, Mac, Linux terminals |
| Unicode issues | Fallback ASCII mode |
| Large outputs | Paging with `less` integration |

---

## Definition of Done

- [ ] All stories completed
- [ ] Works on Windows, Mac, Linux
- [ ] Unit tests passing
- [ ] Manual testing of all commands
- [ ] README with usage examples
