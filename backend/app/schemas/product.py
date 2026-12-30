from pydantic import BaseModel
from typing import Optional, List

class IngredientDetail(BaseModel):
    id: int
    name: str
    inci_name: Optional[str]
    category: str
    description: str
    benefits: List[str]
    suitable_skin_types: List[str]
    suitable_concerns: List[str]
    usage: Optional[str]
    frequency: Optional[str]
    possible_irritation: Optional[str]
    ingredient_interactions: Optional[str]
    allergy_warning: Optional[str]
    beginner_guidance: Optional[str]
    comedogenic_rating: int

class IngredientCheckRequest(BaseModel):
    ingredient_name: str

class IngredientCheckResponse(BaseModel):
    ingredient_name: str
    suitability: str  # "Suitable", "Use With Caution", "Avoid"
    reason: str
    conflicting_allergies: List[str] = []
    sensitivities_flagged: List[str] = []
    routine_interactions: List[str] = []
    guidance: str

class ProductDetail(BaseModel):
    id: int
    name: str
    brand: str
    category: str
    price: float
    currency: str
    rating: float
    reviews_count: int
    image_url: Optional[str]
    volume_ml: int
    budget_tier: str
    suitable_skin_types: List[str]
    target_concerns: List[str]
    key_ingredients: List[str]
    full_ingredients_list: Optional[str]
    is_fragrance_free: bool
    is_cruelty_free: bool
    suitability_score: Optional[float] = None

class ProductCompareRequest(BaseModel):
    product_ids: List[int]

class ProductCompareResponse(BaseModel):
    products: List[ProductDetail]
    best_match_id: Optional[int]
    comparison_summary: str
