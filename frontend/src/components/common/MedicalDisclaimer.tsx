import React from 'react';
import { ShieldAlert } from 'lucide-react';

interface MedicalDisclaimerProps {
  compact?: boolean;
  className?: string;
}

export const MedicalDisclaimer: React.FC<MedicalDisclaimerProps> = ({ compact = false, className = '' }) => {
  if (compact) {
    return (
      <div className={`flex items-center gap-2 text-xs text-charcoal-700/70 bg-cream-200/60 p-2.5 rounded-lg border border-cream-300/50 ${className}`}>
        <ShieldAlert className="w-3.5 h-3.5 text-sage-500 flex-shrink-0" />
        <span>Educational & wellness planning purposes only. Not a medical diagnostic tool.</span>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-xl bg-sage-50/60 border border-sage-200/80 text-charcoal-700 text-xs leading-relaxed ${className}`}>
      <div className="flex items-start gap-3">
        <div className="p-1.5 rounded-lg bg-sage-100 text-sage-600 flex-shrink-0 mt-0.5">
          <ShieldAlert className="w-4 h-4" />
        </div>
        <div>
          <p className="font-semibold text-charcoal-800 text-xs uppercase tracking-wider mb-1">
            Clinical & Informational Disclaimer
          </p>
          <p>
            This platform provides AI-assisted skincare information and personalized planning for educational and wellness purposes.
            It is <strong>not a medical diagnostic tool</strong> and does not replace professional medical advice.
            If you have a persistent, severe, changing, painful, bleeding, or concerning skin condition, consult a qualified dermatologist.
          </p>
        </div>
      </div>
    </div>
  );
};
