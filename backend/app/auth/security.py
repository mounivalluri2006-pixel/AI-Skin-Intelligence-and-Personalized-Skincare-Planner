import bcrypt
import hashlib
import secrets
import jwt
from datetime import timedelta
from typing import Optional, Tuple
from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session
from app.config import settings
from app.database.session import get_db
from app.models.user import User, RefreshToken, PasswordResetToken
from app.utils.time_utils import utc_now

oauth2_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False)

def hash_password(password: str) -> str:
    # Truncate password to 72 bytes as per bcrypt spec
    pwd_bytes = password.encode('utf-8')[:72]
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(pwd_bytes, salt).decode('utf-8')

def verify_password(plain_password: str, hashed_password: str) -> bool:
    try:
        pwd_bytes = plain_password.encode('utf-8')[:72]
        hash_bytes = hashed_password.encode('utf-8')
        return bcrypt.checkpw(pwd_bytes, hash_bytes)
    except Exception:
        return False

def _hash_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.encode('utf-8')).hexdigest()

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None) -> str:
    to_encode = data.copy()
    now = utc_now()
    if expires_delta:
        expire = now + expires_delta
    else:
        expire = now + timedelta(minutes=settings.ACCESS_TOKEN_EXPIRE_MINUTES)
    to_encode.update({"exp": expire, "type": "access"})
    encoded_jwt = jwt.encode(to_encode, settings.JWT_SECRET, algorithm=settings.JWT_ALGORITHM)
    return encoded_jwt

def create_refresh_token(db: Session, user_id: int, remember_me: bool = True) -> str:
    raw_token = secrets.token_urlsafe(48)
    days = settings.REFRESH_TOKEN_REMEMBER_DAYS if remember_me else settings.REFRESH_TOKEN_EXPIRE_DAYS
    now = utc_now()
    expires_at = now + timedelta(days=days)
    rec = RefreshToken(
        user_id=user_id,
        token_hash=_hash_token(raw_token),
        remember_me=bool(remember_me),
        expires_at=expires_at,
        revoked=False,
        last_used_at=now,
    )
    db.add(rec)
    db.commit()
    return raw_token

def verify_and_rotate_refresh_token(db: Session, raw_token: str) -> Optional[Tuple[User, str, bool]]:
    if not raw_token:
        return None
    token_hash = _hash_token(raw_token)
    rec = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if not rec or rec.revoked:
        return None
    now = utc_now()
    if rec.expires_at <= now:
        return None
    user = db.query(User).filter(User.id == rec.user_id).first()
    if not user or not user.is_active:
        return None

    remember_me = bool(rec.remember_me)
    rec.revoked = True
    rec.last_used_at = now
    db.commit()

    new_raw_token = create_refresh_token(db, user.id, remember_me=remember_me)
    return user, new_raw_token, remember_me

def revoke_refresh_token(db: Session, raw_token: Optional[str]) -> None:
    if not raw_token:
        return
    token_hash = _hash_token(raw_token)
    rec = db.query(RefreshToken).filter(RefreshToken.token_hash == token_hash).first()
    if rec and not rec.revoked:
        rec.revoked = True
        db.commit()

def revoke_all_user_refresh_tokens(db: Session, user_id: int) -> None:
    db.query(RefreshToken).filter(
        RefreshToken.user_id == user_id,
        RefreshToken.revoked == False
    ).update({"revoked": True})
    db.commit()

def create_password_reset_token(db: Session, user_id: int) -> str:
    # Invalidate previous unused reset tokens for this user
    db.query(PasswordResetToken).filter(
        PasswordResetToken.user_id == user_id,
        PasswordResetToken.used == False
    ).update({"used": True})

    raw_token = secrets.token_urlsafe(32)
    expires_at = utc_now() + timedelta(minutes=settings.PASSWORD_RESET_EXPIRE_MINUTES)
    rec = PasswordResetToken(
        user_id=user_id,
        token_hash=_hash_token(raw_token),
        expires_at=expires_at,
        used=False,
    )
    db.add(rec)
    db.commit()
    return raw_token

def consume_password_reset_token(db: Session, raw_token: str) -> Optional[User]:
    if not raw_token:
        return None
    token_hash = _hash_token(raw_token.strip())
    rec = db.query(PasswordResetToken).filter(PasswordResetToken.token_hash == token_hash).first()
    if not rec or rec.used:
        return None
    if rec.expires_at <= utc_now():
        return None
    user = db.query(User).filter(User.id == rec.user_id).first()
    if not user or not user.is_active:
        return None
    rec.used = True
    db.commit()
    return user

def decode_access_token(token: str) -> Optional[dict]:
    try:
        payload = jwt.decode(token, settings.JWT_SECRET, algorithms=[settings.JWT_ALGORITHM])
        return payload
    except jwt.PyJWTError:
        return None

def get_current_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> User:
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    if not token:
        raise credentials_exception
    payload = decode_access_token(token)
    if payload is None:
        raise credentials_exception
    email: str = payload.get("sub")
    if email is None:
        raise credentials_exception
    user = db.query(User).filter(User.email == email).first()
    if user is None or not user.is_active:
        raise credentials_exception
    return user

def require_role(*allowed_roles):
    allowed = {r.upper() for r in allowed_roles}
    def role_checker(current_user: User = Depends(get_current_user)) -> User:
        if (current_user.role_name or "").upper() not in allowed:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail=f"Access denied. Requires role: {', '.join(sorted(allowed))}"
            )
        return current_user
    return role_checker
