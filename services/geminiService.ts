import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY || '';

// Initialize the client only if the key is available
let ai: GoogleGenAI | null = null;
if (API_KEY) {
  ai = new GoogleGenAI({ apiKey: API_KEY });
}

export const generateImageCaption = async (base64Data: string, mimeType: string): Promise<{ title: string; caption: string; tags: string[] }> => {
  if (!ai) {
    console.warn("Gemini API Key is missing.");
    return {
      title: "Untitled Memory",
      caption: "Add your own caption to this beautiful moment.",
      tags: []
    };
  }

  try {
    const model = 'gemini-2.5-flash';
    const prompt = `
      Analyze this image. 
      1. Provide a short, elegant title (max 5 words).
      2. Provide a warm, nostalgic caption (max 2 sentences).
      3. Provide 3-5 relevant tags.
      
      Return the response in this JSON format:
      {
        "title": "string",
        "caption": "string",
        "tags": ["string"]
      }
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text);

  } catch (error) {
    console.error("Gemini API Error:", error);
    return {
      title: "Captured Moment",
      caption: "A beautiful snapshot frozen in time.",
      tags: ["memory"]
    };
  }
};

export const suggestAlbums = async (photoDescriptions: string[]): Promise<string[]> => {
    if (!ai) return [];
    
    // Logic to suggest album names based on a list of photo contexts
    // Simplified for this demo
    return ["Travel", "Family", "Nature"];
}
