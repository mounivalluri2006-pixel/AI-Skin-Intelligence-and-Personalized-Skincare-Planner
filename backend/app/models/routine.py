from sqlalchemy import Column, Integer, String, Boolean, Text, DateTime, ForeignKey, Date
from sqlalchemy.orm import relationship
from datetime import date
from app.database.session import Base
from app.utils.time_utils import utc_now

class Routine(Base):
    __tablename__ = "routines"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    name = Column(String(150), default="Personalized AI Skincare Routine")
    routine_type = Column(String(50), default="DAILY")  # MORNING, EVENING, WEEKLY, DAILY
    skin_type = Column(String(50), default="Normal")
    target_concerns = Column(Text, default="[]")  # JSON string
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User", back_populates="routines")
    steps = relationship("RoutineStep", back_populates="routine", cascade="all, delete-orphan")

class RoutineStep(Base):
    __tablename__ = "routine_steps"
    id = Column(Integer, primary_key=True, index=True)
    routine_id = Column(Integer, ForeignKey("routines.id"), nullable=False)
    step_order = Column(Integer, default=1)
    period = Column(String(50), default="MORNING")  # MORNING, EVENING, WEEKLY
    product_type = Column(String(100), nullable=False)  # Cleanser, Toner, Treatment, Moisturizer, Sunscreen, Exfoliant, Mask
    product_name = Column(String(150), nullable=True)
    ingredient_focus = Column(String(150), nullable=True)  # e.g., Niacinamide 2%, Hyaluronic Acid
    how_to_use = Column(Text, nullable=True)
    frequency = Column(String(100), default="Daily")
    safety_note = Column(Text, nullable=True)
    is_completed_today = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    routine = relationship("Routine", back_populates="steps")
    completions = relationship("RoutineCompletion", back_populates="step", cascade="all, delete-orphan")

class RoutineCompletion(Base):
    __tablename__ = "routine_completions"
    id = Column(Integer, primary_key=True, index=True)
    step_id = Column(Integer, ForeignKey("routine_steps.id"), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    completion_date = Column(Date, default=date.today)
    status = Column(String(50), default="COMPLETED")  # COMPLETED, SKIPPED, MISSED
    notes = Column(String(255), nullable=True)
    created_at = Column(DateTime, default=utc_now)

    step = relationship("RoutineStep", back_populates="completions")
