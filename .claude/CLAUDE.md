# Jarvis - Personal AI Assistant

## Project Overview

Jarvis is a multi-platform personal AI assistant with voice and text interaction capabilities.

**PRD:** `docs/prd/PRD-001-jarvis.md`

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| CLI | Node.js + Commander.js |
| Web | Next.js 14 + Tailwind |
| Mobile | React Native / Expo |
| AI (Primary) | Ollama (local) |
| AI (Fallback) | Groq, Gemini Flash |
| Voice STT | Whisper / Web Speech API |
| Voice TTS | Coqui / Web Speech API |

---

## Development Workflow

This project uses **AIOS Story-Driven Development**:

1. Stories live in `docs/stories/`
2. Mark checkboxes as you complete tasks: `[ ]` → `[x]`
3. Update File List section in stories
4. Follow acceptance criteria exactly

---

## Project Structure

```
jarvis/
├── src/
│   ├── core/           # AI engine, providers
│   ├── cli/            # CLI interface
│   ├── voice/          # Voice processing
│   └── tasks/          # Task executors
├── apps/
│   ├── web/            # Next.js app
│   └── mobile/         # React Native app
├── docs/
│   ├── prd/            # Product requirements
│   ├── stories/        # Development stories
│   └── architecture/   # Technical docs
└── tests/              # Test files
```

---

## Commands

```bash
npm run dev          # Start development
npm test             # Run tests
npm run build        # Build for production
```

---

## Current Phase

**MVP (Phase 1):** CLI with text interaction + Ollama

---

## AIOS Agents

| Agent | Use For |
|-------|---------|
| @pm | PRD, epics, requirements |
| @architect | Technical design |
| @dev | Implementation |
| @qa | Testing |
