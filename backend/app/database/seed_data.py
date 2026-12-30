import json
from datetime import datetime, date, timedelta
from app.config import settings
from app.auth.security import hash_password
from app.models.user import Role, User, ConsultantClient, DermatologistPatient
from app.models.skin import UserProfile, SkinProfile, SkinConcern, SkinAssessment, UserConcern
from app.models.lifestyle import LifestyleRecord, SleepRecord, HydrationRecord, EnvironmentRecord
from app.models.routine import Routine, RoutineStep, RoutineCompletion
from app.models.product import Ingredient, IngredientInteraction, Product
from app.models.progress import ProgressRecord, Notification

def seed_database(db):
    # Check if already seeded
    if db.query(Role).first():
        return

    print("[Seed] Seeding database with roles, users, ingredients, products, and sample tracking...")

    # 1. Roles
    roles = {
        "USER": Role(name="USER", description="Standard skincare wellness user"),
        "CONSULTANT": Role(name="CONSULTANT", description="Certified skincare consultant / esthetician"),
        "DERMATOLOGIST": Role(name="DERMATOLOGIST", description="Board-certified dermatologist with clinical review authority"),
        "ADMIN": Role(name="ADMIN", description="System and catalog administrator")
    }
    for r in roles.values():
        db.add(r)
    db.commit()

    # 2. Primary Role Accounts (passwords loaded from environment, hashed with bcrypt)
    import secrets
    def _pwd(val: str) -> str:
        return hash_password(val if val else secrets.token_urlsafe(18))

    user_demo = User(
        username="Elena",
        full_name="Elena",
        email="user@skincare.ai",
        hashed_password=_pwd(settings.ELENA_PASSWORD),
        role_name="USER",
        role_id=roles["USER"].id,
        age_group="25-34",
        gender="Female",
        is_active=True
    )
    consultant_demo = User(
        username="Dr. Sophia",
        full_name="Dr. Sophia",
        email="consultant@skincare.ai",
        hashed_password=_pwd(settings.SOPHIA_PASSWORD),
        role_name="CONSULTANT",
        role_id=roles["CONSULTANT"].id,
        age_group="35-44",
        gender="Female",
        is_active=True
    )
    derm_demo = User(
        username="Dr. Marcus",
        full_name="Dr. Marcus",
        email="dermatologist@skincare.ai",
        hashed_password=_pwd(settings.MARCUS_PASSWORD),
        role_name="DERMATOLOGIST",
        role_id=roles["DERMATOLOGIST"].id,
        age_group="45-54",
        gender="Male",
        is_active=True
    )
    admin_demo = User(
        username="Sarah",
        full_name="Sarah",
        email="admin@skincare.ai",
        hashed_password=_pwd(settings.SARAH_PASSWORD),
        role_name="ADMIN",
        role_id=roles["ADMIN"].id,
        age_group="25-34",
        gender="Female",
        is_active=True
    )
    db.add_all([user_demo, consultant_demo, derm_demo, admin_demo])
    db.commit()

    # User Profiles
    user_prof = UserProfile(
        user_id=user_demo.id,
        budget_tier="Moderate",
        monthly_budget=1500.0,
        country="India",
        city="Bengaluru",
        onboarding_completed=True
    )
    skin_prof = SkinProfile(
        user_id=user_demo.id,
        skin_type="Combination",
        allergies=json.dumps(["Fragrance", "Essential Oils"]),
        sensitivities=json.dumps(["High-strength Glycolic Acid"]),
        concerns=json.dumps(["Acne", "Dark Spots", "Uneven Skin Tone"]),
        goals=json.dumps(["Acne care", "Hydration", "Brightness"]),
        current_products="Gentle gel cleanser, hydrating serum, SPF 50",
        sun_reaction="Tans easily with occasional burn"
    )
    db.add_all([user_prof, skin_prof])

    # Consultant and Derm links
    db.add(ConsultantClient(
        consultant_id=consultant_demo.id,
        client_id=user_demo.id,
        notes="Elena is targeting T-zone microcomedones and post-acne erythema. Recommended mild BHA and barrier ceramides.",
        status="ACTIVE"
    ))
    db.add(DermatologistPatient(
        dermatologist_id=derm_demo.id,
        patient_id=user_demo.id,
        clinical_notes="Patient presented with mild comedonal acne and post-inflammatory pigmentation. Advised continued photoprotection SPF 50+ and topical azelaic acid.",
        review_status="REVIEWED"
    ))
    db.commit()

    # 3. Reference Concerns
    concerns_data = [
        ("Acne", "Blemish and micro-comedone formation from excess sebum and microbial proliferation.", "Low,Moderate,High", "Salicylic acid, benzoyl peroxide, niacinamide", "BHA peel, gentle foam cleansing"),
        ("Hyperpigmentation", "Excess melanin production resulting in darkened facial patches.", "Low,Moderate,High", "Vitamin C, Alpha Arbutin, Azelaic Acid", "Daily photoprotection and tyrosinase inhibitors"),
        ("Dark Spots", "Post-inflammatory macules following blemishes or UV exposure.", "Low,Moderate,High", "Tranexamic Acid, Niacinamide, Licorice Root", "Spot treatment and broad spectrum sunscreen"),
        ("Dry Skin", "Impaired lipid barrier leading to flaking and transepidermal water loss.", "Low,Moderate,High", "Ceramides, Hyaluronic Acid, Squalane", "Occlusive night moisturizers and gentle non-foaming cleansers"),
        ("Oily Skin", "Hyperactive sebaceous gland activity resulting in excess shine.", "Low,Moderate,High", "Zinc PCA, Niacinamide, Kaolin Clay", "Lightweight gel emulsions and oil-free hydrators"),
        ("Sensitive Skin", "Hyper-reactive nerve endings and compromised stratum corneum barrier.", "Low,Moderate,High", "Centella Asiatica, Panthenol, Colloidal Oat", "Hypoallergenic, fragrance-free minimal formulas"),
        ("Wrinkles", "Loss of dermal collagen matrix and cellular elasticity over time.", "Low,Moderate,High", "Retinoids, Peptides, Bakuchiol", "Nighttime retinoid renewal and peptide firming creams"),
        ("Fine Lines", "Dehydration or early photoaging expression lines.", "Low,Moderate,High", "Hyaluronic Acid, Copper Peptides, Squalane", "Humectant layering and barrier locking"),
        ("Redness", "Cutaneous micro-vascular dilation and reactive flushing.", "Low,Moderate,High", "Azelaic Acid, Green Tea, Centella Asiatica", "Calming serums and mineral physical sunscreens"),
        ("Uneven Skin Tone", "Patchy texture and dyschromia across facial zones.", "Low,Moderate,High", "Niacinamide, AHA Lactic Acid, Vitamin C", "Gentle regular cellular turnover and daily SPF")
    ]
    for name, desc, sev, ings, rout in concerns_data:
        db.add(SkinConcern(
            name=name,
            description=desc,
            severity_options=sev,
            recommended_care=rout,
            key_ingredients=ings,
            routine_suggestions=rout
        ))
    db.commit()

    # 4. Ingredients
    ingredients_data = [
        {
            "name": "Niacinamide (Vitamin B3)",
            "inci_name": "Niacinamide",
            "category": "Niacinamide",
            "description": "Multi-functional water-soluble vitamin that restores cellular energy, repairs DNA, and inhibits melanosome transfer.",
            "benefits": json.dumps(["Regulates sebum production", "Reduces pore congestion", "Strengthens lipid barrier", "Evens skin tone"]),
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination", "Sensitive"]),
            "suitable_concerns": json.dumps(["Acne", "Oily Skin", "Dark Spots", "Redness"]),
            "usage": "Apply 3-4 drops morning and/or evening before heavier creams.",
            "frequency": "Daily (AM & PM)",
            "possible_irritation": "Rare, but high concentrations (>10%) can cause temporary flushing in hyper-sensitive skin.",
            "allergy_warning": "Extremely low allergen profile.",
            "beginner_guidance": "Begin with 2% to 5% concentration for optimal barrier support.",
            "comedogenic_rating": 0
        },
        {
            "name": "Hyaluronic Acid",
            "inci_name": "Sodium Hyaluronate",
            "category": "Hyaluronic Acid",
            "description": "Crucial glycosaminoglycan capable of binding up to 1,000 times its molecular weight in water.",
            "benefits": json.dumps(["Deep hydration", "Plumps skin surface", "Enhances elasticity", "Supports wound repair"]),
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination", "Sensitive"]),
            "suitable_concerns": json.dumps(["Dry Skin", "Fine Lines", "Sensitive Skin"]),
            "usage": "Always apply to damp skin, then immediately lock in with an occlusive or emulsion moisturizer.",
            "frequency": "Daily (AM & PM)",
            "possible_irritation": "Extremely well tolerated.",
            "allergy_warning": "Safe for virtually all users.",
            "beginner_guidance": "Use multi-molecular weights for penetration across epidermal strata.",
            "comedogenic_rating": 0
        },
        {
            "name": "Retinol",
            "inci_name": "Retinol",
            "category": "Retinoids",
            "description": "Gold-standard vitamin A derivative that converts to retinoic acid, accelerating cellular regeneration and collagen synthesis.",
            "benefits": json.dumps(["Smooths fine lines and wrinkles", "Accelerates cell turnover", "Fades dark spots", "Clears pores"]),
            "suitable_skin_types": json.dumps(["Normal", "Combination", "Oily"]),
            "suitable_concerns": json.dumps(["Wrinkles", "Fine Lines", "Acne", "Hyperpigmentation"]),
            "usage": "Use a pea-sized amount in evening on completely dry skin. Avoid eye contours.",
            "frequency": "2-3 nights per week, gradually increasing to nightly",
            "possible_irritation": "Retinization phase: transient dryness, peeling, and mild redness.",
            "allergy_warning": "Contraindicated during pregnancy and breastfeeding.",
            "beginner_guidance": "Buffer with a moisturizer sandwich (moisturizer, retinol, moisturizer).",
            "comedogenic_rating": 0
        },
        {
            "name": "Salicylic Acid (BHA)",
            "inci_name": "Salicylic Acid",
            "category": "BHAs",
            "description": "Lipophilic beta-hydroxy acid that penetrates through sebum into deep follicular pores to dissolve dead skin build-up.",
            "benefits": json.dumps(["Dissolves blackheads and sebum", "Reduces inflammatory blemishes", "Soothes redness", "Exfoliates pore walls"]),
            "suitable_skin_types": json.dumps(["Oily", "Combination"]),
            "suitable_concerns": json.dumps(["Acne", "Oily Skin", "Uneven Skin Tone"]),
            "usage": "Apply 2-3 times weekly in the evening after cleansing.",
            "frequency": "2-4 times weekly",
            "possible_irritation": "Excessive dryness if overused.",
            "allergy_warning": "Avoid if allergic to aspirin (acetylsalicylic acid).",
            "beginner_guidance": "Start at 0.5% - 1% before graduating to standard 2% formulations.",
            "comedogenic_rating": 0
        },
        {
            "name": "L-Ascorbic Acid (Vitamin C)",
            "inci_name": "Ascorbic Acid",
            "category": "Vitamin C",
            "description": "Potent water-soluble biological antioxidant that quenches free radicals and neutralizes UV-induced reactive oxygen species.",
            "benefits": json.dumps(["Inhibits tyrosinase for spot fading", "Stimulates collagen I and III", "Shields against environmental pollution"]),
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Combination"]),
            "suitable_concerns": json.dumps(["Dark Spots", "Hyperpigmentation", "Uneven Skin Tone", "Fine Lines"]),
            "usage": "Apply 4-5 drops in morning before SPF.",
            "frequency": "Daily in morning",
            "possible_irritation": "Mild tingling upon initial application due to low pH requirement (<3.5).",
            "allergy_warning": "Low allergenicity, but oxidized (orange/brown) product can cause irritation.",
            "beginner_guidance": "Store in amber or opaque bottles away from sunlight.",
            "comedogenic_rating": 0
        },
        {
            "name": "Ceramide Complex",
            "inci_name": "Ceramide NP, Ceramide AP, Ceramide EOP",
            "category": "Ceramides",
            "description": "Essential waxy lipid molecules that constitute over 50% of the natural intercellular stratum corneum lipid cement.",
            "benefits": json.dumps(["Prevents transepidermal water loss", "Restores compromised skin barrier", "Protects against irritants"]),
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination", "Sensitive"]),
            "suitable_concerns": json.dumps(["Dry Skin", "Sensitive Skin", "Redness"]),
            "usage": "Apply liberally as part of morning and evening moisturizer.",
            "frequency": "Daily (AM & PM)",
            "possible_irritation": "None. Biocompatible with human skin physiology.",
            "allergy_warning": "Zero allergen warnings.",
            "beginner_guidance": "Look for formulations combining ceramides with cholesterol and free fatty acids in 3:1:1 physiological ratio.",
            "comedogenic_rating": 0
        },
        {
            "name": "Centella Asiatica (Cica)",
            "inci_name": "Centella Asiatica Extract",
            "category": "Antioxidants",
            "description": "Traditional medicinal botanical rich in triterpenoid saponins (Madecassoside, Asiaticoside) that dramatically accelerates tissue recovery.",
            "benefits": json.dumps(["Soothes inflammation", "Accelerates micro-wound healing", "Calms reactive erythema", "Hydrates"]),
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination", "Sensitive"]),
            "suitable_concerns": json.dumps(["Sensitive Skin", "Redness", "Acne"]),
            "usage": "Apply day and night as essence or calming cream.",
            "frequency": "Daily",
            "possible_irritation": "Extremely low.",
            "allergy_warning": "Safe for sensitive skin.",
            "beginner_guidance": "Ideal post-procedure or when skin barrier feels compromised.",
            "comedogenic_rating": 0
        },
        {
            "name": "Azelaic Acid",
            "inci_name": "Azelaic Acid",
            "category": "Treatment Products",
            "description": "Naturally occurring dicarboxylic acid with targeted anti-microbial, anti-inflammatory, and selective tyrosinase inhibitory action.",
            "benefits": json.dumps(["Selectively clears hyperactive melanocytes", "Calms rosacea & vascular erythema", "Antibacterial against C. acnes"]),
            "suitable_skin_types": json.dumps(["Normal", "Oily", "Combination", "Sensitive"]),
            "suitable_concerns": json.dumps(["Acne", "Redness", "Dark Spots", "Hyperpigmentation"]),
            "usage": "Apply a thin layer to clean skin 1-2 times daily.",
            "frequency": "Daily (AM or PM)",
            "possible_irritation": "Transient itching or tingling during the first 1-2 weeks of use.",
            "allergy_warning": "Generally very well tolerated.",
            "beginner_guidance": "Start with 10% OTC concentration before seeking prescription 15-20% formulations.",
            "comedogenic_rating": 0
        }
    ]
    for ing in ingredients_data:
        db.add(Ingredient(**ing))
    db.commit()

    # 5. Ingredient Interactions
    interactions = [
        ("Retinol", "Salicylic Acid (BHA)", "CAUTION", "Concurrent use on the same evening may compromise skin barrier and cause erythema or peeling.", "Alternate nights or use BHA in morning (with SPF) and Retinol at night."),
        ("Retinol", "Ceramide Complex", "SYNERGISTIC", "Ceramides replenish intercellular lipids and dramatically mitigate retinoid dryness and irritation.", "Apply ceramides directly after or buffered with retinol."),
        ("Niacinamide (Vitamin B3)", "L-Ascorbic Acid (Vitamin C)", "SYNERGISTIC", "Dual antioxidant protection neutralizing separate free-radical pathways and boosting collagen synthesis.", "Safe to layer; allow 1 minute between applications."),
        ("Salicylic Acid (BHA)", "Ceramide Complex", "SYNERGISTIC", "BHA clears pore canal while ceramides prevent transepidermal water loss.", "Apply BHA first, let absorb, then apply ceramide moisturizer."),
        ("Retinol", "Azelaic Acid", "SYNERGISTIC", "Complementary pathways for clearing acne blemishes and evening tone without excessive peeling when introduced carefully.", "Introduce separately; use Azelaic Acid AM and Retinol PM.")
    ]
    for a, b, itype, desc, guide in interactions:
        db.add(IngredientInteraction(
            ingredient_a_name=a,
            ingredient_b_name=b,
            interaction_type=itype,
            description=desc,
            guidance=guide
        ))
    db.commit()

    # 6. Products across 7 categories (INR Indian-market estimated prices)
    products_data = [
        # Face Wash
        {
            "name": "Gentle Hydrating Cream-to-Foam Cleanser",
            "brand": "DermBarrier Labs",
            "category": "Face Wash",
            "price": 349.00,
            "currency": "INR",
            "rating": 4.8,
            "reviews_count": 340,
            "image_url": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
            "volume_ml": 200,
            "budget_tier": "Budget",
            "suitable_skin_types": json.dumps(["Dry", "Sensitive", "Normal", "Combination"]),
            "target_concerns": json.dumps(["Dry Skin", "Sensitive Skin"]),
            "key_ingredients": json.dumps(["Ceramides", "Hyaluronic Acid", "Amino Acids"]),
            "full_ingredients_list": "Water, Glycerin, Sodium Cocoyl Glycinate, Ceramide NP, Sodium Hyaluronate, Phenoxyethanol",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        {
            "name": "Clarifying Purifying Gel Cleanser with Zinc PCA",
            "brand": "ClarifyBotanics",
            "category": "Face Wash",
            "price": 549.00,
            "currency": "INR",
            "rating": 4.7,
            "reviews_count": 215,
            "image_url": "https://images.unsplash.com/photo-1556228722-d0b503028ddc?w=500&q=80",
            "volume_ml": 150,
            "budget_tier": "Moderate",
            "suitable_skin_types": json.dumps(["Oily", "Combination"]),
            "target_concerns": json.dumps(["Acne", "Oily Skin"]),
            "key_ingredients": json.dumps(["Zinc PCA", "Salicylic Acid (BHA)", "Green Tea"]),
            "full_ingredients_list": "Water, Coco-Betaine, Salicylic Acid, Zinc PCA, Camellia Sinensis Leaf Extract",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        # Toner
        {
            "name": "Centella Asiatica Calming Relief Toner",
            "brand": "K-Pharma Botanics",
            "category": "Toner",
            "price": 649.00,
            "currency": "INR",
            "rating": 4.9,
            "reviews_count": 480,
            "image_url": "https://images.unsplash.com/photo-1608248597359-214b7e8006e8?w=500&q=80",
            "volume_ml": 180,
            "budget_tier": "Moderate",
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination", "Sensitive"]),
            "target_concerns": json.dumps(["Redness", "Sensitive Skin"]),
            "key_ingredients": json.dumps(["Centella Asiatica (Cica)", "Panthenol", "Madecassoside"]),
            "full_ingredients_list": "Centella Asiatica Extract 84%, Butylene Glycol, Panthenol, Dipropylene Glycol",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        {
            "name": "Rosewater & Niacinamide Balancing Mist Toner",
            "brand": "DermaVeda India",
            "category": "Toner",
            "price": 299.00,
            "currency": "INR",
            "rating": 4.6,
            "reviews_count": 320,
            "image_url": "https://images.unsplash.com/photo-1608248597359-214b7e8006e8?w=500&q=80",
            "volume_ml": 150,
            "budget_tier": "Budget",
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination", "Sensitive"]),
            "target_concerns": json.dumps(["Redness", "Oily Skin", "Dry Skin"]),
            "key_ingredients": json.dumps(["Niacinamide (Vitamin B3)", "Panthenol", "Glycerin"]),
            "full_ingredients_list": "Aqua, Glycerin, Niacinamide, Panthenol, Allantoin, Phenoxyethanol",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        # Serum
        {
            "name": "Niacinamide 10% + Zinc 1% Sebum Control Serum",
            "brand": "Clinical Pure",
            "category": "Serum",
            "price": 449.00,
            "currency": "INR",
            "rating": 4.6,
            "reviews_count": 890,
            "image_url": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
            "volume_ml": 30,
            "budget_tier": "Budget",
            "suitable_skin_types": json.dumps(["Oily", "Combination", "Normal"]),
            "target_concerns": json.dumps(["Acne", "Oily Skin", "Dark Spots"]),
            "key_ingredients": json.dumps(["Niacinamide (Vitamin B3)", "Zinc PCA"]),
            "full_ingredients_list": "Aqua, Niacinamide, Pentylene Glycol, Zinc PCA, Dimethyl Isosorbide",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        {
            "name": "Vitamin C 10% + Alpha Arbutin Brightening Drops",
            "brand": "MinimalScience IN",
            "category": "Serum",
            "price": 479.00,
            "currency": "INR",
            "rating": 4.7,
            "reviews_count": 740,
            "image_url": "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=500&q=80",
            "volume_ml": 30,
            "budget_tier": "Budget",
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination"]),
            "target_concerns": json.dumps(["Dark Spots", "Hyperpigmentation", "Uneven Skin Tone"]),
            "key_ingredients": json.dumps(["Ethyl Ascorbic Acid (Vitamin C)", "Alpha Arbutin"]),
            "full_ingredients_list": "Aqua, 3-O-Ethyl Ascorbic Acid 10%, Alpha Arbutin 1%, Propanediol, Sodium Hyaluronate",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        {
            "name": "15% Pure Vitamin C + E Ferulic Acid Antioxidant Elixir",
            "brand": "Aesthetic Science Lab",
            "category": "Serum",
            "price": 1799.00,
            "currency": "INR",
            "rating": 4.9,
            "reviews_count": 612,
            "image_url": "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500&q=80",
            "volume_ml": 30,
            "budget_tier": "Premium",
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Combination"]),
            "target_concerns": json.dumps(["Dark Spots", "Hyperpigmentation", "Fine Lines"]),
            "key_ingredients": json.dumps(["L-Ascorbic Acid (Vitamin C)", "Ferulic Acid", "Tocopherol"]),
            "full_ingredients_list": "Aqua, Ethoxydiglycol, Ascorbic Acid 15%, Propylene Glycol, Ferulic Acid 0.5%",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        # Moisturizer
        {
            "name": "Barrier Restore Multi-Ceramide Lipid Complex",
            "brand": "DermBarrier Labs",
            "category": "Moisturizer",
            "price": 699.00,
            "currency": "INR",
            "rating": 4.9,
            "reviews_count": 520,
            "image_url": "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=500&q=80",
            "volume_ml": 50,
            "budget_tier": "Moderate",
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Sensitive", "Combination"]),
            "target_concerns": json.dumps(["Dry Skin", "Sensitive Skin", "Redness"]),
            "key_ingredients": json.dumps(["Ceramide Complex", "Hyaluronic Acid", "Squalane"]),
            "full_ingredients_list": "Aqua, Caprylic/Capric Triglyceride, Squalane, Ceramide NP, Ceramide AP, Phytosphingosine",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        {
            "name": "Ultra-Lightweight Aqua Cloud Water Gel",
            "brand": "HydroLuxe",
            "category": "Moisturizer",
            "price": 399.00,
            "currency": "INR",
            "rating": 4.7,
            "reviews_count": 310,
            "image_url": "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=500&q=80",
            "volume_ml": 50,
            "budget_tier": "Budget",
            "suitable_skin_types": json.dumps(["Oily", "Combination"]),
            "target_concerns": json.dumps(["Oily Skin", "Acne"]),
            "key_ingredients": json.dumps(["Hyaluronic Acid", "Centella Asiatica (Cica)", "Betaine"]),
            "full_ingredients_list": "Aqua, Dimethicone, Glycerin, Sodium Hyaluronate, Centella Asiatica Extract",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        # Sunscreen
        {
            "name": "Everyday Matte Mineral Sunscreen SPF 50",
            "brand": "SunSafe India",
            "category": "Sunscreen",
            "price": 349.00,
            "currency": "INR",
            "rating": 4.7,
            "reviews_count": 650,
            "image_url": "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=500&q=80",
            "volume_ml": 50,
            "budget_tier": "Budget",
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination", "Sensitive"]),
            "target_concerns": json.dumps(["Dark Spots", "Acne", "Sensitive Skin", "Redness"]),
            "key_ingredients": json.dumps(["Zinc Oxide", "Niacinamide (Vitamin B3)", "Hyaluronic Acid"]),
            "full_ingredients_list": "Aqua, Zinc Oxide, C12-15 Alkyl Benzoate, Niacinamide, Glycerin, Tocopherol",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        {
            "name": "Invisible Mineral Fluid SPF 50+ PA++++",
            "brand": "SolarShield Clinical",
            "category": "Sunscreen",
            "price": 749.00,
            "currency": "INR",
            "rating": 4.8,
            "reviews_count": 440,
            "image_url": "https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?w=500&q=80",
            "volume_ml": 50,
            "budget_tier": "Moderate",
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Oily", "Combination", "Sensitive"]),
            "target_concerns": json.dumps(["Dark Spots", "Sensitive Skin", "Wrinkles"]),
            "key_ingredients": json.dumps(["Zinc Oxide 12%", "Antioxidants", "Niacinamide (Vitamin B3)"]),
            "full_ingredients_list": "Zinc Oxide, Aqua, Caprylic/Capric Triglyceride, Niacinamide, Bisabolol",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        # Treatment Products
        {
            "name": "Encapsulated Retinaldehyde 0.05% Cellular Serum",
            "brand": "Chronos Bioceuticals",
            "category": "Treatment Products",
            "price": 1999.00,
            "currency": "INR",
            "rating": 4.9,
            "reviews_count": 275,
            "image_url": "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=500&q=80",
            "volume_ml": 30,
            "budget_tier": "Premium",
            "suitable_skin_types": json.dumps(["Normal", "Combination", "Dry"]),
            "target_concerns": json.dumps(["Wrinkles", "Fine Lines", "Acne"]),
            "key_ingredients": json.dumps(["Retinol", "Ceramide Complex", "Bisabolol"]),
            "full_ingredients_list": "Aqua, Glycerin, Retinal 0.05%, Ceramide NP, Rubus Chamaemorus Seed Oil",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        {
            "name": "Azelaic Acid 10% Suspension Cream",
            "brand": "Clinical Pure",
            "category": "Treatment Products",
            "price": 429.00,
            "currency": "INR",
            "rating": 4.7,
            "reviews_count": 690,
            "image_url": "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=500&q=80",
            "volume_ml": 30,
            "budget_tier": "Budget",
            "suitable_skin_types": json.dumps(["Normal", "Oily", "Combination", "Sensitive"]),
            "target_concerns": json.dumps(["Acne", "Redness", "Dark Spots"]),
            "key_ingredients": json.dumps(["Azelaic Acid", "Vitamin E"]),
            "full_ingredients_list": "Aqua, Isodecyl Neopentanoate, Azelaic Acid 10%, Dimethicone, Tocopherol",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        },
        # Face Masks
        {
            "name": "Bio-Cellulose Deep Hydration Barrier Mask (5-Pack)",
            "brand": "HydroLuxe",
            "category": "Face Masks",
            "price": 599.00,
            "currency": "INR",
            "rating": 4.8,
            "reviews_count": 180,
            "image_url": "https://images.unsplash.com/photo-1608248597359-214b7e8006e8?w=500&q=80",
            "volume_ml": 125,
            "budget_tier": "Moderate",
            "suitable_skin_types": json.dumps(["Normal", "Dry", "Sensitive", "Combination"]),
            "target_concerns": json.dumps(["Dry Skin", "Sensitive Skin", "Fine Lines"]),
            "key_ingredients": json.dumps(["Hyaluronic Acid", "Centella Asiatica (Cica)", "Ceramide Complex"]),
            "full_ingredients_list": "Aqua, Glycerin, Sodium Hyaluronate, Madecassoside, Hydroxyethylcellulose",
            "is_fragrance_free": True,
            "is_cruelty_free": True
        }
    ]
    for p in products_data:
        db.add(Product(**p))
    db.commit()

    # 7. Sample Routine for Elena
    routine = Routine(
        user_id=user_demo.id,
        name="Elena's Core Intelligence Routine",
        skin_type="Combination",
        target_concerns=json.dumps(["Acne", "Dark Spots"]),
        is_active=True
    )
    db.add(routine)
    db.commit()

    steps = [
        RoutineStep(routine_id=routine.id, step_order=1, period="MORNING", product_type="Cleanser", product_name="Gentle Hydrating Cream-to-Foam Cleanser", ingredient_focus="Glycerin & Ceramides", how_to_use="Massage onto damp face for 60 seconds. Rinse thoroughly.", is_completed_today=True),
        RoutineStep(routine_id=routine.id, step_order=2, period="MORNING", product_type="Treatment", product_name="Niacinamide 10% + Zinc 1% Sebum Control Serum", ingredient_focus="Niacinamide (Vitamin B3)", how_to_use="Apply 3-4 drops evenly to face.", is_completed_today=True),
        RoutineStep(routine_id=routine.id, step_order=3, period="MORNING", product_type="Moisturizer", product_name="Ultra-Lightweight Aqua Cloud Water Gel", ingredient_focus="Hyaluronic Acid & Centella", how_to_use="Smooth gently over face and neck.", is_completed_today=True),
        RoutineStep(routine_id=routine.id, step_order=4, period="MORNING", product_type="Sunscreen", product_name="Invisible Mineral Fluid SPF 50+ PA++++", ingredient_focus="Zinc Oxide & Antioxidants", how_to_use="Apply two finger-lengths as final AM step.", is_completed_today=False),
        
        RoutineStep(routine_id=routine.id, step_order=1, period="EVENING", product_type="Cleanser", product_name="Gentle Hydrating Cream-to-Foam Cleanser", ingredient_focus="Ceramides", how_to_use="Double cleanse to remove mineral SPF.", is_completed_today=False),
        RoutineStep(routine_id=routine.id, step_order=2, period="EVENING", product_type="Treatment", product_name="Azelaic Acid 10% Suspension Cream", ingredient_focus="Azelaic Acid", how_to_use="Apply thin layer across areas with dark spots or blemishes.", is_completed_today=False),
        RoutineStep(routine_id=routine.id, step_order=3, period="EVENING", product_type="Moisturizer", product_name="Barrier Restore Multi-Ceramide Lipid Complex", ingredient_focus="Ceramide Complex", how_to_use="Press into skin to lock overnight barrier moisture.", is_completed_today=False),

        RoutineStep(routine_id=routine.id, step_order=1, period="WEEKLY", product_type="Exfoliation", product_name="Salicylic Acid 2% BHA Solution", ingredient_focus="Salicylic Acid (BHA)", how_to_use="Apply on dry skin once weekly Sunday night.", frequency="Sunday Evening", is_completed_today=False),
        RoutineStep(routine_id=routine.id, step_order=2, period="WEEKLY", product_type="Mask", product_name="Bio-Cellulose Deep Hydration Barrier Mask", ingredient_focus="Hyaluronic Acid & Cica", how_to_use="Leave on 15 minutes Wednesday evening.", frequency="Wednesday Evening", is_completed_today=False)
    ]
    db.add_all(steps)
    db.commit()

    # 8. Sample Assessment
    assessment = SkinAssessment(
        user_id=user_demo.id,
        overall_health_score=82.5,
        score_breakdown=json.dumps({
            "skin_condition": {"score": 84.0, "weight": 35, "contribution": 29.4},
            "lifestyle_habits": {"score": 86.0, "weight": 20, "contribution": 17.2},
            "sleep_quality": {"score": 80.0, "weight": 15, "contribution": 12.0},
            "routine_consistency": {"score": 85.0, "weight": 20, "contribution": 17.0},
            "hydration_level": {"score": 90.0, "weight": 10, "contribution": 9.0}
        }),
        detected_skin_type="Combination",
        primary_concerns=json.dumps(["Acne & Blemish Congestion"]),
        secondary_concerns=json.dumps(["Post-Inflammatory Hyperpigmentation"]),
        environmental_factors=json.dumps({"sun_exposure": "Moderate", "pollution": "Moderate", "climate": "Temperate"}),
        lifestyle_factors=json.dumps({"water_liters": 2.2, "sleep_hours": 7.5, "stress": "Moderate"}),
        recommendations_summary="Continue daily SPF 50+, alternate Niacinamide with Azelaic Acid, maintain at least 2L hydration.",
        review_required=False,
        dermatologist_notes="Optimal progress. Sebum balance normalized compared to baseline."
    )
    db.add(assessment)
    db.commit()

    # 9. Sample Progress Records (Historical time-series data for Recharts)
    today = date.today()
    progress_entries = [
        (today - timedelta(days=28), 71.0, 65.0, 1.8, 6.5, "Moderate", "Acne & Redness"),
        (today - timedelta(days=21), 74.5, 75.0, 2.0, 7.0, "Moderate", "Acne & Redness"),
        (today - timedelta(days=14), 78.0, 80.0, 2.1, 7.2, "Moderate", "Dark Spots"),
        (today - timedelta(days=7), 80.5, 85.0, 2.3, 7.5, "Low", "Dark Spots"),
        (today, 82.5, 90.0, 2.4, 7.8, "Low", "Maintenance")
    ]
    for rec_date, score, adh, hyd, slp, sev, tag in progress_entries:
        db.add(ProgressRecord(
            user_id=user_demo.id,
            recorded_date=rec_date,
            skin_health_score=score,
            routine_adherence_pct=adh,
            hydration_liters=hyd,
            sleep_hours=slp,
            concern_severity=sev,
            concern_tag=tag,
            notes=f"Weekly check-in: Score improved by {round(score-71, 1)} pts since starting personalized routine."
        ))
    db.commit()

    # 10. Sample Notifications
    notifications = [
        Notification(user_id=user_demo.id, title="Morning Routine Reminder", message="Time for your morning cleanse, Niacinamide serum, and SPF 50+ protection.", notification_type="ROUTINE_MORNING", is_read=False),
        Notification(user_id=user_demo.id, title="Hydration Milestone", message="You reached 2.2L of water today! Great job maintaining cellular skin turgor.", notification_type="HYDRATION", is_read=False),
        Notification(user_id=user_demo.id, title="Weekly Review Ready", message="Your weekly skincare adherence reached 90%! View your progress trends.", notification_type="PROGRESS_CHECK", is_read=True),
        Notification(user_id=user_demo.id, title="Consultant Note Added", message="Dr. Sophia Chen reviewed your skin assessment and updated your evening notes.", notification_type="SYSTEM", is_read=True)
    ]
    db.add_all(notifications)
    db.commit()

    print("[Seed] Successfully seeded all tables with demo data.")
