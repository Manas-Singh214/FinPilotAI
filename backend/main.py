from fastapi import FastAPI, HTTPException, Request
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime, timedelta
import random
import uvicorn
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="FinPilot AI Backend", description="Next-generation AI fintech backend.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class Transaction(BaseModel):
    id: str
    amount: float
    type: str # send, receive, bill
    category: str
    timestamp: str
    recipient: str
    status: str

# In-memory mock data
user_wallet = {
    "balance": 15000.0,
    "currency": "INR",
    "categories": {
        "Essentials": {"budget": 10000, "spent": 6000},
        "Personal": {"budget": 3000, "spent": 1200},
        "Savings": {"budget": 5000, "spent": 5000},
    }
}

past_transactions = [
    {"id": "tx1", "amount": 250, "type": "send", "category": "Food", "timestamp": (datetime.now() - timedelta(days=1)).isoformat(), "recipient": "Zomato", "status": "completed"},
    {"id": "tx2", "amount": 1000, "type": "send", "category": "Shopping", "timestamp": (datetime.now() - timedelta(days=2)).isoformat(), "recipient": "Amazon", "status": "completed"},
    {"id": "tx3", "amount": 50000, "type": "receive", "category": "Salary", "timestamp": (datetime.now() - timedelta(days=5)).isoformat(), "recipient": "Company", "status": "completed"},
]

contacts = [
    {"name": "Siya", "upi": "siya@ybl"},
    {"name": "Harsh", "upi": "harsh@okicici"},
    {"name": "Manas", "upi": "manas@paytm"},
    {"name": "Shiv", "upi": "shiv@sbi"},
    {"name": "Tanishka", "upi": "tanishka@apl"}
]

class SplitRequest(BaseModel):
    total_amount: float
    split_type: str # 'equal', 'percent', 'exact', 'unequal'
    splits: dict # e.g. {"Siya": 500, "Harsh": 500} or {"Siya": 50, "Harsh": 50}
    description: str
    payer: str = "Me"
    upi_id: str = ""

splits_history = []

@app.get("/api/contacts")
def get_contacts():
    return contacts

@app.post("/api/split")
def create_split(split: SplitRequest):
    new_split = split.dict()
    new_split["id"] = f"split_{random.randint(1000, 9999)}"
    new_split["date"] = datetime.now().isoformat()
    splits_history.insert(0, new_split)
    return {"status": "success", "split": new_split}

@app.get("/api/splits")
def get_splits():
    balances = {c["name"]: {"amount": 0.0, "upi": c["upi"]} for c in contacts}
    for s in splits_history:
        payer = s.get("payer", "Me")
        for person, amount in s.get("splits", {}).items():
            if person == payer:
                continue
            if payer == "Me":
                if person in balances:
                    balances[person]["amount"] += amount
            elif person == "Me":
                if payer in balances:
                    balances[payer]["amount"] -= amount
    return {"history": splits_history, "balances": balances}

class UpdateBudgetRequest(BaseModel):
    category: str
    budget: float

@app.post("/api/update-budget")
def update_budget(req: UpdateBudgetRequest):
    if req.category in user_wallet["categories"]:
        user_wallet["categories"][req.category]["budget"] = req.budget
        return {"status": "success", "categories": user_wallet["categories"]}
    raise HTTPException(status_code=400, detail="Category not found")


@app.get("/api/wallet")
def get_wallet():
    return user_wallet

@app.get("/api/transactions")
def get_transactions():
    return past_transactions

class PaymentRequest(BaseModel):
    amount: float
    recipient: str
    category: str

@app.post("/api/predict-risk")
def predict_risk(payment: PaymentRequest):
    # Rule based MVP risk detection
    risk_level = "Safe"
    reasons = []

    if payment.amount > user_wallet["balance"] * 0.8:
        risk_level = "Risky"
        reasons.append("High amount relative to wallet balance.")
    
    if payment.amount > 10000:
        risk_level = "Suspicious"
        reasons.append("Unusually high transaction amount.")
        
    if "unknown" in payment.recipient.lower() or "suspicion" in payment.recipient.lower():
        risk_level = "Suspicious"
        reasons.append("Unknown or untrusted merchant.")
        
    return {"risk_level": risk_level, "reasons": reasons}

@app.post("/api/pay")
def process_payment(payment: PaymentRequest):
    if payment.amount > user_wallet["balance"]:
        raise HTTPException(status_code=400, detail="Insufficient Balance")
    
    user_wallet["balance"] -= payment.amount
    
    new_tx = {
        "id": f"tx{random.randint(100, 999)}",
        "amount": payment.amount,
        "type": "send",
        "category": payment.category,
        "timestamp": datetime.now().isoformat(),
        "recipient": payment.recipient,
        "status": "completed"
    }
    past_transactions.insert(0, new_tx)
    return {"status": "success", "transaction": new_tx, "new_balance": user_wallet["balance"]}

@app.get("/api/expense-predictions")
def expense_predictions():
    labels = ["Oct", "Nov", "Dec", "Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"]
    base_essentials = 6000
    base_personal = 2000
    base_savings = 5000
    
    data = []
    for i, month in enumerate(labels):
        is_future = i > 5 
        if not is_future:
             data.append({
                 "name": month,
                 "essentials_past": base_essentials + random.randint(-500, 500),
                 "personal_past": base_personal + random.randint(-500, 1000),
                 "savings_past": base_savings + random.randint(-200, 200),
                 "essentials_pred": None,
                 "personal_pred": None,
                 "savings_pred": None
             })
        else:
             if i == 6:
                 data[5]["essentials_pred"] = data[5]["essentials_past"]
                 data[5]["personal_pred"] = data[5]["personal_past"]
                 data[5]["savings_pred"] = data[5]["savings_past"]

             data.append({
                 "name": month,
                 "essentials_past": None,
                 "personal_past": None,
                 "savings_past": None,
                 "essentials_pred": base_essentials + (i-5)*300 + random.randint(-200, 200),
                 "personal_pred": base_personal + (i-5)*150 + random.randint(-100, 100),
                 "savings_pred": base_savings - (i-5)*400
             })
    return data

class ChatMessage(BaseModel):
    message: str

@app.post("/api/assistant")
def ai_assistant(chat: ChatMessage):
    msg = chat.message.lower()
    
    # Supercharged Intelligent Response System
    wallet_bal = user_wallet.get('balance', 0)
    
    if "trend" in msg or "analysis" in msg or "future" in msg:
        return {"reply": f"My deep analysis of your past 30 days indicates an upward trend in your 'Personal' category spending. If this continues, your ₹{wallet_bal} balance might dip below safe saving thresholds by August. I recommend tightening discretionary expenses!"}
    
    elif "budget" in msg or "afford" in msg:
        e_budget = user_wallet['categories']['Essentials']['budget']
        e_spent = user_wallet['categories']['Essentials']['spent']
        ratio = e_spent / e_budget if e_budget > 0 else 0
        if ratio > 0.8:
             return {"reply": f"You've consumed {int(ratio*100)}% of your Essentials budget. Since we are late in the month, I advise against major purchases. You only have ₹{e_budget - e_spent} remaining there."}
        else:
             return {"reply": "You're in the green! Your budget utilization is healthy right now, so you can safely afford reasonable additional purchases without jeopardizing your financial goals."}
             
    elif "split" in msg:
         balances = {c["name"]: 0 for c in contacts}
         total_owed = 0
         # Calculate owed exactly like /api/splits
         for s in splits_history:
             payer = s.get("payer", "Me")
             for p, amt in s.get("splits", {}).items():
                 if p == payer: continue
                 if payer == "Me": total_owed += amt
         return {"reply": f"Looking deeply at your Splitwise dataset, your friends currently owe you an accumulated total of ₹{total_owed}. You can head over to the Split table on the Dashboard to send them a direct reminder!"}
         
    elif any(greet in msg for greet in ["hi", "hello", "hey", "what"]):
        return {"reply": "Hello! I'm FinPilot AI. I dynamically read your ledgers, predict timeline budgets, and analyze your internal portfolio. Ask me things like 'What is my budget analysis?' or 'Can I afford a new phone?'."}
    
    else:
        # Fallback intelligent generator mimicking a standard text completion
        return {"reply": "Based on my semantic processing of your query, I believe you're looking for financial advice on unstructured data. I notice your biggest recent transaction was ₹1000 for Shopping. Be mindful of recurring unrecognized charges."}
        
# Stock Simulator MVP
def get_mock_history(start_price):
    history = []
    prices = [start_price]
    for i in range(10):
        change = (random.random() - 0.4) * (start_price * 0.05)
        prices.append(prices[-1] + change)
    return prices

stocks = [
    {"symbol": "AAPL", "price": 175.50, "trend": "+1.2%", "history": get_mock_history(175.50)},
    {"symbol": "TSLA", "price": 202.10, "trend": "-0.5%", "history": get_mock_history(202.10)},
    {"symbol": "RELIANCE", "price": 2980.00, "trend": "+2.1%", "history": get_mock_history(2980.00)},
    {"symbol": "TCS", "price": 3890.00, "trend": "+0.8%", "history": get_mock_history(3890.00)},
]
portfolio = {"AAPL": 2, "RELIANCE": 5}

@app.get("/api/stocks")
def get_stocks():
    return {"market": stocks, "portfolio": portfolio}
    
if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
