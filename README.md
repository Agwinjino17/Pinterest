# 📌 PinVault - Pinterest Clone

A full-stack Pinterest-style application built with **React (Vite)** on the frontend and **FastAPI** on the backend.  
Users can register, log in, create posts, comment, and upload images — all powered by a modern stack.

---

## 🚀 Tech Stack
- **Frontend**: React 18, Vite, React Router, Axios, Masonry Layout
- **Backend**: FastAPI, SQLAlchemy, Uvicorn
- **Database**: MySQL (via PyMySQL)
- **Other Tools**: Concurrently (for running frontend + backend together)

---

## 📂 Project Structure
pinterest-clone/
│
├── backend/
│   ├── main.py
│   ├── core/
│   │   └── database.py
│   ├── routers/
│   │   ├── auth.py
│   │   ├── posts.py
│   │   ├── users.py
│   │   └── comments.py
│   ├── models/
│   └── schemas/
│
├── frontend/
│   ├── src/
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
├── venv/
└── README.md

Code

---

## ⚙️ Setup Instructions

### 1. Clone the repository
```bash
git clone https://github.com/your-username/pinterest-clone.git
cd pinterest-clone
2. Backend setup
bash
cd backend
python -m venv venv
source venv/Scripts/activate   # On Windows
pip install -r requirements.txt
Create a .env file in backend/:

env
DATABASE_URL=mysql+pymysql://root:yourpassword@localhost:3306/pinvault
SECRET_KEY=pinvault-super-secret-key-change-in-production
Run the backend:

bash
uvicorn backend.main:app --reload
Backend will be available at:

API root → http://127.0.0.1:8000 (127.0.0.1 in Bing)

Docs → http://127.0.0.1:8000/docs (127.0.0.1 in Bing)

3. Frontend setup
bash
cd frontend
npm install
Run the frontend:

bash
npm run dev
Frontend will be available at:

http://localhost:5173

4. Run both together
From the frontend folder:

bash
npm run start-all
This launches:

Frontend → http://localhost:5173

Backend → http://127.0.0.1:8000 (127.0.0.1 in Bing)

🔗 API Routes
POST /api/auth/register → Register new user

POST /api/auth/login → Login

GET /api/posts → Fetch posts

POST /api/posts → Create post

GET /api/users/{id} → Get user profile

POST /api/comments → Add comment

🛠 Development Notes
Ensure MySQL is running locally with a database named pinvault.

All backend imports must use backend. prefix (e.g., from backend.core.database import get_db).

Use npm run start-all for full stack development convenience.

📜 License
MIT License © 2026 Your Name

Code

---

This README gives a clear **setup guide, structure overview, and usage instructions**.  

👉 Do you want me to also include a **section on proxy configuration in `vite.config.js`** so your frontend a
