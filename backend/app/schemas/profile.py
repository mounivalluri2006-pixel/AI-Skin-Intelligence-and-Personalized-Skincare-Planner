from pydantic import BaseModel
from typing import Optional, List

class UserProfileUpdate(BaseModel):
    budget_tier: Optional[str] = "Moderate"
    monthly_budget: Optional[float] = 1500.0
    country: Optional[str] = None
    city: Optional[str] = None

class SkinProfileUpdate(BaseModel):
    skin_type: Optional[str] = "Normal"
    allergies: Optional[List[str]] = []
    sensitivities: Optional[List[str]] = []
    concerns: Optional[List[str]] = []
    goals: Optional[List[str]] = []
    current_products: Optional[str] = None
    sun_reaction: Optional[str] = None

class OnboardingInput(BaseModel):
    # Step 1 - Basic Profile
    age_group: str = "25-34"
    goals: List[str] = ["Hydration", "Even skin tone"]

    # Step 2 - Skin Information
    skin_type: str = "Normal"
    concerns: List[str] = []
    allergies: List[str] = []
    sensitivities: List[str] = []

    # Step 3 - Lifestyle
    exercise_frequency: str = "Moderate"
    diet_pattern: str = "Balanced"
    smoking_exposure: str = "None"
    alcohol_exposure: str = "None"
    stress_level: str = "Moderate"

    # Step 4 - Sleep
    average_sleep_hours: float = 7.5
    sleep_quality: str = "Good"
    sleep_consistency: str = "Consistent"

    # Step 5 - Hydration
    daily_water_intake_liters: float = 2.2

    # Step 6 - Environment
    sun_exposure: str = "Moderate"
    pollution_exposure: str = "Moderate"
    climate: str = "Temperate"
    outdoor_activity: str = "1-2 hours"

    # Budget & Extras
    budget_tier: str = "Moderate"
    monthly_budget: float = 1500.0
