import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ArrowRight, ArrowLeft, Check, ShieldAlert, CheckCircle2 } from 'lucide-react';
import confetti from 'canvas-confetti';
import { apiRequest } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { useToast } from '../../contexts/ToastContext';

export const OnboardingWizard: React.FC = () => {
  const navigate = useNavigate();
  const { updateUserContext } = useAuth();
  const { success, error } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State covering all 7 steps
  const [data, setData] = useState({
    // Step 1: Basic Profile
    age_group: '25-34',
    goals: ['Hydration', 'Skin barrier health'],

    // Step 2: Skin Information
    skin_type: 'Combination',
    concerns: ['Acne', 'Dark Spots'],
    allergies: ['Fragrance'],
    sensitivities: ['High-percentage Glycolic Acid'],

    // Step 3: Lifestyle
    exercise_frequency: 'Moderate',
    diet_pattern: 'Balanced',
    smoking_exposure: 'None',
    alcohol_exposure: 'None',
    stress_level: 'Moderate',

    // Step 4: Sleep
    average_sleep_hours: 7.5,
    sleep_quality: 'Good',
    sleep_consistency: 'Consistent',

    // Step 5: Hydration
    daily_water_intake_liters: 2.2,

    // Step 6: Environment
    sun_exposure: 'Moderate',
    pollution_exposure: 'Moderate',
    climate: 'Temperate',
    outdoor_activity: '1-2 hours',

    // Step 7: Goals & Budget (INR)
    budget_tier: 'Moderate',
    monthly_budget: 1500.0
  });

  const skinTypeOptions = ['Normal', 'Dry', 'Oily', 'Combination', 'Sensitive'];
  const concernOptions = [
    'Acne', 'Hyperpigmentation', 'Dark Spots', 'Dry Skin',
    'Oily Skin', 'Sensitive Skin', 'Wrinkles', 'Fine Lines', 'Redness', 'Uneven Skin Tone'
  ];
  const goalOptions = [
    'Acne care', 'Hydration', 'Brightness', 'Dark spot care',
    'Anti-aging', 'Oil control', 'Sensitive skin care', 'Even skin tone'
  ];
  const commonAllergies = ['Fragrance', 'Essential Oils', 'Parabens', 'Sulfates', 'Aspirin / Salicylate', 'Nut Oils', 'Lanolin'];

  const toggleArrayItem = (key: 'goals' | 'concerns' | 'allergies' | 'sensitivities', item: string) => {
    setData((prev) => {
      const arr = prev[key];
      if (arr.includes(item)) {
        return { ...prev, [key]: arr.filter((x) => x !== item) };
      } else {
        return { ...prev, [key]: [...arr, item] };
      }
    });
  };

  const handleFinish = async () => {
    setIsSubmitting(true);
    try {
      await apiRequest('/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      updateUserContext({ onboarding_completed: true });
      confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });
      success("Skin Profile established! Your personalized routine is ready.");
      navigate('/dashboard');
    } catch (err: any) {
      error(err.message || "Failed to complete onboarding.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent py-10 sm:py-16">
      <div className="max-w-2xl mx-auto px-4 sm:px-6">
        {/* Progress Bar Header */}
        <div className="mb-8 text-center space-y-2">
          <span className="text-[11px] font-bold text-sage-600 uppercase tracking-widest">
            Step {currentStep} of 7
          </span>
          <h1 className="font-heading font-bold text-2xl sm:text-3xl text-charcoal-900">
            {currentStep === 1 && "Basic Profile & Age Group"}
            {currentStep === 2 && "Skin Type, Concerns & Allergies"}
            {currentStep === 3 && "Lifestyle & Daily Habits"}
            {currentStep === 4 && "Restorative Sleep Rhythm"}
            {currentStep === 5 && "Daily Hydration Level"}
            {currentStep === 6 && "Environmental & Climate Exposure"}
            {currentStep === 7 && "Skincare Goals & Monthly Budget"}
          </h1>
          <div className="w-full bg-cream-200 h-2 rounded-full overflow-hidden mt-3 max-w-md mx-auto">
            <div
              className="bg-sage-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${(currentStep / 7) * 100}%` }}
            />
          </div>
        </div>

        {/* Form Wizard Step Cards */}
        <div className="p-8 rounded-3xl bg-white border border-cream-300 shadow-card backdrop-blur-md">
          {/* STEP 1: Basic Profile */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-2">Age Group</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {['18-24', '25-34', '35-44', '45-54', '55+'].map((ag) => (
                    <button
                      type="button"
                      key={ag}
                      onClick={() => setData({ ...data, age_group: ag })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        data.age_group === ag
                          ? 'bg-charcoal-900 text-white border-charcoal-900 shadow-soft'
                          : 'bg-cream-50 text-charcoal-800 border-cream-300 hover:bg-cream-100'
                      }`}
                    >
                      {ag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-2">Primary Skin Goals</label>
                <div className="flex flex-wrap gap-2">
                  {goalOptions.map((goal) => {
                    const active = data.goals.includes(goal);
                    return (
                      <button
                        type="button"
                        key={goal}
                        onClick={() => toggleArrayItem('goals', goal)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 ${
                          active
                            ? 'bg-sage-600 text-white border-sage-600 shadow-soft'
                            : 'bg-cream-50 text-charcoal-800 border-cream-300 hover:bg-cream-100'
                        }`}
                      >
                        {active && <Check className="w-3 h-3" />}
                        <span>{goal}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: Skin Information */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-2">Primary Skin Type</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {skinTypeOptions.map((st) => (
                    <button
                      type="button"
                      key={st}
                      onClick={() => setData({ ...data, skin_type: st })}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border transition-all ${
                        data.skin_type === st
                          ? 'bg-charcoal-900 text-white border-charcoal-900 shadow-soft'
                          : 'bg-cream-50 text-charcoal-800 border-cream-300 hover:bg-cream-100'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-2">Active Skin Concerns</label>
                <div className="flex flex-wrap gap-2">
                  {concernOptions.map((concern) => {
                    const active = data.concerns.includes(concern);
                    return (
                      <button
                        type="button"
                        key={concern}
                        onClick={() => toggleArrayItem('concerns', concern)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          active
                            ? 'bg-rose-400 text-charcoal-950 border-rose-400 shadow-soft'
                            : 'bg-cream-50 text-charcoal-800 border-cream-300 hover:bg-cream-100'
                        }`}
                      >
                        {concern}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-2">
                  Known Allergies & Irritants (Strictly Filtered)
                </label>
                <div className="flex flex-wrap gap-2">
                  {commonAllergies.map((allergy) => {
                    const active = data.allergies.includes(allergy);
                    return (
                      <button
                        type="button"
                        key={allergy}
                        onClick={() => toggleArrayItem('allergies', allergy)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                          active
                            ? 'bg-charcoal-900 text-rose-300 border-charcoal-900 shadow-soft'
                            : 'bg-cream-50 text-charcoal-800 border-cream-300 hover:bg-cream-100'
                        }`}
                      >
                        {allergy}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Lifestyle */}
          {currentStep === 3 && (
            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-charcoal-800 mb-1">Exercise Frequency</label>
                <select
                  value={data.exercise_frequency}
                  onChange={(e) => setData({ ...data, exercise_frequency: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                >
                  <option value="Sedentary">Sedentary (Rare workout)</option>
                  <option value="Light">Light (1-2 days/week)</option>
                  <option value="Moderate">Moderate (3-4 days/week)</option>
                  <option value="Active">Active (5+ days/week)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-charcoal-800 mb-1">Diet Pattern</label>
                <select
                  value={data.diet_pattern}
                  onChange={(e) => setData({ ...data, diet_pattern: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                >
                  <option value="Balanced">Balanced Whole-Foods</option>
                  <option value="High-Sugar">High-Sugar / Refined Carbohydrates</option>
                  <option value="Vegan">Plant-Based / Vegan</option>
                  <option value="Keto">Low Carb / Ketogenic</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Smoking Exposure</label>
                  <select
                    value={data.smoking_exposure}
                    onChange={(e) => setData({ ...data, smoking_exposure: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                  >
                    <option value="None">None</option>
                    <option value="Occasional">Occasional / Secondhand</option>
                    <option value="Regular">Regular</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Alcohol Exposure</label>
                  <select
                    value={data.alcohol_exposure}
                    onChange={(e) => setData({ ...data, alcohol_exposure: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                  >
                    <option value="None">None</option>
                    <option value="Low">Low (1-2 drinks/week)</option>
                    <option value="Moderate">Moderate (3-5 drinks/week)</option>
                    <option value="High">High (6+ drinks/week)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-charcoal-800 mb-1">Daily Stress Level</label>
                <select
                  value={data.stress_level}
                  onChange={(e) => setData({ ...data, stress_level: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                >
                  <option value="Low">Low / Mindful</option>
                  <option value="Moderate">Moderate (Manageable)</option>
                  <option value="High">High (High Cortisol / Demanding)</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 4: Sleep */}
          {currentStep === 4 && (
            <div className="space-y-4 text-xs">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="font-semibold text-charcoal-800">Average Sleep Duration</label>
                  <span className="font-bold text-sage-700">{data.average_sleep_hours} Hours</span>
                </div>
                <input
                  type="range"
                  min="4"
                  max="10"
                  step="0.5"
                  value={data.average_sleep_hours}
                  onChange={(e) => setData({ ...data, average_sleep_hours: parseFloat(e.target.value) })}
                  className="w-full accent-sage-600 cursor-pointer"
                />
              </div>

              <div>
                <label className="block font-semibold text-charcoal-800 mb-1">Sleep Quality</label>
                <select
                  value={data.sleep_quality}
                  onChange={(e) => setData({ ...data, sleep_quality: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                >
                  <option value="Excellent">Excellent (Deep restorative, uninterrupted)</option>
                  <option value="Good">Good (Minor awakenings)</option>
                  <option value="Fair">Fair (Frequently light)</option>
                  <option value="Poor">Poor (Restless / Insomnia)</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-charcoal-800 mb-1">Circadian Consistency</label>
                <select
                  value={data.sleep_consistency}
                  onChange={(e) => setData({ ...data, sleep_consistency: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                >
                  <option value="Consistent">Consistent (Same bedtime +/- 30 min)</option>
                  <option value="Somewhat">Somewhat regular</option>
                  <option value="Irregular">Irregular / Shift work</option>
                </select>
              </div>
            </div>
          )}

          {/* STEP 5: Hydration */}
          {currentStep === 5 && (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 rounded-full bg-cyan-50 text-cyan-600 flex items-center justify-center mx-auto text-2xl font-bold border border-cyan-200">
                💧
              </div>
              <div>
                <label className="block font-heading font-semibold text-base text-charcoal-900 mb-1">
                  Daily Water Intake (Liters)
                </label>
                <p className="text-xs text-charcoal-700/60 max-w-sm mx-auto mb-4">
                  Hydration directly influences skin cell turgor and stratum corneum desquamation.
                </p>
                <div className="text-3xl font-heading font-bold text-charcoal-900 mb-3">
                  {data.daily_water_intake_liters} L
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="4.5"
                  step="0.1"
                  value={data.daily_water_intake_liters}
                  onChange={(e) => setData({ ...data, daily_water_intake_liters: parseFloat(e.target.value) })}
                  className="w-full max-w-xs accent-cyan-600 cursor-pointer mx-auto"
                />
              </div>
            </div>
          )}

          {/* STEP 6: Environment */}
          {currentStep === 6 && (
            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Sun / UV Exposure</label>
                  <select
                    value={data.sun_exposure}
                    onChange={(e) => setData({ ...data, sun_exposure: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                  >
                    <option value="Low">Low (Primarily indoors)</option>
                    <option value="Moderate">Moderate (Commute / Light outdoors)</option>
                    <option value="High">High (Active outdoor sun exposure)</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Pollution Exposure</label>
                  <select
                    value={data.pollution_exposure}
                    onChange={(e) => setData({ ...data, pollution_exposure: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                  >
                    <option value="Low">Low (Rural / Clean air)</option>
                    <option value="Moderate">Moderate (Suburban)</option>
                    <option value="High">High (Dense urban metropolis)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Climate</label>
                  <select
                    value={data.climate}
                    onChange={(e) => setData({ ...data, climate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                  >
                    <option value="Temperate">Temperate</option>
                    <option value="Humid">Humid / Tropical</option>
                    <option value="Dry">Arid / Dry desert</option>
                    <option value="Cold">Cold / Harsh winter</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-charcoal-800 mb-1">Daily Outdoor Activity</label>
                  <select
                    value={data.outdoor_activity}
                    onChange={(e) => setData({ ...data, outdoor_activity: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-cream-300 bg-cream-50"
                  >
                    <option value="<1 hour">&lt; 1 hour</option>
                    <option value="1-2 hours">1-2 hours</option>
                    <option value="3+ hours">3+ hours</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 7: Goals & Budget */}
          {currentStep === 7 && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-charcoal-800 mb-2">Monthly Skincare Budget Tier (INR)</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { tier: 'Budget', label: 'Budget Friendly', budget: 750, est: '₹500 – ₹1,000 / mo', desc: 'Affordable Indian pharmacy & clean staples' },
                    { tier: 'Moderate', label: 'Moderate', budget: 1500, est: '₹1,000 – ₹2,000 / mo', desc: 'Clinical dermaceutical standards' },
                    { tier: 'Premium', label: 'Premium', budget: 3000, est: '₹2,000 – ₹4,000 / mo', desc: 'High-potency bioceuticals & luxury' }
                  ].map((b) => (
                    <button
                      type="button"
                      key={b.tier}
                      onClick={() => setData({ ...data, budget_tier: b.tier as any, monthly_budget: b.budget })}
                      className={`p-3.5 rounded-2xl text-left border transition-all ${
                        data.budget_tier === b.tier
                          ? 'bg-charcoal-900 text-white border-charcoal-900 shadow-soft'
                          : 'bg-cream-50 text-charcoal-800 border-cream-300 hover:bg-cream-100'
                      }`}
                    >
                      <p className="font-heading font-semibold text-sm">{b.label}</p>
                      <p className={`text-[11px] font-bold ${data.budget_tier === b.tier ? 'text-sage-300' : 'text-sage-700'}`}>{b.est}</p>
                      <p className={`text-[10px] mt-1 ${data.budget_tier === b.tier ? 'text-cream-200/70' : 'text-charcoal-700/60'}`}>{b.desc}</p>
                    </button>
                  ))}
                </div>
                <p className="text-[10px] text-charcoal-700/50 mt-2">
                  Estimated Indian-market prices in INR (₹) are used for routine planning.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-sage-50 border border-sage-200 text-xs text-charcoal-800 leading-relaxed flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-sage-600 flex-shrink-0 mt-0.5" />
                <div>
                  <strong>Ready to generate your Intelligence Blueprint:</strong> We will cross-reference your {data.skin_type} skin type, declared allergies, and budget tier to form your tailored daily morning, evening, and weekly routine.
                </div>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          <div className="flex items-center justify-between pt-6 mt-6 border-t border-cream-200">
            {currentStep > 1 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep - 1)}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-charcoal-800 hover:bg-cream-100 transition-all flex items-center gap-1.5"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Previous Step</span>
              </button>
            ) : <div />}

            {currentStep < 7 ? (
              <button
                type="button"
                onClick={() => setCurrentStep(currentStep + 1)}
                className="px-6 py-2.5 rounded-xl bg-charcoal-900 text-cream-100 text-xs font-semibold hover:bg-charcoal-800 hover-lift shadow-soft transition-all flex items-center gap-1.5"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleFinish}
                className="px-7 py-3 rounded-xl bg-sage-600 text-white text-xs font-bold hover:bg-sage-700 hover-lift shadow-card transition-all flex items-center gap-2 disabled:opacity-50"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSubmitting ? "Generating Blueprint..." : "Build My Intelligent Routine"}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
