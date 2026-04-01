import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AIAnalysisResult {
  consistencyScore: number;
  fraudRiskScore: number;
  damageRegions: string[];
  predictedAmount: number;
  explanation: string;
}

export async function analyzeClaim(
  description: string,
  firText: string | null,
  images: string[] // base64 strings
): Promise<AIAnalysisResult> {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this vehicle insurance claim.
    Accident Description: ${description}
    FIR Text: ${firText || "Not provided"}
    
    Tasks:
    1. Check consistency between the description and FIR (if provided).
    2. Analyze the provided images for vehicle damage.
    3. Detect potential fraud (e.g., pre-existing damage, image manipulation).
    4. Predict a reasonable claim amount in INR.
    5. Identify damage regions (e.g., "Front Bumper", "Left Headlight").
    
    Return the analysis in JSON format.
  `;

  const imageParts = images.map(img => ({
    inlineData: {
      data: img.split(',')[1] || img,
      mimeType: "image/jpeg"
    }
  }));

  const response = await ai.models.generateContent({
    model,
    contents: {
      parts: [
        { text: prompt },
        ...imageParts
      ]
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          consistencyScore: { type: Type.NUMBER, description: "Consistency score from 0-100" },
          fraudRiskScore: { type: Type.NUMBER, description: "Fraud risk score from 0-100" },
          damageRegions: { type: Type.ARRAY, items: { type: Type.STRING } },
          predictedAmount: { type: Type.NUMBER, description: "Predicted claim amount in INR" },
          explanation: { type: Type.STRING, description: "Brief explanation of the findings" }
        },
        required: ["consistencyScore", "fraudRiskScore", "damageRegions", "predictedAmount", "explanation"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as AIAnalysisResult;
  } catch (e) {
    console.error("Failed to parse AI response", e);
    throw new Error("AI Analysis failed");
  }
}
