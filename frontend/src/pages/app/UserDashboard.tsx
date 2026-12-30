import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ScanFace,
  Sparkles,
  CalendarDays,
  Droplets,
  Moon,
  CheckCircle2,
  Circle,
  FileSpreadsheet,
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Activity
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';
import { apiRequest } from '../../services/api';
import { HealthScoreGauge } from '../../components/dashboard/HealthScoreGauge';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';
import { ProductConsensusChart } from '../../components/skin/ProductConsensusChart';
import { VirtualDermatologistsSection } from '../../components/skin/VirtualDermatologistsSection';
import {
  SkinHealthScoreData,
  Routine,
  RoutineStep,
  VirtualDermatologistOpinion,
  ProductConsensusData
} from '../../types';

export const UserDashboard: React.FC = () => {
  const { user } = useAuth();
  const { success, error } = useToast();

  const [scoreData, setScoreData] = useState<SkinHealthScoreData | null>(null);
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [latestAnalytics, setLatestAnalytics] = useState<{
    has_assessment: boolean;
    assessment: any;
    virtual_dermatologists: VirtualDermatologistOpinion[];
    product_consensus: ProductConsensusData | null;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  // Time-aware greeting
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [scoreRes, routineRes, analyticsRes] = await Promise.all([
          apiRequest<SkinHealthScoreData>('/skin-score'),
          apiRequest<Routine>('/routine'),
          apiRequest<any>('/skin/latest-analytics').catch(() => null),
        ]);
        setScoreData(scoreRes);
        setRoutine(routineRes);
        if (analyticsRes) setLatestAnalytics(analyticsRes);
      } catch (err: any) {
        console.error("Dashboard fetch error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const handleToggleStep = async (stepId: number) => {
    try {
      const res = await apiRequest<{ completed: boolean }>(`/routine/${stepId}/complete`, {
        method: 'POST'
      });

      setRoutine((prev) => {
        if (!prev) return prev;
        const updateSteps = (steps: RoutineStep[]) =>
          steps.map((s) => (s.id === stepId ? { ...s, is_completed_today: res.completed } : s));

        return {
          ...prev,
          morning_steps: updateSteps(prev.morning_steps),
          evening_steps: updateSteps(prev.evening_steps),
          weekly_steps: updateSteps(prev.weekly_steps)
        };
      });

      if (res.completed) {
        success("Routine ritual logged for today!");
      }
    } catch (err: any) {
      error(err.message || "Could not update routine completion.");
    }
  };

  // Compute today's morning and evening completion rates
  const morningDone = routine?.morning_steps.filter((s) => s.is_completed_today).length || 0;
  const morningTotal = routine?.morning_steps.length || 4;
  const morningPct = Math.round((morningDone / morningTotal) * 100);

  const eveningDone = routine?.evening_steps.filter((s) => s.is_completed_today).length || 0;
  const eveningTotal = routine?.evening_steps.length || 4;
  const eveningPct = Math.round((eveningDone / eveningTotal) * 100);

  return (
    <div className="space-y-8 pb-16">
      {/* 1. Header Greeting & Quick Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            {getGreeting()}, {user?.full_name?.split(' ')[0] || 'Elena'}
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Skin Intelligence Overview
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Real-time multi-factorial health assessment & daily compliance.
          </p>
        </div>

        {/* Action Button: Launch Scan */}
        <Link
          to="/skin-analysis"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-card transition-all self-start sm:self-auto"
        >
          <ScanFace className="w-4 h-4 text-rose-300" />
          <span>New AI Skin Scan</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* 2. Top Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white/80 border border-cream-300 shadow-soft hover-lift">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-700/50 block mb-1">
            Skin Health Score
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-bold text-2xl text-charcoal-900">
              {scoreData?.overall_health_score ?? 82.5}
            </span>
            <span className="text-xs font-bold text-sage-700 flex items-center gap-0.5">
              <TrendingUp className="w-3 h-3" /> +2.4 pts
            </span>
          </div>
          <span className="text-[11px] text-charcoal-700/60 mt-1 block">
            Type: <strong>{scoreData?.skin_type ?? 'Combination'}</strong>
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white/80 border border-cream-300 shadow-soft hover-lift">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-700/50 block mb-1">
            Routine Adherence
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-bold text-2xl text-charcoal-900">
              {scoreData?.routine_consistency_score ?? 85}%
            </span>
            <span className="text-xs text-charcoal-700/50">Weekly Adherence</span>
          </div>
          <span className="text-[11px] text-charcoal-700/60 mt-1 block">
            Today: {morningDone + eveningDone} / {morningTotal + eveningTotal} Steps Logged
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white/80 border border-cream-300 shadow-soft hover-lift">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-700/50 block mb-1">
            Hydration Turgor
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-bold text-2xl text-charcoal-900">
              {scoreData?.water_intake_liters ?? 2.2} L
            </span>
            <span className="text-xs text-cyan-600 font-bold flex items-center gap-0.5">
              <Droplets className="w-3 h-3" /> Target 2.5L
            </span>
          </div>
          <span className="text-[11px] text-charcoal-700/60 mt-1 block">
            Cellular moisture resilience
          </span>
        </div>

        <div className="p-5 rounded-2xl bg-white/80 border border-cream-300 shadow-soft hover-lift">
          <span className="text-[10px] font-bold uppercase tracking-wider text-charcoal-700/50 block mb-1">
            Sleep Recovery Score
          </span>
          <div className="flex items-baseline gap-2">
            <span className="font-heading font-bold text-2xl text-charcoal-900">
              {scoreData?.sleep_score ?? 80}%
            </span>
            <span className="text-xs text-indigo-500 font-bold flex items-center gap-0.5">
              <Moon className="w-3 h-3" /> 7.5 hrs
            </span>
          </div>
          <span className="text-[11px] text-charcoal-700/60 mt-1 block">
            Nocturnal barrier repair
          </span>
        </div>
      </div>

      {/* 3. Main Circular Health Score Gauge with 5 Weighted Components */}
      <HealthScoreGauge
        score={scoreData?.overall_health_score ?? 82.5}
        breakdown={scoreData?.breakdown}
        skinType={scoreData?.skin_type ?? 'Combination'}
      />

      {/* 4. Today's Protocol Check-In */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Morning Protocol */}
        <div className="p-6 rounded-3xl bg-white/90 border border-cream-300 shadow-card backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 border-b border-cream-200 mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-amber-50 text-amber-500">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <h3 className="font-heading font-semibold text-base text-charcoal-900">
                  Morning Protection Ritual
                </h3>
                <span className="text-[10px] text-charcoal-700/50">Cleanse, Treat, Moisturize & SPF 50</span>
              </div>
            </div>
            <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-lg">
              {morningPct}% Completed
            </span>
          </div>

          <div className="space-y-2.5">
            {routine?.morning_steps.map((step) => (
              <div
                key={step.id}
                onClick={() => handleToggleStep(step.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  step.is_completed_today
                    ? 'bg-sage-50/70 border-sage-200 text-charcoal-900'
                    : 'bg-cream-50/50 border-cream-300/80 hover:bg-cream-100 text-charcoal-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  {step.is_completed_today ? (
                    <CheckCircle2 className="w-4 h-4 text-sage-600 flex-shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-charcoal-700/30 flex-shrink-0" />
                  )}
                  <div>
                    <p className={`text-xs font-semibold leading-tight ${step.is_completed_today ? 'line-through text-charcoal-700/60' : ''}`}>
                      {step.product_name}
                    </p>
                    <span className="text-[10px] text-charcoal-700/50">
                      Step {step.step_order}: {step.product_type} ({step.ingredient_focus})
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Evening Protocol */}
        <div className="p-6 rounded-3xl bg-white/90 border border-cream-300 shadow-card backdrop-blur-md">
          <div className="flex items-center justify-between pb-3 border-b border-cream-200 mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 rounded-lg bg-indigo-50 text-indigo-500">
                <Moon className="w-4 h-4" />
              </span>
              <div>
                <h3 className="font-heading font-semibold text-base text-charcoal-900">
                  Evening Cellular Recovery Ritual
                </h3>
                <span className="text-[10px] text-charcoal-700/50">Double Cleanse, Active Renewal & Lipids</span>
              </div>
            </div>
            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-lg">
              {eveningPct}% Completed
            </span>
          </div>

          <div className="space-y-2.5">
            {routine?.evening_steps.map((step) => (
              <div
                key={step.id}
                onClick={() => handleToggleStep(step.id)}
                className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                  step.is_completed_today
                    ? 'bg-sage-50/70 border-sage-200 text-charcoal-900'
                    : 'bg-cream-50/50 border-cream-300/80 hover:bg-cream-100 text-charcoal-800'
                }`}
              >
                <div className="flex items-center gap-3">
                  {step.is_completed_today ? (
                    <CheckCircle2 className="w-4 h-4 text-sage-600 flex-shrink-0" />
                  ) : (
                    <Circle className="w-4 h-4 text-charcoal-700/30 flex-shrink-0" />
                  )}
                  <div>
                    <p className={`text-xs font-semibold leading-tight ${step.is_completed_today ? 'line-through text-charcoal-700/60' : ''}`}>
                      {step.product_name}
                    </p>
                    <span className="text-[10px] text-charcoal-700/50">
                      Step {step.step_order}: {step.product_type} ({step.ingredient_focus})
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Product Recommendation Analytics & 10 Virtual AI Dermatologists */}
      {latestAnalytics?.has_assessment && latestAnalytics.product_consensus ? (
        <div className="space-y-8">
          <ProductConsensusChart
            consensus={latestAnalytics.product_consensus}
            opinions={latestAnalytics.virtual_dermatologists}
            title="Recommended Products Consensus & Graph (10 Virtual Dermatologists)"
          />
          {latestAnalytics.virtual_dermatologists && latestAnalytics.virtual_dermatologists.length > 0 && (
            <VirtualDermatologistsSection
              opinions={latestAnalytics.virtual_dermatologists}
              defaultExpandedAll={false}
            />
          )}
        </div>
      ) : (
        !loading && (
          <div className="p-6 sm:p-8 rounded-3xl bg-white/90 border border-cream-300 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest block">
                10 Virtual AI Dermatologists & Product Consensus
              </span>
              <h3 className="font-heading font-bold text-lg text-charcoal-900 mt-0.5">
                Upload Your First Facial Skin Image to Unlock Panel Analytics
              </h3>
              <p className="text-xs text-charcoal-700/60 mt-0.5">
                All 10 virtual AI dermatologists will analyze your photo and generate your personalized product comparison bar chart.
              </p>
            </div>
            <Link
              to="/skin-analysis"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 shadow-soft transition-all self-start sm:self-auto"
            >
              <ScanFace className="w-4 h-4 text-rose-300" />
              <span>Start Skin Analysis</span>
            </Link>
          </div>
        )
      )}

      {/* 6. Quick Access Shortcuts */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <Link
          to="/routine"
          className="p-4 rounded-2xl bg-white border border-cream-300 shadow-soft hover-lift flex flex-col items-center text-center"
        >
          <Sparkles className="w-5 h-5 text-amber-500 mb-2" />
          <span className="text-xs font-semibold text-charcoal-900">Personalized Routine</span>
          <span className="text-[10px] text-charcoal-700/50 mt-0.5">AM / PM / Weekly</span>
        </Link>

        <Link
          to="/planner"
          className="p-4 rounded-2xl bg-white border border-cream-300 shadow-soft hover-lift flex flex-col items-center text-center"
        >
          <CalendarDays className="w-5 h-5 text-sage-600 mb-2" />
          <span className="text-xs font-semibold text-charcoal-900">Weekly Planner</span>
          <span className="text-[10px] text-charcoal-700/50 mt-0.5">Calendar & Adherence</span>
        </Link>

        <Link
          to="/progress/before-after"
          className="p-4 rounded-2xl bg-white border border-cream-300 shadow-soft hover-lift flex flex-col items-center text-center"
        >
          <Activity className="w-5 h-5 text-rose-400 mb-2" />
          <span className="text-xs font-semibold text-charcoal-900">Before & After</span>
          <span className="text-[10px] text-charcoal-700/50 mt-0.5">Interactive Slider</span>
        </Link>

        <Link
          to="/reports"
          className="p-4 rounded-2xl bg-white border border-cream-300 shadow-soft hover-lift flex flex-col items-center text-center"
        >
          <FileSpreadsheet className="w-5 h-5 text-indigo-500 mb-2" />
          <span className="text-xs font-semibold text-charcoal-900">Download Reports</span>
          <span className="text-[10px] text-charcoal-700/50 mt-0.5">PDF & Excel Export</span>
        </Link>
      </div>

      <MedicalDisclaimer />
    </div>
  );
};
