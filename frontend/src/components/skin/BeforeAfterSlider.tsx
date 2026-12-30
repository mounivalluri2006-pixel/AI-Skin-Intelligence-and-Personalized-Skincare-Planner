import React, { useState, useRef, useCallback } from 'react';
import { Calendar, Tag, FileText, ArrowLeftRight } from 'lucide-react';

interface BeforeAfterSliderProps {
  beforeImage: string;
  afterImage: string;
  beforeDate?: string;
  afterDate?: string;
  concernTag?: string;
  notes?: string;
  className?: string;
}

export const BeforeAfterSlider: React.FC<BeforeAfterSliderProps> = ({
  beforeImage,
  afterImage,
  beforeDate = "Day 1 Baseline",
  afterDate = "Day 28 Progress",
  concernTag = "Acne Care & Redness Reduction",
  notes = "Visible reduction in superficial micro-comedones and barrier restoration across cheek zones.",
  className = ""
}) => {
  const [sliderPosition, setSliderPosition] = useState<number>(50); // percentage 0 - 100
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const positionPct = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(positionPct);
  }, []);

  const handleTouchMove = (e: React.TouchEvent) => {
    handleMove(e.touches[0].clientX);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    handleMove(e.clientX);
  };

  return (
    <div className={`p-6 rounded-3xl bg-white/90 border border-cream-300 shadow-card backdrop-blur-md ${className}`}>
      {/* Header Info */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4 pb-3 border-b border-cream-200">
        <div className="flex items-center gap-2">
          <span className="p-1.5 rounded-lg bg-sage-100 text-sage-600">
            <ArrowLeftRight className="w-4 h-4" />
          </span>
          <h3 className="font-heading font-semibold text-base text-charcoal-900">
            Interactive Before / After Progression
          </h3>
        </div>
        <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cream-200 text-charcoal-800">
          <Tag className="w-3 h-3 text-sage-600" />
          <span>{concernTag}</span>
        </span>
      </div>

      {/* Draggable Slider Container */}
      <div
        ref={containerRef}
        onMouseDown={() => setIsDragging(true)}
        onMouseUp={() => setIsDragging(false)}
        onMouseLeave={() => setIsDragging(false)}
        onMouseMove={handleMouseMove}
        onTouchMove={handleTouchMove}
        className="relative w-full aspect-[4/3] sm:aspect-[16/10] max-h-[440px] rounded-2xl overflow-hidden cursor-ew-resize select-none border border-cream-300 shadow-soft"
      >
        {/* AFTER IMAGE (Background - full width) */}
        <img
          src={afterImage}
          alt="After Skincare Progression"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        />
        <div className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-semibold">
          After ({afterDate})
        </div>

        {/* BEFORE IMAGE (Clipped overlay) */}
        <div
          className="absolute inset-0 overflow-hidden pointer-events-none"
          style={{ width: `${sliderPosition}%` }}
        >
          <img
            src={beforeImage}
            alt="Before Skincare Baseline"
            className="absolute inset-0 w-full h-full object-cover max-w-none"
            style={{ width: containerRef.current ? `${containerRef.current.clientWidth}px` : '100%' }}
          />
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-xs font-semibold">
            Before ({beforeDate})
          </div>
        </div>

        {/* Vertical Divider Line & Handle */}
        <div
          className="absolute top-0 bottom-0 w-1 bg-white shadow-card pointer-events-none"
          style={{ left: `calc(${sliderPosition}% - 2px)` }}
        >
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-charcoal-800 flex items-center justify-center shadow-card border border-cream-300 font-bold text-xs">
            <ArrowLeftRight className="w-4 h-4 text-charcoal-700" />
          </div>
        </div>
      </div>

      {/* Notes & Metadata */}
      <div className="mt-4 p-4 rounded-xl bg-cream-100/70 border border-cream-300/80 text-xs text-charcoal-700 space-y-1.5">
        <div className="flex items-center gap-2 font-semibold text-charcoal-900">
          <FileText className="w-3.5 h-3.5 text-sage-600" />
          <span>Progress Record Notes</span>
        </div>
        <p className="leading-relaxed pl-5 text-charcoal-700/80">{notes}</p>
        <p className="text-[11px] text-charcoal-700/50 italic pt-1 pl-5">
          Visual comparison records are for self-tracking. Progression photos are not verified as clinical diagnoses.
        </p>
      </div>
    </div>
  );
};
