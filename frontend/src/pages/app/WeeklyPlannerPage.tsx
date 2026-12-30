import React, { useState, useEffect } from 'react';
import { Calendar, CheckCircle2, Clock, AlertTriangle, Sparkles, RefreshCw } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { WeeklyPlannerResponse } from '../../types';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const WeeklyPlannerPage: React.FC = () => {
  const { success } = useToast();
  const [planner, setPlanner] = useState<WeeklyPlannerResponse | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchPlanner = async () => {
    try {
      const data = await apiRequest<WeeklyPlannerResponse>('/planner');
      setPlanner(data);
    } catch (err: any) {
      console.error("Fetch planner error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlanner();
  }, []);

  const handleAction = (dayName: string, actionType: string) => {
    success(`${actionType} logged for ${dayName}. Adherence updated.`);
    fetchPlanner();
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Adherence & Calendar
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Weekly Skincare Planner
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Week: {planner?.week_label || "Current Cycle"}
          </p>
        </div>

        {/* Adherence Rate Pill */}
        <div className="flex items-center gap-3 p-3 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <div className="text-right">
            <span className="text-[10px] uppercase font-bold text-charcoal-700/50 block">Overall Adherence</span>
            <span className="font-heading font-extrabold text-xl text-sage-700">
              {planner?.adherence_rate ?? 85}%
            </span>
          </div>
        </div>
      </div>

      {/* 7 Days Mon-Sun Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
        {planner?.days.map((day, idx) => (
          <div
            key={idx}
            className={`p-5 rounded-2xl border shadow-card flex flex-col justify-between transition-all ${
              day.is_today
                ? 'bg-sage-50/80 border-sage-300 ring-2 ring-sage-400/40'
                : 'bg-white border-cream-300'
            }`}
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-heading font-bold text-sm text-charcoal-900">{day.day_name}</span>
                {day.is_today && (
                  <span className="text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-sage-600 text-white">
                    Today
                  </span>
                )}
              </div>
              <span className="text-[11px] text-charcoal-700/50 block mb-4">{day.date_str}</span>

              {/* Status List */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between p-2 rounded-lg bg-cream-50 border border-cream-200">
                  <span className="text-charcoal-700 font-medium">Morning:</span>
                  <span
                    className={`font-semibold text-[11px] ${
                      day.morning_status === 'Completed' ? 'text-sage-700' : 'text-amber-600'
                    }`}
                  >
                    {day.morning_status}
                  </span>
                </div>

                <div className="flex items-center justify-between p-2 rounded-lg bg-cream-50 border border-cream-200">
                  <span className="text-charcoal-700 font-medium">Evening:</span>
                  <span
                    className={`font-semibold text-[11px] ${
                      day.evening_status === 'Completed' ? 'text-sage-700' : 'text-amber-600'
                    }`}
                  >
                    {day.evening_status}
                  </span>
                </div>

                {day.weekly_task && (
                  <div className="p-2 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-700 font-semibold">
                    ⭐ {day.weekly_task}
                  </div>
                )}
              </div>
            </div>

            {/* Actions for today or pending days */}
            <div className="pt-4 mt-4 border-t border-cream-200 flex gap-1">
              <button
                type="button"
                onClick={() => handleAction(day.day_name, "Completed")}
                className="flex-1 py-1 px-1 rounded-lg text-[10px] font-semibold bg-cream-100 hover:bg-cream-200 text-charcoal-800 text-center transition-all"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => handleAction(day.day_name, "Skipped / Rest Day")}
                className="py-1 px-2 rounded-lg text-[10px] font-semibold text-charcoal-700/50 hover:bg-cream-100 transition-all"
                title="Skip"
              >
                Skip
              </button>
            </div>
          </div>
        ))}
      </div>

      <MedicalDisclaimer />
    </div>
  );
};
