import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Bot, User, Loader2, TrendingUp, AlertTriangle, CheckCircle } from 'lucide-react';

const C = {
  primary: '#00BAF2', secondary: '#002E6E', success: '#21C17A',
  danger: '#FF5E5E', warning: '#F59E0B', card: 'hsl(var(--card))',
  border: 'hsl(var(--border))', text: 'hsl(var(--foreground))',
  muted: 'hsl(var(--muted-foreground))', mutedBg: 'hsl(var(--muted))',
  bg: 'hsl(var(--canvas))',
};

const wallet = {
  balance: 24580,
  categories: {
    Essentials: { budget: 10000, spent: 6200 },
    Personal: { budget: 5000, spent: 4100 },
    Savings: { budget: 15000, spent: 0 },
  },
  thisMonth: { income: 42000, expenses: 11037, saved: 30963 },
};

function generateAIResponse(query) {
  const q = query.toLowerCase();
  const { categories, balance, thisMonth } = wallet;
  const essUtil = Math.round((categories.Essentials.spent / categories.Essentials.budget) * 100);
  const persUtil = Math.round((categories.Personal.spent / categories.Personal.budget) * 100);

  if (q.includes('afford') || q.includes('buy') || q.includes('purchase')) {
    const amtMatch = query.match(/[\d,]+/);
    const amt = amtMatch ? parseInt(amtMatch[0].replace(',', '')) : 1000;
    const canAfford = balance > amt * 1.2;
    return {
      text: `${canAfford ? '✅' : '⚠️'} Based on your current wallet balance of ₹${balance.toLocaleString()}, you ${canAfford ? 'can' : 'technically can but should not'} afford ₹${amt.toLocaleString()}. Your Personal spending is at ${persUtil}% of the ₹5,000 monthly cap — ${persUtil > 80 ? 'you are dangerously close to the limit. This purchase would breach your budget allocation and reduce your savings runway this month.' : 'there is some room, but proceed with caution.'}`,
      type: canAfford && persUtil < 80 ? 'success' : 'warning',
    };
  }
  if (q.includes('food') || q.includes('swiggy') || q.includes('zomato')) {
    return {
      text: `🍔 You have spent ₹567 on food this month across 3 transactions (Swiggy ₹349, Zomato ₹218). Your food spend is tracking 18% below last month's ₹690. At this pace, you will end the month at approximately ₹780 — within your Essentials budget of ₹10,000.`,
      type: 'info',
    };
  }
  if (q.includes('save') || q.includes('saving') || q.includes('savings')) {
    return {
      text: `💰 Excellent discipline this month! You have saved ₹${thisMonth.saved.toLocaleString()} out of ₹${thisMonth.income.toLocaleString()} income — a savings rate of ${Math.round((thisMonth.saved / thisMonth.income) * 100)}%. The FinAI model predicts you can reach ₹1.2L in savings by June if you maintain this trajectory. Consider moving ₹10,000 to a liquid mutual fund for better returns than a savings account.`,
      type: 'success',
    };
  }
  if (q.includes('spend') || q.includes('spent') || q.includes('expense')) {
    return {
      text: `📊 This month's breakdown:\n\n• Essentials: ₹${categories.Essentials.spent.toLocaleString()} / ₹${categories.Essentials.budget.toLocaleString()} (${essUtil}% used)\n• Personal: ₹${categories.Personal.spent.toLocaleString()} / ₹${categories.Personal.budget.toLocaleString()} (${persUtil}% used)\n• Savings Target: ₹${categories.Savings.budget.toLocaleString()} (on track ✓)\n\nTotal expenses this month: ₹${thisMonth.expenses.toLocaleString()}. You are spending ${thisMonth.expenses > 12000 ? 'above' : 'below'} the monthly average of ₹12,400.`,
      type: 'info',
    };
  }
  if (q.includes('balance') || q.includes('wallet')) {
    return {
      text: `💳 Your Paytm wallet balance is ₹${balance.toLocaleString()}. Your linked HDFC Bank account received ₹42,000 salary credit today. Total liquid funds: ₹${(balance + 42000).toLocaleString()}. No unusual activity detected in the last 7 days.`,
      type: 'success',
    };
  }
  if (q.includes('invest') || q.includes('stock') || q.includes('mutual fund')) {
    return {
      text: `📈 With your current savings surplus of ₹${thisMonth.saved.toLocaleString()}, here's what FinAI recommends:\n\n• Emergency Fund (3 months expenses): ₹33,000 in liquid fund\n• SIP in NIFTY 50 Index: ₹5,000/month\n• Direct Equity (Stocks tab): Start with ₹2,000 paper trading\n\nYour risk profile appears Moderate based on spending patterns. Avoid high-risk assets for now.`,
      type: 'info',
    };
  }

  return {
    text: `I analyzed your recent financial data. Your wallet shows ₹${balance.toLocaleString()} balance, you have spent ₹${thisMonth.expenses.toLocaleString()} this month against ₹${thisMonth.income.toLocaleString()} income. Personal category is at ${persUtil}% capacity — the most strained of your budgets. Ask me anything specific about spending, savings, or affordability!`,
    type: 'info',
  };
}

const quickPrompts = [
  'Can I afford ₹5000?',
  'How much did I spend on food?',
  'How are my savings this month?',
  'Give me full expense breakdown',
  'Should I invest right now?',
];

const initialMessages = [
  {
    role: 'ai',
    text: `👋 Hi Manas! I'm **FinAI**, your personal financial co-pilot.\n\nI can see your wallet balance (₹24,580), this month's expenses (₹11,037 / ₹42,000 income), and all your spending categories.\n\nAsk me anything — affordability checks, spending patterns, saving advice, or investment suggestions!`,
    type: 'info',
    time: 'Just now',
  }
];

export default function Assistant() {
  const navigate = useNavigate();
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = (text) => {
    const msg = text || input.trim();
    if (!msg) return;
    setInput('');
    const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    setMessages(prev => [...prev, { role: 'user', text: msg, time: now }]);
    setLoading(true);

    setTimeout(() => {
      const response = generateAIResponse(msg);
      setMessages(prev => [...prev, { role: 'ai', ...response, time: now }]);
      setLoading(false);
    }, 1000 + Math.random() * 800);
  };

  const typeColors = {
    success: { bg: `${C.success}12`, border: `${C.success}30`, icon: <CheckCircle size={14} color={C.success} /> },
    warning: { bg: `${C.warning}12`, border: `${C.warning}30`, icon: <AlertTriangle size={14} color={C.warning} /> },
    info: { bg: `${C.primary}10`, border: `${C.primary}25`, icon: <TrendingUp size={14} color={C.primary} /> },
  };

  return (
    <div style={{ backgroundColor: C.bg, height: '100%', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.secondary}, #00356b)`, padding: '16px 20px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 10, width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
            <ArrowLeft size={18} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
            <div style={{ width: 38, height: 38, borderRadius: 12, background: `${C.primary}25`, border: `1.5px solid ${C.primary}40`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={20} color={C.primary} />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: '#fff' }}>FinAI</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#4ade80' }} /> Online · Analyzing your finances
              </div>
            </div>
          </div>
        </div>

        {/* Live stats strip */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8 }}>
          {[
            { label: 'Balance', value: '₹24,580', color: '#fff' },
            { label: 'Month Spend', value: '₹11,037', color: '#FF8080' },
            { label: 'Saved', value: '₹30,963', color: '#4ade80' },
          ].map(s => (
            <div key={s.label} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: '8px 10px', border: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{s.label}</div>
              <div style={{ fontSize: 13, fontWeight: 800, color: s.color }}>{s.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px 16px 8px', display: 'flex', flexDirection: 'column', gap: 12 }} className="no-scrollbar">
        {messages.map((msg, i) => {
          const tc = msg.type ? typeColors[msg.type] : null;
          return (
            <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flexDirection: msg.role === 'user' ? 'row-reverse' : 'row' }}>
              {msg.role === 'ai' ? (
                <div style={{ width: 32, height: 32, borderRadius: 10, background: `${C.primary}20`, border: `1.5px solid ${C.primary}30`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                  <Bot size={16} color={C.primary} />
                </div>
              ) : (
                <div style={{ width: 32, height: 32, borderRadius: 10, background: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 2 }}>
                  <User size={16} color="#fff" />
                </div>
              )}
              <div style={{ maxWidth: '78%' }}>
                <div style={{
                  padding: '12px 14px', borderRadius: msg.role === 'user' ? '18px 6px 18px 18px' : '6px 18px 18px 18px',
                  background: msg.role === 'user' ? C.primary : (tc ? tc.bg : C.card),
                  border: msg.role === 'user' ? 'none' : `1px solid ${tc ? tc.border : C.border}`,
                }}>
                  {msg.role === 'ai' && tc && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, opacity: 0.8 }}>
                      {tc.icon}
                      <span style={{ fontSize: 10, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.06em', color: C.muted }}>FinAI Analysis</span>
                    </div>
                  )}
                  <div style={{ fontSize: 13, fontWeight: 500, color: msg.role === 'user' ? '#fff' : C.text, lineHeight: 1.65, whiteSpace: 'pre-wrap' }}>
                    {msg.text}
                  </div>
                </div>
                <div style={{ fontSize: 10, color: C.muted, fontWeight: 600, marginTop: 4, textAlign: msg.role === 'user' ? 'right' : 'left', paddingLeft: 4 }}>
                  {msg.time}
                </div>
              </div>
            </div>
          );
        })}

        {loading && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: `${C.primary}20`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Bot size={16} color={C.primary} />
            </div>
            <div style={{ background: C.card, border: `1px solid ${C.border}`, borderRadius: '6px 18px 18px 18px', padding: '12px 16px', display: 'flex', gap: 4, alignItems: 'center' }}>
              {[0, 1, 2].map(d => (
                <div key={d} style={{ width: 7, height: 7, borderRadius: '50%', background: C.primary, animation: `bounce 1.2s ease-in-out ${d * 0.2}s infinite`, opacity: 0.7 }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Quick prompts */}
      <div style={{ padding: '8px 16px', display: 'flex', gap: 8, overflowX: 'auto', flexShrink: 0 }} className="no-scrollbar">
        {quickPrompts.map(p => (
          <button key={p} onClick={() => sendMessage(p)} style={{
            flexShrink: 0, padding: '8px 14px', borderRadius: 100, border: `1.5px solid ${C.border}`,
            background: C.card, color: C.muted, fontSize: 12, fontWeight: 600, cursor: 'pointer',
          }}>
            {p}
          </button>
        ))}
      </div>

      {/* Input bar */}
      <div style={{ padding: '10px 16px 16px', background: C.card, borderTop: `1px solid ${C.border}`, display: 'flex', gap: 10, alignItems: 'flex-end', flexShrink: 0 }}>
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
          placeholder="Ask about your finances..."
          rows={1}
          style={{
            flex: 1, padding: '12px 14px', borderRadius: 14, border: `1.5px solid ${C.border}`,
            background: C.bg, color: C.text, fontSize: 14, fontWeight: 500, resize: 'none',
            outline: 'none', fontFamily: 'inherit', lineHeight: 1.5, maxHeight: 80, overflowY: 'auto',
          }}
        />
        <button onClick={() => sendMessage()} disabled={!input.trim() || loading} style={{
          width: 44, height: 44, borderRadius: 14, background: input.trim() ? C.primary : C.mutedBg,
          border: 'none', cursor: input.trim() ? 'pointer' : 'default',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
          boxShadow: input.trim() ? '0 4px 12px rgba(0,186,242,0.35)' : 'none',
          transition: 'all 0.2s',
        }}>
          <Send size={18} color={input.trim() ? '#fff' : C.muted} />
        </button>
      </div>
    </div>
  );
}
