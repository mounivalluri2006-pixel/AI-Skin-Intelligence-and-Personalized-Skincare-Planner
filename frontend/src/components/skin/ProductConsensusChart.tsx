import React, { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  LabelList
} from 'recharts';
import { Award, BarChart3, CheckCircle2, Info, FlaskConical } from 'lucide-react';
import { ProductConsensusData, VirtualDermatologistOpinion } from '../../types';

interface ProductConsensusChartProps {
  consensus: ProductConsensusData;
  opinions?: VirtualDermatologistOpinion[];
  title?: string;
}

const wrapLabelLines = (text: string, maxCharsPerLine = 15, maxLines = 4): string[] => {
  const words = (text || '').trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if ((current + ' ' + word).length <= maxCharsPerLine) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) {
        // Put remaining words on the last line or let it wrap naturally
      }
    }
  }
  if (current) lines.push(current);

  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    const last = kept[maxLines - 1];
    kept[maxLines - 1] = last.length > maxCharsPerLine - 1 ? `${last.slice(0, maxCharsPerLine - 1)}…` : `${last}…`;
    return kept;
  }
  return lines;
};

const WrappedProductXAxisTick: React.FC<any> = ({ x, y, payload }) => {
  const lines = wrapLabelLines(String(payload?.value || ''), 15, 4);
  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={0}
        y={0}
        dy={12}
        textAnchor="middle"
        fill="#374151"
        fontSize={10}
        fontWeight={500}
      >
        {lines.map((line, idx) => (
          <tspan key={idx} x={0} dy={idx === 0 ? 0 : 13}>
            {line}
          </tspan>
        ))}
      </text>
    </g>
  );
};

export const ProductConsensusChart: React.FC<ProductConsensusChartProps> = ({
  consensus,
  opinions,
  title = 'Virtual Dermatologist Product Recommendation Analytics'
}) => {
  const ingredientData = useMemo(() => {
    if (!opinions || opinions.length === 0) return [];
    const totalDerms = opinions.length;
    const counts = new Map<string, number>();

    for (const op of opinions) {
      const seenInDerm = new Set<string>();
      for (const prod of op.recommended_products || []) {
        for (const rawIng of prod.key_ingredients || []) {
          const ing = String(rawIng || '').trim();
          if (!ing || seenInDerm.has(ing)) continue;
          seenInDerm.add(ing);
          counts.set(ing, (counts.get(ing) || 0) + 1);
        }
      }
    }

    const sorted = Array.from(counts.entries())
      .map(([name, count]) => ({
        name,
        recommendation_count: count,
        total_dermatologists: totalDerms,
        recommendation_ratio: `${count}/${totalDerms}`,
        frequency_pct: Math.round((count / totalDerms) * 1000) / 10,
        is_highest: false,
      }))
      .sort((a, b) => b.recommendation_count - a.recommendation_count || a.name.localeCompare(b.name));

    if (sorted.length > 0) {
      const topCount = sorted[0].recommendation_count;
      sorted.forEach((item) => {
        if (item.recommendation_count === topCount) item.is_highest = true;
      });
    }
    return sorted;
  }, [opinions]);

  if (!consensus || !consensus.products || consensus.products.length === 0) {
    return null;
  }

  const highest = consensus.highest_recommended_product;
  const chartData = consensus.products;
  const minProductChartWidth = Math.max(580, chartData.length * 108);
  const ingredientChartHeight = Math.max(260, ingredientData.length * 46 + 60);

  return (
    <div className="p-6 sm:p-8 rounded-3xl bg-white border border-cream-300 shadow-card space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-cream-200">
        <div>
          <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest flex items-center gap-1.5">
            <BarChart3 className="w-3.5 h-3.5 text-sage-600" />
            <span>10-Dermatologist Product Consensus</span>
          </span>
          <h3 className="font-heading font-bold text-xl text-charcoal-900 mt-0.5">{title}</h3>
          <p className="text-xs text-charcoal-700/60 mt-0.5">
            Aggregated across all {consensus.total_dermatologists} virtual AI dermatologists for your current skin assessment.
          </p>
        </div>
        <span className="self-start sm:self-auto px-3 py-1 rounded-full bg-cream-100 border border-cream-300 text-[11px] font-bold text-charcoal-800">
          {consensus.multi_dermatologist_products.length} Multi-Recommended Products
        </span>
      </div>

      {/* Highest Recommended Product Spotlight */}
      {highest && (
        <div className="p-5 rounded-2xl bg-gradient-to-r from-sage-50 to-cream-100 border-2 border-sage-400 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-sage-600 text-white flex items-center justify-center flex-shrink-0 shadow-soft">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-sage-700 text-white inline-block mb-1">
                Highest Recommended Product
              </span>
              <h4 className="font-heading font-bold text-base sm:text-lg text-charcoal-900">
                {highest.name}
              </h4>
              <p className="text-xs text-charcoal-700/70">
                Category: <strong>{highest.category}</strong> • Brand: {highest.brand} •{' '}
                <span>{highest.frequency_pct}% Consensus</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-4 md:text-right flex-shrink-0">
            <div className="px-3.5 py-2 rounded-xl bg-white border border-cream-300">
              <span className="text-[10px] font-semibold text-charcoal-700/60 uppercase block">
                Est. Price (INR)
              </span>
              <span className="font-heading font-extrabold text-base text-charcoal-900">
                ₹{Math.round(highest.estimated_price).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="px-3.5 py-2 rounded-xl bg-charcoal-900 text-cream-100">
              <span className="text-[10px] font-semibold text-cream-200/70 uppercase block">
                Consensus
              </span>
              <span className="font-heading font-extrabold text-base text-sage-300">
                {highest.recommendation_ratio}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 1. Recommended Products Graph */}
      <div className="space-y-3">
        <h4 className="font-heading font-semibold text-sm text-charcoal-900">
          Recommended Products (Out of {consensus.total_dermatologists} Dermatologists)
        </h4>
        <div className="w-full overflow-x-auto pb-2">
          <div style={{ minWidth: `${minProductChartWidth}px`, height: '410px' }} className="w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={chartData}
                margin={{ top: 32, right: 24, left: 8, bottom: 20 }}
                barCategoryGap="24%"
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" vertical={false} />
                <XAxis
                  dataKey="name"
                  stroke="#6B7280"
                  interval={0}
                  height={92}
                  tickLine={false}
                  tick={<WrappedProductXAxisTick />}
                />
                <YAxis
                  domain={[0, consensus.total_dermatologists]}
                  allowDecimals={false}
                  stroke="#6B7280"
                  fontSize={11}
                  width={48}
                  label={{
                    value: 'Recommendations',
                    angle: -90,
                    position: 'insideLeft',
                    style: { fontSize: '11px', fill: '#6B7280' }
                  }}
                />
                <Tooltip
                  formatter={(value: any, _name: any, props: any) => [
                    `${value}/${consensus.total_dermatologists} (${props?.payload?.frequency_pct}%) — Est. ₹${Math.round(
                      props?.payload?.estimated_price || 0
                    ).toLocaleString('en-IN')}`,
                    props?.payload?.name || 'Recommendations'
                  ]}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E5E7EB',
                    fontSize: '12px',
                    boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                  }}
                />
                <Bar dataKey="recommendation_count" radius={[8, 8, 0, 0]} maxBarSize={48} name="Dermatologist Count">
                  <LabelList
                    dataKey="recommendation_ratio"
                    position="top"
                    offset={8}
                    style={{ fontSize: '11px', fontWeight: 700, fill: '#2D312E' }}
                  />
                  {chartData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.is_highest_recommended ? '#D17278' : '#8FA89B'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* 2. Recommended Active Ingredients & Acids Graph (Horizontal Bar Chart) */}
      {ingredientData.length > 0 && (
        <div className="pt-6 border-t border-cream-200 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <span className="text-[10px] font-bold text-sage-600 uppercase tracking-widest flex items-center gap-1.5">
                <FlaskConical className="w-3.5 h-3.5 text-sage-600" />
                <span>Ingredient &amp; Acid Consensus</span>
              </span>
              <h4 className="font-heading font-semibold text-sm text-charcoal-900 mt-0.5">
                Recommended Active Ingredients &amp; Acids (Out of {opinions?.length || consensus.total_dermatologists} Dermatologists)
              </h4>
            </div>
            <span className="self-start sm:self-auto px-2.5 py-1 rounded-full bg-cream-100 border border-cream-300 text-[11px] font-semibold text-charcoal-700">
              {ingredientData.length} Active Ingredients
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <div style={{ minWidth: '480px', height: `${ingredientChartHeight}px` }} className="w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={ingredientData}
                  layout="vertical"
                  margin={{ top: 16, right: 56, left: 16, bottom: 24 }}
                  barCategoryGap="24%"
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE5" horizontal={false} />
                  <XAxis
                    type="number"
                    domain={[0, opinions?.length || consensus.total_dermatologists]}
                    allowDecimals={false}
                    stroke="#6B7280"
                    fontSize={11}
                    label={{
                      value: 'Dermatologist Recommendations',
                      position: 'insideBottom',
                      offset: -12,
                      style: { fontSize: '11px', fill: '#6B7280' }
                    }}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={215}
                    interval={0}
                    tickLine={false}
                    tick={{ fontSize: 11, fill: '#2D312E', fontWeight: 500 }}
                  />
                  <Tooltip
                    formatter={(value: any, _name: any, props: any) => [
                      `${value}/${props?.payload?.total_dermatologists} (${props?.payload?.frequency_pct}%)`,
                      props?.payload?.name || 'Recommendations'
                    ]}
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '12px',
                      border: '1px solid #E5E7EB',
                      fontSize: '12px',
                      boxShadow: '0 4px 20px rgba(0,0,0,0.08)'
                    }}
                  />
                  <Bar dataKey="recommendation_count" radius={[0, 8, 8, 0]} barSize={22} name="Dermatologist Count">
                    <LabelList
                      dataKey="recommendation_ratio"
                      position="right"
                      offset={10}
                      style={{ fontSize: '11px', fontWeight: 700, fill: '#2D312E' }}
                    />
                    {ingredientData.map((entry, index) => (
                      <Cell
                        key={`ing-cell-${index}`}
                        fill={entry.is_highest ? '#D17278' : '#8FA89B'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Detailed Comparison Table */}
      <div className="overflow-x-auto border border-cream-200 rounded-2xl">
        <table className="w-full text-left border-collapse text-xs min-w-[540px]">
          <thead>
            <tr className="bg-cream-100/80 border-b border-cream-200 text-charcoal-700/70 uppercase text-[10px]">
              <th className="py-2.5 px-3.5">Product</th>
              <th className="py-2.5 px-3.5">Category</th>
              <th className="py-2.5 px-3.5">Est. Price (INR)</th>
              <th className="py-2.5 px-3.5">Count</th>
              <th className="py-2.5 px-3.5">Frequency</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-100">
            {consensus.products.map((prod, idx) => (
              <tr
                key={idx}
                className={prod.is_highest_recommended ? 'bg-sage-50/70 font-semibold' : 'bg-white'}
              >
                <td className="py-2.5 px-3.5 text-charcoal-900">
                  <div className="flex items-center gap-1.5">
                    {prod.is_highest_recommended && (
                      <CheckCircle2 className="w-3.5 h-3.5 text-rose-500 flex-shrink-0" />
                    )}
                    <span>{prod.name}</span>
                  </div>
                </td>
                <td className="py-2.5 px-3.5 text-charcoal-700/80">{prod.category}</td>
                <td className="py-2.5 px-3.5 font-bold text-charcoal-900">
                  ₹{Math.round(prod.estimated_price).toLocaleString('en-IN')}
                </td>
                <td className="py-2.5 px-3.5 font-bold text-sage-800">{prod.recommendation_ratio}</td>
                <td className="py-2.5 px-3.5 text-charcoal-700">{prod.frequency_pct}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-charcoal-700/60">
        <Info className="w-3.5 h-3.5 text-sage-600 flex-shrink-0" />
        <span>{consensus.price_note}</span>
      </div>
    </div>
  );
};
