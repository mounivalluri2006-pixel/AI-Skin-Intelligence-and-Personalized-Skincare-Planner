import React, { useState } from 'react';
import { Eye, Flame, Layers, Info, ShieldAlert } from 'lucide-react';

interface GradCAMViewerProps {
  originalImageUrl: string;
  gradcamBase64?: string;
  predictionName?: string;
  confidence?: number;
  className?: string;
}

export const GradCAMViewer: React.FC<GradCAMViewerProps> = ({
  originalImageUrl,
  gradcamBase64,
  predictionName = "Skin Assessment",
  confidence = 0.88,
  className = ""
}) => {
  const [viewMode, setViewMode] = useState<'split' | 'heatmap' | 'original'>('split');

  return (
    <div className={`p-6 rounded-3xl bg-white/90 border border-cream-300 shadow-card backdrop-blur-md ${className}`}>
      {/* Header with Title & View Mode Selector */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-cream-200">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-heading font-semibold text-base text-charcoal-900">
              AI Explainability & Attention Map (Grad-CAM)
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-200 uppercase">
              IEEE Standard
            </span>
          </div>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Visualizing convolutional neural network attention gradients.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center p-1 rounded-xl bg-cream-100 border border-cream-300 text-xs font-semibold">
          <button
            onClick={() => setViewMode('split')}
            className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
              viewMode === 'split' ? 'bg-white shadow-soft text-charcoal-900' : 'text-charcoal-700/60 hover:text-charcoal-800'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>Dual View</span>
          </button>
          <button
            onClick={() => setViewMode('heatmap')}
            className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
              viewMode === 'heatmap' ? 'bg-white shadow-soft text-charcoal-900' : 'text-charcoal-700/60 hover:text-charcoal-800'
            }`}
          >
            <Flame className="w-3.5 h-3.5 text-rose-500" />
            <span>AI Attention</span>
          </button>
          <button
            onClick={() => setViewMode('original')}
            className={`px-3 py-1 rounded-lg transition-all flex items-center gap-1.5 ${
              viewMode === 'original' ? 'bg-white shadow-soft text-charcoal-900' : 'text-charcoal-700/60 hover:text-charcoal-800'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Original</span>
          </button>
        </div>
      </div>

      {/* Visual Display Container */}
      <div className="relative rounded-2xl overflow-hidden bg-cream-200/50 border border-cream-300 min-h-[300px] flex items-center justify-center">
        {viewMode === 'split' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 w-full h-full">
            {/* Left: Original Image */}
            <div className="flex flex-col items-center">
              <span className="text-[11px] font-semibold text-charcoal-700/70 mb-2 uppercase tracking-wider">
                Original Input Capture
              </span>
              <div className="relative aspect-square w-full max-w-[280px] rounded-xl overflow-hidden shadow-soft border border-cream-300">
                <img
                  src={originalImageUrl}
                  alt="Original Facial Capture"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Right: Grad-CAM Heatmap */}
            <div className="flex flex-col items-center">
              <span className="text-[11px] font-semibold text-rose-600 mb-2 uppercase tracking-wider flex items-center gap-1">
                <Flame className="w-3 h-3 text-rose-500" />
                AI Attention Heatmap
              </span>
              <div className="relative aspect-square w-full max-w-[280px] rounded-xl overflow-hidden shadow-soft border border-rose-200">
                <img
                  src={gradcamBase64 || originalImageUrl}
                  alt="AI Attention Map (Grad-CAM)"
                  className="w-full h-full object-cover"
                />
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-md text-[10px] text-white font-mono">
                  Confidence: {Math.round(confidence * 100)}%
                </div>
              </div>
            </div>
          </div>
        )}

        {viewMode === 'heatmap' && (
          <div className="p-4 flex flex-col items-center">
            <div className="relative aspect-square w-full max-w-[340px] rounded-2xl overflow-hidden shadow-card border border-rose-200">
              <img
                src={gradcamBase64 || originalImageUrl}
                alt="AI Attention Map (Grad-CAM)"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}

        {viewMode === 'original' && (
          <div className="p-4 flex flex-col items-center">
            <div className="relative aspect-square w-full max-w-[340px] rounded-2xl overflow-hidden shadow-card border border-cream-300">
              <img
                src={originalImageUrl}
                alt="Original Facial Capture"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        )}
      </div>

      {/* Scientific Explanation Caption (as specified in Section 38) */}
      <div className="mt-4 p-3.5 rounded-xl bg-sage-50/60 border border-sage-200 text-xs text-charcoal-700 leading-relaxed flex items-start gap-2.5">
        <Info className="w-4 h-4 text-sage-600 flex-shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-charcoal-800">
            How to interpret the AI Attention Map:
          </p>
          <p className="mt-0.5 text-charcoal-700/80">
            Highlighted regions (warmer orange and red bands) indicate facial areas that contributed more strongly to the model's classification of <em>"{predictionName}"</em>. Cooler blue areas represent baseline skin characteristics.
          </p>
          <p className="mt-1 text-[11px] text-charcoal-700/60 italic">
            Note: The attention heatmap illustrates neural feature weights and does not represent a confirmed clinical diagnosis.
          </p>
        </div>
      </div>
    </div>
  );
};
