from pydantic import BaseModel, ConfigDict, EmailStr
from typing import Optional
from datetime import datetime

class UserRegister(BaseModel):
    full_name: str
    username: Optional[str] = None
    email: EmailStr
    password: str
    confirm_password: Optional[str] = None
    age_group: Optional[str] = "25-34"
    gender: Optional[str] = None
    role: Optional[str] = "USER"

class UserLogin(BaseModel):
    email: Optional[str] = None
    username: Optional[str] = None
    identifier: Optional[str] = None
    password: str
    remember_me: Optional[bool] = True

class RefreshRequest(BaseModel):
    refresh_token: Optional[str] = None

class ForgotPasswordRequest(BaseModel):
    identifier: str  # username or email

class ResetPasswordRequest(BaseModel):
    token: str
    new_password: str
    confirm_password: Optional[str] = None

class ChangePasswordRequest(BaseModel):
    current_password: str
    new_password: str
    confirm_password: Optional[str] = None

class AccountUpdateRequest(BaseModel):
    full_name: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: Optional[str] = None
    token_type: str = "bearer"
    expires_in: Optional[int] = None
    user: dict

class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: Optional[str] = None
    full_name: str
    email: str
    role_name: str
    age_group: Optional[str]
    gender: Optional[str]
    is_active: bool
    created_at: datetime
