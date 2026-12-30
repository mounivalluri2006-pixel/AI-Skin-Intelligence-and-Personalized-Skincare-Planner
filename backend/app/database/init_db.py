import os
import json
from sqlalchemy import text, inspect
from app.config import settings
from app.auth.security import hash_password
from app.database.session import Base, engine, SessionLocal
import app.models  # Ensure all models are imported so Base metadata is populated
from app.database.seed_data import seed_database
from app.models.user import User, Role
from app.models.product import Product
from app.models.skin import UserProfile, SkinAssessment, SkinImage, AIPrediction, UserConcern

# Realistic Indian-market estimated INR price mapping for legacy USD products
LEGACY_USD_TO_INR_MAP = {
    "Gentle Hydrating Cream-to-Foam Cleanser": 349.0,
    "Clarifying Purifying Gel Cleanser with Zinc PCA": 549.0,
    "Centella Asiatica Calming Relief Toner": 649.0,
    "Niacinamide 10% + Zinc 1% Sebum Control Serum": 449.0,
    "15% Pure Vitamin C + E Ferulic Acid Antioxidant Elixir": 1799.0,
    "Barrier Restore Multi-Ceramide Lipid Complex": 699.0,
    "Ultra-Lightweight Aqua Cloud Water Gel": 399.0,
    "Invisible Mineral Fluid SPF 50+ PA++++": 749.0,
    "Encapsulated Retinaldehyde 0.05% Cellular Serum": 1999.0,
    "Azelaic Acid 10% Suspension Cream": 429.0,
    "Bio-Cellulose Deep Hydration Barrier Mask (5-Pack)": 599.0,
    "Ultra-Light Matte Fluid SPF 50+ Oil-Control Shield": 649.0,
    "Salicylic Acid 2% + Azelaic Acid 10% Clarifying Blemish Liquid": 449.0,
    "Polyglutamic & 4D Hyaluronic Acid Plumping Serum": 599.0,
    "Multi-Ceramide Deep Hydrating Milky Wash": 549.0,
    "Ultra-Calming Hypoallergenic Neuro-Calm Cleanser": 529.0,
    "Colloidal Oatmeal Barrier Shield Emulsion": 649.0,
    "100% Mineral Zinc Oxide SPF 50 Sensitive Shield": 699.0,
    "Gentle Hydrating Amino Acid Foam Cleanser": 329.0,
    "Cellular Peptide Barrier Renewal Fluid": 899.0,
    "Balancing Amino Acid Foam-to-Gel Cleanser": 549.0,
}

EXTRA_INDIAN_BUDGET_PRODUCTS = [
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
        "is_cruelty_free": True,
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
        "is_cruelty_free": True,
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
        "is_cruelty_free": True,
    },
]


def _ensure_column(table_name: str, col_name: str, col_def: str):
    insp = inspect(engine)
    existing_cols = {c["name"] for c in insp.get_columns(table_name)}
    if col_name not in existing_cols:
        with engine.begin() as conn:
            conn.execute(text(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_def}"))
        print(f"[Migration] Added column {table_name}.{col_name}")


def _ensure_unique_index(index_name: str, table_name: str, col_name: str):
    with engine.begin() as conn:
        conn.execute(text(f"CREATE UNIQUE INDEX IF NOT EXISTS {index_name} ON {table_name} ({col_name})"))


def _ensure_role_accounts(db):
    role_specs = [
        ("USER", "Standard skincare wellness user"),
        ("CONSULTANT", "Certified skincare consultant / esthetician"),
        ("DERMATOLOGIST", "Board-certified dermatologist with clinical review authority"),
        ("ADMIN", "System and catalog administrator"),
    ]
    roles_map = {}
    for r_name, r_desc in role_specs:
        role = db.query(Role).filter(Role.name == r_name).first()
        if not role:
            role = Role(name=r_name, description=r_desc)
            db.add(role)
            db.commit()
            db.refresh(role)
        roles_map[r_name] = role

    primary_accounts = [
        {
            "email": "user@skincare.ai",
            "username": "Elena",
            "full_name": "Elena",
            "role_name": "USER",
            "password": settings.ELENA_PASSWORD,
            "age_group": "25-34",
            "gender": "Female",
        },
        {
            "email": "consultant@skincare.ai",
            "username": "Dr. Sophia",
            "full_name": "Dr. Sophia",
            "role_name": "CONSULTANT",
            "password": settings.SOPHIA_PASSWORD,
            "age_group": "35-44",
            "gender": "Female",
        },
        {
            "email": "dermatologist@skincare.ai",
            "username": "Dr. Marcus",
            "full_name": "Dr. Marcus",
            "role_name": "DERMATOLOGIST",
            "password": settings.MARCUS_PASSWORD,
            "age_group": "45-54",
            "gender": "Male",
        },
        {
            "email": "admin@skincare.ai",
            "username": "Sarah",
            "full_name": "Sarah",
            "role_name": "ADMIN",
            "password": settings.SARAH_PASSWORD,
            "age_group": "25-34",
            "gender": "Female",
        },
    ]

    for spec in primary_accounts:
        user = db.query(User).filter(User.email == spec["email"]).first()
        role_obj = roles_map[spec["role_name"]]
        if not user:
            if not spec["password"]:
                continue
            user = User(
                username=spec["username"],
                full_name=spec["full_name"],
                email=spec["email"],
                hashed_password=hash_password(spec["password"]),
                role_name=role_obj.name,
                role_id=role_obj.id,
                age_group=spec["age_group"],
                gender=spec["gender"],
                is_active=True,
            )
            db.add(user)
            db.commit()
            print(f"[Migration] Created role account: {spec['username']} ({spec['role_name']})")
        else:
            was_unmigrated = not user.username
            user.username = spec["username"]
            user.full_name = spec["full_name"]
            user.role_name = role_obj.name
            user.role_id = role_obj.id
            user.is_active = True
            # Set initial configured password only during first username migration so later resets persist
            if was_unmigrated and spec["password"]:
                user.hashed_password = hash_password(spec["password"])
                print(f"[Migration] Configured credentials for {spec['username']} ({spec['role_name']})")
            db.commit()

    # Backfill unique usernames for any other existing users
    used = {u[0].lower() for u in db.query(User.username).filter(User.username != None).all() if u[0]}
    unnamed_users = db.query(User).filter((User.username == None) | (User.username == "")).all()
    for u in unnamed_users:
        base = (u.email.split("@")[0] if u.email else f"user{u.id}").strip()
        candidate = base
        idx = 1
        while candidate.lower() in used:
            idx += 1
            candidate = f"{base}_{idx}"
        u.username = candidate
        used.add(candidate.lower())
    if unnamed_users:
        db.commit()


def run_migrations(db):
    # 1. Add new columns to existing tables safely
    _ensure_column("users", "username", "VARCHAR(100)")
    _ensure_column("notifications", "target_role", "VARCHAR(50)")
    _ensure_column("notifications", "scheduled_date", "VARCHAR(20)")
    _ensure_column("notifications", "dedup_key", "VARCHAR(180)")
    _ensure_unique_index("ux_users_username", "users", "username")
    _ensure_unique_index("ux_notifications_dedup_key", "notifications", "dedup_key")

    _ensure_column("skin_assessments", "predicted_condition", "VARCHAR(150)")
    _ensure_column("skin_assessments", "confidence", "FLOAT")
    _ensure_column("skin_assessments", "severity_level", "VARCHAR(50) DEFAULT 'Moderate'")
    _ensure_column("skin_assessments", "image_url", "VARCHAR(255)")
    _ensure_column("skin_assessments", "recommended_products_json", "TEXT")
    _ensure_column("skin_assessments", "routine_json", "TEXT")
    _ensure_column("progress_records", "assessment_id", "INTEGER")

    # 1b. Configure separate login accounts for all 4 roles
    _ensure_role_accounts(db)

    # 2. Migrate existing USD products to realistic INR prices
    usd_products = db.query(Product).filter(Product.currency == "USD").all()
    if usd_products:
        for p in usd_products:
            if p.name in LEGACY_USD_TO_INR_MAP:
                p.price = LEGACY_USD_TO_INR_MAP[p.name]
            else:
                p.price = round(max(299.0, float(p.price) * 30.0), 0)
            p.currency = "INR"
        db.commit()
        print(f"[Migration] Converted {len(usd_products)} products from USD to INR.")

    # 3. Ensure affordable Indian-market Budget options exist across core categories
    for p_data in EXTRA_INDIAN_BUDGET_PRODUCTS:
        exists = db.query(Product).filter(Product.name == p_data["name"]).first()
        if not exists:
            db.add(Product(**p_data))
    db.commit()

    # 4. Migrate legacy USD monthly budgets (< 250) in UserProfile to INR
    legacy_profiles = db.query(UserProfile).filter(UserProfile.monthly_budget < 250).all()
    if legacy_profiles:
        tier_defaults = {"Budget": 750.0, "Moderate": 1500.0, "Premium": 3000.0}
        for prof in legacy_profiles:
            prof.monthly_budget = tier_defaults.get(prof.budget_tier or "Moderate", 1500.0)
        db.commit()
        print(f"[Migration] Converted {len(legacy_profiles)} user profiles monthly_budget to INR.")

    # 5. Backfill image_url / predicted_condition / confidence / severity_level on legacy skin_assessments
    assessments_to_patch = db.query(SkinAssessment).filter(
        (SkinAssessment.predicted_condition == None) | (SkinAssessment.image_url == None)
    ).all()
    patched = 0
    for a in assessments_to_patch:
        changed = False
        if a.image_id and not a.image_url:
            img = db.query(SkinImage).filter(SkinImage.id == a.image_id).first()
            if img and img.file_path:
                fname = os.path.basename(img.file_path.replace("\\", "/"))
                a.image_url = f"/uploads/{fname}"
                changed = True
        if a.prediction_id and (not a.predicted_condition or a.confidence is None):
            pred = db.query(AIPrediction).filter(AIPrediction.id == a.prediction_id).first()
            if pred:
                if not a.predicted_condition:
                    a.predicted_condition = pred.predicted_condition
                    changed = True
                if a.confidence is None:
                    a.confidence = pred.confidence
                    changed = True
        if not a.severity_level:
            concerns = db.query(UserConcern).filter(UserConcern.assessment_id == a.id).all()
            sevs = [c.severity for c in concerns if c.severity]
            if "High" in sevs:
                a.severity_level = "High"
            elif "Moderate" in sevs:
                a.severity_level = "Moderate"
            elif "Low" in sevs:
                a.severity_level = "Low"
            else:
                a.severity_level = "Low" if (a.overall_health_score or 0) >= 82 else ("High" if (a.overall_health_score or 0) < 62 else "Moderate")
            changed = True
        if changed:
            patched += 1
    if patched:
        db.commit()
        print(f"[Migration] Backfilled metadata on {patched} existing skin assessments.")


def init_db():
    print("[Database] Creating tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_database(db)
        run_migrations(db)
    finally:
        db.close()


if __name__ == "__main__":
    init_db()
