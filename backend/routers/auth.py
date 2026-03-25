from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from datetime import datetime

from models import RegisterRequest, LoginRequest, User, UserHabit
from database import get_db

router = APIRouter()

def _token(uid: int):
    # Simple token: "life_{uid}" — in prod use JWT
    return f"life_{uid}"

def verify_token(token: str):
    if not token or not token.startswith("life_"):
        return None
    try:
        return int(token.split("_")[1])
    except:
        return None

@router.post("/register")
def register(req: RegisterRequest, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == req.email).first():
        raise HTTPException(400, "Email already registered")
    if len(req.password) < 6:
        raise HTTPException(400, "Password must be at least 6 characters")
    
    # New user: 0 streak, 500 points signing bonus
    user = User(
        username=req.name.lower().replace(" ", ""),
        email=req.email,
        password=req.password,
        name=req.name,
        points=500,  # signing bonus
        streak=0,    # 0 day streak
        tier=1,      # rookie
        streak_tickets=0,
        squad_code="SNUC26",
        created_at=datetime.now().isoformat()
    )
    db.add(user)
    db.commit()
    db.refresh(user)

    # Initialize habits
    habits = [
        UserHabit(user_id=user.id, track="gym", streak=0, data={"week": [0,0,0,0,0,0,0]}),
        UserHabit(user_id=user.id, track="leetcode", streak=0, data={"last_problem": ""}),
        UserHabit(user_id=user.id, track="study", streak=0, data={"topic": ""}),
        UserHabit(user_id=user.id, track="custom", streak=0, data={"desc": ""})
    ]
    db.add_all(habits)
    db.commit()

    u_dict = {c.name: getattr(user, c.name) for c in user.__table__.columns if c.name != "password"}
    return {"token": _token(user.id), "user": u_dict}

@router.post("/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == req.email).first()
    if not user or user.password != req.password:
        raise HTTPException(401, "Invalid email or password")
    
    u_dict = {c.name: getattr(user, c.name) for c in user.__table__.columns if c.name != "password"}
    return {"token": _token(user.id), "user": u_dict}

@router.get("/me/{token}")
def get_me(token: str, db: Session = Depends(get_db)):
    uid = verify_token(token)
    if not uid:
        raise HTTPException(401, "Invalid token")
    user = db.query(User).filter(User.id == uid).first()
    if not user:
        raise HTTPException(404, "User not found")
    
    u_dict = {c.name: getattr(user, c.name) for c in user.__table__.columns if c.name != "password"}
    return u_dict

