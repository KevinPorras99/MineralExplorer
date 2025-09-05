import { GoogleGenAI, Type } from "@google/genai";
import type { MineralInfo } from '../types';

const getApiKey = (): string => {
  // Use key from config.js for local dev, fallback to environment variable for deployments.
  const apiKey = (window as any).GEMINI_API_KEY || process.env.API_KEY;
  if (!apiKey || apiKey === 'YOUR_API_KEY_HERE') {
      const errorMsg = "Gemini API key not found or is a placeholder. Please create a 'config.js' file in the root directory with the content: window.GEMINI_API_KEY = 'YOUR_REAL_API_KEY';";
      
      // Display a more user-friendly error on the page itself
      const root = document.getElementById('root');
      if (root) {
        root.innerHTML = `<div style="font-family: sans-serif; padding: 2rem; text-align: center; background: #fef2f2; color: #991b1b; border: 1px solid #fecaca; border-radius: 8px; margin: 2rem;">
          <h1>Configuration Error</h1>
          <p>${errorMsg}</p>
          <p style="margin-top: 1rem;">You can get a key from Google AI Studio.</p>
        </div>`;
      }
      throw new Error(errorMsg);
  }
  return apiKey;
};

const ai = new GoogleGenAI({ apiKey: getApiKey() });

const mineralInfoSchema = {
  type: Type.OBJECT,
  properties: {
    name: { type: Type.STRING, description: "The common name of the mineral." },
    description: { type: Type.STRING, description: "A concise paragraph describing the mineral, its formation, and significance." },
    chemicalFormula: { type: Type.STRING, description: "The chemical formula of the mineral." },
    crystalSystem: { type: Type.STRING, description: "The crystal system (e.g., Isometric, Tetragonal)." },
    hardness: { type: Type.STRING, description: "The Mohs hardness value as a string (e.g., '7', '2.5-3')." },
    color: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of common colors for the mineral." },
    streak: { type: Type.STRING, description: "The color of the mineral's powder." },
    luster: { type: Type.STRING, description: "The luster of the mineral (e.g., Vitreous, Metallic)." },
    funFact: { type: Type.STRING, description: "An interesting or fun fact about the mineral." },
    principalLocations: {
      type: Type.ARRAY,
      description: "An array of 3-5 principal locations where the mineral is found, including coordinates.",
      items: {
        type: Type.OBJECT,
        properties: {
          locationName: { type: Type.STRING, description: "The name of the location (country or region)." },
          latitude: { type: Type.NUMBER, description: "The latitude of the location." },
          longitude: { type: Type.NUMBER, description: "The longitude of the location." }
        },
        required: ["locationName", "latitude", "longitude"]
      }
    },
  },
  required: ["name", "description", "chemicalFormula", "crystalSystem", "hardness", "color", "streak", "luster", "funFact", "principalLocations"]
};

export const fetchMineralInfo = async (mineralName: string): Promise<MineralInfo | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Provide detailed information about the mineral: ${mineralName}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: mineralInfoSchema,
        temperature: 0.2,
      },
    });
    
    const text = response.text.trim();
    if (!text) return null;
    
    return JSON.parse(text) as MineralInfo;
  } catch (error) {
    console.error("Error fetching mineral info:", error);
    throw new Error(`Failed to fetch information for ${mineralName}. It might be an invalid mineral name.`);
  }
};

export const generateMineralImage = async (mineralName: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: `A high-quality, photorealistic image of a single raw ${mineralName} specimen, isolated on a clean, dark grey background. Studio lighting, sharp focus, showing texture and crystal structure.`,
      config: {
        numberOfImages: 1,
        outputMimeType: 'image/jpeg',
        aspectRatio: '1:1',
      },
    });

    if (response.generatedImages && response.generatedImages.length > 0) {
      return response.generatedImages[0].image.imageBytes;
    }
    return null;
  } catch (error) {
    console.error("Error generating mineral image:", error);
    throw new Error(`Failed to generate an image for ${mineralName}.`);
  }
};