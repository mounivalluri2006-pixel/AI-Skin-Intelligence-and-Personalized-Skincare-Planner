import React from 'react';
import { ShieldCheck, Heart, Moon, CheckCircle, Droplets, Info } from 'lucide-react';
import { ScoreBreakdown } from '../../types';

interface HealthScoreGaugeProps {
  score: number;
  breakdown?: ScoreBreakdown;
  skinType?: string;
  size?: number;
}

export const HealthScoreGauge: React.FC<HealthScoreGaugeProps> = ({
  score = 82.5,
  breakdown,
  skinType = "Combination",
  size = 180
}) => {
  // SVG circular geometry
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const getScoreColor = (s: number) => {
    if (s >= 85) return 'text-sage-600 stroke-sage-500';
    if (s >= 70) return 'text-amber-600 stroke-amber-500';
    return 'text-rose-500 stroke-rose-400';
  };

  const getScoreCategory = (s: number) => {
    if (s >= 85) return 'Optimal Barrier Health';
    if (s >= 70) return 'Balanced / Minor Congestion';
    return 'Barrier Support Required';
  };

  const components = [
    {
      title: 'Skin Condition',
      weight: '35%',
      score: breakdown?.skin_condition?.score ?? 84.0,
      icon: Heart,
      color: 'text-rose-400 bg-rose-50',
      description: 'Derived from detected micro-blemishes, erythema, and epidermal texture'
    },
    {
      title: 'Lifestyle & Diet',
      weight: '20%',
      score: breakdown?.lifestyle_habits?.score ?? 86.0,
      icon: ShieldCheck,
      color: 'text-sage-500 bg-sage-50',
      description: 'Nutritional balance, exercise frequency, and environmental oxidants'
    },
    {
      title: 'Sleep Restorative Cycle',
      weight: '15%',
      score: breakdown?.sleep_quality?.score ?? 80.0,
      icon: Moon,
      color: 'text-indigo-400 bg-indigo-50',
      description: 'Nocturnal cellular repair efficiency and circadian regularity'
    },
    {
      title: 'Routine Consistency',
      weight: '20%',
      score: breakdown?.routine_consistency?.score ?? 85.0,
      icon: CheckCircle,
      color: 'text-amber-500 bg-amber-50',
      description: 'Adherence to photoprotection and evening barrier recovery steps'
    },
    {
      title: 'Hydration Turgor',
      weight: '10%',
      score: breakdown?.hydration_level?.score ?? 90.0,
      icon: Droplets,
      color: 'text-cyan-500 bg-cyan-50',
      description: 'Daily fluid volume supporting stratum corneum moisture retention'
    }
  ];

  return (
    <div className="bg-white/80 rounded-3xl p-6 sm:p-8 border border-cream-300 shadow-card backdrop-blur-md">
      <div className="flex flex-col md:flex-row items-center gap-8">
        {/* Left: Circular Animated Gauge */}
        <div className="flex flex-col items-center flex-shrink-0">
          <div className="relative" style={{ width: size, height: size }}>
            <svg className="w-full h-full transform -rotate-90">
              {/* Background Track */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                className="stroke-cream-200"
                strokeWidth={strokeWidth}
                fill="transparent"
              />
              {/* Animated Value Arc */}
              <circle
                cx={size / 2}
                cy={size / 2}
                r={radius}
                className={`transition-all duration-1000 ease-out ${getScoreColor(score)}`}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>

            {/* Inner Circular Score Content */}
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-4xl font-extrabold text-charcoal-900 tracking-tight font-heading">
                {score}
              </span>
              <span className="text-[11px] font-semibold text-charcoal-700/50 uppercase tracking-wider">
                out of 100
              </span>
            </div>
          </div>

          <div className="text-center mt-3">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold bg-sage-50 text-sage-800 border border-sage-200 shadow-soft">
              {getScoreCategory(score)}
            </span>
            <p className="text-[11px] text-charcoal-700/60 mt-1">
              Primary Skin Profile: <strong className="text-charcoal-800">{skinType}</strong>
            </p>
          </div>
        </div>

        {/* Right: 5 Weighted Components Breakdown */}
        <div className="flex-1 w-full space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-cream-200">
            <h4 className="font-heading font-semibold text-sm text-charcoal-900">
              Algorithmic Component Weights
            </h4>
            <span className="text-[11px] text-charcoal-700/50">Scientific Weighted Matrix</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {components.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div key={idx} className="p-3 rounded-xl bg-cream-50/80 border border-cream-300/60 hover-lift">
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${item.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-charcoal-900 leading-tight">{item.title}</p>
                        <span className="text-[10px] text-charcoal-700/50">Weight: {item.weight}</span>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-charcoal-900">{item.score}%</span>
                  </div>
                  {/* Mini Progress Bar */}
                  <div className="w-full bg-cream-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="bg-sage-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.score}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
