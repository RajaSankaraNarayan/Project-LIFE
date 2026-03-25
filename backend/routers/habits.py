from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from models import HabitCheckinRequest, User, UserHabit
from database import get_db
from ai_engine import compute_analytics
import json

router = APIRouter()

@router.get("/user/{user_id}")
def get_user_habits(user_id: int, db: Session = Depends(get_db)):
    habits_rows = db.query(UserHabit).filter(UserHabit.user_id == user_id).all()
    out = {}
    for h in habits_rows:
        out[h.track] = {
            "streak": h.streak,
            "today": h.today,
        }
        # merge arbitrary data (week, last_problem, topic)
        if isinstance(h.data, str):
            try: d = json.loads(h.data)
            except: d = {}
        else:
            d = h.data or {}
        out[h.track].update(d)
    return out

@router.post("/checkin")
def checkin(req: HabitCheckinRequest, db: Session = Depends(get_db)):
    habit = db.query(UserHabit).filter(UserHabit.user_id == req.user_id, UserHabit.track == req.track).first()
    if habit:
        habit.today = True
        habit.streak += 1
    
    user = db.query(User).filter(User.id == req.user_id).first()
    if user:
        user.points += req.points
        if user.points >= 10000: user.tier = 4
        elif user.points >= 5000: user.tier = 3
        elif user.points >= 1000: user.tier = 2
        else: user.tier = 1

    db.commit()
    return {"success": True, "points_awarded": req.points}

router_analytics = APIRouter()

@router_analytics.get("/user/{user_id}")
def get_analytics(user_id: int, db: Session = Depends(get_db)):
    habits = get_user_habits(user_id, db)
    chart_data = compute_analytics(habits)
    
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
        
    return {
        "chart": chart_data,
        "summary": {
            "total_points": user.points,
            "streak": user.streak,
            "tier": user.tier,
            "streak_tickets": user.streak_tickets,
        }
    }
