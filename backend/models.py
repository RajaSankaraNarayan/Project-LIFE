from pydantic import BaseModel
from typing import Optional, List, Any
from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, JSON
from database import Base

# --- SQLAlchemy Models ---

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    password = Column(String)
    name = Column(String)
    points = Column(Integer, default=0)
    streak = Column(Integer, default=0)
    tier = Column(Integer, default=1)
    streak_tickets = Column(Integer, default=0)
    squad_code = Column(String, default="SNUC26")
    created_at = Column(String)

class UserHabit(Base):
    __tablename__ = "user_habits"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    track = Column(String)  # gym, leetcode, study, custom
    streak = Column(Integer, default=0)
    today = Column(Boolean, default=False)
    data = Column(JSON, default=dict)

class JuryCase(Base):
    __tablename__ = "jury_queue"
    id = Column(String, primary_key=True)
    user = Column(String)
    track = Column(String)
    img = Column(String)
    confidence = Column(Integer)
    pass_votes = Column(Integer, default=0)
    fail_votes = Column(Integer, default=0)
    total = Column(Integer, default=5)
    resolved = Column(Boolean, default=False)

class RedeemedReward(Base):
    __tablename__ = "redeemed_rewards"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    reward_id = Column(String)

# --- Pydantic Schemas ---

class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str

class LoginRequest(BaseModel):
    email: str
    password: str

class GymVerifyRequest(BaseModel):
    image_base64: Optional[str] = None
    user_id: int

class QuizGenerateRequest(BaseModel):
    topic: str
    user_id: int

class QuizSubmitRequest(BaseModel):
    user_id: int
    questions: List[Any]
    answers: List[int]

class JuryVoteRequest(BaseModel):
    jury_id: str
    vote: str  # "pass" or "fail"
    user_id: int

class RedeemRequest(BaseModel):
    reward_id: str
    user_id: int

class HabitCheckinRequest(BaseModel):
    user_id: int
    track: str  # "gym" | "leetcode" | "study" | "custom"
    points: int
