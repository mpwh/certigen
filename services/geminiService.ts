import { GoogleGenAI, Type, SchemaType } from "@google/genai";
import { Recipient } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generateRecipientList = async (prompt: string): Promise<Recipient[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a list of 5-10 realistic names and roles for a certificate based on this context: "${prompt}". 
      If the context is vague, invent a professional scenario.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              role: { type: Type.STRING },
            },
            required: ["name", "role"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) return [];

    const data = JSON.parse(text) as { name: string; role: string }[];
    
    return data.map((item) => ({
      id: crypto.randomUUID(),
      name: item.name,
      role: item.role,
    }));
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Failed to generate recipient list using Gemini.");
  }
};