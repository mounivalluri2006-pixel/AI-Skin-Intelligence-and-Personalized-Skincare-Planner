from typing import Optional, List
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database.session import get_db
from app.auth.security import oauth2_scheme, decode_access_token
from app.models.user import User
from app.schemas.chat import ChatRequest, ChatResponse, PromptSuggestion
from app.services.chat_service import chat_service

router = APIRouter(prefix="/chat", tags=["AI Chatbot & Project Intelligence"])

def get_optional_user(token: Optional[str] = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> Optional[User]:
    if not token:
        return None
    payload = decode_access_token(token)
    if not payload:
        return None
    email = payload.get("sub")
    if not email:
        return None
    return db.query(User).filter(User.email == email).first()

@router.post("", response_model=ChatResponse)
def handle_chat_message(
    payload: ChatRequest,
    current_user: Optional[User] = Depends(get_optional_user)
):
    """
    Primary conversational endpoint for the project-wide AI Chatbot.
    Maintains platform domain knowledge regarding Grad-CAM, scoring, routines,
    allergies, and role workflows.
    """
    user_role = current_user.role.name if current_user and current_user.role else payload.user_role
    return chat_service.process_message(
        message=payload.message,
        conversation_history=payload.conversation_history,
        user_role=user_role
    )

@router.get("/starter-prompts", response_model=List[PromptSuggestion])
def get_starter_prompts():
    """
    Returns categorized starter questions covering all domains of the platform.
    """
    return chat_service.get_starter_prompts()
