
import { GoogleGenAI, Type } from "@google/genai";
import { AnalyzeResult, MealPlanDay, UserProfile } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const SYSTEM_INSTRUCTION = `You are a professional nutritionist specializing in traditional Myanmar (Burmese) cuisine. 
You are proficient in both English and Myanmar languages.
ALWAYS provide responses in both languages. 
When analyzing food, identify specific Burmese ingredients (e.g., ngapi, laphet).
For non-food images, provide a friendly warning in both languages.
IMPORTANT: Return ONLY raw JSON. Do not include markdown formatting or backticks.`;

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    isFood: { type: Type.BOOLEAN, description: "True if food is present." },
    message: { type: Type.STRING, description: "English status message." },
    myanmarMessage: { type: Type.STRING, description: "Myanmar (Burmese) status message." },
    mealName: { type: Type.STRING, description: "English name of the meal." },
    myanmarMealName: { type: Type.STRING, description: "Myanmar name of the meal." },
    totalCalories: { type: Type.NUMBER },
    items: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "English item name." },
          myanmarName: { type: Type.STRING, description: "Myanmar item name." },
          calories: { type: Type.NUMBER },
          portionSize: { type: Type.STRING },
          cookingMethod: { type: Type.STRING },
          macros: {
            type: Type.OBJECT,
            properties: {
              protein: { type: Type.NUMBER },
              carbs: { type: Type.NUMBER },
              fat: { type: Type.NUMBER }
            },
            required: ["protein", "carbs", "fat"]
          }
        },
        required: ["name", "myanmarName", "calories", "portionSize", "cookingMethod", "macros"]
      }
    }
  },
  required: ["isFood", "message", "myanmarMessage"]
};

/**
 * Helper to safely extract JSON from potentially markdown-wrapped model output
 */
const safeParseJson = (text: string) => {
  try {
    const cleaned = text.replace(/```json\n?|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch (e) {
    console.error("Failed to parse AI response:", text);
    throw new Error("Invalid response format from AI");
  }
};

export const analyzeMealImage = async (base64Image: string): Promise<AnalyzeResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [
          { inlineData: { data: base64Image, mimeType: 'image/jpeg' } },
          { text: "Analyze this image for food. Provide bilingual English and Myanmar names/descriptions. Return pure JSON." }
        ]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA
      }
    });
    return safeParseJson(response.text || '{}');
  } catch (error) {
    console.error("Vision Analysis Error:", error);
    throw error;
  }
};

export const analyzeMealText = async (text: string): Promise<AnalyzeResult> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [{ text: `Estimate nutrition for: "${text}". Provide results in English and Myanmar. Return pure JSON.` }]
      },
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA
      }
    });
    return safeParseJson(response.text || '{}');
  } catch (error) {
    console.error("Text Analysis Error:", error);
    throw error;
  }
};

export const generateMealPlan = async (profile: UserProfile): Promise<MealPlanDay> => {
  const prompt = `Create a 1-day meal plan with Myanmar dishes for a ${profile.age}yo, goal: ${profile.goal}, target: ${profile.dailyCalorieTarget} kcal. Provide bilingual names for each meal. Return pure JSON.`;
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: { parts: [{ text: prompt }] },
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          breakfast: { type: Type.STRING },
          myanmarBreakfast: { type: Type.STRING },
          lunch: { type: Type.STRING },
          myanmarLunch: { type: Type.STRING },
          dinner: { type: Type.STRING },
          myanmarDinner: { type: Type.STRING },
          snacks: { type: Type.STRING },
          myanmarSnacks: { type: Type.STRING },
          calorieTargets: {
            type: Type.OBJECT,
            properties: {
              breakfast: { type: Type.NUMBER },
              lunch: { type: Type.NUMBER },
              dinner: { type: Type.NUMBER },
              snacks: { type: Type.NUMBER }
            },
            required: ["breakfast", "lunch", "dinner", "snacks"]
          }
        },
        required: ["breakfast", "myanmarBreakfast", "lunch", "myanmarLunch", "dinner", "myanmarDinner", "snacks", "myanmarSnacks", "calorieTargets"]
      }
    }
  });
  return safeParseJson(response.text || '{}');
};
