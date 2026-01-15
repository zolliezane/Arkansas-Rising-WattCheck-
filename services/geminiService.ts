
import { GoogleGenAI, Type } from "@google/genai";
import { Reading, Bill, RateStructure } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  // This is a fallback for development and will be replaced by the build environment.
  // In a real app, you'd want a more robust way to handle this.
  console.warn("API_KEY is not set. Using a placeholder. This will fail API calls.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

export const generateSavingsTips = async (
  readings: Reading[],
  bills: Bill[],
  rateStructure: RateStructure
): Promise<string> => {
  if (!API_KEY) {
    return Promise.resolve("API Key not configured. Please set up your environment.");
  }

  const model = "gemini-3-flash-preview";

  const prompt = `
    You are an expert energy efficiency advisor. Analyze the following electricity usage data and provide personalized, actionable tips for saving money on electricity bills.
    The user wants to identify potential issues, anomalies, and find ways to reduce their consumption.

    **User Data:**

    **1. Meter Readings (kWh Usage per period):**
    ${readings.slice(1).map(r => `- Date: ${r.date}, Usage: ${r.usage} kWh`).join('\n')}

    **2. Billed Information:**
    ${bills.map(b => `- Period: ${b.startDate} to ${b.endDate}, Billed Usage: ${b.billedKwh} kWh, Amount: $${b.amount.toFixed(2)}`).join('\n')}

    **3. Current Rate Structure:**
    - Type: ${rateStructure.type}
    ${rateStructure.type === 'tiered' && rateStructure.tiers ? `- Tiers: ${rateStructure.tiers.map(t => `Up to ${t.upToKwh} kWh at $${t.rate}/kWh`).join(', ')}` : ''}

    **Your Task:**
    Based on this data, provide a concise and helpful analysis. Your response should be in Markdown format and include the following sections:
    
    1.  **Anomaly Detection:** Point out any significant anomalies in the data. This could be unusual usage spikes, or major discrepancies between meter readings and billed usage. Be specific about dates and amounts.
    2.  **Usage Analysis:** Briefly comment on the user's overall usage trends. Is it increasing, decreasing, or seasonal?
    3.  **Personalized Savings Tips:** Provide 3-5 specific, actionable tips. Prioritize tips that would have the most impact based on their usage patterns and rate structure. For example, if they have high usage that pushes them into expensive tiers, suggest ways to stay in lower tiers.
    4.  **Efficiency Upgrades:** Suggest one or two types of appliance or home upgrades (e.g., insulation, smart thermostat) that could lead to long-term savings, based on their consumption level.

    Keep the tone encouraging and helpful. Start with a friendly greeting.
    `;

  try {
    const response = await ai.models.generateContent({
        model: model,
        contents: prompt
    });

    if (response.text) {
        return response.text;
    } else {
        return "Could not get a valid response from the AI. Please check your data and try again.";
    }
  } catch (error) {
    console.error("Gemini API call failed:", error);
    return "An error occurred while generating tips. Please try again later.";
  }
};

// Helper function to convert file to a base64 string and format for the API
const fileToGenerativePart = async (file: File) => {
    const base64EncodedDataPromise = new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
            if (reader.result) {
                resolve((reader.result as string).split(',')[1]);
            } else {
                reject(new Error("Failed to read file."));
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsDataURL(file);
    });
    
    const data = await base64EncodedDataPromise;
    return {
        inlineData: {
            data,
            mimeType: file.type,
        },
    };
};

export const readMeterFromImage = async (imageFile: File): Promise<string> => {
    if (!API_KEY) {
        throw new Error("API Key not configured.");
    }

    const model = 'gemini-3-flash-preview';
    const imagePart = await fileToGenerativePart(imageFile);
    const textPart = { text: "Analyze the provided image of an electric meter. Extract only the primary numerical reading displayed on the meter, including any visible decimal places. Ignore any other text or numbers like serial numbers, barcodes, or labels. Return the number as a single string with no extra text, formatting, or explanation." };

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [imagePart, textPart] },
        });
        
        const text = response.text?.trim();

        if (text && !isNaN(parseFloat(text))) {
            return text;
        } else {
            throw new Error("Could not extract a valid number from the image.");
        }

    } catch (error) {
        console.error("Gemini API call failed for meter reading:", error);
        throw new Error("Failed to read meter. The AI could not identify a number in the image.");
    }
};

export const readBillFromImage = async (imageFile: File): Promise<Omit<Bill, 'id' | 'fileName' | 'fileDataUrl'>> => {
    if (!API_KEY) {
        throw new Error("API Key not configured.");
    }

    const model = 'gemini-3-flash-preview';
    const imagePart = await fileToGenerativePart(imageFile);
    const textPart = { text: "Analyze the provided image of a utility bill. Extract the billing start date, billing end date, total kilowatt-hours (kWh) used, and the total amount due. Dates should be in 'YYYY-MM-DD' format. If a value cannot be found, return null for that key." };

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [imagePart, textPart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        startDate: { type: Type.STRING, description: 'The start date of the billing cycle in YYYY-MM-DD format.' },
                        endDate: { type: Type.STRING, description: 'The end date of the billing cycle in YYYY-MM-DD format.' },
                        billedKwh: { type: Type.NUMBER, description: 'The total energy consumption in kWh.' },
                        amount: { type: Type.NUMBER, description: 'The total amount due.' },
                    },
                    required: ['startDate', 'endDate', 'billedKwh', 'amount'],
                }
            }
        });
        
        const jsonText = response.text?.trim();
        if (!jsonText) {
            throw new Error("AI returned an empty response.");
        }
        
        const parsed = JSON.parse(jsonText);
        // Basic validation
        if (parsed && parsed.startDate && parsed.endDate && typeof parsed.billedKwh === 'number' && typeof parsed.amount === 'number') {
            return {
                startDate: parsed.startDate,
                endDate: parsed.endDate,
                billedKwh: parsed.billedKwh,
                amount: parsed.amount
            };
        } else {
             throw new Error("AI could not extract all required fields from the bill.");
        }

    } catch (error) {
        console.error("Gemini API call failed for bill reading:", error);
        if (error instanceof SyntaxError) {
             throw new Error("Failed to parse bill data from AI. The format was invalid.");
        }
        throw new Error("Failed to read bill. The AI could not identify the required information.");
    }
}


export const editImage = async (imageFile: File, prompt: string): Promise<string> => {
    if (!API_KEY) {
        throw new Error("API Key not configured.");
    }
    
    const model = 'gemini-2.5-flash-image';

    const imagePart = await fileToGenerativePart(imageFile);
    const textPart = { text: prompt };

    try {
        const response = await ai.models.generateContent({
            model: model,
            contents: { parts: [imagePart, textPart] },
        });

        // Find the image part in the response, which contains the edited image
        for (const part of response.candidates[0].content.parts) {
            if (part.inlineData) {
                const base64Data = part.inlineData.data;
                const mimeType = part.inlineData.mimeType;
                return `data:${mimeType};base64,${base64Data}`;
            }
        }
        
        throw new Error("No image found in the Gemini response.");

    } catch (error) {
        console.error("Gemini API call failed for image editing:", error);
        throw new Error("Failed to edit image. The model may not have been able to fulfill the request.");
    }
};
