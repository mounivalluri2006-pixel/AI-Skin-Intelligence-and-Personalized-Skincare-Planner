import React, { useState } from 'react';
import {
  Stethoscope,
  Sun,
  Moon,
  ShieldAlert,
  Sparkles,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  AlertCircle
} from 'lucide-react';
import { VirtualDermatologistOpinion } from '../../types';

interface VirtualDermatologistsSectionProps {
  opinions: VirtualDermatologistOpinion[];
  title?: string;
  subtitle?: string;
  defaultExpandedAll?: boolean;
}

export const VirtualDermatologistsSection: React.FC<VirtualDermatologistsSectionProps> = ({
  opinions,
  title = '10 Virtual AI Dermatologist Panel Opinions',
  subtitle = 'All 10 virtual AI specialists analyzed your same uploaded image and model prediction using distinct clinical approaches.',
  defaultExpandedAll = true,
}) => {
  const [expandedIds, setExpandedIds] = useState<number[]>(() =>
    defaultExpandedAll ? opinions.map((o) => o.dermatologist_id) : opinions.slice(0, 2).map((o) => o.dermatologist_id)
  );

  if (!opinions || opinions.length === 0) return null;

  const allExpanded = expandedIds.length === opinions.length;

  const toggleExpand = (id: number) => {
    setExpandedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (allExpanded) {
      setExpandedIds([]);
    } else {
      setExpandedIds(opinions.map((o) => o.dermatologist_id));
    }
  };

  const severityBadgeClass = (sev: string) => {
    const s = (sev || '').toLowerCase();
    if (s === 'high') return 'bg-rose-100 text-rose-800 border-rose-200';
    if (s === 'low') return 'bg-emerald-100 text-emerald-800 border-emerald-200';
    return 'bg-amber-100 text-amber-800 border-amber-200';
  };

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-cream-200">
        <div>
          <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest flex items-center gap-1.5">
            <Stethoscope className="w-3.5 h-3.5 text-sage-600" />
            <span>Multi-Specialist Virtual AI Panel ({opinions.length} Profiles)</span>
          </span>
          <h3 className="font-heading font-bold text-xl text-charcoal-900 mt-1">{title}</h3>
          <p className="text-xs text-charcoal-700/60 mt-0.5">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={toggleAll}
          className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-cream-100 hover:bg-cream-200 border border-cream-300 text-xs font-semibold text-charcoal-800 transition-all"
        >
          {allExpanded ? 'Collapse All Details' : 'Expand All 10 Profiles'}
        </button>
      </div>

      {/* Explicit Virtual AI Notice */}
      <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Virtual AI Consultation Notice:</strong> These 10 profiles provide{' '}
          <strong>AI-generated virtual dermatologist opinions</strong> grounded in the same underlying computer-vision
          prediction (<strong>{opinions[0]?.predicted_condition}</strong>,{' '}
          <strong>{Math.round((opinions[0]?.confidence || 0) * 100)}%</strong> confidence,{' '}
          <strong>{opinions[0]?.severity_level}</strong> severity). They are educational skincare plans and{' '}
          <strong>not real medical consultations or independent medical diagnoses</strong>.
        </p>
      </div>

      {/* 10 Dermatologist Cards */}
      <div className="grid grid-cols-1 gap-4">
        {opinions.map((doc) => {
          const isOpen = expandedIds.includes(doc.dermatologist_id);
          return (
            <div
              key={doc.dermatologist_id}
              className="rounded-2xl border border-cream-300 bg-cream-50/50 overflow-hidden transition-all"
            >
              {/* Card Header */}
              <div
                onClick={() => toggleExpand(doc.dermatologist_id)}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover:bg-cream-100/70 transition-colors"
              >
                <div className="flex items-center gap-3.5">
                  <img
                    src={doc.avatar_url}
                    alt={doc.dermatologist_name}
                    className="w-12 h-12 rounded-2xl object-cover border border-cream-300 shadow-soft flex-shrink-0"
                  />
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-heading font-bold text-sm text-charcoal-900">
                        {doc.dermatologist_name}
                      </h4>
                      <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-sage-100 text-sage-800 uppercase">
                        AI Virtual Opinion
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-sage-700 mt-0.5">{doc.specialization}</p>
                    {doc.approach && (
                      <p className="text-[11px] text-charcoal-700/70 mt-0.5 line-clamp-2">{doc.approach}</p>
                    )}
                  </div>
                </div>

                {/* Shared Model Metrics + Toggle */}
                <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                  <div className="px-2.5 py-1 rounded-xl bg-white border border-cream-300 text-[10px] font-semibold text-charcoal-800">
                    Condition: <strong>{doc.predicted_condition}</strong>
                  </div>
                  <div className="px-2.5 py-1 rounded-xl bg-white border border-cream-300 text-[10px] font-semibold text-sage-800">
                    Confidence: <strong>{Math.round(doc.confidence * 100)}%</strong>
                  </div>
                  <span
                    className={`px-2.5 py-1 rounded-xl border text-[10px] font-bold ${severityBadgeClass(
                      doc.severity_level
                    )}`}
                  >
                    {doc.severity_level} Severity
                  </span>
                  <button
                    type="button"
                    aria-label="Toggle dermatologist details"
                    className="p-1.5 rounded-lg bg-white border border-cream-300 text-charcoal-700"
                  >
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Expanded Details */}
              {isOpen && (
                <div className="p-4 sm:p-5 pt-0 border-t border-cream-200 bg-white/80 space-y-5">
                  {/* Personalized Recommendations */}
                  <div className="pt-4">
                    <h5 className="text-[11px] font-bold text-charcoal-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Personalized Skincare Recommendations</span>
                    </h5>
                    <ul className="space-y-1.5">
                      {doc.personalized_recommendations.map((rec, idx) => (
                        <li
                          key={idx}
                          className="text-xs text-charcoal-800 bg-cream-50/80 border border-cream-200 rounded-xl px-3 py-2 leading-relaxed"
                        >
                          {rec}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Morning & Night Routines */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Morning Routine */}
                    <div className="p-3.5 rounded-2xl bg-amber-50/40 border border-amber-200/70 space-y-2">
                      <h5 className="text-[11px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Sun className="w-3.5 h-3.5 text-amber-500" />
                        <span>Morning Skincare Routine</span>
                      </h5>
                      <div className="space-y-2">
                        {doc.morning_routine.map((step, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-white border border-cream-200 text-[11px]">
                            <div className="flex items-center justify-between font-bold text-charcoal-900">
                              <span>
                                {step.step_order}. {step.product_type}: {step.product_name}
                              </span>
                            </div>
                            <p className="text-[10px] text-sage-800 font-medium mt-0.5">
                              Actives: {step.ingredient_focus}
                            </p>
                            <p className="text-[10px] text-charcoal-700/70 mt-0.5">{step.how_to_use}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Night Routine */}
                    <div className="p-3.5 rounded-2xl bg-indigo-50/40 border border-indigo-200/70 space-y-2">
                      <h5 className="text-[11px] font-bold text-indigo-900 uppercase tracking-wider flex items-center gap-1.5">
                        <Moon className="w-3.5 h-3.5 text-indigo-500" />
                        <span>Night Skincare Routine</span>
                      </h5>
                      <div className="space-y-2">
                        {doc.night_routine.map((step, idx) => (
                          <div key={idx} className="p-2.5 rounded-xl bg-white border border-cream-200 text-[11px]">
                            <div className="flex items-center justify-between font-bold text-charcoal-900">
                              <span>
                                {step.step_order}. {step.product_type}: {step.product_name}
                              </span>
                            </div>
                            <p className="text-[10px] text-sage-800 font-medium mt-0.5">
                              Actives: {step.ingredient_focus}
                            </p>
                            <p className="text-[10px] text-charcoal-700/70 mt-0.5">{step.how_to_use}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Recommended Skincare Products (INR) */}
                  <div>
                    <h5 className="text-[11px] font-bold text-charcoal-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5 text-sage-600" />
                      <span>Recommended Skincare Products (Est. INR)</span>
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                      {doc.recommended_products.map((prod, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl bg-cream-50 border border-cream-300/80 flex flex-col justify-between"
                        >
                          <div>
                            <span className="text-[9px] font-bold uppercase text-sage-700 block">
                              {prod.category}
                            </span>
                            <p className="text-xs font-semibold text-charcoal-900 leading-snug mt-0.5">
                              {prod.name}
                            </p>
                            <p className="text-[10px] text-charcoal-700/60 mt-0.5">{prod.brand}</p>
                          </div>
                          <div className="pt-2 mt-2 border-t border-cream-200 flex items-center justify-between">
                            <span className="font-heading font-bold text-xs text-charcoal-900">
                              ₹{Math.round(prod.price).toLocaleString('en-IN')}
                            </span>
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-white border border-cream-300 font-semibold text-charcoal-700">
                              {prod.budget_tier}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Precautions & Suggestions */}
                  <div className="p-3.5 rounded-2xl bg-rose-50/50 border border-rose-200/80 space-y-1.5">
                    <h5 className="text-[11px] font-bold text-rose-900 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                      <span>Skincare Precautions & Safety Suggestions</span>
                    </h5>
                    <ul className="space-y-1 text-[11px] text-rose-950/85 list-disc pl-4">
                      {doc.precautions.map((prec, idx) => (
                        <li key={idx}>{prec}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
