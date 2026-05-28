from sqlalchemy import Column, Integer, String, DateTime, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)   # VARCHAR(50)
    email = Column(String(100), unique=True, index=True, nullable=False)     # VARCHAR(100)
    hashed_password = Column(String(255), nullable=False)                    # VARCHAR(255)
    full_name = Column(String(100), nullable=True)                           # VARCHAR(100)
    bio = Column(Text, nullable=True)                                        # TEXT
    avatar_url = Column(String(255), nullable=True)                          # VARCHAR(255)
    created_at = Column(DateTime, default=datetime.utcnow)

    posts = relationship("Post", back_populates="owner", cascade="all, delete")
    saved_posts = relationship("SavedPost", back_populates="user", cascade="all, delete")
    likes = relationship("Like", back_populates="user", cascade="all, delete")
    comments = relationship("Comment", back_populates="user", cascade="all, delete")
