from sqlalchemy import Column, Integer, String, Float, Boolean, Text, DateTime, ForeignKey, Date
from sqlalchemy.orm import relationship
from datetime import date
from app.database.session import Base
from app.utils.time_utils import utc_now

class ProgressRecord(Base):
    __tablename__ = "progress_records"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assessment_id = Column(Integer, ForeignKey("skin_assessments.id"), nullable=True)
    recorded_date = Column(Date, default=date.today)
    skin_health_score = Column(Float, nullable=False)
    routine_adherence_pct = Column(Float, default=85.0)
    hydration_liters = Column(Float, default=2.2)
    sleep_hours = Column(Float, default=7.5)
    concern_severity = Column(String(50), default="Moderate")  # Low, Moderate, High
    notes = Column(Text, nullable=True)
    before_image_path = Column(String(255), nullable=True)
    after_image_path = Column(String(255), nullable=True)
    concern_tag = Column(String(100), default="Acne Care & Redness")
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="progress_records")

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    title = Column(String(150), nullable=False)
    message = Column(Text, nullable=False)
    notification_type = Column(String(50), default="ROUTINE_MORNING")
    target_role = Column(String(50), nullable=True)
    scheduled_date = Column(String(20), nullable=True)  # Asia/Kolkata date YYYY-MM-DD
    dedup_key = Column(String(180), unique=True, index=True, nullable=True)
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="notifications")

class NotificationPreference(Base):
    __tablename__ = "notification_preferences"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False, index=True)
    morning_routine = Column(Boolean, default=True)
    evening_routine = Column(Boolean, default=True)
    hydration = Column(Boolean, default=True)
    sleep = Column(Boolean, default=True)
    product_replenishment = Column(Boolean, default=True)
    progress_check = Column(Boolean, default=True)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    user = relationship("User")

class Report(Base):
    __tablename__ = "reports"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    assessment_id = Column(Integer, ForeignKey("skin_assessments.id"), nullable=True)
    title = Column(String(150), nullable=False)
    report_type = Column(String(50), default="COMPREHENSIVE")  # SKIN_ASSESSMENT, ROUTINE, RECOMMENDATIONS, PROGRESS, COMPREHENSIVE
    pdf_filename = Column(String(255), nullable=True)
    excel_filename = Column(String(255), nullable=True)
    summary_json = Column(Text, default="{}")
    created_at = Column(DateTime, default=utc_now)

    user = relationship("User", back_populates="reports")
