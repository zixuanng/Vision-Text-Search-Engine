import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, GroundingMetadata } from '../types';

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Analyzes an image using Gemini 3 Pro Preview (Vision capabilities).
 * Used for the "Analyze" feature and "Search by Image" (to generate search terms).
 */
export const analyzeImageContent = async (base64Image: string): Promise<AnalysisResult> => {
  try {
    // Strip the data URL prefix if present
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|jpg|webp);base64,/, '');

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: 'image/jpeg', // Assuming jpeg for simplicity in this demo context
              data: cleanBase64,
            },
          },
          {
            text: `Analyze this image in detail. Provide a comprehensive description and a list of 5 relevant semantic tags/keywords that could be used to index or search for this image.
            
            Return the response in JSON format.`
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            text: { type: Type.STRING, description: "A detailed visual description of the image." },
            relatedTags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "5 semantic tags for indexing."
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");

    return JSON.parse(text) as AnalysisResult;

  } catch (error) {
    console.error("Analysis Error:", error);
    throw error;
  }
};

/**
 * Uses Gemini 2.5 Flash with Search Grounding to enhance text queries.
 * This helps find up-to-date context or trending information related to the search.
 */
export const groundSearchQuery = async (query: string): Promise<{ text: string; metadata: GroundingMetadata }> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `User search query: "${query}". 
      Provide a brief summary of what the user is looking for, including current trends or specific details found via search. 
      If the query is generic, just refine it.`,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    
    // Extract web sources
    const webSources = groundingChunks
      .flatMap(chunk => chunk.web ? [chunk.web] : [])
      .map(web => ({ uri: web.uri || '', title: web.title || 'Source' }))
      .filter(source => source.uri !== '');

    return {
      text: response.text || "No grounding context found.",
      metadata: {
        searchQuery: query,
        webSources
      }
    };

  } catch (error) {
    console.error("Grounding Error:", error);
    return {
      text: "Could not fetch live context.",
      metadata: { webSources: [] }
    };
  }
};
