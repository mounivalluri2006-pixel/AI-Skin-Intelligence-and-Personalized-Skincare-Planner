import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Response, Cookie, Body
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.config import settings
from app.database.session import get_db
from app.models.user import User, Role, AuditLog
from app.models.skin import UserProfile, SkinProfile
from app.schemas.auth import (
    UserRegister,
    UserLogin,
    TokenResponse,
    RefreshRequest,
    ForgotPasswordRequest,
    ResetPasswordRequest,
    ChangePasswordRequest,
    AccountUpdateRequest,
)
from app.auth.security import (
    hash_password,
    verify_password,
    create_access_token,
    create_refresh_token,
    verify_and_rotate_refresh_token,
    revoke_refresh_token,
    revoke_all_user_refresh_tokens,
    create_password_reset_token,
    consume_password_reset_token,
    get_current_user,
)
from app.services.notification_service import generate_daily_notifications_for_user

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/auth", tags=["Authentication"])

REFRESH_COOKIE_NAME = "skincare_refresh_token"


def _set_refresh_cookie(response: Response, refresh_token: str, remember_me: bool) -> None:
    max_age = (settings.REFRESH_TOKEN_REMEMBER_DAYS * 86400) if remember_me else None
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=refresh_token,
        httponly=True,
        samesite="lax",
        secure=settings.COOKIE_SECURE,
        max_age=max_age,
        path="/",
    )


def _find_user_by_identifier(db: Session, identifier: str) -> Optional[User]:
    cleaned = (identifier or "").strip().lower()
    if not cleaned:
        return None
    user = db.query(User).filter(func.lower(User.username) == cleaned).first()
    if not user:
        user = db.query(User).filter(func.lower(User.email) == cleaned).first()
    return user


def _build_auth_payload(user: User, access_token: str, refresh_token: str) -> dict:
    onboarding_completed = user.user_profile.onboarding_completed if user.user_profile else False
    return {
        "access_token": access_token,
        "refresh_token": refresh_token,
        "token_type": "bearer",
        "expires_in": settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": {
            "id": user.id,
            "username": user.username or user.full_name,
            "full_name": user.full_name,
            "email": user.email,
            "role_name": user.role_name,
            "age_group": user.age_group,
            "gender": user.gender,
            "onboarding_completed": onboarding_completed,
        },
    }


@router.post("/register", response_model=TokenResponse)
def register(user_in: UserRegister, response: Response, db: Session = Depends(get_db)):
    email_lower = user_in.email.strip().lower()
    existing_email = db.query(User).filter(func.lower(User.email) == email_lower).first()
    if existing_email:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="An account with this email address already exists."
        )

    if user_in.confirm_password is not None and user_in.password != user_in.confirm_password:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Passwords do not match."
        )

    if len(user_in.password) < 8:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Password must be at least 8 characters long."
        )

    desired_username = (user_in.username or "").strip()
    if desired_username:
        existing_username = db.query(User).filter(func.lower(User.username) == desired_username.lower()).first()
        if existing_username:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="This username is already taken."
            )
    else:
        base_name = email_lower.split("@")[0]
        candidate = base_name
        suffix = 1
        while db.query(User).filter(func.lower(User.username) == candidate.lower()).first():
            suffix += 1
            candidate = f"{base_name}{suffix}"
        desired_username = candidate

    # Self-registration is always assigned USER role for security
    role = db.query(Role).filter(Role.name == "USER").first()
    if not role:
        role = Role(name="USER", description="Standard skincare wellness user")
        db.add(role)
        db.commit()
        db.refresh(role)

    new_user = User(
        username=desired_username,
        full_name=user_in.full_name.strip(),
        email=email_lower,
        hashed_password=hash_password(user_in.password),
        role_name=role.name,
        role_id=role.id,
        age_group=user_in.age_group,
        gender=user_in.gender,
        is_active=True
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    user_prof = UserProfile(user_id=new_user.id, onboarding_completed=False, monthly_budget=1500.0)
    skin_prof = SkinProfile(user_id=new_user.id)
    db.add_all([user_prof, skin_prof])
    db.add(AuditLog(user_id=new_user.id, action="USER_REGISTERED", details=f"Role: {role.name}, username: {new_user.username}"))
    db.commit()
    db.refresh(new_user)

    try:
        generate_daily_notifications_for_user(db, new_user)
    except Exception as exc:
        logger.warning("Could not seed initial notification for user %s: %s", new_user.id, exc)

    token = create_access_token({"sub": new_user.email, "role": new_user.role_name, "id": new_user.id})
    refresh_token = create_refresh_token(db, new_user.id, remember_me=True)
    _set_refresh_cookie(response, refresh_token, remember_me=True)

    return _build_auth_payload(new_user, token, refresh_token)


@router.post("/login", response_model=TokenResponse)
def login(login_data: UserLogin, response: Response, db: Session = Depends(get_db)):
    identifier = login_data.identifier or login_data.username or login_data.email or ""
    if not identifier.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Please enter your username or email address."
        )

    user = _find_user_by_identifier(db, identifier)
    if not user or not verify_password(login_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid username/email or password."
        )
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="This account has been deactivated by an administrator."
        )

    remember_me = True if login_data.remember_me is None else bool(login_data.remember_me)
    token = create_access_token({"sub": user.email, "role": user.role_name, "id": user.id})
    refresh_token = create_refresh_token(db, user.id, remember_me=remember_me)
    _set_refresh_cookie(response, refresh_token, remember_me=remember_me)

    db.add(AuditLog(user_id=user.id, action="USER_LOGIN", details=f"Role: {user.role_name}, remember_me={remember_me}"))
    db.commit()

    # Ensure today's role-specific daily notifications exist for this user
    try:
        generate_daily_notifications_for_user(db, user)
    except Exception as exc:
        logger.warning("Daily notification check failed on login for user %s: %s", user.id, exc)

    return _build_auth_payload(user, token, refresh_token)


@router.post("/demo-login/{role_name}", response_model=TokenResponse)
def demo_login(role_name: str, response: Response, db: Session = Depends(get_db)):
    """Disabled by default for security. Set ENABLE_DEMO_LOGIN=true only in isolated demos."""
    if not settings.ENABLE_DEMO_LOGIN:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Passwordless demo login is disabled. Please sign in with your username and password."
        )

    role_map = {
        "user": "user@skincare.ai",
        "consultant": "consultant@skincare.ai",
        "dermatologist": "dermatologist@skincare.ai",
        "admin": "admin@skincare.ai"
    }
    target_email = role_map.get(role_name.lower())
    if not target_email:
        raise HTTPException(status_code=400, detail="Invalid role.")

    user = db.query(User).filter(User.email == target_email).first()
    if not user or not user.is_active:
        raise HTTPException(status_code=404, detail="Account unavailable.")

    token = create_access_token({"sub": user.email, "role": user.role_name, "id": user.id})
    refresh_token = create_refresh_token(db, user.id, remember_me=True)
    _set_refresh_cookie(response, refresh_token, remember_me=True)
    return _build_auth_payload(user, token, refresh_token)


@router.post("/forgot-password")
def forgot_password(payload: ForgotPasswordRequest, db: Session = Depends(get_db)):
    identifier = (payload.identifier or "").strip()
    if not identifier:
        raise HTTPException(status_code=400, detail="Please enter your username or email address.")

    user = _find_user_by_identifier(db, identifier)
    generic_message = "If an active account matches that username or email, password reset instructions have been issued."

    if not user or not user.is_active:
        return {"message": generic_message, "expires_in_minutes": settings.PASSWORD_RESET_EXPIRE_MINUTES}

    reset_token = create_password_reset_token(db, user.id)
    db.add(AuditLog(user_id=user.id, action="PASSWORD_RESET_REQUESTED", details=f"Username: {user.username}"))
    db.commit()

    logger.info("[Auth] Password reset token issued for user '%s' (valid %d min).", user.username, settings.PASSWORD_RESET_EXPIRE_MINUTES)

    result = {
        "message": generic_message,
        "expires_in_minutes": settings.PASSWORD_RESET_EXPIRE_MINUTES,
    }
    # In local development without SMTP, return token so reset flow can be completed & tested
    if settings.ENV.lower() == "development":
        result["dev_reset_token"] = reset_token
    return result


@router.post("/reset-password")
def reset_password(payload: ResetPasswordRequest, db: Session = Depends(get_db)):
    if payload.confirm_password is not None and payload.new_password != payload.confirm_password:
        raise HTTPException(status_code=400, detail="New passwords do not match.")
    if len(payload.new_password or "") < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters long.")

    user = consume_password_reset_token(db, payload.token)
    if not user:
        raise HTTPException(status_code=400, detail="Invalid or expired password reset token.")

    user.hashed_password = hash_password(payload.new_password)
    revoke_all_user_refresh_tokens(db, user.id)
    db.add(AuditLog(user_id=user.id, action="PASSWORD_RESET_COMPLETED", details=f"Username: {user.username}"))
    db.commit()

    return {"message": "Your password has been reset successfully. Please sign in with your new password."}


@router.post("/change-password")
def change_password(
    payload: ChangePasswordRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(payload.current_password, current_user.hashed_password):
        raise HTTPException(status_code=400, detail="Current password is incorrect.")
    if payload.confirm_password is not None and payload.new_password != payload.confirm_password:
        raise HTTPException(status_code=400, detail="New passwords do not match.")
    if len(payload.new_password or "") < 8:
        raise HTTPException(status_code=400, detail="New password must be at least 8 characters long.")
    if payload.current_password == payload.new_password:
        raise HTTPException(status_code=400, detail="New password must be different from your current password.")

    current_user.hashed_password = hash_password(payload.new_password)
    revoke_all_user_refresh_tokens(db, current_user.id)
    db.add(AuditLog(user_id=current_user.id, action="PASSWORD_CHANGED", details=f"Username: {current_user.username}"))
    db.commit()
    return {"message": "Password updated successfully."}


@router.put("/profile")
def update_account_info(
    payload: AccountUpdateRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    name = (payload.full_name or "").strip()
    if len(name) < 2:
        raise HTTPException(status_code=400, detail="Display name must be at least 2 characters long.")
    current_user.full_name = name
    db.add(AuditLog(user_id=current_user.id, action="ACCOUNT_PROFILE_UPDATED", details=f"Updated display name"))
    db.commit()
    db.refresh(current_user)
    return {
        "message": "Personal details updated successfully.",
        "user": {
            "id": current_user.id,
            "username": current_user.username or current_user.full_name,
            "full_name": current_user.full_name,
            "email": current_user.email,
            "role_name": current_user.role_name,
            "age_group": current_user.age_group,
            "gender": current_user.gender,
            "onboarding_completed": current_user.user_profile.onboarding_completed if current_user.user_profile else False,
        }
    }


@router.post("/refresh", response_model=TokenResponse)
def refresh_session(
    response: Response,
    req: Optional[RefreshRequest] = Body(default=None),
    cookie_refresh_token: Optional[str] = Cookie(default=None, alias=REFRESH_COOKIE_NAME),
    db: Session = Depends(get_db)
):
    raw_token = (req.refresh_token if req and req.refresh_token else None) or cookie_refresh_token
    result = verify_and_rotate_refresh_token(db, raw_token or "")
    if not result:
        response.delete_cookie(key=REFRESH_COOKIE_NAME, path="/")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Session refresh token is invalid or expired. Please sign in again."
        )

    user, new_refresh_token, remember_me = result
    new_access_token = create_access_token({"sub": user.email, "role": user.role_name, "id": user.id})
    _set_refresh_cookie(response, new_refresh_token, remember_me=remember_me)

    return _build_auth_payload(user, new_access_token, new_refresh_token)


@router.post("/logout")
def logout_session(
    response: Response,
    req: Optional[RefreshRequest] = Body(default=None),
    cookie_refresh_token: Optional[str] = Cookie(default=None, alias=REFRESH_COOKIE_NAME),
    db: Session = Depends(get_db)
):
    raw_token = (req.refresh_token if req and req.refresh_token else None) or cookie_refresh_token
    revoke_refresh_token(db, raw_token)
    response.delete_cookie(key=REFRESH_COOKIE_NAME, path="/")
    return {"message": "Logged out safely. Your account and skin history remain preserved."}


@router.get("/me")
def get_me(current_user: User = Depends(get_current_user)):
    onboarding_completed = current_user.user_profile.onboarding_completed if current_user.user_profile else False
    return {
        "id": current_user.id,
        "username": current_user.username or current_user.full_name,
        "full_name": current_user.full_name,
        "email": current_user.email,
        "role_name": current_user.role_name,
        "age_group": current_user.age_group,
        "gender": current_user.gender,
        "onboarding_completed": onboarding_completed,
        "created_at": current_user.created_at
    }
