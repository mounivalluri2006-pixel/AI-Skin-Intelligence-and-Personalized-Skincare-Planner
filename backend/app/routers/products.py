import json
from typing import Optional, List
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.skin import SkinProfile, UserProfile
from app.models.product import Product
from app.auth.security import get_current_user
from app.schemas.product import ProductCompareRequest, ProductCompareResponse

router = APIRouter(prefix="/products", tags=["Product Catalog & Recommendations"])

def compute_product_suitability(
    product: Product,
    skin_type: str,
    concerns: List[str],
    allergies: List[str],
    budget_tier: str,
    condition: Optional[str] = None
) -> float:
    score = 68.0
    prod_skin_types = json.loads(product.suitable_skin_types) if product.suitable_skin_types else []
    prod_concerns = json.loads(product.target_concerns) if product.target_concerns else []
    key_ings = json.loads(product.key_ingredients) if product.key_ingredients else []
    full_text = (product.full_ingredients_list or "").lower()
    p_name_lower = (product.name or "").lower()

    # 1. Immediate penalty for allergy conflict
    for a in allergies:
        if a.lower() in full_text or a.lower() in p_name_lower:
            return 12.0

    st_low = (skin_type or "Combination").lower()
    types_low = [t.lower() for t in prod_skin_types]

    # 2. Skin type match
    if st_low in types_low or "all" in types_low:
        if len(types_low) <= 2:
            score += 14.0
        else:
            score += 9.0
    else:
        score -= 15.0

    # 3. Extract semantic tags from concerns and condition
    tags = set()
    combined_text = " ".join(concerns or []).lower()
    if condition:
        combined_text += " " + condition.lower()

    if any(w in combined_text for w in ["acne", "comedone", "papule", "congestion", "follicular", "sebum", "oily"]):
        tags.update(["acne", "oily skin", "pores", "blemish", "congestion", "salicylic", "zinc"])
    if any(w in combined_text for w in ["erythema", "rosacea", "redness", "vascular", "sensitive", "flushing"]):
        tags.update(["redness", "sensitive skin", "rosacea", "calming", "centella", "cica", "soothing"])
    if any(w in combined_text for w in ["dark spot", "hyperpigmentation", "melanin", "dyschromia", "pigment"]):
        tags.update(["dark spots", "hyperpigmentation", "brightening", "even skin tone", "vitamin c", "arbutin"])
    if any(w in combined_text for w in ["xerosis", "dry", "dehydration", "flaking", "moisture", "tewl"]):
        tags.update(["dry skin", "dehydration", "barrier", "ceramide", "hyaluronic", "hydration"])
    if any(w in combined_text for w in ["texture", "roughness", "keratinocyte", "wrinkle", "fine line"]):
        tags.update(["texture", "fine lines", "wrinkles", "aging", "smoothing", "peptides"])

    # Match against target concerns
    for pc in prod_concerns:
        pc_low = pc.lower()
        if any(t in pc_low or pc_low in t for t in tags):
            score += 6.5

    # Match against product key ingredients and name
    ings_text = " ".join(key_ings).lower() + " " + p_name_lower
    for t in tags:
        if t in ings_text:
            score += 3.5

    # 4. Budget match & affordability prioritization (INR tiers)
    p_tier = (product.budget_tier or "Moderate").lower()
    u_tier = (budget_tier or "Moderate").lower()
    if u_tier == "budget":
        if p_tier == "budget":
            score += 9.0
        elif p_tier == "moderate":
            score += 1.0
        elif p_tier == "premium":
            score -= 18.0
    elif u_tier == "moderate":
        if p_tier == "moderate":
            score += 6.0
        elif p_tier == "budget":
            score += 4.5
        elif p_tier == "premium":
            score -= 8.0
    elif u_tier == "premium":
        if p_tier == "premium":
            score += 5.0
        else:
            score += 2.0

    return min(98.0, max(20.0, round(score, 1)))

@router.get("")
def list_products(
    category: Optional[str] = None,
    skin_type: Optional[str] = None,
    budget_tier: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db)
):
    query = db.query(Product)
    if category and category.lower() != "all":
        query = query.filter(Product.category == category)
    if budget_tier and budget_tier.lower() != "all":
        query = query.filter(Product.budget_tier == budget_tier)
    if search:
        query = query.filter(
            Product.name.ilike(f"%{search}%") |
            Product.brand.ilike(f"%{search}%") |
            Product.key_ingredients.ilike(f"%{search}%")
        )

    products = query.all()
    results = []
    for p in products:
        results.append({
            "id": p.id,
            "name": p.name,
            "brand": p.brand,
            "category": p.category,
            "price": p.price,
            "currency": p.currency,
            "rating": p.rating,
            "reviews_count": p.reviews_count,
            "image_url": p.image_url,
            "volume_ml": p.volume_ml,
            "budget_tier": p.budget_tier,
            "suitable_skin_types": json.loads(p.suitable_skin_types) if p.suitable_skin_types else [],
            "target_concerns": json.loads(p.target_concerns) if p.target_concerns else [],
            "key_ingredients": json.loads(p.key_ingredients) if p.key_ingredients else [],
            "full_ingredients_list": p.full_ingredients_list,
            "is_fragrance_free": p.is_fragrance_free,
            "is_cruelty_free": p.is_cruelty_free
        })
    return results

@router.get("/recommendations")
def get_recommendations(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    up = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    skin_type = sp.skin_type if sp else "Combination"
    concerns = json.loads(sp.concerns) if (sp and sp.concerns) else []
    allergies = json.loads(sp.allergies) if (sp and sp.allergies) else []
    budget_tier = up.budget_tier if up else "Moderate"

    all_products = db.query(Product).all()
    ranked = []
    for p in all_products:
        suitability = compute_product_suitability(p, skin_type, concerns, allergies, budget_tier)
        ranked.append({
            "id": p.id,
            "name": p.name,
            "brand": p.brand,
            "category": p.category,
            "price": p.price,
            "currency": p.currency,
            "rating": p.rating,
            "image_url": p.image_url,
            "budget_tier": p.budget_tier,
            "key_ingredients": json.loads(p.key_ingredients) if p.key_ingredients else [],
            "suitable_skin_types": json.loads(p.suitable_skin_types) if p.suitable_skin_types else [],
            "target_concerns": json.loads(p.target_concerns) if p.target_concerns else [],
            "suitability_score": suitability
        })

    # Sort by suitability descending
    ranked.sort(key=lambda x: x["suitability_score"], reverse=True)
    return ranked

@router.post("/compare")
def compare_products(
    req: ProductCompareRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    up = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()

    skin_type = sp.skin_type if sp else "Combination"
    concerns = json.loads(sp.concerns) if (sp and sp.concerns) else []
    allergies = json.loads(sp.allergies) if (sp and sp.allergies) else []
    budget_tier = up.budget_tier if up else "Moderate"

    products = db.query(Product).filter(Product.id.in_(req.product_ids)).all()
    if not products:
        raise HTTPException(status_code=400, detail="No products found for the provided IDs.")

    details = []
    best_product = None
    max_score = -1.0

    for p in products:
        score = compute_product_suitability(p, skin_type, concerns, allergies, budget_tier)
        if score > max_score:
            max_score = score
            best_product = p.id

        details.append({
            "id": p.id,
            "name": p.name,
            "brand": p.brand,
            "category": p.category,
            "price": p.price,
            "currency": p.currency,
            "rating": p.rating,
            "reviews_count": p.reviews_count,
            "image_url": p.image_url,
            "volume_ml": p.volume_ml,
            "budget_tier": p.budget_tier,
            "suitable_skin_types": json.loads(p.suitable_skin_types) if p.suitable_skin_types else [],
            "target_concerns": json.loads(p.target_concerns) if p.target_concerns else [],
            "key_ingredients": json.loads(p.key_ingredients) if p.key_ingredients else [],
            "full_ingredients_list": p.full_ingredients_list,
            "is_fragrance_free": p.is_fragrance_free,
            "is_cruelty_free": p.is_cruelty_free,
            "suitability_score": score
        })

    best_p_obj = next((p for p in details if p["id"] == best_product), details[0])
    summary = f"Based on your {skin_type} skin type and concerns ({', '.join(concerns) or 'general maintenance'}), {best_p_obj['name']} achieved the highest synergy score ({best_p_obj['suitability_score']}/100) with zero declared allergen conflicts."

    return {
        "products": details,
        "best_match_id": best_product,
        "comparison_summary": summary
    }

@router.get("/{product_id}")
def get_product_detail(product_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    p = db.query(Product).filter(Product.id == product_id).first()
    if not p:
        raise HTTPException(status_code=404, detail="Product not found")

    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    up = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    skin_type = sp.skin_type if sp else "Combination"
    concerns = json.loads(sp.concerns) if (sp and sp.concerns) else []
    allergies = json.loads(sp.allergies) if (sp and sp.allergies) else []
    budget_tier = up.budget_tier if up else "Moderate"

    suitability = compute_product_suitability(p, skin_type, concerns, allergies, budget_tier)

    return {
        "id": p.id,
        "name": p.name,
        "brand": p.brand,
        "category": p.category,
        "price": p.price,
        "currency": p.currency,
        "rating": p.rating,
        "reviews_count": p.reviews_count,
        "image_url": p.image_url,
        "volume_ml": p.volume_ml,
        "budget_tier": p.budget_tier,
        "suitable_skin_types": json.loads(p.suitable_skin_types) if p.suitable_skin_types else [],
        "target_concerns": json.loads(p.target_concerns) if p.target_concerns else [],
        "key_ingredients": json.loads(p.key_ingredients) if p.key_ingredients else [],
        "full_ingredients_list": p.full_ingredients_list,
        "is_fragrance_free": p.is_fragrance_free,
        "is_cruelty_free": p.is_cruelty_free,
        "suitability_score": suitability
    }
