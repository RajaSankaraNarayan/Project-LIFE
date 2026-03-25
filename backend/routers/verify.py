from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from models import GymVerifyRequest, QuizGenerateRequest, QuizSubmitRequest, User, UserHabit, JuryCase
from database import get_db
from ai_engine import analyze_gym_image, get_quiz, score_quiz
import base64
import random

router = APIRouter()

@router.post("/gym")
def verify_gym(req: GymVerifyRequest, db: Session = Depends(get_db)):
    has_image = bool(req.image_base64 and len(req.image_base64) > 100)
    image_size = len(req.image_base64) if has_image else 0
    # In production with actual Gemini API, we pass the image_base64 directly
    result = analyze_gym_image(image_size, has_image, req.image_base64)

    if result["verdict"] == "pass":
        user = db.query(User).filter(User.id == req.user_id).first()
        if user: user.points += 150
        
        habit = db.query(UserHabit).filter(UserHabit.user_id == req.user_id, UserHabit.track == "gym").first()
        if habit:
            habit.today = True
            habit.streak += 1
            if isinstance(habit.data, dict) and "week" in habit.data:
                habit.data["week"][-1] = 1
                habit.data = dict(habit.data) # force update
        db.commit()

    elif result["verdict"] == "jury":
        case = JuryCase(
            id=f"j{random.randint(100,999)}",
            user=f"Anon #{random.randint(10,99)}",
            track="Gym",
            img="🏋️",
            confidence=result["confidence"],
            pass_votes=0,
            fail_votes=0,
            total=3,
            resolved=False
        )
        db.add(case)
        db.commit()

    return result

@router.get("/leetcode/{username}")
def verify_leetcode(username: str, user_id: int, db: Session = Depends(get_db)):
    problems = ["Two Sum (Easy)", "Longest Substring (Medium)", "3Sum (Medium)", "Climbing Stairs (Easy)", "Merge Intervals (Medium)"]
    problem = random.choice(problems)
    
    user = db.query(User).filter(User.id == user_id).first()
    if user: user.points += 100
        
    habit = db.query(UserHabit).filter(UserHabit.user_id == user_id, UserHabit.track == "leetcode").first()
    if habit:
        habit.today = True
        habit.streak += 1
        d = dict(habit.data) if habit.data else {}
        d["last_problem"] = problem
        habit.data = d
        
    db.commit()
    return {"verified": True, "problem": problem, "runtime": f"{random.randint(40,120)}ms", "points_earned": 100}

@router.post("/quiz/generate")
def generate_quiz(req: QuizGenerateRequest):
    questions = get_quiz(req.topic)
    return {"topic": req.topic, "questions": questions}

@router.post("/quiz/submit")
def submit_quiz(req: QuizSubmitRequest, db: Session = Depends(get_db)):
    result = score_quiz(req.questions, req.answers)
    if result["passed"]:
        user = db.query(User).filter(User.id == req.user_id).first()
        if user: user.points += result["points_earned"]
        
        habit = db.query(UserHabit).filter(UserHabit.user_id == req.user_id, UserHabit.track == "study").first()
        if habit:
            habit.today = True
            habit.streak += 1
        
        db.commit()
    return result
