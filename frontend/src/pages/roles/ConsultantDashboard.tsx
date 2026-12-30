import React, { useState, useEffect } from 'react';
import { Save } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const ConsultantDashboard: React.FC = () => {
  const { success, error } = useToast();
  const [data, setData] = useState<any | null>(null);
  const [selectedClient, setSelectedClient] = useState<any | null>(null);
  const [noteText, setNoteText] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const fetchDashboard = async () => {
    try {
      const res = await apiRequest<any>('/consultant/dashboard');
      setData(res);
      if (res.clients?.length > 0 && !selectedClient) {
        setSelectedClient(res.clients[0]);
        setNoteText(res.clients[0].notes || '');
      }
    } catch (err: unknown) {
      error(err instanceof Error ? err.message : 'Could not load consultant dashboard data.');
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleSaveNotes = async () => {
    if (!selectedClient) return;
    setIsSaving(true);
    try {
      await apiRequest(`/consultant/client-notes/${selectedClient.client_id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ notes: noteText })
      });
      success(`Consultation notes saved for ${selectedClient.full_name}.`);
      fetchDashboard();
    } catch (err: any) {
      error(err.message || "Failed to update notes.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div>
        <span className="text-xs font-bold text-rose-500 uppercase tracking-widest">
          Esthetician & Wellness Portal
        </span>
        <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
          Skincare Consultant Dashboard
        </h1>
        <p className="text-xs text-charcoal-700/60 mt-0.5">
          Monitor client routines, tailor barrier restoration actives, and log clinical notes.
        </p>
      </div>

      {/* 4 Dashboard Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">Total Clients</span>
          <span className="font-heading font-extrabold text-2xl text-charcoal-900">
            {data?.stats?.total_clients ?? 12}
          </span>
          <span className="text-[11px] text-sage-600 block mt-1">Active rosters</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">Active Protocols</span>
          <span className="font-heading font-extrabold text-2xl text-sage-700">
            {data?.stats?.active_plans ?? 12}
          </span>
          <span className="text-[11px] text-charcoal-700/50 block mt-1">In compliance</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">Pending Reviews</span>
          <span className="font-heading font-extrabold text-2xl text-amber-600">
            {data?.stats?.pending_reviews ?? 1}
          </span>
          <span className="text-[11px] text-charcoal-700/50 block mt-1">Check-in due</span>
        </div>

        <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-soft">
          <span className="text-[10px] font-bold uppercase text-charcoal-700/50 block mb-1">Improving Clients</span>
          <span className="font-heading font-extrabold text-2xl text-rose-500">
            {data?.stats?.improving_clients ?? 11}
          </span>
          <span className="text-[11px] text-charcoal-700/50 block mt-1">Score trend positive</span>
        </div>
      </div>

      {/* Main Split: Client List & Detail View */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Client Roster */}
        <div className="lg:col-span-5 p-6 rounded-3xl bg-white border border-cream-300 shadow-card space-y-3">
          <h3 className="font-heading font-semibold text-base text-charcoal-900 mb-2">
            Client Directory
          </h3>
          <div className="space-y-2">
            {data?.clients?.map((c: any) => {
              const isSelected = selectedClient?.client_id === c.client_id;
              return (
                <div
                  key={c.client_id}
                  onClick={() => {
                    setSelectedClient(c);
                    setNoteText(c.notes || '');
                  }}
                  className={`p-4 rounded-2xl border cursor-pointer transition-all hover-lift ${
                    isSelected
                      ? 'bg-sage-50/80 border-sage-300 shadow-soft'
                      : 'bg-cream-50/40 border-cream-200'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-heading font-semibold text-sm text-charcoal-900">{c.full_name}</h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-white text-charcoal-800 border border-cream-200">
                      Score: {c.health_score}
                    </span>
                  </div>
                  <p className="text-[11px] text-charcoal-700/60">
                    {c.skin_type} Skin • Concerns: {c.concerns?.join(', ') || 'Maintenance'}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Client Workspace */}
        <div className="lg:col-span-7 p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
          {selectedClient ? (
            <>
              <div className="flex items-center justify-between pb-4 border-b border-cream-200">
                <div>
                  <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest">
                    Active Client Case
                  </span>
                  <h3 className="font-heading font-bold text-2xl text-charcoal-900 mt-0.5">
                    {selectedClient.full_name}
                  </h3>
                  <p className="text-xs text-charcoal-700/60">{selectedClient.email} • Age: {selectedClient.age_group}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-bold text-sage-800 bg-sage-50 px-3 py-1 rounded-full border border-sage-200">
                    Health Score: {selectedClient.health_score} / 100
                  </span>
                </div>
              </div>

              {/* Clinical Snapshot */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-cream-50 border border-cream-200">
                  <span className="font-semibold text-charcoal-900 block mb-1">Skin Type & Barrier</span>
                  <p className="text-charcoal-700">{selectedClient.skin_type}</p>
                </div>
                <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200">
                  <span className="font-semibold text-rose-900 block mb-1">Declared Allergens</span>
                  <p className="text-rose-800">{selectedClient.allergies?.join(', ') || 'None declared'}</p>
                </div>
              </div>

              {/* Consultant Notes Editor */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-charcoal-800">
                  Consultant Consultation & Active Adjustment Notes
                </label>
                <textarea
                  rows={4}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Record barrier observation, recommended patch tests, and client progress notes..."
                  className="w-full px-4 py-3 rounded-2xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none"
                />
              </div>

              <button
                type="button"
                disabled={isSaving}
                onClick={handleSaveNotes}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-soft transition-all disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSaving ? "Saving Notes..." : "Update Client Case Notes"}</span>
              </button>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-charcoal-700/50">
              Select a client on the left to review assessments and add notes.
            </div>
          )}
        </div>
      </div>

      <MedicalDisclaimer />
    </div>
  );
};
