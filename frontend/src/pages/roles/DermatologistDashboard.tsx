import React, { useState, useEffect } from 'react';
import { AlertTriangle, Save } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const DermatologistDashboard: React.FC = () => {
  const { success, error } = useToast();
  const [data, setData] = useState<any | null>(null);
  const [virtualDerms, setVirtualDerms] = useState<any[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [clinicalNotes, setClinicalNotes] = useState('');
  const [reviewStatus, setReviewStatus] = useState('REVIEWED');
  const [isSaving, setIsSaving] = useState(false);

  const fetchDashboard = async () => {
    try {
      const [res, vdRes] = await Promise.all([
        apiRequest<any>('/dermatologist/dashboard'),
        apiRequest<any>('/skin/virtual-dermatologists').catch(() => null),
      ]);
      setData(res);
      if (vdRes?.profiles) setVirtualDerms(vdRes.profiles);
      if (res.patients?.length > 0 && !selectedPatient) {
        setSelectedPatient(res.patients[0]);
        setClinicalNotes(res.patients[0].clinical_notes || '');
        setReviewStatus(res.patients[0].review_status || 'REVIEWED');
      }
    } catch (err) {
      error('Could not load dermatologist dashboard data.');
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleSaveReview = async () => {
    if (!selectedPatient) return;
    setIsSaving(true);
    try {
      await apiRequest(`/dermatologist/patient-review/${selectedPatient.patient_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clinical_notes: clinicalNotes, review_status: reviewStatus })
      });
      success(`Clinical review logged for ${selectedPatient.full_name}.`);
      fetchDashboard();
    } catch (err: any) {
      error(err.message || "Failed to record review.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">
            Physician Clinical Portal
          </span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-100 text-blue-800 uppercase">
            MD Board Verified
          </span>
        </div>
        <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
          Dermatologist Clinical Review
        </h1>
        <p className="text-xs text-charcoal-700/60 mt-0.5">
          Evaluate AI-assisted skin condition screenings, confirm active contraindications, and record clinical recommendations.
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">Total Patients</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal-900">
            {data?.stats?.total_patients ?? 12}
          </span>
          <span className="text-[11px] text-charcoal-700/50 block mt-1">Assigned records</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">Pending Physician Review</span>
          <span className="font-heading font-extrabold text-2xl text-amber-600">
            {data?.stats?.pending_clinical_reviews ?? 1}
          </span>
          <span className="text-[11px] text-amber-700 block mt-1">Professional Review Required</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">Flagged Conditions</span>
          <span className="font-heading font-extrabold text-2xl text-rose-500">
            {data?.stats?.flagged_conditions ?? 1}
          </span>
          <span className="text-[11px] text-rose-600 block mt-1">High erythema / acne</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">Cleared / Reviewed</span>
          <span className="font-heading font-extrabold text-2xl text-sage-700">
            {data?.stats?.cleared_patients ?? 11}
          </span>
          <span className="text-[11px] text-sage-600 block mt-1">Protocols certified</span>
        </div>
      </div>

      {/* Main Patient Review Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Patient List */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-cream-300 shadow-card space-y-3">
          <h3 className="font-heading font-semibold text-base text-charcoal-900 mb-2">
            Patient Queue
          </h3>
          <div className="space-y-2">
            {data?.patients?.map((p: any) => {
              const isSelected = selectedPatient?.patient_id === p.patient_id;
              return (
                <div
                  key={p.patient_id}
                  onClick={() => {
                    setSelectedPatient(p);
                    setClinicalNotes(p.clinical_notes || '');
                    setReviewStatus(p.review_status || 'REVIEWED');
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all hover-lift ${
                    isSelected
                      ? 'bg-blue-50/70 border-blue-300 shadow-soft'
                      : 'bg-cream-50/40 border-cream-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-heading font-semibold text-sm text-charcoal-900">{p.full_name}</h4>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        p.review_status === 'REVIEWED'
                          ? 'bg-sage-100 text-sage-800'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {p.review_status === 'REVIEWED' ? 'Reviewed' : 'Professional Review Required'}
                    </span>
                  </div>
                  <p className="text-[11px] text-charcoal-700/60">
                    AI Finding: <strong>{p.prediction_condition}</strong> • Score: {p.health_score}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Patient Clinical Workspace */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
          {selectedPatient ? (
            <>
              <div className="flex items-center justify-between pb-4 border-b border-cream-200">
                <div>
                  <span className="text-[10px] font-bold text-blue-600 uppercase tracking-widest">
                    Clinical Patient Review
                  </span>
                  <h3 className="font-heading font-bold text-2xl text-charcoal-900 mt-0.5">
                    {selectedPatient.full_name}
                  </h3>
                  <p className="text-xs text-charcoal-700/60">{selectedPatient.email} • {selectedPatient.skin_type} Skin</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-sage-800 bg-sage-50 px-3 py-1 rounded-full border border-sage-200">
                    Health Score: {selectedPatient.health_score} / 100
                  </span>
                </div>
              </div>

              {/* Advisory AI Finding Banner */}
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1">
                <div className="flex items-center gap-2 font-bold text-amber-900">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                  <span>AI Computer Vision Advisory Finding</span>
                </div>
                <p className="text-[11px] leading-relaxed pl-6 text-amber-900/80">
                  Model indicates elevated probability for <em>"{selectedPatient.prediction_condition}"</em> with localized T-zone microcomedones. <strong>This finding is an advisory screening input for clinical confirmation and not a final diagnosis.</strong>
                </p>
              </div>

              {/* Review Status Selector */}
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1.5">
                  Dermatologist Review Classification
                </label>
                <div className="flex gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setReviewStatus('REVIEWED')}
                    className={`px-4 py-2 rounded-xl border transition-all ${
                      reviewStatus === 'REVIEWED'
                        ? 'bg-sage-600 text-white border-sage-600 shadow-soft'
                        : 'bg-cream-100 text-charcoal-700 hover:bg-cream-200 border-cream-200'
                    }`}
                  >
                    Reviewed & Certified Safe
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewStatus('ACTION_REQUIRED')}
                    className={`px-4 py-2 rounded-xl border transition-all ${
                      reviewStatus === 'ACTION_REQUIRED'
                        ? 'bg-rose-500 text-white border-rose-500 shadow-soft'
                        : 'bg-cream-100 text-charcoal-700 hover:bg-cream-200 border-cream-200'
                    }`}
                  >
                    Action Required / Adjust Actives
                  </button>
                </div>
              </div>

              {/* Dermatologist Notes Form */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-charcoal-800">
                  Clinical Recommendations & Medical Assessment
                </label>
                <textarea
                  rows={4}
                  value={clinicalNotes}
                  onChange={(e) => setClinicalNotes(e.target.value)}
                  placeholder="Record prescription or OTC recommendations, active ingredient precautions, and follow-up guidance..."
                  className="w-full px-4 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveReview}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-soft transition-all disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? "Saving Clinical Review..." : "Confirm & Save Clinical Review"}</span>
              </button>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-charcoal-700/50">
              Select a patient on the left to review their assessment.
            </div>
          )}
        </div>
      </div>

      {/* 10 Virtual AI Dermatologist Profiles Panel */}
      {virtualDerms.length > 0 && (
        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-cream-200">
            <div>
              <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest block">
                Automated Panel Coverage
              </span>
              <h2 className="font-heading font-bold text-xl text-charcoal-900 mt-0.5">
                10 Virtual AI Dermatologist Profiles
              </h2>
              <p className="text-xs text-charcoal-700/60 mt-0.5">
                Every registered user assessment is evaluated simultaneously across all 10 AI dermatologist specializations using the same underlying vision prediction.
              </p>
            </div>
            <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-sage-100 text-sage-800 text-xs font-bold">
              {virtualDerms.length} Active AI Profiles
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
            {virtualDerms.map((doc) => (
              <div
                key={doc.id}
                className="p-4 rounded-2xl bg-cream-50/70 border border-cream-200 space-y-2 hover:border-sage-400 transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={doc.avatar_url}
                    alt={doc.name}
                    className="w-10 h-10 rounded-xl object-cover border border-cream-300 flex-shrink-0"
                  />
                  <div className="min-w-0">
                    <h4 className="font-heading font-bold text-xs text-charcoal-900 truncate">
                      {doc.name}
                    </h4>
                    <p className="text-[10px] font-semibold text-sage-700 truncate">
                      {doc.specialization}
                    </p>
                  </div>
                </div>
                <p className="text-[10px] text-charcoal-700/75 leading-relaxed line-clamp-3">
                  {doc.approach}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
};
