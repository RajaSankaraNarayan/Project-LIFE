# 🌱 Project LIFE

> A full-stack, AI-powered system that transforms habits from private, easily ignorable tasks into a shared, gamified social experience.

![Project LIFE](https://img.shields.io/badge/Status-Hackathon_Ready-success?style=for-the-badge) ![React](https://img.shields.io/badge/Frontend-React_18-blue?style=flat-square&logo=react) ![FastAPI](https://img.shields.io/badge/Backend-FastAPI-009688?style=flat-square&logo=fastapi) ![SQLite](https://img.shields.io/badge/Database-SQLite-003B57?style=flat-square&logo=sqlite)

Project LIFE solves the modern habit-tracking problem. Most tools today are manual and lack accountability. LIFE introduces **automatic AI tracking**, **squad social feeds**, and a **gamified economy** to keep users consistent and honest. 

---

## 🚀 Features & Hackathon Tracks

### 1. 🤖 AI Track (Zero-Trust Verification)
Instead of trusting users to manually check off a habit, LIFE uses AI to verify it.
- **Gym Track:** Native browser webcam `getUserMedia` streams directly to the `google-generativeai` Vision API (`gemini-1.5-flash`). The AI returns a strict JSON verdict evaluating if gym equipment is actually in the picture.
- **Self-Study Track:** Generates a dynamic 3-question Multiple Choice Quiz based on the user's topic of study to verify actual knowledge retention.

### 2. ☁️ Infrastructure Track
Built for scalability with separated concerns.
- **FastAPI Microservices:** The backend connects disparate modules (`auth`, `habits`, `rewards`, `community`, `verify`) connected over a generic JSON schema.
- **State Integrity (SQLAlchemy):** Moved off a mock JSON store to a robust, ACID-compliant **SQLite (`life.db`)** database with fully modeled Pydantic schema validation.

### 3. 📱 Native Device Integration
- Uses native HTML5 `<video>` and `<canvas>` tags to directly access mobile/desktop hardware webcams for real-time gym check-ins.
- Implements a responsive, mobile-first **Tailwind CSS** grid that behaves exactly like a native app.

### 4. 👥 Social Tech Track
- **Jury Duty Engine:** If the Gemini Vision API is "borderline" (e.g. 50-84% confident) about a gym photo, it forwards the anonymized image to the `Jury Queue`, where peer users vote "Pass" or "Fail" to govern the community.
- **Live Squad Feed:** Users are instantly matched into Squads upon registration (`squad_code: SNUC26`) where they can view real-time habit updates of their friends.

---

## 🛠️ Architecture & Tech Stack

### Frontend
- **Framework:** React 18 (Vite)
- **Styling:** Tailwind CSS v3
- **State:** React Context API (`AuthContext`)
- **Routing:** React Router v6
- **Data Vis:** Recharts (Line & Bar charts)

### Backend
- **Framework:** Python 3.10+ & FastAPI
- **Database:** SQLite3 via SQLAlchemy ORM
- **AI Integration:** Google Generative AI SDK (`google-generativeai`)
- **Server:** Uvicorn ASGI

---

## 📦 How to Run Locally

### Prerequisites
- Node.js (v18+)
- Python (3.10+)

### 1. Start the Backend
```bash
cd backend
# Install dependencies
pip install fastapi uvicorn[standard] sqlalchemy pydantic google-generativeai pillow python-multipart

# Optional: Set your Gemini API Key for real AI vision tracking
# export GEMINI_API_KEY="your-api-key-here"

# Start the server (runs on port 8000)
python -m uvicorn main:app --reload --port 8000
```
> *Note: If `GEMINI_API_KEY` is not provided, the backend falls back to an algorithmic simulation for testing.*

### 2. Start the Frontend
```bash
cd frontend
# Install dependencies
npm install

# Start the Vite dev server (runs on port 5173)
npm run dev
```

### 3. Open the App
Visit [http://localhost:5173](http://localhost:5173). 
If it's your first time, click **Get Started** to register. New accounts automatically receive a **500-Point Signing Bonus**!

---

## 🧭 API Ecosystem

The FastAPI backend automatically generates interactive OpenAPI documentation.
Once running, visit: **[http://localhost:8000/docs](http://localhost:8000/docs)**

#### Core Routers:
- `POST /auth/register` — Registers user, initializes starting habits and 500pt bonus
- `POST /verify/gym` — Accepts base64 image payload, returns Gemini AI JSON verdict
- `POST /verify/leetcode/{username}` — Pings daily LeetCode activity stats
- `GET /community/leaderboard` — Formats top users sorted by economy points
- `POST /rewards/redeem` — ACID-compliant point deduction & coupon generation
