
import { GoogleGenAI, Content, Chat } from '@google/genai';
import { FinancialProfile, Goal, AppMode } from '../types';
import { getSystemPromptWithContext } from '../constants';

const API_KEY = process.env.API_KEY || '';

let client: GoogleGenAI | null = null;
let chatSession: Chat | null = null;

export const initializeGemini = async () => {
  if (!API_KEY) {
    console.warn("Gemini API Key missing");
    return;
  }
  try {
    client = new GoogleGenAI({ apiKey: API_KEY });
  } catch (error) {
    console.error("Failed to init Gemini", error);
  }
};

export const createChatSession = async (
  profile: FinancialProfile,
  goals: Goal[],
  mode: AppMode,
  history: Content[] = []
) => {
  if (!client) await initializeGemini();
  if (!client) throw new Error("API Key not valid");

  // Re-generate prompt to capture exact Time/Day (Biossync)
  const systemInstruction = getSystemPromptWithContext(profile, goals, mode);

  chatSession = client.chats.create({
    model: 'gemini-2.5-flash',
    config: {
      systemInstruction: systemInstruction,
      temperature: 0.8, // Slightly higher for more "Human/Soulful" responses
    },
    history: history,
  });

  return chatSession;
};

export const sendMessageToGemini = async (message: string) => {
  if (!chatSession) throw new Error("Session not initialized");
  
  try {
    const result = await chatSession.sendMessage({
      message: message
    });
    return result.text;
  } catch (error) {
    console.error("Gemini send message error:", error);
    throw error;
  }
};

export const generateContent = async (prompt: string) => {
  if (!client) await initializeGemini();
  if (!client) throw new Error("API Key not valid or Client not initialized");

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("Gemini generate content error:", error);
    throw error;
  }
};
