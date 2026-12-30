from typing import Optional
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.models.user import User
from app.models.progress import Notification
from app.auth.security import get_current_user
from app.schemas.progress import NotificationPreferences
from app.services.notification_service import (
    generate_daily_notifications_for_user,
    get_or_create_preferences,
)
from app.utils.time_utils import format_ist_date, format_ist_time, format_ist_datetime

router = APIRouter(prefix="/notifications", tags=["Notification Center"])


def _serialize_notification(n: Notification) -> dict:
    return {
        "id": n.id,
        "title": n.title,
        "message": n.message,
        "notification_type": n.notification_type,
        "target_role": n.target_role,
        "is_read": bool(n.is_read),
        "scheduled_date": n.scheduled_date,
        "date": format_ist_date(n.created_at) if n.created_at else "",
        "time": format_ist_time(n.created_at) if n.created_at else "",
        "created_at": format_ist_datetime(n.created_at) if n.created_at else "",
        "created_at_iso": n.created_at.isoformat() if n.created_at else None,
    }


@router.get("")
def list_notifications(
    filter_type: Optional[str] = "all",  # all, unread, read
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(Notification).filter(Notification.user_id == current_user.id)
    if filter_type == "unread":
        query = query.filter(Notification.is_read == False)
    elif filter_type == "read":
        query = query.filter(Notification.is_read == True)

    notifications = query.order_by(Notification.created_at.desc(), Notification.id.desc()).all()
    return [_serialize_notification(n) for n in notifications]


@router.get("/unread-count")
def get_unread_count(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    total_count = db.query(Notification).filter(Notification.user_id == current_user.id).count()
    unread_count = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).count()
    return {
        "unread_count": unread_count,
        "read_count": total_count - unread_count,
        "total_count": total_count,
    }


@router.post("/trigger-daily")
def trigger_daily_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    created = generate_daily_notifications_for_user(db, current_user)
    unread_count = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).count()
    return {
        "message": f"Daily check complete ({created} new notification(s) generated)." if created else "You are already up to date for today.",
        "created": created,
        "unread_count": unread_count,
    }


@router.put("/{notification_id}/read")
def mark_as_read(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    n = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    n.is_read = True
    db.commit()
    return {"message": "Notification marked as read"}


@router.put("/read-all")
def mark_all_as_read(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    updated = db.query(Notification).filter(
        Notification.user_id == current_user.id,
        Notification.is_read == False
    ).update({"is_read": True})
    db.commit()
    return {"message": "All notifications marked as read", "updated": updated}


@router.delete("/clear")
def clear_notifications(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    deleted = db.query(Notification).filter(Notification.user_id == current_user.id).delete()
    db.commit()
    return {"message": "Notification history cleared.", "deleted": deleted}


@router.delete("/{notification_id}")
def delete_notification(
    notification_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    n = db.query(Notification).filter(
        Notification.id == notification_id,
        Notification.user_id == current_user.id
    ).first()
    if not n:
        raise HTTPException(status_code=404, detail="Notification not found")
    db.delete(n)
    db.commit()
    return {"message": "Notification deleted."}


@router.get("/preferences")
def get_preferences(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    prefs = get_or_create_preferences(db, current_user.id)
    return {
        "morning_routine": bool(prefs.morning_routine),
        "evening_routine": bool(prefs.evening_routine),
        "hydration": bool(prefs.hydration),
        "sleep": bool(prefs.sleep),
        "product_replenishment": bool(prefs.product_replenishment),
        "progress_check": bool(prefs.progress_check),
    }


@router.put("/preferences")
def update_preferences(
    prefs_in: NotificationPreferences,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    prefs = get_or_create_preferences(db, current_user.id)
    prefs.morning_routine = prefs_in.morning_routine
    prefs.evening_routine = prefs_in.evening_routine
    prefs.hydration = prefs_in.hydration
    prefs.sleep = prefs_in.sleep
    prefs.product_replenishment = prefs_in.product_replenishment
    prefs.progress_check = prefs_in.progress_check
    db.commit()
    return {
        "message": "Notification preferences updated successfully",
        "preferences": prefs_in.model_dump(),
    }
