# FinPilot AI : Next-Generation Financial Ecosystem
**Version 1.0.0 | Architecture & Product Spec**

## 1. Executive Vision
FinPilot AI transcends standard digital wallets by converting passive transaction portals (like Paytm) into an active, real-time financial decision engine. Designed as a mobile-first Progressive Web App (PWA) with premium "Outfit" typography, fluid glassmorphism, and dynamic system-aware Dark/Light modes, it ensures every interaction is purposeful, predictive, and frictionless.

## 2. Core Architectural Features

### 2.1 Smart Scan & Pay with Pre-Flight Protocol
When a user initiates a transaction, FinPilot natively parses the payload through an AI-driven pre-flight risk protocol. Rather than simply routing money, the system visually intercepts the UI to project an exact risk assessment alongside natural human-readable reasoning. The actual transaction resolves behind a sophisticated server-contact spinner before delivering the final receipt.

**Logic & Dummy Payload:**
```json
{
  "amount": 4500.00,
  "recipient": "Unknown Merchant",
  "category": "Shopping",
  "risk_level": "Risky",
  "reasons": [
    "This amount deviates 40% above your standard shopping baseline.",
    "First-time interaction detected with this VPA."
  ]
}
```

### 2.2 FinAI: The Financial Co-Pilot
Operating distinctly from standard chatbots, FinAI serves as a contextual advisor deeply plugged into the user’s continuous wallet state. It cross-references current limits and categorizations internally before formulating structured, multi-sentence advisory paragraphs based on quantitative limits.

**Logic & Dummy Payload:**
```json
{
  "wallet_state": {
    "categories": {
      "Essentials": { "budget": 10000, "spent": 6000 },
      "Personal": { "budget": 5000, "spent": 4200 },
      "Savings": { "budget": 15000, "spent": 0 }
    }
  },
  "ai_response": "You have utilized 84% of your Personal spending limits. Proceeding with this ₹1500 transaction will breach your cap and directly impact your month's Savings algorithmic goals."
}
```

### 2.3 Predictive Visual Insights
Moving beyond raw dashboards, the application utilizes dynamic `Recharts` rendering to paint the user’s exact monetary trajectory. Historical behavior maps as solid colored paths, while algorithmic foresight tracks the next 5 months in dashed strokes. Custom Tooltip hovers read the data point and generate a specific descriptive paragraph seamlessly rather than dumping pure numbers.

**Logic & Dummy Payload:**
```json
[
  { "name": "Nov", "essentials_past": 6000, "personal_past": 2100, "savings_past": 10000 },
  { "name": "Dec", "essentials_past": 6200, "personal_past": 2500, "savings_past": 9500 },
  { "name": "Apr", "essentials_pred": 6300, "personal_pred": 4100, "savings_pred": 4000 }
]
```

### 2.4 Cross-Platform Splitwise Protocols
An integrated peer-to-peer debt ledger natively resolving complex group economics. The UI maps incoming vs outgoing credit intelligently and provides one-tap Deep-Link functionality. Settling a debt physically routes the user into `ScanPay` with the required recipient VPA and amount pre-injected.

**Logic & Dummy Payload:**
```json
{
  "group_id": "TRIP_001",
  "total_amount": 12000,
  "payer": "Me",
  "splits": [
    {"contact": "Harsh", "amount_owed": 3000, "settled": false, "vpa": "harsh@ybl"},
    {"contact": "Siya", "amount_owed": 3000, "settled": true, "vpa": "siya@paytm"}
  ],
  "my_net_balance": 3000 
}
```

### 2.5 Real-Time Market Simulator
To enhance financial literacy, FinPilot maps a sophisticated React-driven index table capable of emulating algorithmic volatility natively via background intervals, tying into a simulated user portfolio tracking live simulated equity growth.

**Logic & Dummy Payload:**
```json
{
  "stock_id": "NIFTY50",
  "price": 22450.60,
  "dailyChange": 145.2,
  "dailyChangePercent": 0.65,
  "chartData": [22300, 22350, 22410, 22450]
}
```

## 3. UI/UX Paradigm
- **PWA Fluidity:** Scales dynamically on mobile boundaries without relying on fixed desktop boxes. Edge-to-edge constraints driven by Tailwind classes (`min-h-[100dvh] w-full`).
- **Next-Themes Routing:** Direct interception via `useTheme` hooks across all semantic colors (`bg-background`, `text-foreground`) avoiding raw hex injection.
- **Micro-Interactions:** Dead buttons are disallowed. Every surface taps into route navigations or native Web API overlays, enforcing complete responsiveness.
- **Typography Engine:** Centered solely on the prestigious `Outfit` typography stack for clinical, mathematical exactness alongside modern humanist curves.
