import json
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.skin import SkinProfile
from app.models.product import Ingredient, IngredientInteraction
from app.auth.security import get_current_user
from app.services.recommendation_engine import recommendation_engine
from app.schemas.product import IngredientCheckRequest, IngredientCheckResponse

router = APIRouter(prefix="/ingredients", tags=["Ingredient Intelligence"])

@router.get("")
def list_ingredients(
    search: Optional[str] = None,
    category: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Ingredient)
    if search:
        query = query.filter(Ingredient.name.ilike(f"%{search}%") | Ingredient.description.ilike(f"%{search}%"))
    if category and category.lower() != "all":
        query = query.filter(Ingredient.category == category)
    
    ingredients = query.all()
    results = []
    for ing in ingredients:
        results.append({
            "id": ing.id,
            "name": ing.name,
            "inci_name": ing.inci_name,
            "category": ing.category,
            "description": ing.description,
            "benefits": json.loads(ing.benefits) if ing.benefits else [],
            "suitable_skin_types": json.loads(ing.suitable_skin_types) if ing.suitable_skin_types else [],
            "suitable_concerns": json.loads(ing.suitable_concerns) if ing.suitable_concerns else [],
            "usage": ing.usage,
            "frequency": ing.frequency,
            "possible_irritation": ing.possible_irritation,
            "allergy_warning": ing.allergy_warning,
            "beginner_guidance": ing.beginner_guidance,
            "comedogenic_rating": ing.comedogenic_rating
        })
    return results

@router.get("/{ingredient_id}")
def get_ingredient(ingredient_id: int, db: Session = Depends(get_db)):
    ing = db.query(Ingredient).filter(Ingredient.id == ingredient_id).first()
    if not ing:
        raise HTTPException(status_code=404, detail="Ingredient not found")
    
    # Check known interactions
    interactions = db.query(IngredientInteraction).filter(
        (IngredientInteraction.ingredient_a_name.ilike(f"%{ing.name}%")) |
        (IngredientInteraction.ingredient_b_name.ilike(f"%{ing.name}%"))
    ).all()

    return {
        "id": ing.id,
        "name": ing.name,
        "inci_name": ing.inci_name,
        "category": ing.category,
        "description": ing.description,
        "benefits": json.loads(ing.benefits) if ing.benefits else [],
        "suitable_skin_types": json.loads(ing.suitable_skin_types) if ing.suitable_skin_types else [],
        "suitable_concerns": json.loads(ing.suitable_concerns) if ing.suitable_concerns else [],
        "usage": ing.usage,
        "frequency": ing.frequency,
        "possible_irritation": ing.possible_irritation,
        "allergy_warning": ing.allergy_warning,
        "beginner_guidance": ing.beginner_guidance,
        "comedogenic_rating": ing.comedogenic_rating,
        "interactions": [
            {
                "with": i.ingredient_b_name if ing.name.lower() in i.ingredient_a_name.lower() else i.ingredient_a_name,
                "type": i.interaction_type,
                "description": i.description,
                "guidance": i.guidance
            }
            for i in interactions
        ]
    }

@router.post("/check", response_model=IngredientCheckResponse)
def check_ingredient_suitability(
    req: IngredientCheckRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    ing = db.query(Ingredient).filter(Ingredient.name.ilike(f"%{req.ingredient_name}%")).first()
    if not ing:
        raise HTTPException(status_code=404, detail=f"Ingredient '{req.ingredient_name}' not found in scientific database.")

    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    skin_type = sp.skin_type if sp else "Normal"
    concerns = json.loads(sp.concerns) if (sp and sp.concerns) else []
    allergies = json.loads(sp.allergies) if (sp and sp.allergies) else []
    sensitivities = json.loads(sp.sensitivities) if (sp and sp.sensitivities) else []

    suitability_result = recommendation_engine.check_ingredient_suitability(
        ingredient=ing,
        skin_type=skin_type,
        concerns=concerns,
        allergies=allergies,
        sensitivities=sensitivities
    )
    return suitability_result
