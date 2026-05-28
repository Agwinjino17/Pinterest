from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# ── Auth Schemas ──────────────────────────────────────────────
class UserRegister(BaseModel):
    username: str
    email: EmailStr
    password: str
    full_name: Optional[str] = None


class UserLogin(BaseModel):
    email: str
    password: str


class Token(BaseModel):
    access_token: str
    token_type: str


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    full_name: Optional[str]
    bio: Optional[str]
    avatar_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


class UserUpdate(BaseModel):
    full_name: Optional[str] = None
    bio: Optional[str] = None
    avatar_url: Optional[str] = None


# ── Post Schemas ──────────────────────────────────────────────
class PostCreate(BaseModel):
    title: str
    description: Optional[str] = None
    category: Optional[str] = None


class PostOut(BaseModel):
    id: int
    title: str
    description: Optional[str]
    image_url: str
    category: Optional[str]
    owner_id: int
    created_at: datetime

    owner: UserOut

    likes_count: int = 0
    saves_count: int = 0
    comments_count: int = 0

    is_liked: bool = False
    is_saved: bool = False

    class Config:
        from_attributes = True


# ── Comment Schemas ───────────────────────────────────────────
class CommentCreate(BaseModel):
    content: str
    post_id: int


class CommentOut(BaseModel):
    id: int
    content: str
    post_id: int
    user_id: int
    created_at: datetime

    user: UserOut

    class Config:
        from_attributes = True