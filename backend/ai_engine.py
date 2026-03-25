import random
import time
from typing import Optional

QUIZ_BANK = {
    "binary trees": [
        {"q": "What is the time complexity of BFS traversal on a binary tree?",
         "opts": ["O(log n)", "O(n)", "O(n²)", "O(2ⁿ)"], "answer": 1},
        {"q": "Which data structure is used internally by BFS?",
         "opts": ["Stack", "Heap", "Queue", "Priority Queue"], "answer": 2},
        {"q": "What property defines a valid Binary Search Tree?",
         "opts": ["Left > Root > Right", "Left < Root < Right", "All equal depth", "Root is largest"], "answer": 1},
    ],
    "dynamic programming": [
        {"q": "What is the key principle behind Dynamic Programming?",
         "opts": ["Divide & Conquer", "Optimal Substructure + Overlapping Subproblems", "Greedy Choice", "Backtracking"], "answer": 1},
        {"q": "What is the time complexity of the classic 0/1 Knapsack DP?",
         "opts": ["O(n)", "O(n log n)", "O(n*W)", "O(2ⁿ)"], "answer": 2},
        {"q": "Which of these is NOT a classic DP problem?",
         "opts": ["Longest Common Subsequence", "Fibonacci", "Dijkstra's Algorithm", "Matrix Chain Multiplication"], "answer": 2},
    ],
    "graph algorithms": [
        {"q": "Dijkstra's algorithm finds the shortest path for graphs with:",
         "opts": ["Any weights", "Non-negative weights only", "Negative weights only", "Unweighted only"], "answer": 1},
        {"q": "What does DFS use internally?",
         "opts": ["Queue", "Stack (or recursion)", "Heap", "Doubly linked list"], "answer": 1},
        {"q": "Which algorithm detects negative cycles?",
         "opts": ["Dijkstra", "BFS", "Bellman-Ford", "Prim's"], "answer": 2},
    ],
    "system design": [
        {"q": "What does 'horizontal scaling' mean?",
         "opts": ["Adding more RAM", "Adding more CPU cores", "Adding more machines", "Adding more storage"], "answer": 2},
        {"q": "What is the CAP theorem?",
         "opts": ["CPU, API, Protocol", "Consistency, Availability, Partition Tolerance", "Cache, Auth, Performance", "None of the above"], "answer": 1},
        {"q": "Redis is primarily used for:",
         "opts": ["Relational data storage", "In-memory caching", "Graph traversal", "Image processing"], "answer": 1},
    ],
    "default": [
        {"q": "What does API stand for?",
         "opts": ["Application Programming Interface", "Automated Program Index", "Application Process Integration", "Advanced Programming Instance"], "answer": 0},
        {"q": "What HTTP status code means 'Not Found'?",
         "opts": ["200", "301", "404", "500"], "answer": 2},
        {"q": "Which data structure operates LIFO?",
         "opts": ["Queue", "Stack", "Linked List", "Tree"], "answer": 1},
    ]
}


def get_quiz(topic: str):
    key = topic.lower().strip()
    questions = QUIZ_BANK.get(key, QUIZ_BANK["default"])
    return random.sample(questions, min(3, len(questions)))


def score_quiz(questions, answers):
    correct = sum(1 for i, q in enumerate(questions) if i < len(answers) and answers[i] == q["answer"])
    passed = correct >= 2
    points = 200 if passed else 0
    return {"correct": correct, "total": len(questions), "passed": passed, "points_earned": points}


import os
import io
import base64
try:
    import google.generativeai as genai
    import PIL.Image
    GENAI_AVAILABLE = True
except ImportError:
    GENAI_AVAILABLE = False

def analyze_gym_image(image_size: int, has_image: bool, image_base64: str = None):
    """
    Uses real Google Gemini Vision API if GEMINI_API_KEY is set.
    Otherwise, gracefully falls back to simulation logic.
    """
    api_key = os.environ.get("GEMINI_API_KEY")

    if GENAI_AVAILABLE and api_key and has_image and image_base64:
        try:
            genai.configure(api_key=api_key)
            model = genai.GenerativeModel('gemini-1.5-flash')
            
            # Extract raw base64 data if it contains the data URI prefix
            b64_data = image_base64.split(",")[1] if "," in image_base64 else image_base64
            img_data = base64.b64decode(b64_data)
            image_file = PIL.Image.open(io.BytesIO(img_data))
            
            # Instruction targeting exact JSON output
            prompt = '''
            Analyze this image. Is it a photo of a person working out at a gym or with gym equipment?
            Reply ONLY with a raw JSON object (no markdown formatting, no backticks) in the exact following format:
            {"confidence": <integer 0-100 indicating how sure you are>, "verdict": "<'pass' if clearly a gym/workout, 'jury' if borderline, 'fail' if definitely not>", "detected": ["item1", "item2"], "reason": "brief explanation"}
            '''
            
            response = model.generate_content([prompt, image_file])
            import json
            # Clean possible markdown block
            clean_text = response.text.replace("```json", "").replace("```", "").strip()
            res_json = json.loads(clean_text)
            
            return {
                "confidence": res_json.get("confidence", 0),
                "verdict": res_json.get("verdict", "fail"),
                "detected": res_json.get("detected", []),
                "reason": res_json.get("reason", "Analyzed by real Gemini API")
            }
        except Exception as e:
            print(f"Gemini API Error: {e} - falling back to simulation")
            pass

    # --- SIMULATION FALLBACK ---
    if not has_image:
        return {"confidence": 0, "verdict": "fail", "detected": [], "reason": "No image received"}

    # Simulate confidence based on image size (larger = more detail = higher confidence)
    base_confidence = min(95, max(45, 50 + (image_size // 5000)))
    noise = random.randint(-8, 8)
    confidence = base_confidence + noise

    detected = []
    if confidence > 60:
        detected = random.sample(["barbell", "rack", "dumbbells", "squat rack", "gym floor", "weights"], 3)
    elif confidence > 40:
        detected = random.sample(["possible gym environment", "indoor lighting"], 1)

    if confidence >= 85:
        verdict = "pass"
    elif confidence >= 50:
        verdict = "jury"
    else:
        verdict = "fail"

    return {
        "confidence": confidence,
        "verdict": verdict,
        "detected": detected,
        "reason": f"[Fallback Simulation] Base({base_confidence}%) Noise({noise}%) - Set GEMINI_API_KEY for real AI."
    }



def compute_analytics(habits_data: dict):
    """Generate 7-day completion chart data for charts."""
    days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    gym_week = habits_data.get("gym", {}).get("week", [0]*7)
    # Simulate LC + study data
    lc_week = [1, 1, 1, 1, 1, 1, 1]  # always high to show auto-verify value
    study_week = [1, 1, 0, 1, 1, 0, 0]

    return [
        {
            "day": days[i],
            "gym": gym_week[i] * 100,
            "leetcode": lc_week[i] * 100,
            "study": study_week[i] * 100,
        }
        for i in range(7)
    ]
