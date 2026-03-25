from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session
from models import RedeemRequest, User, RedeemedReward
from database import get_db

router = APIRouter()

REWARDS_CATALOG = [
    {"id": "muscleblaze", "track": "sports", "brand": "MuscleBlaze", "emoji": "💪",
     "title": "20% Off Whey Protein / Creatine", "pts_cost": 0, "streak_req": 30, "tier_req": 2,
     "coupon": "LIFE-MB20-2026", "expiry": "Valid 30 days from redeem"},
    {"id": "myprotein", "track": "sports", "brand": "MyProtein", "emoji": "🥛",
     "title": "25% Off Supplements", "pts_cost": 0, "streak_req": 30, "tier_req": 2,
     "coupon": "LIFE-MP25-2026", "expiry": "Valid 30 days from redeem"},
    {"id": "cultfit", "track": "sports", "brand": "Cult.fit", "emoji": "🏟️",
     "title": "Free Weekend Gym Pass", "pts_cost": 5000, "streak_req": 0, "tier_req": 4,
     "coupon": "LIFE-CULT-WKD", "expiry": "Valid this weekend"},
    {"id": "aws", "track": "study", "brand": "AWS", "emoji": "☁️",
     "title": "$50 AWS Cloud Credits", "pts_cost": 0, "streak_req": 0, "tier_req": 3,
     "coupon": "AWS-LIFE-ELITE-50", "expiry": "6 months validity"},
    {"id": "digitalocean", "track": "study", "brand": "DigitalOcean", "emoji": "🌊",
     "title": "$50 DigitalOcean Credits", "pts_cost": 0, "streak_req": 0, "tier_req": 3,
     "coupon": "DO-LIFE-ELITE-2026", "expiry": "3 months validity"},
    {"id": "leetcode_prem", "track": "study", "brand": "LeetCode", "emoji": "🧑‍💻",
     "title": "1-Month LeetCode Premium", "pts_cost": 0, "streak_req": 30, "tier_req": 2,
     "coupon": "LIFE-LC-PREM-30", "expiry": "30 days from activation"},
    {"id": "github_copilot", "track": "study", "brand": "GitHub Copilot", "emoji": "🤖",
     "title": "1-Month GitHub Copilot", "pts_cost": 0, "streak_req": 20, "tier_req": 2,
     "coupon": "LIFE-GH-COP-30", "expiry": "30 days from activation"},
    {"id": "coffee", "track": "study", "brand": "Campus Café", "emoji": "☕",
     "title": "Free Black Coffee", "pts_cost": 5000, "streak_req": 0, "tier_req": 1,
     "coupon": "LIFE-CAFE-BLK", "expiry": "Finals week only"},
    {"id": "notion", "track": "selfhelp", "brand": "Notion", "emoji": "📝",
     "title": "3 Months Notion Pro", "pts_cost": 2000, "streak_req": 7, "tier_req": 2,
     "coupon": "LIFE-NOTION-3MO", "expiry": "3 months from activation"},
    {"id": "obsidian", "track": "selfhelp", "brand": "Obsidian", "emoji": "💎",
     "title": "6 Months Obsidian Sync", "pts_cost": 0, "streak_req": 0, "tier_req": 3,
     "coupon": "LIFE-OBS-SYNC-6", "expiry": "6 months from activation"},
    {"id": "audible", "track": "selfhelp", "brand": "Audible", "emoji": "🎧",
     "title": "1 Free Audiobook Credit", "pts_cost": 1500, "streak_req": 7, "tier_req": 1,
     "coupon": "LIFE-AUDIBLE-FREE", "expiry": "30 days validity"},
]

@router.get("/")
def get_rewards(user_id: int, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == user_id).first()
    redeemed_rows = db.query(RedeemedReward).filter(RedeemedReward.user_id == user_id).all()
    redeemed = [r.reward_id for r in redeemed_rows]
    
    result = []
    for r in REWARDS_CATALOG:
        item = dict(r)
        if user:
            pts_ok = user.points >= r["pts_cost"] if r["pts_cost"] > 0 else True
            tier_ok = user.tier >= r["tier_req"]
            streak_ok = user.streak >= r["streak_req"]
            item["unlocked"] = pts_ok and tier_ok and streak_ok
            item["redeemed"] = r["id"] in redeemed
        result.append(item)
    return result

@router.post("/redeem")
def redeem_reward(req: RedeemRequest, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.id == req.user_id).first()
    if not user:
        raise HTTPException(404, "User not found")
        
    reward = next((r for r in REWARDS_CATALOG if r["id"] == req.reward_id), None)
    if not reward:
        raise HTTPException(404, "Reward not found")
        
    # Check eligibility
    pts_ok = user.points >= reward["pts_cost"] if reward["pts_cost"] > 0 else True
    tier_ok = user.tier >= reward["tier_req"]
    if not (pts_ok and tier_ok):
        raise HTTPException(403, "Not eligible for this reward")
        
    # Deduct points if needed
    if reward["pts_cost"] > 0:
        user.points -= reward["pts_cost"]
        
    rr = RedeemedReward(user_id=req.user_id, reward_id=req.reward_id)
    db.add(rr)
    db.commit()
    
    return {"success": True, "coupon": reward["coupon"], "expiry": reward["expiry"], "brand": reward["brand"]}
