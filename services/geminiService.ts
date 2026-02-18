
import { GoogleGenAI } from "@google/genai";
import { AspectRatio, ImageSize, ModelType } from "../types";

export const generateImage = async (
  prompt: string,
  model: ModelType,
  aspectRatio: AspectRatio,
  imageSize: ImageSize
): Promise<string> => {
  try {
    // Re-instantiate to ensure latest API key if changed via dialog (especially for Pro model)
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const config: any = {
      imageConfig: {
        aspectRatio: aspectRatio,
      },
    };

    // Image size only applies to Pro model
    if (model === "gemini-3-pro-image-preview") {
      config.imageConfig.imageSize = imageSize;
    }

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [{ text: prompt }],
      },
      config: config,
    });

    if (!response.candidates || response.candidates.length === 0) {
      throw new Error("No image was generated. Please try a different prompt.");
    }

    const candidate = response.candidates[0];
    if (!candidate.content || !candidate.content.parts) {
      throw new Error("Response structure unexpected.");
    }

    let imageUrl = "";
    for (const part of candidate.content.parts) {
      if (part.inlineData) {
        imageUrl = `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) {
      throw new Error("Generated content did not contain image data.");
    }

    return imageUrl;
  } catch (error: any) {
    console.error("Image generation error:", error);
    
    // Handle specific Pro model key selection error
    if (error.message?.includes("Requested entity was not found")) {
      throw new Error("API_KEY_RESET_REQUIRED");
    }
    
    throw new Error(error.message || "An unexpected error occurred during generation.");
  }
};
