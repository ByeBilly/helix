
# Helix AI Orchestrator

Helix is a strategic AI-agent orchestrator designed to coordinate multiple nested AI engines. It acts as a manager, routing tasks to specialized agents like **Notebook LLM** for research, **ChatGPT** for creativity, and **Claude** for safety.

## 🧠 Capability Stack (Phase 10)

### 1. Internal Agent Swarm
Helix does not answer everything itself. It decomposes tasks and assigns them to:

*   **Notebook LLM**: Deep research, file analysis, long syntheses. Triggered by file uploads or "research" requests.
*   **ChatGPT Agent**: Creative drafting, storytelling, prompt engineering.
*   **Claude Agent**: Nuance, ethics, safety rewriting, sensitive context.
*   **Code Agent**: Implementation, refactoring, architecture.
*   **Gemini Core**: The host brain, handling tool routing and high-level logic.

### 2. Orchestration Logic
*   **Task Decomposition**: Every request is split into 2-5 sub-tasks.
*   **Simulated Parallelism**: Agents can work simultaneously (e.g., Researching + Drafting).
*   **Fusion Rules**: Conflicts are resolved by priority: Research > Logic > Creativity.

### 3. Workflow Generation
Helix can generate "Blueprints" for complex systems, including:
*   Architecture Maps
*   Agent Rosters
*   Step-by-Step Playbooks

### 4. Prompt Library System
*   **Universal Library**: Internal Master Templates for all agents.
*   **Custom Module**: Users can Save, Retrieve, and Edit their own prompts. Helix manages this library locally in the session.

### 5. Developer Notes & Self-Improvement
Every response includes a "Developer Notes" section (hidden from end-users, visible to builders) that details:
*   User Intent
*   Routing Logic
*   Project Context
*   **Self-Improvement**: A specific actionable item Helix identifies to improve its next response.

## 🛠 Tech Stack
*   **Frontend**: React, Tailwind CSS, Lucide Icons.
*   **AI Engine**: Google Gemini 2.5 Flash (via `@google/genai` SDK).
*   **Architecture**: Client-side Orchestrator with structured JSON output schema.

## 🚀 Getting Started
1.  Set `API_KEY` in your environment.
2.  Helix will initialize in "Locked" mode until the key is detected.
3.  Upload files to trigger Notebook LLM.
4.  Use "Save this prompt" to test the Library features.
