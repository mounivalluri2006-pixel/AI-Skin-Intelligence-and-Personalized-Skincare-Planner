from pydantic import BaseModel
from typing import Optional, List
from datetime import date, datetime

class RoutineStepItem(BaseModel):
    id: Optional[int] = None
    step_order: int
    period: str  # MORNING, EVENING, WEEKLY
    product_type: str
    product_name: Optional[str] = None
    ingredient_focus: Optional[str] = None
    how_to_use: Optional[str] = None
    frequency: str = "Daily"
    safety_note: Optional[str] = None
    is_completed_today: bool = False

class RoutineResponse(BaseModel):
    id: int
    name: str
    skin_type: str
    target_concerns: List[str]
    morning_steps: List[RoutineStepItem] = []
    evening_steps: List[RoutineStepItem] = []
    weekly_steps: List[RoutineStepItem] = []
    is_active: bool

class StepCompletionToggle(BaseModel):
    status: str = "COMPLETED"  # COMPLETED, SKIPPED, MISSED
    notes: Optional[str] = None

class WeeklyPlannerDay(BaseModel):
    day_name: str
    date_str: str
    morning_completed: bool
    evening_completed: bool
    weekly_tasks: List[str] = []
    adherence_pct: float

class WeeklyPlannerResponse(BaseModel):
    week_start: str
    adherence_rate: float
    days: List[WeeklyPlannerDay]
