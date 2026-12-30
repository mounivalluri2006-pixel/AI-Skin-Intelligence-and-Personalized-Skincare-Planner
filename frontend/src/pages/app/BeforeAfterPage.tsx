import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { UploadCloud, Calendar, ScanFace, ArrowLeftRight } from 'lucide-react';
import { apiRequest, apiUpload } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { BeforeAfterSlider } from '../../components/skin/BeforeAfterSlider';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

const API_ORIGIN = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/api\/?$/, '');
const resolveMediaUrl = (url?: string | null) => {
  if (!url) return '';
  if (url.startsWith('http') || url.startsWith('data:')) return url;
  return `${API_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
};

export const BeforeAfterPage: React.FC = () => {
  const { success, error } = useToast();
  const [comparisons, setComparisons] = useState<any[]>([]);
  const [assessmentImages, setAssessmentImages] = useState<any[]>([]);
  const [beforeAssessmentId, setBeforeAssessmentId] = useState<number | null>(null);
  const [afterAssessmentId, setAfterAssessmentId] = useState<number | null>(null);

  const [isUploading, setIsUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);

  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);
  const [concernTag, setConcernTag] = useState("Acne Care & Redness Reduction");
  const [notes, setNotes] = useState("");

  const fetchComparisons = async () => {
    try {
      const [galleryRes, histRes] = await Promise.all([
        apiRequest<any[]>('/progress/before-after'),
        apiRequest<any>('/progress/assessments-history').catch(() => null),
      ]);
      setComparisons(galleryRes);

      const imgs = histRes?.assessments_with_images || [];
      setAssessmentImages(imgs);
      if (imgs.length >= 2) {
        setBeforeAssessmentId(imgs[imgs.length - 2].id);
        setAfterAssessmentId(imgs[imgs.length - 1].id);
      } else if (imgs.length === 1) {
        setBeforeAssessmentId(imgs[0].id);
        setAfterAssessmentId(imgs[0].id);
      }
    } catch (err) {
      console.error("Before/After fetch error:", err);
    }
  };

  useEffect(() => {
    fetchComparisons();
  }, []);

  const beforeAssessment = assessmentImages.find((a) => a.id === beforeAssessmentId) || null;
  const afterAssessment = assessmentImages.find((a) => a.id === afterAssessmentId) || null;

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!beforeFile || !afterFile) {
      error("Please select both a Before image and an After image.");
      return;
    }

    setIsUploading(true);
    const formData = new FormData();
    formData.append("before_image", beforeFile);
    formData.append("after_image", afterFile);
    formData.append("concern_tag", concernTag);
    formData.append("notes", notes);

    try {
      await apiUpload('/progress/before-after', formData);
      success("Before & After visual record added successfully!");
      setShowUploadModal(false);
      setBeforeFile(null);
      setAfterFile(null);
      setNotes("");
      fetchComparisons();
    } catch (err: any) {
      error(err.message || "Failed to upload comparison photos.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-rose-500 uppercase tracking-widest">
            Visual Skin Evolution
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Before & After Comparison
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Compare your saved skin assessment images side-by-side across any two assessment dates.
          </p>
        </div>

        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-card transition-all self-start sm:self-auto"
        >
          <UploadCloud className="w-4 h-4 text-rose-300" />
          <span>Upload Progress Photos</span>
        </button>
      </div>

      {/* Assessment-Based Date-Selectable Side-by-Side Comparison */}
      {assessmentImages.length > 0 ? (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-cream-200">
              <div>
                <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-sage-600" />
                  <span>Permanent Assessment Image History ({assessmentImages.length} Saved Scans)</span>
                </span>
                <h2 className="font-heading font-bold text-xl text-charcoal-900 mt-0.5">
                  Side-by-Side Skin Condition Comparison
                </h2>
              </div>

              {/* Date Pair Selectors */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block text-[10px] font-bold text-charcoal-700/60 uppercase mb-1">
                    Compare Date A (Previous)
                  </label>
                  <select
                    value={beforeAssessmentId ?? ''}
                    onChange={(e) => setBeforeAssessmentId(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs font-semibold text-charcoal-900"
                  >
                    {assessmentImages.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.display_date} — {item.predicted_condition} ({item.overall_health_score})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-charcoal-700/60 uppercase mb-1">
                    Compare Date B (Latest)
                  </label>
                  <select
                    value={afterAssessmentId ?? ''}
                    onChange={(e) => setAfterAssessmentId(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs font-semibold text-charcoal-900"
                  >
                    {assessmentImages.map((item) => (
                      <option key={item.id} value={item.id}>
                        {item.display_date} — {item.predicted_condition} ({item.overall_health_score})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Side-by-Side Image Grid */}
            {beforeAssessment && afterAssessment && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 rounded-2xl bg-cream-50/70 border border-cream-300 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-charcoal-900 text-cream-100 text-[10px] font-bold uppercase">
                      Previous / Baseline
                    </span>
                    <span className="text-xs font-semibold text-charcoal-700">{beforeAssessment.display_date}</span>
                  </div>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-cream-300 bg-cream-100">
                    <img
                      src={resolveMediaUrl(beforeAssessment.image_url)}
                      alt={`Assessment ${beforeAssessment.display_date}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-charcoal-900">{beforeAssessment.predicted_condition}</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-cream-300 font-semibold text-charcoal-800">
                      Score: {beforeAssessment.overall_health_score} • {beforeAssessment.severity_level}
                    </span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-sage-50/50 border border-sage-300 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full bg-sage-700 text-white text-[10px] font-bold uppercase">
                      Latest / Selected
                    </span>
                    <span className="text-xs font-semibold text-charcoal-700">{afterAssessment.display_date}</span>
                  </div>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-sage-300 bg-cream-100">
                    <img
                      src={resolveMediaUrl(afterAssessment.image_url)}
                      alt={`Assessment ${afterAssessment.display_date}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-charcoal-900">{afterAssessment.predicted_condition}</span>
                    <span className="px-2 py-0.5 rounded-lg bg-white border border-sage-300 font-semibold text-sage-800">
                      Score: {afterAssessment.overall_health_score} • {afterAssessment.severity_level}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Interactive Draggable Slider for Selected Assessment Pair */}
          {beforeAssessment && afterAssessment && (
            <BeforeAfterSlider
              beforeImage={resolveMediaUrl(beforeAssessment.image_url)}
              afterImage={resolveMediaUrl(afterAssessment.image_url)}
              beforeDate={beforeAssessment.display_date}
              afterDate={afterAssessment.display_date}
              concernTag={`${beforeAssessment.predicted_condition} → ${afterAssessment.predicted_condition}`}
              notes={`Score change: ${(
                afterAssessment.overall_health_score - beforeAssessment.overall_health_score
              ).toFixed(1)} pts (${beforeAssessment.severity_level} → ${afterAssessment.severity_level} severity).`}
            />
          )}
        </div>
      ) : (
        <div className="p-8 rounded-3xl bg-white border border-cream-300 shadow-card text-center space-y-3">
          <ScanFace className="w-10 h-10 text-sage-600 mx-auto" />
          <h3 className="font-heading font-bold text-lg text-charcoal-900">
            No Skin Assessment Images Saved Yet
          </h3>
          <p className="text-xs text-charcoal-700/60 max-w-md mx-auto">
            Upload skin images in AI Skin Analysis to automatically preserve every photo and compare your skin across dates.
          </p>
          <Link
            to="/skin-analysis"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800"
          >
            <ScanFace className="w-4 h-4 text-rose-300" />
            <span>Run AI Skin Analysis</span>
          </Link>
        </div>
      )}

      {/* Manual Uploaded Comparison Sliders List */}
      {comparisons.length > 0 && (
        <div className="space-y-6">
          <h3 className="font-heading font-bold text-lg text-charcoal-900 flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4 text-sage-600" />
            <span>Saved Comparison Pairs</span>
          </h3>
          {comparisons.map((item, idx) => (
            <BeforeAfterSlider
              key={item.id || idx}
              beforeImage={resolveMediaUrl(item.before_image_path)}
              afterImage={resolveMediaUrl(item.after_image_path)}
              beforeDate={item.recorded_date ? `Baseline` : 'Day 1'}
              afterDate={item.recorded_date ? `${item.recorded_date}` : 'Day 28'}
              concernTag={item.concern_tag}
              notes={item.notes}
            />
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl border border-cream-300 shadow-card max-w-lg w-full p-6 sm:p-8 space-y-4">
            <h3 className="font-heading font-bold text-xl text-charcoal-900">
              Upload Progress Photo Pair
            </h3>
            <p className="text-xs text-charcoal-700/60">
              Provide before and after photos under consistent natural lighting.
            </p>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">Before Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => setBeforeFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-charcoal-700 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cream-200 file:text-charcoal-900 hover:file:bg-cream-300 cursor-pointer"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-charcoal-800 mb-1">After Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    required
                    onChange={(e) => setAfterFile(e.target.files?.[0] || null)}
                    className="w-full text-xs text-charcoal-700 file:mr-2 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cream-200 file:text-charcoal-900 hover:file:bg-cream-300 cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">Concern Category</label>
                <select
                  value={concernTag}
                  onChange={(e) => setConcernTag(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs text-charcoal-900 focus:outline-none"
                >
                  <option value="Acne Care & Redness Reduction">Acne Care & Redness Reduction</option>
                  <option value="Post-Inflammatory Hyperpigmentation">Post-Inflammatory Hyperpigmentation</option>
                  <option value="Skin Barrier Hydration & Texture">Skin Barrier Hydration & Texture</option>
                  <option value="Fine Lines & Smoothing">Fine Lines & Smoothing</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-1">Notes & Observations</label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g., 4 weeks of consistent Niacinamide + Ceramide nightly care..."
                  className="w-full px-3 py-2 rounded-xl border border-cream-300 bg-cream-50 text-xs text-charcoal-900 focus:outline-none"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUploadModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-cream-300 text-xs font-semibold text-charcoal-700 hover:bg-cream-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploading}
                  className="flex-1 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 disabled:opacity-50"
                >
                  {isUploading ? "Uploading..." : "Save Comparison"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
};
