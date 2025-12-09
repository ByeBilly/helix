
import { GoogleGenAI, Type } from "@google/genai";
import { HELIX_SYSTEM_INSTRUCTION } from "../constants";
import { HelixResponseStructure, FileAttachment, ProviderType, PromptItem } from "../types";
import { getActiveModelConfig } from "./settingsService";

// Helper to sanitize JSON string
const cleanJsonString = (str: string): string => {
  let cleaned = str.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '').replace(/```$/, '');
  }
  return cleaned;
};

export const sendMessageToHelix = async (
  message: string,
  attachments: FileAttachment[] = [],
  defaultApiKey: string,
  customLibrary: PromptItem[] = []
): Promise<HelixResponseStructure> => {
  
  // 1. Get Active Configuration
  const config = getActiveModelConfig(defaultApiKey);
  
  if (!config.apiKey) throw new Error("API Key is missing for the active model.");

  // 2. Prepare Context with Library
  let finalSystemInstruction = HELIX_SYSTEM_INSTRUCTION;
  
  if (customLibrary.length > 0) {
      const libraryContext = customLibrary.map(p => 
          `- Name: "${p.name}" (Category: ${p.category})\n  Content: ${p.content.substring(0, 300)}...`
      ).join('\n');
      
      finalSystemInstruction += `\n\n### CURRENT USER CUSTOM LIBRARY:\n${libraryContext}\n(Use these prompts if requested by name/category)`;
  }

  // 3. Prepare Payload
  if (config.provider === ProviderType.GEMINI) {
      const ai = new GoogleGenAI({ apiKey: config.apiKey });
      const parts: any[] = [{ text: message }];
      
      attachments.forEach(att => {
        const base64Data = att.data.includes(',') ? att.data.split(',')[1] : att.data;
        parts.push({
          inlineData: {
            mimeType: att.mimeType,
            data: base64Data
          }
        });
      });

      try {
        const response = await ai.models.generateContent({
          model: config.modelId || 'gemini-2.5-flash',
          contents: {
            role: 'user',
            parts: parts
          },
          config: {
            systemInstruction: finalSystemInstruction,
            temperature: config.temperature,
            maxOutputTokens: config.maxTokens,
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    interpretation: { type: Type.STRING },
                    plan: {
                        type: Type.OBJECT,
                        properties: {
                            steps: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            },
                            selectedAgents: {
                                type: Type.ARRAY,
                                items: { type: Type.STRING }
                            }
                        },
                        nullable: true
                    },
                    finalOutput: { type: Type.STRING },
                    developerNotes: { type: Type.STRING },
                    libraryAction: {
                        type: Type.OBJECT,
                        properties: {
                            type: { type: Type.STRING, enum: ['SAVE', 'DELETE', 'UPDATE'] },
                            prompt: {
                                type: Type.OBJECT,
                                properties: {
                                    id: { type: Type.STRING },
                                    name: { type: Type.STRING },
                                    content: { type: Type.STRING },
                                    category: { type: Type.STRING },
                                    tags: { type: Type.ARRAY, items: { type: Type.STRING } }
                                }
                            }
                        },
                        nullable: true
                    }
                }
            }
          }
        });

        const text = response.text;
        if (!text) throw new Error("No response from Helix");

        const json = JSON.parse(cleanJsonString(text));
        return json as HelixResponseStructure;

      } catch (error) {
        console.error("Helix Error:", error);
        throw error;
      }
  } else {
      throw new Error("Helix Orchestrator currently requires a Gemini-compatible provider for strict JSON schema support.");
  }
};
