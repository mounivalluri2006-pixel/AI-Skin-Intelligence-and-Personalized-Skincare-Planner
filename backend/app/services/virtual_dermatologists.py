import base64
import json
from typing import Any, Dict, List, Optional
from sqlalchemy.orm import Session

from app.models.product import Product
from app.models.skin import SkinAssessment, VirtualDermatologistRecommendation
from app.routers.products import compute_product_suitability
from app.services.recommendation_engine import recommendation_engine


def _svg_avatar(initials: str, bg_hex: str, accent_hex: str) -> str:
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">'
        f'<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">'
        f'<stop offset="0%" stop-color="{bg_hex}"/>'
        f'<stop offset="100%" stop-color="{accent_hex}"/>'
        f'</linearGradient></defs>'
        f'<rect width="120" height="120" rx="60" fill="url(#g)"/>'
        f'<circle cx="60" cy="44" r="20" fill="rgba(255,255,255,0.22)"/>'
        f'<path d="M26 104c4-20 18-30 34-30s30 10 34 30" fill="rgba(255,255,255,0.22)"/>'
        f'<text x="60" y="68" text-anchor="middle" font-family="Inter,Arial,sans-serif" '
        f'font-size="34" font-weight="700" fill="#FFFFFF">{initials}</text>'
        f'</svg>'
    )
    b64 = base64.b64encode(svg.encode("utf-8")).decode("utf-8")
    return f"data:image/svg+xml;base64,{b64}"


VIRTUAL_DERMATOLOGIST_PROFILES: List[Dict[str, Any]] = [
    {
        "id": 1,
        "name": "Dr. Marcus Vance (Virtual AI)",
        "credentials": "MD, Clinical Dermatology AI Persona",
        "specialization": "Clinical Acne & Sebum Regulation",
        "approach": "Targets follicular congestion, sebum oxidation, and antimicrobial balance with evidence-based BHA and niacinamide protocols.",
        "avatar_url": _svg_avatar("MV", "#4A6B5D", "#2D312E"),
        "focus_keywords": ["salicylic", "niacinamide", "zinc", "azelaic", "matte", "acne"],
        "preferred_categories": ["Face Wash", "Serum", "Treatment Products", "Sunscreen"],
        "budget_bias": "Moderate",
    },
    {
        "id": 2,
        "name": "Dr. Ananya Sharma (Virtual AI)",
        "credentials": "MD, Pigment & Photobiology AI Persona",
        "specialization": "Hyperpigmentation & Melanin Biology",
        "approach": "Focuses on safe tyrosinase inhibition, post-inflammatory dark spot fading, and strict broad-spectrum photoprotection for Indian skin tones.",
        "avatar_url": _svg_avatar("AS", "#B85D67", "#8B3E47"),
        "focus_keywords": ["vitamin c", "arbutin", "azelaic", "niacinamide", "sunscreen", "spf"],
        "preferred_categories": ["Serum", "Sunscreen", "Treatment Products", "Face Wash"],
        "budget_bias": "Moderate",
    },
    {
        "id": 3,
        "name": "Dr. Priya Nair (Virtual AI)",
        "credentials": "MD, Barrier Immunology AI Persona",
        "specialization": "Sensitive Skin, Rosacea & Barrier Repair",
        "approach": "Prioritizes fragrance-free, low-irritation formulas rich in Centella Asiatica, colloidal oatmeal, and 100% mineral UV filters.",
        "avatar_url": _svg_avatar("PN", "#5E7A8B", "#3B5261"),
        "focus_keywords": ["centella", "cica", "oatmeal", "ceramide", "mineral", "calming", "sensitive"],
        "preferred_categories": ["Face Wash", "Toner", "Moisturizer", "Sunscreen"],
        "budget_bias": "Moderate",
    },
    {
        "id": 4,
        "name": "Dr. Vikram Mehta (Virtual AI)",
        "credentials": "MD, Cellular Longevity AI Persona",
        "specialization": "Preventive Anti-Aging & Retinoid Therapy",
        "approach": "Combines controlled nocturnal cellular turnover with peptide-ceramide buffering to preserve dermal collagen and elasticity.",
        "avatar_url": _svg_avatar("VM", "#7A6394", "#503E66"),
        "focus_keywords": ["retinal", "retinol", "peptide", "vitamin c", "ceramide", "sunscreen"],
        "preferred_categories": ["Treatment Products", "Serum", "Moisturizer", "Sunscreen"],
        "budget_bias": "Premium",
    },
    {
        "id": 5,
        "name": "Dr. Sophia Chen (Virtual AI)",
        "credentials": "MD, Epidermal Hydration AI Persona",
        "specialization": "Hydration, Xerosis & Ceramide Science",
        "approach": "Restores transepidermal water balance using multi-weight hyaluronic acid, polyglutamic acid, and physiological 3:1:1 ceramides.",
        "avatar_url": _svg_avatar("SC", "#3E7B7D", "#275355"),
        "focus_keywords": ["hyaluronic", "ceramide", "polyglutamic", "milky", "hydration", "mask"],
        "preferred_categories": ["Face Wash", "Serum", "Moisturizer", "Face Masks"],
        "budget_bias": "Moderate",
    },
    {
        "id": 6,
        "name": "Dr. Kavita Rao (Virtual AI)",
        "credentials": "MD, Holistic Dermatology AI Persona",
        "specialization": "Minimalist & Allergen-Safe Skincare",
        "approach": "Streamlines routines to essential, non-comedogenic, hypoallergenic staples that eliminate active overload and barrier fatigue.",
        "avatar_url": _svg_avatar("KR", "#6E8561", "#47593D"),
        "focus_keywords": ["gentle", "amino", "niacinamide", "aqua", "sunscreen", "ceramide"],
        "preferred_categories": ["Face Wash", "Moisturizer", "Sunscreen", "Serum"],
        "budget_bias": "Budget",
    },
    {
        "id": 7,
        "name": "Dr. Rohan Kapoor (Virtual AI)",
        "credentials": "MD, Photodermatology AI Persona",
        "specialization": "Photoprotection & Urban UV Defense",
        "approach": "Anchors every morning regimen around high-UVA PA++++ sunscreens paired with daytime antioxidants to prevent rebound damage.",
        "avatar_url": _svg_avatar("RK", "#C07D42", "#8C5423"),
        "focus_keywords": ["sunscreen", "spf", "zinc oxide", "vitamin c", "niacinamide", "antioxidant"],
        "preferred_categories": ["Sunscreen", "Serum", "Moisturizer", "Face Wash"],
        "budget_bias": "Budget",
    },
    {
        "id": 8,
        "name": "Dr. Elena Verma (Virtual AI)",
        "credentials": "MD, Cosmetic Resurfacing AI Persona",
        "specialization": "Pore Refinement & Micro-Texture Renewal",
        "approach": "Balances targeted chemical keratolysis with soothing humectants to smooth rough texture without stripping the stratum corneum.",
        "avatar_url": _svg_avatar("EV", "#5C6D99", "#3B4769"),
        "focus_keywords": ["salicylic", "peptide", "niacinamide", "toner", "mask", "azelaic"],
        "preferred_categories": ["Toner", "Treatment Products", "Serum", "Sunscreen"],
        "budget_bias": "Moderate",
    },
    {
        "id": 9,
        "name": "Dr. Arjun Iyer (Virtual AI)",
        "credentials": "MD, Post-Acne Recovery AI Persona",
        "specialization": "Post-Inflammatory Recovery & Mark Care",
        "approach": "Calms active lesions while simultaneously preventing post-acne erythema and dark macules using azelaic acid and cica.",
        "avatar_url": _svg_avatar("AI", "#9B5B72", "#6B384B"),
        "focus_keywords": ["azelaic", "centella", "niacinamide", "arbutin", "sunscreen", "ceramide"],
        "preferred_categories": ["Treatment Products", "Toner", "Sunscreen", "Moisturizer"],
        "budget_bias": "Budget",
    },
    {
        "id": 10,
        "name": "Dr. Meera Kulkarni (Virtual AI)",
        "credentials": "MD, Clinical Value Formulations AI Persona",
        "specialization": "Budget-Smart Evidence-Based Formulations",
        "approach": "Maximizes clinical active efficacy per rupee using proven, affordable Indian-market essentials without luxury markups.",
        "avatar_url": _svg_avatar("MK", "#4B7A67", "#2F5244"),
        "focus_keywords": ["niacinamide", "azelaic", "gentle", "aqua", "sunscreen", "salicylic"],
        "preferred_categories": ["Face Wash", "Serum", "Moisturizer", "Sunscreen"],
        "budget_bias": "Budget",
    },
]

PROFILE_BY_ID = {p["id"]: p for p in VIRTUAL_DERMATOLOGIST_PROFILES}


def determine_severity_level(
    concerns: List[Dict[str, Any]],
    health_score: float,
    image_metrics: Optional[Dict[str, float]] = None,
) -> str:
    severities = [str(c.get("severity", "")).capitalize() for c in (concerns or [])]
    if severities.count("High") >= 1:
        return "High"
    if image_metrics:
        peak = max(
            float(image_metrics.get("erythema_score", 0.0)),
            float(image_metrics.get("blemish_density", 0.0)),
            float(image_metrics.get("flakiness_index", 0.0)),
            float(image_metrics.get("pigment_variance", 0.0)),
        )
        if peak >= 0.48:
            return "High"
        if peak <= 0.24 and health_score >= 82.0:
            return "Low"
    if severities and all(s == "Low" for s in severities):
        return "Low"
    if health_score >= 85.0:
        return "Low"
    if health_score < 60.0:
        return "High"
    return "Moderate"


def _score_product_for_specialist(
    product: Product,
    specialist: Dict[str, Any],
    skin_type: str,
    concerns: List[str],
    allergies: List[str],
    budget_tier: str,
    condition: str,
) -> float:
    base = compute_product_suitability(
        product=product,
        skin_type=skin_type,
        concerns=concerns,
        allergies=allergies,
        budget_tier=budget_tier,
        condition=condition,
    )
    if base <= 15.0:
        return base

    text = " ".join([
        product.name or "",
        product.category or "",
        product.key_ingredients or "",
        product.target_concerns or "",
    ]).lower()

    bonus = 0.0
    for kw in specialist["focus_keywords"]:
        if kw in text:
            bonus += 3.5

    if product.category in specialist["preferred_categories"]:
        bonus += 4.0

    # Respect user's budget tier strongly while letting specialist style slightly break ties
    p_tier = (product.budget_tier or "Moderate").lower()
    u_tier = (budget_tier or "Moderate").lower()
    if u_tier == "budget":
        if p_tier == "budget":
            bonus += 10.0
        elif p_tier == "premium":
            bonus -= 18.0
    elif u_tier == "moderate":
        if p_tier == "budget":
            bonus += 3.0
        elif p_tier == "moderate":
            bonus += 5.0
        elif p_tier == "premium" and specialist["budget_bias"] != "Premium":
            bonus -= 6.0
    elif u_tier == "premium":
        if p_tier == specialist["budget_bias"].lower():
            bonus += 4.0

    return round(min(99.0, max(12.0, base + bonus)), 1)


def _select_products_for_specialist(
    all_products: List[Product],
    specialist: Dict[str, Any],
    skin_type: str,
    concerns: List[str],
    allergies: List[str],
    budget_tier: str,
    condition: str,
    limit: int = 4,
) -> List[Dict[str, Any]]:
    scored = []
    for p in all_products:
        s = _score_product_for_specialist(
            product=p,
            specialist=specialist,
            skin_type=skin_type,
            concerns=concerns,
            allergies=allergies,
            budget_tier=budget_tier,
            condition=condition,
        )
        if s <= 15.0:  # Allergen conflict excluded
            continue
        scored.append((s, p))

    scored.sort(key=lambda item: (item[0], -float(item[1].price or 0)), reverse=True)

    selected: List[Dict[str, Any]] = []
    seen_cats = set()

    # First prioritize specialist's preferred categories for a complete regimen
    for cat in specialist["preferred_categories"]:
        for s, p in scored:
            if p.category == cat and cat not in seen_cats:
                selected.append(_serialize_product(p, s))
                seen_cats.add(cat)
                break
        if len(selected) >= limit:
            break

    # Backfill if fewer than limit
    if len(selected) < limit:
        seen_ids = {item["id"] for item in selected}
        for s, p in scored:
            if p.id not in seen_ids:
                selected.append(_serialize_product(p, s))
                seen_ids.add(p.id)
            if len(selected) >= limit:
                break

    return selected


def _serialize_product(p: Product, score: float) -> Dict[str, Any]:
    return {
        "id": p.id,
        "name": p.name,
        "brand": p.brand,
        "category": p.category,
        "price": round(float(p.price), 2),
        "currency": p.currency or "INR",
        "budget_tier": p.budget_tier,
        "rating": p.rating,
        "image_url": p.image_url,
        "key_ingredients": json.loads(p.key_ingredients) if p.key_ingredients else [],
        "suitability_score": score,
    }


def _tailor_specialist_content(
    specialist: Dict[str, Any],
    condition: str,
    skin_type: str,
    severity: str,
    concerns: List[str],
    allergies: List[str],
    sensitivities: List[str],
    budget_tier: str,
    base_routine: Dict[str, Any],
    selected_products: List[Dict[str, Any]],
) -> Dict[str, Any]:
    spec_id = specialist["id"]
    concern_str = ", ".join(concerns[:2]) if concerns else condition
    allergy_note = (
        f"Screened clear of your declared allergies ({', '.join(allergies)})."
        if allergies
        else "No allergen conflicts flagged in your profile."
    )
    prod_names = [p["name"] for p in selected_products]
    lead_prod = prod_names[0] if prod_names else "targeted barrier treatment"
    sunscreen_prod = next(
        (p["name"] for p in selected_products if p["category"] == "Sunscreen"),
        "Broad-Spectrum Mineral SPF 50+",
    )

    lens_recommendations = {
        1: [
            f"Target {condition} with oil-soluble BHA and sebum-regulating Niacinamide to keep follicular pores clear.",
            f"Keep morning hydration ultra-lightweight for your {skin_type} skin while pairing {lead_prod} with daily SPF.",
            f"Avoid heavy comedogenic balms; maintain consistent evening cleansing to prevent micro-comedone buildup.",
        ],
        2: [
            f"Address melanin reactivity linked to {condition} using daytime antioxidant protection and gentle tyrosinase inhibitors.",
            f"Apply {sunscreen_prod} every morning and reapply outdoors to stop UV-triggered dark spot darkening.",
            f"Avoid harsh physical scrubs that trigger post-inflammatory hyperpigmentation on {skin_type} skin.",
        ],
        3: [
            f"Stabilize your epidermal barrier first given {severity} severity signs around {concern_str}.",
            f"Use lukewarm water and fragrance-free soothing actives (Centella Asiatica, Panthenol, Colloidal Oat).",
            f"{allergy_note} Introduce only one new product every 5–7 days.",
        ],
        4: [
            f"Support nocturnal cellular renewal for {condition} while buffering active treatments with ceramides.",
            f"Pair daytime UV defense with peptide-rich barrier support to protect collagen resilience.",
            f"Monitor skin tolerance closely before increasing frequency of retinoid or resurfacing steps.",
        ],
        5: [
            f"Replenish stratum corneum water reserves by applying humectants on slightly damp skin after cleansing.",
            f"Lock moisture in with ceramide-rich emulsions tailored to {skin_type} skin without trapping congestion.",
            f"Maintain 2.2L–2.5L daily hydration alongside gentle non-stripping cleansers.",
        ],
        6: [
            f"Follow a streamlined 3-to-4 step minimalist ritual focused on {condition} without overlapping harsh acids.",
            f"Prioritize clean, allergy-safe staples ({', '.join(prod_names[:2])}) to reduce irritation risk.",
            f"{allergy_note}",
        ],
        7: [
            f"Make broad-spectrum photoprotection ({sunscreen_prod}) the cornerstone of managing {condition}.",
            f"Layer morning antioxidants under SPF 50+ to neutralize urban UV and blue-light oxidative stress.",
            f"Wear protective shade during peak midday sun (11 AM–3 PM) to preserve barrier recovery.",
        ],
        8: [
            f"Refine surface texture and pore clarity associated with {condition} via controlled chemical exfoliation.",
            f"Limit exfoliating acids to 2–3 evenings per week and pair with soothing hydration masks.",
            f"Never combine multiple direct acids in the same evening session on {skin_type} skin.",
        ],
        9: [
            f"Calm active inflammation while preventing residual dark marks using Azelaic Acid and Cica recovery care.",
            f"Do not pick or squeeze blemishes; rely on targeted spot care and barrier-calming hydration.",
            f"Consistent morning sun protection speeds fading of post-inflammatory discoloration.",
        ],
        10: [
            f"Optimize your {budget_tier} INR skincare allocation by focusing on high-efficacy core actives rather than costly extras.",
            f"Build consistency around {lead_prod} and {sunscreen_prod} for reliable results within budget.",
            f"Track weekly progress before adding supplementary serums so every rupee delivers measurable benefit.",
        ],
    }

    precautions = [
        f"Patch test new formulas behind the ear or inner forearm for 24–48 hours before full-face application.",
        allergy_note,
    ]
    if sensitivities:
        precautions.append(f"Use caution around declared sensitivities: {', '.join(sensitivities)}.")
    if severity == "High":
        precautions.append(
            "Because severity indicators are elevated, consult a licensed in-person dermatologist if symptoms persist, worsen, or cause discomfort."
        )
    else:
        precautions.append(
            "Avoid layering retinoids and strong AHA/BHA exfoliants on the same night to protect your skin barrier."
        )

    # Tailor morning & night steps from base routine while reflecting specialist's selected products
    morning_routine = []
    for step in base_routine.get("morning_steps", []):
        s_copy = dict(step)
        matching_prod = next(
            (
                p["name"]
                for p in selected_products
                if (
                    (s_copy["product_type"] == "Cleanser" and p["category"] == "Face Wash")
                    or (s_copy["product_type"] == "Treatment" and p["category"] in ["Serum", "Treatment Products", "Toner"])
                    or (s_copy["product_type"] == "Moisturizer" and p["category"] == "Moisturizer")
                    or (s_copy["product_type"] == "Sunscreen" and p["category"] == "Sunscreen")
                )
            ),
            s_copy.get("product_name"),
        )
        s_copy["product_name"] = matching_prod
        morning_routine.append(s_copy)

    night_routine = []
    for step in base_routine.get("evening_steps", []):
        s_copy = dict(step)
        matching_prod = next(
            (
                p["name"]
                for p in selected_products
                if (
                    (s_copy["product_type"] == "Cleanser" and p["category"] == "Face Wash")
                    or (s_copy["product_type"] in ["Treatment", "Night care"] and p["category"] in ["Treatment Products", "Serum", "Face Masks"])
                    or (s_copy["product_type"] == "Moisturizer" and p["category"] == "Moisturizer")
                )
            ),
            s_copy.get("product_name"),
        )
        s_copy["product_name"] = matching_prod
        night_routine.append(s_copy)

    return {
        "personalized_recommendations": lens_recommendations.get(spec_id, lens_recommendations[1]),
        "morning_routine": morning_routine,
        "night_routine": night_routine,
        "precautions": precautions,
    }


def generate_virtual_dermatologist_opinions(
    db: Session,
    predicted_condition: str,
    confidence: float,
    severity_level: str,
    skin_type: str,
    concerns: List[str],
    allergies: List[str],
    sensitivities: List[str],
    budget_tier: str = "Moderate",
    image_metrics: Optional[Dict[str, float]] = None,
) -> List[Dict[str, Any]]:
    all_products = db.query(Product).all()
    base_routine = recommendation_engine.generate_personalized_routine(
        skin_type=skin_type,
        concerns=concerns,
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
        condition=predicted_condition,
        image_metrics=image_metrics,
    )

    opinions: List[Dict[str, Any]] = []
    for prof in VIRTUAL_DERMATOLOGIST_PROFILES:
        selected_products = _select_products_for_specialist(
            all_products=all_products,
            specialist=prof,
            skin_type=skin_type,
            concerns=concerns,
            allergies=allergies,
            budget_tier=budget_tier,
            condition=predicted_condition,
            limit=4,
        )
        content = _tailor_specialist_content(
            specialist=prof,
            condition=predicted_condition,
            skin_type=skin_type,
            severity=severity_level,
            concerns=concerns,
            allergies=allergies,
            sensitivities=sensitivities,
            budget_tier=budget_tier,
            base_routine=base_routine,
            selected_products=selected_products,
        )
        opinions.append({
            "dermatologist_id": prof["id"],
            "dermatologist_name": prof["name"],
            "credentials": prof["credentials"],
            "specialization": prof["specialization"],
            "approach": prof["approach"],
            "avatar_url": prof["avatar_url"],
            "predicted_condition": predicted_condition,
            "confidence": round(float(confidence), 3),
            "severity_level": severity_level,
            "personalized_recommendations": content["personalized_recommendations"],
            "morning_routine": content["morning_routine"],
            "night_routine": content["night_routine"],
            "recommended_products": selected_products,
            "precautions": content["precautions"],
            "is_ai_generated": True,
            "opinion_disclaimer": "AI-generated virtual dermatologist opinion based on the shared model prediction — informational only, not a real medical consultation or independent diagnosis.",
        })

    return opinions


def save_virtual_dermatologist_opinions(
    db: Session,
    assessment_id: int,
    user_id: int,
    opinions: List[Dict[str, Any]],
) -> None:
    existing = db.query(VirtualDermatologistRecommendation).filter(
        VirtualDermatologistRecommendation.assessment_id == assessment_id
    ).first()
    if existing:
        return

    for op in opinions:
        db.add(VirtualDermatologistRecommendation(
            assessment_id=assessment_id,
            user_id=user_id,
            dermatologist_id=op["dermatologist_id"],
            dermatologist_name=op["dermatologist_name"],
            specialization=op["specialization"],
            predicted_condition=op["predicted_condition"],
            confidence=op["confidence"],
            severity_level=op["severity_level"],
            personalized_recommendations=json.dumps(op["personalized_recommendations"]),
            morning_routine=json.dumps(op["morning_routine"]),
            night_routine=json.dumps(op["night_routine"]),
            recommended_products=json.dumps(op["recommended_products"]),
            precautions=json.dumps(op["precautions"]),
        ))
    db.commit()


def load_or_backfill_opinions_for_assessment(
    db: Session,
    assessment: SkinAssessment,
    allergies: List[str],
    sensitivities: List[str],
    budget_tier: str,
) -> List[Dict[str, Any]]:
    rows = db.query(VirtualDermatologistRecommendation).filter(
        VirtualDermatologistRecommendation.assessment_id == assessment.id
    ).order_by(VirtualDermatologistRecommendation.dermatologist_id.asc()).all()

    if rows and len(rows) == 10:
        results = []
        for r in rows:
            prof = PROFILE_BY_ID.get(r.dermatologist_id, {})
            results.append({
                "dermatologist_id": r.dermatologist_id,
                "dermatologist_name": r.dermatologist_name,
                "credentials": prof.get("credentials", "MD, Virtual Dermatology AI"),
                "specialization": r.specialization,
                "approach": prof.get("approach", ""),
                "avatar_url": prof.get("avatar_url", ""),
                "predicted_condition": r.predicted_condition,
                "confidence": round(float(r.confidence), 3),
                "severity_level": r.severity_level,
                "personalized_recommendations": json.loads(r.personalized_recommendations or "[]"),
                "morning_routine": json.loads(r.morning_routine or "[]"),
                "night_routine": json.loads(r.night_routine or "[]"),
                "recommended_products": json.loads(r.recommended_products or "[]"),
                "precautions": json.loads(r.precautions or "[]"),
                "is_ai_generated": True,
                "opinion_disclaimer": "AI-generated virtual dermatologist opinion based on the shared model prediction — informational only, not a real medical consultation or independent diagnosis.",
            })
        return results

    # Backfill using the existing assessment's actual stored prediction/concerns
    concerns = json.loads(assessment.primary_concerns or "[]") + json.loads(assessment.secondary_concerns or "[]")
    pred_condition = assessment.predicted_condition or (
        assessment.prediction.predicted_condition if assessment.prediction else "Balanced Skin Maintenance"
    )
    confidence = assessment.confidence if assessment.confidence is not None else (
        assessment.prediction.confidence if assessment.prediction else 0.85
    )
    severity = assessment.severity_level or "Moderate"

    opinions = generate_virtual_dermatologist_opinions(
        db=db,
        predicted_condition=pred_condition,
        confidence=confidence,
        severity_level=severity,
        skin_type=assessment.detected_skin_type or "Combination",
        concerns=concerns,
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
    )
    save_virtual_dermatologist_opinions(db, assessment.id, assessment.user_id, opinions)
    return opinions


def compute_product_consensus(opinions: List[Dict[str, Any]]) -> Dict[str, Any]:
    total_derms = len(opinions) or 10
    counts: Dict[str, Dict[str, Any]] = {}

    for op in opinions:
        derm_name = op.get("dermatologist_name", "Virtual AI Dermatologist")
        seen_in_derm = set()
        for prod in op.get("recommended_products", []):
            key = str(prod.get("id") or prod.get("name"))
            if key in seen_in_derm:
                continue
            seen_in_derm.add(key)
            if key not in counts:
                counts[key] = {
                    "product_id": prod.get("id"),
                    "name": prod.get("name"),
                    "brand": prod.get("brand"),
                    "category": prod.get("category"),
                    "estimated_price": round(float(prod.get("price", 0.0)), 2),
                    "currency": "INR",
                    "budget_tier": prod.get("budget_tier", "Moderate"),
                    "image_url": prod.get("image_url"),
                    "recommendation_count": 0,
                    "total_dermatologists": total_derms,
                    "recommendation_ratio": f"0/{total_derms}",
                    "frequency_pct": 0.0,
                    "recommended_by": [],
                    "avg_suitability_score": float(prod.get("suitability_score", 85.0)),
                    "is_highest_recommended": False,
                }
            entry = counts[key]
            entry["recommendation_count"] += 1
            entry["recommended_by"].append(derm_name)
            entry["recommendation_ratio"] = f"{entry['recommendation_count']}/{total_derms}"
            entry["frequency_pct"] = round((entry["recommendation_count"] / total_derms) * 100.0, 1)

    ranked = list(counts.values())
    ranked.sort(
        key=lambda x: (x["recommendation_count"], x["avg_suitability_score"], -x["estimated_price"]),
        reverse=True,
    )

    highest = ranked[0] if ranked else None
    if highest:
        highest["is_highest_recommended"] = True

    multi_recommended = [item for item in ranked if item["recommendation_count"] >= 2]

    return {
        "total_dermatologists": total_derms,
        "total_unique_products": len(ranked),
        "highest_recommended_product": highest,
        "multi_dermatologist_products": multi_recommended,
        "products": ranked,
        "price_note": "Estimated Indian-market prices in INR (₹); actual retail prices may vary.",
    }
