import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  Camera,
  ScanFace,
  Flame,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Layers,
  ArrowRight,
  Info,
  RefreshCw,
  Sun,
  Moon,
  Calendar,
  Wallet,
  DollarSign,
  Star,
  ShieldCheck,
  HeartPulse,
  Droplets,
  Zap,
  TrendingUp,
  Tag,
  ShoppingBag,
  Sliders,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
  RotateCcw
} from 'lucide-react';
import { apiUpload, apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { AIScanLoading } from '../../components/common/LoadingSkeleton';
import { GradCAMViewer } from '../../components/skin/GradCAMViewer';
import { VirtualDermatologistsSection } from '../../components/skin/VirtualDermatologistsSection';
import { ProductConsensusChart } from '../../components/skin/ProductConsensusChart';
import { SkinAnalyzeResponse, RoutineStep, Product, BudgetPlanTier, ConcernItem } from '../../types';

const PRESET_CHARACTERISTICS = [
  {
    name: "Follicular Pore Congestion & Comedones",
    severity: "Moderate" as const,
    actives: ["Salicylic Acid (BHA 2%)", "Niacinamide 10%", "Zinc PCA 1%"],
    protocol: "Apply targeted BHA solution alternate evenings to dissolve sebum impactions."
  },
  {
    name: "Micro-Vascular Erythema & Cutaneous Flushing",
    severity: "High" as const,
    actives: ["Centella Asiatica (Cica 95%)", "Madecassoside", "Azelaic Acid 10%"],
    protocol: "Soothe facial capillary dilation with gentle calming serum; avoid mechanical scrubs."
  },
  {
    name: "Trans-Epidermal Water Loss (TEWL) & Xerosis",
    severity: "High" as const,
    actives: ["Ceramides (3:1:1 Ratio)", "Hyaluronic Acid", "Colloidal Oatmeal"],
    protocol: "Layer multi-weight hyaluronic acid onto damp skin, sealed with rich ceramide cream."
  },
  {
    name: "Epidermal Dyschromia & Melanin Clustering",
    severity: "Moderate" as const,
    actives: ["Vitamin C (15%)", "Alpha Arbutin 2%", "Tranexamic Acid"],
    protocol: "Apply morning antioxidant brightening serum under daily broad-spectrum SPF 50+."
  },
  {
    name: "Keratinocyte Surface Micro-Roughness",
    severity: "Moderate" as const,
    actives: ["Lactic Acid 5%", "Gluconolactone (PHA)", "Plant Squalane"],
    protocol: "Incorporate mild chemical exfoliant twice weekly followed by lipid hydration."
  },
  {
    name: "Sebaceous Hyper-Secretion & Specular Shine",
    severity: "Moderate" as const,
    actives: ["Zinc PCA 1%", "Niacinamide", "Silica Microspheres"],
    protocol: "Use lightweight oil-free water gel and mattifying mineral sunscreen."
  }
];

export const SkinAnalysisPage: React.FC = () => {
  const { success, error, info } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [analysisResult, setAnalysisResult] = useState<SkinAnalyzeResponse | null>(null);

  // Active sub-views inside the analysis result
  const [activeSkinType, setActiveSkinType] = useState<string>('Combination');
  const [routineTab, setRoutineTab] = useState<'MORNING' | 'EVENING' | 'WEEKLY'>('MORNING');
  const [selectedBudgetTier, setSelectedBudgetTier] = useState<'Budget' | 'Moderate' | 'Premium'>('Moderate');

  // Interactive Assessment Adjustment States
  const [isEditingConfidence, setIsEditingConfidence] = useState(false);
  const [isAddingConcern, setIsAddingConcern] = useState(false);
  const [newConcernName, setNewConcernName] = useState('');
  const [newConcernSeverity, setNewConcernSeverity] = useState<'Low' | 'Moderate' | 'High'>('Moderate');
  const [newConcernActives, setNewConcernActives] = useState('');
  const [newConcernProtocol, setNewConcernProtocol] = useState('');
  const [isAddingRecommendation, setIsAddingRecommendation] = useState(false);
  const [newRecommendationText, setNewRecommendationText] = useState('');

  const processSelectedFile = (file: File) => {
    const validFormats = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!validFormats.includes(file.type)) {
      error("Unsupported format. Please upload a clear JPG, JPEG, or PNG facial image.");
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      error("Image file size exceeds 15MB limit.");
      return;
    }

    setSelectedFile(file);
    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
    setAnalysisResult(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) {
      processSelectedFile(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) {
      error("Please upload or take a facial image first.");
      return;
    }

    setIsAnalyzing(true);
    setScanStep(1);

    const timer1 = setTimeout(() => setScanStep(2), 700);
    const timer2 = setTimeout(() => setScanStep(3), 1400);
    const timer3 = setTimeout(() => setScanStep(4), 2100);

    const formData = new FormData();
    formData.append("image", selectedFile);

    try {
      const res = await apiUpload<SkinAnalyzeResponse>('/skin/analyze', formData);
      setAnalysisResult(res);
      setActiveSkinType(res.skin_type);
      if (res.budget_tier) setSelectedBudgetTier(res.budget_tier);
      success("Skin assessment complete!");
    } catch (err: any) {
      error(err.message || "AI analysis is temporarily unavailable. Please try again.");
    } finally {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      setIsAnalyzing(false);
    }
  };

  // Synchronize interactive updates with backend simulation engine
  const syncSimulatedAssessment = async (updates: {
    skin_type?: string;
    condition?: string;
    confidence?: number;
    concerns?: ConcernItem[];
    recommendations?: string[];
  }) => {
    if (!analysisResult) return;
    const currentType = updates.skin_type || activeSkinType;
    const currentCondition = updates.condition || analysisResult.prediction;
    const currentConfidence = updates.confidence !== undefined ? updates.confidence : analysisResult.confidence;
    const currentConcerns = updates.concerns || analysisResult.concerns;
    const currentRecommendations = updates.recommendations || analysisResult.recommendations;

    // Immediate optimistic local update
    setAnalysisResult((prev) =>
      prev
        ? {
            ...prev,
            skin_type: currentType,
            prediction: currentCondition,
            confidence: currentConfidence,
            concerns: currentConcerns,
            recommendations: currentRecommendations
          }
        : null
    );

    setIsSimulating(true);
    try {
      const res = await apiRequest<SkinAnalyzeResponse>('/skin/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skin_type: currentType,
          condition: currentCondition,
          confidence: currentConfidence,
          concerns: currentConcerns,
          recommendations: currentRecommendations,
          budget_tier: selectedBudgetTier,
          image_metrics: analysisResult.image_metrics
        })
      });

      setAnalysisResult((prev) => ({
        ...res,
        prediction: currentCondition,
        confidence: currentConfidence,
        concerns: currentConcerns,
        recommendations: currentRecommendations,
        gradcam_base64: prev?.gradcam_base64 || res.gradcam_base64,
      }));
      if (updates.skin_type) setActiveSkinType(updates.skin_type);
    } catch (err: any) {
      error(err.message || "Failed to synchronize assessment updates.");
    } finally {
      setIsSimulating(false);
    }
  };

  // Switch skin types dynamically to recalculate score, routine, products, and budget
  const handleSwitchSkinType = async (newType: string) => {
    setActiveSkinType(newType);
    setIsSimulating(true);

    try {
      const res = await apiRequest<SkinAnalyzeResponse>('/skin/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skin_type: newType,
          budget_tier: selectedBudgetTier,
          image_metrics: analysisResult?.image_metrics
        })
      });

      setAnalysisResult((prev) => ({
        ...res,
        gradcam_base64: prev?.gradcam_base64 || res.gradcam_base64,
      }));
      info(`Re-evaluated skin diagnosis for ${newType} skin!`);
    } catch (err: any) {
      error(err.message || "Failed to switch skin type.");
    } finally {
      setIsSimulating(false);
    }
  };

  // Switch condition from top predictions or custom selection
  const handleSelectCondition = (condName: string, conf?: number) => {
    if (!analysisResult) return;
    const targetConf = conf !== undefined ? conf : 0.88;
    syncSimulatedAssessment({ condition: condName, confidence: targetConf });
    info(`Switched diagnostic condition to: ${condName}`);
  };

  // Adjust confidence score percentage
  const handleUpdateConfidence = (newConf: number) => {
    if (!analysisResult) return;
    setAnalysisResult((prev) => (prev ? { ...prev, confidence: newConf } : null));
    syncSimulatedAssessment({ confidence: newConf });
  };

  // Cycle severity on an epidermal characteristic card
  const handleCycleSeverity = (concernIndex: number) => {
    if (!analysisResult) return;
    const cycleMap: Record<string, 'Low' | 'Moderate' | 'High'> = {
      Low: 'Moderate',
      Moderate: 'High',
      High: 'Low'
    };
    const updated = analysisResult.concerns.map((c, idx) => {
      if (idx === concernIndex) {
        return { ...c, severity: cycleMap[c.severity] || 'Moderate' };
      }
      return c;
    });
    syncSimulatedAssessment({ concerns: updated });
    info(`Updated severity to ${updated[concernIndex].severity}!`);
  };

  // Remove an epidermal characteristic
  const handleRemoveConcern = (concernIndex: number) => {
    if (!analysisResult) return;
    const removedName = analysisResult.concerns[concernIndex]?.concern_name;
    const updated = analysisResult.concerns.filter((_, idx) => idx !== concernIndex);
    syncSimulatedAssessment({ concerns: updated });
    info(`Removed "${removedName}". (${updated.length} characteristics remaining)`);
  };

  // Add an epidermal characteristic (custom or preset)
  const handleAddConcern = (presetItem?: typeof PRESET_CHARACTERISTICS[0]) => {
    if (!analysisResult) return;
    let newConcern: ConcernItem;

    if (presetItem) {
      newConcern = {
        concern_name: presetItem.name,
        severity: presetItem.severity,
        confidence: 0.86,
        description: `Clinically evaluated epidermal marker: ${presetItem.name}.`,
        recommended_care: presetItem.protocol,
        key_ingredients: presetItem.actives,
        routine_suggestions: presetItem.protocol
      };
    } else {
      if (!newConcernName.trim()) {
        error("Please enter a characteristic name.");
        return;
      }
      newConcern = {
        concern_name: newConcernName.trim(),
        severity: newConcernSeverity,
        confidence: 0.85,
        description: `Observed epidermal condition marker: ${newConcernName.trim()}.`,
        recommended_care: newConcernProtocol.trim() || "Incorporate active barrier support formulation.",
        key_ingredients: newConcernActives.split(',').map((s) => s.trim()).filter(Boolean),
        routine_suggestions: newConcernProtocol.trim()
      };
      setNewConcernName('');
      setNewConcernActives('');
      setNewConcernProtocol('');
      setIsAddingConcern(false);
    }

    const updated = [...analysisResult.concerns, newConcern];
    syncSimulatedAssessment({ concerns: updated });
    success(`Added characteristic: ${newConcern.concern_name}!`);
  };

  // Remove a clinical recommendation rule
  const handleRemoveRecommendation = (recIndex: number) => {
    if (!analysisResult) return;
    const updated = analysisResult.recommendations.filter((_, idx) => idx !== recIndex);
    syncSimulatedAssessment({ recommendations: updated });
    info("Removed clinical protocol rule.");
  };

  // Add a custom clinical care recommendation rule
  const handleAddRecommendation = () => {
    if (!analysisResult || !newRecommendationText.trim()) return;
    const updated = [...analysisResult.recommendations, newRecommendationText.trim()];
    setNewRecommendationText('');
    setIsAddingRecommendation(false);
    syncSimulatedAssessment({ recommendations: updated });
    success("Added custom clinical care recommendation!");
  };

  // Regenerate recommendations with AI recommendation engine
  const handleRegenerateRecommendations = async () => {
    if (!analysisResult) return;
    setIsSimulating(true);
    try {
      const res = await apiRequest<SkinAnalyzeResponse>('/skin/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skin_type: activeSkinType,
          condition: analysisResult.prediction,
          confidence: analysisResult.confidence,
          concerns: analysisResult.concerns,
          budget_tier: selectedBudgetTier,
          image_metrics: analysisResult.image_metrics
        })
      });
      setAnalysisResult((prev) => (prev ? { ...prev, recommendations: res.recommendations } : null));
      success("Regenerated clinical care protocol recommendations!");
    } catch (err: any) {
      error(err.message || "Failed to regenerate recommendations.");
    } finally {
      setIsSimulating(false);
    }
  };

  // Quick Demo Simulation without file upload
  const handleQuickDemo = async (type: string = 'Combination') => {
    setIsSimulating(true);
    setActiveSkinType(type);

    // Provide a sample image preview for demonstration
    setImagePreview("https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80");

    try {
      const res = await apiRequest<SkinAnalyzeResponse>('/skin/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          skin_type: type,
          budget_tier: selectedBudgetTier
        })
      });
      setAnalysisResult(res);
      success(`Loaded simulated analysis for ${type} skin!`);
    } catch (err: any) {
      error(err.message || "Could not load demo simulation.");
    } finally {
      setIsSimulating(false);
    }
  };

  const resetUpload = () => {
    setSelectedFile(null);
    setImagePreview(null);
    setAnalysisResult(null);
  };

  // Routine steps to display based on active period tab
  const displayedRoutineSteps: RoutineStep[] =
    routineTab === 'MORNING'
      ? analysisResult?.personalized_routine?.morning_steps || []
      : routineTab === 'EVENING'
        ? analysisResult?.personalized_routine?.evening_steps || []
        : analysisResult?.personalized_routine?.weekly_steps || [];

  // Active budget plan details
  const activeBudgetPlan: BudgetPlanTier | undefined =
    analysisResult?.budget_plan?.[selectedBudgetTier];

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-rose-500 uppercase tracking-widest">

          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            AI Skin Image Analysis
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5 max-w-2xl">

          </p>
        </div>

        {/* Quick Demo Action & Model Status */}
        <div className="flex flex-wrap items-center gap-2">
          {!analysisResult && (
            <button
              onClick={() => handleQuickDemo('Combination')}
              className="px-3.5 py-1.5 rounded-xl bg-sage-50 text-sage-800 border border-sage-200 text-xs font-semibold hover:bg-sage-100 transition-all flex items-center gap-1.5 shadow-soft"
            >
              <Zap className="w-3.5 h-3.5 text-amber-500" />
              <span>Explore Live Demo</span>
            </button>
          )}

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-cream-300 shadow-soft text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="font-semibold text-charcoal-800">
              {analysisResult ? analysisResult.model_status : "Inference Engine Connected"}
            </span>
          </div>
        </div>
      </div>

      {/* Main Analysis Layout: LEFT (Upload) & RIGHT (Results) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* LEFT COLUMN: Image Upload Area */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-6 rounded-3xl bg-white/90 border border-cream-300 shadow-card backdrop-blur-md">
            <h3 className="font-heading font-semibold text-base text-charcoal-900 mb-1">
              Facial Image Capture
            </h3>
            <p className="text-xs text-charcoal-700/60 mb-4">
              Upload a clear front-facing facial photo without heavy makeup or filters in natural lighting.
            </p>

            {/* Dropzone or Preview */}
            {!imagePreview ? (
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-cream-300 rounded-2xl p-8 text-center cursor-pointer hover:border-sage-400 hover:bg-cream-50/50 transition-all group"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/jpg,image/webp"
                  capture="user"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div className="w-14 h-14 rounded-2xl bg-cream-100 flex items-center justify-center text-sage-600 mx-auto mb-3 group-hover:scale-105 transition-transform shadow-soft">
                  <UploadCloud className="w-7 h-7" />
                </div>
                <p className="font-heading font-semibold text-sm text-charcoal-900 mb-1">
                  Click to upload or drag & drop
                </p>
                <p className="text-[11px] text-charcoal-700/50">
                  Supports JPG, JPEG, PNG, WEBP (up to 15MB)
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative aspect-square rounded-2xl overflow-hidden shadow-soft border border-cream-300 bg-cream-100">
                  <img
                    src={imagePreview}
                    alt="Facial Preview"
                    className="w-full h-full object-cover"
                  />
                  <button
                    onClick={resetUpload}
                    className="absolute top-3 right-3 px-2.5 py-1 rounded-lg bg-black/60 backdrop-blur-md text-white text-[11px] font-semibold hover:bg-black/80 transition-all flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Reset</span>
                  </button>
                </div>

                {!isAnalyzing && selectedFile && (
                  <button
                    onClick={handleAnalyze}
                    className="w-full py-3.5 rounded-2xl bg-charcoal-900 text-cream-100 text-xs font-bold hover:bg-charcoal-800 hover-lift shadow-card transition-all flex items-center justify-center gap-2"
                  >
                    <ScanFace className="w-4 h-4 text-rose-300" />
                    <span>Run AI Skin Assessment</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Privacy note */}
            <p className="text-[11px] text-charcoal-700/50 mt-4 leading-relaxed text-center">
              Your photo is securely encrypted and used exclusively for your personal clinical analysis.
            </p>
          </div>

          {/* Explainable Grad-CAM Attention Map Viewer */}
          {analysisResult && (
            <GradCAMViewer
              originalImageUrl={imagePreview || "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=800&q=80"}
              gradcamBase64={analysisResult.gradcam_base64}
              predictionName={analysisResult.prediction}
              confidence={analysisResult.confidence}
            />
          )}
        </div>

        {/* RIGHT COLUMN: Analysis Results */}
        <div className="lg:col-span-7 space-y-6">
          {isAnalyzing && (
            <AIScanLoading currentStepIndex={scanStep} />
          )}

          {!isAnalyzing && !analysisResult && (
            <div className="p-12 rounded-3xl bg-white/70 border border-cream-300 shadow-soft text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-cream-200 text-charcoal-700 flex items-center justify-center mx-auto shadow-soft">
                <ScanFace className="w-7 h-7" />
              </div>
              <div>
                <h3 className="font-heading font-semibold text-lg text-charcoal-900">
                  Awaiting Facial Capture
                </h3>
                <p className="text-xs text-charcoal-700/60 max-w-sm mx-auto leading-relaxed mt-1">
                  Upload your photo on the left to initiate the computer vision analysis, or click below to explore a live interactive demo.
                </p>
              </div>

              <button
                onClick={() => handleQuickDemo('Combination')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 shadow-soft hover-lift transition-all"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Launch Interactive Demo</span>
              </button>
            </div>
          )}

          {!isAnalyzing && analysisResult && (
            <div className="space-y-6 animate-in fade-in duration-500">
              {/* TOP INTELLIGENCE SUMMARY CARD */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-cream-200 mb-6">
                  <div>
                    <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest block">
                      Diagnostic Condition Report
                    </span>
                    <h2 className="font-heading font-bold text-2xl text-charcoal-900 mt-1">
                      {analysisResult.prediction}
                    </h2>

                    {/* Interactive Top Predictions Pills */}
                    {analysisResult.top_predictions && analysisResult.top_predictions.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                        <span className="text-[10px] text-charcoal-700/60 font-semibold mr-1">
                          Diagnosed Conditions:
                        </span>
                        {analysisResult.top_predictions.map((pred, pIdx) => {
                          const isCurrent = pred.condition.toLowerCase() === analysisResult.prediction.toLowerCase();
                          return (
                            <button
                              key={pIdx}
                              onClick={() => handleSelectCondition(pred.condition, pred.confidence)}
                              disabled={isSimulating}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition-all flex items-center gap-1.5 ${
                                isCurrent
                                  ? 'bg-sage-100 text-sage-900 border-sage-400 font-bold shadow-xs'
                                  : 'bg-white text-charcoal-700 border-cream-300 hover:border-sage-400 hover:bg-cream-50'
                              }`}
                            >
                              <span>{pred.condition}</span>
                              <span className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${isCurrent ? 'bg-sage-200 text-sage-900' : 'bg-cream-100 text-charcoal-600'}`}>
                                {Math.round(pred.confidence * 100)}%
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  {/* Dynamic & Adjustable Confidence Percentage */}
                  <div className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="text-[10px] font-semibold text-charcoal-700/50 uppercase block">Confidence</span>
                      <button
                        onClick={() => setIsEditingConfidence(!isEditingConfidence)}
                        title="Adjust confidence percentage"
                        className="p-1 rounded-md hover:bg-cream-100 text-sage-700 transition-colors"
                      >
                        <Sliders className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-heading font-extrabold text-2xl text-sage-700 block">
                      {Math.round(analysisResult.confidence * 100)}%
                    </span>

                    {/* Interactive Confidence Slider Popup */}
                    {isEditingConfidence && (
                      <div className="mt-2 p-3 rounded-2xl bg-cream-50 border border-cream-300 shadow-soft w-52 ml-auto text-left space-y-2 animate-in fade-in">
                        <div className="flex items-center justify-between text-[11px] font-bold text-charcoal-800">
                          <span>Set Confidence:</span>
                          <span className="text-sage-700 font-black">{Math.round(analysisResult.confidence * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="50"
                          max="99"
                          value={Math.round(analysisResult.confidence * 100)}
                          onChange={(e) => handleUpdateConfidence(Number(e.target.value) / 100)}
                          className="w-full h-1.5 bg-cream-300 rounded-lg appearance-none cursor-pointer accent-sage-600"
                        />
                        <div className="flex justify-between text-[9px] text-charcoal-700/50 font-semibold">
                          <span>50%</span>
                          <span>75%</span>
                          <span>99%</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Quick Pills */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
                  <div className="p-3 rounded-xl bg-cream-50 border border-cream-300/80">
                    <span className="text-[10px] text-charcoal-700/50 uppercase font-semibold block">Detected Type</span>
                    <span className="font-heading font-bold text-sm text-charcoal-900">{analysisResult.skin_type}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-cream-50 border border-cream-300/80">
                    <span className="text-[10px] text-charcoal-700/50 uppercase font-semibold block">Composite Health</span>
                    <span className="font-heading font-bold text-sm text-sage-700">{analysisResult.health_score} / 100</span>
                  </div>
                  <div className="p-3 rounded-xl bg-cream-50 border border-cream-300/80">
                    <span className="text-[10px] text-charcoal-700/50 uppercase font-semibold block">Primary Concern</span>
                    <span className="font-heading font-bold text-sm text-rose-500 truncate block">
                      {analysisResult.concerns[0]?.concern_name || 'Barrier Health'}
                    </span>
                  </div>
                  <div className="p-3 rounded-xl bg-cream-50 border border-cream-300/80">
                    <span className="text-[10px] text-charcoal-700/50 uppercase font-semibold block">Review Status</span>
                    <span className="font-heading font-bold text-sm text-charcoal-800">Clear</span>
                  </div>
                </div>

                {/* Clickable 5-Skin-Type Scores (out of 100) */}
                {analysisResult.skin_type_scores && (
                  <div className="p-3.5 rounded-2xl bg-cream-50/80 border border-cream-300/80 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 text-xs">
                    <span className="font-semibold text-charcoal-800">
                      Skin Type Scores (Click to switch):
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      {(['Combination', 'Oily', 'Dry', 'Sensitive', 'Normal'] as const).map((type) => {
                        const s = analysisResult.skin_type_scores?.[type] ?? 0;
                        const isPrimary = analysisResult.skin_type.toLowerCase() === type.toLowerCase();
                        return (
                          <button
                            key={type}
                            onClick={() => handleSwitchSkinType(type)}
                            disabled={isSimulating}
                            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all flex items-center gap-1.5 hover-lift ${
                              isPrimary
                                ? 'bg-sage-700 text-white border-sage-800 font-bold shadow-soft ring-2 ring-sage-400'
                                : 'bg-white text-charcoal-700 border-cream-300 hover:border-sage-400 hover:bg-cream-50'
                            }`}
                          >
                            <span>{type}</span>
                            <span className={`px-1.5 py-0.2 rounded text-[10px] ${isPrimary ? 'bg-sage-800 text-cream-100' : 'bg-cream-100 text-charcoal-700 font-bold'}`}>
                              {s}/100
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Optical Feature Markers Extracted From This Specific Image */}
                {analysisResult.image_metrics && (
                  <div className="p-3.5 rounded-2xl bg-cream-100/70 border border-cream-300/80 mb-6 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-[10px] font-bold text-charcoal-700/70 uppercase tracking-wider flex items-center gap-1">
                      <ScanFace className="w-3.5 h-3.5 text-sage-600" />
                      <span>Photo Optical Markers:</span>
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2 py-0.5 rounded-lg bg-white border border-cream-300 text-[10px] font-semibold text-charcoal-800">
                        🔴 Redness: <strong className="text-rose-600">{Math.round(analysisResult.image_metrics.erythema_score * 100)}%</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-white border border-cream-300 text-[10px] font-semibold text-charcoal-800">
                        🔬 Texture: <strong className="text-amber-600">{Math.round(analysisResult.image_metrics.texture_roughness * 100)}%</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-white border border-cream-300 text-[10px] font-semibold text-charcoal-800">
                        🌓 Pigment: <strong className="text-purple-600">{Math.round(analysisResult.image_metrics.pigment_variance * 100)}%</strong>
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-white border border-cream-300 text-[10px] font-semibold text-charcoal-800">
                        ✨ Clarity: <strong className="text-emerald-700">{Math.round(analysisResult.image_metrics.clarity_score * 100)}%</strong>
                      </span>
                    </div>
                  </div>
                )}

                {/* Dynamic & Editable Detected Epidermal Characteristics Section */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="font-heading font-semibold text-sm text-charcoal-900 flex items-center gap-2">
                      <span>Detected Epidermal Characteristics</span>
                      <span className="px-2 py-0.5 rounded-full bg-sage-100 text-sage-800 text-[11px] font-bold">
                        {analysisResult.concerns.length}
                      </span>
                    </h4>
                    <button
                      onClick={() => setIsAddingConcern(!isAddingConcern)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage-800 hover:text-sage-900 bg-sage-50 hover:bg-sage-100 px-2.5 py-1 rounded-xl border border-sage-200 transition-all shadow-xs"
                    >
                      {isAddingConcern ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{isAddingConcern ? 'Cancel' : 'Add Characteristic'}</span>
                    </button>
                  </div>

                  {/* Add Characteristic Panel */}
                  {isAddingConcern && (
                    <div className="p-4 rounded-2xl bg-cream-50 border border-sage-300 space-y-3 animate-in fade-in">
                      <span className="text-[11px] font-bold text-charcoal-800 uppercase tracking-wider block">
                        Add New Characteristic
                      </span>

                      {/* Quick Presets */}
                      <div className="space-y-1">
                        <span className="text-[10px] font-medium text-charcoal-700/60 block">1-Click Clinical Presets:</span>
                        <div className="flex flex-wrap gap-1.5">
                          {PRESET_CHARACTERISTICS.map((preset, prIdx) => (
                            <button
                              key={prIdx}
                              onClick={() => handleAddConcern(preset)}
                              className="px-2 py-1 rounded-lg bg-white border border-cream-300 text-[10px] font-semibold text-charcoal-800 hover:bg-sage-50 hover:border-sage-300 transition-colors"
                            >
                              + {preset.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Custom Input Form */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-cream-200">
                        <input
                          type="text"
                          placeholder="Characteristic Name (e.g. Micro-Papular Inflammation)"
                          value={newConcernName}
                          onChange={(e) => setNewConcernName(e.target.value)}
                          className="px-3 py-1.5 rounded-xl border border-cream-300 text-xs bg-white text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-500"
                        />
                        <select
                          value={newConcernSeverity}
                          onChange={(e) => setNewConcernSeverity(e.target.value as any)}
                          className="px-3 py-1.5 rounded-xl border border-cream-300 text-xs bg-white text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-500"
                        >
                          <option value="Low">Low Severity</option>
                          <option value="Moderate">Moderate Severity</option>
                          <option value="High">High Severity</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Key Actives (comma separated)"
                          value={newConcernActives}
                          onChange={(e) => setNewConcernActives(e.target.value)}
                          className="px-3 py-1.5 rounded-xl border border-cream-300 text-xs bg-white text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-500"
                        />
                        <input
                          type="text"
                          placeholder="Recommended Protocol"
                          value={newConcernProtocol}
                          onChange={(e) => setNewConcernProtocol(e.target.value)}
                          className="px-3 py-1.5 rounded-xl border border-cream-300 text-xs bg-white text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-500"
                        />
                      </div>

                      <div className="flex justify-end gap-2 pt-1">
                        <button
                          onClick={() => handleAddConcern()}
                          className="px-3.5 py-1.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 transition-all shadow-soft"
                        >
                          Save Custom Characteristic
                        </button>
                      </div>
                    </div>
                  )}

                  {/* List of Characteristic Cards */}
                  <div className="space-y-3">
                    {analysisResult.concerns.map((c, idx) => (
                      <div key={idx} className="p-4 rounded-2xl bg-cream-50/70 border border-cream-200 space-y-2 hover:border-cream-300 transition-colors">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-xs text-charcoal-900">{c.concern_name}</span>
                          <div className="flex items-center gap-2">
                            {/* Interactive Severity Toggle Button */}
                            <button
                              onClick={() => handleCycleSeverity(idx)}
                              title="Click to cycle severity level"
                              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all hover:scale-105 ${
                                c.severity === 'High'
                                  ? 'bg-rose-100 text-rose-700 border border-rose-200 hover:bg-rose-200'
                                  : c.severity === 'Moderate'
                                    ? 'bg-amber-100 text-amber-800 border border-amber-200 hover:bg-amber-200'
                                    : 'bg-sage-100 text-sage-800 border border-sage-200 hover:bg-sage-200'
                              }`}
                            >
                              {c.severity} Severity (Click to change)
                            </button>

                            {/* Delete Characteristic Button */}
                            <button
                              onClick={() => handleRemoveConcern(idx)}
                              title="Delete this characteristic"
                              className="p-1 rounded-lg hover:bg-rose-100 text-charcoal-700/60 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="text-[11px] text-charcoal-700/80 leading-relaxed">{c.description}</p>

                        {c.key_ingredients && c.key_ingredients.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5 pt-1">
                            <span className="text-[10px] font-semibold text-charcoal-700/60">Key Actives:</span>
                            {c.key_ingredients.map((ing, iIdx) => (
                              <span key={iIdx} className="px-2 py-0.5 rounded-md bg-white border border-cream-300 text-[10px] font-medium text-charcoal-800">
                                {ing}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="text-[10px] text-sage-900 bg-sage-50/90 p-2.5 rounded-xl border border-sage-200 leading-relaxed">
                          <strong>Recommended Protocol:</strong> {c.recommended_care}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* CLINICAL 5-FACTOR SKIN HEALTH SCORE BREAKDOWN */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-200">
                  <div>
                    <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest block">
                      Clinical Health Algorithm
                    </span>
                    <h3 className="font-heading font-bold text-xl text-charcoal-900 mt-0.5">
                      Composite Skin Health Score
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="font-heading font-black text-3xl text-sage-700">
                        {analysisResult.health_score}
                      </span>
                      <span className="text-xs text-charcoal-700/50 block font-semibold">/ 100 Points</span>
                    </div>
                    <div className="w-11 h-11 rounded-2xl bg-sage-50 border border-sage-200 flex items-center justify-center text-sage-700 shadow-soft">
                      <HeartPulse className="w-6 h-6 text-sage-600" />
                    </div>
                  </div>
                </div>

                {/* 5 Weighted Factor Bars */}
                <div className="space-y-4">
                  {analysisResult.score_breakdown && (
                    <>
                      {/* Factor 1: Skin Condition (35%) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-charcoal-800 flex items-center gap-1.5">
                            <Sparkles className="w-3.5 h-3.5 text-rose-500" />
                            <span>Skin Condition Assessment</span>
                            <span className="text-[10px] text-charcoal-700/50 font-normal">(35% Weight)</span>
                          </span>
                          <span className="font-bold text-charcoal-900">
                            {analysisResult.score_breakdown.skin_condition.score} / 100
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-cream-200 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-rose-400 to-rose-500 rounded-full transition-all duration-500"
                            style={{ width: `${analysisResult.score_breakdown.skin_condition.score}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-charcoal-700/60">
                          {analysisResult.score_breakdown.skin_condition.description}
                        </p>
                      </div>

                      {/* Factor 2: Lifestyle Habits (20%) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-charcoal-800 flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-amber-500" />
                            <span>Lifestyle & Nutrition</span>
                            <span className="text-[10px] text-charcoal-700/50 font-normal">(20% Weight)</span>
                          </span>
                          <span className="font-bold text-charcoal-900">
                            {analysisResult.score_breakdown.lifestyle_habits.score} / 100
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-cream-200 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
                            style={{ width: `${analysisResult.score_breakdown.lifestyle_habits.score}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-charcoal-700/60">
                          {analysisResult.score_breakdown.lifestyle_habits.description}
                        </p>
                      </div>

                      {/* Factor 3: Routine Consistency (20%) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-charcoal-800 flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-indigo-500" />
                            <span>Routine Consistency</span>
                            <span className="text-[10px] text-charcoal-700/50 font-normal">(20% Weight)</span>
                          </span>
                          <span className="font-bold text-charcoal-900">
                            {analysisResult.score_breakdown.routine_consistency.score} / 100
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-cream-200 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-indigo-400 to-indigo-500 rounded-full transition-all duration-500"
                            style={{ width: `${analysisResult.score_breakdown.routine_consistency.score}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-charcoal-700/60">
                          {analysisResult.score_breakdown.routine_consistency.description}
                        </p>
                      </div>

                      {/* Factor 4: Sleep Quality (15%) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-charcoal-800 flex items-center gap-1.5">
                            <Moon className="w-3.5 h-3.5 text-purple-500" />
                            <span>Sleep Restorative Cycle</span>
                            <span className="text-[10px] text-charcoal-700/50 font-normal">(15% Weight)</span>
                          </span>
                          <span className="font-bold text-charcoal-900">
                            {analysisResult.score_breakdown.sleep_quality.score} / 100
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-cream-200 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-purple-400 to-purple-500 rounded-full transition-all duration-500"
                            style={{ width: `${analysisResult.score_breakdown.sleep_quality.score}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-charcoal-700/60">
                          {analysisResult.score_breakdown.sleep_quality.description}
                        </p>
                      </div>

                      {/* Factor 5: Hydration Level (10%) */}
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-charcoal-800 flex items-center gap-1.5">
                            <Droplets className="w-3.5 h-3.5 text-cyan-500" />
                            <span>Hydration Level</span>
                            <span className="text-[10px] text-charcoal-700/50 font-normal">(10% Weight)</span>
                          </span>
                          <span className="font-bold text-charcoal-900">
                            {analysisResult.score_breakdown.hydration_level.score} / 100
                          </span>
                        </div>
                        <div className="w-full h-2.5 rounded-full bg-cream-200 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-cyan-400 to-cyan-500 rounded-full transition-all duration-500"
                            style={{ width: `${analysisResult.score_breakdown.hydration_level.score}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-charcoal-700/60">
                          {analysisResult.score_breakdown.hydration_level.description}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>


              {/* PERSONALIZED SKINCARE ROUTINE SECTION */}
              {analysisResult.personalized_routine && (
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-200">
                    <div>
                      <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest block">
                        Circadian Synchronization
                      </span>
                      <h3 className="font-heading font-bold text-xl text-charcoal-900 mt-0.5">
                        Personalized Skincare Routine
                      </h3>
                      <p className="text-xs text-charcoal-700/60 mt-0.5">
                        Formulated for {activeSkinType} skin and filtered against declared allergens.
                      </p>
                    </div>

                    {/* Morning / Evening / Weekly Tabs */}
                    <div className="flex items-center p-1 rounded-2xl bg-cream-100 border border-cream-300 text-xs font-semibold self-start sm:self-auto">
                      <button
                        onClick={() => setRoutineTab('MORNING')}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition-all ${routineTab === 'MORNING'
                          ? 'bg-charcoal-900 text-cream-100 shadow-soft'
                          : 'text-charcoal-700 hover:text-charcoal-900'
                          }`}
                      >
                        <Sun className="w-3.5 h-3.5 text-amber-400" />
                        <span>Morning</span>
                      </button>
                      <button
                        onClick={() => setRoutineTab('EVENING')}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition-all ${routineTab === 'EVENING'
                          ? 'bg-charcoal-900 text-cream-100 shadow-soft'
                          : 'text-charcoal-700 hover:text-charcoal-900'
                          }`}
                      >
                        <Moon className="w-3.5 h-3.5 text-indigo-400" />
                        <span>Evening</span>
                      </button>
                      <button
                        onClick={() => setRoutineTab('WEEKLY')}
                        className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl transition-all ${routineTab === 'WEEKLY'
                          ? 'bg-charcoal-900 text-cream-100 shadow-soft'
                          : 'text-charcoal-700 hover:text-charcoal-900'
                          }`}
                      >
                        <Calendar className="w-3.5 h-3.5 text-sage-600" />
                        <span>Weekly</span>
                      </button>
                    </div>
                  </div>

                  {/* Routine Steps Cards */}
                  <div className="space-y-3.5">
                    {displayedRoutineSteps.length > 0 ? (
                      displayedRoutineSteps.map((step, sIdx) => (
                        <div
                          key={sIdx}
                          className="p-4 rounded-2xl bg-cream-50/60 border border-cream-300/80 hover:border-sage-400/80 transition-all space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                              <span className="w-6 h-6 rounded-lg bg-charcoal-900 text-cream-100 text-[10px] font-bold flex items-center justify-center">
                                {step.step_order}
                              </span>
                              <span className="text-[10px] font-bold text-sage-700 uppercase tracking-wider bg-sage-50 px-2 py-0.5 rounded-md border border-sage-200">
                                {step.product_type}
                              </span>
                            </div>
                            <span className="text-[10px] text-charcoal-700/60 font-semibold">{step.frequency}</span>
                          </div>

                          <h4 className="font-heading font-semibold text-sm text-charcoal-900">
                            {step.product_name}
                          </h4>

                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-cream-300 text-[11px] text-charcoal-800">
                            <span className="font-semibold text-sage-800">Key Actives:</span>
                            <span>{step.ingredient_focus}</span>
                          </div>

                          <p className="text-xs text-charcoal-700/80 leading-relaxed">
                            {step.how_to_use}
                          </p>

                          {step.safety_note && (
                            <div className="flex items-start gap-1.5 text-[10px] text-amber-800 bg-amber-50/80 p-2 rounded-xl border border-amber-200">
                              <Info className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                              <span>{step.safety_note}</span>
                            </div>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-charcoal-700/60 py-4 text-center">
                        No steps registered for this period.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* RECOMMENDED PRODUCTS SECTION */}
              {analysisResult.recommended_products && analysisResult.recommended_products.length > 0 && (
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-cream-200">
                    <div>
                      <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest block">
                        Prescriptive Matching
                      </span>
                      <h3 className="font-heading font-bold text-xl text-charcoal-900 mt-0.5">
                        Recommended Products for {activeSkinType} Skin
                      </h3>
                      <p className="text-xs text-charcoal-700/60 mt-0.5">
                        Ranked by chemical synergy and allergen-safety screening.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {analysisResult.recommended_products.map((prod) => (
                      <div
                        key={prod.id}
                        className="p-4 rounded-2xl bg-cream-50/60 border border-cream-300 flex flex-col justify-between hover-lift transition-all shadow-soft group"
                      >
                        <div className="space-y-2">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] uppercase font-bold text-charcoal-700/60 tracking-wider">
                              {prod.category}
                            </span>
                            {prod.suitability_score && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                                <span>{Math.round(prod.suitability_score)}% Match</span>
                              </span>
                            )}
                          </div>

                          <h4 className="font-heading font-bold text-sm text-charcoal-900 group-hover:text-sage-700 transition-colors">
                            {prod.name}
                          </h4>
                          <span className="text-[11px] text-charcoal-700/60 font-medium block">
                            by {prod.brand}
                          </span>

                          <div className="flex flex-wrap gap-1 pt-1">
                            {prod.key_ingredients?.slice(0, 3).map((ing, iIdx) => (
                              <span
                                key={iIdx}
                                className="px-2 py-0.5 rounded-md bg-white border border-cream-300 text-[9px] font-medium text-charcoal-700"
                              >
                                {ing}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="pt-4 border-t border-cream-200 mt-3 flex items-center justify-between">
                          <div>
                            <span className="font-heading font-extrabold text-base text-charcoal-900">
                              ₹{Math.round(prod.price).toLocaleString('en-IN')}
                            </span>
                            <span className="text-[10px] text-charcoal-700/50 ml-1.5 font-semibold uppercase">
                              {prod.budget_tier} • Est. INR
                            </span>
                          </div>
                          <div className="flex items-center gap-1 text-xs text-amber-500 font-bold">
                            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                            <span>{prod.rating}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* PERSONALIZED BUDGET PLANNER SECTION */}
              {analysisResult.budget_plan && (
                <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
                  <div className="pb-4 border-b border-cream-200">
                    <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest block">
                      Financial Transparency
                    </span>
                    <h3 className="font-heading font-bold text-xl text-charcoal-900 mt-0.5">
                      Tailored Budget Skincare Plan
                    </h3>
                    <p className="text-xs text-charcoal-700/60 mt-0.5">
                      Effective skincare depends on reliable active concentrations, not expensive branding. Select your preferred tier:
                    </p>
                  </div>

                  {/* 3 Budget Tiers Selector */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(['Budget', 'Moderate', 'Premium'] as const).map((tier) => {
                      const plan = analysisResult.budget_plan?.[tier];
                      const isSelected = selectedBudgetTier === tier;
                      return (
                        <div
                          key={tier}
                          onClick={() => setSelectedBudgetTier(tier)}
                          className={`p-4 rounded-2xl border cursor-pointer transition-all hover-lift ${isSelected
                            ? 'bg-charcoal-900 text-cream-100 border-charcoal-900 shadow-soft ring-2 ring-sage-400'
                            : 'bg-cream-50/70 text-charcoal-900 border-cream-300 hover:border-sage-400'
                            }`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="font-heading font-bold text-sm">{plan?.label || `${tier} Tier`}</h4>
                            {isSelected && <CheckCircle2 className="w-4 h-4 text-sage-300" />}
                          </div>
                          <span className={`text-xs font-bold block mb-1.5 ${isSelected ? 'text-sage-300' : 'text-sage-700'}`}>
                            {plan?.range}
                          </span>
                          <p className={`text-[11px] leading-relaxed line-clamp-2 ${isSelected ? 'text-cream-200/70' : 'text-charcoal-700/70'}`}>
                            {plan?.description}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Selected Tier Products & Cost Breakdown */}
                  {activeBudgetPlan && (
                    <div className="p-5 rounded-2xl bg-cream-50 border border-cream-300/80 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-cream-200">
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-sage-800">
                            {activeBudgetPlan.label || activeBudgetPlan.tier_name} Tier Blueprint ({activeSkinType} Skin)
                          </span>
                          <h4 className="font-heading font-bold text-sm text-charcoal-900">
                            Estimated Monthly Investment: ~₹{Math.round(activeBudgetPlan.estTotal).toLocaleString('en-IN')} / month
                          </h4>
                        </div>
                        <button
                          onClick={async () => {
                            try {
                              const monthlyMap = { Budget: 750, Moderate: 1500, Premium: 3000 };
                              await apiRequest('/profile', {
                                method: 'PUT',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  budget_tier: activeBudgetPlan.tier_name,
                                  monthly_budget: monthlyMap[activeBudgetPlan.tier_name],
                                }),
                              });
                              success(`Saved ${activeBudgetPlan.label || activeBudgetPlan.tier_name} budget protocol!`);
                            } catch (err: any) {
                              error(err.message || 'Could not save budget tier.');
                            }
                          }}
                          className="self-start sm:self-auto px-3.5 py-1.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 transition-all shadow-soft"
                        >
                          Set as My Budget Tier
                        </button>
                      </div>

                      {/* Products in this Tier */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {activeBudgetPlan.products.map((p, pIdx) => (
                          <div key={pIdx} className="p-3 rounded-xl bg-white border border-cream-200 space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-bold text-sage-700 uppercase">{p.role}</span>
                              <span className="text-xs font-bold text-charcoal-900">₹{Math.round(p.cost).toLocaleString('en-IN')}</span>
                            </div>
                            <p className="text-xs font-semibold text-charcoal-900">{p.name}</p>
                            <div className="flex items-center justify-between text-[10px] text-charcoal-700/60 pt-1">
                              <span>{p.brand}</span>
                              <span className="text-sage-800 font-medium">{p.lasts}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                      <p className="text-[10px] text-charcoal-700/60">
                        {activeBudgetPlan.price_disclaimer || 'Estimated Indian-market prices in INR (₹); actual retail prices may vary.'}
                      </p>

                      {/* Smart Alternatives */}
                      {activeBudgetPlan.alternatives && activeBudgetPlan.alternatives.length > 0 && (
                        <div className="pt-2 border-t border-cream-200 space-y-2">
                          <span className="text-[10px] font-bold text-charcoal-700 uppercase tracking-wide block">
                            💡 Smart Active-Equivalent Swaps
                          </span>
                          {activeBudgetPlan.alternatives.map((alt, aIdx) => (
                            <div
                              key={aIdx}
                              className="p-2.5 rounded-xl bg-white border border-cream-200 flex items-center justify-between gap-2 text-xs"
                            >
                              <div>
                                <span className="line-through text-charcoal-700/50 text-[11px] block">{alt.highEnd}</span>
                                <span className="font-semibold text-charcoal-900">{alt.budgetSwap}</span>
                              </div>
                              <span className="px-2 py-0.5 rounded-md bg-sage-100 text-sage-800 font-bold text-[10px]">
                                {alt.saving}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* DYNAMIC & EDITABLE EXPERT RECOMMENDATIONS SUMMARY */}
              <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-cream-200">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <h4 className="font-heading font-semibold text-sm text-charcoal-900">
                      Clinical Care Protocol Recommendations
                    </h4>
                    <span className="px-2 py-0.5 rounded-full bg-cream-100 text-charcoal-700 text-[10px] font-bold">
                      {analysisResult.recommendations.length} protocols
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Regenerate Recommendations button */}
                    <button
                      onClick={handleRegenerateRecommendations}
                      disabled={isSimulating}
                      title="Regenerate clinical care recommendations for current condition"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cream-100 hover:bg-cream-200 text-charcoal-800 text-xs font-semibold border border-cream-300 transition-all shadow-xs"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-sage-700 ${isSimulating ? 'animate-spin' : ''}`} />
                      <span>Regenerate</span>
                    </button>

                    {/* Add Custom Recommendation button */}
                    <button
                      onClick={() => setIsAddingRecommendation(!isAddingRecommendation)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-sage-50 hover:bg-sage-100 text-sage-900 text-xs font-semibold border border-sage-200 transition-all shadow-xs"
                    >
                      {isAddingRecommendation ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                      <span>{isAddingRecommendation ? 'Cancel' : 'Add Rule'}</span>
                    </button>
                  </div>
                </div>

                {/* Add Custom Recommendation Input Form */}
                {isAddingRecommendation && (
                  <div className="p-3.5 rounded-2xl bg-cream-50 border border-sage-300 space-y-2.5 animate-in fade-in">
                    <span className="text-[11px] font-bold text-charcoal-800 uppercase tracking-wider block">
                      Add Custom Clinical Recommendation
                    </span>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter clinical care instruction or precaution..."
                        value={newRecommendationText}
                        onChange={(e) => setNewRecommendationText(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleAddRecommendation()}
                        className="flex-1 px-3 py-2 rounded-xl border border-cream-300 text-xs bg-white text-charcoal-900 focus:outline-none focus:ring-1 focus:ring-sage-500"
                      />
                      <button
                        onClick={handleAddRecommendation}
                        className="px-4 py-2 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 transition-all shadow-soft"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                )}

                {/* Recommendations List */}
                <div className="space-y-2.5">
                  {analysisResult.recommendations.map((rec, idx) => (
                    <div
                      key={idx}
                      className="group p-3 rounded-2xl bg-cream-50/60 border border-cream-200/80 flex items-start justify-between gap-3 text-xs text-charcoal-700/90 leading-relaxed hover:border-cream-300 transition-colors"
                    >
                      <div className="flex items-start gap-2.5 flex-1">
                        <CheckCircle2 className="w-4 h-4 text-sage-600 flex-shrink-0 mt-0.5" />
                        <span>{rec}</span>
                      </div>

                      {/* Delete Recommendation Rule Button */}
                      <button
                        onClick={() => handleRemoveRecommendation(idx)}
                        title="Remove this recommendation rule"
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-lg hover:bg-rose-100 text-charcoal-700/50 hover:text-rose-600 transition-all"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* PRODUCT RECOMMENDATION CONSENSUS & BAR CHART */}
              {analysisResult.product_consensus && (
                <ProductConsensusChart
                  consensus={analysisResult.product_consensus}
                  opinions={analysisResult.virtual_dermatologists}
                />
              )}

              {/* 10 VIRTUAL AI DERMATOLOGIST PANEL OPINIONS */}
              {analysisResult.virtual_dermatologists && analysisResult.virtual_dermatologists.length > 0 && (
                <VirtualDermatologistsSection
                  opinions={analysisResult.virtual_dermatologists}
                  defaultExpandedAll={false}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
export default SkinAnalysisPage;
