# 🌟 Project LIFE: Core Features & Architecture

This document breaks down every feature, aspect, and verification flow that makes **Project LIFE** a robust, production-ready hackathon winner.

---

## 🔐 1. Authentication & Onboarding
Project LIFE implements a smooth, locally-persistent authentication system to securely sign users in.
- **Stateless Sessions:** Uses JSON Web Tokens (JWT) saved in browser `localStorage`. No heavy server-side session cookies are needed.
- **Smart Onboarding:** New users who register are immediately welcomed with a **500-point signing bonus** to kickstart their motivation, while adhering to a strict **0-day initial streak** to preserve fairness.
- **Reactive State:** The React `AuthContext` ensures the entire app re-renders instantly upon login without full page reloads.

---

## 📊 2. User Dashboard & Gamification
The dashboard acts as the user's command center to track their growth and economy.
- **Dynamic Tier System:** Users progress through ranks (`Rookie` ➡️ `Grind` ➡️ `Elite` ➡️ `Legend`). The progress bar visually tracks how many points are needed to jump to the next level.
- **Weekly Analytics:** Implements responsive **Recharts** line graphs. It queries the user's `habits` data from the SQLite database and plots their 7-day completion rate across all 3 tracks (Gym, LeetCode, Self-Help).
- **Economy Tracker:** A sticky top navigation bar prominently displays the current LIFE Points, giving users constant visibility into their purchasing power.

---

## 🎯 3. Zero-Trust Habit Verification (The 3 Tracks)
Instead of trusting users to click a checkbox, Project LIFE proves they did it.

### 🏋️ Sports Track (Gym Verification)
- **Native Webcam Access:** Connects directly to the user's camera hardware using HTML5 `getUserMedia`.
- **Real-Time Gemini AI:** Captures a snapshot, encodes it to base-64, and POSTs it to the FastAPI backend. The `/verify/gym` router sends the image to `google-generativeai` (Gemini 1.5 Flash), instructing it to reply in strict JSON format.
- **Confidence Scoring:** The AI assigns a 0-100% confidence score. 
  - `> 85%`: Auto-Pass. Awards points and streak.
  - `50 - 85%`: Borderline. Sent to the Jury.
  - `< 50%`: Auto-Fail. Habit streak resets.

### 💻 Study Track (LeetCode Auto-Sync)
- **API Polling:** Users input their LeetCode username. The backend pings the user's recent contest ratings and problem-completion stats.
- **Instant Proof:** Returns exactly which problem the user solved (e.g., *Two Sum (Easy)*) along with runtime stats, converting coding metrics directly into in-app LIFE points.

### 📚 Self-Help Track (Generative Quiz Engine)
- **Dynamic Active Recall:** A user types in what they just studied (e.g., "System Design", "Photosynthesis").
- **AI Quiz Generation:** The AI creates a custom, 3-question multiple-choice quiz on the spot.
- **Timed Pressure:** A 60-second countdown enforces urgency. Passing 2/3 questions verifies the habit and awards the daily streak.

---

## 👥 4. Social Tech & Community 
Habits are easier when friends hold you accountable.

### 🏛️ The Jury System
- **Democratic Verification:** If the Gemini AI cannot definitively verify a gym photo (a "borderline" score), it anonymously forwards the image to the Jury Queue.
- **Peer Voting:** Real users in the 'Community' tab vote whether the photo "Passes" or "Fails". Three total votes determine the user's habit fate, turning moderation into a gamified social activity.

### 🏆 Global Leaderboard
- Ranks the entire userbase dynamically based on total accumulated LIFE Points. Highly competitive users can directly compare their current Tier and Title.

### 🗣️ Squad Activity Feed
- A global timeline where users can see what their friends are doing in real time (e.g., *"Alex just verified a 45m Gym session"*, *"Sam leveled up to Elite"*). 

---

## 🎁 5. The Rewards Marketplace
A robust, real-world economy tied to user discipline.

- **Dynamic Eligibility:** A reward is only unlocked if the user meets **all three** backend conditions simultaneously:
  1. Have enough LIFE points.
  2. Have a high enough Tier level.
  3. Maintain the minimum contiguous gym/study streak (e.g., *Requires 30-Day Streak*).
- **ACID-Compliant Redemption:** Clicking "Redeem" fires a POST request to `/rewards/redeem`. The SQLAlchemy session locks the row, deducts the points, and yields the coupon code. If the server crashes mid-redemption, the SQL transaction rolls back to prevent the user from losing points without receiving the code.
- **Real-World Items (Simulated):** Includes discounts for MuscleBlaze, MyProtein, free AWS/DigitalOcean cloud credits, LeetCode Premium, and Audible books.

---

## 🛠️ 6. Technical Stack Summary
- **Frontend Layer:** React 18 (Vite), Tailwind CSS, Recharts, Axios.
- **Backend API:** FastAPI (Python), Uvicorn ASGI.
- **Data Persistence:** SQLite3, SQLAlchemy ORM, Pydantic type validation.
- **Artificial Intelligence:** Google Generative AI SDK (`gemini-1.5-flash`).
