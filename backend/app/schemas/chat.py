from pydantic import BaseModel
from typing import Optional, List, Dict, Any

class ChatMessage(BaseModel):
    role: str  # 'user' | 'assistant'
    content: str
    timestamp: Optional[str] = None

class RelatedLink(BaseModel):
    label: str
    url: str
    description: Optional[str] = None

class ChatRequest(BaseModel):
    message: str
    conversation_history: Optional[List[Dict[str, str]]] = []
    user_role: Optional[str] = None
    current_page: Optional[str] = None

class ChatResponse(BaseModel):
    reply: str
    suggestions: List[str] = []
    related_links: List[RelatedLink] = []
    category: Optional[str] = "general"

class PromptSuggestion(BaseModel):
    category: str
    icon: str
    description: str
    prompts: List[str]
