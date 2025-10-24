import { GoogleGenAI, Modality, GenerateContentResponse } from "@google/genai";
import { UploadedImage } from '../types';

// Fix: Per coding guidelines, the API key is assumed to be available from process.env.API_KEY.
// The fallback check and type casting are removed for compliance.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const fileToGenerativePart = (base64Data: string, mimeType: string) => {
  return {
    inlineData: {
      data: base64Data.split(',')[1],
      mimeType,
    },
  };
};

export const generateImages = async (
  baseImages: UploadedImage[],
  characterDesc: string,
  backgroundDesc: string,
  removeBackground: boolean
): Promise<string[]> => {
  try {
    const model = 'gemini-2.5-flash-image';
    const textPrompt = `As an expert digital artist, edit the provided image. 
    The character should be modified to fit this description: "${characterDesc}".
    The background and overall setting should be changed to: "${backgroundDesc}".
    ${removeBackground ? 'Crucially, remove the original background and replace it with a transparent one.' : ''}
    The final image should be a high-quality, visually stunning creation.`;
    
    const imageParts = baseImages.map(img => fileToGenerativePart(img.data, img.mimeType));
    const contents = {
        parts: [...imageParts, { text: textPrompt }],
    };
    
    // Fix: For image editing with `gemini-2.5-flash-image`, `responseModalities` must be an array with a single `Modality.IMAGE` element.
    const config = {
      responseModalities: [Modality.IMAGE],
    };

    const promises = Array(3).fill(0).map(() => 
      ai.models.generateContent({ model, contents, config })
    );

    const responses = await Promise.all(promises);

    const generatedImages: string[] = [];
    responses.forEach((response: GenerateContentResponse) => {
      if (response.candidates && response.candidates.length > 0) {
        response.candidates[0].content.parts.forEach(part => {
          if (part.inlineData) {
            const base64ImageBytes: string = part.inlineData.data;
            const mimeType = part.inlineData.mimeType;
            const imageUrl = `data:${mimeType};base64,${base64ImageBytes}`;
            generatedImages.push(imageUrl);
          }
        });
      }
    });
    
    if(generatedImages.length === 0) {
        throw new Error("The AI did not return any images. Try adjusting your prompt or using a different image.");
    }

    return generatedImages;
  } catch (error) {
    console.error("Error generating images:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate images: ${error.message}`);
    }
    throw new Error("An unknown error occurred during image generation.");
  }
};
