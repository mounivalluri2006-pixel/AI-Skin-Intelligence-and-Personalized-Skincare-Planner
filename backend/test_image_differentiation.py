import os
import io
import numpy as np
import json
from PIL import Image, ImageDraw, ImageFilter
from app.services.ai_service import ai_service
from app.services.scoring_engine import calculate_skin_health_score
from app.services.recommendation_engine import recommendation_engine
from app.routers.skin import build_budget_plan, get_recommended_products_for_analysis
from app.database.session import SessionLocal

def create_synthetic_image(image_type: str) -> bytes:
    """Generates synthetic skin patch images with distinct optical characteristics using PIL."""
    size = (300, 300)

    if image_type == "acne":
        # Base: medium warm peach
        img = Image.new("RGB", size, (225, 185, 160))
        draw = ImageDraw.Draw(img)
        # Add oily shine hotspot in central T-zone (specular highlight > 0.85 luminance)
        draw.ellipse([110, 80, 190, 160], fill=(255, 252, 248))
        # Add multiple distinct red inflammatory papules / comedones
        np.random.seed(42)
        for _ in range(25):
            x = int(np.random.randint(40, 260))
            y = int(np.random.randint(40, 260))
            r = int(np.random.randint(4, 9))
            draw.ellipse([x - r, y - r, x + r, y + r], fill=(215, 45, 35))
            draw.ellipse([x - 2, y - 2, x + 2, y + 2], fill=(85, 25, 25))

    elif image_type == "erythema":
        # Base: intense erythematous vascular flushing
        img = Image.new("RGB", size, (235, 125, 105))
        draw = ImageDraw.Draw(img)
        for center in [(100, 120), (200, 180), (150, 220)]:
            cx, cy = center
            draw.ellipse([cx - 75, cy - 75, cx + 75, cy + 75], fill=(245, 105, 85))
        img = img.filter(ImageFilter.GaussianBlur(15))

    elif image_type == "dry":
        # Base: pale, desaturated matte skin with high micro-relief flaking
        base_arr = np.full((300, 300, 3), [215, 195, 180], dtype=np.uint8)
        np.random.seed(42)
        # Monochromatic fine micro-scale noise (flakiness/xerosis without color dyschromia)
        noise = np.random.normal(0, 18, (300, 300)).astype(np.int16)
        noise_3ch = np.stack([noise, noise, noise], axis=-1)
        noisy_arr = np.clip(base_arr.astype(np.int16) + noise_3ch, 0, 255).astype(np.uint8)
        img = Image.fromarray(noisy_arr, mode="RGB")

    elif image_type == "healthy":
        # Base: clear, uniform, healthy skin tone
        img = Image.new("RGB", size, (225, 195, 175))
        img = img.filter(ImageFilter.GaussianBlur(4))

    buf = io.BytesIO()
    img.save(buf, format="JPEG", quality=95)
    return buf.getvalue()

def run_differentiation_test():
    db = SessionLocal()
    try:
        test_cases = ["acne", "erythema", "dry", "healthy"]
        results = {}

        for tc in test_cases:
            img_bytes = create_synthetic_image(tc)
            analysis = ai_service.analyze_skin_image(
                image_bytes=img_bytes,
                user_skin_profile={"skin_type": "Combination", "concerns": []}
            )

            concerns_names = [c["concern_name"] for c in analysis["concerns"]]
            routine = recommendation_engine.generate_personalized_routine(
                skin_type=analysis["skin_type"],
                concerns=concerns_names,
                budget_tier="Moderate",
                condition=analysis["prediction"],
                image_metrics=analysis.get("image_metrics")
            )

            products = get_recommended_products_for_analysis(
                db=db,
                skin_type=analysis["skin_type"],
                concerns=concerns_names,
                allergies=[],
                budget_tier="Moderate",
                condition=analysis["prediction"],
                limit=4
            )

            budget_plan = build_budget_plan(
                skin_type=analysis["skin_type"],
                condition=analysis["prediction"],
                concerns=concerns_names,
                image_metrics=analysis.get("image_metrics")
            )

            results[tc] = {
                "prediction": analysis["prediction"],
                "detected_skin_type": analysis["skin_type"],
                "health_score": analysis["health_score"],
                "condition_breakdown_score": analysis["score_breakdown"]["skin_condition"]["score"],
                "top_concern": concerns_names[0] if concerns_names else "None",
                "morning_actives": [s["ingredient_focus"] for s in routine["morning_steps"] if s.get("ingredient_focus")],
                "evening_actives": [s["ingredient_focus"] for s in routine["evening_steps"] if s.get("ingredient_focus")],
                "recommended_products": [f"{p['name']} ({p['category']}, Score: {p['suitability_score']})" for p in products],
                "budget_tier_moderate_desc": budget_plan["Moderate"]["description"],
                "budget_tier_est": budget_plan["Moderate"]["estTotal"],
                "clinical_recs": analysis["recommendations"][:2]
            }

        print("="*90)
        print("DIFFERENTIATION TEST RESULTS ACROSS 4 DISTINCT UPLOADED IMAGES")
        print("="*90)

        for tc, res in results.items():
            print(f"\n==================== [{tc.upper()} IMAGE RESULT] ====================")
            print(f"  1. Primary Condition & Skin Type: {res['prediction']} | Skin Type: {res['detected_skin_type']}")
            print(f"  2. Composite Skin Health Score: {res['health_score']}/100 | Condition Subscore: {res['condition_breakdown_score']}/100")
            print(f"  3. Top Detected Concern: {res['top_concern']}")
            print(f"  4. Personalized Routine Actives:")
            print(f"     * Morning: {res['morning_actives']}")
            print(f"     * Evening: {res['evening_actives']}")
            print(f"  5. Top Recommended Products (Category-Diverse Regimen):")
            for p_info in res["recommended_products"]:
                print(f"     - {p_info}")
            print(f"  6. Tailored Budget Plan (Moderate Tier: ${res['budget_tier_est']}/mo):")
            print(f"     - Plan Focus: {res['budget_tier_moderate_desc']}")
            print(f"  7. Clinical Care Protocol Recommendations:")
            for r in res["clinical_recs"]:
                print(f"     > {r}")

        scores = [res["health_score"] for res in results.values()]
        print("\nHealth Scores across images:", scores)
        assert len(set(scores)) == 4, f"Expected 4 distinct health scores, got {len(set(scores))}: {scores}"

        predictions = [res["prediction"] for res in results.values()]
        print("Conditions across images:", predictions)
        assert len(set(predictions)) >= 3, f"Expected distinct predictions, got {predictions}"

        # Verify budget plans are differentiated
        budget_descs = [res["budget_tier_moderate_desc"] for res in results.values()]
        assert len(set(budget_descs)) >= 3, f"Expected distinct budget plan descriptions, got {budget_descs}"

        # Verify routines are differentiated
        morning_routines = [str(res["morning_actives"]) for res in results.values()]
        assert len(set(morning_routines)) >= 3, f"Expected distinct morning routine actives, got {morning_routines}"

        print("\n>>> ALL 5 CLINICAL OUTPUT DIFFERENTIATION ASSERTIONS PASSED SUCCESSFULLY! <<<")

    finally:
        db.close()

if __name__ == "__main__":
    run_differentiation_test()
