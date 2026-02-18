
export type AspectRatio = "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
export type ImageSize = "1K" | "2K" | "4K";
export type ModelType = "gemini-2.5-flash-image" | "gemini-3-pro-image-preview";

export interface GeneratedImage {
  id: string;
  url: string;
  prompt: string;
  timestamp: number;
  config: {
    model: ModelType;
    aspectRatio: AspectRatio;
    imageSize?: ImageSize;
  };
}

export interface AppState {
  prompt: string;
  model: ModelType;
  aspectRatio: AspectRatio;
  imageSize: ImageSize;
  loading: boolean;
  history: GeneratedImage[];
  currentImage: GeneratedImage | null;
  error: string | null;
}
