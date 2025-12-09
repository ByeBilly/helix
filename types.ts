
export enum AgentId {
  HELIX = 'helix',
  NOTEBOOK_LLM = 'notebook-llm',
  CHATGPT = 'chatgpt',
  GEMINI_CORE = 'gemini-core',
  CLAUDE = 'claude',
  CODE_AGENT = 'code-agent',
  VERCEL_GATEWAY = 'vercel-gateway',
}

export interface Agent {
  id: AgentId;
  name: string;
  description: string;
  color: string;
  iconName: string;
}

export interface HelixPlan {
  steps: string[];
  selectedAgents: AgentId[];
}

export interface PromptItem {
  id: string;
  name: string;
  content: string;
  category: string;
  tags: string[];
  isLocked?: boolean; // New Phase 9B: Read-only mode
  lastUsed?: number;
}

export interface PromptLibraryAction {
  type: 'SAVE' | 'DELETE' | 'UPDATE';
  prompt: Partial<PromptItem>;
}

export interface HelixResponseStructure {
  interpretation: string;
  plan?: HelixPlan;
  finalOutput: string;
  developerNotes: string;
  libraryAction?: PromptLibraryAction; // Phase 9B: Allow Helix to manipulate library
}

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string | HelixResponseStructure;
  timestamp: number;
  attachments?: FileAttachment[];
}

export interface FileAttachment {
  name: string;
  mimeType: string;
  data: string; // Base64
}

export interface ChatState {
  messages: Message[];
  isThinking: boolean;
  currentAgent: AgentId | null;
}

// Phase 3: Model Settings Types
export enum ProviderType {
  GEMINI = 'gemini',
  OPENAI = 'openai',
  OTHER = 'other'
}

export interface ModelConfig {
  id: string;
  label: string;
  provider: ProviderType;
  endpoint?: string;
  apiKey?: string;
  modelId?: string;
  temperature: number;
  maxTokens: number;
  isDefault: boolean;
}

export interface UserPreferences {
  activeModelId: string;
  customModels: ModelConfig[];
}
