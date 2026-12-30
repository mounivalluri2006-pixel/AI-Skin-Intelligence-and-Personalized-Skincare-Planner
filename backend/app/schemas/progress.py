from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import date, datetime

class ProgressRecordCreate(BaseModel):
    recorded_date: Optional[date] = None
    skin_health_score: float
    routine_adherence_pct: Optional[float] = 85.0
    hydration_liters: Optional[float] = 2.2
    sleep_hours: Optional[float] = 7.5
    concern_severity: Optional[str] = "Moderate"
    concern_tag: Optional[str] = "Acne Care"
    notes: Optional[str] = None
    before_image_path: Optional[str] = None
    after_image_path: Optional[str] = None

class ProgressRecordResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    user_id: int
    recorded_date: date
    skin_health_score: float
    routine_adherence_pct: float
    hydration_liters: float
    sleep_hours: float
    concern_severity: str
    concern_tag: str
    notes: Optional[str]
    before_image_path: Optional[str]
    after_image_path: Optional[str]
    created_at: datetime

class NotificationResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    message: str
    notification_type: str
    is_read: bool
    created_at: datetime

class NotificationPreferences(BaseModel):
    morning_routine: bool = True
    evening_routine: bool = True
    hydration: bool = True
    sleep: bool = True
    product_replenishment: bool = True
    progress_check: bool = True

class ReportSummary(BaseModel):
    id: int
    title: str
    report_type: str
    pdf_url: Optional[str]
    excel_url: Optional[str]
    created_at: datetime
