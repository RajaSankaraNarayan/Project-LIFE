from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from models import JuryVoteRequest, User, JuryCase
from database import get_db

router = APIRouter()

@router.get("/leaderboard")
def get_leaderboard(db: Session = Depends(get_db)):
    users = db.query(User).order_by(User.points.desc()).all()
    tiers = {1: {"name": "Rookie", "emoji": "🌱"}, 2: {"name": "Grind", "emoji": "⚡"},
             3: {"name": "Elite", "emoji": "💎"}, 4: {"name": "Legend", "emoji": "👑"}}
             
    board = []
    for i, u in enumerate(users):
        t = u.tier
        board.append({
            "id": u.id, "name": u.name, "initials": "".join([x[0].upper() for x in u.name.split()[:2]]) if u.name else "U",
            "color": ["#9b59b6", "#3498db", "#00e5cc", "#e91e8c", "#2ecc71"][i % 5],
            "points": u.points, "streak": u.streak, "tier": u.tier,
            "tier_name": tiers.get(t, tiers[1])["name"],
            "tier_emoji": tiers.get(t, tiers[1])["emoji"],
            "rank": i + 1
        })
    return board[:10]

@router.get("/jury")
def get_jury(db: Session = Depends(get_db)):
    cases = db.query(JuryCase).filter(JuryCase.resolved == False).all()
    return [{"id": c.id, "user": c.user, "track": c.track, "img": c.img, 
             "confidence": c.confidence, "pass_votes": c.pass_votes, "fail_votes": c.fail_votes,
             "total": c.total, "resolved": c.resolved} for c in cases]

@router.post("/jury/vote")
def vote_jury(req: JuryVoteRequest, db: Session = Depends(get_db)):
    case = db.query(JuryCase).filter(JuryCase.id == req.jury_id).first()
    if not case:
        raise HTTPException(404, "Jury case not found")
        
    if req.vote == "pass":
        case.pass_votes += 1
    else:
        case.fail_votes += 1
        
    total = case.pass_votes + case.fail_votes
    if total >= case.total:
        case.resolved = True
        
    # Award voter
    voter = db.query(User).filter(User.id == req.user_id).first()
    if voter:
        voter.streak_tickets += 1
        voter.points += 50
        if voter.points >= 10000: voter.tier = 4
        elif voter.points >= 5000: voter.tier = 3
        elif voter.points >= 1000: voter.tier = 2
        else: voter.tier = 1

    db.commit()
    db.refresh(case)
    return {"success": True, "case": {"id": case.id, "pass_votes": case.pass_votes, "fail_votes": case.fail_votes, "total": case.total, "resolved": case.resolved}, "ticket_awarded": True}

@router.get("/squad/{user_id}")
def get_squad(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
        
    code = user.squad_code
    squad_members = db.query(User).filter(User.squad_code == code).order_by(User.points.desc()).all()
    
    return {
        "squad_code": code,
        "members": [{"id": m.id, "name": m.name, "points": m.points, "streak": m.streak} for m in squad_members]
    }
