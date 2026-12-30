import React from 'react';
import { Link } from 'react-router-dom';
import { ScanFace, UserCheck, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const HowItWorksPage: React.FC = () => {
  const steps = [
    {
      num: "01",
      title: "Complete Your 7-Step Skin Profile",
      desc: "Our onboarding questionnaire gathers clinical baseline factors: skin type, active concerns (acne, dark spots, wrinkles), confirmed allergies, environmental exposure, sleep patterns, and daily hydration volume.",
      detail: "Allergies entered here are permanently enforced by our recommendation engine to prevent unsafe active formulas."
    },
    {
      num: "02",
      title: "Facial Skin Image Capture",
      desc: "Take a photo or upload a clear, front-facing image without makeup in natural indirect light. The system verifies lighting balance and facial framing before analysis.",
      detail: "Images are securely processed and never shared publicly."
    },
    {
      num: "03",
      title: "Explainable AI Computer Vision Analysis",
      desc: "Our neural inference pipeline evaluates condition probabilities across 8 skin classes and computes a Grad-CAM attention heatmap illustrating which facial zones triggered the assessment.",
      detail: "Inspect original vs attention heatmaps side-by-side with confidence metrics."
    },
    {
      num: "04",
      title: "Personalized Morning, Evening & Weekly Regimens",
      desc: "Receive exact AM/PM steps tailored to your skin tolerance: cleanser, treatment serum, moisturizer, broad-spectrum sunscreen, and weekly barrier resets.",
      detail: "Budget options allow selecting Budget Friendly (₹500–₹1,000), Moderate (₹1,000–₹2,000), or Premium (₹2,000–₹4,000) INR product alternatives with monthly cost transparency."
    },
    {
      num: "05",
      title: "Routine Adherence & Before/After Progress Tracking",
      desc: "Check off daily rituals, track your weighted Skin Health Score, and monitor visual transformation with our interactive draggable before/after photo slider.",
      detail: "Export comprehensive clinical summaries to PDF or Excel anytime."
    }
  ];

  return (
    <div className="min-h-screen bg-transparent py-12 sm:py-16">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Step-by-Step Methodology
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl text-charcoal-900 tracking-tight">
            How It Works
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700/70 max-w-xl mx-auto leading-relaxed">
            A comprehensive, closed-loop skincare intelligence system engineered around safety, transparency, and consistency.
          </p>
        </div>

        <div className="space-y-6">
          {steps.map((s, idx) => (
            <div
              key={idx}
              className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card hover-lift flex flex-col sm:flex-row gap-6 items-start"
            >
              <div className="w-12 h-12 rounded-2xl bg-sage-50 text-sage-700 font-heading font-extrabold text-xl flex items-center justify-center flex-shrink-0 border border-sage-200">
                {s.num}
              </div>
              <div className="flex-1 space-y-2">
                <h3 className="font-heading font-semibold text-lg text-charcoal-900">{s.title}</h3>
                <p className="text-xs sm:text-sm text-charcoal-700/80 leading-relaxed">{s.desc}</p>
                <div className="p-3 rounded-xl bg-cream-100 border border-cream-200 text-xs text-charcoal-800 font-medium">
                  <strong>Key Safety Feature:</strong> {s.detail}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center p-8 rounded-3xl bg-charcoal-900 text-white shadow-card space-y-4">
          <h2 className="font-heading font-bold text-2xl">Ready to understand your skin barrier?</h2>
          <p className="text-xs text-cream-200/70 max-w-md mx-auto">
            Take the initial 2-minute assessment and receive your customized morning and evening routine.
          </p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-rose-400 text-charcoal-900 font-bold text-xs hover:bg-rose-300 transition-all shadow-soft"
          >
            <span>Start Your Assessment</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <MedicalDisclaimer />
      </div>
    </div>
  );
};
