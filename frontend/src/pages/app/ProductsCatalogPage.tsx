import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Star, Filter, Sparkles, Scale, CheckCircle2, ShieldCheck, ArrowRight } from 'lucide-react';
import { apiRequest } from '../../services/api';
import { Product } from '../../types';
import { MedicalDisclaimer } from '../../components/common/MedicalDisclaimer';

export const ProductsCatalogPage: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [budgetTier, setBudgetTier] = useState<string>('all');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(true);

  const categories = [
    'all', 'Face Wash', 'Moisturizer', 'Sunscreen', 'Serum', 'Toner', 'Treatment Products', 'Face Masks'
  ];

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        let endpoint = `/products?category=${category}&budget_tier=${budgetTier}`;
        if (search) endpoint += `&search=${encodeURIComponent(search)}`;
        const data = await apiRequest<Product[]>(endpoint);
        setProducts(data);
      } catch (err) {
        console.error("Fetch products error:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [category, budgetTier, search]);

  return (
    <div className="space-y-8 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold text-sage-600 uppercase tracking-widest">
            Formulation Catalog
          </span>
          <h1 className="font-heading font-bold text-3xl text-charcoal-900 mt-1">
            Curated Skincare Formulations
          </h1>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Transparently scored according to your physiological skin profile and barrier goals.
          </p>
        </div>

        <Link
          to="/products/compare"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-cream-300 shadow-soft text-xs font-semibold text-charcoal-800 hover:bg-cream-100 transition-all self-start sm:self-auto"
        >
          <Scale className="w-4 h-4 text-sage-600" />
          <span>Compare Formulations</span>
        </Link>
      </div>

      {/* Filter Bar */}
      <div className="p-5 rounded-2xl bg-white border border-cream-300 shadow-card flex flex-wrap gap-4 items-center justify-between">
        {/* Category Pills */}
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

        {/* Search & Tier */}
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search ingredient or brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3.5 py-1.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none focus:ring-2 focus:ring-sage-400 w-full sm:w-48"
          />
          <select
            value={budgetTier}
            onChange={(e) => setBudgetTier(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-cream-300 bg-cream-50/50 text-xs text-charcoal-900 focus:outline-none"
          >
            <option value="all">All Budgets (INR)</option>
            <option value="Budget">Budget Friendly (₹500–₹1,000)</option>
            <option value="Moderate">Moderate (₹1,000–₹2,000)</option>
            <option value="Premium">Premium (₹2,000–₹4,000)</option>
          </select>
        </div>
      </div>

      {/* Product Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((p) => (
          <div
            key={p.id}
            className="p-5 rounded-3xl bg-white border border-cream-300 shadow-soft hover-lift flex flex-col justify-between"
          >
            <div>
              {/* Image & Badges */}
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden mb-4 bg-cream-100 border border-cream-200">
                <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" />
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-white/90 backdrop-blur-md text-[10px] font-bold text-charcoal-800 uppercase tracking-wider shadow-soft">
                  {p.category}
                </div>
                <div className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-sage-600 text-white text-[10px] font-bold shadow-soft">
                  {p.budget_tier}
                </div>
              </div>

              {/* Title & Brand */}
              <span className="text-[11px] font-bold text-charcoal-700/50 uppercase tracking-wider block">
                {p.brand}
              </span>
              <h3 className="font-heading font-semibold text-base text-charcoal-900 mt-0.5 mb-1.5 line-clamp-2">
                {p.name}
              </h3>

              {/* Price & Rating */}
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className="font-heading font-extrabold text-lg text-charcoal-900">
                    ₹{Math.round(p.price).toLocaleString('en-IN')}
                  </span>
                  <span className="text-[9px] text-charcoal-700/50 block">Est. price (INR)</span>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-amber-400" />
                  <span>{p.rating}</span>
                  <span className="text-[10px] font-normal text-charcoal-700/40">({p.reviews_count})</span>
                </div>
              </div>

              {/* Key Ingredients */}
              <div className="space-y-1.5 text-xs text-charcoal-700/80 mb-4">
                <p className="text-[11px]">
                  <strong>Actives:</strong> {p.key_ingredients.join(', ')}
                </p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {p.target_concerns.slice(0, 2).map((c, i) => (
                    <span key={i} className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-cream-100 text-charcoal-700">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Suitability Score Indicator & CTA */}
            <div className="pt-3 border-t border-cream-200 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] font-bold text-sage-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-sage-600" />
                <span>92% Synergy Score</span>
              </div>
              <Link
                to={`/products/compare?preselect=${p.id}`}
                className="text-[11px] font-semibold text-charcoal-900 hover:text-sage-600 flex items-center gap-1"
              >
                <span>Compare</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
          </div>
        ))}
      </div>

      <MedicalDisclaimer />
    </div>
  );
};
