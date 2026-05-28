# ✦ PinVault — Pinterest-Inspired Platform

A full-stack Pinterest-inspired visual content platform built with **FastAPI + PostgreSQL + React**.

---

## 🛠️ Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Frontend   | React 18 + Vite + React Router v6 |
| Backend    | FastAPI (Python)                  |
| Database   | PostgreSQL + SQLAlchemy ORM       |
| Auth       | JWT (python-jose + passlib/bcrypt)|
| Styling    | Custom CSS (Dark luxury theme)    |
| Images     | Local file upload                 |

---

## ✅ Features Implemented

### Authentication
- [x] User Registration & Login
- [x] JWT-based auth with auto-refresh
- [x] Protected routes
- [x] Persistent session (localStorage)

### Feed & Posts
- [x] Masonry grid layout (Pinterest-style)
- [x] Infinite scroll pagination
- [x] Image upload with preview & drag-drop
- [x] Category filtering
- [x] Search by title
- [x] Post detail page

### Social Features
- [x] Like / Unlike posts
- [x] Save / Unsave posts
- [x] Comments (add & delete)
- [x] User profiles

### UI/UX
- [x] Dark luxury aesthetic
- [x] Responsive mobile-first design
- [x] Skeleton loaders
- [x] Smooth animations & hover effects
- [x] Toast notifications
- [x] Drag-and-drop image upload

---

## 🚀 Setup & Run

### Prerequisites
- Python 3.10+
- Node.js 18+
- PostgreSQL running locally

### 1. Database
```sql
CREATE DATABASE pinvault;
```

### 2. Backend
```bash
cd backend
python -m venv venv
source venv/bin/activate       # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Edit .env with your DB credentials
cp .env .env.local

uvicorn main:app --reload --port 8000
```

Backend runs at: http://localhost:8000
API docs: http://localhost:8000/docs

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:5173

---

## 📁 Project Structure

```
pinterest-clone/
├── backend/
│   ├── main.py              # App entry point
│   ├── requirements.txt
│   ├── .env
│   ├── core/
│   │   ├── database.py      # DB connection
│   │   └── security.py      # JWT + password hashing
│   ├── models/
│   │   ├── user.py          # User model
│   │   └── post.py          # Post, Like, SavedPost, Comment models
│   ├── schemas/
│   │   └── schemas.py       # Pydantic schemas
│   └── routers/
│       ├── auth.py          # /api/auth/*
│       ├── posts.py         # /api/posts/*
│       ├── users.py         # /api/users/*
│       └── comments.py      # /api/comments/*
│
└── frontend/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── main.jsx
        ├── index.css         # Global styles + CSS variables
        ├── api/index.js      # Axios API client
        ├── context/
        │   └── AuthContext.jsx
        ├── components/
        │   ├── layout/
        │   │   └── Navbar.jsx
        │   └── post/
        │       └── PostCard.jsx
        └── pages/
            ├── Home.jsx      # Feed + infinite scroll
            ├── Login.jsx
            ├── Register.jsx
            ├── CreatePost.jsx
            ├── PostDetail.jsx
            └── Profile.jsx
```

---

## 🔗 API Endpoints

| Method | Endpoint                    | Description         | Auth |
|--------|-----------------------------|---------------------|------|
| POST   | /api/auth/register          | Register user       | ❌   |
| POST   | /api/auth/login             | Login + get token   | ❌   |
| GET    | /api/auth/me                | Current user        | ✅   |
| GET    | /api/posts                  | Get posts feed      | ❌   |
| POST   | /api/posts                  | Create post         | ✅   |
| GET    | /api/posts/{id}             | Get post detail     | ❌   |
| DELETE | /api/posts/{id}             | Delete post         | ✅   |
| POST   | /api/posts/{id}/like        | Toggle like         | ✅   |
| POST   | /api/posts/{id}/save        | Toggle save         | ✅   |
| GET    | /api/users/{username}       | User profile        | ❌   |
| GET    | /api/users/{username}/posts | User's posts        | ❌   |
| GET    | /api/users/{username}/saved | Saved posts         | ✅   |
| POST   | /api/comments               | Add comment         | ✅   |
| GET    | /api/comments/post/{id}     | Get post comments   | ❌   |
| DELETE | /api/comments/{id}          | Delete comment      | ✅   |

---

## 👨‍💻 Built by Agwin Jino J
- Stack: FastAPI + PostgreSQL + React + Vite
- Duration: 3 Hours
