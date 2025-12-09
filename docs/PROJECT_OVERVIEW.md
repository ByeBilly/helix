# PROJECT_OVERVIEW.md — Session Starter / Continuation Brief

This document is the high-level, always-up-to-date summary of the project.

The human will copy/paste this file at the beginning of new sessions with
ChatGPT, Gemini, Cursor, Bolt, or DeepSeek to provide immediate context.

All agents must keep this file accurate and current.

## 1. Project Name
Helix AI Orchestrator

## 2. Current Vision / Purpose
Helix is a strategic AI-agent orchestrator designed to coordinate multiple nested AI engines. It acts as a manager, routing tasks to specialized agents like Notebook LLM for research, ChatGPT for creativity, and Claude for safety.

## 3. Key Features / Modules
- **Internal Agent Swarm**: Notebook LLM, ChatGPT, Claude, Code Agent, Gemini Core.
- **Orchestration Logic**: Task decomposition, simulated parallelism, and fusion rules.
- **Workflow Generation**: Blueprint generation for apps, systems, and playbooks.
- **Prompt Library System**: Universal templates and custom user library management.
- **Context Awareness**: Project context tracking and persona-based responses (Builder vs End-User).

## 4. Current Status
The project has reached **Phase 10: Fully Operational**. All core features, including the UI, agent routing, settings management, prompt library, and external tool integrations, are implemented.

## 5. Active Branches / Environments
- main: Stable production branch.
- dev: Active development.
- feature branches: None currently active.
- deployment notes: Client-side React application using Gemini API.

## 6. Most Recent Work
- Implemented Prompt Library with locking, editing, and browsing capabilities.
- Added "Must Haves" section with external links to Notebook LLM and Glif.
- Updated documentation and audit status to Phase 10.

## 7. Known Issues / Risks
- Persistence is currently local (localStorage/React state); no backend database.
- Requires user to provide their own Gemini API key for full functionality.

## 8. Next Intended Actions
- Refine custom agent integration.
- Explore persistent backend integration for team collaboration.

## 9. User Feedback Highlights
(See docs/USER_FEEDBACK.md)

## 10. Last Updated
- Date: Current
- By: Gemini (Helix Builder)
- Summary of change: Initial creation of PROJECT_OVERVIEW.md conforming to continuity standards.
