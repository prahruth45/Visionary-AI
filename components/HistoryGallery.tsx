
import React from 'react';
import { GeneratedImage } from '../types';

interface HistoryGalleryProps {
  history: GeneratedImage[];
  onSelect: (img: GeneratedImage) => void;
}

const HistoryGallery: React.FC<HistoryGalleryProps> = ({ history, onSelect }) => {
  if (history.length === 0) return null;

  return (
    <div className="mt-12 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-slate-200">Recent Generations</h2>
        <span className="text-xs text-slate-500">{history.length} items</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {history.map((item) => (
          <button
            key={item.id}
            onClick={() => onSelect(item)}
            className="group relative aspect-square rounded-xl overflow-hidden border border-slate-700 hover:border-blue-500 transition-all bg-slate-800"
          >
            <img
              src={item.url}
              alt={item.prompt}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-2 flex items-end">
              <p className="text-[10px] text-white line-clamp-2 text-left">{item.prompt}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default HistoryGallery;
