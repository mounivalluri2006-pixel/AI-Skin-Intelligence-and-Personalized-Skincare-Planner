import React from 'react';
import { Sparkles, CheckCircle2, CircleDashed, Circle } from 'lucide-react';

interface AIScanLoadingProps {
  currentStepIndex?: number; // 0 to 4
}

export const AIScanLoading: React.FC<AIScanLoadingProps> = ({ currentStepIndex = 2 }) => {
  const steps = [
    "Facial image validation & framing check",
    "Multi-spectral normalization (300x300)",
    "Deep CNN feature extraction & Grad-CAM localization",
    "Formulating allergen-safe active recommendations",
    "Generating explainable intelligence report"
  ];

  return (
    <div className="flex flex-col items-center justify-center p-8 sm:p-12 text-center rounded-3xl bg-white/90 backdrop-blur-md border border-cream-300 shadow-card max-w-md mx-auto">
      {/* Animated Glowing AI Orb */}
      <div className="relative w-20 h-20 mb-6 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-rose-300 via-rose-200 to-sage-200 animate-ping opacity-30" />
        <div className="relative w-16 h-16 rounded-full bg-gradient-to-tr from-rose-300 via-rose-200 to-sage-200 flex items-center justify-center shadow-card text-charcoal-900 animate-pulse">
          <Sparkles className="w-8 h-8" />
        </div>
      </div>

      <h3 className="font-heading font-semibold text-xl text-charcoal-900 mb-2">
        Analyzing your skin...
      </h3>
      <p className="text-xs text-charcoal-700/60 mb-8 max-w-xs">
        Evaluating skin barrier health, micro-vascular erythema, and epidermal hydration.
      </p>

      {/* Sequential Progress Checklist */}
      <div className="w-full space-y-3 text-left">
        {steps.map((step, idx) => {
          const isDone = idx < currentStepIndex;
          const isCurrent = idx === currentStepIndex;
          const isUpcoming = idx > currentStepIndex;

          return (
            <div
              key={idx}
              className={`flex items-center gap-3 text-xs p-2.5 rounded-xl transition-all ${
                isCurrent
                  ? 'bg-sage-50 border border-sage-200 font-semibold text-sage-900 shadow-soft'
                  : isDone
                  ? 'text-charcoal-700/70'
                  : 'text-charcoal-700/40 opacity-60'
              }`}
            >
              {isDone && <CheckCircle2 className="w-4 h-4 text-sage-600 flex-shrink-0" />}
              {isCurrent && <CircleDashed className="w-4 h-4 text-sage-600 animate-spin flex-shrink-0" />}
              {isUpcoming && <Circle className="w-4 h-4 text-charcoal-700/30 flex-shrink-0" />}
              <span className="truncate">{step}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const CardSkeleton: React.FC<{ rows?: number }> = ({ rows = 3 }) => {
  return (
    <div className="p-6 rounded-2xl bg-white/70 border border-cream-300/70 shadow-soft animate-pulse space-y-4">
      <div className="h-5 bg-cream-200 rounded-md w-1/3" />
      <div className="h-4 bg-cream-200 rounded-md w-3/4" />
      <div className="space-y-2 pt-2">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-3 bg-cream-200 rounded-md w-full" />
        ))}
      </div>
    </div>
  );
};
