import React, { useState, useEffect } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Droplets,
  Moon,
  CheckCircle2,
  SplitSquareVertical,
  ArrowRight,
  ScanFace,
  Eye,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../services/api';
import { ProgressRecord } from '../../types';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';
import { VirtualDermatologistsSection } from '../../components/skin/VirtualDermatologistsSection';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '');
const resolveMediaUrl = (url?: string | null) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const ProgressTrackingPage: React.FC = () => {
  const [records, setRecords] = useState<ProgressRecord[]>([]);
  const [historyData, setHistoryData] = useState<any | null>(null);
  const [selectedAssessmentDetail, setSelectedAssessmentDetail] = useState<any | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeMetric, setActiveMetric] = useState<'assessments' | 'score' | 'adherence' | 'hydration' | 'sleep'>('assessments');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      try {
        const [progRes, histRes] = await Promise.all([
          apiRequest<ProgressRecord[]>('/progress'),
          apiRequest<any>('/progress/assessments-history').catch(() => null),
        ]);
        setRecords(progRes);
        if (histRes) setHistoryData(histRes);
      } catch (err) {
        console.error("Progress fetch error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProgress();
  }, []);

  const handleViewAssessmentDetail = async (assessmentId: number) => {
    setLoadingDetail(true);
    try {
      const detail = await apiRequest<any>(`/skin/assessments/${assessmentId}`);
      setSelectedAssessmentDetail(detail);
    } catch (err) {
      console.error('Assessment detail error:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const summary = historyData?.summary;
  const assessments: any[] = historyData?.assessments || [];

  const trendBadge = (status?: string) => {
    if (status === 'Improvement') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold border border-emerald-200">
          <TrendingUp className="w-3.5 h-3.5" /> Improvement
        </span>
      );
    }
    if (status === 'Worsening') {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-100 text-rose-800 text-xs font-bold border border-rose-200">
          <TrendingDown className="w-3.5 h-3.5" /> Worsening
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-bold border border-amber-200">
        <Minus className="w-3.5 h-3.5" /> {status || 'No Significant Change'}
      </span>
    );
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Longitudinal Skin Analytics
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Progress & Assessment History
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Permanent user-specific skin health tracking, condition history, and severity evolution.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/progress/before-after"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-cream-300 shadow-soft text-xs font-semibold text-charcoal-800 hover:bg-cream-100 transition-all"
          >
            <SplitSquareVertical className="w-4 h-4 text-rose-400" />
            <span>Before / After Comparison</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to="/skin-analysis"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 shadow-soft text-xs font-semibold hover:bg-charcoal-800 transition-all"
          >
            <ScanFace className="w-4 h-4 text-rose-300" />
            <span>New Skin Scan</span>
          </Link>
        </div>
      </div>

      {/* Previous vs Current Score & Trend Cards */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
            <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">
              Previous Health Score
            </span>
            <span className="font-heading font-extrabold text-2xl text-charcoal-900">
              {summary.previous_score !== null ? `${summary.previous_score} / 100` : '—'}
            </span>
            <span className="text-[11px] text-charcoal-700/60 block mt-1">
              Severity: <strong>{summary.previous_severity || 'N/A'}</strong>
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
            <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">
              Current Health Score
            </span>
            <span className="font-heading font-extrabold text-2xl text-sage-700">
              {summary.current_score !== null ? `${summary.current_score} / 100` : '—'}
            </span>
            <span className="text-[11px] text-charcoal-700/60 block mt-1">
              Severity: <strong>{summary.current_severity || 'N/A'}</strong>
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
            <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">
              Score Change
            </span>
            <span
              className={`font-heading font-extrabold text-2xl ${
                summary.score_change > 0
                  ? 'text-emerald-700'
                  : summary.score_change < 0
                    ? 'text-rose-600'
                    : 'text-charcoal-900'
              }`}
            >
              {summary.total_assessments >= 2
                ? `${summary.score_change > 0 ? '+' : ''}${summary.score_change} pts`
                : 'Baseline'}
            </span>
            <span className="text-[11px] text-charcoal-700/60 block mt-1">
              Across {summary.total_assessments} saved assessment(s)
            </span>
          </div>

          <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft flex flex-col justify-between">
            <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1.5">
              Overall Progress Status
            </span>
            <div>{trendBadge(summary.trend_status)}</div>
            <span className="text-[10px] text-charcoal-700/60 mt-2 block leading-snug">
              {summary.trend_reason}
            </span>
          </div>
        </div>
      )}

      {/* Metric Selector Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-white border border-cream-300 shadow-card">
        <button
          onClick={() => setActiveMetric('assessments')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeMetric === 'assessments' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
          }`}
        >
          <ScanFace className="w-3.5 h-3.5 text-rose-300" />
          <span>Assessment Progress Line</span>
        </button>

        <button
          onClick={() => setActiveMetric('score')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeMetric === 'score' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5 text-sage-400" />
          <span>Skin Health Score</span>
        </button>

        <button
          onClick={() => setActiveMetric('adherence')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeMetric === 'adherence' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
          <span>Routine Adherence %</span>
        </button>

        <button
          onClick={() => setActiveMetric('hydration')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeMetric === 'hydration' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
          }`}
        >
          <Droplets className="w-3.5 h-3.5 text-cyan-400" />
          <span>Hydration (Liters)</span>
        </button>

        <button
          onClick={() => setActiveMetric('sleep')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
            activeMetric === 'sleep' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
          }`}
        >
          <Moon className="w-3.5 h-3.5 text-indigo-400" />
          <span>Sleep Duration (Hours)</span>
        </button>
      </div>

      {/* Main Recharts Chart Card */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card">
        <div className="flex items-center justify-between mb-6 pb-3 border-b border-cream-200">
          <div>
            <h3 className="font-heading font-semibold text-lg text-charcoal-900">
              {activeMetric === 'assessments' && "Skin Assessment Health Score Over Time"}
              {activeMetric === 'score' && "Composite Skin Health Score (0 - 100)"}
              {activeMetric === 'adherence' && "Weekly Skincare Compliance Adherence (%)"}
              {activeMetric === 'hydration' && "Daily Water Intake (Liters)"}
              {activeMetric === 'sleep' && "Nocturnal Restorative Sleep Hours"}
            </h3>
            <p className="text-xs text-charcoal-700/60 mt-0.5">
              {activeMetric === 'assessments'
                ? 'Calculated directly from your permanently saved skin assessments'
                : 'Historical tracking records for your account'}
            </p>
          </div>
        </div>

        <div className="h-72 w-full">
          {activeMetric === 'assessments' ? (
            assessments.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={assessments}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />
                  <XAxis dataKey="short_date" stroke="#888888" fontSize={11} />
                  <YAxis domain={[30, 100]} stroke="#888888" fontSize={11} />
                  <Tooltip
                    formatter={(value: any, _name: any, props: any) => [
                      `${value}/100 (${props?.payload?.predicted_condition} • ${props?.payload?.severity_level})`,
                      'Health Score'
                    ]}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="overall_health_score"
                    stroke="#6C8879"
                    strokeWidth={3}
                    dot={{ r: 5, fill: '#6C8879' }}
                    activeDot={{ r: 7 }}
                    name="Assessment Health Score"
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center text-xs text-charcoal-700/60">
                <p>No saved skin assessments yet. Run your first AI Skin Scan to plot your progress line.</p>
              </div>
            )
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              {activeMetric === 'score' ? (
                <AreaChart data={records}>
                  <defs>
                    <linearGradient id="scoreGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8FA89B" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#8FA89B" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />
                  <XAxis dataKey="display_date" stroke="#888888" fontSize={11} />
                  <YAxis domain={[30, 100]} stroke="#888888" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                    }}
                  />
                  <Area type="monotone" dataKey="skin_health_score" stroke="#6C8879" strokeWidth={3} fillOpacity={1} fill="url(#scoreGradient)" name="Health Score" />
                </AreaChart>
              ) : activeMetric === 'adherence' ? (
                <BarChart data={records}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />
                  <XAxis dataKey="display_date" stroke="#888888" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#888888" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="routine_adherence_pct" fill="#8FA89B" radius={[8, 8, 0, 0]} name="Adherence %" />
                </BarChart>
              ) : activeMetric === 'hydration' ? (
                <LineChart data={records}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />
                  <XAxis dataKey="display_date" stroke="#888888" fontSize={11} />
                  <YAxis domain={[1.0, 3.5]} stroke="#888888" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px'
                    }}
                  />
                  <Line type="monotone" dataKey="hydration_liters" stroke="#06B6D4" strokeWidth={3} dot={{ r: 4 }} name="Liters" />
                </LineChart>
              ) : (
                <BarChart data={records}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />
                  <XAxis dataKey="display_date" stroke="#888888" fontSize={11} />
                  <YAxis domain={[4, 10]} stroke="#888888" fontSize={11} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="sleep_hours" fill="#6366F1" radius={[8, 8, 0, 0]} name="Sleep (hrs)" />
                </BarChart>
              )}
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Permanent Skin Assessment History (Condition, Severity, Recommendations) */}
      <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-cream-200">
          <div>
            <h3 className="font-heading font-semibold text-lg text-charcoal-900">
              Saved Skin Assessment History ({assessments.length})
            </h3>
            <p className="text-xs text-charcoal-700/60">
              Every uploaded scan is permanently saved with its image, detected condition, severity, and 10 virtual dermatologist recommendations.
            </p>
          </div>
        </div>

        {assessments.length === 0 ? (
          <p className="text-xs text-charcoal-700/60 py-6 text-center">
            No saved assessments yet. Upload a facial photo in AI Skin Analysis to start tracking your skin history.
          </p>
        ) : (
          <div className="space-y-3">
            {[...assessments].reverse().map((a) => (
              <div
                key={a.id}
                className="p-4 rounded-2xl bg-cream-50/70 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5">
                  {a.image_url ? (
                    <img
                      src={resolveMediaUrl(a.image_url)}
                      alt={`Assessment ${a.id}`}
                      className="w-14 h-14 rounded-xl object-cover border border-cream-300 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-xl bg-cream-200 flex items-center justify-center text-charcoal-700/50 flex-shrink-0">
                      <ScanFace className="w-5 h-5" />
                    </div>
                  )}
                  <div>
                    <span className="text-[10px] font-bold text-sage-600 uppercase tracking-wider">
                      {a.display_date} • {a.detected_skin_type} Skin
                    </span>
                    <p className="font-heading font-bold text-sm text-charcoal-900 mt-0.5">
                      {a.predicted_condition}
                    </p>
                    <p className="text-[11px] text-charcoal-700/70 mt-0.5">
                      Confidence: <strong>{Math.round(a.confidence * 100)}%</strong> • Severity:{' '}
                      <strong>{a.severity_level}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="px-3 py-1 rounded-lg bg-white border border-cream-300 text-xs font-bold text-charcoal-900">
                    Score: {a.overall_health_score}
                  </span>
                  <button
                    type="button"
                    disabled={loadingDetail}
                    onClick={() => handleViewAssessmentDetail(a.id)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 transition-all"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Recommendations</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Selected Historical Assessment Detail Modal / Drawer */}
      {selectedAssessmentDetail && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/50 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl border border-cream-300 shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-cream-200">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-widest text-sage-600">
                  Saved Assessment #{selectedAssessmentDetail.id}
                </span>
                <h3 className="font-heading font-bold text-2xl text-charcoal-900">
                  {selectedAssessmentDetail.prediction}
                </h3>
                <p className="text-xs text-charcoal-700/60 mt-0.5">
                  Score: <strong>{selectedAssessmentDetail.overall_health_score}/100</strong> • Confidence:{' '}
                  <strong>{Math.round((selectedAssessmentDetail.confidence || 0) * 100)}%</strong> • Severity:{' '}
                  <strong>{selectedAssessmentDetail.severity_level}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedAssessmentDetail(null)}
                className="p-2 rounded-full bg-cream-100 hover:bg-cream-200 text-charcoal-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {selectedAssessmentDetail.image_url && (
              <div className="flex flex-col sm:flex-row gap-4 items-center p-4 rounded-2xl bg-cream-50 border border-cream-200">
                <img
                  src={resolveMediaUrl(selectedAssessmentDetail.image_url)}
                  alt="Saved Skin Assessment"
                  className="w-32 h-32 rounded-2xl object-cover border border-cream-300"
                />
                <div className="space-y-1 text-xs">
                  <p className="font-bold text-charcoal-900">Clinical Summary</p>
                  <ul className="list-disc pl-4 space-y-1 text-charcoal-700/80">
                    {(selectedAssessmentDetail.recommendations || []).map((r: string, idx: number) => (
                      <li key={idx}>{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}

            {selectedAssessmentDetail.virtual_dermatologists && (
              <VirtualDermatologistsSection
                opinions={selectedAssessmentDetail.virtual_dermatologists}
                defaultExpandedAll={false}
              />
            )}
          </div>
        </div>
      )}

      {/* Progress Journal Timeline */}
      {records.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
          <h3 className="font-heading font-semibold text-lg text-charcoal-900">
            Progression Check-in Logs
          </h3>
          <div className="space-y-3">
            {records.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl bg-cream-50/70 border border-cream-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-[10px] font-bold text-sage-600 uppercase tracking-wider">{r.recorded_date}</span>
                  <p className="font-semibold text-xs text-charcoal-900 mt-0.5">{r.concern_tag} • Severity: {r.concern_severity}</p>
                  <p className="text-[11px] text-charcoal-700/70 mt-1">{r.notes}</p>
                </div>
                <div className="flex items-center gap-3 text-right">
                  <span className="px-3 py-1 rounded-lg bg-white border border-cream-300 text-xs font-bold text-charcoal-900">
                    Score: {r.skin_health_score}
                  </span>
                  <span className="px-3 py-1 rounded-lg bg-sage-100 text-sage-800 text-xs font-bold">
                    {r.routine_adherence_pct}% Adherence
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
};
