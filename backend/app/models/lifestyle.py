from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Date
from datetime import date
from app.database.session import Base
from app.utils.time_utils import utc_now

class LifestyleRecord(Base):
    __tablename__ = "lifestyle_records"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    exercise_frequency = Column(String(50), default="Moderate")  # Sedentary, Light, Moderate, Active
    diet_pattern = Column(String(50), default="Balanced")  # Balanced, High-Sugar, Vegan, Keto, etc.
    smoking_exposure = Column(String(50), default="None")  # None, Occasional, Regular
    alcohol_exposure = Column(String(50), default="None")  # None, Low, Moderate, High
    stress_level = Column(String(50), default="Moderate")  # Low, Moderate, High
    recorded_date = Column(Date, default=date.today)
    created_at = Column(DateTime, default=utc_now)

class SleepRecord(Base):
    __tablename__ = "sleep_records"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    average_sleep_hours = Column(Float, default=7.5)
    sleep_quality = Column(String(50), default="Good")  # Poor, Fair, Good, Excellent
    sleep_consistency = Column(String(50), default="Consistent")  # Irregular, Somewhat, Consistent
    recorded_date = Column(Date, default=date.today)
    created_at = Column(DateTime, default=utc_now)

class HydrationRecord(Base):
    __tablename__ = "hydration_records"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    daily_water_intake_liters = Column(Float, default=2.2)
    target_liters = Column(Float, default=2.5)
    recorded_date = Column(Date, default=date.today)
    created_at = Column(DateTime, default=utc_now)

class EnvironmentRecord(Base):
    __tablename__ = "environment_records"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    sun_exposure = Column(String(50), default="Moderate")  # Low, Moderate, High
    pollution_exposure = Column(String(50), default="Moderate")  # Low, Moderate, High
    climate = Column(String(50), default="Temperate")  # Humid, Dry, Temperate, Cold
    outdoor_activity = Column(String(50), default="1-2 hours")
    recorded_date = Column(Date, default=date.today)
    created_at = Column(DateTime, default=utc_now)
