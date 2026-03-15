import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface GroundingChunk {
  maps?: {
    uri?: string;
    title?: string;
  };
}

export interface GeminiResponse {
  text: string;
  groundingChunks: GroundingChunk[];
}

export async function getJazanInfo(query: string): Promise<GeminiResponse> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide detailed information about Jazan city based on this request: "${query}". 
      Include specific locations, landmarks, and roads if mentioned. 
      Ensure you provide Google Maps links for:
      - Landmarks (like Al-Dosariyah Castle, Fish Market, Al-Marjan Beach)
      - Infrastructure (King Abdulaziz Road, Prince Sultan Road)
      - Services (Jazan General Hospital, health centers, gas stations, government buildings)
      Return the description in Arabic.`,
      config: {
        tools: [{ googleMaps: {} }],
      },
    });

    return {
      text: response.text || "No information found.",
      groundingChunks: response.candidates?.[0]?.groundingMetadata?.groundingChunks || [],
    };
  } catch (error) {
    console.error("Error fetching Jazan info:", error);
    throw error;
  }
}
