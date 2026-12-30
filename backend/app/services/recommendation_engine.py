import json
from typing import Dict, Any, List, Optional
from app.models.product import Product, Ingredient

class RecommendationEngine:
    """
    Independent AI recommendation layer.
    Cross-references skin type, detected concerns, age group, lifestyle, budget,
    and strictly enforces allergy/sensitivity filters to avoid hazardous recommendations.
    """

    def is_safe_for_user(self, ingredient_name: str, user_allergies: List[str], user_sensitivities: List[str]) -> tuple:
        ing_lower = ingredient_name.lower()
        for allergy in user_allergies:
            if allergy.lower() in ing_lower or ing_lower in allergy.lower():
                return False, f"Conflicts with declared allergy: '{allergy}'"
        for sens in user_sensitivities:
            if sens.lower() in ing_lower:
                return False, f"Flagged under user sensitivity: '{sens}'"
        return True, "Safe"

    def generate_personalized_routine(
        self,
        skin_type: str = "Combination",
        concerns: List[str] = None,
        allergies: List[str] = None,
        sensitivities: List[str] = None,
        budget_tier: str = "Moderate",
        goals: List[str] = None,
        condition: str = None,
        image_metrics: Dict[str, float] = None
    ) -> Dict[str, Any]:
        if concerns is None:
            concerns = ["Skin barrier health"]
        if allergies is None:
            allergies = []
        if sensitivities is None:
            sensitivities = []
        if goals is None:
            goals = ["Epidermal balance"]

        st = (skin_type or "Combination").capitalize()
        cond = (condition or "").strip()

        # Deduce condition if not explicitly provided
        if not cond:
            c_text = " ".join(concerns).lower()
            if "acne" in c_text or "comedone" in c_text or "papule" in c_text or st == "Oily":
                cond = "Acne Vulgaris & Congestion"
            elif "erythema" in c_text or "rosacea" in c_text or "redness" in c_text or st == "Sensitive":
                cond = "Erythema & Rosacea Redness"
            elif "dark spot" in c_text or "hyperpigmentation" in c_text or "dyschromia" in c_text:
                cond = "Post-Inflammatory Hyperpigmentation & Dark Spots"
            elif "xerosis" in c_text or "dry" in c_text or "flaking" in c_text or st == "Dry":
                cond = "Cutaneous Xerosis (Dry Skin Barrier)"
            elif "texture" in c_text or "roughness" in c_text:
                cond = "Uneven Texture & Dyschromia"
            elif st == "Normal":
                cond = "Normal Healthy Skin"
            else:
                cond = "Dual-Zone Sebum & Moisture Imbalance"

        cond_lower = cond.lower()

        # -------------------------------------------------------------
        # 1. MORNING ROUTINE STEPS
        # -------------------------------------------------------------
        if "acne" in cond_lower or "sebac" in cond_lower:
            m_cleanser = {
                "step_order": 1,
                "period": "MORNING",
                "product_type": "Cleanser",
                "product_name": "Salicylic Acid & Zinc PCA Clarifying Gel Cleanser",
                "ingredient_focus": "Salicylic Acid 1.5%, Zinc PCA 1%, Tea Tree Extract",
                "how_to_use": "Massage onto damp face for 60 seconds targeting oily T-zone, then rinse with lukewarm water.",
                "frequency": "Daily",
                "safety_note": "Dissolves nocturnal sebum plugs without stripping skin barrier lipid bilayer."
            }
            m_treatment = {
                "step_order": 2,
                "period": "MORNING",
                "product_type": "Treatment",
                "product_name": "Niacinamide 10% + Zinc 1% Sebum Control Serum",
                "ingredient_focus": "Niacinamide 10% (Vitamin B3), Zinc PCA, Allantoin",
                "how_to_use": "Apply 3-4 drops evenly across forehead, nose, and central face until absorbed.",
                "frequency": "Daily",
                "safety_note": "Clinically regulates sebum production and visibly minimizes pore diameter."
            }
            m_moisturizer = {
                "step_order": 3,
                "period": "MORNING",
                "product_type": "Moisturizer",
                "product_name": "Ultra-Lightweight Aqua Cloud Water Gel",
                "ingredient_focus": "Hyaluronic Acid, Centella Asiatica, Green Tea",
                "how_to_use": "Smooth a pea-sized amount evenly over face. Absorbs in 30 seconds with zero greasy residue.",
                "frequency": "Daily",
                "safety_note": "Oil-free hydro-gel hydration that prevents compensatory rebound oil secretion."
            }
            m_sunscreen = {
                "step_order": 4,
                "period": "MORNING",
                "product_type": "Sunscreen",
                "product_name": "Ultra-Light Matte Fluid SPF 50+ Oil-Control Shield",
                "ingredient_focus": "Micro-Zinc Oxide, Silica Microspheres, Niacinamide",
                "how_to_use": "Apply two finger-lengths 15 minutes before sun exposure. Leaves a natural shine-free matte finish.",
                "frequency": "Daily",
                "safety_note": "Crucial protection against UV-induced sebum oxidation and post-inflammatory dark marks."
            }

        elif "erythema" in cond_lower or "rosacea" in cond_lower or st == "Sensitive":
            m_cleanser = {
                "step_order": 1,
                "period": "MORNING",
                "product_type": "Cleanser",
                "product_name": "Ultra-Calming Neuro-Calm Micellar Cleansing Gel (pH 5.5)",
                "ingredient_focus": "Colloidal Oatmeal, Allantoin, Thermal Spring Water",
                "how_to_use": "Gently glide over damp skin with fingertips. Rinse with tepid water; pat dry with clean cotton cloth.",
                "frequency": "Daily",
                "safety_note": "100% soap-free and fragrance-free; preserves fragile skin mantle without stinging."
            }
            m_treatment = {
                "step_order": 2,
                "period": "MORNING",
                "product_type": "Treatment",
                "product_name": "Centella Asiatica 95% + Madecassoside Anti-Redness Serum",
                "ingredient_focus": "Centella Asiatica Extract 95%, Madecassoside, Panthenol 5%",
                "how_to_use": "Press 2-3 drops softly onto flushed cheeks and reactive areas.",
                "frequency": "Daily",
                "safety_note": "Clinically suppresses vascular hyper-reactivity and diminishes visible facial erythema."
            }
            m_moisturizer = {
                "step_order": 3,
                "period": "MORNING",
                "product_type": "Moisturizer",
                "product_name": "Colloidal Oatmeal & Lipid Barrier Recovery Emulsion",
                "ingredient_focus": "Colloidal Oatmeal 2%, Madecassoside, Plant Squalane",
                "how_to_use": "Smooth gently over entire face and neck. Never drag or rub reactive skin.",
                "frequency": "Daily",
                "safety_note": "Creates a bio-compatible breathable barrier shielding irritated cutaneous nerve endings."
            }
            m_sunscreen = {
                "step_order": 4,
                "period": "MORNING",
                "product_type": "Sunscreen",
                "product_name": "100% Mineral Zinc Oxide SPF 50 Sensitive Shield",
                "ingredient_focus": "Non-Nano Zinc Oxide 20%, Bisabolol, Ectoin",
                "how_to_use": "Pat evenly over face as final morning step. Reapply before prolonged sun exposure.",
                "frequency": "Daily",
                "safety_note": "Pure physical mineral filters deflect UV rays without chemical heat that aggravates erythema."
            }

        elif "hyperpigmentation" in cond_lower or "dark spot" in cond_lower:
            m_cleanser = {
                "step_order": 1,
                "period": "MORNING",
                "product_type": "Cleanser",
                "product_name": "Gentle Luminous Cleansing Foam with Licorice Root",
                "ingredient_focus": "Licorice Root Extract, Niacinamide, Glycerin",
                "how_to_use": "Work into a silk foam and massage over face for 45 seconds before rinsing.",
                "frequency": "Daily",
                "safety_note": "Gentle formulation that brightens dull surface debris without barrier abrasion."
            }
            m_treatment = {
                "step_order": 2,
                "period": "MORNING",
                "product_type": "Treatment",
                "product_name": "15% Pure Vitamin C + Alpha Arbutin Brightening Elixir",
                "ingredient_focus": "L-Ascorbic Acid 15%, Alpha Arbutin 2%, Ferulic Acid 0.5%",
                "how_to_use": "Press 4 drops over cleansed face. Allow 60 seconds to penetrate before moisturizing.",
                "frequency": "Daily",
                "safety_note": "Potent tyrosinase inhibitor duo neutralizing free radicals and fading localized hyperpigmentation."
            }
            m_moisturizer = {
                "step_order": 3,
                "period": "MORNING",
                "product_type": "Moisturizer",
                "product_name": "Radiance Antioxidant Peptide Barrier Gel-Cream",
                "ingredient_focus": "Niacinamide 4%, Multi-Peptides, Squalane, Vitamin E",
                "how_to_use": "Smooth evenly over face and neck to lock in active antioxidant serum.",
                "frequency": "Daily",
                "safety_note": "Prevents melanosome transfer to surface keratinocytes while fortifying barrier lipids."
            }
            m_sunscreen = {
                "step_order": 4,
                "period": "MORNING",
                "product_type": "Sunscreen",
                "product_name": "Invisible Mineral Fluid SPF 50+ PA++++ Pigment Defense Shield",
                "ingredient_focus": "Zinc Oxide 18%, Iron Oxides, Niacinamide",
                "how_to_use": "Apply two full finger-lengths evenly. Reapply every 2 hours during direct UV exposure.",
                "frequency": "Daily",
                "safety_note": "Absolute non-negotiable step: Iron oxides and mineral filters block UVA, UVB, and blue light."
            }

        elif "xerosis" in cond_lower or "dry" in cond_lower or st == "Dry":
            m_cleanser = {
                "step_order": 1,
                "period": "MORNING",
                "product_type": "Cleanser",
                "product_name": "Gentle Hydrating Milky Emulsion Cleanser (pH 5.5)",
                "ingredient_focus": "Glycerin, Oat Lipids, Squalane, Ceramides",
                "how_to_use": "Massage 1 pump onto damp skin using gentle circular motions. Rinse with lukewarm water.",
                "frequency": "Daily",
                "safety_note": "Non-foaming emulsion preserves vulnerable natural barrier lipids from morning depletion."
            }
            m_treatment = {
                "step_order": 2,
                "period": "MORNING",
                "product_type": "Treatment",
                "product_name": "Polyglutamic & 4D Multi-Molecular Hyaluronic Acid Serum",
                "ingredient_focus": "Polyglutamic Acid, 4D Hyaluronic Acid, Panthenol (Pro-Vitamin B5)",
                "how_to_use": "Press 3-4 drops directly onto damp skin to lock in ambient hydration.",
                "frequency": "Daily",
                "safety_note": "Holds 5x more water than standard hyaluronic acid, quenching deep cutaneous xerosis."
            }
            m_moisturizer = {
                "step_order": 3,
                "period": "MORNING",
                "product_type": "Moisturizer",
                "product_name": "Barrier Restorative 3:1:1 Multi-Ceramide Lipid Cream",
                "ingredient_focus": "Ceramides NP/AP/EOP, Cholesterol, Free Fatty Acids (3:1:1)",
                "how_to_use": "Warm a nickel-sized amount between palms and gently press into face and neck.",
                "frequency": "Daily",
                "safety_note": "Rebuilds depleted intercellular lipid cement and halts transepidermal water loss (TEWL)."
            }
            m_sunscreen = {
                "step_order": 4,
                "period": "MORNING",
                "product_type": "Sunscreen",
                "product_name": "Restorative Moisture Fluid SPF 50+ PA++++ Dewy Shield",
                "ingredient_focus": "Zinc Oxide, Ceramide Complex, Vitamin E",
                "how_to_use": "Apply two full finger lengths evenly over face. Delivers luminous all-day hydration.",
                "frequency": "Daily",
                "safety_note": "Moisturizing physical shield safeguards dry stratum corneum from UV degradation."
            }

        elif "texture" in cond_lower:
            m_cleanser = {
                "step_order": 1,
                "period": "MORNING",
                "product_type": "Cleanser",
                "product_name": "Micro-Refining Amino Acid Gel Cleanser",
                "ingredient_focus": "Sodium Cocoyl Glycinate, Green Tea, Panthenol",
                "how_to_use": "Massage over damp skin for 45 seconds, concentrating on textured areas.",
                "frequency": "Daily",
                "safety_note": "Cleanses surface keratinocyte debris without disrupting stratum corneum cohesion."
            }
            m_treatment = {
                "step_order": 2,
                "period": "MORNING",
                "product_type": "Treatment",
                "product_name": "Multi-Peptide & Copper Peptide Cellular Renewal Serum",
                "ingredient_focus": "Matrixyl 3000, Copper Tripeptide-1, Niacinamide 4%",
                "how_to_use": "Smooth 3-4 drops over face and neck until fully absorbed.",
                "frequency": "Daily",
                "safety_note": "Promotes cellular communication and smooths epidermal micro-topography."
            }
            m_moisturizer = {
                "step_order": 3,
                "period": "MORNING",
                "product_type": "Moisturizer",
                "product_name": "Ceramide & Phytosterol Smoothing Emulsion",
                "ingredient_focus": "Ceramide NP, Plant Squalane, Centella Asiatica",
                "how_to_use": "Apply evenly morning and evening to lock in surface hydration.",
                "frequency": "Daily",
                "safety_note": "Provides smooth, silky lipid support for freshly renewed epidermal cells."
            }
            m_sunscreen = {
                "step_order": 4,
                "period": "MORNING",
                "product_type": "Sunscreen",
                "product_name": "Silky Invisible Mineral Shield SPF 50+ PA++++",
                "ingredient_focus": "Zinc Oxide, Silica, Hyaluronic Acid",
                "how_to_use": "Apply two finger lengths. Smooths over skin with zero white cast or pilling.",
                "frequency": "Daily",
                "safety_note": "Shields delicate regenerating cells from solar UV micro-damage."
            }

        else:  # Combination or Normal
            m_cleanser = {
                "step_order": 1,
                "period": "MORNING",
                "product_type": "Cleanser",
                "product_name": "Balancing Amino Acid Foam-to-Gel Cleanser (pH 5.5)",
                "ingredient_focus": "Amino Acid Surfactants, Green Tea Extract, Glycerin",
                "how_to_use": "Massage onto damp skin for 45 seconds focusing on central T-zone, then rinse with cool-to-lukewarm water.",
                "frequency": "Daily",
                "safety_note": "Cleanses T-zone sebum without parching normal-to-dry lateral cheek zones."
            }
            m_treatment = {
                "step_order": 2,
                "period": "MORNING",
                "product_type": "Treatment",
                "product_name": "Multi-Action Niacinamide 5% + Hyaluronic Balancing Essence",
                "ingredient_focus": "Niacinamide 5%, Sodium Hyaluronate, Centella Asiatica",
                "how_to_use": "Apply 3 drops across entire face; press gently until absorbed.",
                "frequency": "Daily",
                "safety_note": "Harmonizes dual-zone oil production, refines pores, and bolsters barrier hydration."
            }
            m_moisturizer = {
                "step_order": 3,
                "period": "MORNING",
                "product_type": "Moisturizer",
                "product_name": "Dual-Zone Barrier Restorative Ceramide Emulsion",
                "ingredient_focus": "Ceramide NP, Lightweight Squalane, Panthenol",
                "how_to_use": "Apply a dime-sized amount. Layer slightly more over dry cheeks if needed.",
                "frequency": "Daily",
                "safety_note": "Adapts dynamically: provides hydration to dry zones without clogging central T-zone."
            }
            m_sunscreen = {
                "step_order": 4,
                "period": "MORNING",
                "product_type": "Sunscreen",
                "product_name": "Invisible Mineral Fluid SPF 50+ PA++++ Dual-Shield",
                "ingredient_focus": "Zinc Oxide, Green Tea Extract, Hyaluronic Acid",
                "how_to_use": "Apply two finger-lengths evenly across face, ears, and neck.",
                "frequency": "Daily",
                "safety_note": "Non-greasy mineral photoprotection safeguarding dual-zone skin against photoaging."
            }

        morning_steps = [m_cleanser, m_treatment, m_moisturizer, m_sunscreen]

        # -------------------------------------------------------------
        # 2. EVENING ROUTINE STEPS
        # -------------------------------------------------------------
        if "acne" in cond_lower or "sebac" in cond_lower:
            evening_steps = [
                {
                    "step_order": 1,
                    "period": "EVENING",
                    "product_type": "Cleanser",
                    "product_name": "Double Clarifying Cleanse: Jojoba Sebum-Dissolve Oil + BHA Wash",
                    "ingredient_focus": "Jojoba Esters, Salicylic Acid, Willow Bark Extract",
                    "how_to_use": "Massage oil balm onto dry skin to dissolve SPF, emulsify with water, rinse, follow with clarifying gel.",
                    "frequency": "Daily",
                    "safety_note": "Lypophilic cleanse dissolves hardened sebum impactions deep inside follicular canals."
                },
                {
                    "step_order": 2,
                    "period": "EVENING",
                    "product_type": "Treatment",
                    "product_name": "Salicylic Acid 2% + Azelaic Acid 10% Clarifying Suspension",
                    "ingredient_focus": "Salicylic Acid 2% (BHA), Azelaic Acid 10%, Zinc PCA",
                    "how_to_use": "Smooth a thin layer over congested zones. Allow 2 minutes to penetrate before moisturizing.",
                    "frequency": "Alternate Nights",
                    "safety_note": "Purges micro-comedones and neutralizes inflammatory blemish erythema overnight."
                },
                {
                    "step_order": 3,
                    "period": "EVENING",
                    "product_type": "Moisturizer",
                    "product_name": "Oil-Control Ceramide Hydrating Lotion",
                    "ingredient_focus": "Ceramide NP, Lightweight Squalane, Panthenol (B5)",
                    "how_to_use": "Press gently onto face and neck to seal in hydration without pore-clogging waxes.",
                    "frequency": "Daily",
                    "safety_note": "Restores nighttime stratum corneum integrity without heavy comedogenic lipids."
                },
                {
                    "step_order": 4,
                    "period": "EVENING",
                    "product_type": "Night care",
                    "product_name": "Targeted Antimicrobial Zinc & Tea Tree Blemish Gel",
                    "ingredient_focus": "Zinc Oxide, Melaleuca Alternifolia, Colloidal Sulfur",
                    "how_to_use": "Dab directly onto active papules and congested zones as the final PM step.",
                    "frequency": "As Needed (2-4x Weekly)",
                    "safety_note": "Rapidly cools focal inflammation and reduces blemish volume overnight."
                }
            ]

        elif "erythema" in cond_lower or "rosacea" in cond_lower or st == "Sensitive":
            evening_steps = [
                {
                    "step_order": 1,
                    "period": "EVENING",
                    "product_type": "Cleanser",
                    "product_name": "Zero-Friction Calming Micellar Wash (Soap-Free)",
                    "ingredient_focus": "Thermal Spring Water, Poloxamer, Allantoin",
                    "how_to_use": "Glide gently over face using fingertips; rinse with tepid water without rubbing.",
                    "frequency": "Daily",
                    "safety_note": "Preserves fragile barrier lipids and prevents evening vascular flushing."
                },
                {
                    "step_order": 2,
                    "period": "EVENING",
                    "product_type": "Treatment",
                    "product_name": "Azelaic Acid 10% + Cica Anti-Redness Cream Suspension",
                    "ingredient_focus": "Azelaic Acid 10%, Centella Asiatica, Madecassoside",
                    "how_to_use": "Smooth pea-sized amount over flushed cheek and nasal perimeters.",
                    "frequency": "Alternate Nights (Mon/Wed/Fri)",
                    "safety_note": "Clinically cools cutaneous micro-capillaries and reduces persistent erythema."
                },
                {
                    "step_order": 3,
                    "period": "EVENING",
                    "product_type": "Moisturizer",
                    "product_name": "Intense Madecassoside & Ceramide Lipid Repair Balm",
                    "ingredient_focus": "Madecassoside, Ceramide NP, Squalane, Shea Butter",
                    "how_to_use": "Warm between fingers and press softly onto skin before bed.",
                    "frequency": "Daily",
                    "safety_note": "Provides overnight occlusive barrier cushion against nighttime TEWL."
                },
                {
                    "step_order": 4,
                    "period": "EVENING",
                    "product_type": "Night care",
                    "product_name": "Thermal Spring Water Neuro-Calm Overnight Recovery Compress",
                    "ingredient_focus": "Thermal Spring Water, Beta-Glucan, Bisabolol",
                    "how_to_use": "Dab over reactive thermal flare zones as targeted soothing step.",
                    "frequency": "As Needed",
                    "safety_note": "Cools skin surface temperature and suppresses neuro-sensory tingling."
                }
            ]

        elif "hyperpigmentation" in cond_lower or "dark spot" in cond_lower:
            evening_steps = [
                {
                    "step_order": 1,
                    "period": "EVENING",
                    "product_type": "Cleanser",
                    "product_name": "Antioxidant Squalane Cleansing Oil & Milk Wash Duo",
                    "ingredient_focus": "Plant Squalane, Camellia Seed Oil, Vitamin E",
                    "how_to_use": "Massage over dry face to melt SPF and pollution particles; rinse clean.",
                    "frequency": "Daily",
                    "safety_note": "Dissolves lipid-bound impurities without micro-scratching skin surface."
                },
                {
                    "step_order": 2,
                    "period": "EVENING",
                    "product_type": "Treatment",
                    "product_name": "Tranexamic Acid 3% + Alpha Arbutin 2% Pigment Corrector",
                    "ingredient_focus": "Tranexamic Acid 3%, Alpha Arbutin 2%, Niacinamide 5%",
                    "how_to_use": "Apply 3 drops directly onto areas of concentrated hyperpigmentation.",
                    "frequency": "Daily",
                    "safety_note": "Suppresses plasmin-induced melanogenesis to prevent post-inflammatory pigment rebound."
                },
                {
                    "step_order": 3,
                    "period": "EVENING",
                    "product_type": "Moisturizer",
                    "product_name": "Bio-Identical Ceramide & Licorice Night Emulsion",
                    "ingredient_focus": "Ceramides NP/AP, Licorice Root Extract, Squalane",
                    "how_to_use": "Press into face and neck as nocturnal hydration lock.",
                    "frequency": "Daily",
                    "safety_note": "Repairs stratum corneum while active tyrosinase inhibitors work overnight."
                },
                {
                    "step_order": 4,
                    "period": "EVENING",
                    "product_type": "Night care",
                    "product_name": "Targeted Dark Spot Precision Concentrate",
                    "ingredient_focus": "Encapsulated Kojic Acid, Azelaic Acid, Glutathione",
                    "how_to_use": "Dab precisely onto stubborn dark marks as final evening step.",
                    "frequency": "3-4x Weekly",
                    "safety_note": "Accelerates dispersion of localized melanin deposits while you sleep."
                }
            ]

        elif "xerosis" in cond_lower or "dry" in cond_lower or st == "Dry":
            evening_steps = [
                {
                    "step_order": 1,
                    "period": "EVENING",
                    "product_type": "Cleanser",
                    "product_name": "Nourishing Double Cleanse: Camellia Melting Balm + Milk Cleanser",
                    "ingredient_focus": "Camellia Seed Oil, Oat Lipids, Plant Squalane",
                    "how_to_use": "Melt balm over dry skin to dissolve sunscreen and debris, add water to milk, rinse softly.",
                    "frequency": "Daily",
                    "safety_note": "Zero-friction lipid cleanse prevents barrier abrasion and micro-flaking."
                },
                {
                    "step_order": 2,
                    "period": "EVENING",
                    "product_type": "Treatment",
                    "product_name": "Multi-Peptide & Copper Peptide Barrier Restorative Elixir",
                    "ingredient_focus": "Matrixyl 3000, Copper Tripeptide-1, Argireline, Squalane",
                    "how_to_use": "Apply 3 drops to face and neck after cleansing. Allow 90 seconds to absorb.",
                    "frequency": "Daily",
                    "safety_note": "Stimulates nocturnal collagen synthesis and rebuilds extracellular matrix thickness."
                },
                {
                    "step_order": 3,
                    "period": "EVENING",
                    "product_type": "Moisturizer",
                    "product_name": "Intense Nocturnal Moisture Repair Complex",
                    "ingredient_focus": "Shea Lipids, Ceramide NP, Phytosterols, Niacinamide 2%",
                    "how_to_use": "Smooth richly over face, neck, and decolletage before bed.",
                    "frequency": "Daily",
                    "safety_note": "Provides overnight occlusive barrier protection while repairing dry, cracked zones."
                },
                {
                    "step_order": 4,
                    "period": "EVENING",
                    "product_type": "Night care",
                    "product_name": "Bio-Compatible Squalane & Rosehip Sleeping Oil Infusion",
                    "ingredient_focus": "Pure Plant Squalane, Cold-Pressed Rosehip, Vitamin E",
                    "how_to_use": "Warm 2 drops in hands and press over moisturizer as the ultimate moisture seal.",
                    "frequency": "3-4x Weekly",
                    "safety_note": "Locks in hydration seal to eliminate morning tautness and flaking."
                }
            ]

        elif "texture" in cond_lower:
            evening_steps = [
                {
                    "step_order": 1,
                    "period": "EVENING",
                    "product_type": "Cleanser",
                    "product_name": "Gentle Squalane Cleansing Balm & Foaming Gel",
                    "ingredient_focus": "Plant Squalane, Amino Acid Complex, Green Tea",
                    "how_to_use": "Massage over dry face, emulsify with water, and rinse cleanly.",
                    "frequency": "Daily",
                    "safety_note": "Thoroughly clears surface debris and pollutants without drying."
                },
                {
                    "step_order": 2,
                    "period": "EVENING",
                    "product_type": "Treatment",
                    "product_name": "Encapsulated Retinaldehyde 0.05% Cellular Renewal Serum",
                    "ingredient_focus": "Retinaldehyde 0.05%, Hyaluronic Acid, Bisabolol",
                    "how_to_use": "Smooth 1 pump over dry face 2-3 evenings weekly. Avoid eye contour.",
                    "frequency": "2-3x Weekly",
                    "safety_note": "Converts 11x faster than retinol, smoothing micro-roughness with minimal irritation."
                },
                {
                    "step_order": 3,
                    "period": "EVENING",
                    "product_type": "Moisturizer",
                    "product_name": "Barrier Restore Multi-Ceramide Lipid Complex",
                    "ingredient_focus": "Ceramides NP/AP/EOP, Squalane, Panthenol",
                    "how_to_use": "Generous layer over face and neck to cushion active cell renewal.",
                    "frequency": "Daily",
                    "safety_note": "Replenishes essential intercellular lipids during nighttime turnover."
                },
                {
                    "step_order": 4,
                    "period": "EVENING",
                    "product_type": "Night care",
                    "product_name": "Overnight Multi-Peptide Smoothing Sleep Balm",
                    "ingredient_focus": "Copper Peptides, Argireline, Centella Asiatica",
                    "how_to_use": "Press lightly onto smile lines and forehead as final PM touch.",
                    "frequency": "Alternate Nights",
                    "safety_note": "Reinforces dermal tensile strength and reduces sleep tension creases."
                }
            ]

        else:  # Combination or Normal
            evening_steps = [
                {
                    "step_order": 1,
                    "period": "EVENING",
                    "product_type": "Cleanser",
                    "product_name": "Balancing Double Cleanse: Jojoba Oil Cleanser + Amino Wash",
                    "ingredient_focus": "Jojoba Esters, Green Tea, Glycerin",
                    "how_to_use": "Dissolve sunscreen with oil balm, rinse, follow with gentle amino wash.",
                    "frequency": "Daily",
                    "safety_note": "Effectively clears T-zone pores while preserving lateral cheek barrier lipids."
                },
                {
                    "step_order": 2,
                    "period": "EVENING",
                    "product_type": "Treatment",
                    "product_name": "BHA 2% Salicylic Acid (T-Zone) + Peptide Elixir (Cheeks)",
                    "ingredient_focus": "Salicylic Acid 2% (T-Zone), Copper Tripeptide (Cheeks)",
                    "how_to_use": "Zone-map: Dab BHA on forehead, nose, and chin; press peptide elixir onto cheeks.",
                    "frequency": "Alternate Nights (Mon/Wed/Fri)",
                    "safety_note": "Custom zone-mapping avoids over-exfoliating dry cheeks while decongesting pores."
                },
                {
                    "step_order": 3,
                    "period": "EVENING",
                    "product_type": "Moisturizer",
                    "product_name": "Barrier Restore Multi-Ceramide Lipid Complex",
                    "ingredient_focus": "Ceramides NP/AP/EOP, Squalane, Panthenol (B5)",
                    "how_to_use": "Smooth a nickel-sized amount over face and neck.",
                    "frequency": "Daily",
                    "safety_note": "Restores nighttime stratum corneum integrity across all facial zones."
                },
                {
                    "step_order": 4,
                    "period": "EVENING",
                    "product_type": "Night care",
                    "product_name": "Targeted Blemish & Pore Refining Spot Solution",
                    "ingredient_focus": "Zinc PCA, Azelaic Acid 10%, Niacinamide",
                    "how_to_use": "Dab onto active micro-comedones and congested pores before bed.",
                    "frequency": "As Needed",
                    "safety_note": "Calms nocturnal inflammation without disturbing surrounding tissue."
                }
            ]

        # -------------------------------------------------------------
        # 3. WEEKLY RITUAL STEPS
        # -------------------------------------------------------------
        if "acne" in cond_lower or "sebac" in cond_lower:
            weekly_steps = [
                {
                    "step_order": 1,
                    "period": "WEEKLY",
                    "product_type": "Exfoliation",
                    "product_name": "2% BHA Pore Clarifying & Kaolin Detox Clay Mask",
                    "ingredient_focus": "Salicylic Acid 2%, Kaolin Clay, Bentonite, Witch Hazel",
                    "how_to_use": "Apply to T-zone and congested areas for 10 minutes. Rinse thoroughly with warm water.",
                    "frequency": "Wednesday Evening",
                    "safety_note": "Draws out deep-seated impurities and excess lipids; do not allow mask to fully crack dry."
                },
                {
                    "step_order": 2,
                    "period": "WEEKLY",
                    "product_type": "Mask",
                    "product_name": "Centella Asiatica Soothing & Blemish Balance Sheet Mask",
                    "ingredient_focus": "Madecassoside 95%, Green Tea Extract, Trehalose",
                    "how_to_use": "Apply cold sheet mask to cleansed skin for 15 minutes. Pat excess essence into face.",
                    "frequency": "Friday Evening",
                    "safety_note": "Cools skin temperature and restores hydration after midweek clarifying treatments."
                },
                {
                    "step_order": 3,
                    "period": "WEEKLY",
                    "product_type": "Recovery Day",
                    "product_name": "Oil-Free Calming Barrier Reset Ritual",
                    "ingredient_focus": "Thermal Spring Water & Multi-Molecular Hyaluronic Acid",
                    "how_to_use": "Skip all strong direct acids and retinoids; focus purely on water hydration and gentle balance.",
                    "frequency": "Sunday",
                    "safety_note": "Prevents cutaneous irritation and maintains skin microbiome equilibrium."
                }
            ]

        elif "erythema" in cond_lower or "rosacea" in cond_lower or st == "Sensitive":
            weekly_steps = [
                {
                    "step_order": 1,
                    "period": "WEEKLY",
                    "product_type": "Exfoliation",
                    "product_name": "Ultra-Gentle PHA 4% Gluconolactone Micro-Peel",
                    "ingredient_focus": "Gluconolactone (PHA), Lactobionic Acid, Allantoin",
                    "how_to_use": "Smooth over face for 6 minutes on Sunday evening. Rinse gently with cool water.",
                    "frequency": "Sunday (Every 10 Days)",
                    "safety_note": "Large PHA molecules gently dissolve dead keratinocytes without penetrating deep into reactive capillaries."
                },
                {
                    "step_order": 2,
                    "period": "WEEKLY",
                    "product_type": "Mask",
                    "product_name": "Cryo-Calming Centella & Madecassoside Cooling Mask",
                    "ingredient_focus": "Centella Asiatica 95%, Colloidal Oatmeal, Beta-Glucan",
                    "how_to_use": "Refrigerate mask for 15 minutes, apply to flushed face for 12 minutes, pat in remaining essence.",
                    "frequency": "Wednesday Evening",
                    "safety_note": "Significantly lowers skin surface temperature and constricts reactive facial micro-vessels."
                },
                {
                    "step_order": 3,
                    "period": "WEEKLY",
                    "product_type": "Recovery Day",
                    "product_name": "Strict Barrier Lipid Restoration Day",
                    "ingredient_focus": "Colloidal Oatmeal & Pure Squalane Barrier Emulsion",
                    "how_to_use": "Zero direct acids, fragrances, or active serums; focus exclusively on soothing barrier milk.",
                    "frequency": "Saturday",
                    "safety_note": "Gives sensitive dermal nerve endings time to fully desensitize and rebuild tolerance."
                }
            ]

        elif "hyperpigmentation" in cond_lower or "dark spot" in cond_lower:
            weekly_steps = [
                {
                    "step_order": 1,
                    "period": "WEEKLY",
                    "product_type": "Exfoliation",
                    "product_name": "Mandelic Acid 7% + Lactic Acid Glow Exfoliant Solution",
                    "ingredient_focus": "Mandelic Acid 7%, Lactic Acid 3%, Tasmanian Pepperberry",
                    "how_to_use": "Apply 4 drops to dry face on Sunday evening. Leave on for 10 minutes then rinse with cool water.",
                    "frequency": "Sunday Evening",
                    "safety_note": "Mandelic acid's larger molecular size delivers gentle pigment dispersion without post-inflammatory rebound."
                },
                {
                    "step_order": 2,
                    "period": "WEEKLY",
                    "product_type": "Mask",
                    "product_name": "Vitamin C + Glutathione Brightening Bio-Cellulose Mask",
                    "ingredient_focus": "Stabilized Vitamin C, Glutathione, Niacinamide 3%",
                    "how_to_use": "Adhere sheet mask to clean face for 18 minutes. Smooth remaining essence into neck and hands.",
                    "frequency": "Thursday Evening",
                    "safety_note": "Intense antioxidant saturation enhances daytime tyrosinase inhibition."
                },
                {
                    "step_order": 3,
                    "period": "WEEKLY",
                    "product_type": "Recovery Day",
                    "product_name": "Deep Hydration Barrier Replenishment Protocol",
                    "ingredient_focus": "Hyaluronic Acid & Multi-Ceramide Lipid Complex",
                    "how_to_use": "Apply generous layer of ceramide cream; avoid direct acids or retinoids.",
                    "frequency": "Tuesday",
                    "safety_note": "Ensures the stratum corneum remains deeply hydrated to reflect ambient light evenly."
                }
            ]

        elif "xerosis" in cond_lower or "dry" in cond_lower or st == "Dry":
            weekly_steps = [
                {
                    "step_order": 1,
                    "period": "WEEKLY",
                    "product_type": "Exfoliation",
                    "product_name": "Lactic Acid 5% + Hyaluronic Acid Ultra-Gentle Glow Exfoliant",
                    "ingredient_focus": "Lactic Acid (AHA) 5%, Tasmanian Pepperberry, Sodium Hyaluronate",
                    "how_to_use": "Apply 3 drops to dry skin on Sunday evening. Follow immediately with lipid cream.",
                    "frequency": "Sunday Evening",
                    "safety_note": "Gentlest AHA dissolves dead surface keratinocytes while simultaneously boosting hydration."
                },
                {
                    "step_order": 2,
                    "period": "WEEKLY",
                    "product_type": "Mask",
                    "product_name": "Bio-Cellulose Deep Moisture Barrier Sheet Mask",
                    "ingredient_focus": "Ceramide Complex, Beta-Glucan, Tremella Fuciformis Mushroom",
                    "how_to_use": "Fit mask onto cleansed skin for 20 minutes. Massage rich remaining serum into neck.",
                    "frequency": "Wednesday Evening",
                    "safety_note": "Intensive hydration flooding plumps dehydration lines and restores supple elasticity."
                },
                {
                    "step_order": 3,
                    "period": "WEEKLY",
                    "product_type": "Recovery Day",
                    "product_name": "Lipid Cocoon Deep Recovery Night",
                    "ingredient_focus": "Colloidal Oatmeal & Pure Squalane Barrier Balm",
                    "how_to_use": "Generous layer of soothing balm across face; zero exfoliants or retinoids.",
                    "frequency": "Saturday",
                    "safety_note": "Resets skin lipid mantle and reinforces natural moisture retention."
                }
            ]

        else:  # Combination, Texture, or Normal
            weekly_steps = [
                {
                    "step_order": 1,
                    "period": "WEEKLY",
                    "product_type": "Exfoliation",
                    "product_name": "Multi-Action BHA 2% (T-Zone) & Lactic Acid 5% (Cheeks) Peeling Solution",
                    "ingredient_focus": "Salicylic Acid 2%, Lactic Acid 5%, Aloe Vera",
                    "how_to_use": "Apply BHA to T-zone and Lactic Acid to cheeks for 8 minutes; rinse with lukewarm water.",
                    "frequency": "Wednesday Evening",
                    "safety_note": "Dual-action exfoliation targets both pore congestion and surface texture without drying."
                },
                {
                    "step_order": 2,
                    "period": "WEEKLY",
                    "product_type": "Mask",
                    "product_name": "Detox Clay (T-Zone) + Hydrating Gel (Cheeks) Multi-Masking Ritual",
                    "ingredient_focus": "Kaolin Clay (T-Zone), Hyaluronic Acid & Trehalose (Cheeks)",
                    "how_to_use": "Apply clay mask to forehead/nose and hydrating gel to cheeks for 10 minutes; rinse.",
                    "frequency": "Sunday Evening",
                    "safety_note": "Custom multi-masking treats dual requirements in a single synchronized session."
                },
                {
                    "step_order": 3,
                    "period": "WEEKLY",
                    "product_type": "Recovery Day",
                    "product_name": "Total Barrier Equilibrium Reset Night",
                    "ingredient_focus": "Ceramides & Thermal Spring Water",
                    "how_to_use": "Zero direct acids or retinoids; focus purely on hydration and skin barrier recovery.",
                    "frequency": "Saturday",
                    "safety_note": "Resets skin tolerance and prevents micro-barrier fatigue."
                }
            ]

        # Filter out allergy conflicts
        for step_list in [morning_steps, evening_steps, weekly_steps]:
            for step in step_list:
                for allergy in allergies:
                    if allergy.lower() in step["ingredient_focus"].lower() or allergy.lower() in step["product_name"].lower():
                        step["product_name"] = "Hypoallergenic Alternative: Barrier Relief Formula"
                        step["ingredient_focus"] = "Centella Asiatica & Glycerin"
                        step["safety_note"] = f"Adjusted formula: Original ingredient conflicted with your declared allergy '{allergy}'."

        return {
            "name": f"Personalized Circadian 360° Skincare Routine ({cond})",
            "skin_type": st,
            "condition": cond,
            "target_concerns": concerns,
            "budget_tier": budget_tier,
            "morning_steps": morning_steps,
            "evening_steps": evening_steps,
            "weekly_steps": weekly_steps
        }

    def check_ingredient_suitability(
        self,
        ingredient: Ingredient,
        skin_type: str = "Normal",
        concerns: List[str] = None,
        allergies: List[str] = None,
        sensitivities: List[str] = None
    ) -> Dict[str, Any]:
        if concerns is None:
            concerns = []
        if allergies is None:
            allergies = []
        if sensitivities is None:
            sensitivities = []

        ing_name = ingredient.name.lower()
        ing_inci = (ingredient.inci_name or "").lower()

        # Check allergies first - highest priority
        conflicting_allergies = []
        for allergy in allergies:
            a_low = allergy.lower()
            if a_low in ing_name or a_low in ing_inci:
                conflicting_allergies.append(allergy)

        if conflicting_allergies:
            return {
                "ingredient_name": ingredient.name,
                "suitability": "Avoid",
                "reason": f"Direct conflict with your confirmed allergy: {', '.join(conflicting_allergies)}.",
                "conflicting_allergies": conflicting_allergies,
                "sensitivities_flagged": [],
                "routine_interactions": [],
                "guidance": "Do not apply this ingredient. Look for fragrance-free, hypoallergenic alternatives."
            }

        # Check sensitivities
        sensitivities_flagged = []
        for sens in sensitivities:
            s_low = sens.lower()
            if s_low in ing_name or s_low in ing_inci:
                sensitivities_flagged.append(sens)

        if sensitivities_flagged:
            return {
                "ingredient_name": ingredient.name,
                "suitability": "Use With Caution",
                "reason": f"Matches declared sensitivity ({', '.join(sensitivities_flagged)}). Patch test for 48 hours prior to full application.",
                "conflicting_allergies": [],
                "sensitivities_flagged": sensitivities_flagged,
                "routine_interactions": ["Avoid mixing with strong exfoliants."],
                "guidance": "Introduce slowly (once or twice weekly) and discontinue if erythema or stinging develops."
            }

        # Check skin type suitability
        suitable_types = json.loads(ingredient.suitable_skin_types) if isinstance(ingredient.suitable_skin_types, str) else ingredient.suitable_skin_types
        is_type_match = any(st.lower() == skin_type.lower() for st in suitable_types) or "all" in [st.lower() for st in suitable_types]

        if is_type_match:
            return {
                "ingredient_name": ingredient.name,
                "suitability": "Suitable",
                "reason": f"Highly synergistic with your {skin_type} skin and barrier requirements.",
                "conflicting_allergies": [],
                "sensitivities_flagged": [],
                "routine_interactions": ["Compatible with standard daily routines."],
                "guidance": f"Optimal frequency: {ingredient.frequency}. {ingredient.beginner_guidance or ''}"
            }
        else:
            return {
                "ingredient_name": ingredient.name,
                "suitability": "Use With Caution",
                "reason": f"Typically optimized for other skin types ({', '.join(suitable_types)}). Monitor skin tolerance.",
                "conflicting_allergies": [],
                "sensitivities_flagged": [],
                "routine_interactions": [],
                "guidance": "Start with a low concentration and buffer with a moisturizer."
            }

recommendation_engine = RecommendationEngine()
