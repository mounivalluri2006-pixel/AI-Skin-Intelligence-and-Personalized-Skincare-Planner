import React, { useState, useEffect } from 'react';
import { Sparkles, Sun, Moon, Calendar, CheckCircle2, Circle, ShieldAlert, Clock, AlertTriangle } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { Routine, RoutineStep } from '../../types';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const PersonalizedRoutinePage: React.FC = () => {
  const { success, error } = useToast();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [activeTab, setActiveTab] = useState<'MORNING' | 'EVENING' | 'WEEKLY'>('MORNING');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRoutine = async () => {
      try {
        const data = await apiRequest<Routine>('/routine');
        setRoutine(data);
      } catch (err: any) {
        console.error("Fetch routine error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRoutine();
  }, []);

  const handleToggleCompletion = async (stepId: number) => {
    try {
      const res = await apiRequest<{ completed: boolean }>(`/routine/${stepId}/complete`, {
        method: 'POST'
      });

      setRoutine((prev) => {
        if (!prev) return prev;
        const updateList = (list: RoutineStep[]) =>
          list.map((s) => (s.id === stepId ? { ...s, is_completed_today: res.completed } : s));

        return {
          ...prev,
          morning_steps: updateList(prev.morning_steps),
          evening_steps: updateList(prev.evening_steps),
          weekly_steps: updateList(prev.weekly_steps)
        };
      });

      if (res.completed) {
        success("Step logged as complete for today!");
      }
    } catch (err: any) {
      error(err.message || "Failed to update step completion.");
    }
  };

  const stepsToDisplay =
    activeTab === 'MORNING'
      ? routine?.morning_steps || []
      : activeTab === 'EVENING'
      ? routine?.evening_steps || []
      : routine?.weekly_steps || [];

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Circadian Skincare Protocols
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Personalized Skincare Routine
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Calibrated to your skin barrier tolerance and strictly filtered against declared allergens.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center p-1.5 rounded-2xl bg-white border border-cream-300 shadow-soft text-xs font-semibold self-start sm:self-auto">
          <button
            onClick={() => setActiveTab('MORNING')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'MORNING' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            <Sun className="w-3.5 h-3.5 text-amber-400" />
            <span>Morning</span>
          </button>
          <button
            onClick={() => setActiveTab('EVENING')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'EVENING' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            <Moon className="w-3.5 h-3.5 text-indigo-400" />
            <span>Evening</span>
          </button>
          <button
            onClick={() => setActiveTab('WEEKLY')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl transition-all ${
              activeTab === 'WEEKLY' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 text-sage-500" />
            <span>Weekly</span>
          </button>
        </div>
      </div>

      {/* Routine Steps List */}
      <div className="space-y-4">
        {stepsToDisplay.map((step) => (
          <div
            key={step.id}
            className={`p-6 sm:p-7 rounded-3xl border shadow-card transition-all hover-lift ${
              step.is_completed_today
                ? 'bg-sage-50/50 border-sage-200'
                : 'bg-white border-cream-300'
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
              <div className="flex items-start gap-4 flex-1">
                {/* Checkbox Trigger */}
                <button
                  type="button"
                  onClick={() => handleToggleCompletion(step.id)}
                  className="mt-1 p-1 text-charcoal-700/50 hover:text-sage-600 transition-colors"
                  title="Toggle today's completion"
                >
                  {step.is_completed_today ? (
                    <CheckCircle2 className="w-6 h-6 text-sage-600" />
                  ) : (
                    <Circle className="w-6 h-6 text-charcoal-700/30" />
                  )}
                </button>

                <div className="space-y-2 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-cream-200 text-charcoal-800">
                      Step {step.step_order}: {step.product_type}
                    </span>
                    <span className="text-[10px] font-semibold text-charcoal-700/50 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>{step.frequency}</span>
                    </span>
                  </div>

                  <h3 className={`font-heading font-semibold text-lg text-charcoal-900 ${step.is_completed_today ? 'line-through text-charcoal-700/50' : ''}`}>
                    {step.product_name}
                  </h3>

                  <div className="text-xs text-charcoal-700 leading-relaxed">
                    <strong className="text-charcoal-900">Key Formulation Focus:</strong> {step.ingredient_focus}
                  </div>

                  <p className="text-xs text-charcoal-700/80 leading-relaxed bg-cream-50 p-3 rounded-xl border border-cream-200">
                    <strong className="text-charcoal-900">Application Method:</strong> {step.how_to_use}
                  </p>

                  {step.safety_note && (
                    <div className="flex items-start gap-2 text-[11px] text-amber-900 bg-amber-50/80 p-2.5 rounded-lg border border-amber-200">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                      <span><strong>Safety Guideline:</strong> {step.safety_note}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <MedicalDisclaimer />
    </div>
  );
};
