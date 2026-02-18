
import React, { useState, useCallback, useEffect } from 'react';
import { generateImage } from './services/geminiService';
import { AspectRatio, ImageSize, ModelType, GeneratedImage } from './types';
import Sidebar from './components/Sidebar';
import HistoryGallery from './components/HistoryGallery';

// Define the AIStudio interface to match the environment's expected type
interface AIStudio {
  hasSelectedApiKey: () => Promise<boolean>;
  openSelectKey: () => Promise<void>;
}

declare global {
  interface Window {
    // Adding 'readonly' and using 'AIStudio' type to match external global declarations and avoid conflicts
    readonly aistudio: AIStudio;
  }
}

const App: React.FC = () => {
  const [prompt, setPrompt] = useState("");
  const [model, setModel] = useState<ModelType>("gemini-2.5-flash-image");
  const [aspectRatio, setAspectRatio] = useState<AspectRatio>("1:1");
  const [imageSize, setImageSize] = useState<ImageSize>("1K");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<GeneratedImage[]>([]);
  const [currentImage, setCurrentImage] = useState<GeneratedImage | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handlePromptChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPrompt(e.target.value);
  };

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError("Please enter a prompt first.");
      return;
    }

    setError(null);
    setLoading(true);

    try {
      // Check for Pro model requirements
      if (model === "gemini-3-pro-image-preview") {
        const hasKey = await window.aistudio.hasSelectedApiKey();
        if (!hasKey) {
          await window.aistudio.openSelectKey();
          // Assume success and proceed as per instructions
        }
      }

      const imageUrl = await generateImage(prompt, model, aspectRatio, imageSize);
      
      const newImage: GeneratedImage = {
        id: Math.random().toString(36).substring(7),
        url: imageUrl,
        prompt: prompt,
        timestamp: Date.now(),
        config: { model, aspectRatio, imageSize },
      };

      setCurrentImage(newImage);
      setHistory(prev => [newImage, ...prev]);
      
      // Clear prompt if successful to encourage new creations
      // setPrompt(""); 
    } catch (err: any) {
      if (err.message === "API_KEY_RESET_REQUIRED") {
        setError("Gemini Pro requires a valid paid API key. Please select one.");
        await window.aistudio.openSelectKey();
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const downloadImage = () => {
    if (!currentImage) return;
    const link = document.createElement('a');
    link.href = currentImage.url;
    link.download = `visionary-ai-${currentImage.id}.png`;
    link.click();
  };

  const shareImage = async () => {
    if (!currentImage) return;
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Check out this AI-generated image!',
          text: currentImage.prompt,
          url: currentImage.url
        });
      } else {
        await navigator.clipboard.writeText(currentImage.url);
        alert("Image URL copied to clipboard!");
      }
    } catch (e) {
      console.error("Sharing failed", e);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200">
      {/* Navigation Header */}
      <header className="sticky top-0 z-50 glass border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
            <i className="fa-solid fa-wand-sparkles text-white text-xl"></i>
          </div>
          <h1 className="text-xl font-bold gradient-text hidden sm:block">Visionary AI</h1>
        </div>
        
        <div className="flex items-center gap-4">
          <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" className="text-xs text-slate-400 hover:text-white transition-colors underline decoration-slate-600">
            Billing Docs
          </a>
          <div className="w-px h-4 bg-slate-700 mx-2"></div>
          <div className="flex gap-2">
            <i className="fa-brands fa-github text-xl hover:text-white cursor-pointer transition-colors"></i>
            <i className="fa-brands fa-discord text-xl hover:text-white cursor-pointer transition-colors"></i>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 lg:px-8">
        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* Main Content Area */}
          <div className="flex-1 space-y-8 order-2 lg:order-1">
            
            {/* Input Section */}
            <div className="glass rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl rounded-full"></div>
              
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <i className="fa-solid fa-comment-dots text-blue-400"></i>
                  <label className="text-sm font-semibold text-slate-400 uppercase tracking-widest">Describe your vision</label>
                </div>
                
                <div className="relative">
                  <textarea
                    value={prompt}
                    onChange={handlePromptChange}
                    placeholder="E.g. A serene mountain landscape with a crystal clear lake reflecting the morning sun, digital art style..."
                    className="w-full h-32 bg-slate-900/50 border border-slate-700 rounded-2xl p-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500/50 focus:border-blue-500/50 transition-all resize-none"
                    disabled={loading}
                  />
                  <div className="absolute bottom-3 right-3 flex items-center gap-2">
                    <button
                      onClick={() => setPrompt("")}
                      className="p-2 text-slate-500 hover:text-white transition-colors"
                      title="Clear prompt"
                    >
                      <i className="fa-solid fa-trash-can"></i>
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-500/10 border border-red-500/50 rounded-xl text-red-400 text-sm flex items-center gap-2">
                    <i className="fa-solid fa-circle-exclamation"></i>
                    {error}
                  </div>
                )}

                <button
                  onClick={handleGenerate}
                  disabled={loading}
                  className={`w-full py-4 rounded-2xl font-bold text-white shadow-xl shadow-blue-500/10 flex items-center justify-center gap-3 transition-all transform active:scale-[0.98] ${
                    loading 
                      ? "bg-slate-700 cursor-not-allowed" 
                      : "bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500"
                  }`}
                >
                  {loading ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      Generating your masterpiece...
                    </>
                  ) : (
                    <>
                      <i className="fa-solid fa-bolt"></i>
                      Generate Image
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Result Display */}
            <div className="relative group">
              {loading && !currentImage && (
                <div className="aspect-[4/3] rounded-3xl bg-slate-800/50 border border-slate-700 border-dashed flex flex-col items-center justify-center text-slate-500 gap-4 animate-pulse">
                  <i className="fa-solid fa-image text-4xl"></i>
                  <p>Dreaming of pixels...</p>
                </div>
              )}

              {currentImage ? (
                <div className="space-y-4 animate-in zoom-in-95 duration-500">
                  <div className="relative glass rounded-3xl overflow-hidden shadow-2xl group">
                    <img
                      src={currentImage.url}
                      alt={currentImage.prompt}
                      className={`w-full h-auto object-contain bg-slate-900 ${
                        aspectRatio === "1:1" ? "aspect-square" : 
                        aspectRatio === "16:9" ? "aspect-video" : ""
                      }`}
                    />
                    
                    {/* Hover Actions */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                       <button 
                        onClick={downloadImage}
                        className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 transition-all flex items-center justify-center text-white"
                        title="Download"
                      >
                        <i className="fa-solid fa-download"></i>
                      </button>
                       <button 
                        onClick={shareImage}
                        className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md hover:bg-white/20 transition-all flex items-center justify-center text-white"
                        title="Share"
                      >
                        <i className="fa-solid fa-share-nodes"></i>
                      </button>
                    </div>

                    <div className="absolute top-4 left-4 flex gap-2">
                       <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-[10px] uppercase font-bold text-blue-400 border border-white/10">
                        {currentImage.config.model.split('-')[1].toUpperCase()}
                      </span>
                      <span className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md text-[10px] uppercase font-bold text-slate-300 border border-white/10">
                        {currentImage.config.aspectRatio}
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between gap-4 glass p-4 rounded-2xl">
                    <div className="flex-1">
                      <p className="text-xs text-slate-500 uppercase font-bold mb-1">Prompt Used</p>
                      <p className="text-sm text-slate-300 italic">"{currentImage.prompt}"</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <button 
                        onClick={() => setPrompt(currentImage.prompt)}
                        className="p-3 rounded-xl bg-slate-800 hover:bg-slate-700 transition-colors text-slate-300"
                        title="Reuse Prompt"
                      >
                        <i className="fa-solid fa-rotate-left"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ) : !loading && (
                <div className="aspect-[16/9] rounded-3xl bg-slate-800/30 border border-slate-700 border-dashed flex flex-col items-center justify-center text-slate-600 gap-2">
                  <i className="fa-solid fa-paintbrush text-3xl mb-2"></i>
                  <p className="font-medium">No image generated yet</p>
                  <p className="text-sm">Your creation will appear here</p>
                </div>
              )}
            </div>

            {/* History Gallery */}
            <HistoryGallery 
              history={history} 
              onSelect={(img) => {
                setCurrentImage(img);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }} 
            />
          </div>

          {/* Configuration Sidebar */}
          <div className="order-1 lg:order-2">
            <Sidebar
              model={model}
              setModel={setModel}
              aspectRatio={aspectRatio}
              setAspectRatio={setAspectRatio}
              imageSize={imageSize}
              setImageSize={setImageSize}
              disabled={loading}
            />
          </div>

        </div>
      </main>

      {/* Footer */}
      <footer className="mt-20 py-12 border-t border-slate-800 text-center text-slate-500 text-sm">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <i className="fa-solid fa-wand-sparkles text-blue-500"></i>
              <span className="font-bold text-slate-300">Visionary AI</span>
              <span className="mx-2">•</span>
              <span>Built with Gemini API</span>
            </div>
            <div className="flex gap-6">
              <span className="hover:text-slate-300 cursor-pointer">Terms</span>
              <span className="hover:text-slate-300 cursor-pointer">Privacy</span>
              <span className="hover:text-slate-300 cursor-pointer">Support</span>
            </div>
            <p>© 2024 Visionary AI Image Studio. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
