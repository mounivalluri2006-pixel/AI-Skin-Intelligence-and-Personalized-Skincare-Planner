import os
import re
import uuid
import json
from datetime import date
from typing import Dict, Any, List, Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from pydantic import BaseModel
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.skin import SkinProfile, SkinImage, AIPrediction, SkinAssessment, UserConcern, UserProfile
from app.models.lifestyle import LifestyleRecord, SleepRecord, HydrationRecord
from app.models.product import Product, ProductRecommendation
from app.models.progress import ProgressRecord
from app.auth.security import get_current_user
from app.services.ai_service import ai_service
from app.services.scoring_engine import calculate_skin_health_score
from app.services.recommendation_engine import recommendation_engine
from app.services.virtual_dermatologists import (
    VIRTUAL_DERMATOLOGIST_PROFILES,
    determine_severity_level,
    generate_virtual_dermatologist_opinions,
    save_virtual_dermatologist_opinions,
    load_or_backfill_opinions_for_assessment,
    compute_product_consensus,
)
from app.routers.products import compute_product_suitability
from app.config import settings

router = APIRouter(tags=["AI Skin Intelligence"])

ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png", ".webp"}

class SimulateRequest(BaseModel):
    skin_type: str = "Combination"
    budget_tier: Optional[str] = "Moderate"
    condition: Optional[str] = None
    confidence: Optional[float] = None
    concerns: Optional[List[Dict[str, Any]]] = None
    recommendations: Optional[List[str]] = None
    image_metrics: Optional[Dict[str, float]] = None

def build_budget_plan(
    skin_type: str,
    condition: Optional[str] = None,
    concerns: Optional[List[str]] = None,
    image_metrics: Optional[Dict[str, float]] = None
) -> Dict[str, Any]:
    cond_lower = (condition or "").lower()
    concerns_lower = " ".join(concerns or []).lower()
    st_lower = (skin_type or "Combination").lower()

    # Determine clinical archetype based on condition, concerns, and skin_type (all prices in INR)
    if any(k in cond_lower for k in ["acne", "comedon", "papul", "pustul", "follicular", "sebum"]) or \
       any(k in concerns_lower for k in ["acne", "micro-comedone", "sebum", "blemish", "congestion"]):
        # 1. ACNE / CONGESTION
        b_cleanser = {"role": "Cleanser", "name": "Salicylic Acid 2% Purifying Gel Cleanser", "brand": "ClarifyBotanics", "cost": 349.0, "lasts": "2.5 months (₹140/mo)"}
        b_treatment = {"role": "Treatment", "name": "Niacinamide 10% + Zinc PCA 1% Blemish Drops", "brand": "Clinical Pure", "cost": 449.0, "lasts": "2 months (₹225/mo)"}
        b_moisturizer = {"role": "Moisturizer", "name": "Ultra-Light Oil-Free Hydrating Gel", "brand": "HydroLuxe", "cost": 399.0, "lasts": "2 months (₹200/mo)"}
        b_sunscreen = {"role": "Sunscreen", "name": "Everyday Matte Mineral Sunscreen SPF 50", "brand": "SunSafe India", "cost": 349.0, "lasts": "1.5 months (₹233/mo)"}
        b_desc = "Targeted follicular clearing and sebum balancing without stripping your protective lipid mantle."
        b_alt = [
            {"highEnd": "Luxury Salicylic Clarifying Elixir (₹2,999)", "budgetSwap": "Salicylic 2% + Zinc Solution (₹449)", "saving": "Save 85%"},
            {"highEnd": "In-Clinic Acne Peel Session (₹3,500)", "budgetSwap": "Overnight Azelaic 10% + BHA Spot Care (₹429)", "saving": "Save 88%"}
        ]

        m_cleanser = {"role": "Cleanser", "name": "Clarifying Purifying Gel Cleanser with Zinc PCA", "brand": "ClarifyBotanics", "cost": 549.0, "lasts": "2 months (₹275/mo)"}
        m_treatment = {"role": "Treatment", "name": "Azelaic Acid 10% + LHA Comedone Serum", "brand": "Clinical Pure", "cost": 599.0, "lasts": "1.5 months (₹399/mo)"}
        m_moisturizer = {"role": "Moisturizer", "name": "Ceramide + Green Tea Sebum Balancer Lotion", "brand": "DermBarrier Labs", "cost": 699.0, "lasts": "1.5 months (₹466/mo)"}
        m_sunscreen = {"role": "Sunscreen", "name": "Ultra-Light Matte Fluid SPF 50+ Oil-Control Shield", "brand": "SolarShield Clinical", "cost": 649.0, "lasts": "1.5 months (₹433/mo)"}
        m_desc = "Clinically validated keratolytics and sebum regulators targeting follicular hyperkeratinization and micro-papules."
        m_alt = [
            {"highEnd": "Imported Topical Retinoid + Clindamycin Kit (₹3,200)", "budgetSwap": "Azelaic Acid 10% + BHA Clarifying Regimen (₹599)", "saving": "Save 81%"}
        ]

        p_cleanser = {"role": "Cleanser", "name": "Enzymatic Clarifying Cleansing Oil & Active Gel Duo", "brand": "Chronos Bioceuticals", "cost": 1099.0, "lasts": "2 months (₹550/mo)"}
        p_treatment = {"role": "Treatment", "name": "Encapsulated Retinaldehyde 0.05% + Zinc Nano-Emulsion", "brand": "Chronos Bioceuticals", "cost": 1999.0, "lasts": "3 months (₹666/mo)"}
        p_antioxidant = {"role": "Antioxidant", "name": "Liposomal Mandelic & Salicylic Cellular Resurfacing Complex", "brand": "Aesthetic Science Lab", "cost": 1799.0, "lasts": "2 months (₹900/mo)"}
        p_moisturizer = {"role": "Moisturizer", "name": "Bio-Identical Phytosphingosine Barrier Restorative Gel", "brand": "Chronos", "cost": 1699.0, "lasts": "2.5 months (₹680/mo)"}
        p_desc = "Advanced cellular renewal complex using encapsulated retinaldehyde, liposomal hydroxy acids, and barrier phytoceramides."
        p_alt = [
            {"highEnd": "In-Clinic Chemical Peel Series (₹9,000)", "budgetSwap": "At-Home Multi-Acid Cellular Resurfacing Protocol (₹1,799)", "saving": "Save ₹7,201"}
        ]

    elif any(k in cond_lower for k in ["erythema", "rosacea", "vascular", "redness", "flushing"]) or \
         any(k in concerns_lower for k in ["erythema", "redness", "rosacea", "vascular", "sensitivity"]) or \
         st_lower == "sensitive":
        # 2. ERYTHEMA / SENSITIVE
        b_cleanser = {"role": "Cleanser", "name": "Gentle Hydrating Cream-to-Foam Cleanser", "brand": "DermBarrier Labs", "cost": 349.0, "lasts": "2.5 months (₹140/mo)"}
        b_treatment = {"role": "Treatment", "name": "Rosewater & Niacinamide Soothing Calming Essence", "brand": "DermaVeda India", "cost": 299.0, "lasts": "2 months (₹150/mo)"}
        b_moisturizer = {"role": "Moisturizer", "name": "Colloidal Oatmeal & Bisabolol Barrier Emulsion", "brand": "DermBarrier Labs", "cost": 449.0, "lasts": "2 months (₹225/mo)"}
        b_sunscreen = {"role": "Sunscreen", "name": "Everyday Matte Mineral Sunscreen SPF 50", "brand": "SunSafe India", "cost": 349.0, "lasts": "1.5 months (₹233/mo)"}
        b_desc = "Gentle barrier-reinforcing and anti-inflammatory essentials formulated without fragrance or irritating penetrants."
        b_alt = [
            {"highEnd": "Imported Vascular Calming Botanical Balm (₹3,400)", "budgetSwap": "Colloidal Oat + Cica Emulsion (₹449)", "saving": "Save 87%"},
            {"highEnd": "Clinic LED Soothing Therapy (₹4,500)", "budgetSwap": "Continuous Topical Centella + Azelaic Shield (₹429)", "saving": "Save 90%"}
        ]

        m_cleanser = {"role": "Cleanser", "name": "Ultra-Calming Hypoallergenic Neuro-Calm Cleanser", "brand": "DermBarrier Labs", "cost": 529.0, "lasts": "2 months (₹265/mo)"}
        m_treatment = {"role": "Treatment", "name": "Centella Asiatica Calming Relief Toner & Ampoule", "brand": "K-Pharma Botanics", "cost": 649.0, "lasts": "1.5 months (₹433/mo)"}
        m_moisturizer = {"role": "Moisturizer", "name": "Colloidal Oatmeal Barrier Shield Emulsion", "brand": "DermBarrier Labs", "cost": 649.0, "lasts": "1.5 months (₹433/mo)"}
        m_sunscreen = {"role": "Sunscreen", "name": "100% Mineral Zinc Oxide SPF 50 Sensitive Shield", "brand": "SolarShield Clinical", "cost": 699.0, "lasts": "1.5 months (₹466/mo)"}
        m_desc = "Targeted soothing and stratum corneum repair actives to visibly calm capillary flushing and reactive heat."
        m_alt = [
            {"highEnd": "Med-Spa Cryo-Soothe Facial (₹4,200/session)", "budgetSwap": "Madecassoside + Ceramide Barrier Therapy (₹649)", "saving": "Save ₹3,551"}
        ]

        p_cleanser = {"role": "Cleanser", "name": "Squalane & Amino Acid Neuro-Soothe Cleansing Elixir", "brand": "Chronos Bioceuticals", "cost": 1099.0, "lasts": "2 months (₹550/mo)"}
        p_treatment = {"role": "Treatment", "name": "Micro-Algae & Peptide Neuropeptide Desensitizing Serum", "brand": "Aesthetic Science Lab", "cost": 2199.0, "lasts": "3 months (₹733/mo)"}
        p_antioxidant = {"role": "Antioxidant", "name": "Ectoin 7% + Superoxide Dismutase Vascular Shield", "brand": "Chronos Bioceuticals", "cost": 1899.0, "lasts": "2 months (₹950/mo)"}
        p_moisturizer = {"role": "Moisturizer", "name": "Phyto-Ceramide 3:1:1 Neuro-Calm Cellular Barrier Salve", "brand": "Chronos", "cost": 1999.0, "lasts": "2.5 months (₹800/mo)"}
        p_desc = "Elite neuropeptide and extremolyte cellular protectors engineered to downregulate neuro-sensory hypersensitivity."
        p_alt = [
            {"highEnd": "Dermatologic Photofacial Session (₹6,500)", "budgetSwap": "Daily Ectoin + Neuropeptide Restorative Elixir (₹2,199)", "saving": "Save ₹4,301"}
        ]

    elif any(k in cond_lower for k in ["dyschromia", "hyperpigmentation", "melanin", "dark spot", "pigment"]) or \
         any(k in concerns_lower for k in ["dark spot", "hyperpigmentation", "melanin", "dyschromia"]):
        # 3. HYPERPIGMENTATION / DYSCHROMIA
        b_cleanser = {"role": "Cleanser", "name": "Gentle Hydrating Amino Acid Foam Cleanser", "brand": "DermBarrier Labs", "cost": 329.0, "lasts": "2.5 months (₹132/mo)"}
        b_treatment = {"role": "Treatment", "name": "Vitamin C 10% + Alpha Arbutin Brightening Drops", "brand": "MinimalScience IN", "cost": 479.0, "lasts": "2 months (₹240/mo)"}
        b_moisturizer = {"role": "Moisturizer", "name": "Azelaic Acid 10% Suspension Cream", "brand": "Clinical Pure", "cost": 429.0, "lasts": "2 months (₹215/mo)"}
        b_sunscreen = {"role": "Sunscreen", "name": "Everyday Matte Mineral Sunscreen SPF 50", "brand": "SunSafe India", "cost": 349.0, "lasts": "1.5 months (₹233/mo)"}
        b_desc = "Tyrosinase inhibition and melanosome transfer blocking combined with non-negotiable photoprotection."
        b_alt = [
            {"highEnd": "Designer Vitamin C 20% Serum (₹4,500)", "budgetSwap": "Vitamin C 10% + Alpha Arbutin Drops (₹479)", "saving": "Save 89%"},
            {"highEnd": "Q-Switched Laser Session (₹5,000)", "budgetSwap": "Azelaic 10% + Alpha Arbutin Daily Tone Protocol (₹429)", "saving": "Save 91%"}
        ]

        m_cleanser = {"role": "Cleanser", "name": "Balancing Amino Acid Foam-to-Gel Cleanser", "brand": "ClarifyBotanics", "cost": 549.0, "lasts": "2 months (₹275/mo)"}
        m_treatment = {"role": "Treatment", "name": "Alpha Arbutin 2% + Tranexamic Acid 3% Corrector", "brand": "Clinical Pure", "cost": 699.0, "lasts": "1.5 months (₹466/mo)"}
        m_moisturizer = {"role": "Moisturizer", "name": "Barrier Restore Multi-Ceramide Lipid Complex", "brand": "DermBarrier Labs", "cost": 699.0, "lasts": "1.5 months (₹466/mo)"}
        m_sunscreen = {"role": "Sunscreen", "name": "Invisible Mineral Fluid SPF 50+ PA++++", "brand": "SolarShield Clinical", "cost": 749.0, "lasts": "1.5 months (₹499/mo)"}
        m_desc = "Gold-standard combination of brightening tyrosinase inhibitors and broad-spectrum PA++++ UV defense."
        m_alt = [
            {"highEnd": "Clinic Depigmentation Peel (₹12,000)", "budgetSwap": "At-Home Tranexamic + Arbutin Daily Regimen (₹699)", "saving": "Save 94%"}
        ]

        p_cleanser = {"role": "Cleanser", "name": "Silky Phospholipid & Papaya Enzyme Clarifying Nectar", "brand": "Chronos Bioceuticals", "cost": 1099.0, "lasts": "2 months (₹550/mo)"}
        p_treatment = {"role": "Treatment", "name": "Encapsulated Retinaldehyde 0.05% Cellular Serum", "brand": "Chronos Bioceuticals", "cost": 1999.0, "lasts": "3 months (₹666/mo)"}
        p_antioxidant = {"role": "Antioxidant", "name": "15% Pure Vitamin C + E Ferulic Acid Antioxidant Elixir", "brand": "Aesthetic Science Lab", "cost": 1799.0, "lasts": "2 months (₹900/mo)"}
        p_moisturizer = {"role": "Moisturizer", "name": "Bio-Brightening Peptides & Glutathione Rejuvenation Cream", "brand": "Chronos", "cost": 2199.0, "lasts": "2.5 months (₹880/mo)"}
        p_desc = "Multi-pathway melanogenesis disruption targeting melanin transfer, oxidation, and accelerated stratum corneum shedding."
        p_alt = [
            {"highEnd": "Clinic Laser Toning Package (₹18,000)", "budgetSwap": "15% Vitamin C + Retinaldehyde System (₹1,799)", "saving": "Save 90%"}
        ]

    elif any(k in cond_lower for k in ["xerosis", "dry", "barrier impairment", "flak"]) or \
         any(k in concerns_lower for k in ["xerosis", "dry skin", "flaking", "dehydration", "barrier"]) or \
         st_lower == "dry":
        # 4. DRY / XEROSIS
        b_cleanser = {"role": "Cleanser", "name": "Gentle Hydrating Cream-to-Foam Cleanser", "brand": "DermBarrier Labs", "cost": 349.0, "lasts": "2.5 months (₹140/mo)"}
        b_treatment = {"role": "Treatment", "name": "Rosewater & Niacinamide Balancing Mist Toner", "brand": "DermaVeda India", "cost": 299.0, "lasts": "2 months (₹150/mo)"}
        b_moisturizer = {"role": "Moisturizer", "name": "Intensive Ceramide & Squalane Barrier Cream", "brand": "DermBarrier Labs", "cost": 449.0, "lasts": "2 months (₹225/mo)"}
        b_sunscreen = {"role": "Sunscreen", "name": "Everyday Matte Mineral Sunscreen SPF 50", "brand": "SunSafe India", "cost": 349.0, "lasts": "1.5 months (₹233/mo)"}
        b_desc = "Essential intercellular lipid replenishment preventing transepidermal water loss and soothing flakiness."
        b_alt = [
            {"highEnd": "Luxury Crème Lipid Balm (₹4,200)", "budgetSwap": "Intensive Ceramide + Squalane Barrier Cream (₹449)", "saving": "Save 89%"}
        ]

        m_cleanser = {"role": "Cleanser", "name": "Multi-Ceramide Deep Hydrating Milky Wash", "brand": "DermBarrier Labs", "cost": 549.0, "lasts": "2 months (₹275/mo)"}
        m_treatment = {"role": "Treatment", "name": "Polyglutamic & 4D Hyaluronic Acid Plumping Serum", "brand": "Clinical Pure", "cost": 599.0, "lasts": "1.5 months (₹399/mo)"}
        m_moisturizer = {"role": "Moisturizer", "name": "Barrier Restore Multi-Ceramide Lipid Complex", "brand": "DermBarrier Labs", "cost": 699.0, "lasts": "1.5 months (₹466/mo)"}
        m_sunscreen = {"role": "Sunscreen", "name": "Invisible Mineral Fluid SPF 50+ PA++++", "brand": "SolarShield Clinical", "cost": 749.0, "lasts": "1.5 months (₹499/mo)"}
        m_desc = "Physiological ratio of ceramides, free fatty acids, and polyglutamic humectants to rapidly seal micro-fissures."
        m_alt = [
            {"highEnd": "Medical Triple Lipid Restore (₹4,800)", "budgetSwap": "Barrier Restore Multi-Ceramide Complex (₹699)", "saving": "Save 85%"}
        ]

        p_cleanser = {"role": "Cleanser", "name": "Squalane & Biomimetic Lipid Nourishing Cleansing Oil", "brand": "Chronos Bioceuticals", "cost": 1099.0, "lasts": "2 months (₹550/mo)"}
        p_treatment = {"role": "Treatment", "name": "Multi-Weight Hyaluronic & Peptide Cellular Elixir", "brand": "Aesthetic Science Lab", "cost": 2099.0, "lasts": "3 months (₹700/mo)"}
        p_antioxidant = {"role": "Antioxidant", "name": "Cold-Pressed Marula & Vitamin C Lipid Drops", "brand": "Chronos Bioceuticals", "cost": 1799.0, "lasts": "2 months (₹900/mo)"}
        p_moisturizer = {"role": "Moisturizer", "name": "Bio-Identical Ceramide & Epidermal Cellular Cream", "brand": "Chronos", "cost": 2299.0, "lasts": "2.5 months (₹920/mo)"}
        p_desc = "Bio-engineered lipid mimics, oligopeptides, and cellular hydration reservoirs providing 72-hour moisture locking."
        p_alt = [
            {"highEnd": "Dermatologic Hydro-Infusion Treatment (₹5,500)", "budgetSwap": "Multi-Weight HA + Peptide Cellular Elixir (₹2,099)", "saving": "Save ₹3,401"}
        ]

    elif any(k in cond_lower for k in ["texture", "keratin", "rough"]) or \
         any(k in concerns_lower for k in ["texture", "roughness", "keratin"]):
        # 5. UNEVEN TEXTURE
        b_cleanser = {"role": "Cleanser", "name": "Gentle Hydrating Amino Acid Foam Cleanser", "brand": "DermBarrier Labs", "cost": 329.0, "lasts": "2.5 months (₹132/mo)"}
        b_treatment = {"role": "Treatment", "name": "Salicylic Acid 2% + Azelaic Acid 10% Clarifying Liquid", "brand": "Clinical Pure", "cost": 449.0, "lasts": "2 months (₹225/mo)"}
        b_moisturizer = {"role": "Moisturizer", "name": "Ultra-Lightweight Aqua Cloud Water Gel", "brand": "HydroLuxe", "cost": 399.0, "lasts": "2 months (₹200/mo)"}
        b_sunscreen = {"role": "Sunscreen", "name": "Everyday Matte Mineral Sunscreen SPF 50", "brand": "SunSafe India", "cost": 349.0, "lasts": "1.5 months (₹233/mo)"}
        b_desc = "Progressive chemical keratolysis loosening dead corneocytes without micro-tearing sensitive skin."
        b_alt = [
            {"highEnd": "Luxury Overnight Resurfacing Peel (₹3,200)", "budgetSwap": "Salicylic 2% + Azelaic 10% Clarifying Liquid (₹449)", "saving": "Save 86%"}
        ]

        m_cleanser = {"role": "Cleanser", "name": "Balancing Amino Acid Foam-to-Gel Cleanser", "brand": "ClarifyBotanics", "cost": 549.0, "lasts": "2 months (₹275/mo)"}
        m_treatment = {"role": "Treatment", "name": "Mandelic Acid 10% + Encapsulated BHA Serum", "brand": "Clinical Pure", "cost": 599.0, "lasts": "1.5 months (₹399/mo)"}
        m_moisturizer = {"role": "Moisturizer", "name": "Cellular Peptide Barrier Renewal Fluid", "brand": "Aesthetic Science Lab", "cost": 899.0, "lasts": "1.5 months (₹599/mo)"}
        m_sunscreen = {"role": "Sunscreen", "name": "Invisible Mineral Fluid SPF 50+ PA++++", "brand": "SolarShield Clinical", "cost": 749.0, "lasts": "1.5 months (₹499/mo)"}
        m_desc = "Dual-action AHA/BHA micro-resurfacing paired with matrix-strengthening peptides to refine tactile roughness."
        m_alt = [
            {"highEnd": "Microdermabrasion Clinic Session (₹3,800)", "budgetSwap": "Mandelic 10% + Peptide Renewal Regimen (₹599)", "saving": "Save 84%"}
        ]

        p_cleanser = {"role": "Cleanser", "name": "Phytic Acid & Enzyme Velvet Cleansing Elixir", "brand": "Chronos Bioceuticals", "cost": 1099.0, "lasts": "2 months (₹550/mo)"}
        p_treatment = {"role": "Treatment", "name": "Encapsulated Retinaldehyde 0.05% Cellular Serum", "brand": "Chronos Bioceuticals", "cost": 1999.0, "lasts": "3 months (₹666/mo)"}
        p_antioxidant = {"role": "Antioxidant", "name": "Copper Tripeptide-1 + Epidermal Cellular Complex", "brand": "Aesthetic Science Lab", "cost": 1999.0, "lasts": "3 months (₹666/mo)"}
        p_moisturizer = {"role": "Moisturizer", "name": "Stem Cell & Ceramide Restorative Barrier Matrix", "brand": "Chronos", "cost": 2199.0, "lasts": "2.5 months (₹880/mo)"}
        p_desc = "Clinical micro-encapsulated retinaldehyde and copper peptides to stimulate basal stratum corneum turnover."
        p_alt = [
            {"highEnd": "Laser Skin Resurfacing (₹15,000)", "budgetSwap": "Copper Tripeptide + Retinaldehyde Complex (₹1,999)", "saving": "Save 87%"}
        ]

    else:
        # 6. NORMAL / BALANCED COMBINATION
        b_cleanser = {"role": "Cleanser", "name": "Gentle Hydrating Cream-to-Foam Cleanser", "brand": "DermBarrier Labs", "cost": 349.0, "lasts": "2.5 months (₹140/mo)"}
        b_treatment = {"role": "Treatment", "name": "Niacinamide 10% + Zinc 1% Sebum Control Serum", "brand": "Clinical Pure", "cost": 449.0, "lasts": "2 months (₹225/mo)"}
        b_moisturizer = {"role": "Moisturizer", "name": "Ultra-Lightweight Aqua Cloud Water Gel", "brand": "HydroLuxe", "cost": 399.0, "lasts": "2 months (₹200/mo)"}
        b_sunscreen = {"role": "Sunscreen", "name": "Everyday Matte Mineral Sunscreen SPF 50", "brand": "SunSafe India", "cost": 349.0, "lasts": "1.5 months (₹233/mo)"}
        b_desc = "Essential antioxidant defense and hydration maintenance for resilient barrier equilibrium."
        b_alt = [
            {"highEnd": "Luxury Botanical Rose Hydrosol (₹2,800)", "budgetSwap": "Aqua Cloud Water Gel + Niacinamide (₹399)", "saving": "Save 86%"}
        ]

        m_cleanser = {"role": "Cleanser", "name": "Balancing Amino Acid Foam-to-Gel Cleanser", "brand": "ClarifyBotanics", "cost": 549.0, "lasts": "2 months (₹275/mo)"}
        m_treatment = {"role": "Treatment", "name": "Polyglutamic & 4D Hyaluronic Acid Plumping Serum", "brand": "Clinical Pure", "cost": 599.0, "lasts": "1.5 months (₹399/mo)"}
        m_moisturizer = {"role": "Moisturizer", "name": "Barrier Restore Multi-Ceramide Lipid Complex", "brand": "DermBarrier Labs", "cost": 699.0, "lasts": "1.5 months (₹466/mo)"}
        m_sunscreen = {"role": "Sunscreen", "name": "Invisible Mineral Fluid SPF 50+ PA++++", "brand": "SolarShield Clinical", "cost": 749.0, "lasts": "1.5 months (₹499/mo)"}
        m_desc = "Preventative cosmeceutical protection neutralizing environmental oxidative stressors."
        m_alt = [
            {"highEnd": "Luxury Anti-Pollution Essence (₹3,600)", "budgetSwap": "4D Hyaluronic + Ceramide Complex (₹599)", "saving": "Save 83%"}
        ]

        p_cleanser = {"role": "Cleanser", "name": "Squalane & Amino Acid Gentle Cleansing Oil", "brand": "Chronos Bioceuticals", "cost": 1099.0, "lasts": "2 months (₹550/mo)"}
        p_treatment = {"role": "Treatment", "name": "Encapsulated Retinaldehyde 0.05% Cellular Serum", "brand": "Chronos Bioceuticals", "cost": 1999.0, "lasts": "3 months (₹666/mo)"}
        p_antioxidant = {"role": "Antioxidant", "name": "15% Pure Vitamin C + E Ferulic Acid Antioxidant Elixir", "brand": "Aesthetic Science Lab", "cost": 1799.0, "lasts": "2 months (₹900/mo)"}
        p_moisturizer = {"role": "Moisturizer", "name": "Bio-Identical Ceramide Cellular Matrix Cream", "brand": "Chronos", "cost": 1999.0, "lasts": "2.5 months (₹800/mo)"}
        p_desc = "Cellular rejuvenation protocol supporting collagen architecture and long-term barrier longevity."
        p_alt = [
            {"highEnd": "Gold-Infused Spa Treatment (₹7,500)", "budgetSwap": "Vitamin C 15% + Cellular Ceramide Matrix (₹1,799)", "saving": "Save 76%"}
        ]

    def parse_monthly_sum(products):
        total = 0.0
        for p in products:
            lasts = p.get("lasts", "")
            match = re.search(r"₹([0-9,\.]+)/mo", lasts)
            if match:
                total += float(match.group(1).replace(",", ""))
        return round(total, 0)

    b_prods = [b_cleanser, b_treatment, b_moisturizer, b_sunscreen]
    m_prods = [m_cleanser, m_treatment, m_moisturizer, m_sunscreen]
    p_prods = [p_cleanser, p_treatment, p_antioxidant, p_moisturizer]

    b_est = parse_monthly_sum(b_prods) or 798.0
    m_est = parse_monthly_sum(m_prods) or 1639.0
    p_est = parse_monthly_sum(p_prods) or 2916.0

    return {
        "Budget": {
            "tier_name": "Budget",
            "label": "Budget Friendly",
            "range": "₹500 – ₹1,000 / month",
            "currency": "INR",
            "estTotal": b_est,
            "description": b_desc,
            "products": b_prods,
            "alternatives": b_alt,
            "price_disclaimer": "Estimated Indian-market prices in INR (₹); actual retail prices may vary."
        },
        "Moderate": {
            "tier_name": "Moderate",
            "label": "Moderate",
            "range": "₹1,000 – ₹2,000 / month",
            "currency": "INR",
            "estTotal": m_est,
            "description": m_desc,
            "products": m_prods,
            "alternatives": m_alt,
            "price_disclaimer": "Estimated Indian-market prices in INR (₹); actual retail prices may vary."
        },
        "Premium": {
            "tier_name": "Premium",
            "label": "Premium",
            "range": "₹2,000 – ₹4,000 / month",
            "currency": "INR",
            "estTotal": p_est,
            "description": p_desc,
            "products": p_prods,
            "alternatives": p_alt,
            "price_disclaimer": "Estimated Indian-market prices in INR (₹); actual retail prices may vary."
        }
    }

def get_recommended_products_for_analysis(
    db: Session,
    skin_type: str,
    concerns: List[str],
    allergies: List[str],
    budget_tier: str = "Moderate",
    condition: Optional[str] = None,
    limit: int = 4
):
    all_prods = db.query(Product).all()
    ranked = []
    for p in all_prods:
        score = compute_product_suitability(
            product=p,
            skin_type=skin_type,
            concerns=concerns,
            allergies=allergies,
            budget_tier=budget_tier,
            condition=condition
        )
        ranked.append({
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
            "key_ingredients": json.loads(p.key_ingredients) if p.key_ingredients else [],
            "suitable_skin_types": json.loads(p.suitable_skin_types) if p.suitable_skin_types else [],
            "target_concerns": json.loads(p.target_concerns) if p.target_concerns else [],
            "suitability_score": score
        })
    ranked.sort(key=lambda x: x["suitability_score"], reverse=True)

    # Enforce category diversity: pick at most one per primary category to assemble a complete regimen
    # e.g., Cleanser, Treatment/Serum, Moisturizer, Sunscreen
    selected = []
    seen_categories = set()
    for item in ranked:
        cat = item["category"]
        if cat not in seen_categories:
            selected.append(item)
            seen_categories.add(cat)
        if len(selected) >= limit:
            break

    # If not enough unique categories, backfill with remaining highest scored
    if len(selected) < limit:
        for item in ranked:
            if item not in selected:
                selected.append(item)
            if len(selected) >= limit:
                break

    return selected

@router.post("/skin/analyze")
async def analyze_skin(
    image: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # 1. Validate file extension
    ext = os.path.splitext(image.filename)[1].lower()
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Unsupported image format: '{ext}'. Allowed formats: JPG, JPEG, PNG, WEBP."
        )

    # 2. Read bytes
    image_bytes = await image.read()
    if len(image_bytes) == 0:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Uploaded image is empty.")
    if len(image_bytes) > 15 * 1024 * 1024:  # 15MB limit
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Image exceeds maximum size of 15MB.")

    # 3. Save uploaded file to disk
    unique_filename = f"skin_{current_user.id}_{uuid.uuid4().hex[:8]}{ext}"
    file_path = os.path.join(settings.UPLOAD_DIR, unique_filename)
    with open(file_path, "wb") as f:
        f.write(image_bytes)

    # 4. Fetch user's background context
    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    user_concerns = json.loads(sp.concerns) if (sp and sp.concerns) else []
    user_skin_type = sp.skin_type if sp else "Combination"

    lifestyle = db.query(LifestyleRecord).filter(LifestyleRecord.user_id == current_user.id).order_by(LifestyleRecord.id.desc()).first()
    sleep = db.query(SleepRecord).filter(SleepRecord.user_id == current_user.id).order_by(SleepRecord.id.desc()).first()
    hydration = db.query(HydrationRecord).filter(HydrationRecord.user_id == current_user.id).order_by(HydrationRecord.id.desc()).first()

    lifestyle_data = {
        "exercise_frequency": lifestyle.exercise_frequency if lifestyle else "Moderate",
        "diet_pattern": lifestyle.diet_pattern if lifestyle else "Balanced",
        "smoking_exposure": lifestyle.smoking_exposure if lifestyle else "None",
        "alcohol_exposure": lifestyle.alcohol_exposure if lifestyle else "None",
        "stress_level": lifestyle.stress_level if lifestyle else "Moderate"
    }
    sleep_data = {
        "average_sleep_hours": sleep.average_sleep_hours if sleep else 7.5,
        "sleep_quality": sleep.sleep_quality if sleep else "Good",
        "sleep_consistency": sleep.sleep_consistency if sleep else "Consistent"
    }

    # 5. Run AI Analysis
    result = ai_service.analyze_skin_image(
        image_bytes=image_bytes,
        user_skin_profile={"skin_type": user_skin_type, "concerns": user_concerns},
        lifestyle_data=lifestyle_data,
        sleep_data=sleep_data
    )

    # 6. Compute Severity, Routine, Products, 10 Virtual AI Dermatologists & Consensus
    up = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    allergies = json.loads(sp.allergies) if (sp and sp.allergies) else []
    sensitivities = json.loads(sp.sensitivities) if (sp and sp.sensitivities) else []
    budget_tier = up.budget_tier if up else "Moderate"

    concerns_names = [c["concern_name"] for c in result["concerns"]]
    severity_level = determine_severity_level(
        concerns=result["concerns"],
        health_score=result["health_score"],
        image_metrics=result.get("image_metrics"),
    )

    personalized_routine = recommendation_engine.generate_personalized_routine(
        skin_type=result["skin_type"],
        concerns=concerns_names,
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
        condition=result["prediction"],
        image_metrics=result.get("image_metrics")
    )

    recommended_prods = get_recommended_products_for_analysis(
        db=db,
        skin_type=result["skin_type"],
        concerns=concerns_names,
        allergies=allergies,
        budget_tier=budget_tier,
        condition=result["prediction"],
        limit=4
    )

    budget_plan = build_budget_plan(
        skin_type=result["skin_type"],
        condition=result["prediction"],
        concerns=concerns_names,
        image_metrics=result.get("image_metrics")
    )

    virtual_dermatologists = generate_virtual_dermatologist_opinions(
        db=db,
        predicted_condition=result["prediction"],
        confidence=result["confidence"],
        severity_level=severity_level,
        skin_type=result["skin_type"],
        concerns=concerns_names,
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
        image_metrics=result.get("image_metrics"),
    )
    product_consensus = compute_product_consensus(virtual_dermatologists)

    public_image_url = f"/uploads/{unique_filename}"

    # Check user's previous assessment for before/after continuity
    prev_assessment = db.query(SkinAssessment).filter(
        SkinAssessment.user_id == current_user.id
    ).order_by(SkinAssessment.created_at.desc()).first()
    prev_image_url = None
    if prev_assessment:
        if prev_assessment.image_url:
            prev_image_url = prev_assessment.image_url
        elif prev_assessment.image_id:
            prev_img = db.query(SkinImage).filter(SkinImage.id == prev_assessment.image_id).first()
            if prev_img and prev_img.file_path:
                prev_image_url = f"/uploads/{os.path.basename(prev_img.file_path.replace(chr(92), '/'))}"

    # 7. Save Permanent DB Records
    skin_image_rec = SkinImage(
        user_id=current_user.id,
        file_path=file_path,
        original_filename=image.filename,
        image_type="ANALYSIS"
    )
    db.add(skin_image_rec)
    db.commit()
    db.refresh(skin_image_rec)

    ai_pred_rec = AIPrediction(
        image_id=skin_image_rec.id,
        predicted_condition=result["prediction"],
        confidence=result["confidence"],
        top_predictions=json.dumps(result["top_predictions"]),
        gradcam_base64=result["gradcam_base64"],
        is_development_mode=("pending" in result["model_status"].lower()),
        inference_time_ms=result["inference_time_ms"]
    )
    db.add(ai_pred_rec)
    db.commit()
    db.refresh(ai_pred_rec)

    assessment_rec = SkinAssessment(
        user_id=current_user.id,
        image_id=skin_image_rec.id,
        prediction_id=ai_pred_rec.id,
        overall_health_score=result["health_score"],
        score_breakdown=json.dumps(result["score_breakdown"]),
        detected_skin_type=result["skin_type"],
        predicted_condition=result["prediction"],
        confidence=result["confidence"],
        severity_level=severity_level,
        image_url=public_image_url,
        primary_concerns=json.dumps([c["concern_name"] for c in result["concerns"][:2]]),
        secondary_concerns=json.dumps([c["concern_name"] for c in result["concerns"][2:]]),
        environmental_factors=json.dumps({"analysis_date": date.today().isoformat()}),
        lifestyle_factors=json.dumps(lifestyle_data),
        recommendations_summary="; ".join(result["recommendations"]),
        recommended_products_json=json.dumps(recommended_prods),
        routine_json=json.dumps(personalized_routine),
        review_required=False
    )
    db.add(assessment_rec)
    db.commit()
    db.refresh(assessment_rec)

    for c in result["concerns"]:
        db.add(UserConcern(
            assessment_id=assessment_rec.id,
            concern_name=c["concern_name"],
            severity=c["severity"],
            confidence=c["confidence"]
        ))

    for p in recommended_prods:
        db.add(ProductRecommendation(
            user_id=current_user.id,
            product_id=p["id"],
            assessment_id=assessment_rec.id,
            suitability_score=p.get("suitability_score", 85.0),
            reason=f"Recommended for {result['prediction']} ({result['skin_type']} skin)",
            match_tags=json.dumps([result["skin_type"], result["prediction"]])
        ))

    db.add(ProgressRecord(
        user_id=current_user.id,
        assessment_id=assessment_rec.id,
        recorded_date=date.today(),
        skin_health_score=result["health_score"],
        routine_adherence_pct=result["score_breakdown"].get("routine_consistency", {}).get("score", 85.0),
        hydration_liters=hydration.daily_water_intake_liters if hydration else 2.2,
        sleep_hours=sleep.average_sleep_hours if sleep else 7.5,
        concern_severity=severity_level,
        concern_tag=result["prediction"],
        notes=f"AI Skin Scan: {result['prediction']} ({int(round(result['confidence'] * 100))}% confidence, {severity_level} severity).",
        before_image_path=prev_image_url,
        after_image_path=public_image_url,
    ))
    db.commit()

    save_virtual_dermatologist_opinions(
        db=db,
        assessment_id=assessment_rec.id,
        user_id=current_user.id,
        opinions=virtual_dermatologists,
    )

    return {
        "success": True,
        "assessment_id": assessment_rec.id,
        "created_at": assessment_rec.created_at,
        "image_url": public_image_url,
        "prediction": result["prediction"],
        "confidence": result["confidence"],
        "severity_level": severity_level,
        "top_predictions": result["top_predictions"],
        "skin_type": result["skin_type"],
        "skin_type_scores": result.get("skin_type_scores", {}),
        "available_skin_types": ["Combination", "Oily", "Dry", "Sensitive", "Normal"],
        "concerns": result["concerns"],
        "health_score": result["health_score"],
        "score_breakdown": result["score_breakdown"],
        "gradcam_url": None,
        "gradcam_base64": result["gradcam_base64"],
        "recommendations": result["recommendations"],
        "model_status": result["model_status"],
        "disclaimer": result["disclaimer"],
        "personalized_routine": personalized_routine,
        "recommended_products": recommended_prods,
        "budget_plan": budget_plan,
        "budget_tier": budget_tier,
        "image_metrics": result.get("image_metrics"),
        "virtual_dermatologists": virtual_dermatologists,
        "product_consensus": product_consensus,
    }

@router.post("/skin/simulate")
def simulate_skin_analysis(
    req: SimulateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Simulates / explores AI skin diagnosis across different skin types.
    Recalculates skin score, personalized routine, recommended products, and budget plan in real time.
    """
    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    up = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    allergies = json.loads(sp.allergies) if (sp and sp.allergies) else []
    sensitivities = json.loads(sp.sensitivities) if (sp and sp.sensitivities) else []
    budget_tier = req.budget_tier or (up.budget_tier if up else "Moderate")

    lifestyle = db.query(LifestyleRecord).filter(LifestyleRecord.user_id == current_user.id).order_by(LifestyleRecord.id.desc()).first()
    sleep = db.query(SleepRecord).filter(SleepRecord.user_id == current_user.id).order_by(SleepRecord.id.desc()).first()

    lifestyle_data = {
        "exercise_frequency": lifestyle.exercise_frequency if lifestyle else "Moderate",
        "diet_pattern": lifestyle.diet_pattern if lifestyle else "Balanced",
        "smoking_exposure": lifestyle.smoking_exposure if lifestyle else "None",
        "alcohol_exposure": lifestyle.alcohol_exposure if lifestyle else "None",
        "stress_level": lifestyle.stress_level if lifestyle else "Moderate"
    }
    sleep_data = {
        "average_sleep_hours": sleep.average_sleep_hours if sleep else 7.5,
        "sleep_quality": sleep.sleep_quality if sleep else "Good",
        "sleep_consistency": sleep.sleep_consistency if sleep else "Consistent"
    }

    # 1. Retrieve profile details for the selected skin type as baseline
    profile = ai_service.get_skin_profile_for_type(req.skin_type)

    # 2. Determine target diagnosed condition
    condition = req.condition or profile["primary_condition"]

    # 3. Derive optical metrics (or use custom/provided)
    if req.image_metrics:
        sim_metrics = req.image_metrics
    else:
        sim_metrics = {
            "erythema_score": 0.55 if (req.skin_type == "Sensitive" or "Erythema" in condition or "Rosacea" in condition) else (0.18 if req.skin_type == "Normal" else 0.30),
            "texture_roughness": 0.52 if ("Texture" in condition or req.skin_type == "Oily") else (0.14 if req.skin_type == "Normal" else 0.28),
            "pigment_variance": 0.45 if "Hyperpigmentation" in condition else (0.16 if req.skin_type == "Normal" else 0.32),
            "shine_index": 0.65 if ("Sebaceous" in condition or req.skin_type == "Oily") else (0.12 if (req.skin_type == "Dry" or "Xerosis" in condition) else 0.34),
            "blemish_density": 0.42 if "Acne" in condition else 0.14,
            "flakiness_index": 0.44 if ("Xerosis" in condition or req.skin_type == "Dry") else 0.12,
            "clarity_score": 0.88 if (req.skin_type == "Normal" or condition == "Normal Healthy Skin") else 0.68
        }

    # 4. Determine confidence percentage dynamically
    if req.confidence is not None:
        confidence = round(max(0.50, min(0.99, float(req.confidence))), 2)
    else:
        matched_pred = next((p["confidence"] for p in profile.get("top_predictions", []) if p["condition"] == condition), None)
        if matched_pred is not None:
            confidence = matched_pred
        elif "Acne" in condition:
            confidence = 0.88
        elif "Erythema" in condition:
            confidence = 0.90
        elif "Hyperpigmentation" in condition:
            confidence = 0.86
        elif "Xerosis" in condition:
            confidence = 0.92
        elif "Sebaceous" in condition:
            confidence = 0.91
        elif "Texture" in condition:
            confidence = 0.87
        elif condition == "Normal Healthy Skin":
            confidence = 0.95
        else:
            confidence = profile.get("confidence", 0.88)

    # 5. Determine concerns list (supports custom/edited characteristics)
    if req.concerns and len(req.concerns) > 0:
        concerns_list = req.concerns
    elif condition == profile["primary_condition"]:
        concerns_list = profile["concerns"]
    else:
        concerns_list = ai_service.generate_image_concerns(condition, req.skin_type, sim_metrics)

    # 6. Calculate 5-Factor Score
    score_res = calculate_skin_health_score(
        concerns=concerns_list,
        skin_type=req.skin_type,
        lifestyle=lifestyle_data,
        sleep=sleep_data,
        hydration_liters=2.2,
        routine_adherence_pct=85.0,
        image_metrics=sim_metrics
    )

    concerns_names = [c["concern_name"] for c in concerns_list]

    # 7. Determine clinical recommendations (supports custom/edited recommendations)
    if req.recommendations and len(req.recommendations) > 0:
        recommendations = req.recommendations
    elif condition == profile["primary_condition"]:
        recommendations = profile["recommendations"]
    else:
        recommendations = ai_service.generate_clinical_recommendations(
            primary_condition=condition,
            concerns=concerns_list,
            metrics=sim_metrics,
            skin_type=req.skin_type
        )

    personalized_routine = recommendation_engine.generate_personalized_routine(
        skin_type=req.skin_type,
        concerns=concerns_names,
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
        condition=condition,
        image_metrics=sim_metrics
    )

    recommended_prods = get_recommended_products_for_analysis(
        db=db,
        skin_type=req.skin_type,
        concerns=concerns_names,
        allergies=allergies,
        budget_tier=budget_tier,
        condition=condition,
        limit=4
    )

    budget_plan = build_budget_plan(
        skin_type=req.skin_type,
        condition=condition,
        concerns=concerns_names,
        image_metrics=sim_metrics
    )

    sim_st = (req.skin_type or "Combination").capitalize()
    if sim_st == "Oily":
        sim_scores = {"Combination": 65.0, "Oily": 92.5, "Dry": 21.0, "Sensitive": 32.5, "Normal": 44.0}
    elif sim_st == "Dry":
        sim_scores = {"Combination": 34.0, "Oily": 18.5, "Dry": 89.5, "Sensitive": 38.0, "Normal": 62.0}
    elif sim_st == "Sensitive":
        sim_scores = {"Combination": 36.0, "Oily": 28.0, "Dry": 58.5, "Sensitive": 93.0, "Normal": 35.0}
    elif sim_st == "Normal":
        sim_scores = {"Combination": 42.0, "Oily": 35.0, "Dry": 52.0, "Sensitive": 18.5, "Normal": 94.5}
    else:  # Combination
        sim_scores = {"Combination": 88.0, "Oily": 68.5, "Dry": 38.0, "Sensitive": 34.0, "Normal": 65.0}

    # Top condition predictions list
    all_candidate_conditions = [
        condition,
        "Sebaceous Hyperactivity (Oily / Congested)",
        "Acne Vulgaris & Inflammation",
        "Erythema & Rosacea Redness",
        "Cutaneous Xerosis (Dry Skin Barrier)",
        "Uneven Texture & Dyschromia",
        "Post-Inflammatory Hyperpigmentation & Dark Spots",
        "Normal Healthy Skin"
    ]
    seen = set()
    top_predictions = []
    top_predictions.append({"condition": condition, "confidence": round(confidence, 2)})
    seen.add(condition)

    for c_item in profile.get("top_predictions", []):
        if c_item["condition"] not in seen:
            top_predictions.append(c_item)
            seen.add(c_item["condition"])

    for cond_name in all_candidate_conditions:
        if cond_name not in seen:
            c_conf = round(max(0.40, confidence - 0.08 * len(top_predictions)), 2)
            top_predictions.append({"condition": cond_name, "confidence": c_conf})
            seen.add(cond_name)
        if len(top_predictions) >= 5:
            break

    sim_severity = determine_severity_level(
        concerns=concerns_list,
        health_score=score_res["overall_score"],
        image_metrics=sim_metrics,
    )
    virtual_dermatologists = generate_virtual_dermatologist_opinions(
        db=db,
        predicted_condition=condition,
        confidence=confidence,
        severity_level=sim_severity,
        skin_type=req.skin_type,
        concerns=concerns_names,
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
        image_metrics=sim_metrics,
    )
    product_consensus = compute_product_consensus(virtual_dermatologists)

    return {
        "success": True,
        "prediction": condition,
        "confidence": confidence,
        "severity_level": sim_severity,
        "top_predictions": top_predictions,
        "skin_type": req.skin_type,
        "skin_type_scores": sim_scores,
        "available_skin_types": ["Combination", "Oily", "Dry", "Sensitive", "Normal"],
        "concerns": concerns_list,
        "health_score": score_res["overall_score"],
        "score_breakdown": score_res["breakdown"],
        "gradcam_url": None,
        "gradcam_base64": None,
        "recommendations": recommendations,
        "model_status": "Interactive Skin Intelligence Engine",
        "disclaimer": "This assessment is for educational and skincare planning purposes and is NOT a medical diagnosis.",
        "personalized_routine": personalized_routine,
        "recommended_products": recommended_prods,
        "budget_plan": budget_plan,
        "budget_tier": budget_tier,
        "image_metrics": sim_metrics,
        "virtual_dermatologists": virtual_dermatologists,
        "product_consensus": product_consensus,
    }


def _resolve_assessment_image_url(db: Session, a: SkinAssessment) -> Optional[str]:
    if a.image_url:
        return a.image_url
    if a.image_id:
        img = db.query(SkinImage).filter(SkinImage.id == a.image_id).first()
        if img and img.file_path:
            fname = os.path.basename(img.file_path.replace("\\", "/"))
            return f"/uploads/{fname}"
    return None


@router.get("/skin/virtual-dermatologists")
def list_virtual_dermatologists():
    """Returns all 10 virtual AI dermatologist profiles metadata."""
    return {
        "total": len(VIRTUAL_DERMATOLOGIST_PROFILES),
        "profiles": [
            {
                "id": p["id"],
                "name": p["name"],
                "credentials": p["credentials"],
                "specialization": p["specialization"],
                "approach": p["approach"],
                "avatar_url": p["avatar_url"],
                "preferred_categories": p["preferred_categories"],
            }
            for p in VIRTUAL_DERMATOLOGIST_PROFILES
        ],
        "disclaimer": "All 10 profiles are AI-generated virtual dermatologist personas for educational skincare planning — not real medical consultations.",
    }


@router.get("/skin/latest-analytics")
def get_latest_skin_analytics(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Returns the logged-in user's latest assessment with all 10 virtual dermatologist opinions & product consensus."""
    latest = db.query(SkinAssessment).filter(
        SkinAssessment.user_id == current_user.id
    ).order_by(SkinAssessment.created_at.desc(), SkinAssessment.id.desc()).first()

    if not latest:
        return {
            "has_assessment": False,
            "assessment": None,
            "virtual_dermatologists": [],
            "product_consensus": None,
            "virtual_dermatologist_profiles": [
                {
                    "id": p["id"],
                    "name": p["name"],
                    "credentials": p["credentials"],
                    "specialization": p["specialization"],
                    "approach": p["approach"],
                    "avatar_url": p["avatar_url"],
                }
                for p in VIRTUAL_DERMATOLOGIST_PROFILES
            ],
        }

    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    up = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    allergies = json.loads(sp.allergies) if (sp and sp.allergies) else []
    sensitivities = json.loads(sp.sensitivities) if (sp and sp.sensitivities) else []
    budget_tier = up.budget_tier if up else "Moderate"

    opinions = load_or_backfill_opinions_for_assessment(
        db=db,
        assessment=latest,
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
    )
    consensus = compute_product_consensus(opinions)
    pred = db.query(AIPrediction).filter(AIPrediction.id == latest.prediction_id).first() if latest.prediction_id else None

    return {
        "has_assessment": True,
        "assessment": {
            "id": latest.id,
            "created_at": latest.created_at,
            "image_url": _resolve_assessment_image_url(db, latest),
            "predicted_condition": latest.predicted_condition or (pred.predicted_condition if pred else "Balanced Skin Maintenance"),
            "confidence": latest.confidence if latest.confidence is not None else (pred.confidence if pred else 0.85),
            "severity_level": latest.severity_level or "Moderate",
            "detected_skin_type": latest.detected_skin_type,
            "overall_health_score": latest.overall_health_score,
        },
        "virtual_dermatologists": opinions,
        "product_consensus": consensus,
        "budget_tier": budget_tier,
    }


@router.get("/skin/assessments")
def list_assessments(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    assessments = db.query(SkinAssessment).filter(
        SkinAssessment.user_id == current_user.id
    ).order_by(SkinAssessment.created_at.desc(), SkinAssessment.id.desc()).all()
    results = []
    for a in assessments:
        pred = db.query(AIPrediction).filter(AIPrediction.id == a.prediction_id).first() if a.prediction_id else None
        results.append({
            "id": a.id,
            "user_id": a.user_id,
            "overall_health_score": a.overall_health_score,
            "detected_skin_type": a.detected_skin_type,
            "predicted_condition": a.predicted_condition or (pred.predicted_condition if pred else "General Skin Assessment"),
            "confidence": a.confidence if a.confidence is not None else (pred.confidence if pred else 0.85),
            "severity_level": a.severity_level or "Moderate",
            "image_url": _resolve_assessment_image_url(db, a),
            "primary_concerns": json.loads(a.primary_concerns) if a.primary_concerns else [],
            "secondary_concerns": json.loads(a.secondary_concerns) if a.secondary_concerns else [],
            "score_breakdown": json.loads(a.score_breakdown) if a.score_breakdown else {},
            "created_at": a.created_at,
            "review_required": a.review_required,
            "dermatologist_notes": a.dermatologist_notes
        })
    return results


@router.get("/skin/assessments/{assessment_id}")
def get_assessment(assessment_id: int, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    a = db.query(SkinAssessment).filter(SkinAssessment.id == assessment_id).first()
    if not a:
        raise HTTPException(status_code=404, detail="Assessment not found")
    if a.user_id != current_user.id and current_user.role_name not in ["CONSULTANT", "DERMATOLOGIST", "ADMIN"]:
        raise HTTPException(status_code=403, detail="Not authorized to view this assessment")

    pred = db.query(AIPrediction).filter(AIPrediction.id == a.prediction_id).first() if a.prediction_id else None
    concerns = db.query(UserConcern).filter(UserConcern.assessment_id == a.id).all()

    sp = db.query(SkinProfile).filter(SkinProfile.user_id == a.user_id).first()
    up = db.query(UserProfile).filter(UserProfile.user_id == a.user_id).first()
    allergies = json.loads(sp.allergies) if (sp and sp.allergies) else []
    sensitivities = json.loads(sp.sensitivities) if (sp and sp.sensitivities) else []
    budget_tier = up.budget_tier if up else "Moderate"

    opinions = load_or_backfill_opinions_for_assessment(
        db=db,
        assessment=a,
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
    )
    consensus = compute_product_consensus(opinions)

    recommended_products = json.loads(a.recommended_products_json) if a.recommended_products_json else (
        consensus["products"][:4] if consensus and consensus.get("products") else []
    )
    routine = json.loads(a.routine_json) if a.routine_json else recommendation_engine.generate_personalized_routine(
        skin_type=a.detected_skin_type or "Combination",
        concerns=json.loads(a.primary_concerns or "[]"),
        allergies=allergies,
        sensitivities=sensitivities,
        budget_tier=budget_tier,
        condition=a.predicted_condition or (pred.predicted_condition if pred else None),
    )

    return {
        "id": a.id,
        "user_id": a.user_id,
        "overall_health_score": a.overall_health_score,
        "score_breakdown": json.loads(a.score_breakdown) if a.score_breakdown else {},
        "detected_skin_type": a.detected_skin_type,
        "prediction": a.predicted_condition or (pred.predicted_condition if pred else "General Skin Condition"),
        "confidence": a.confidence if a.confidence is not None else (pred.confidence if pred else 0.85),
        "severity_level": a.severity_level or "Moderate",
        "image_url": _resolve_assessment_image_url(db, a),
        "top_predictions": json.loads(pred.top_predictions) if (pred and pred.top_predictions) else [],
        "gradcam_base64": pred.gradcam_base64 if pred else None,
        "concerns": [{"name": c.concern_name, "severity": c.severity, "confidence": c.confidence} for c in concerns],
        "recommendations": a.recommendations_summary.split("; ") if a.recommendations_summary else [],
        "recommended_products": recommended_products,
        "personalized_routine": routine,
        "virtual_dermatologists": opinions,
        "product_consensus": consensus,
        "created_at": a.created_at,
        "review_required": a.review_required,
        "dermatologist_notes": a.dermatologist_notes
    }

@router.get("/skin-score")
def get_skin_score(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    latest_assessment = db.query(SkinAssessment).filter(SkinAssessment.user_id == current_user.id).order_by(SkinAssessment.created_at.desc()).first()
    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    lifestyle = db.query(LifestyleRecord).filter(LifestyleRecord.user_id == current_user.id).order_by(LifestyleRecord.id.desc()).first()
    sleep = db.query(SleepRecord).filter(SleepRecord.user_id == current_user.id).order_by(SleepRecord.id.desc()).first()
    hydration = db.query(HydrationRecord).filter(HydrationRecord.user_id == current_user.id).order_by(HydrationRecord.id.desc()).first()

    lifestyle_data = {
        "exercise_frequency": lifestyle.exercise_frequency if lifestyle else "Moderate",
        "diet_pattern": lifestyle.diet_pattern if lifestyle else "Balanced",
        "smoking_exposure": lifestyle.smoking_exposure if lifestyle else "None",
        "alcohol_exposure": lifestyle.alcohol_exposure if lifestyle else "None",
        "stress_level": lifestyle.stress_level if lifestyle else "Moderate"
    }
    sleep_data = {
        "average_sleep_hours": sleep.average_sleep_hours if sleep else 7.5,
        "sleep_quality": sleep.sleep_quality if sleep else "Good",
        "sleep_consistency": sleep.sleep_consistency if sleep else "Consistent"
    }

    if latest_assessment and latest_assessment.score_breakdown:
        breakdown = json.loads(latest_assessment.score_breakdown)
        overall = latest_assessment.overall_health_score
    else:
        score_res = calculate_skin_health_score(
            skin_type=sp.skin_type if sp else "Normal",
            lifestyle=lifestyle_data,
            sleep=sleep_data,
            hydration_liters=hydration.daily_water_intake_liters if hydration else 2.2,
            routine_adherence_pct=85.0
        )
        overall = score_res["overall_score"]
        breakdown = score_res["breakdown"]

    return {
        "overall_health_score": overall,
        "breakdown": breakdown,
        "skin_type": sp.skin_type if sp else "Combination",
        "main_concern": "Barrier Protection & Hydration",
        "water_intake_liters": hydration.daily_water_intake_liters if hydration else 2.2,
        "sleep_score": breakdown.get("sleep_quality", {}).get("score", 80.0),
        "routine_consistency_score": breakdown.get("routine_consistency", {}).get("score", 85.0)
    }
