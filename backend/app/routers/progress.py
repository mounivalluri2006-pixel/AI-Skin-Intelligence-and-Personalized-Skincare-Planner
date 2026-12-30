import os
import json
import uuid
from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, status
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.skin import SkinAssessment, SkinImage, AIPrediction
from app.models.progress import ProgressRecord
from app.auth.security import get_current_user
from app.schemas.progress import ProgressRecordCreate
from app.config import settings

router = APIRouter(prefix="/progress", tags=["Progress Tracking & Before/After"])


def _resolve_img(db: Session, a: SkinAssessment) -> Optional[str]:
    if a.image_url:
        return a.image_url
    if a.image_id:
        img = db.query(SkinImage).filter(SkinImage.id == a.image_id).first()
        if img and img.file_path:
            fname = os.path.basename(img.file_path.replace("\\", "/"))
            return f"/uploads/{fname}"
    return None


@router.get("")
def get_progress_records(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    records = db.query(ProgressRecord).filter(
        ProgressRecord.user_id == current_user.id
    ).order_by(ProgressRecord.recorded_date.asc(), ProgressRecord.id.asc()).all()

    return [
        {
            "id": r.id,
            "assessment_id": r.assessment_id,
            "recorded_date": r.recorded_date.strftime("%Y-%m-%d"),
            "display_date": r.recorded_date.strftime("%b %d"),
            "skin_health_score": r.skin_health_score,
            "routine_adherence_pct": r.routine_adherence_pct,
            "hydration_liters": r.hydration_liters,
            "sleep_hours": r.sleep_hours,
            "concern_severity": r.concern_severity,
            "concern_tag": r.concern_tag,
            "notes": r.notes,
            "before_image_path": r.before_image_path,
            "after_image_path": r.after_image_path
        }
        for r in records
    ]


@router.get("/assessments-history")
def get_assessments_progress_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Returns user-specific permanent skin assessment history, score trends,
    severity changes, and before/after image pairs.
    """
    assessments = db.query(SkinAssessment).filter(
        SkinAssessment.user_id == current_user.id
    ).order_by(SkinAssessment.created_at.asc(), SkinAssessment.id.asc()).all()

    history = []
    for idx, a in enumerate(assessments):
        pred = db.query(AIPrediction).filter(AIPrediction.id == a.prediction_id).first() if a.prediction_id else None
        img_url = _resolve_img(db, a)
        cond = a.predicted_condition or (pred.predicted_condition if pred else "Skin Assessment")
        conf = a.confidence if a.confidence is not None else (pred.confidence if pred else 0.85)
        sev = a.severity_level or "Moderate"
        history.append({
            "id": a.id,
            "index": idx + 1,
            "created_at": a.created_at.isoformat() if a.created_at else None,
            "recorded_date": a.created_at.strftime("%Y-%m-%d") if a.created_at else "",
            "display_date": a.created_at.strftime("%b %d, %Y %H:%M") if a.created_at else "",
            "short_date": a.created_at.strftime("%b %d") if a.created_at else "",
            "image_url": img_url,
            "predicted_condition": cond,
            "confidence": round(float(conf), 3),
            "severity_level": sev,
            "overall_health_score": round(float(a.overall_health_score or 0), 1),
            "detected_skin_type": a.detected_skin_type or "Combination",
            "recommendations": a.recommendations_summary.split("; ") if a.recommendations_summary else [],
            "recommended_products": json.loads(a.recommended_products_json) if a.recommended_products_json else [],
        })

    # Compute actual progress summary (previous vs latest)
    total = len(history)
    sev_rank = {"Low": 1, "Moderate": 2, "High": 3}

    if total == 0:
        summary = {
            "total_assessments": 0,
            "previous_score": None,
            "current_score": None,
            "score_change": 0.0,
            "previous_severity": None,
            "current_severity": None,
            "trend_status": "No Assessments Yet",
            "trend_reason": "Upload a skin image in AI Skin Analysis to establish your baseline assessment."
        }
    elif total == 1:
        only = history[0]
        summary = {
            "total_assessments": 1,
            "previous_score": only["overall_health_score"],
            "current_score": only["overall_health_score"],
            "score_change": 0.0,
            "previous_severity": only["severity_level"],
            "current_severity": only["severity_level"],
            "trend_status": "Baseline Recorded",
            "trend_reason": "First assessment saved permanently. Upload a follow-up image later to track progress."
        }
    else:
        prev_item = history[-2]
        curr_item = history[-1]
        delta = round(curr_item["overall_health_score"] - prev_item["overall_health_score"], 1)
        prev_sev_num = sev_rank.get(prev_item["severity_level"], 2)
        curr_sev_num = sev_rank.get(curr_item["severity_level"], 2)

        if delta >= 2.0 or (curr_sev_num < prev_sev_num and delta >= -0.5):
            trend_status = "Improvement"
            trend_reason = f"Skin health score changed by {delta:+.1f} pts ({prev_item['severity_level']} → {curr_item['severity_level']} severity)."
        elif delta <= -2.0 or (curr_sev_num > prev_sev_num and delta <= 0.5):
            trend_status = "Worsening"
            trend_reason = f"Skin health score changed by {delta:+.1f} pts ({prev_item['severity_level']} → {curr_item['severity_level']} severity)."
        else:
            trend_status = "No Significant Change"
            trend_reason = f"Skin health score remained stable ({delta:+.1f} pts) between your previous and latest assessments."

        summary = {
            "total_assessments": total,
            "previous_score": prev_item["overall_health_score"],
            "current_score": curr_item["overall_health_score"],
            "score_change": delta,
            "previous_severity": prev_item["severity_level"],
            "current_severity": curr_item["severity_level"],
            "trend_status": trend_status,
            "trend_reason": trend_reason
        }

    with_images = [item for item in history if item.get("image_url")]
    before_after_default = None
    if len(with_images) >= 2:
        before_after_default = {"previous": with_images[-2], "latest": with_images[-1]}
    elif len(with_images) == 1:
        before_after_default = {"previous": with_images[0], "latest": with_images[0]}

    return {
        "assessments": history,
        "assessments_with_images": with_images,
        "summary": summary,
        "before_after_default": before_after_default
    }

@router.post("")
def add_progress_record(data: ProgressRecordCreate, current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    rec = ProgressRecord(
        user_id=current_user.id,
        recorded_date=data.recorded_date or date.today(),
        skin_health_score=data.skin_health_score,
        routine_adherence_pct=data.routine_adherence_pct,
        hydration_liters=data.hydration_liters,
        sleep_hours=data.sleep_hours,
        concern_severity=data.concern_severity,
        concern_tag=data.concern_tag,
        notes=data.notes
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)
    return {"message": "Progress recorded successfully", "id": rec.id}

@router.post("/before-after")
async def upload_before_after(
    before_image: UploadFile = File(...),
    after_image: UploadFile = File(...),
    concern_tag: str = Form("Acne Care & Redness Reduction"),
    notes: Optional[str] = Form(None),
    skin_health_score: float = Form(82.0),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Save before image
    before_ext = os.path.splitext(before_image.filename)[1].lower() or ".jpg"
    before_fname = f"before_{current_user.id}_{uuid.uuid4().hex[:8]}{before_ext}"
    before_path = os.path.join(settings.UPLOAD_DIR, before_fname)
    before_bytes = await before_image.read()
    with open(before_path, "wb") as f:
        f.write(before_bytes)

    # Save after image
    after_ext = os.path.splitext(after_image.filename)[1].lower() or ".jpg"
    after_fname = f"after_{current_user.id}_{uuid.uuid4().hex[:8]}{after_ext}"
    after_path = os.path.join(settings.UPLOAD_DIR, after_fname)
    after_bytes = await after_image.read()
    with open(after_path, "wb") as f:
        f.write(after_bytes)

    rec = ProgressRecord(
        user_id=current_user.id,
        recorded_date=date.today(),
        skin_health_score=skin_health_score,
        routine_adherence_pct=90.0,
        hydration_liters=2.4,
        sleep_hours=7.5,
        concern_severity="Low",
        concern_tag=concern_tag,
        notes=notes or "Visual comparison upload: noticeable barrier stabilization and reduced surface redness.",
        before_image_path=f"/uploads/{before_fname}",
        after_image_path=f"/uploads/{after_fname}"
    )
    db.add(rec)
    db.commit()
    db.refresh(rec)

    return {
        "success": True,
        "id": rec.id,
        "before_url": f"/uploads/{before_fname}",
        "after_url": f"/uploads/{after_fname}",
        "concern_tag": rec.concern_tag
    }

@router.get("/before-after")
def get_before_after_gallery(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    records = db.query(ProgressRecord).filter(
        ProgressRecord.user_id == current_user.id,
        ProgressRecord.before_image_path != None,
        ProgressRecord.after_image_path != None,
    ).order_by(ProgressRecord.recorded_date.desc(), ProgressRecord.id.desc()).all()

    return [
        {
            "id": r.id,
            "recorded_date": r.recorded_date.strftime("%Y-%m-%d"),
            "concern_tag": r.concern_tag,
            "notes": r.notes,
            "before_image_path": r.before_image_path,
            "after_image_path": r.after_image_path,
            "days_apart": 30
        }
        for r in records
    ]
