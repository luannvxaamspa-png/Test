
export enum ImageQuality {
  Standard = 'Standard',
  TwoK = '2K',
  FourK = '4K',
}

export type UploadedImage = {
  data: string;
  mimeType: string;
  name: string;
};

export type AspectRatio = '1:1' | '16:9' | '9:16' | '4:3' | '3:4';

export type HistoryEntry = {
  id: string;
  timestamp: number;
  uploadedImages: UploadedImage[];
  characterDescription: string;
  backgroundSetting: string;
  removeBackground: boolean;
  generatedImages: string[];
};
