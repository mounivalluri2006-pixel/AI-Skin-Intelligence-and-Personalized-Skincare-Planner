from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey
from sqlalchemy.orm import relationship
from app.database.session import Base
from app.utils.time_utils import utc_now

class Ingredient(Base):
    __tablename__ = "ingredients"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, nullable=False)
    inci_name = Column(String(150), nullable=True)
    category = Column(String(50), nullable=False)  # Retinoids, Niacinamide, Vitamin C, Hyaluronic Acid, Salicylic Acid, Ceramides, Peptides, AHAs, BHAs, Antioxidants
    description = Column(Text, nullable=False)
    benefits = Column(Text, default="[]")  # JSON string array
    suitable_skin_types = Column(Text, default="[]")  # JSON array
    suitable_concerns = Column(Text, default="[]")  # JSON array
    usage = Column(Text, nullable=True)
    frequency = Column(String(100), default="Daily")
    possible_irritation = Column(Text, nullable=True)
    ingredient_interactions = Column(Text, nullable=True)
    allergy_warning = Column(Text, nullable=True)
    beginner_guidance = Column(Text, nullable=True)
    comedogenic_rating = Column(Integer, default=0)
    created_at = Column(DateTime, default=utc_now)

class IngredientInteraction(Base):
    __tablename__ = "ingredient_interactions"
    id = Column(Integer, primary_key=True, index=True)
    ingredient_a_name = Column(String(100), nullable=False)
    ingredient_b_name = Column(String(100), nullable=False)
    interaction_type = Column(String(50), default="CAUTION")  # SYNERGISTIC, CAUTION, CONFLICT
    description = Column(Text, nullable=False)
    guidance = Column(Text, nullable=True)

class Product(Base):
    __tablename__ = "products"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(150), nullable=False)
    brand = Column(String(100), nullable=False)
    category = Column(String(100), nullable=False)  # Face Wash, Moisturizer, Sunscreen, Serum, Toner, Treatment Products, Face Masks
    price = Column(Float, nullable=False)
    currency = Column(String(10), default="INR")
    rating = Column(Float, default=4.5)
    reviews_count = Column(Integer, default=120)
    image_url = Column(String(255), nullable=True)
    volume_ml = Column(Integer, default=50)
    budget_tier = Column(String(50), default="Moderate")  # Budget, Moderate, Premium
    suitable_skin_types = Column(Text, default="[]")  # JSON array: Normal, Dry, Oily, Combination, Sensitive
    target_concerns = Column(Text, default="[]")  # JSON array
    key_ingredients = Column(Text, default="[]")  # JSON array
    full_ingredients_list = Column(Text, nullable=True)
    is_fragrance_free = Column(Boolean, default=True)
    is_cruelty_free = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)

class ProductIngredient(Base):
    __tablename__ = "product_ingredients"
    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    ingredient_id = Column(Integer, ForeignKey("ingredients.id"), nullable=False)
    concentration_pct = Column(Float, nullable=True)

class ProductRecommendation(Base):
    __tablename__ = "product_recommendations"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    product_id = Column(Integer, ForeignKey("products.id"), nullable=False)
    assessment_id = Column(Integer, ForeignKey("skin_assessments.id"), nullable=True)
    suitability_score = Column(Float, default=90.0)  # 0 to 100
    reason = Column(Text, nullable=True)
    match_tags = Column(Text, default="[]")  # JSON list
    created_at = Column(DateTime, default=utc_now)

    product = relationship("Product")
