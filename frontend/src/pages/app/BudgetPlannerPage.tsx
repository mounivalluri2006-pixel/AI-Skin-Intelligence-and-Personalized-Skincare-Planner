import React, { useState, useEffect } from 'react';
import { Sparkles, CheckCircle2, Info } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { useToast } from '../../contexts/ToastContext';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';
import { BudgetPlanData, SkinAnalyzeResponse, UserProfile } from '../../types';

export const BudgetPlannerPage: React.FC = () => {
  const { success, error } = useToast();
  const [selectedTier, setSelectedTier] = useState<'Budget' | 'Moderate' | 'Premium'>('Moderate');
  const [budgetPlans, setBudgetPlans] = useState<BudgetPlanData | null>(null);
  const [detectedCondition, setDetectedCondition] = useState<string>('');
  const [skinType, setSkinType] = useState<string>('Combination');
  const [saving, setSaving] = useState(false);

  const fallbackPlans: BudgetPlanData = {
    Budget: {
      tier_name: 'Budget',
      label: 'Budget Friendly',
      range: '₹500 – ₹1,000 / month',
      currency: 'INR',
      estTotal: 798,
      description: 'Clean, fragrance-free Indian-market pharmacy staples focusing on gentle hydration, ceramide barrier repair, and mineral photoprotection.',
      products: [
        { role: 'Cleanser', name: 'Gentle Hydrating Cream-to-Foam Cleanser', brand: 'DermBarrier Labs', cost: 349, lasts: '2.5 months (₹140/mo)' },
        { role: 'Treatment', name: 'Niacinamide 10% + Zinc 1% Sebum Control Serum', brand: 'Clinical Pure', cost: 449, lasts: '2 months (₹225/mo)' },
        { role: 'Moisturizer', name: 'Ultra-Lightweight Aqua Cloud Water Gel', brand: 'HydroLuxe', cost: 399, lasts: '2 months (₹200/mo)' },
        { role: 'Sunscreen', name: 'Everyday Matte Mineral Sunscreen SPF 50', brand: 'SunSafe India', cost: 349, lasts: '1.5 months (₹233/mo)' },
      ],
      alternatives: [
        { highEnd: 'Luxury Triple Lipid Cream (₹3,800)', budgetSwap: 'Barrier Restore Multi-Ceramide Complex (₹699)', saving: 'Save 81%' },
        { highEnd: 'Designer Vitamin C + Ferulic Serum (₹4,500)', budgetSwap: 'Vitamin C 10% + Alpha Arbutin Drops (₹479)', saving: 'Save 89%' }
      ]
    },
    Moderate: {
      tier_name: 'Moderate',
      label: 'Moderate',
      range: '₹1,000 – ₹2,000 / month',
      currency: 'INR',
      estTotal: 1639,
      description: 'Gold-standard clinical cosmeceuticals with active concentrations targeted for barrier restoration and pigment correction.',
      products: [
        { role: 'Cleanser', name: 'Clarifying Purifying Gel Cleanser with Zinc PCA', brand: 'ClarifyBotanics', cost: 549, lasts: '2 months (₹275/mo)' },
        { role: 'Treatment', name: 'Polyglutamic & 4D Hyaluronic Acid Plumping Serum', brand: 'Clinical Pure', cost: 599, lasts: '1.5 months (₹399/mo)' },
        { role: 'Moisturizer', name: 'Barrier Restore Multi-Ceramide Lipid Complex', brand: 'DermBarrier Labs', cost: 699, lasts: '1.5 months (₹466/mo)' },
        { role: 'Sunscreen', name: 'Invisible Mineral Fluid SPF 50+ PA++++', brand: 'SolarShield Clinical', cost: 749, lasts: '1.5 months (₹499/mo)' },
      ],
      alternatives: [
        { highEnd: 'Prescription-grade Retinoid Kit (₹3,200)', budgetSwap: 'Azelaic Acid 10% + BHA Clarifying Protocol (₹449)', saving: 'Save 86%' }
      ]
    },
    Premium: {
      tier_name: 'Premium',
      label: 'Premium',
      range: '₹2,000 – ₹4,000 / month',
      currency: 'INR',
      estTotal: 2916,
      description: 'Advanced bioceuticals featuring encapsulated retinaldehyde, multi-peptide complexes, and lipid barrier infusions.',
      products: [
        { role: 'Cleanser', name: 'Squalane & Amino Acid Gentle Cleansing Oil', brand: 'Chronos Bioceuticals', cost: 1099, lasts: '2 months (₹550/mo)' },
        { role: 'Treatment', name: 'Encapsulated Retinaldehyde 0.05% Cellular Serum', brand: 'Chronos Bioceuticals', cost: 1999, lasts: '3 months (₹666/mo)' },
        { role: 'Antioxidant', name: '15% Pure Vitamin C + E Ferulic Acid Elixir', brand: 'Aesthetic Science Lab', cost: 1799, lasts: '2 months (₹900/mo)' },
        { role: 'Moisturizer', name: 'Bio-Identical Ceramide & Cellular Matrix Cream', brand: 'Chronos', cost: 1999, lasts: '2.5 months (₹800/mo)' },
      ],
      alternatives: [
        { highEnd: 'Med-Spa Chemical Peel (₹6,500/session)', budgetSwap: 'Weekly At-Home Exfoliant + Barrier Routine (₹599)', saving: 'Save 90%' }
      ]
    }
  };

  useEffect(() => {
    const loadPersonalizedBudget = async () => {
      try {
        const [profileRes, latestAnalytics] = await Promise.all([
          apiRequest<UserProfile>('/profile').catch(() => null),
          apiRequest<any>('/skin/latest-analytics').catch(() => null)
        ]);

        const tier = (profileRes?.budget_tier as 'Budget' | 'Moderate' | 'Premium') || 'Moderate';
        setSelectedTier(tier);

        const st = latestAnalytics?.assessment?.detected_skin_type || 'Combination';
        const cond = latestAnalytics?.assessment?.predicted_condition || undefined;
        setSkinType(st);
        if (cond) setDetectedCondition(cond);

        const sim = await apiRequest<SkinAnalyzeResponse>('/skin/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            skin_type: st,
            condition: cond,
            budget_tier: tier,
          })
        });
        if (sim?.budget_plan) {
          setBudgetPlans(sim.budget_plan);
        }
      } catch (err) {
        console.error('Budget planner load error:', err);
      }
    };
    loadPersonalizedBudget();
  }, []);

  const plans = budgetPlans || fallbackPlans;
  const currentPlan = plans[selectedTier];
  const tierMonthlyTarget: Record<'Budget' | 'Moderate' | 'Premium', number> = {
    Budget: 750,
    Moderate: 1500,
    Premium: 3000,
  };

  const handleSaveBudget = async () => {
    setSaving(true);
    try {
      await apiRequest('/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          budget_tier: selectedTier,
          monthly_budget: tierMonthlyTarget[selectedTier],
        }),
      });
      success(`Saved ${currentPlan.label || selectedTier} tier (${currentPlan.range}) to your profile!`);
    } catch (err: any) {
      error(err.message || 'Could not save budget preference.');
    } finally {
      setSaving(false);
    }
  };

  const tierLabels: Record<'Budget' | 'Moderate' | 'Premium', string> = {
    Budget: 'Budget Friendly',
    Moderate: 'Moderate',
    Premium: 'Premium',
  };

  const upfrontTotal = currentPlan.products.reduce((acc, item) => acc + Number(item.cost || 0), 0);

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div>
        <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
          Financial Transparency • Indian Rupees (INR)
        </span>
        <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
          Budget Skincare Planner (₹)
        </h1>
        <p className="text-xs text-charcoal-700/60 mt-0.5">
          Tailored to your {skinType} skin{detectedCondition ? ` & ${detectedCondition}` : ''} using affordable Indian-market estimated prices.
        </p>
      </div>

      {/* Tier Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {(['Budget', 'Moderate', 'Premium'] as const).map((tier) => {
          const isSelected = selectedTier === tier;
          const plan = plans[tier];
          return (
            <div
              key={tier}
              onClick={() => setSelectedTier(tier)}
              className={`p-6 rounded-3xl border shadow-card cursor-pointer transition-all hover-lift ${
                isSelected
                  ? 'bg-charcoal-900 text-cream-100 border-charcoal-900 ring-2 ring-sage-400'
                  : 'bg-white text-charcoal-900 border-cream-300'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-heading font-semibold text-lg">{tierLabels[tier]}</h3>
                {isSelected && <CheckCircle2 className="w-5 h-5 text-sage-300" />}
              </div>
              <span className={`text-xs font-bold block mb-2 ${isSelected ? 'text-sage-300' : 'text-sage-700'}`}>
                {plan.range}
              </span>
              <p className={`text-xs leading-relaxed ${isSelected ? 'text-cream-200/70' : 'text-charcoal-700/70'}`}>
                {plan.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Selected Tier Routine Breakdown */}
      <div className="p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-cream-200">
          <div>
            <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest">
              Selected Protocol • {skinType} Skin
            </span>
            <h3 className="font-heading font-bold text-2xl text-charcoal-900 mt-0.5">
              {tierLabels[selectedTier]} Monthly Skincare Allocation
            </h3>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase font-semibold text-charcoal-700/50 block">Est. Monthly Cost</span>
            <span className="font-heading font-extrabold text-2xl text-sage-700">
              ~₹{Math.round(currentPlan.estTotal).toLocaleString('en-IN')} / mo
            </span>
            <span className="text-[10px] text-charcoal-700/50 block">
              Full kit upfront est.: ₹{Math.round(upfrontTotal).toLocaleString('en-IN')}
            </span>
          </div>
        </div>

        {/* Product Breakdown Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-heading font-semibold text-sm text-charcoal-900">
              Included Product Formulations (Estimated Indian-Market Prices)
            </h4>
          </div>
          <div className="divide-y divide-cream-100 border border-cream-200 rounded-2xl overflow-hidden">
            {currentPlan.products.map((item, idx) => (
              <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 bg-cream-50/40">
                <div>
                  <span className="text-[10px] font-bold text-sage-700 uppercase tracking-wider">{item.role}</span>
                  <p className="font-semibold text-xs text-charcoal-900">{item.name}</p>
                  <p className="text-[11px] text-charcoal-700/50">{item.brand}</p>
                </div>
                <div className="text-right">
                  <span className="font-heading font-bold text-xs text-charcoal-900">
                    ₹{Math.round(item.cost).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[10px] text-charcoal-700/50 block">{item.lasts}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-charcoal-700/60">
            <Info className="w-3.5 h-3.5 text-sage-600 flex-shrink-0" />
            <span>Prices shown are estimated Indian-market INR (₹) values and not verified live e-commerce prices.</span>
          </div>
        </div>

        {/* Affordable Alternatives */}
        <div className="space-y-3">
          <h4 className="font-heading font-semibold text-sm text-charcoal-900">
            Cost-Saving Swaps & Equivalents
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {currentPlan.alternatives.map((alt, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-sage-50/70 border border-sage-200 text-xs text-charcoal-800 space-y-1">
                <p className="font-bold text-sage-800">{alt.saving}</p>
                <p className="text-[11px] text-charcoal-700 line-through">Expensive: {alt.highEnd}</p>
                <p className="font-semibold text-charcoal-900">Smart Swap: {alt.budgetSwap}</p>
              </div>
            ))}
          </div>
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSaveBudget}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-soft transition-all flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <Sparkles className="w-3.5 h-3.5 text-rose-300" />
          <span>{saving ? 'Saving...' : `Apply ${tierLabels[selectedTier]} Protocol to My Profile`}</span>
        </button>
      </div>

      <MedicalDisclaimer />
    </div>
  );
};
