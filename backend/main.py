import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import os

# Function to parse app.properties
def load_properties(filepath: str) -> dict:
    props = {}
    if os.path.exists(filepath):
        with open(filepath, 'r') as f:
            for line in f:
                line = line.strip()
                if line and not line.startswith('#') and '=' in line:
                    key, value = line.split('=', 1)
                    props[key.strip()] = value.strip()
    return props

# Load configuration from app.properties located in parent directory
config = load_properties(os.path.join(os.path.dirname(__file__), "..", "app.properties"))
BACKEND_HOST = config.get("BACKEND_HOST", "0.0.0.0")
BACKEND_PORT = int(config.get("BACKEND_PORT", 8001))

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, replace with exact frontend origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# File paths
DATA_FILE = "data.json"
GOOD_WORKS_FILE = "good_works.txt"
QUOTES_FILE = "quotes.txt"

# Models
class Transaction(BaseModel):
    id: Optional[str] = None
    type: Optional[str] = None  # "reward" or "deduction"
    description: str
    stars: Optional[int] = None
    amount: int
    timestamp: Optional[str] = None

class GoodWork(BaseModel):
    description: str
    stars: int
    amount: int

class ConfigResponse(BaseModel):
    good_works: List[GoodWork]
    quotes: List[str]

class DashboardResponse(BaseModel):
    total_amount: int
    achievements: List[Transaction]

# Helper functions
def read_good_works(filepath: str) -> List[GoodWork]:
    if not os.path.exists(filepath):
        return []
    works = []
    with open(filepath, "r", encoding="utf-8") as f:
        for line in f:
            line = line.strip()
            if not line:
                continue
            parts = [p.strip() for p in line.split('|')]
            if len(parts) == 3:
                try:
                    works.append(GoodWork(description=parts[0], stars=int(parts[1]), amount=int(parts[2])))
                except ValueError:
                    continue # Skip malformed lines
            elif len(parts) == 1:
                 # Legacy support for plain text lines without stars/amount
                 works.append(GoodWork(description=parts[0], stars=5, amount=5))
    return works

def read_lines(filepath: str) -> List[str]:
    if not os.path.exists(filepath):
        return []
    with open(filepath, "r", encoding="utf-8") as f:
        return [line.strip() for line in f if line.strip()]

def load_data() -> List[dict]:
    if not os.path.exists(DATA_FILE):
        return []
    try:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except json.JSONDecodeError:
        return []

def save_data(data: List[dict]):
    with open(DATA_FILE, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=4)

# API Endpoints
@app.get("/api/config", response_model=ConfigResponse)
def get_config():
    return {
        "good_works": read_good_works(GOOD_WORKS_FILE),
        "quotes": read_lines(QUOTES_FILE)
    }

@app.get("/api/transactions", response_model=DashboardResponse)
def get_transactions():
    data = load_data()
    total = sum(t["amount"] for t in data if t["type"] == "reward") - sum(t["amount"] for t in data if t["type"] == "deduction")
    achievements = [t for t in data if t["type"] == "reward"]
    # Sort achievements by timestamp descending if possible, or just reverse the list
    achievements.reverse()
    
    return {
        "total_amount": total,
        "achievements": achievements
    }

@app.post("/api/reward")
def add_reward(transaction: Transaction):
    if transaction.amount % 5 != 0:
         raise HTTPException(status_code=400, detail="Amount must be a multiple of 5")
    if not 1 <= transaction.stars <= 5:
         raise HTTPException(status_code=400, detail="Stars must be between 1 and 5")
         
    transaction.id = str(len(load_data()) + 1)
    transaction.timestamp = datetime.now().isoformat()
    transaction.type = "reward"
    
    data = load_data()
    data.append(transaction.model_dump())
    save_data(data)
    
    # Check if the description is custom, and if so, save it to the file
    existing_works = read_good_works(GOOD_WORKS_FILE)
    existing_descriptions = [w.description for w in existing_works]
    
    if transaction.description not in existing_descriptions:
        with open(GOOD_WORKS_FILE, "a", encoding="utf-8") as f:
            f.write(f"\n{transaction.description}|{transaction.stars}|{transaction.amount}")
    
    return {"status": "success", "transaction": transaction}

@app.post("/api/deduct")
def add_deduction(transaction: Transaction):
    transaction.id = str(len(load_data()) + 1)
    transaction.timestamp = datetime.now().isoformat()
    transaction.type = "deduction"
    transaction.stars = None # Not applicable for deduction
    
    data = load_data()
    data.append(transaction.model_dump())
    save_data(data)
    
    # Record to a text file for later reference
    with open("needs_improvement.txt", "a", encoding="utf-8") as f:
        date_str = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        f.write(f"[{date_str}] {transaction.description} (Deducted: Rs.{transaction.amount})\n")
    
    return {"status": "success", "transaction": transaction}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host=BACKEND_HOST, port=BACKEND_PORT)
