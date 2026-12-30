import React from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  ScanFace,
  CalendarDays,
  FlaskConical,
  LineChart,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Lock,
  Layers,
  HeartPulse,
  Award
} from 'lucide-react';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const LandingPage: React.FC = () => {
  const steps = [
    {
      num: "01",
      title: "Create your skin profile",
      desc: "Detail your skin type, sensitivity threshold, lifestyle rhythms, sleep, hydration, and long-term goals."
    },
    {
      num: "02",
      title: "Upload a skin image",
      desc: "Capture a clear front-facing facial image to evaluate micro-barrier characteristics and localized texture."
    },
    {
      num: "03",
      title: "AI analyzes your skin",
      desc: "Model-agnostic neural analysis with Grad-CAM attention heatmaps highlights areas driving condition focus."
    },
    {
      num: "04",
      title: "Receive personalized recommendations",
      desc: "Access daily morning, evening, and weekly plans crafted with strict allergen filtration and budget tiers."
    },
    {
      num: "05",
      title: "Track your progress",
      desc: "Monitor your weighted Skin Health Score, log routine adherence, and view interactive before/after timelines."
    }
  ];

  const pillars = [
    {
      icon: ScanFace,
      title: "AI Skin Analysis",
      desc: "Convolutional neural network inference with IEEE-inspired Grad-CAM attention maps showing exact AI focus regions.",
      color: "bg-rose-50 text-rose-500 border-rose-200"
    },
    {
      icon: Sparkles,
      title: "Personalized Routine",
      desc: "Multi-phase morning and evening protocols customized to your skin barrier, active tolerances, and daily schedule.",
      color: "bg-amber-50 text-amber-500 border-amber-200"
    },
    {
      icon: FlaskConical,
      title: "Ingredient Intelligence",
      desc: "Cross-checks active ingredients (retinoids, vitamin C, acids) against your sensitivities and existing routine conflicts.",
      color: "bg-sage-50 text-sage-600 border-sage-200"
    },
    {
      icon: Layers,
      title: "Product Recommendations",
      desc: "Unbiased product synergy scoring filtered by Budget, Moderate, and Premium monthly skincare allocation.",
      color: "bg-indigo-50 text-indigo-500 border-indigo-200"
    },
    {
      icon: LineChart,
      title: "Progress Tracking",
      desc: "Time-series analytics tracking weighted health score, routine adherence percentage, and interactive photo sliders.",
      color: "bg-emerald-50 text-emerald-600 border-emerald-200"
    }
  ];

  const stats = [
    { label: "AI Skin Assessments", val: "Multi-Condition Classification", sub: "Acne, Pigmentation, Barrier Xerosis & Aging" },
    { label: "Personalized Protocols", val: "Allergen-Filtered", sub: "Strict exclusion of fragrance and declared allergens" },
    { label: "Ingredient Intelligence", val: "Evidence-Based", sub: "Documented synergistic and conflicting active pairings" },
    { label: "Progress Tracking", val: "Weighted Matrix", sub: "5-Factor clinical and lifestyle composite scoring" }
  ];

  return (
    <div className="min-h-screen bg-transparent selection:bg-rose-200 selection:text-charcoal-900">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 sm:pt-20 sm:pb-28">
        {/* Soft Background Ambient Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-gradient-to-tr from-rose-200/40 via-sage-100/40 to-transparent blur-3xl -z-10 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">
            {/* Left Hero Copy */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-cream-300 shadow-soft text-xs font-semibold text-charcoal-800">
                <Sparkles className="w-3.5 h-3.5 text-sage-600" />
                <span>Next-Generation Dermatological Wellness Intelligence</span>
              </div>

              <h1 className="font-heading font-bold text-4xl sm:text-5xl lg:text-6xl text-charcoal-900 tracking-tight leading-[1.1]">
                Understand Your Skin.<br />
                <span className="italic font-normal font-serif text-sage-600">
                  Build Your Best Routine.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-charcoal-700/80 leading-relaxed max-w-xl mx-auto lg:mx-0">
                AI-powered skin intelligence that analyzes your skin profile, lifestyle, concerns and skincare goals to create a personalized skincare journey.
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-2">
                <Link
                  to="/skin-analysis"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-charcoal-900 text-cream-100 text-sm font-semibold hover:bg-charcoal-800 hover-lift shadow-card transition-all"
                >
                  <ScanFace className="w-4 h-4 text-rose-300" />
                  <span>Analyze My Skin</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <Link
                  to="/how-it-works"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl bg-white border border-cream-300 text-charcoal-800 text-sm font-semibold hover:bg-cream-200/80 hover-lift shadow-soft transition-all"
                >
                  <span>Explore How It Works</span>
                </Link>
              </div>

              {/* Safety & Trust Badges */}
              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-6 pt-6 text-xs text-charcoal-700/70 border-t border-cream-300/60">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-sage-600" />
                  <span>Allergen-Safe Recommendations</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-4 h-4 text-sage-600" />
                  <span>Private & Encrypted Uploads</span>
                </div>
                <div className="flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-rose-400" />
                  <span>Explainable Grad-CAM AI</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual: Luxury Skin Analysis Card Mockup */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-sm rounded-3xl overflow-hidden shadow-card border border-white/80 bg-white/60 backdrop-blur-xl p-4">
                {/* Hero Facial Image */}
                <div className="relative aspect-[4/5] rounded-2xl overflow-hidden shadow-soft">
                  <img
                    src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80"
                    alt="Facial Skin Intelligence Analysis"
                    className="w-full h-full object-cover"
                  />
                  {/* Subtle Scanning Line Animation */}
                  <div className="absolute inset-x-0 h-0.5 bg-gradient-to-r from-transparent via-rose-400 to-transparent animate-scan shadow-[0_0_15px_rgba(232,180,184,1)]" />

                  {/* Floating AI Recognition Pills */}
                  <div className="absolute top-4 left-4 px-3 py-1.5 rounded-xl bg-white/90 backdrop-blur-md border border-white text-xs font-semibold text-charcoal-900 shadow-soft flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>Barrier Integrity: Optimal</span>
                  </div>

                  <div className="absolute bottom-4 inset-x-4 p-3.5 rounded-2xl bg-white/95 backdrop-blur-md border border-white text-xs shadow-card">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-charcoal-900">Composite Health Score</span>
                      <span className="font-heading font-bold text-sage-700 text-sm">82.5 / 100</span>
                    </div>
                    <div className="w-full bg-cream-200 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-gradient-to-r from-sage-400 to-sage-600 h-full rounded-full w-[82.5%]" />
                    </div>
                    <p className="text-[10px] text-charcoal-700/60 mt-2 flex items-center justify-between">
                      <span>Condition: Combination</span>
                      <span>Grad-CAM: Ready</span>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. PILLARS / CORE CAPABILITIES */}
      <section className="py-16 bg-white/60 border-y border-cream-300/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
              Holistic Skin Intelligence
            </span>
            <h2 className="font-heading font-semibold text-3xl text-charcoal-900 mt-2">
              Five Pillars of Evidence-Based Care
            </h2>
            <p className="text-sm text-charcoal-700/70 mt-2">
              We bridge advanced computer vision with cosmetic dermatological science to bring precision into your daily skincare rituals.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {pillars.map((pillar, idx) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={idx}
                  className="p-6 rounded-2xl bg-white border border-cream-300/80 shadow-soft hover-lift flex flex-col items-start"
                >
                  <div className={`p-3 rounded-xl mb-4 border ${pillar.color}`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-heading font-semibold text-base text-charcoal-900 mb-2">
                    {pillar.title}
                  </h3>
                  <p className="text-xs text-charcoal-700/70 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS 5 STEPS */}
      <section className="py-20 bg-cream-100/60 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold text-rose-500 uppercase tracking-widest">
              Simple 5-Step Journey
            </span>
            <h2 className="font-heading font-semibold text-3xl text-charcoal-900 mt-2">
              How Skin Intelligence Works
            </h2>
            <p className="text-sm text-charcoal-700/70 mt-2">
              From your first diagnostic capture to an adaptive routine that evolves as your skin repairs.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
            {steps.map((step, idx) => (
              <div
                key={idx}
                className="relative p-6 rounded-2xl bg-white/90 border border-cream-300 shadow-soft flex flex-col justify-between hover-lift"
              >
                <div>
                  <span className="font-heading font-extrabold text-3xl text-sage-600/60 block mb-3">
                    {step.num}
                  </span>
                  <h3 className="font-heading font-semibold text-sm text-charcoal-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-charcoal-700/70 leading-relaxed">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. STATISTICS & ASSURANCES */}
      <section className="py-16 bg-charcoal-900 text-cream-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((s, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-charcoal-800/60 border border-charcoal-700">
                <span className="text-xs font-semibold text-sage-300 uppercase tracking-wider block mb-1">
                  {s.label}
                </span>
                <h4 className="font-heading font-bold text-xl text-white mb-1">{s.val}</h4>
                <p className="text-xs text-cream-300/60">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. MEDICAL DISCLAIMER & FOOTER CALLOUT */}
      <section className="py-12 max-w-4xl mx-auto px-4">
        <MedicalDisclaimer />
      </section>
    </div>
  );
};
