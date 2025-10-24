
import React from 'react';
import { ImageQuality, UploadedImage, AspectRatio } from '../types';
import { QUALITY_OPTIONS, ASPECT_RATIO_OPTIONS } from '../constants';
import { ToggleSwitch } from './ToggleSwitch';
import { UploadIcon, TrashIcon, RestartIcon } from './icons';

interface ControlsPanelProps {
  uploadedImages: UploadedImage[];
  setUploadedImages: (images: UploadedImage[]) => void;
  removeBackground: boolean;
  setRemoveBackground: (value: boolean) => void;
  characterDescription: string;
  setCharacterDescription: (value: string) => void;
  backgroundSetting: string;
  setBackgroundSetting: (value: string) => void;
  imageQuality: ImageQuality;
  setImageQuality: (value: ImageQuality) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (value: AspectRatio) => void;
  onGenerate: () => void;
  onRestart: () => void;
  isLoading: boolean;
}

const ImageUploader: React.FC<{
  uploadedImages: UploadedImage[];
  setUploadedImages: (images: UploadedImage[]) => void;
}> = ({ uploadedImages, setUploadedImages }) => {
  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newImagesPromises = Array.from(files).map((file: File) => {
        return new Promise<UploadedImage>((resolve, reject) => {
          const reader = new FileReader();
          
          reader.onload = (e) => {
            if (typeof e.target?.result !== 'string') {
              return reject(new Error('FileReader did not return a string.'));
            }
            
            const img = new Image();
            img.onload = () => {
              const canvas = document.createElement('canvas');
              const ctx = canvas.getContext('2d');
              if (!ctx) {
                return reject(new Error('Could not get canvas context'));
              }

              // Calculate centered square crop dimensions
              const size = Math.min(img.width, img.height);
              canvas.width = size;
              canvas.height = size;
              const x = (img.width - size) / 2;
              const y = (img.height - size) / 2;

              // Draw cropped image onto canvas
              ctx.drawImage(img, x, y, size, size, 0, 0, size, size);

              // Get the cropped image as a data URL
              const mimeType = file.type.startsWith('image/') ? file.type : 'image/jpeg';
              const croppedImageDataUrl = canvas.toDataURL(mimeType, 0.95);

              resolve({
                data: croppedImageDataUrl,
                mimeType: mimeType,
                name: file.name,
              });
            };
            img.onerror = (err) => reject(new Error(`Image failed to load: ${err}`));
            img.src = e.target.result;
          };
          
          reader.onerror = () => reject(new Error('FileReader failed to read file.'));
          reader.readAsDataURL(file);
        });
      });

      Promise.all(newImagesPromises).then(newImages => {
        setUploadedImages([...uploadedImages, ...newImages]);
      }).catch(error => {
        console.error("Error processing and cropping images:", error);
        // Optionally, inform the user about the error
      });
      event.target.value = ''; // Allow re-uploading the same file
    }
  };

  const removeImage = (indexToRemove: number) => {
    setUploadedImages(uploadedImages.filter((_, index) => index !== indexToRemove));
  };

  return (
    <div className="mt-2">
      <label htmlFor="file-upload" className="block text-sm font-medium text-slate-300 mb-2">Upload Images</label>
      <div className="grid grid-cols-3 gap-2">
        {uploadedImages.map((image, index) => (
          <div key={`${image.name}-${index}`} className="relative group aspect-square border-2 border-slate-700 rounded-lg flex items-center justify-center overflow-hidden">
            <img src={image.data} alt={`Upload preview ${index + 1}`} className="max-h-full max-w-full object-contain" />
            <div className="absolute inset-0 bg-black/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <button
                onClick={() => removeImage(index)}
                className="bg-red-500/80 hover:bg-red-500 text-white rounded-full p-2 transition-colors"
                aria-label="Remove image"
              >
                <TrashIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
         <label htmlFor="file-upload" className="cursor-pointer aspect-square bg-slate-800/50 border-2 border-dashed border-slate-600 hover:border-blue-500 rounded-lg flex flex-col items-center justify-center transition-colors text-center p-2">
          <UploadIcon className="w-6 h-6 text-slate-400"/>
          <span className="mt-1 text-xs text-slate-400">Click to upload</span>
          <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={handleFileChange} multiple />
        </label>
      </div>
    </div>
  );
};


export const ControlsPanel: React.FC<ControlsPanelProps> = (props) => {
  const {
    uploadedImages, setUploadedImages,
    removeBackground, setRemoveBackground,
    characterDescription, setCharacterDescription,
    backgroundSetting, setBackgroundSetting,
    imageQuality, setImageQuality,
    aspectRatio, setAspectRatio,
    onGenerate, onRestart, isLoading
  } = props;

  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg flex flex-col">
      <h2 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">Image Creator Controls</h2>
      
      <div className="flex-grow overflow-y-auto pr-2 my-6 space-y-6">
        <ImageUploader uploadedImages={uploadedImages} setUploadedImages={setUploadedImages} />

        <div>
          <label htmlFor="character-desc" className="block text-sm font-medium text-slate-300 mb-2">Character Description</label>
          <textarea
            id="character-desc"
            rows={3}
            value={characterDescription}
            onChange={(e) => setCharacterDescription(e.target.value)}
            placeholder="e.g., A wise old wizard with a glowing staff"
            className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>

        <div>
          <label htmlFor="background-setting" className="block text-sm font-medium text-slate-300 mb-2">Background & Setting</label>
          <textarea
            id="background-setting"
            rows={3}
            value={backgroundSetting}
            onChange={(e) => setBackgroundSetting(e.target.value)}
            placeholder="e.g., A mystical forest at twilight"
            className="w-full bg-slate-900 border border-slate-700 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>

        <ToggleSwitch label="Remove Background" enabled={removeBackground} onChange={setRemoveBackground} />

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Output Quality</label>
          <div className="grid grid-cols-3 gap-2">
            {QUALITY_OPTIONS.map((quality) => (
              <button
                key={quality}
                onClick={() => setImageQuality(quality)}
                className={`px-4 py-2 text-sm rounded-md transition-all duration-200 ${
                  imageQuality === quality
                    ? 'bg-blue-600 text-white font-semibold shadow-md'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                }`}
              >
                {quality}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">Note: Quality setting is for UI demonstration purposes.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-300 mb-2">Aspect Ratio</label>
          <div className="grid grid-cols-5 gap-2">
            {ASPECT_RATIO_OPTIONS.map((ratio) => (
              <button
                key={ratio}
                onClick={() => setAspectRatio(ratio)}
                className={`px-2 py-2 text-sm rounded-md transition-all duration-200 ${
                  aspectRatio === ratio
                    ? 'bg-blue-600 text-white font-semibold shadow-md'
                    : 'bg-slate-700 hover:bg-slate-600 text-slate-300'
                }`}
              >
                {ratio}
              </button>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-2">Note: Aspect Ratio setting is for UI demonstration purposes.</p>
        </div>
      </div>

      <div className="space-y-3">
        <button
          onClick={onGenerate}
          disabled={isLoading || uploadedImages.length === 0}
          className="w-full text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-purple-500 disabled:bg-gradient-to-r disabled:from-slate-600 disabled:to-slate-700"
        >
          {isLoading ? 'Generating...' : 'Generate'}
        </button>
        <button
          onClick={onRestart}
          disabled={isLoading}
          className="w-full flex items-center justify-center space-x-2 text-slate-300 font-semibold py-3 px-4 rounded-lg transition-colors duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed bg-slate-700 hover:bg-slate-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-slate-500"
        >
          <RestartIcon className="w-5 h-5" />
          <span>Restart</span>
        </button>
      </div>
    </div>
  );
};
