import { GoogleGenAI } from "@google/genai";
import { DetectionResult, BoundingBox } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeSecuritySnapshot(base64Image: string): Promise<DetectionResult> {
  try {
    const prompt = `
      Act as a high-precision CCTV security analysis system. 
      Analyze the provided image and determine if any human is present. 
      
      Return your analysis as a JSON object with the following schema:
      {
        "isHumanDetected": boolean,
        "confidence": number, // 0 to 1
        "reasoning": string, // Brief explanation of why you reached this conclusion
        "objectsFound": string[], // List of notable objects (e.g., "cat", "car", "shadow", "human")
        "bounds": [
          {
            "box_2d": [yMin, xMin, yMax, xMax], // Normalized 0-1000
            "label": string
          }
        ]
      }
      
      Focus specifically on detecting humans. Ignore things that often cause false alarms like wind-blown trees, shadows, or small animals unless they resemble human forms.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: "image/jpeg" } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const result = JSON.parse(response.text || "{}");
    
    return {
      isHumanDetected: result.isHumanDetected ?? false,
      confidence: result.confidence ?? 0,
      reasoning: result.reasoning ?? "Detection failed.",
      objectsFound: result.objectsFound ?? [],
      bounds: result.bounds
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
}
