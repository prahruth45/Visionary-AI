
import React from 'react';
import { AspectRatio, ImageSize, ModelType } from '../types';

interface SidebarProps {
  model: ModelType;
  setModel: (m: ModelType) => void;
  aspectRatio: AspectRatio;
  setAspectRatio: (ar: AspectRatio) => void;
  imageSize: ImageSize;
  setImageSize: (s: ImageSize) => void;
  disabled: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  model,
  setModel,
  aspectRatio,
  setAspectRatio,
  imageSize,
  setImageSize,
  disabled
}) => {
  const aspectRatios: AspectRatio[] = ["1:1", "3:4", "4:3", "9:16", "16:9"];
  const imageSizes: ImageSize[] = ["1K", "2K", "4K"];

  return (
    <aside className="w-full lg:w-80 space-y-8 lg:h-full lg:overflow-y-auto">
      {/* Model Selection */}
      <div className="space-y-4">
        <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Model</label>
        <div className="grid grid-cols-1 gap-2">
          <button
            onClick={() => setModel("gemini-2.5-flash-image")}
            disabled={disabled}
            className={`p-4 rounded-xl text-left border transition-all ${
              model === "gemini-2.5-flash-image"
                ? "border-blue-500 bg-blue-500/10 text-white"
                : "border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600"
            }`}
          >
            <div className="font-bold">Gemini Flash</div>
            <div className="text-xs opacity-70">Balanced speed & quality</div>
          </button>
          <button
            onClick={() => setModel("gemini-3-pro-image-preview")}
            disabled={disabled}
            className={`p-4 rounded-xl text-left border transition-all ${
              model === "gemini-3-pro-image-preview"
                ? "border-purple-500 bg-purple-500/10 text-white"
                : "border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600"
            }`}
          >
            <div className="font-bold">Gemini Pro</div>
            <div className="text-xs opacity-70">Ultra-high resolution & detail</div>
          </button>
        </div>
      </div>

      {/* Aspect Ratio */}
      <div className="space-y-4">
        <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Aspect Ratio</label>
        <div className="grid grid-cols-3 gap-2">
          {aspectRatios.map((ratio) => (
            <button
              key={ratio}
              onClick={() => setAspectRatio(ratio)}
              disabled={disabled}
              className={`py-2 px-3 rounded-lg text-sm border transition-all ${
                aspectRatio === ratio
                  ? "border-blue-500 bg-blue-500/20 text-white"
                  : "border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600"
              }`}
            >
              {ratio}
            </button>
          ))}
        </div>
      </div>

      {/* Image Size (Conditional) */}
      {model === "gemini-3-pro-image-preview" && (
        <div className="space-y-4 animate-in fade-in duration-300">
          <label className="text-sm font-semibold text-slate-400 uppercase tracking-wider">Resolution</label>
          <div className="flex flex-wrap gap-2">
            {imageSizes.map((size) => (
              <button
                key={size}
                onClick={() => setImageSize(size)}
                disabled={disabled}
                className={`py-2 px-4 rounded-lg text-sm border transition-all ${
                  imageSize === size
                    ? "border-purple-500 bg-purple-500/20 text-white"
                    : "border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600"
                }`}
              >
                {size}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-500 leading-tight">
            Higher resolutions provide more clarity but may take longer to generate.
          </p>
        </div>
      )}

      {/* Tips */}
      <div className="p-4 rounded-xl bg-slate-800/30 border border-slate-700/50 space-y-2">
        <h4 className="text-xs font-bold text-slate-300 flex items-center gap-2">
          <i className="fa-solid fa-lightbulb text-yellow-500"></i> Prompt Tip
        </h4>
        <p className="text-xs text-slate-400 leading-relaxed italic">
          "A futuristic cityscape at sunset, cinematic lighting, 8k resolution, highly detailed, cyberpunk aesthetic"
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
