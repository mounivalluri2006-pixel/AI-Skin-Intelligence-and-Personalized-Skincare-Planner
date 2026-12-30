import React, { useState } from 'react';
import { BookOpen, ShieldCheck, AlertTriangle, Sparkles, CheckCircle2 } from 'lucide-react';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const KnowledgePage: React.FC = () => {
  const [selectedTopic, setSelectedTopic] = useState<'layering' | 'barrier' | 'spf' | 'retinoids'>('barrier');

  return (
    <div className="min-h-screen bg-transparent py-12 sm:py-16">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 space-y-12">
        <div className="text-center space-y-3">
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Evidence-Based Skincare Education
          </span>
          <h1 className="font-heading font-bold text-3xl sm:text-5xl text-charcoal-900 tracking-tight">
            Skincare Science & Formulation Knowledge
          </h1>
          <p className="text-sm sm:text-base text-charcoal-700/70 max-w-2xl mx-auto leading-relaxed">
            Understand how cosmetic actives interact with your stratum corneum, how to avoid barrier disruption, and the physiological logic behind optimal application timing.
          </p>
        </div>

        {/* Topic Selector Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl bg-white/80 border border-cream-300 max-w-xl mx-auto">
          <button
            onClick={() => setSelectedTopic('barrier')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedTopic === 'barrier' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            Skin Barrier Physiology
          </button>
          <button
            onClick={() => setSelectedTopic('layering')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedTopic === 'layering' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            Active Layering Rules
          </button>
          <button
            onClick={() => setSelectedTopic('retinoids')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedTopic === 'retinoids' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            Retinoid Mechanics
          </button>
          <button
            onClick={() => setSelectedTopic('spf')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedTopic === 'spf' ? 'bg-charcoal-900 text-cream-100 shadow-soft' : 'text-charcoal-700 hover:text-charcoal-900'
            }`}
          >
            Photoprotection (SPF)
          </button>
        </div>

        {/* Topic Content */}
        <div className="p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
          {selectedTopic === 'barrier' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sage-600 font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>The Brick & Mortar Model</span>
              </div>
              <h2 className="font-heading font-semibold text-2xl text-charcoal-900">
                Understanding the Epidermal Lipid Matrix
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-700/80 leading-relaxed">
                The stratum corneum operates like a brick wall: corneocytes (anucleate keratin-packed cells) represent the "bricks," while the intercellular lipid bilayer (consisting of ceramides, cholesterol, and free fatty acids in an approximate 3:1:1 ratio) constitutes the "mortar."
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                <div className="p-4 rounded-xl bg-cream-100 border border-cream-200">
                  <h4 className="font-bold text-xs text-charcoal-900 mb-1">50% Ceramides</h4>
                  <p className="text-[11px] text-charcoal-700/70">Waxy lipid molecules locking water inside epidermal cells.</p>
                </div>
                <div className="p-4 rounded-xl bg-cream-100 border border-cream-200">
                  <h4 className="font-bold text-xs text-charcoal-900 mb-1">25% Cholesterol</h4>
                  <p className="text-[11px] text-charcoal-700/70">Maintains structural fluidity and barrier resilience.</p>
                </div>
                <div className="p-4 rounded-xl bg-cream-100 border border-cream-200">
                  <h4 className="font-bold text-xs text-charcoal-900 mb-1">15% Fatty Acids</h4>
                  <p className="text-[11px] text-charcoal-700/70">Regulates the physiological acidic pH (4.5 – 5.5) of the acid mantle.</p>
                </div>
              </div>
            </div>
          )}

          {selectedTopic === 'layering' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-rose-500 font-bold text-xs uppercase tracking-wider">
                <AlertTriangle className="w-4 h-4" />
                <span>Chemical Compatibility & pH Hierarchy</span>
              </div>
              <h2 className="font-heading font-semibold text-2xl text-charcoal-900">
                How to Layer Active Cosmetic Ingredients
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-700/80 leading-relaxed">
                General golden rule: Apply formulas from thinnest (water-based essences and serums) to thickest (creams, balms, occlusives).
              </p>
              <div className="space-y-3 pt-2">
                <div className="p-4 rounded-xl bg-sage-50 border border-sage-200 text-xs text-charcoal-800 flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-sage-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Synergistic Pairings:</strong> Vitamin C + Ferulic Acid; Niacinamide + Hyaluronic Acid; Retinol + Ceramide Barrier Creams.
                  </div>
                </div>
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-xs text-charcoal-800 flex items-start gap-3">
                  <AlertTriangle className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <strong>Avoid Same-Night Concurrent Use:</strong> Direct Retinoids + High-percentage AHA/BHA (Glycolic / Salicylic Acid); Copper Peptides + Pure L-Ascorbic Acid (due to oxidation chelation).
                  </div>
                </div>
              </div>
            </div>
          )}

          {selectedTopic === 'retinoids' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-amber-600 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>Vitamin A Derivatives & Retinization</span>
              </div>
              <h2 className="font-heading font-semibold text-2xl text-charcoal-900">
                The Conversion Cascade: Retinol vs Retinal vs Retinoic Acid
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-700/80 leading-relaxed">
                Human skin cells only possess nuclear receptors for <em>all-trans retinoic acid</em>. Over-the-counter retinol must undergo a two-step enzymatic oxidation (Retinol → Retinaldehyde → Retinoic Acid), whereas Retinaldehyde requires only one step, delivering faster renewal with minimal erythema.
              </p>
              <div className="p-4 rounded-xl bg-cream-100 border border-cream-200 text-xs text-charcoal-800">
                <strong>Beginner Protocol:</strong> Apply the "sandwich technique" (Moisturizer → Retinoid → Moisturizer) 2 nights weekly for the first 3 weeks to establish cellular tolerance.
              </div>
            </div>
          )}

          {selectedTopic === 'spf' && (
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-sage-600 font-bold text-xs uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>UVA / UVB Defense & Radical Prevention</span>
              </div>
              <h2 className="font-heading font-semibold text-2xl text-charcoal-900">
                Why Broad-Spectrum SPF 50+ is Non-Negotiable
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-700/80 leading-relaxed">
                Up to 80% of visible facial skin aging is driven by chronic ultraviolet radiation (photoaging). UVB rays cause direct DNA thymine dimers and sunburn, while longer-wavelength UVA rays penetrate deep into the dermis, cleaving collagen fibers and triggering reactive melanogenesis.
              </p>
              <p className="text-xs sm:text-sm text-charcoal-700/80 leading-relaxed">
                Regardless of weather or indoor proximity to windows, two full finger-lengths of broad-spectrum SPF 50+ should be applied every single morning.
              </p>
            </div>
          )}
        </div>

        <MedicalDisclaimer />
      </div>
    </div>
  );
};
