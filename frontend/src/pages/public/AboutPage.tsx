import React from 'react';
import { Heart, ShieldCheck, Sparkles, Award } from 'lucide-react';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const AboutPage: React.FC = () => {
  return (
    <div className="min-h-screen bg-transparent py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Our Mission & Ethics
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl text-charcoal-900 tracking-tight">
            About Skin Intelligence
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700/70 max-w-xl mx-auto leading-relaxed">
            Bridging dermatological evidence, explainable computer vision, and personalized safety to eliminate confusion in daily skincare.
          </p>
        </div>

        <div className="p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
          <h2 className="font-heading font-semibold text-2xl text-charcoal-900">
            Why We Built This Platform
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-700/80 leading-relaxed">
            Skincare is overwhelmingly saturated with aggressive marketing, contradictory influencer trends, and undisclosed product sponsorships. Millions of people inadvertently damage their skin barriers by layering incompatible exfoliating acids and retinoids, or spending significant money on products unsuited to their physiology.
          </p>
          <p className="text-xs sm:text-sm text-charcoal-700/80 leading-relaxed">
            <strong>AI Skin Intelligence & Personalized Skincare Planner</strong> was engineered as an unbiased, evidence-based platform. We combine objective computer vision analysis, multi-factor clinical scoring (barrier condition, sleep, lifestyle, consistency, hydration), and strict allergy filtration so every recommendation is safe, transparent, and purposeful.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-cream-200">
            <div className="p-4 rounded-xl bg-cream-100 border border-cream-200 text-center">
              <ShieldCheck className="w-6 h-6 text-sage-600 mx-auto mb-2" />
              <h4 className="font-bold text-xs text-charcoal-900 mb-1">Safety First</h4>
              <p className="text-[11px] text-charcoal-700/70">Allergen safety rules override all other recommendation parameters.</p>
            </div>
            <div className="p-4 rounded-xl bg-cream-100 border border-cream-200 text-center">
              <Sparkles className="w-6 h-6 text-rose-400 mx-auto mb-2" />
              <h4 className="font-bold text-xs text-charcoal-900 mb-1">Explainable AI</h4>
              <p className="text-[11px] text-charcoal-700/70">Grad-CAM attention heatmaps show exactly why predictions were made.</p>
            </div>
            <div className="p-4 rounded-xl bg-cream-100 border border-cream-200 text-center">
              <Heart className="w-6 h-6 text-indigo-400 mx-auto mb-2" />
              <h4 className="font-bold text-xs text-charcoal-900 mb-1">Zero Fake Claims</h4>
              <p className="text-[11px] text-charcoal-700/70">We never invent fabricated clinical percentages or claim medical diagnoses.</p>
            </div>
          </div>
        </div>

        <MedicalDisclaimer />
      </div>
    </div>
  );
};
