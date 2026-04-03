import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LineChart, Line, AreaChart, Area, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from 'recharts';

const C = { primary: '#00BAF2', secondary: '#002E6E', success: '#21C17A', danger: '#FF5E5E', warning: '#F59E0B', purple: '#8B5CF6', pink: '#EC4899' };

// ── SPENDING DATA ──
const historicalData = [
  { month: "May'24", food: 1800, rent: 12000, self: 900, transport: 600, shopping: 1500, bills: 2000, entertainment: 700 },
  { month: "Jun'24", food: 2100, rent: 12000, self: 1100, transport: 550, shopping: 2200, bills: 2100, entertainment: 900 },
  { month: "Jul'24", food: 1900, rent: 12000, self: 800, transport: 700, shopping: 1800, bills: 1950, entertainment: 600 },
  { month: "Aug'24", food: 2400, rent: 12000, self: 1300, transport: 900, shopping: 3100, bills: 2050, entertainment: 1100 },
  { month: "Sep'24", food: 2000, rent: 12000, self: 950, transport: 650, shopping: 1900, bills: 2200, entertainment: 800 },
  { month: "Oct'24", food: 2700, rent: 12000, self: 1200, transport: 850, shopping: 2600, bills: 2800, entertainment: 1400 },
  { month: "Nov'24", food: 2100, rent: 12000, self: 1000, transport: 500, shopping: 1700, bills: 2100, entertainment: 750 },
  { month: "Dec'24", food: 3200, rent: 12000, self: 1600, transport: 1100, shopping: 4200, bills: 2400, entertainment: 2100 },
  { month: "Jan'25", food: 2300, rent: 13000, self: 1100, transport: 750, shopping: 2100, bills: 2200, entertainment: 900 },
  { month: "Feb'25", food: 2000, rent: 13000, self: 900, transport: 600, shopping: 1800, bills: 2100, entertainment: 700 },
  { month: "Mar'25", food: 2400, rent: 13000, self: 1200, transport: 700, shopping: 2600, bills: 2300, entertainment: 1000 },
  { month: "Apr'25", food: 567, rent: 13000, self: 450, transport: 176, shopping: 3499, bills: 2246, entertainment: 768 },
];

const predictedData = [
  { month: "Apr'25", food: 567, rent: 13000, shopping: 3499, bills: 2246 },
  { month: "May'25", food: 2600, rent: 13000, shopping: 2800, bills: 2350 },
  { month: "Jun'25", food: 2400, rent: 13000, shopping: 2500, bills: 2200 },
  { month: "Jul'25", food: 2500, rent: 13500, shopping: 3000, bills: 2400 },
  { month: "Aug'25", food: 2700, rent: 13500, shopping: 2900, bills: 2300 },
  { month: "Sep'25", food: 2600, rent: 13500, shopping: 2700, bills: 2500 },
];

const CATEGORIES_META = [
  { id: 'food', label: 'Food & Dining', emoji: '🍔', color: '#F59E0B', budget: 3000 },
  { id: 'rent', label: 'Rent & Home', emoji: '🏠', color: '#8B5CF6', budget: 14000 },
  { id: 'self', label: 'Self & Wellness', emoji: '🧴', color: '#EC4899', budget: 1500 },
  { id: 'transport', label: 'Transport', emoji: '🚗', color: '#3B82F6', budget: 1000 },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️', color: '#00BAF2', budget: 4000 },
  { id: 'bills', label: 'Bills & Utilities', emoji: '⚡', color: '#21C17A', budget: 3000 },
  { id: 'entertainment', label: 'Entertainment', emoji: '🎬', color: '#FF5E5E', budget: 1500 },
];

// ── STOCK DATA ──
const STOCKS = [
  { symbol: 'RELIANCE', name: 'Reliance Industries', sector: 'Conglomerate', base: 2845, lot: 1, logo: '🛢️' },
  { symbol: 'TCS', name: 'Tata Consultancy', sector: 'IT Services', base: 3982, lot: 1, logo: '💻' },
  { symbol: 'HDFC', name: 'HDFC Bank', sector: 'Banking', base: 1654, lot: 1, logo: '🏦' },
  { symbol: 'INFOSYS', name: 'Infosys Ltd', sector: 'IT Services', base: 1778, lot: 1, logo: '🖥️' },
  { symbol: 'NIFTY50', name: 'Nifty 50 Index', sector: 'Index Fund', base: 22450, lot: 1, logo: '📈' },
  { symbol: 'BAJFINANCE', name: 'Bajaj Finance', sector: 'NBFC', base: 6940, lot: 1, logo: '💳' },
];

// Generate 30-day historical data for each stock
function genHistory(base, days = 30) {
  const arr = [base];
  for (let i = 1; i < days; i++) {
    const delta = (Math.random() - 0.48) * base * 0.015;
    arr.push(Math.max(arr[arr.length - 1] + delta, base * 0.8));
  }
  return arr.map((v, i) => ({ day: i + 1, price: Math.round(v * 100) / 100 }));
}

function generateChart(base, length = 20) {
  const arr = [base];
  for (let i = 1; i < length; i++) {
    const delta = (Math.random() - 0.48) * base * 0.012;
    arr.push(Math.max(arr[arr.length - 1] + delta, base * 0.85));
  }
  return arr.map((v, i) => ({ i, v: Math.round(v * 100) / 100 }));
}

function SparklineSmall({ data, color }) {
  const min = Math.min(...data.map(d => d.v));
  const max = Math.max(...data.map(d => d.v));
  return (
    <ResponsiveContainer width={70} height={34}>
      <LineChart data={data}>
        <Line type="monotone" dataKey="v" stroke={color} strokeWidth={1.8} dot={false} />
        <YAxis domain={[min * 0.995, max * 1.005]} hide />
      </LineChart>
    </ResponsiveContainer>
  );
}

const GUIDANCE_CARDS = [
  {
    title: '📖 What is a Stock?',
    color: '#3B82F6',
    content: 'A stock (or share) represents partial ownership of a company. When you buy a share, you become a part-owner of that business. As the company grows, so does the value of your share.',
    tip: '💡 Tip: Start with large, well-known companies (blue chips) like TCS or Reliance to minimize risk.',
  },
  {
    title: '📊 Reading a Price Chart',
    color: C.success,
    content: "Price charts show how a stock's price has moved over time. An upward trend (higher highs & higher lows) is bullish. A downward trend is bearish. Flat = consolidation.",
    tip: '💡 Tip: Look at 1-month and 3-month trends together — short-term spikes are often misleading.',
  },
  {
    title: '📉 Understanding Candlesticks',
    color: C.warning,
    content: 'Green candles = price closed higher than open (buyers won). Red candles = price closed lower (sellers won). The "wicks" show the high and low range during that period.',
    tip: '💡 Tip: Long wicks with small bodies often indicate a reversal point in price direction.',
  },
  {
    title: '⚖️ Buy Low, Sell High',
    color: C.purple,
    content: "The simplest trading rule: buy when price is low, sell when price is high. Easier said than done! Avoid buying a stock just because it went up — that's called 'chasing the price'.",
    tip: '💡 Tip: Always set a target price to sell BEFORE you buy. Remove emotions from trading.',
  },
  {
    title: '🔍 Key Metrics to Watch',
    color: C.pink,
    content: 'P/E Ratio (Price ÷ Earnings) — lower can mean undervalued. Volume — high volume = strong conviction in the move. 52-week High/Low — context for where price stands historically.',
    tip: '💡 Tip: A P/E above 40 may mean the stock is overvalued relative to earnings.',
  },
  {
    title: '🛡️ Risk Management',
    color: C.danger,
    content: 'Never invest money you cannot afford to lose. Diversify across sectors to reduce risk. Always use a stop-loss — a price at which you exit to prevent large losses.',
    tip: '💡 Tip: Limit any single stock to ≤10% of your portfolio. Diversification is your best shield.',
  },
];

const SpendingTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: C.secondary, borderRadius: 12, padding: '12px 16px', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '0 8px 24px rgba(0,0,0,0.3)' }}>
      <div style={{ fontSize: 11, fontWeight: 800, color: 'rgba(255,255,255,0.5)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 8 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 16, marginBottom: 3 }}>
          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.7)' }}>{p.name}</span>
          <span style={{ fontSize: 13, fontWeight: 800, color: p.stroke || p.fill || '#fff' }}>₹{Number(p.value).toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
};

const StockTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: '#0d1b2e', borderRadius: 10, padding: '8px 14px', boxShadow: '0 4px 14px rgba(0,0,0,0.3)' }}>
      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', marginBottom: 2 }}>Day {label}</div>
      <div style={{ fontSize: 14, fontWeight: 800, color: C.primary }}>₹{Number(payload[0]?.value).toLocaleString()}</div>
    </div>
  );
};

export default function Insights() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('trends');
  const [stocks, setStocks] = useState(() => STOCKS.map(s => ({
    ...s,
    price: s.base,
    chartData: generateChart(s.base),
    history: genHistory(s.base),
  })));
  const [portfolio, setPortfolio] = useState({});
  const [virtualBalance, setVirtualBalance] = useState(50000);
  const [tradeLog, setTradeLog] = useState([]);
  const [notification, setNotification] = useState(null);
  const [guidanceOn, setGuidanceOn] = useState(false);
  const [guidanceCard, setGuidanceCard] = useState(0);
  const [expandedStock, setExpandedStock] = useState(null);
  const [buyQty, setBuyQty] = useState({});
  const intervalRef = useRef(null);

  // Live price simulation
  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setStocks(prev => prev.map(s => {
        const delta = (Math.random() - 0.49) * s.base * 0.004;
        const newPrice = Math.max(s.price + delta, s.base * 0.7);
        const rounded = Math.round(newPrice * 100) / 100;
        const newChart = [...s.chartData.slice(1), { i: s.chartData.length, v: rounded }];
        const newHistory = [...s.history.slice(1), { day: s.history.length + 1, price: rounded }];
        return { ...s, price: rounded, chartData: newChart, history: newHistory };
      }));
    }, 1200);
    return () => clearInterval(intervalRef.current);
  }, []);

  const handleTrade = (stock, action, qty = 1) => {
    const count = parseInt(qty) || 1;
    const price = stock.price;
    const total = Math.round(price * count * 100) / 100;
    if (action === 'buy') {
      if (virtualBalance < total) {
        setNotification({ msg: `Need ₹${total.toLocaleString()} — Insufficient balance!`, type: 'error' });
        setTimeout(() => setNotification(null), 2500);
        return;
      }
      setVirtualBalance(b => Math.round((b - total) * 100) / 100);
      setPortfolio(p => ({ ...p, [stock.symbol]: { qty: (p[stock.symbol]?.qty || 0) + count, avgPrice: price } }));
      setTradeLog(l => [{ action: 'BUY', symbol: stock.symbol, price, qty: count, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }, ...l.slice(0, 9)]);
      setNotification({ msg: `Bought ${count} ${stock.symbol} @ ₹${price.toFixed(2)}`, type: 'success' });
    } else {
      const held = portfolio[stock.symbol]?.qty || 0;
      const sellCount = Math.min(count, held);
      if (sellCount === 0) return;
      const sellTotal = Math.round(price * sellCount * 100) / 100;
      setVirtualBalance(b => Math.round((b + sellTotal) * 100) / 100);
      setPortfolio(p => ({ ...p, [stock.symbol]: { ...p[stock.symbol], qty: held - sellCount } }));
      setTradeLog(l => [{ action: 'SELL', symbol: stock.symbol, price, qty: sellCount, time: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) }, ...l.slice(0, 9)]);
      setNotification({ msg: `Sold ${sellCount} ${stock.symbol} @ ₹${price.toFixed(2)}`, type: 'sell' });
    }
    setTimeout(() => setNotification(null), 2500);
  };

  const portfolioValue = stocks.reduce((sum, s) => sum + ((portfolio[s.symbol]?.qty || 0) * s.price), 0);
  const currentMonth = historicalData[historicalData.length - 1];
  const totalSpend = CATEGORIES_META.reduce((s, c) => s + (currentMonth[c.id] || 0), 0);

  const TABS = [
    { key: 'trends', label: '📈 Trends' },
    { key: 'savings', label: '💰 Savings' },
    { key: 'stocks', label: '📊 Stocks' },
  ];

  return (
    <div style={{ background: '#f2f5f9', minHeight: '100%', paddingBottom: 24 }}>
      <style>{`
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideRight { from { opacity: 0; transform: translateX(20px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.55; } }
        .guidance-card { animation: fadeInUp 0.3s ease; }
        .stock-row { transition: background 0.2s; }
        .stock-row:hover { background: rgba(0,186,242,0.03); }
      `}</style>

      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.secondary}, #003f8a)`, padding: '16px 20px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 10, width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18 }}>←</button>
          <div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.55)', fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase' }}>FinPilot AI</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>Insights & Markets</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[
            { label: 'This Month', value: `₹${totalSpend.toLocaleString()}`, sub: 'Total spending' },
            { label: 'Savings Rate', value: '73.7%', sub: '+8% vs last mo' },
            { label: 'Portfolio', value: `₹${portfolioValue.toFixed(0)}`, sub: '+ Virtual Balance' },
          ].map(s => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '10px 12px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>{s.label}</div>
              <div style={{ fontSize: 15, fontWeight: 900, color: '#fff', margin: '2px 0' }}>{s.value}</div>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.45)', fontWeight: 600 }}>{s.sub}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', backgroundColor: '#fff', borderBottom: '1px solid rgba(0,0,0,0.07)', padding: '0 20px' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            flex: 1, padding: '13px 0', background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 12, fontWeight: 700, color: tab === t.key ? C.primary : '#6b7b8d',
            borderBottom: `2.5px solid ${tab === t.key ? C.primary : 'transparent'}`,
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: '16px 16px 0' }}>

        {/* ── TREND CHART ── */}
        {tab === 'trends' && (
          <>
            {/* FinAI Prediction banner */}
            <div style={{ background: `${C.primary}12`, border: `1px solid ${C.primary}30`, borderRadius: 16, padding: '14px 16px', marginBottom: 14, display: 'flex', gap: 12 }}>
              <span style={{ fontSize: 22, flexShrink: 0 }}>🤖</span>
              <div>
                <div style={{ fontSize: 12, fontWeight: 800, color: C.primary, marginBottom: 4 }}>FinAI Prediction — April 2025</div>
                <div style={{ fontSize: 12, color: '#3d5a7a', lineHeight: 1.7, fontWeight: 500 }}>
                  Your <strong>Shopping</strong> spend is at 87% of budget. Rent increase likely next month. FinAI recommends cutting discretionary spend by <strong>~₹1,200 this week</strong> to hit your savings goal of ₹35,000 by July.
                </div>
              </div>
            </div>

            {/* Category breakdown — April */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(0,0,0,0.07)', overflow: 'hidden', boxShadow: '0 1px 4px rgba(0,0,0,0.04)', marginBottom: 14 }}>
              <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.08em' }}>April Spending by Category</span>
                <span style={{ fontSize: 10, color: C.primary, fontWeight: 700 }}>Categorized via Payments</span>
              </div>
              {CATEGORIES_META.map((cat, i) => {
                const amt = currentMonth[cat.id] || 0;
                const pct = Math.min(Math.round((amt / cat.budget) * 100), 100);
                return (
                  <div key={i} style={{ padding: '13px 16px', borderTop: i > 0 ? '1px solid rgba(0,0,0,0.06)' : 'none' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 7 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 36, height: 36, borderRadius: 10, background: `${cat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>{cat.emoji}</div>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#0d1b2e' }}>{cat.label}</div>
                          <div style={{ fontSize: 11, color: '#6b7b8d', fontWeight: 500 }}>₹{amt.toLocaleString()} / ₹{cat.budget.toLocaleString()}</div>
                        </div>
                      </div>
                      <span style={{ fontSize: 13, fontWeight: 800, color: pct > 85 ? C.danger : pct > 60 ? C.warning : C.success }}>{pct}%</span>
                    </div>
                    <div style={{ height: 6, background: '#f0f2f5', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${pct}%`, borderRadius: 3, background: cat.color, transition: 'width 0.5s ease' }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Historical chart — multi-category */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(0,0,0,0.07)', padding: '16px 4px 8px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '0 14px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#0d1b2e' }}>12-Month Category Trends</div>
                  <div style={{ fontSize: 11, color: '#6b7b8d', fontWeight: 500, marginTop: 2 }}>Food · Rent · Shopping · Bills</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={210}>
                <LineChart data={historicalData} margin={{ left: -10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                  <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#6b7b8d', fontWeight: 600 }} tickLine={false} interval={2} />
                  <YAxis tick={{ fontSize: 9, fill: '#6b7b8d' }} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
                  <Tooltip content={<SpendingTooltip />} />
                  <Line type="monotone" dataKey="food" name="Food" stroke="#F59E0B" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="rent" name="Rent" stroke="#8B5CF6" strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="shopping" name="Shopping" stroke={C.primary} strokeWidth={2} dot={false} />
                  <Line type="monotone" dataKey="bills" name="Bills" stroke={C.success} strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', justifyContent: 'center', gap: 14, padding: '4px 0 4px', flexWrap: 'wrap' }}>
                {[['Food', '#F59E0B'], ['Rent', '#8B5CF6'], ['Shopping', C.primary], ['Bills', C.success]].map(([label, color]) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <div style={{ width: 16, height: 3, background: color, borderRadius: 2 }} />
                    <span style={{ fontSize: 11, color: '#6b7b8d', fontWeight: 600 }}>{label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Predicted chart */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(0,0,0,0.07)', padding: '16px 4px 8px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '0 14px 12px' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0d1b2e' }}>5-Month AI Expense Forecast</div>
                <div style={{ fontSize: 11, color: '#6b7b8d', fontWeight: 500, marginTop: 2 }}>Dashed = AI prediction · May–Sep 2025</div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={predictedData} margin={{ left: -10, right: 10 }}>
                  <defs>
                    <linearGradient id="foodGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="rentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2} />
                      <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                  <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#6b7b8d', fontWeight: 600 }} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#6b7b8d' }} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
                  <Tooltip content={<SpendingTooltip />} />
                  <Area type="monotone" dataKey="food" name="Food (Pred)" stroke="#F59E0B" fill="url(#foodGrad)" strokeWidth={2} strokeDasharray="6 3" />
                  <Area type="monotone" dataKey="rent" name="Rent (Pred)" stroke="#8B5CF6" fill="url(#rentGrad)" strokeWidth={2} strokeDasharray="6 3" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* ── SAVINGS CHART ── */}
        {tab === 'savings' && (
          <>
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(0,0,0,0.07)', padding: '16px 4px 12px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '0 14px 12px' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0d1b2e' }}>Savings Growth (12 Months)</div>
                <div style={{ fontSize: 11, color: '#6b7b8d', marginTop: 2 }}>Your monthly net savings over the year</div>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={historicalData.map(d => ({ ...d, savings: d.rent > 0 ? 42000 - Object.values(d).filter(v => typeof v === 'number').reduce((a, b) => a + b, 0) + d.rent : 0 }))} margin={{ left: -10, right: 10 }}>
                  <defs>
                    <linearGradient id="savGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.success} stopOpacity={0.35} />
                      <stop offset="95%" stopColor={C.success} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                  <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#6b7b8d', fontWeight: 600 }} tickLine={false} interval={2} />
                  <YAxis tick={{ fontSize: 9, fill: '#6b7b8d' }} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
                  <Tooltip content={<SpendingTooltip />} />
                  <Area type="monotone" dataKey="savings" name="Savings" stroke={C.success} fill="url(#savGrad)" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(0,0,0,0.07)', padding: '16px 4px 12px', marginBottom: 14, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '0 14px 12px' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#0d1b2e' }}>Savings Forecast (AI)</div>
                <div style={{ fontSize: 11, color: '#6b7b8d', marginTop: 2 }}>Projected through September 2025</div>
              </div>
              <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={predictedData.map(d => ({ ...d, savings: 42000 - (d.food + d.rent + d.shopping + d.bills) }))} margin={{ left: -10, right: 10 }}>
                  <defs>
                    <linearGradient id="savPredGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={C.purple} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={C.purple} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                  <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#6b7b8d', fontWeight: 600 }} tickLine={false} />
                  <YAxis tick={{ fontSize: 9, fill: '#6b7b8d' }} tickLine={false} tickFormatter={v => `₹${v/1000}k`} />
                  <Tooltip content={<SpendingTooltip />} />
                  <Area type="monotone" dataKey="savings" name="Savings Forecast" stroke={C.purple} fill="url(#savPredGrad)" strokeWidth={2} strokeDasharray="6 3" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </>
        )}

        {/* ── STOCK SIMULATOR ── */}
        {tab === 'stocks' && (
          <>
            {/* Toast notification */}
            {notification && (
              <div style={{ position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)', zIndex: 100, background: notification.type === 'success' ? C.success : notification.type === 'sell' ? C.warning : C.danger, color: '#fff', borderRadius: 50, padding: '10px 22px', fontSize: 13, fontWeight: 700, boxShadow: '0 8px 24px rgba(0,0,0,0.25)', whiteSpace: 'nowrap' }}>
                {notification.msg}
              </div>
            )}

            {/* Guidance Toggle Banner */}
            <div style={{
              background: guidanceOn ? `linear-gradient(135deg, #1e3a5f, #003f8a)` : '#fff',
              borderRadius: 18, border: `2px solid ${guidanceOn ? C.primary : 'rgba(0,0,0,0.08)'}`,
              padding: '14px 16px', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 14,
              boxShadow: guidanceOn ? '0 6px 24px rgba(0,186,242,0.2)' : '0 1px 4px rgba(0,0,0,0.04)',
              transition: 'all 0.3s',
            }}>
              <div style={{ fontSize: 28 }}>🎓</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: guidanceOn ? '#fff' : '#0d1b2e', marginBottom: 2 }}>Trading Guidance</div>
                <div style={{ fontSize: 11, color: guidanceOn ? 'rgba(255,255,255,0.6)' : '#6b7b8d', fontWeight: 500 }}>Learn how to trade & read trends</div>
              </div>
              {/* Toggle switch */}
              <div
                onClick={() => setGuidanceOn(g => !g)}
                style={{
                  width: 52, height: 28, borderRadius: 14, cursor: 'pointer',
                  background: guidanceOn ? C.primary : '#e0e6f0',
                  position: 'relative', flexShrink: 0, transition: 'background 0.3s',
                }}
              >
                <div style={{
                  position: 'absolute', top: 3, left: guidanceOn ? 26 : 3, width: 22, height: 22,
                  borderRadius: '50%', background: '#fff', transition: 'left 0.3s',
                  boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                }} />
              </div>
            </div>

            {/* ── GUIDANCE CARDS ── */}
            {guidanceOn && (
              <div style={{ marginBottom: 16, animation: 'fadeInUp 0.3s ease' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                    Lesson {guidanceCard + 1} of {GUIDANCE_CARDS.length}
                  </div>
                  <div style={{ display: 'flex', gap: 5 }}>
                    {GUIDANCE_CARDS.map((_, i) => (
                      <div
                        key={i}
                        onClick={() => setGuidanceCard(i)}
                        style={{ width: i === guidanceCard ? 18 : 6, height: 6, borderRadius: 3, background: i === guidanceCard ? C.primary : '#d1d9e0', cursor: 'pointer', transition: 'all 0.3s' }}
                      />
                    ))}
                  </div>
                </div>

                {/* Card */}
                <div key={guidanceCard} style={{
                  background: '#fff', borderRadius: 20, border: `2px solid ${GUIDANCE_CARDS[guidanceCard].color}30`,
                  overflow: 'hidden', boxShadow: `0 4px 20px ${GUIDANCE_CARDS[guidanceCard].color}18`,
                  animation: 'slideRight 0.25s ease',
                }}>
                  <div style={{ background: `linear-gradient(135deg, ${GUIDANCE_CARDS[guidanceCard].color}, ${GUIDANCE_CARDS[guidanceCard].color}cc)`, padding: '16px 20px' }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>{GUIDANCE_CARDS[guidanceCard].title}</div>
                  </div>
                  <div style={{ padding: '16px 18px' }}>
                    <div style={{ fontSize: 13, color: '#3d5a7a', lineHeight: 1.75, fontWeight: 500, marginBottom: 14 }}>
                      {GUIDANCE_CARDS[guidanceCard].content}
                    </div>
                    <div style={{ background: `${GUIDANCE_CARDS[guidanceCard].color}10`, border: `1px solid ${GUIDANCE_CARDS[guidanceCard].color}25`, borderRadius: 12, padding: '10px 14px', fontSize: 12, color: '#3d5a7a', fontWeight: 600, lineHeight: 1.6 }}>
                      {GUIDANCE_CARDS[guidanceCard].tip}
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 10, padding: '0 18px 16px' }}>
                    <button
                      onClick={() => setGuidanceCard(c => Math.max(0, c - 1))}
                      disabled={guidanceCard === 0}
                      style={{ flex: 1, padding: '10px', borderRadius: 12, border: '1.5px solid rgba(0,0,0,0.1)', background: '#fff', color: guidanceCard === 0 ? '#ccc' : '#3d5a7a', fontSize: 13, fontWeight: 700, cursor: guidanceCard === 0 ? 'default' : 'pointer' }}
                    >← Prev</button>
                    <button
                      onClick={() => setGuidanceCard(c => Math.min(GUIDANCE_CARDS.length - 1, c + 1))}
                      disabled={guidanceCard === GUIDANCE_CARDS.length - 1}
                      style={{ flex: 2, padding: '10px', borderRadius: 12, border: 'none', background: guidanceCard === GUIDANCE_CARDS.length - 1 ? '#e0e6f0' : GUIDANCE_CARDS[guidanceCard].color, color: '#fff', fontSize: 13, fontWeight: 800, cursor: guidanceCard === GUIDANCE_CARDS.length - 1 ? 'default' : 'pointer' }}
                    >Next Lesson →</button>
                  </div>
                </div>
              </div>
            )}

            {/* Portfolio summary */}
            <div style={{ background: `linear-gradient(135deg, ${C.secondary}, #003f8a)`, borderRadius: 18, padding: '16px', marginBottom: 14 }}>
              <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>Virtual Portfolio</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
                <div><div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>Cash Balance</div><div style={{ fontSize: 15, fontWeight: 900, color: '#fff' }}>₹{virtualBalance.toLocaleString()}</div></div>
                <div><div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>Holdings</div><div style={{ fontSize: 15, fontWeight: 900, color: C.primary }}>₹{portfolioValue.toFixed(0)}</div></div>
                <div><div style={{ fontSize: 10, color: 'rgba(255,255,255,0.5)' }}>Total</div><div style={{ fontSize: 15, fontWeight: 900, color: '#4ade80' }}>₹{(virtualBalance + portfolioValue).toFixed(0)}</div></div>
              </div>
              <div style={{ marginTop: 10, padding: '8px', background: 'rgba(255,255,255,0.07)', borderRadius: 10, fontSize: 11, color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>
                🎮 Paper trading mode · No real money · Prices update every 1.2s
              </div>
            </div>

            {/* Stock list */}
            {stocks.map(s => {
              const change = s.price - s.base;
              const changePct = ((change / s.base) * 100).toFixed(2);
              const isUp = change >= 0;
              const held = portfolio[s.symbol]?.qty || 0;
              const isExpanded = expandedStock === s.symbol;
              const qty = buyQty[s.symbol] || 1;
              const histMin = Math.min(...s.history.map(d => d.price));
              const histMax = Math.max(...s.history.map(d => d.price));

              return (
                <div key={s.symbol} style={{ backgroundColor: '#fff', borderRadius: 18, marginBottom: 12, border: `1px solid ${isExpanded ? C.primary + '40' : 'rgba(0,0,0,0.07)'}`, boxShadow: isExpanded ? `0 6px 24px ${C.primary}15` : '0 1px 4px rgba(0,0,0,0.04)', transition: 'all 0.25s', overflow: 'hidden' }}>
                  {/* Stock header row */}
                  <div
                    className="stock-row"
                    onClick={() => setExpandedStock(isExpanded ? null : s.symbol)}
                    style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '14px 14px 10px', cursor: 'pointer' }}
                  >
                    <div style={{ width: 44, height: 44, borderRadius: 13, background: `${isUp ? C.success : C.danger}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                      {s.logo}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: 13, fontWeight: 800, color: '#0d1b2e' }}>{s.symbol}</div>
                      <div style={{ fontSize: 10, color: '#6b7b8d', fontWeight: 500 }}>{s.sector}</div>
                    </div>
                    <SparklineSmall data={s.chartData} color={isUp ? C.success : C.danger} />
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: 14, fontWeight: 900, color: '#0d1b2e' }}>₹{s.price.toFixed(2)}</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: isUp ? C.success : C.danger }}>
                        {isUp ? '▲' : '▼'} {Math.abs(changePct)}%
                      </div>
                    </div>
                    <div style={{ color: '#b0bec5', fontSize: 13, flexShrink: 0 }}>{isExpanded ? '▲' : '▼'}</div>
                  </div>

                  {/* Holding tag */}
                  {held > 0 && (
                    <div style={{ paddingLeft: 14, paddingBottom: 8 }}>
                      <span style={{ fontSize: 11, color: C.purple, fontWeight: 700, background: `${C.purple}12`, padding: '4px 10px', borderRadius: 8 }}>
                        Holding {held} share{held > 1 ? 's' : ''} · Value ₹{(held * s.price).toFixed(0)}
                      </span>
                    </div>
                  )}

                  {/* Expanded panel */}
                  {isExpanded && (
                    <div style={{ borderTop: '1px solid rgba(0,0,0,0.07)', animation: 'fadeInUp 0.22s ease' }}>
                      {/* 30-day history chart */}
                      <div style={{ padding: '14px 14px 4px' }}>
                        <div style={{ fontSize: 11, fontWeight: 800, color: '#0d1b2e', marginBottom: 2 }}>
                          {s.name} — 30 Day Price History
                        </div>
                        <div style={{ fontSize: 10, color: '#6b7b8d', fontWeight: 500, marginBottom: 10 }}>
                          Range: ₹{histMin.toFixed(2)} – ₹{histMax.toFixed(2)}
                        </div>
                      </div>
                      <div style={{ padding: '0 4px 4px' }}>
                        <ResponsiveContainer width="100%" height={140}>
                          <AreaChart data={s.history} margin={{ left: -10, right: 10 }}>
                            <defs>
                              <linearGradient id={`grad-${s.symbol}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor={isUp ? C.success : C.danger} stopOpacity={0.25} />
                                <stop offset="95%" stopColor={isUp ? C.success : C.danger} stopOpacity={0} />
                              </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.05)" />
                            <XAxis dataKey="day" tick={{ fontSize: 8, fill: '#6b7b8d' }} tickLine={false} interval={4} label={{ value: 'Days', position: 'insideBottom', offset: -2, fontSize: 8, fill: '#6b7b8d' }} />
                            <YAxis tick={{ fontSize: 8, fill: '#6b7b8d' }} tickLine={false} domain={['auto', 'auto']} tickFormatter={v => `₹${(v/1000).toFixed(1)}k`} />
                            <Tooltip content={<StockTooltip />} />
                            <ReferenceLine y={s.base} stroke="rgba(0,0,0,0.15)" strokeDasharray="4 3" />
                            <Area type="monotone" dataKey="price" stroke={isUp ? C.success : C.danger} fill={`url(#grad-${s.symbol})`} strokeWidth={2} dot={false} />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>

                      {/* Key stats */}
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, padding: '8px 14px 12px' }}>
                        {[
                          ['Base Price', `₹${s.base.toLocaleString()}`],
                          ['30D High', `₹${histMax.toFixed(2)}`],
                          ['30D Low', `₹${histMin.toFixed(2)}`],
                        ].map(([label, val]) => (
                          <div key={label} style={{ background: '#f8fafc', borderRadius: 10, padding: '8px 10px', textAlign: 'center' }}>
                            <div style={{ fontSize: 9, color: '#6b7b8d', fontWeight: 700, marginBottom: 2 }}>{label}</div>
                            <div style={{ fontSize: 12, fontWeight: 800, color: '#0d1b2e' }}>{val}</div>
                          </div>
                        ))}
                      </div>

                      {/* Buy/Sell controls with quantity */}
                      <div style={{ borderTop: '1px solid rgba(0,0,0,0.07)', padding: '12px 14px' }}>
                        <div style={{ fontSize: 10, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 10 }}>Trade</div>
                        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                          {/* Qty selector */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 0, background: '#f8fafc', borderRadius: 11, border: '1.5px solid rgba(0,0,0,0.1)', overflow: 'hidden', flexShrink: 0 }}>
                            <button onClick={() => setBuyQty(q => ({ ...q, [s.symbol]: Math.max(1, (q[s.symbol] || 1) - 1) }))} style={{ width: 30, height: 34, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, fontWeight: 700, color: '#6b7b8d' }}>−</button>
                            <div style={{ width: 28, textAlign: 'center', fontSize: 13, fontWeight: 800, color: '#0d1b2e' }}>{qty}</div>
                            <button onClick={() => setBuyQty(q => ({ ...q, [s.symbol]: (q[s.symbol] || 1) + 1 }))} style={{ width: 30, height: 34, background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, fontWeight: 700, color: '#6b7b8d' }}>+</button>
                          </div>
                          <div style={{ fontSize: 11, color: '#6b7b8d', fontWeight: 600, flexShrink: 0 }}>
                            = ₹{(s.price * qty).toFixed(0)}
                          </div>
                          <div style={{ flex: 1 }} />
                          <button
                            onClick={() => handleTrade(s, 'sell', qty)}
                            disabled={held === 0}
                            style={{ padding: '9px 16px', borderRadius: 11, background: held > 0 ? `${C.danger}12` : '#f4f6f9', border: `1.5px solid ${held > 0 ? C.danger : '#e0e0e0'}`, color: held > 0 ? C.danger : '#ccc', fontSize: 12, fontWeight: 800, cursor: held > 0 ? 'pointer' : 'default' }}
                          >
                            Sell {qty > 1 ? qty : ''}
                          </button>
                          <button
                            onClick={() => handleTrade(s, 'buy', qty)}
                            style={{ padding: '9px 16px', borderRadius: 11, background: `${C.success}12`, border: `1.5px solid ${C.success}`, color: C.success, fontSize: 12, fontWeight: 800, cursor: 'pointer' }}
                          >
                            Buy {qty > 1 ? qty : ''}
                          </button>
                        </div>
                        {/* Quick qty presets */}
                        <div style={{ display: 'flex', gap: 6, marginTop: 10 }}>
                          {[1, 2, 5, 10].map(v => (
                            <button key={v} onClick={() => setBuyQty(q => ({ ...q, [s.symbol]: v }))} style={{ flex: 1, padding: '6px 0', borderRadius: 9, border: `1.5px solid ${qty === v ? C.primary : 'rgba(0,0,0,0.1)'}`, background: qty === v ? `${C.primary}12` : '#fff', color: qty === v ? C.primary : '#6b7b8d', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>×{v}</button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Collapsed quick buy/sell row */}
                  {!isExpanded && (
                    <div style={{ display: 'flex', gap: 8, padding: '0 14px 12px', alignItems: 'center' }}>
                      <div style={{ flex: 1 }} />
                      <button onClick={(e) => { e.stopPropagation(); handleTrade(s, 'sell', 1); }} disabled={held === 0} style={{ padding: '7px 14px', borderRadius: 10, background: held > 0 ? `${C.danger}12` : '#f4f6f9', border: `1px solid ${held > 0 ? C.danger : '#e0e0e0'}`, color: held > 0 ? C.danger : '#ccc', fontSize: 12, fontWeight: 700, cursor: held > 0 ? 'pointer' : 'default' }}>
                        Sell
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); handleTrade(s, 'buy', 1); }} style={{ padding: '7px 14px', borderRadius: 10, background: `${C.success}12`, border: `1px solid ${C.success}`, color: C.success, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
                        Buy
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); setExpandedStock(s.symbol); }} style={{ padding: '7px 12px', borderRadius: 10, background: `${C.primary}12`, border: `1px solid ${C.primary}`, color: C.primary, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                        📊 More
                      </button>
                    </div>
                  )}
                </div>
              );
            })}

            {/* Trade history */}
            {tradeLog.length > 0 && (
              <div style={{ background: '#fff', borderRadius: 18, border: '1px solid rgba(0,0,0,0.07)', overflow: 'hidden', marginTop: 4 }}>
                <div style={{ padding: '12px 16px 8px', borderBottom: '1px solid rgba(0,0,0,0.07)' }}>
                  <span style={{ fontSize: 11, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Trade History</span>
                </div>
                {tradeLog.map((log, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '11px 16px', borderTop: i > 0 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div style={{ width: 28, height: 28, borderRadius: 8, background: log.action === 'BUY' ? `${C.success}15` : `${C.danger}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 900, color: log.action === 'BUY' ? C.success : C.danger }}>
                        {log.action === 'BUY' ? '▲' : '▼'}
                      </div>
                      <div>
                        <div style={{ fontSize: 12, fontWeight: 700, color: '#0d1b2e' }}>{log.action} {log.qty}× {log.symbol}</div>
                        <div style={{ fontSize: 10, color: '#6b7b8d' }}>{log.time} · ₹{log.price.toFixed(2)} each</div>
                      </div>
                    </div>
                    <div style={{ fontSize: 13, fontWeight: 800, color: log.action === 'BUY' ? C.danger : C.success }}>
                      {log.action === 'BUY' ? '-' : '+'}₹{(log.price * log.qty).toFixed(0)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
