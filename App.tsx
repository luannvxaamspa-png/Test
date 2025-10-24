
import React, { useState, useCallback, useEffect } from 'react';
import { ControlsPanel } from './components/ControlsPanel';
import { ResultsPanel } from './components/ResultsPanel';
import { HistoryPanel } from './components/HistoryPanel';
import { generateImages } from './services/geminiService';
import { ImageQuality, UploadedImage, AspectRatio, HistoryEntry } from './types';

function App() {
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [removeBackground, setRemoveBackground] = useState<boolean>(false);
  const [characterDescription, setCharacterDescription] = useState<string>('');
  const [backgroundSetting, setBackgroundSetting] = useState<string>('');
  const [imageQuality, setImageQuality] = useState<ImageQuality>(ImageQuality.Standard);
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>('1:1');
  const [generatedImages, setGeneratedImages] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const storedHistory = localStorage.getItem('imageCreatorHistory');
      if (storedHistory) {
        setHistory(JSON.parse(storedHistory));
      }
    } catch (error) {
      console.error('Failed to load history from localStorage:', error);
    }
  }, []);

  const handleGenerate = useCallback(async () => {
    if (uploadedImages.length === 0) {
      setError('Please upload at least one image first.');
      return;
    }
    if (!characterDescription.trim() && !backgroundSetting.trim()) {
      setError('Please provide a character description or a background setting.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImages([]);

    try {
      const images = await generateImages(
        uploadedImages,
        characterDescription,
        backgroundSetting,
        removeBackground
      );
      setGeneratedImages(images);

      const newEntry: HistoryEntry = {
        id: `history-${Date.now()}`,
        timestamp: Date.now(),
        uploadedImages,
        characterDescription,
        backgroundSetting,
        removeBackground,
        generatedImages: images,
      };

      setHistory(prevHistory => {
        const updatedHistory = [newEntry, ...prevHistory].slice(0, 20);
        try {
          localStorage.setItem('imageCreatorHistory', JSON.stringify(updatedHistory));
        } catch (error) {
          console.error('Failed to save history to localStorage:', error);
        }
        return updatedHistory;
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [uploadedImages, characterDescription, backgroundSetting, removeBackground]);

  const handleRestart = useCallback(() => {
    setUploadedImages([]);
    setRemoveBackground(false);
    setCharacterDescription('');
    setBackgroundSetting('');
    setImageQuality(ImageQuality.Standard);
    setAspectRatio('1:1');
    setGeneratedImages([]);
    setIsLoading(false);
    setError(null);
  }, []);
  
  const handleLoadFromHistory = useCallback((entry: HistoryEntry) => {
    setUploadedImages(entry.uploadedImages);
    setRemoveBackground(entry.removeBackground);
    setCharacterDescription(entry.characterDescription);
    setBackgroundSetting(entry.backgroundSetting);
    setImageQuality(ImageQuality.Standard);
    setAspectRatio('1:1');
    setGeneratedImages(entry.generatedImages);
    setError(null);
    setIsLoading(false);
  }, []);

  const handleDeleteFromHistory = useCallback((id: string) => {
    setHistory(prevHistory => {
      const updatedHistory = prevHistory.filter(entry => entry.id !== id);
      try {
        localStorage.setItem('imageCreatorHistory', JSON.stringify(updatedHistory));
      } catch (error) {
        console.error('Failed to update history in localStorage:', error);
      }
      return updatedHistory;
    });
  }, []);

  const handleClearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem('imageCreatorHistory');
    } catch (error) {
      console.error('Failed to clear history in localStorage:', error);
    }
  }, []);


  return (
    <main className="min-h-screen bg-slate-900 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-500">
            AI Image Creator
          </h1>
          <p className="mt-2 text-slate-400">Powered by Gemini Nano Banana</p>
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8" style={{height: 'calc(100vh - 12rem)'}}>
          <div className="overflow-y-auto">
            <ControlsPanel
              uploadedImages={uploadedImages}
              setUploadedImages={setUploadedImages}
              removeBackground={removeBackground}
              setRemoveBackground={setRemoveBackground}
              characterDescription={characterDescription}
              setCharacterDescription={setCharacterDescription}
              backgroundSetting={backgroundSetting}
              setBackgroundSetting={setBackgroundSetting}
              imageQuality={imageQuality}
              setImageQuality={setImageQuality}
              aspectRatio={aspectRatio}
              setAspectRatio={setAspectRatio}
              onGenerate={handleGenerate}
              onRestart={handleRestart}
              isLoading={isLoading}
            />
            <HistoryPanel
              history={history}
              onLoad={handleLoadFromHistory}
              onDelete={handleDeleteFromHistory}
              onClear={handleClearHistory}
            />
          </div>
          <ResultsPanel
            generatedImages={generatedImages}
            isLoading={isLoading}
            error={error}
          />
        </div>
      </div>
    </main>
  );
}

export default App;
