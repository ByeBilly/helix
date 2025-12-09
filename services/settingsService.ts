
import { ModelConfig, ProviderType, UserPreferences } from '../types';
import { GoogleGenAI } from "@google/genai";

const PREFS_STORAGE_KEY = 'helix_user_preferences';

const DEFAULT_MODEL: ModelConfig = {
  id: 'default-gemini',
  label: 'NDIS Insight Default (Gemini)',
  provider: ProviderType.GEMINI,
  modelId: 'gemini-2.5-flash',
  temperature: 0.7,
  maxTokens: 8192,
  isDefault: true
};

export const getUserModelPreferences = (): UserPreferences => {
  const stored = localStorage.getItem(PREFS_STORAGE_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return {
    activeModelId: DEFAULT_MODEL.id,
    customModels: []
  };
};

export const saveModelConfig = (config: ModelConfig): void => {
  const prefs = getUserModelPreferences();
  
  // If updating existing
  const existingIndex = prefs.customModels.findIndex(m => m.id === config.id);
  if (existingIndex >= 0) {
    prefs.customModels[existingIndex] = config;
  } else {
    prefs.customModels.push(config);
  }
  
  localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
};

export const setActiveModel = (modelId: string): void => {
  const prefs = getUserModelPreferences();
  prefs.activeModelId = modelId;
  localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
};

export const restoreDefaultModel = (): void => {
  setActiveModel(DEFAULT_MODEL.id);
};

export const getActiveModelConfig = (apiKey?: string): ModelConfig => {
  const prefs = getUserModelPreferences();
  if (prefs.activeModelId === DEFAULT_MODEL.id) {
    return { ...DEFAULT_MODEL, apiKey: apiKey || '' }; // Inject env key if using default
  }
  const custom = prefs.customModels.find(m => m.id === prefs.activeModelId);
  return custom || { ...DEFAULT_MODEL, apiKey: apiKey || '' };
};

// Mock "callConcreteModel" for testing
export const testModelConfig = async (config: ModelConfig): Promise<boolean> => {
  try {
    if (config.provider === ProviderType.GEMINI) {
        if (!config.apiKey) throw new Error("API Key required");
        const ai = new GoogleGenAI({ apiKey: config.apiKey });
        // Simple test generation
        await ai.models.generateContent({
            model: config.modelId || 'gemini-2.5-flash',
            contents: { role: 'user', parts: [{ text: "Reply with exactly: NDIS Insight test OK" }] }
        });
        return true;
    } 
    // Add logic for other providers here if needed, generic fetch for OpenAI-compatible
    else if (config.provider === ProviderType.OTHER || config.provider === ProviderType.OPENAI) {
        // Mock success for UI demo if endpoint is provided
        if (config.endpoint && config.apiKey) return true;
        throw new Error("Endpoint and API Key required");
    }
    return false;
  } catch (e) {
    console.error("Test failed", e);
    throw e;
  }
};
