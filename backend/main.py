from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import auth, habits, verify, community, rewards, analytics
from database import init_db

app = FastAPI(title="Project LIFE API", version="1.0.0")

# Initialize database tables
init_db()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(habits.router, prefix="/habits", tags=["habits"])
app.include_router(verify.router, prefix="/verify", tags=["verify"])
app.include_router(community.router, prefix="/community", tags=["community"])
app.include_router(rewards.router, prefix="/rewards", tags=["rewards"])
app.include_router(analytics.router, prefix="/analytics", tags=["analytics"])

@app.get("/")
def root():
    return {"status": "LIFE API running", "version": "1.0.0"}
