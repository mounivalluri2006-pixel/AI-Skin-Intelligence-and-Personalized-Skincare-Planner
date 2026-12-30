import React from 'react';
import {
  ScanFace,
  Sparkles,
  CalendarDays,
  ShoppingBag,
  FlaskConical,
  LineChart,
  SplitSquareVertical,
  FileSpreadsheet,
  Users,
  ShieldCheck,
  Bell,
  Scale
} from 'lucide-react';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const FeaturesPage: React.FC = () => {
  const featureList = [
    {
      icon: ScanFace,
      title: "Explainable AI Skin Analysis",
      desc: "Computer vision powered by transfer-learning CNNs with dual-view Grad-CAM attention heatmaps showing exact focal areas."
    },
    {
      icon: Sparkles,
      title: "Allergy-Safe Routine Generator",
      desc: "Customized morning and evening regimens automatically filtered against your confirmed allergens and sensitivities."
    },
    {
      icon: CalendarDays,
      title: "Interactive Weekly Planner",
      desc: "Track daily AM/PM completions, adherence percentage, and scheduled weekly active exfoliations or recovery masks."
    },
    {
      icon: FlaskConical,
      title: "Ingredient Intelligence & Suitability",
      desc: "Interactive 'Is this ingredient suitable for me?' checker comparing actives against your skin profile and routine."
    },
    {
      icon: ShoppingBag,
      title: "Curated Product Catalog",
      desc: "Explore cleansers, serums, moisturizers, and sunscreens with user suitability scores (0-100) and full INCI lists."
    },
    {
      icon: Scale,
      title: "Side-by-Side Product Comparison",
      desc: "Select two or more products to compare price, ratings, active ingredients, and automated suitability recommendations."
    },
    {
      icon: LineChart,
      title: "Progress Analytics with Recharts",
      desc: "Visual charts for weighted skin health scores, routine adherence rates, hydration levels, and concern severity over time."
    },
    {
      icon: SplitSquareVertical,
      title: "Draggable Before / After Slider",
      desc: "Split-view visual comparison tool documenting skin transformation with dates, notes, and concern tags."
    },
    {
      icon: FileSpreadsheet,
      title: "Real PDF & Excel Report Exports",
      desc: "Download complete clinical summaries generated on the backend with ReportLab (PDF) and openpyxl (Excel)."
    },
    {
      icon: Bell,
      title: "Personalized Notification Center",
      desc: "Customizable reminders for morning and evening routines, hydration milestones, and weekly skincare check-ins."
    },
    {
      icon: Users,
      title: "Multi-Role Collaborative Portals",
      desc: "Dedicated dashboards for Skincare Consultants, Dermatologists (with clinical review status), and System Administrators."
    },
    {
      icon: ShieldCheck,
      title: "Strict Non-Medical Safety Guardrails",
      desc: "Clear educational guidance, zero exaggerated medical claims, and explicit reminders to consult certified dermatologists."
    }
  ];

  return (
    <div className="min-h-screen bg-transparent py-12 sm:py-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Platform Capabilities
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl text-charcoal-900 tracking-tight">
            Comprehensive Skincare Intelligence
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700/70 max-w-2xl mx-auto leading-relaxed">
            Every feature is engineered to provide actionable, safe, and explainable skincare guidance without marketing hype or diagnostic overreach.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featureList.map((f, idx) => {
            const Icon = f.icon;
            return (
              <div
                key={idx}
                className="p-6 rounded-3xl bg-white border border-cream-300 shadow-soft hover-lift flex flex-col items-start"
              >
                <div className="p-3 rounded-2xl bg-cream-100 text-sage-600 mb-4 border border-cream-200">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-heading font-semibold text-base text-charcoal-900 mb-2">{f.title}</h3>
                <p className="text-xs text-charcoal-700/70 leading-relaxed">{f.desc}</p>
              </div>
            );
          })}
        </div>

        <MedicalDisclaimer />
      </div>
    </div>
  );
};
