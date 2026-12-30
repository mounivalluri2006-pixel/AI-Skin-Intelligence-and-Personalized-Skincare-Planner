import React, { useState, useEffect } from 'react';
import { FileSpreadsheet, Download, FileText, Sparkles, CheckCircle2, Calendar } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { ReportItem } from '../../types';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const ReportsPage: React.FC = () => {
  const { success, error } = useToast();
  const [reports, setReports] = useState<ReportItem[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedType, setSelectedType] = useState('COMPREHENSIVE');

  const fetchReports = async () => {
    try {
      const data = await apiRequest<ReportItem[]>('/reports');
      setReports(data);
    } catch (err) {
      console.error("Fetch reports error:", err);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleGenerateReport = async () => {
    setIsGenerating(true);
    try {
      const res = await apiRequest<any>('/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report_type: selectedType })
      });
      success("Report generated successfully with PDF and Excel downloads ready!");
      fetchReports();
    } catch (err: any) {
      error(err.message || "Could not generate report.");
    } finally {
      setIsGenerating(false);
    }
  };

  const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Clinical Documentation
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Skin Intelligence Reports & Exports
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Export comprehensive PDF summaries and structured Excel datasets for your records.
          </p>
        </div>
      </div>

      {/* Report Generator Box */}
      <div className="p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
        <h3 className="font-heading font-semibold text-lg text-charcoal-900">
          Generate New Skincare Report
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { type: 'COMPREHENSIVE', title: 'Comprehensive Skin Intelligence Report', desc: 'Full profile, 5-factor score breakdown, and personalized AM/PM protocols' },
            { type: 'ROUTINE', title: 'Personalized Routine Blueprint', desc: 'Step-by-step active formulation and weekly calendar instructions' },
            { type: 'PROGRESS', title: 'Progress & Metric Report', desc: 'Time-series health score trends, adherence percentages, and hydration records' },
          ].map((r) => (
            <div
              key={r.type}
              onClick={() => setSelectedType(r.type)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all hover-lift ${
                selectedType === r.type
                  ? 'bg-charcoal-900 text-cream-100 border-charcoal-900 shadow-soft'
                  : 'bg-cream-50 text-charcoal-800 border-cream-300'
              }`}
            >
              <h4 className="font-heading font-semibold text-sm mb-1">{r.title}</h4>
              <p className={`text-[11px] leading-relaxed ${selectedType === r.type ? 'text-cream-200/70' : 'text-charcoal-700/60'}`}>
                {r.desc}
              </p>
            </div>
          ))}
        </div>

        <button
          type="button"
          disabled={isGenerating}
          onClick={handleGenerateReport}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-card transition-all disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4 text-rose-300" />
          <span>{isGenerating ? "Compiling Report..." : "Generate PDF & Excel Report"}</span>
        </button>
      </div>

      {/* Reports Archive */}
      <div className="p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
        <h3 className="font-heading font-semibold text-lg text-charcoal-900">
          Generated Document Archive
        </h3>

        <div className="divide-y divide-cream-100 border border-cream-200 rounded-2xl overflow-hidden">
          {reports.map((rep) => (
            <div key={rep.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-cream-50/40">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest block">
                  {rep.report_type} • {rep.created_at}
                </span>
                <h4 className="font-heading font-semibold text-sm text-charcoal-900">{rep.title}</h4>
                <p className="text-xs text-charcoal-700/70">
                  Includes complete algorithmic scoring, allergen verification, and active guidance.
                </p>
              </div>

              {/* Download Buttons */}
              <div className="flex items-center gap-2 flex-shrink-0">
                <a
                  href={`${API_BASE}/reports/${rep.id}/download-pdf`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 transition-all shadow-soft"
                >
                  <FileText className="w-3.5 h-3.5 text-rose-300" />
                  <span>Download PDF</span>
                </a>

                <a
                  href={`${API_BASE}/reports/${rep.id}/download-excel`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-cream-300 text-charcoal-800 text-xs font-semibold hover:bg-cream-100 transition-all shadow-soft"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-sage-600" />
                  <span>Export Excel</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      <MedicalDisclaimer />
    </div>
  );
};
