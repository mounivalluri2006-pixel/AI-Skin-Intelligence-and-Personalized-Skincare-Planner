import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Scale, CheckCircle2, AlertTriangle, Star, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { Product } from '../../types';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const ProductComparisonPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [selectedIds, setSelectedIds] = useState<number[]>([1, 2]);
  const [comparisonData, setComparisonData] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        const prods = await apiRequest<Product[]>('/products');
        setAllProducts(prods);

        const preselect = searchParams.get('preselect');
        let initialIds = [1, 2];
        if (preselect) {
          const pid = parseInt(preselect);
          initialIds = [pid, pid === 1 ? 2 : 1];
        }
        setSelectedIds(initialIds);

        const compRes = await apiRequest('/products/compare', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ product_ids: initialIds })
        });
        setComparisonData(compRes);
      } catch (err) {
        console.error("Comparison load error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, [searchParams]);

  const handleToggleSelect = async (productId: number) => {
    let newIds = [...selectedIds];
    if (newIds.includes(productId)) {
      if (newIds.length <= 2) return; // Keep minimum 2
      newIds = newIds.filter((id) => id !== productId);
    } else {
      if (newIds.length >= 4) newIds.shift(); // Max 4
      newIds.push(productId);
    }
    setSelectedIds(newIds);

    try {
      const compRes = await apiRequest('/products/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product_ids: newIds })
      });
      setComparisonData(compRes);
    } catch (err) {
      console.error("Comparison update error:", err);
    }
  };

  const comparedProducts: Product[] = comparisonData?.products || [];

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div>
        <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
          Formulation Side-by-Side Analysis
        </span>
        <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
          Product Formulation Comparison
        </h1>
        <p className="text-xs text-charcoal-700/60 mt-0.5">
          Evaluate synergy, irritant risk, and skin barrier match side-by-side.
        </p>
      </div>

      {/* Product Selection Tray */}
      <div className="p-5 rounded-3xl bg-white border border-cream-300 shadow-card space-y-3">
        <span className="text-xs font-semibold text-charcoal-800 block">
          Select Formulations to Compare (2 - 4 Products)
        </span>
        <div className="flex flex-wrap gap-2">
          {allProducts.map((p) => {
            const isSelected = selectedIds.includes(p.id);
            return (
              <button
                key={p.id}
                onClick={() => handleToggleSelect(p.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-charcoal-900 text-cream-100 border-charcoal-900 shadow-soft'
                    : 'bg-cream-100 text-charcoal-800 border-cream-200 hover:bg-cream-200'
                }`}
              >
                <span>{p.name}</span>
                {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-sage-400" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Comparison Table */}
      <div className="p-6 rounded-3xl bg-white border border-cream-300 shadow-card overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[650px]">
          <thead>
            <tr className="border-b border-cream-200">
              <th className="py-4 px-4 text-xs font-semibold text-charcoal-700/50 uppercase w-48">
                Formulation Metric
              </th>
              {comparedProducts.map((p) => {
                const isBest = comparisonData?.best_match_id === p.id;
                return (
                  <th key={p.id} className="py-4 px-4">
                    <div className="space-y-2">
                      {isBest && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-sage-100 text-sage-800 border border-sage-200">
                          <Sparkles className="w-3 h-3 text-sage-600" />
                          <span>Highest Synergy</span>
                        </span>
                      )}
                      <img src={p.image_url} alt={p.name} className="w-16 h-16 rounded-xl object-cover shadow-soft" />
                      <h4 className="font-heading font-semibold text-sm text-charcoal-900 leading-tight">{p.name}</h4>
                      <p className="text-[11px] text-charcoal-700/60">{p.brand}</p>
                    </div>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-100 text-xs text-charcoal-800">
            <tr>
              <td className="py-3 px-4 font-semibold text-charcoal-700/70">Estimated Price (INR)</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="py-3 px-4 font-bold font-heading text-sm text-charcoal-900">
                  ₹{Math.round(p.price).toLocaleString('en-IN')}
                  <span className="text-[10px] font-normal text-charcoal-700/50 block">{p.budget_tier} Tier (Est.)</span>
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-4 font-semibold text-charcoal-700/70">User Synergy Score</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="py-3 px-4">
                  <span className="inline-block px-2 py-0.5 rounded-lg bg-sage-50 text-sage-800 font-bold border border-sage-200">
                    {p.suitability_score || 90} / 100
                  </span>
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-4 font-semibold text-charcoal-700/70">User Rating</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="py-3 px-4 font-semibold flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                  <span>{p.rating} ({p.reviews_count} reviews)</span>
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-4 font-semibold text-charcoal-700/70">Key Active Ingredients</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="py-3 px-4">
                  {p.key_ingredients?.join(', ')}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-4 font-semibold text-charcoal-700/70">Target Skin Types</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="py-3 px-4">
                  {p.suitable_skin_types?.join(', ')}
                </td>
              ))}
            </tr>

            <tr>
              <td className="py-3 px-4 font-semibold text-charcoal-700/70">Fragrance Free</td>
              {comparedProducts.map((p) => (
                <td key={p.id} className="py-3 px-4">
                  {p.is_fragrance_free ? (
                    <span className="text-sage-700 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-sage-600" /> Yes
                    </span>
                  ) : (
                    <span className="text-amber-600 font-semibold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-500" /> Contains Fragrance
                    </span>
                  )}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* AI Recommendation Summary Box */}
      {comparisonData?.comparison_summary && (
        <div className="p-5 rounded-2xl bg-sage-50 border border-sage-200 text-xs text-charcoal-800 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-sage-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-semibold text-charcoal-900">Comparative AI Synergy Assessment</h4>
            <p className="leading-relaxed text-charcoal-700">{comparisonData.comparison_summary}</p>
            {comparedProducts.length > 0 && (
              <p className="text-[11px] font-semibold text-sage-800">
                Combined Estimated Price ({comparedProducts.length} products): ₹
                {Math.round(comparedProducts.reduce((sum, item) => sum + Number(item.price || 0), 0)).toLocaleString('en-IN')} (INR estimate)
              </p>
            )}
          </div>
        </div>
      )}

      <MedicalDisclaimer />
    </div>
  );
};
