import json
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.skin import UserProfile, SkinProfile
from app.models.lifestyle import LifestyleRecord, SleepRecord, HydrationRecord, EnvironmentRecord
from app.models.routine import Routine, RoutineStep
from app.schemas.profile import UserProfileUpdate, SkinProfileUpdate, OnboardingInput
from app.auth.security import get_current_user
from app.services.recommendation_engine import recommendation_engine

router = APIRouter(tags=["User Profile & Onboarding"])

@router.get("/profile")
def get_user_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    prof = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    return {
        "user_id": current_user.id,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role": current_user.role_name,
        "age_group": current_user.age_group,
        "gender": current_user.gender,
        "budget_tier": prof.budget_tier if prof else "Moderate",
        "monthly_budget": prof.monthly_budget if prof else 1500.0,
        "country": prof.country if prof else None,
        "city": prof.city if prof else None,
        "onboarding_completed": prof.onboarding_completed if prof else False
    }

@router.put("/profile")
def update_user_profile(data: UserProfileUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    prof = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not prof:
        prof = UserProfile(user_id=current_user.id)
        db.add(prof)
    prof.budget_tier = data.budget_tier
    prof.monthly_budget = data.monthly_budget
    if data.country:
        prof.country = data.country
    if data.city:
        prof.city = data.city
    db.commit()
    return {"message": "Profile updated successfully"}

@router.get("/skin-profile")
def get_skin_profile(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    if not sp:
        return {
            "skin_type": "Normal",
            "allergies": [],
            "sensitivities": [],
            "concerns": [],
            "goals": [],
            "current_products": None,
            "sun_reaction": None
        }
    return {
        "skin_type": sp.skin_type,
        "allergies": json.loads(sp.allergies) if sp.allergies else [],
        "sensitivities": json.loads(sp.sensitivities) if sp.sensitivities else [],
        "concerns": json.loads(sp.concerns) if sp.concerns else [],
        "goals": json.loads(sp.goals) if sp.goals else [],
        "current_products": sp.current_products,
        "sun_reaction": sp.sun_reaction
    }

@router.put("/skin-profile")
def update_skin_profile(data: SkinProfileUpdate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    if not sp:
        sp = SkinProfile(user_id=current_user.id)
        db.add(sp)
    sp.skin_type = data.skin_type
    sp.allergies = json.dumps(data.allergies or [])
    sp.sensitivities = json.dumps(data.sensitivities or [])
    sp.concerns = json.dumps(data.concerns or [])
    sp.goals = json.dumps(data.goals or [])
    if data.current_products:
        sp.current_products = data.current_products
    if data.sun_reaction:
        sp.sun_reaction = data.sun_reaction
    db.commit()
    return {"message": "Skin profile updated successfully"}

@router.post("/onboarding")
def complete_onboarding(data: OnboardingInput, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # 1. Update User Age Group
    current_user.age_group = data.age_group
    
    # 2. Update UserProfile
    prof = db.query(UserProfile).filter(UserProfile.user_id == current_user.id).first()
    if not prof:
        prof = UserProfile(user_id=current_user.id)
        db.add(prof)
    prof.budget_tier = data.budget_tier
    prof.monthly_budget = data.monthly_budget
    prof.onboarding_completed = True

    # 3. Update SkinProfile
    sp = db.query(SkinProfile).filter(SkinProfile.user_id == current_user.id).first()
    if not sp:
        sp = SkinProfile(user_id=current_user.id)
        db.add(sp)
    sp.skin_type = data.skin_type
    sp.allergies = json.dumps(data.allergies)
    sp.sensitivities = json.dumps(data.sensitivities)
    sp.concerns = json.dumps(data.concerns)
    sp.goals = json.dumps(data.goals)

    # 4. Save Lifestyle Record
    db.add(LifestyleRecord(
        user_id=current_user.id,
        exercise_frequency=data.exercise_frequency,
        diet_pattern=data.diet_pattern,
        smoking_exposure=data.smoking_exposure,
        alcohol_exposure=data.alcohol_exposure,
        stress_level=data.stress_level
    ))

    # 5. Save Sleep Record
    db.add(SleepRecord(
        user_id=current_user.id,
        average_sleep_hours=data.average_sleep_hours,
        sleep_quality=data.sleep_quality,
        sleep_consistency=data.sleep_consistency
    ))

    # 6. Save Hydration Record
    db.add(HydrationRecord(
        user_id=current_user.id,
        daily_water_intake_liters=data.daily_water_intake_liters
    ))

    # 7. Save Environment Record
    db.add(EnvironmentRecord(
        user_id=current_user.id,
        sun_exposure=data.sun_exposure,
        pollution_exposure=data.pollution_exposure,
        climate=data.climate,
        outdoor_activity=data.outdoor_activity
    ))
    db.commit()

    # 8. Generate Initial Routine automatically
    routine_data = recommendation_engine.generate_personalized_routine(
        skin_type=data.skin_type,
        concerns=data.concerns,
        allergies=data.allergies,
        sensitivities=data.sensitivities,
        budget_tier=data.budget_tier,
        goals=data.goals
    )
    new_routine = Routine(
        user_id=current_user.id,
        name=routine_data["name"],
        skin_type=routine_data["skin_type"],
        target_concerns=json.dumps(routine_data["target_concerns"]),
        is_active=True
    )
    db.add(new_routine)
    db.commit()
    db.refresh(new_routine)

    for step in (routine_data["morning_steps"] + routine_data["evening_steps"] + routine_data["weekly_steps"]):
        db.add(RoutineStep(
            routine_id=new_routine.id,
            step_order=step["step_order"],
            period=step["period"],
            product_type=step["product_type"],
            product_name=step["product_name"],
            ingredient_focus=step["ingredient_focus"],
            how_to_use=step["how_to_use"],
            frequency=step["frequency"],
            safety_note=step["safety_note"],
            is_completed_today=False
        ))
    db.commit()

    return {
        "success": True,
        "message": "Onboarding completed and initial personalized routine generated!",
        "routine_id": new_routine.id
    }
