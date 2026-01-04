
import { GoogleGenAI } from "@google/genai";

export async function enhanceDocumentImage(base64Image: string, mimeType: string): Promise<string> {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable not set");
  }

  const ai = new GoogleGenAI({ apiKey });

  const imagePart = {
    inlineData: {
      data: base64Image,
      mimeType: mimeType,
    },
  };

  const textPart = {
    text: "Enhance this document image to look like a clean, high-contrast, black-and-white scan. Please crop it to the document's edges, correct any perspective distortion, and remove shadows. Return only the processed image.",
  };
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image', // Correct model for image editing
    contents: { parts: [imagePart, textPart] },
  });

  // Iterate through parts to find the image data, as per best practices.
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return part.inlineData.data;
    }
  }
  
  throw new Error("Failed to enhance image with AI. No image data returned.");
}
