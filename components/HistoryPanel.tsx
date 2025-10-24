
import React from 'react';
import { HistoryEntry } from '../types';
import { TrashIcon, RestartIcon } from './icons';

interface HistoryPanelProps {
  history: HistoryEntry[];
  onLoad: (entry: HistoryEntry) => void;
  onDelete: (id: string) => void;
  onClear: () => void;
}

export const HistoryPanel: React.FC<HistoryPanelProps> = ({ history, onLoad, onDelete, onClear }) => {
  if (history.length === 0) {
    return null;
  }

  return (
    <div className="bg-slate-800 p-6 rounded-xl shadow-lg mt-8">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-200">History</h3>
        {history.length > 0 && (
          <button
            onClick={onClear}
            className="text-sm text-slate-400 hover:text-red-400 transition-colors flex items-center gap-1"
            aria-label="Clear all history"
          >
            <TrashIcon className="w-4 h-4" />
            Clear All
          </button>
        )}
      </div>
      <ul className="space-y-3 max-h-56 overflow-y-auto pr-2">
        {history.map((entry) => (
          <li key={entry.id} className="bg-slate-900/50 p-3 rounded-lg flex items-center justify-between gap-3 group hover:bg-slate-700/50 transition-colors">
            <div className="flex items-center gap-3 overflow-hidden">
              <img
                src={entry.generatedImages[0] || entry.uploadedImages[0]?.data}
                alt="History thumbnail"
                className="w-12 h-12 object-cover rounded-md flex-shrink-0 bg-slate-700"
              />
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-slate-300 truncate">
                  {entry.characterDescription || entry.backgroundSetting || 'Untitled Creation'}
                </p>
                <p className="text-xs text-slate-500">
                  {new Date(entry.timestamp).toLocaleString()}
                </p>
              </div>
            </div>
            <div className="flex-shrink-0 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onLoad(entry)}
                aria-label="Load this creation"
                title="Load"
                className="p-2 rounded-full text-slate-400 hover:bg-slate-600 hover:text-white transition-colors"
              >
                <RestartIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => onDelete(entry.id)}
                aria-label="Delete this creation"
                title="Delete"
                className="p-2 rounded-full text-slate-400 hover:bg-red-500 hover:text-white transition-colors"
              >
                <TrashIcon className="w-5 h-5" />
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
};
