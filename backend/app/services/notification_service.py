import asyncio
import logging
from typing import Dict, List, Optional, Tuple
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.database.session import SessionLocal
from app.models.user import User, DermatologistPatient
from app.models.skin import SkinAssessment
from app.models.product import Product
from app.models.progress import Notification, NotificationPreference
from app.utils.time_utils import utc_now, ist_now, ist_today_str

logger = logging.getLogger(__name__)


def get_or_create_preferences(db: Session, user_id: int) -> NotificationPreference:
    prefs = db.query(NotificationPreference).filter(NotificationPreference.user_id == user_id).first()
    if not prefs:
        prefs = NotificationPreference(user_id=user_id)
        db.add(prefs)
        db.commit()
        db.refresh(prefs)
    return prefs


def _build_role_notifications(db: Session, user: User, prefs: NotificationPreference, hour_ist: int, date_label: str) -> List[Tuple[str, str, str]]:
    """
    Returns list of (notification_type, title, message) appropriate for the user's role,
    IST time of day, and saved notification preferences.
    """
    role = (user.role_name or "USER").upper()
    items: List[Tuple[str, str, str]] = []

    if role == "USER":
        if prefs.morning_routine:
            items.append((
                "ROUTINE_MORNING",
                "Morning Skincare Reminder",
                f"Good morning, {user.full_name}! Start {date_label} with a gentle cleanse, hydrating serum, moisturizer, and broad-spectrum SPF 50+."
            ))
        if prefs.hydration and hour_ist >= 10:
            items.append((
                "HYDRATION",
                "Daily Hydration Check-In",
                "Stay consistent with your water intake goal (2.5L target) today to support skin barrier elasticity and plumpness."
            ))
        if prefs.evening_routine and hour_ist >= 19:
            items.append((
                "ROUTINE_EVENING",
                "Evening Recovery Ritual",
                "Time to unwind! Cleanse away daily buildup, apply your targeted evening treatment, and seal with a barrier-repair moisturizer."
            ))

    elif role == "CONSULTANT":
        total_clients = db.query(User).filter(User.role_name == "USER", User.is_active == True).count()
        if prefs.morning_routine:
            items.append((
                "CONSULTANT_DIGEST",
                "Daily Client Roster Digest",
                f"Hello {user.full_name}! You have {total_clients} active client profiles ready for today's ({date_label}) routine adherence check-in."
            ))
        if prefs.progress_check and hour_ist >= 10:
            items.append((
                "CONSULTANT_FOLLOWUP",
                "Client Barrier Follow-Up",
                "Review client consultation notes and confirm gentle active transitions or patch-test reminders for sensitive profiles."
            ))

    elif role == "DERMATOLOGIST":
        pending_reviews = db.query(DermatologistPatient).filter(
            DermatologistPatient.dermatologist_id == user.id,
            DermatologistPatient.review_status == "PENDING_REVIEW"
        ).count()
        total_assessments = db.query(SkinAssessment).count()
        if prefs.morning_routine:
            items.append((
                "DERM_REVIEW_QUEUE",
                "Daily Clinical Review Queue",
                f"Good day, {user.full_name}. {pending_reviews} patient case(s) currently require physician review out of {total_assessments} total assessments ({date_label})."
            ))
        if prefs.progress_check and hour_ist >= 10:
            items.append((
                "DERM_ADVISORY_DIGEST",
                "AI Screening Advisory Summary",
                "New AI-assisted screenings are ready for board-certified evaluation. Please review flagged erythema and acne cases when available."
            ))

    elif role == "ADMIN":
        active_users = db.query(User).filter(User.is_active == True).count()
        total_products = db.query(Product).count()
        total_assessments = db.query(SkinAssessment).count()
        if prefs.morning_routine:
            items.append((
                "ADMIN_DAILY_DIGEST",
                "Daily Platform Health Digest",
                f"System operational for {date_label}. Active accounts: {active_users} | Assessments logged: {total_assessments} | Catalog products: {total_products}."
            ))
        if prefs.progress_check and hour_ist >= 10:
            items.append((
                "ADMIN_AUDIT_SUMMARY",
                "Daily Security & Audit Check",
                f"Hello {user.full_name}, review today's authentication audit logs and confirm all role permissions remain healthy."
            ))

    return items


def generate_daily_notifications_for_user(db: Session, user: User, ist_date: Optional[str] = None) -> int:
    """Create missing daily notifications for a single user without duplicates."""
    now_ist = ist_now()
    target_date = ist_date or now_ist.strftime("%Y-%m-%d")
    date_label = now_ist.strftime("%d %b %Y")
    hour_ist = now_ist.hour

    prefs = get_or_create_preferences(db, user.id)
    candidates = _build_role_notifications(db, user, prefs, hour_ist, date_label)
    created_count = 0

    for ntype, title, message in candidates:
        dedup_key = f"{user.id}:{target_date}:{ntype}"
        exists = db.query(Notification.id).filter(Notification.dedup_key == dedup_key).first()
        if exists:
            continue
        notif = Notification(
            user_id=user.id,
            title=title,
            message=message,
            notification_type=ntype,
            target_role=user.role_name,
            scheduled_date=target_date,
            dedup_key=dedup_key,
            is_read=False,
            created_at=utc_now(),
        )
        db.add(notif)
        try:
            db.commit()
            created_count += 1
        except IntegrityError:
            db.rollback()

    return created_count


def generate_daily_notifications_for_all_users() -> Dict[str, int]:
    """Run daily notification generation for all active users in Asia/Kolkata timezone."""
    db = SessionLocal()
    total_created = 0
    users_checked = 0
    target_date = ist_today_str()
    try:
        active_users = db.query(User).filter(User.is_active == True).all()
        for user in active_users:
            users_checked += 1
            total_created += generate_daily_notifications_for_user(db, user, ist_date=target_date)
        if total_created > 0:
            logger.info(
                "[Notifications] Generated %d daily notification(s) for %d active user(s) [IST date: %s]",
                total_created, users_checked, target_date
            )
    except Exception as exc:
        logger.exception("[Notifications] Daily scheduler run failed: %s", exc)
    finally:
        db.close()

    return {"date_ist": target_date, "users_checked": users_checked, "created": total_created}


async def daily_notification_scheduler(stop_event: asyncio.Event, interval_seconds: int = 60) -> None:
    """
    Async background scheduler aligned with Asia/Kolkata timezone.
    Executes immediately on startup and checks periodically so rollover at IST midnight
    and scheduled IST daytime/evening slots fire reliably without duplicates.
    """
    logger.info("[Notifications] Daily scheduler started (timezone: Asia/Kolkata)")
    try:
        await asyncio.to_thread(generate_daily_notifications_for_all_users)
    except Exception as exc:
        logger.warning("[Notifications] Initial daily run error: %s", exc)

    while not stop_event.is_set():
        try:
            await asyncio.wait_for(stop_event.wait(), timeout=interval_seconds)
            break
        except asyncio.TimeoutError:
            await asyncio.to_thread(generate_daily_notifications_for_all_users)

    logger.info("[Notifications] Daily scheduler stopped")
