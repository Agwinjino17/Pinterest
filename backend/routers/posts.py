from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session, joinedload
from typing import Optional, List
import shutil
import uuid
import os

from backend.core.database import get_db
from backend.core.security import get_current_user

from backend.models.user import User
from backend.models.post import Post, SavedPost, Like

from backend.schemas.schemas import PostOut, PostCreate

router = APIRouter()

UPLOAD_DIR = "uploads"


def enrich_post(
    post: Post,
    db: Session,
    current_user: Optional[User] = None
) -> dict:

    p = post.__dict__.copy()

    p["likes_count"] = (
        db.query(Like)
        .filter(Like.post_id == post.id)
        .count()
    )

    p["saves_count"] = (
        db.query(SavedPost)
        .filter(SavedPost.post_id == post.id)
        .count()
    )

    p["comments_count"] = (
        len(post.comments) if post.comments else 0
    )

    p["is_liked"] = False
    p["is_saved"] = False

    if current_user:
        p["is_liked"] = (
            db.query(Like)
            .filter(
                Like.post_id == post.id,
                Like.user_id == current_user.id
            )
            .first()
            is not None
        )

        p["is_saved"] = (
            db.query(SavedPost)
            .filter(
                SavedPost.post_id == post.id,
                SavedPost.user_id == current_user.id
            )
            .first()
            is not None
        )

    return p


@router.get("/", response_model=List[PostOut])
def get_posts(
    skip: int = 0,
    limit: int = 20,
    category: Optional[str] = None,
    search: Optional[str] = None,
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(lambda: None)
):

    query = db.query(Post).options(
        joinedload(Post.owner),
        joinedload(Post.comments)
    )

    if category:
        query = query.filter(Post.category == category)

    if search:
        query = query.filter(Post.title.ilike(f"%{search}%"))

    posts = (
        query.order_by(Post.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

    return [enrich_post(p, db, current_user) for p in posts]


@router.post("/", status_code=201)
async def create_post(
    title: str = Form(...),
    description: Optional[str] = Form(None),
    category: Optional[str] = Form(None),
    image: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    os.makedirs(UPLOAD_DIR, exist_ok=True)

    ext = image.filename.split(".")[-1]
    filename = f"{uuid.uuid4()}.{ext}"

    filepath = os.path.join(UPLOAD_DIR, filename)

    with open(filepath, "wb") as f:
        shutil.copyfileobj(image.file, f)

    post = Post(
        title=title,
        description=description,
        category=category,
        image_url=f"/uploads/{filename}",
        owner_id=current_user.id
    )

    db.add(post)
    db.commit()
    db.refresh(post)

    post = (
        db.query(Post)
        .options(
            joinedload(Post.owner),
            joinedload(Post.comments)
        )
        .filter(Post.id == post.id)
        .first()
    )

    return enrich_post(post, db, current_user)


@router.get("/{post_id}", response_model=PostOut)
def get_post(
    post_id: int,
    db: Session = Depends(get_db)
):

    post = (
        db.query(Post)
        .options(
            joinedload(Post.owner),
            joinedload(Post.comments)
        )
        .filter(Post.id == post_id)
        .first()
    )

    if not post:
        raise HTTPException(
            status_code=404,
            detail="Post not found"
        )

    return enrich_post(post, db)


@router.delete("/{post_id}", status_code=204)
def delete_post(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    post = (
        db.query(Post)
        .filter(Post.id == post_id)
        .first()
    )

    if not post:
        raise HTTPException(
            status_code=404,
            detail="Post not found"
        )

    if post.owner_id != current_user.id:
        raise HTTPException(
            status_code=403,
            detail="Not authorized"
        )

    db.delete(post)
    db.commit()


@router.post("/{post_id}/like")
def toggle_like(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    existing = (
        db.query(Like)
        .filter(
            Like.post_id == post_id,
            Like.user_id == current_user.id
        )
        .first()
    )

    if existing:
        db.delete(existing)
        db.commit()
        return {"liked": False}

    like = Like(
        post_id=post_id,
        user_id=current_user.id
    )

    db.add(like)
    db.commit()

    return {"liked": True}


@router.post("/{post_id}/save")
def toggle_save(
    post_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):

    existing = (
        db.query(SavedPost)
        .filter(
            SavedPost.post_id == post_id,
            SavedPost.user_id == current_user.id
        )
        .first()
    )

    if existing:
        db.delete(existing)
        db.commit()
        return {"saved": False}

    save = SavedPost(
        post_id=post_id,
        user_id=current_user.id
    )

    db.add(save)
    db.commit()

    return {"saved": True}