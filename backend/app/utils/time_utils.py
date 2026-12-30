from datetime import datetime, timezone
from zoneinfo import ZoneInfo

IST = ZoneInfo("Asia/Kolkata")


def utc_now() -> datetime:
    """Return current UTC timestamp as naive datetime for SQLite compatibility."""
    return datetime.now(timezone.utc).replace(tzinfo=None)


def ist_now() -> datetime:
    """Return current timezone-aware datetime in Asia/Kolkata."""
    return datetime.now(IST)


def ist_today_str() -> str:
    """Return current date in Asia/Kolkata as YYYY-MM-DD."""
    return ist_now().strftime("%Y-%m-%d")


def to_ist(dt: datetime) -> datetime:
    """Convert a naive UTC or timezone-aware datetime to Asia/Kolkata."""
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(IST)


def format_ist_date(dt: datetime) -> str:
    return to_ist(dt).strftime("%d %b %Y")


def format_ist_time(dt: datetime) -> str:
    return to_ist(dt).strftime("%I:%M %p IST")


def format_ist_datetime(dt: datetime) -> str:
    return to_ist(dt).strftime("%d %b %Y, %I:%M %p IST")
