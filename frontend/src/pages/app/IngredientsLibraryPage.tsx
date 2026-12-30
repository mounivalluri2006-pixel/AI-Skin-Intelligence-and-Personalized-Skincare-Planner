import React, { useState, useEffect } from 'react';
import { FlaskConical, Search, CheckCircle2, AlertTriangle, XCircle, Sparkles, Info, X } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { Ingredient, IngredientCheckResponse } from '../../types';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const IngredientsLibraryPage: React.FC = () => {
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [selectedIngredient, setSelectedIngredient] = useState<Ingredient | null>(null);
  const [suitabilityResult, setSuitabilityResult] = useState<IngredientCheckResponse | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [loading, setLoading] = useState(true);

  const categories = [
    'all', 'Niacinamide', 'Hyaluronic Acid', 'Retinoids', 'BHAs', 'Vitamin C', 'Ceramides', 'Antioxidants', 'Treatment Products'
  ];

  useEffect(() => {
    const fetchIngredients = async () => {
      try {
        let endpoint = `/ingredients?category=${category}`;
        if (search) endpoint += `&search=${encodeURIComponent(search)}`;
        const data = await apiRequest<Ingredient[]>(endpoint);
        setIngredients(data);
      } catch (err) {
        console.error("Fetch ingredients error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchIngredients();
  }, [category, search]);

  const handleCheckSuitability = async (ingredient: Ingredient) => {
    setSelectedIngredient(ingredient);
    setIsChecking(true);
    try {
      const res = await apiRequest<IngredientCheckResponse>('/ingredients/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ingredient_name: ingredient.name })
      });
      setSuitabilityResult(res);
    } catch (err: any) {
      console.error("Suitability check error:", err);
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div>
        <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
          Cosmetic Pharmacology Library
        </span>
        <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
          Ingredient Intelligence
        </h1>
        <p className="text-xs text-charcoal-700/60 mt-0.5">
          Scientific monographs, active interactions, and personalized tolerance analysis.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-card flex flex-wrap gap-4 items-center justify-between">
        <div className="flex flex-wrap gap-1.5 text-xs">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 rounded-xl font-semibold capitalize transition-all ${
                category === cat
                  ? 'bg-charcoal-900 text-white shadow-soft'
                  : 'bg-cream-100 text-charcoal-700 hover:bg-cream-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-charcoal-700/40 absolute left-3 top-2.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Search active ingredient..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3.5 py-1.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400"
          />
        </div>
      </div>

      {/* Ingredients Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ingredients.map((ing) => (
          <div
            key={ing.id}
            className="p-6 rounded-3xl bg-white border border-cream-300 shadow-soft hover-lift flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest bg-sage-50 px-2 py-0.5 rounded-md border border-sage-200">
                  {ing.category}
                </span>
                <span className="text-[10px] text-charcoal-700/50">Comedogenic: {ing.comedogenic_rating}/5</span>
              </div>

              <h3 className="font-heading font-semibold text-lg text-charcoal-900 mb-1">
                {ing.name}
              </h3>
              <p className="text-[11px] text-charcoal-700/50 font-mono mb-3">INCI: {ing.inci_name}</p>

              <p className="text-xs text-charcoal-700/80 leading-relaxed mb-4 line-clamp-3">
                {ing.description}
              </p>

              {/* Benefits Pills */}
              <div className="space-y-1.5 mb-4">
                <p className="text-[11px] font-semibold text-charcoal-800">Primary Actions:</p>
                <div className="flex flex-wrap gap-1">
                  {ing.benefits.slice(0, 3).map((b, i) => (
                    <span key={i} className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-cream-100 text-charcoal-700">
                      • {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Suitability Trigger Button */}
            <div className="pt-4 border-t border-cream-200">
              <button
                type="button"
                onClick={() => handleCheckSuitability(ing)}
                className="w-full py-2.5 px-4 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-soft transition-all flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-3.5 h-3.5 text-rose-300" />
                <span>Is this suitable for me?</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Interactive Suitability Modal */}
      {selectedIngredient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-charcoal-900/40 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl border border-cream-300 shadow-card max-w-lg w-full p-6 sm:p-8 space-y-5 relative">
            <button
              onClick={() => { setSelectedIngredient(null); setSuitabilityResult(null); }}
              className="absolute top-4 right-4 text-charcoal-700/50 hover:text-charcoal-900 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest">
                Personalized Tolerance Assessment
              </span>
              <h3 className="font-heading font-bold text-2xl text-charcoal-900 mt-0.5">
                {selectedIngredient.name}
              </h3>
            </div>

            {isChecking && (
              <div className="py-8 text-center text-xs text-charcoal-700/60 animate-pulse">
                Evaluating against your declared skin type, concerns, and allergies...
              </div>
            )}

            {suitabilityResult && (
              <div className="space-y-4">
                {/* Result Pill */}
                <div
                  className={`p-4 rounded-2xl border flex items-center gap-3 ${
                    suitabilityResult.suitability === 'Suitable'
                      ? 'bg-sage-50 border-sage-200 text-sage-900'
                      : suitabilityResult.suitability === 'Use With Caution'
                      ? 'bg-amber-50 border-amber-200 text-amber-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  {suitabilityResult.suitability === 'Suitable' && <CheckCircle2 className="w-6 h-6 text-sage-600 flex-shrink-0" />}
                  {suitabilityResult.suitability === 'Use With Caution' && <AlertTriangle className="w-6 h-6 text-amber-600 flex-shrink-0" />}
                  {suitabilityResult.suitability === 'Avoid' && <XCircle className="w-6 h-6 text-rose-600 flex-shrink-0" />}
                  <div>
                    <h4 className="font-heading font-bold text-base">{suitabilityResult.suitability}</h4>
                    <p className="text-xs mt-0.5">{suitabilityResult.reason}</p>
                  </div>
                </div>

                {/* Conflict Warnings if any */}
                {suitabilityResult.conflicting_allergies.length > 0 && (
                  <div className="p-3 rounded-xl bg-rose-100/80 border border-rose-300 text-xs text-rose-900">
                    <strong>Allergy Alert:</strong> Direct conflict with {suitabilityResult.conflicting_allergies.join(', ')}. Do not apply.
                  </div>
                )}

                {/* Practical Guidance */}
                <div className="p-4 rounded-2xl bg-cream-50 border border-cream-200 text-xs text-charcoal-800 space-y-1">
                  <p className="font-semibold text-charcoal-900">Application & Buffering Guidance:</p>
                  <p className="text-charcoal-700/80 leading-relaxed">{suitabilityResult.guidance}</p>
                </div>

                {/* Close Button */}
                <button
                  type="button"
                  onClick={() => { setSelectedIngredient(null); setSuitabilityResult(null); }}
                  className="w-full py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 transition-all"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
};
