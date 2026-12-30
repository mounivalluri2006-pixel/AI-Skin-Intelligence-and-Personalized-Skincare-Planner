export type UserRole = 'USER' | 'CONSULTANT' | 'DERMATOLOGIST' | 'ADMIN';

export interface User {
  id: number;
  username?: string;
  full_name: string;
  email: string;
  role_name: UserRole;
  age_group?: string;
  gender?: string;
  onboarding_completed: boolean;
  created_at?: string;
}

export interface UserProfile {
  user_id: number;
  full_name: string;
  email: string;
  role: UserRole;
  age_group?: string;
  gender?: string;
  budget_tier: 'Budget' | 'Moderate' | 'Premium';
  monthly_budget: number;
  country?: string;
  city?: string;
  onboarding_completed: boolean;
}

export interface SkinProfile {
  skin_type: string;
  allergies: string[];
  sensitivities: string[];
  concerns: string[];
  goals: string[];
  current_products?: string;
  sun_reaction?: string;
}

export interface ScoreComponent {
  score: number;
  weight: number;
  contribution: number;
  description: string;
}

export interface ScoreBreakdown {
  skin_condition: ScoreComponent;
  lifestyle_habits: ScoreComponent;
  sleep_quality: ScoreComponent;
  routine_consistency: ScoreComponent;
  hydration_level: ScoreComponent;
}

export interface SkinHealthScoreData {
  overall_health_score: number;
  breakdown: ScoreBreakdown;
  skin_type: string;
  main_concern: string;
  water_intake_liters: number;
  sleep_score: number;
  routine_consistency_score: number;
}

export interface ConcernItem {
  concern_name: string;
  severity: 'Low' | 'Moderate' | 'High';
  confidence: number;
  description?: string;
  recommended_care?: string;
  key_ingredients?: string[];
  routine_suggestions?: string;
}

export interface PredictionItem {
  condition: string;
  confidence: number;
}

export interface BudgetPlanProduct {
  role: string;
  name: string;
  brand: string;
  cost: number;
  lasts: string;
}

export interface BudgetAlternative {
  highEnd: string;
  budgetSwap: string;
  saving: string;
}

export interface BudgetPlanTier {
  tier_name: 'Budget' | 'Moderate' | 'Premium';
  label?: string;
  range: string;
  currency?: string;
  estTotal: number;
  description: string;
  products: BudgetPlanProduct[];
  alternatives: BudgetAlternative[];
  price_disclaimer?: string;
}

export interface BudgetPlanData {
  Budget: BudgetPlanTier;
  Moderate: BudgetPlanTier;
  Premium: BudgetPlanTier;
}

export interface VirtualDermatologistProduct {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  currency: string;
  budget_tier: string;
  rating: number;
  image_url?: string;
  key_ingredients?: string[];
  suitability_score?: number;
}

export interface VirtualDermatologistOpinion {
  dermatologist_id: number;
  dermatologist_name: string;
  credentials: string;
  specialization: string;
  approach: string;
  avatar_url: string;
  predicted_condition: string;
  confidence: number;
  severity_level: 'Low' | 'Moderate' | 'High' | string;
  personalized_recommendations: string[];
  morning_routine: RoutineStep[];
  night_routine: RoutineStep[];
  recommended_products: VirtualDermatologistProduct[];
  precautions: string[];
  is_ai_generated: boolean;
  opinion_disclaimer: string;
}

export interface ProductConsensusItem {
  product_id?: number;
  name: string;
  brand: string;
  category: string;
  estimated_price: number;
  currency: string;
  budget_tier: string;
  image_url?: string;
  recommendation_count: number;
  total_dermatologists: number;
  recommendation_ratio: string;
  frequency_pct: number;
  recommended_by: string[];
  avg_suitability_score: number;
  is_highest_recommended: boolean;
}

export interface ProductConsensusData {
  total_dermatologists: number;
  total_unique_products: number;
  highest_recommended_product: ProductConsensusItem | null;
  multi_dermatologist_products: ProductConsensusItem[];
  products: ProductConsensusItem[];
  price_note: string;
}

export interface SkinAnalyzeResponse {
  success: boolean;
  assessment_id?: number;
  created_at?: string;
  image_url?: string;
  prediction: string;
  confidence: number;
  severity_level?: string;
  top_predictions: PredictionItem[];
  skin_type: string;
  skin_type_scores?: Record<string, number>;
  available_skin_types?: string[];
  concerns: ConcernItem[];
  health_score: number;
  score_breakdown: ScoreBreakdown;
  gradcam_url?: string;
  gradcam_base64?: string;
  recommendations: string[];
  model_status: string;
  disclaimer: string;
  personalized_routine?: Routine;
  recommended_products?: Product[];
  budget_plan?: BudgetPlanData;
  budget_tier?: 'Budget' | 'Moderate' | 'Premium';
  image_metrics?: {
    erythema_score: number;
    texture_roughness: number;
    pigment_variance: number;
    shine_index: number;
    clarity_score: number;
  };
  virtual_dermatologists?: VirtualDermatologistOpinion[];
  product_consensus?: ProductConsensusData;
}

export interface RoutineStep {
  id: number;
  step_order: number;
  period: 'MORNING' | 'EVENING' | 'WEEKLY';
  product_type: string;
  product_name: string;
  ingredient_focus: string;
  how_to_use: string;
  frequency: string;
  safety_note: string;
  is_completed_today: boolean;
}

export interface Routine {
  id: number;
  name: string;
  skin_type: string;
  target_concerns: string[];
  morning_steps: RoutineStep[];
  evening_steps: RoutineStep[];
  weekly_steps: RoutineStep[];
}

export interface WeeklyPlannerDay {
  day_name: string;
  date_str: string;
  is_today: boolean;
  morning_status: string;
  evening_status: string;
  weekly_task?: string | null;
  adherence_pct: number;
}

export interface WeeklyPlannerResponse {
  week_label: string;
  adherence_rate: number;
  completed_count: number;
  days: WeeklyPlannerDay[];
}

export interface Product {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  currency: string;
  rating: number;
  reviews_count: number;
  image_url: string;
  volume_ml: number;
  budget_tier: 'Budget' | 'Moderate' | 'Premium';
  suitable_skin_types: string[];
  target_concerns: string[];
  key_ingredients: string[];
  full_ingredients_list?: string;
  is_fragrance_free: boolean;
  is_cruelty_free: boolean;
  suitability_score?: number;
}

export interface Ingredient {
  id: number;
  name: string;
  inci_name?: string;
  category: string;
  description: string;
  benefits: string[];
  suitable_skin_types: string[];
  suitable_concerns: string[];
  usage?: string;
  frequency?: string;
  possible_irritation?: string;
  allergy_warning?: string;
  beginner_guidance?: string;
  comedogenic_rating: number;
  interactions?: Array<{
    with: string;
    type: 'SYNERGISTIC' | 'CAUTION' | 'CONFLICT';
    description: string;
    guidance: string;
  }>;
}

export interface IngredientCheckResponse {
  ingredient_name: string;
  suitability: 'Suitable' | 'Use With Caution' | 'Avoid';
  reason: string;
  conflicting_allergies: string[];
  sensitivities_flagged: string[];
  routine_interactions: string[];
  guidance: string;
}

export interface ProgressRecord {
  id: number;
  recorded_date: string;
  display_date: string;
  skin_health_score: number;
  routine_adherence_pct: number;
  hydration_liters: number;
  sleep_hours: number;
  concern_severity: string;
  concern_tag: string;
  notes?: string;
  before_image_path?: string;
  after_image_path?: string;
}

export interface BeforeAfterItem {
  id: number;
  recorded_date: string;
  concern_tag: string;
  notes?: string;
  before_image_path: string;
  after_image_path: string;
  days_apart: number;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  notification_type: string;
  target_role?: string;
  scheduled_date?: string;
  date?: string;
  time?: string;
  is_read: boolean;
  created_at: string;
  created_at_iso?: string;
}

export interface ReportItem {
  id: number;
  title: string;
  report_type: string;
  pdf_url: string;
  excel_url: string;
  summary: Record<string, any>;
  created_at: string;
}
