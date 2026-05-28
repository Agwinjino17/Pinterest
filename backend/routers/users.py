from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import List

from backend.core.security import get_current_user
from backend.core.database import get_db

from backend.models.user import User
from backend.models.post import Post, SavedPost

from backend.schemas.schemas import (
    UserOut,
    UserUpdate,
    PostOut
)

router = APIRouter()


@router.get("/{username}", response_model=UserOut)
def get_user_profile(
    username: str,
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.username == username)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return user


@router.get("/{username}/posts", response_model=List[PostOut])
def get_user_posts(
    username: str,
    db: Session = Depends(get_db)
):

    user = (
        db.query(User)
        .filter(User.username == username)
        .first()
    )

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    posts = (
        db.query(Post)
        .options(joinedload(Post.owner))
        .filter(Post.owner_id == user.id)
        .order_by(Post.created_at.desc())
        .all()
    )

    return posts


@router.get("/{username}/saved", response_model=List[PostOut])
def get_saved_posts(
    username: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    user = (
        db.query(User)
        .filter(User.username == username)
        .first()
    )

    if not user or user.id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    saved = (
        db.query(SavedPost)
        .filter(SavedPost.user_id == user.id)
        .all()
    )

    post_ids = [s.post_id for s in saved]

    posts = (
        db.query(Post)
        .options(joinedload(Post.owner))
        .filter(Post.id.in_(post_ids))
        .all()
    )

    return posts


@router.put("/me/update", response_model=UserOut)
def update_profile(
    data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    if data.full_name is not None:
        current_user.full_name = data.full_name

    if data.bio is not None:
        current_user.bio = data.bio

    if data.avatar_url is not None:
        current_user.avatar_url = data.avatar_url

    db.commit()
    db.refresh(current_user)

    return current_user