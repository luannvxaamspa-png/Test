import React, { useState } from 'react';
import { DownloadIcon, ViewIcon } from './icons';

interface ResultsPanelProps {
  generatedImages: string[];
  isLoading: boolean;
  error: string | null;
}

const LoadingSkeleton: React.FC = () => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
    {Array(3).fill(0).map((_, i) => (
      <div key={i} className="aspect-square bg-slate-700/50 rounded-lg animate-pulse"></div>
    ))}
  </div>
);

const Placeholder: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-slate-500 text-center border-2 border-dashed border-slate-700 rounded-xl p-8">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      <h3 className="text-xl font-semibold text-slate-400">Your creations will appear here</h3>
      <p className="mt-2 max-w-sm">Upload an image and provide some details in the panel on the left to get started.</p>
    </div>
);


export const ResultsPanel: React.FC<ResultsPanelProps> = ({ generatedImages, isLoading, error }) => {
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const handleDownloadAll = () => {
    generatedImages.forEach((imgDataUrl, index) => {
      const link = document.createElement('a');
      link.href = imgDataUrl;
      link.download = `image-creator-${Date.now()}-${index + 1}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    });
  };

  const hasResults = generatedImages.length > 0;

  return (
    <div className="bg-slate-800/50 p-6 rounded-xl shadow-lg flex flex-col h-full">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-slate-200">Results</h2>
        {hasResults && !isLoading && (
          <button
            onClick={handleDownloadAll}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
          >
            <DownloadIcon />
            <span>Download All</span>
          </button>
        )}
      </div>
      <div className="flex-grow bg-slate-900/50 p-4 rounded-lg overflow-y-auto">
        {isLoading && <LoadingSkeleton />}
        {error && !isLoading && (
          <div className="flex items-center justify-center h-full text-center text-red-400">
            <div className="bg-red-500/10 p-4 rounded-lg">
                <p className="font-semibold">An Error Occurred</p>
                <p className="text-sm">{error}</p>
            </div>
          </div>
        )}
        {!isLoading && !error && hasResults && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {generatedImages.map((image, index) => (
              <div key={index} className="aspect-square rounded-lg overflow-hidden group relative">
                <img src={image} alt={`Generated result ${index + 1}`} className="w-full h-full object-cover" />
                 <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-4">
                   <button 
                     onClick={() => setViewingImage(image)} 
                     className="text-white p-3 bg-slate-700/50 rounded-full hover:bg-slate-600/50 transition-colors"
                     aria-label="View image"
                   >
                     <ViewIcon className="w-6 h-6" />
                   </button>
                   <a 
                     href={image} 
                     download={`image-creator-${Date.now()}-${index + 1}.png`} 
                     className="text-white p-3 bg-slate-700/50 rounded-full hover:bg-slate-600/50 transition-colors"
                     aria-label="Download image"
                   >
                     <DownloadIcon className="w-6 h-6" />
                   </a>
                </div>
              </div>
            ))}
          </div>
        )}
        {!isLoading && !error && !hasResults && <Placeholder />}
      </div>
      
      {viewingImage && (
        <div
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
          onClick={() => setViewingImage(null)}
          aria-modal="true"
          role="dialog"
        >
          <div
            className="relative max-w-4xl max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <img src={viewingImage} alt="Generated result in full view" className="w-auto h-auto max-w-full max-h-full object-contain rounded-lg shadow-2xl" />
            <button
              onClick={() => setViewingImage(null)}
              className="absolute -top-2 -right-2 bg-slate-700 hover:bg-slate-600 text-white rounded-full p-2 transition-colors focus:outline-none focus:ring-2 focus:ring-white"
              aria-label="Close image viewer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};