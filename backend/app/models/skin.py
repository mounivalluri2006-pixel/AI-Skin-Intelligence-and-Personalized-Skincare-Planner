from sqlalchemy import Column, Integer, String, Float, Text, Boolean, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.session import Base
from app.utils.time_utils import utc_now

class UserProfile(Base):
    __tablename__ = "user_profiles"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    budget_tier = Column(String(50), default="Moderate")  # Budget, Moderate, Premium
    monthly_budget = Column(Float, default=1500.0)
    country = Column(String(100), nullable=True)
    city = Column(String(100), nullable=True)
    onboarding_completed = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="user_profile")

class SkinProfile(Base):
    __tablename__ = "skin_profiles"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    skin_type = Column(String(50), default="Normal")  # Normal, Dry, Oily, Combination, Sensitive
    allergies = Column(Text, default="[]")  # JSON string array of allergic ingredients (e.g. Fragrance, Essential oils, etc.)
    sensitivities = Column(Text, default="[]")  # JSON string array
    concerns = Column(Text, default="[]")  # JSON string array
    goals = Column(Text, default="[]")  # JSON string array
    current_products = Column(Text, nullable=True)
    sun_reaction = Column(String(100), nullable=True)  # Burns easily, tans easily, etc.
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="skin_profile")

class SkinConcern(Base):
    __tablename__ = "skin_concerns"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    category = Column(String(50), default="General")
    description = Column(Text, nullable=True)
    severity_options = Column(String(100), default="Low,Moderate,High")
    recommended_care = Column(Text, nullable=True)
    key_ingredients = Column(Text, nullable=True)
    routine_suggestions = Column(Text, nullable=True)

class SkinImage(Base):
    __tablename__ = "skin_images"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    file_path = Column(String(255), nullable=False)
    original_filename = Column(String(255), nullable=True)
    image_type = Column(String(50), default="ANALYSIS")  # ANALYSIS, PROGRESS_BEFORE, PROGRESS_AFTER
    width = Column(Integer, nullable=True)
    height = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    predictions = relationship("AIPrediction", back_populates="image")

class AIPrediction(Base):
    __tablename__ = "ai_predictions"
    id = Column(Integer, primary_key=True, index=True)
    image_id = Column(Integer, ForeignKey("skin_images.id"), nullable=False)
    model_version = Column(String(100), default="EfficientNet-B0-Explainable-v1")
    predicted_condition = Column(String(100), nullable=False)
    confidence = Column(Float, nullable=False)
    top_predictions = Column(Text, default="[]")  # JSON string array of {condition, probability}
    gradcam_path = Column(String(255), nullable=True)
    gradcam_base64 = Column(Text, nullable=True)
    is_development_mode = Column(Boolean, default=False)
    inference_time_ms = Column(Float, default=0.0)
    created_at = Column(DateTime, default=utc_now)

    image = relationship("SkinImage", back_populates="predictions")

class SkinAssessment(Base):
    __tablename__ = "skin_assessments"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    image_id = Column(Integer, ForeignKey("skin_images.id"), nullable=True)
    prediction_id = Column(Integer, ForeignKey("ai_predictions.id"), nullable=True)
    overall_health_score = Column(Float, default=75.0)
    score_breakdown = Column(Text, default="{}")  # JSON: condition 35%, lifestyle 20%, sleep 15%, routine 20%, hydration 10%
    detected_skin_type = Column(String(50), default="Normal")
    predicted_condition = Column(String(150), nullable=True)
    confidence = Column(Float, nullable=True)
    severity_level = Column(String(50), default="Moderate")
    image_url = Column(String(255), nullable=True)
    primary_concerns = Column(Text, default="[]")  # JSON array
    secondary_concerns = Column(Text, default="[]")  # JSON array
    environmental_factors = Column(Text, default="{}")  # JSON: UV, climate, pollution
    lifestyle_factors = Column(Text, default="{}")  # JSON: sleep, water, stress
    recommendations_summary = Column(Text, nullable=True)
    recommended_products_json = Column(Text, nullable=True)  # JSON array of recommended products snapshot
    routine_json = Column(Text, nullable=True)  # JSON snapshot of personalized AM/PM/Weekly routine
    review_required = Column(Boolean, default=False)
    dermatologist_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="assessments")
    image = relationship("SkinImage")
    prediction = relationship("AIPrediction")
    user_concerns = relationship("UserConcern", back_populates="assessment")
    virtual_dermatologist_opinions = relationship("VirtualDermatologistRecommendation", back_populates="assessment")


class VirtualDermatologistRecommendation(Base):
    __tablename__ = "virtual_dermatologist_recommendations"
    id = Column(Integer, primary_key=True, index=True)
    assessment_id = Column(Integer, ForeignKey("skin_assessments.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    dermatologist_id = Column(Integer, nullable=False)  # 1..10
    dermatologist_name = Column(String(150), nullable=False)
    specialization = Column(String(200), nullable=False)
    predicted_condition = Column(String(150), nullable=False)
    confidence = Column(Float, nullable=False)
    severity_level = Column(String(50), nullable=False)
    personalized_recommendations = Column(Text, default="[]")  # JSON list
    morning_routine = Column(Text, default="[]")  # JSON list of routine step dicts
    night_routine = Column(Text, default="[]")  # JSON list of routine step dicts
    recommended_products = Column(Text, default="[]")  # JSON list of product dicts
    precautions = Column(Text, default="[]")  # JSON list
    created_at = Column(DateTime, default=utc_now)

    assessment = relationship("SkinAssessment", back_populates="virtual_dermatologist_opinions")
    user = relationship("User")

class UserConcern(Base):
    __tablename__ = "user_concerns"
    id = Column(Integer, primary_key=True, index=True)
    assessment_id = Column(Integer, ForeignKey("skin_assessments.id"), nullable=False)
    concern_name = Column(String(100), nullable=False)
    severity = Column(String(50), default="Moderate")  # Low, Moderate, High
    confidence = Column(Float, default=0.85)
    affected_zones = Column(String(100), default="Forehead, Cheeks, Chin")
    created_at = Column(DateTime, default=utc_now)

    assessment = relationship("SkinAssessment", back_populates="user_concerns")
