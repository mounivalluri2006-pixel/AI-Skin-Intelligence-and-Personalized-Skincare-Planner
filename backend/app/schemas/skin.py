from pydantic import BaseModel
from typing import Optional, List, Dict, Any
from datetime import datetime

class ConcernItem(BaseModel):
    concern_name: str
    severity: str  # Low, Moderate, High
    confidence: float
    description: Optional[str] = None
    recommended_care: Optional[str] = None
    key_ingredients: Optional[List[str]] = []
    routine_suggestions: Optional[str] = None

class PredictionItem(BaseModel):
    condition: str
    confidence: float

class SkinAnalyzeResponse(BaseModel):
    success: bool
    prediction: str
    confidence: float
    top_predictions: List[PredictionItem] = []
    skin_type: str
    concerns: List[ConcernItem] = []
    health_score: float
    score_breakdown: Dict[str, float] = {}
    gradcam_url: Optional[str] = None
    gradcam_base64: Optional[str] = None
    recommendations: List[str] = []
    model_status: str = "Connected"  # "Connected", "Development Fallback", etc.
    disclaimer: str = "This assessment is for educational and wellness planning purposes and is NOT a medical diagnosis."

class SkinAssessmentDetail(BaseModel):
    id: int
    user_id: int
    overall_health_score: float
    score_breakdown: Dict[str, Any]
    detected_skin_type: str
    primary_concerns: List[str]
    secondary_concerns: List[str]
    environmental_factors: Dict[str, Any]
    lifestyle_factors: Dict[str, Any]
    recommendations_summary: Optional[str]
    review_required: bool
    dermatologist_notes: Optional[str]
    created_at: datetime
    image_url: Optional[str]
    gradcam_url: Optional[str]
