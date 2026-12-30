from typing import Dict, Any, List, Optional

def calculate_skin_health_score(
    concerns: List[Dict[str, Any]] = None,
    skin_type: str = "Normal",
    lifestyle: Dict[str, Any] = None,
    sleep: Dict[str, Any] = None,
    hydration_liters: float = 2.2,
    routine_adherence_pct: float = 85.0,
    image_metrics: Optional[Dict[str, float]] = None
) -> Dict[str, Any]:
    """
    Skin Health Score weighted model:
    Dynamically calibrated to photo-detected optical dermatological markers
    combined with patient lifestyle and circadian habits.
    """
    if concerns is None:
        concerns = []
    if lifestyle is None:
        lifestyle = {
            "exercise_frequency": "Moderate",
            "diet_pattern": "Balanced",
            "smoking_exposure": "None",
            "alcohol_exposure": "None",
            "stress_level": "Moderate"
        }
    if sleep is None:
        sleep = {
            "average_sleep_hours": 7.5,
            "sleep_quality": "Good",
            "sleep_consistency": "Consistent"
        }

    # Extract image optical indicators if provided
    has_image = bool(image_metrics)
    erythema = float(image_metrics.get("erythema_score", 0.25)) if has_image else 0.25
    texture = float(image_metrics.get("texture_roughness", 0.25)) if has_image else 0.25
    pigment = float(image_metrics.get("pigment_variance", 0.25)) if has_image else 0.25
    shine = float(image_metrics.get("shine_index", 0.30)) if has_image else 0.30
    clarity = float(image_metrics.get("clarity_score", 0.70)) if has_image else 0.70
    blemish_load = float(image_metrics.get("blemish_density", 0.18)) if has_image else 0.18
    flakiness = float(image_metrics.get("flakiness_index", 0.15)) if has_image else 0.15

    # 1. Skin Condition Assessment (35% - 40% Weight)
    if has_image:
        # Calibrated visual deductions directly reflecting optical capture
        deduction = (
            (erythema * 28.0) +
            (texture * 26.0) +
            (pigment * 22.0) +
            (blemish_load * 24.0)
        )
        cond_raw = 98.5 - deduction
        if skin_type.lower() == "sensitive":
            cond_raw -= (erythema * 5.0)

        condition_score = round(max(32.0, min(99.0, cond_raw)), 1)
        condition_desc = (
            f"Optical analysis: Redness {round(erythema * 100)}%, Texture roughness {round(texture * 100)}%, "
            f"Pigment dyschromia {round(pigment * 100)}%, Clarity {round(clarity * 100)}%"
        )
    else:
        condition_base = 96.0
        if skin_type.lower() == "sensitive":
            condition_base -= 6.0

        for c in concerns:
            sev = str(c.get("severity", "Moderate")).lower()
            if sev == "high":
                condition_base -= 14.0
            elif sev == "moderate":
                condition_base -= 8.0
            else:
                condition_base -= 4.0

        condition_score = round(max(38.0, min(99.0, condition_base)), 1)
        condition_desc = "Calculated from detected concerns and skin barrier sensitivity"

    # 2. Lifestyle Habits & Barrier Resilience (20% Weight)
    exercise_map = {"sedentary": 65.0, "light": 78.0, "moderate": 90.0, "active": 98.0}
    diet_map = {"high-sugar": 55.0, "processed": 62.0, "balanced": 92.0, "clean": 98.0, "vegan": 92.0, "keto": 88.0}
    smoking_map = {"none": 100.0, "occasional": 65.0, "regular": 35.0}
    alcohol_map = {"none": 100.0, "low": 90.0, "moderate": 72.0, "high": 48.0}
    stress_map = {"low": 95.0, "moderate": 80.0, "high": 55.0}

    ex_val = exercise_map.get(lifestyle.get("exercise_frequency", "Moderate").lower(), 85.0)
    diet_val = diet_map.get(lifestyle.get("diet_pattern", "Balanced").lower(), 88.0)
    smk_val = smoking_map.get(lifestyle.get("smoking_exposure", "None").lower(), 95.0)
    alc_val = alcohol_map.get(lifestyle.get("alcohol_exposure", "None").lower(), 90.0)
    str_val = stress_map.get(lifestyle.get("stress_level", "Moderate").lower(), 78.0)
    raw_life = (ex_val + diet_val + smk_val + alc_val + str_val) / 5.0

    if has_image:
        # Modulate with actual photo barrier integrity: low flakiness and healthy lipid retention
        barrier_factor = max(0.40, 1.0 - (flakiness * 0.45 + (1.0 - clarity) * 0.35))
        lifestyle_score = round(raw_life * 0.65 + (barrier_factor * 100.0) * 0.35, 1)
        lifestyle_desc = f"Barrier resilience: {'Optimal' if flakiness < 0.25 else 'Compromised'} stratum corneum defense under current lifestyle"
    else:
        lifestyle_score = round(raw_life, 1)
        lifestyle_desc = "Exercise, nutrition, stress resilience, and environmental defenses"

    # 3. Sleep Quality & Circadian Recovery (15% Weight)
    sleep_hrs = float(sleep.get("average_sleep_hours", 7.5))
    if 7.0 <= sleep_hrs <= 9.0:
        hrs_score = 96.0
    elif 6.0 <= sleep_hrs < 7.0:
        hrs_score = 80.0
    elif sleep_hrs > 9.0:
        hrs_score = 86.0
    else:
        hrs_score = 60.0

    quality_map = {"excellent": 98.0, "good": 86.0, "fair": 68.0, "poor": 48.0}
    qual_score = quality_map.get(sleep.get("sleep_quality", "Good").lower(), 85.0)

    consistency_map = {"consistent": 95.0, "somewhat": 78.0, "irregular": 58.0}
    cons_score = consistency_map.get(sleep.get("sleep_consistency", "Consistent").lower(), 80.0)
    raw_sleep = (hrs_score * 0.45) + (qual_score * 0.35) + (cons_score * 0.20)

    if has_image:
        # Vascular calming proxy: lower erythema indicates calm, non-stressed vascular beds
        vasc_calm = max(0.40, 1.0 - (erythema * 0.65))
        sleep_score = round(raw_sleep * 0.65 + (vasc_calm * 100.0) * 0.35, 1)
        sleep_desc = f"Circadian repair: Vascular tone {round((1.0 - erythema) * 100)}% calm; nocturnal cell turnover active"
    else:
        sleep_score = round(raw_sleep, 1)
        sleep_desc = "Sleep duration, cellular restorative cycle, and circadian consistency"

    # 4. Routine Consistency & Follicular Health (20% Weight)
    raw_routine = max(30.0, min(100.0, float(routine_adherence_pct)))
    if has_image:
        # Sebum balance proxy: balanced shine around 0.32-0.38 indicates controlled follicular output
        sebum_balance = max(0.45, 1.0 - min(1.0, abs(shine - 0.35) * 1.8 + blemish_load * 0.5))
        routine_score = round(raw_routine * 0.65 + (sebum_balance * 100.0) * 0.35, 1)
        routine_desc = f"Follicular balance: Sebum index {round(shine * 100)}% under current regimen adherence"
    else:
        routine_score = round(raw_routine, 1)
        routine_desc = "Adherence to targeted morning and evening protective routines"

    # 5. Hydration Level & Cellular Turgor (10% Weight)
    liters = float(hydration_liters)
    if liters >= 2.5:
        base_hyd = 98.0
    elif liters >= 2.0:
        base_hyd = 90.0
    elif liters >= 1.5:
        base_hyd = 75.0
    elif liters >= 1.0:
        base_hyd = 55.0
    else:
        base_hyd = 38.0

    if has_image:
        # Hydration sheen vs tight micro-texture roughness
        turgor_proxy = max(0.40, (clarity * 0.55) + ((1.0 - texture) * 0.45))
        hydration_score = round(base_hyd * 0.60 + (turgor_proxy * 100.0) * 0.40, 1)
        hydration_desc = f"Dermal turgor: Surface smoothness {round((1.0 - texture) * 100)}% supported by {liters}L daily intake"
    else:
        hydration_score = round(base_hyd, 1)
        hydration_desc = "Fluid intake supporting dermal turgor and moisture retention"

    # Dynamic weighted calculation
    overall_score = round(
        (condition_score * 0.40) +
        (lifestyle_score * 0.18) +
        (routine_score * 0.18) +
        (sleep_score * 0.14) +
        (hydration_score * 0.10),
        1
    )

    return {
        "overall_score": overall_score,
        "breakdown": {
            "skin_condition": {
                "score": round(condition_score, 1),
                "weight": 40,
                "contribution": round(condition_score * 0.40, 1),
                "description": condition_desc
            },
            "lifestyle_habits": {
                "score": round(lifestyle_score, 1),
                "weight": 18,
                "contribution": round(lifestyle_score * 0.18, 1),
                "description": lifestyle_desc
            },
            "routine_consistency": {
                "score": round(routine_score, 1),
                "weight": 18,
                "contribution": round(routine_score * 0.18, 1),
                "description": routine_desc
            },
            "sleep_quality": {
                "score": round(sleep_score, 1),
                "weight": 14,
                "contribution": round(sleep_score * 0.14, 1),
                "description": sleep_desc
            },
            "hydration_level": {
                "score": round(hydration_score, 1),
                "weight": 10,
                "contribution": round(hydration_score * 0.10, 1),
                "description": hydration_desc
            }
        }
    }
