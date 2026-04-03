import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const C = { primary: '#00BAF2', secondary: '#002E6E', success: '#21C17A', danger: '#FF5E5E', warning: '#F59E0B', purple: '#8B5CF6' };

const riskConfig = {
  Safe: { color: C.success, bg: '#f0fdf6', border: '#bbf7d0', icon: '🛡️', label: 'Safe Transaction' },
  Risky: { color: C.warning, bg: '#fffbf0', border: '#fde68a', icon: '⚠️', label: 'Risky — Proceed Carefully' },
  Suspicious: { color: C.danger, bg: '#fff5f5', border: '#fecaca', icon: '🚨', label: 'Suspicious — Do Not Proceed' },
};

const PAYMENT_CATEGORIES = [
  { id: 'food', label: 'Food & Dining', emoji: '🍔', color: '#F59E0B', desc: 'Restaurants, groceries, delivery' },
  { id: 'rent', label: 'Rent & Home', emoji: '🏠', color: '#8B5CF6', desc: 'Rent, maintenance, household' },
  { id: 'self', label: 'Self & Wellness', emoji: '🧴', color: '#EC4899', desc: 'Grooming, fitness, health' },
  { id: 'transport', label: 'Transport', emoji: '🚗', color: '#3B82F6', desc: 'Cab, fuel, metro, travel' },
  { id: 'shopping', label: 'Shopping', emoji: '🛍️', color: '#00BAF2', desc: 'Clothes, electronics, purchases' },
  { id: 'bills', label: 'Bills & Utilities', emoji: '⚡', color: '#21C17A', desc: 'Electricity, internet, subscriptions' },
  { id: 'entertainment', label: 'Entertainment', emoji: '🎬', color: '#FF5E5E', desc: 'Movies, OTT, events, gaming' },
  { id: 'miscellaneous', label: 'Miscellaneous', emoji: '📦', color: '#6B7280', desc: 'Other expenses' },
];

function computeRisk(amount, recipient) {
  if (amount > 20000) return { risk_level: 'Suspicious', reasons: ['Transaction amount exceeds ₹20,000 threshold.', 'High-value transfers are flagged for manual review.', 'Please verify the recipient details carefully.'] };
  if (amount > 8000) return { risk_level: 'Risky', reasons: ['Amount is higher than your average transaction (₹1,200).', 'Recipient has limited transaction history in your account.', 'Proceed only if you recognize this recipient.'] };
  return { risk_level: 'Safe', reasons: ['Amount within your normal transaction range.', 'No unusual patterns detected.', 'Recipient UPI verified by the FinPilot security engine.'] };
}

function ScanFrame({ scanning }) {
  return (
    <div style={{ position: 'relative', background: C.secondary, borderRadius: 24, overflow: 'hidden', height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
      <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(8, 1fr)', gridTemplateRows: 'repeat(5, 1fr)', gap: 1, padding: 1, opacity: 0.07 }}>
        {Array(40).fill(0).map((_, i) => <div key={i} style={{ background: '#fff', borderRadius: 2 }} />)}
      </div>
      {[['top:16px', 'left:16px'], ['top:16px', 'right:16px'], ['bottom:16px', 'left:16px'], ['bottom:16px', 'right:16px']].map((corners, i) => {
        const isTop = i < 2;
        const isLeft = i % 2 === 0;
        return (
          <div key={i} style={{ position: 'absolute', width: 32, height: 32, top: isTop ? 16 : undefined, bottom: !isTop ? 16 : undefined, left: isLeft ? 16 : undefined, right: !isLeft ? 16 : undefined }}>
            <div style={{ position: 'absolute', width: '100%', height: 4, background: C.primary, top: isTop ? 0 : undefined, bottom: !isTop ? 0 : undefined, borderRadius: 2 }} />
            <div style={{ position: 'absolute', height: '100%', width: 4, background: C.primary, left: isLeft ? 0 : undefined, right: !isLeft ? 0 : undefined, borderRadius: 2 }} />
          </div>
        );
      })}
      <div style={{ position: 'absolute', width: '70%', height: 2, background: `linear-gradient(90deg, transparent, ${C.primary}, ${C.primary}88, transparent)`, borderRadius: 2, boxShadow: `0 0 10px ${C.primary}`, top: 60 }} />
      <div style={{ textAlign: 'center', zIndex: 2 }}>
        <div style={{ fontSize: 36, marginBottom: 8 }}>📷</div>
        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Align QR Code in Frame</div>
        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', fontWeight: 500, marginTop: 4 }}>Auto-captures when detected</div>
      </div>
    </div>
  );
}

const recentContacts = [
  { name: 'Harsh Kumar', upi: 'harsh@ybl', emoji: '👨‍💻' },
  { name: 'Siya Sharma', upi: 'siya@paytm', emoji: '👩‍🎨' },
  { name: 'Shiv Patel', upi: 'shiv@okicici', emoji: '👨‍🎸' },
  { name: 'Tanishka', upi: 'tanishka@upi', emoji: '👩‍💼' },
];

export default function ScanPay() {
  const navigate = useNavigate();
  const location = useLocation();
  const [step, setStep] = useState(1);
  const [amount, setAmount] = useState(location.state?.amount || '');
  const [recipient, setRecipient] = useState(location.state?.recipient || '');
  const [riskData, setRiskData] = useState(null);
  const [loadingDots, setLoadingDots] = useState(0);
  const [txRef] = useState(() => 'TXN' + Math.floor(Math.random() * 9000000 + 1000000));
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [categorySaved, setCategorySaved] = useState(false);

  useEffect(() => {
    if (step === 3) {
      const interval = setInterval(() => setLoadingDots(d => (d + 1) % 4), 400);
      return () => clearInterval(interval);
    }
  }, [step]);

  const handleProceed = () => {
    if (!amount || !recipient) return;
    const risk = computeRisk(parseFloat(amount), recipient);
    setRiskData(risk);
    setStep(2);
  };

  const handlePay = () => {
    setStep(3);
    setTimeout(() => {
      const tx = { id: Date.now(), name: recipient, sub: 'UPI Transfer', amount: -parseFloat(amount), date: 'Today', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), emoji: '👤', category: 'Transfer', upi: recipient, ref: txRef, status: 'Success', bank: 'HDFC Bank' };
      const hist = JSON.parse(localStorage.getItem('finpilot_history') || '[]');
      localStorage.setItem('finpilot_history', JSON.stringify([tx, ...hist]));
      setStep(4);
    }, 2500);
  };

  const handleSaveCategory = () => {
    if (!selectedCategory) return;
    const hist = JSON.parse(localStorage.getItem('finpilot_history') || '[]');
    if (hist.length > 0 && hist[0].ref === txRef) {
      const cat = PAYMENT_CATEGORIES.find(c => c.id === selectedCategory);
      hist[0].category = cat?.label || 'Transfer';
      hist[0].emoji = cat?.emoji || '👤';
      localStorage.setItem('finpilot_history', JSON.stringify(hist));
    }
    setCategorySaved(true);
    setTimeout(() => setCategorySaved(false), 2000);
  };

  const risk = riskData ? riskConfig[riskData.risk_level] : null;
  const chosenCat = PAYMENT_CATEGORIES.find(c => c.id === selectedCategory);

  return (
    <div style={{ background: '#f2f5f9', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes fadeInUp { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes popIn { 0% { transform: scale(0.85); opacity: 0; } 100% { transform: scale(1); opacity: 1; } }
        .cat-card { transition: all 0.18s ease; }
        .cat-card:hover { transform: translateY(-2px); }
        .cat-card-selected { box-shadow: 0 6px 20px rgba(0,0,0,0.14) !important; transform: translateY(-2px); }
      `}</style>

      {/* Header */}
      <div style={{ background: '#fff', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14, borderBottom: '1px solid rgba(0,0,0,0.07)', flexShrink: 0 }}>
        <button onClick={() => step > 1 ? setStep(s => s - 1) : navigate(-1)} style={{ width: 36, height: 36, borderRadius: 12, background: '#f2f5f9', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>←</button>
        <div>
          <div style={{ fontSize: 16, fontWeight: 800, color: '#0d1b2e' }}>Scan & Pay</div>
          <div style={{ fontSize: 11, color: '#6b7b8d', fontWeight: 600 }}>Step {step} of 4 · FinPilot Secured 🔒</div>
        </div>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 5 }}>
          {[1,2,3,4].map(s => (
            <div key={s} style={{ width: s === step ? 16 : 6, height: 6, borderRadius: 3, background: s <= step ? C.primary : '#e0e6f0', transition: 'all 0.3s' }} />
          ))}
        </div>
      </div>

      <div style={{ flex: 1, overflow: 'auto', padding: '20px 16px 24px' }}>

        {/* ── STEP 1: Enter Details ── */}
        {step === 1 && (
          <>
            <ScanFrame scanning={false} />
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Quick Pay</div>
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
                {recentContacts.map(c => (
                  <button key={c.upi} onClick={() => setRecipient(c.upi)} style={{
                    flexShrink: 0, background: recipient === c.upi ? `${C.primary}15` : '#fff',
                    border: `1.5px solid ${recipient === c.upi ? C.primary : 'rgba(0,0,0,0.08)'}`,
                    borderRadius: 16, padding: '10px 14px', cursor: 'pointer', textAlign: 'center',
                  }}>
                    <div style={{ fontSize: 22, marginBottom: 4 }}>{c.emoji}</div>
                    <div style={{ fontSize: 11, fontWeight: 700, color: '#0d1b2e' }}>{c.name.split(' ')[0]}</div>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(0,0,0,0.07)', padding: '20px', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 8 }}>UPI ID / Mobile</label>
                <input value={recipient} onChange={e => setRecipient(e.target.value)} placeholder="name@upi or 10-digit mobile"
                  style={{ width: '100%', padding: '13px 14px', borderRadius: 14, border: `1.5px solid ${recipient ? C.primary : 'rgba(0,0,0,0.1)'}`, background: '#f8fafc', fontSize: 14, fontWeight: 600, color: '#0d1b2e', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' }} />
              </div>

              <div style={{ marginBottom: 20 }}>
                <label style={{ fontSize: 11, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: 8 }}>Amount</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 22, fontWeight: 900, color: '#c0ccda' }}>₹</span>
                  <input type="number" value={amount} onChange={e => setAmount(e.target.value)} placeholder="0"
                    style={{ width: '100%', padding: '13px 14px 13px 36px', borderRadius: 14, border: `1.5px solid ${amount ? C.primary : 'rgba(0,0,0,0.1)'}`, background: '#f8fafc', fontSize: 28, fontWeight: 900, color: '#0d1b2e', outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box', transition: 'border-color 0.2s' }} />
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                  {[100, 500, 1000, 2000].map(v => (
                    <button key={v} onClick={() => setAmount(String(v))} style={{
                      flex: 1, padding: '8px 0', borderRadius: 10,
                      border: `1.5px solid ${amount === String(v) ? C.primary : 'rgba(0,0,0,0.1)'}`,
                      background: amount === String(v) ? `${C.primary}12` : '#fff',
                      color: amount === String(v) ? C.primary : '#6b7b8d',
                      fontSize: 12, fontWeight: 700, cursor: 'pointer',
                    }}>₹{v}</button>
                  ))}
                </div>
              </div>

              <button onClick={handleProceed} disabled={!amount || !recipient} style={{
                width: '100%', padding: '16px', borderRadius: 16, border: 'none', cursor: amount && recipient ? 'pointer' : 'not-allowed',
                background: amount && recipient ? C.primary : '#e0e6f0',
                color: amount && recipient ? '#fff' : '#a0aab4',
                fontSize: 15, fontWeight: 800, boxShadow: amount && recipient ? '0 6px 20px rgba(0,186,242,0.35)' : 'none', transition: 'all 0.2s',
              }}>
                🔍 Analyze & Proceed
              </button>
            </div>
          </>
        )}

        {/* ── STEP 2: Risk Assessment ── */}
        {step === 2 && riskData && risk && (
          <div>
            <div style={{ background: risk.bg, border: `1px solid ${risk.border}`, borderRadius: 20, padding: '24px 20px', marginBottom: 16, textAlign: 'center' }}>
              <div style={{ fontSize: 52, marginBottom: 12 }}>{risk.icon}</div>
              <div style={{ display: 'inline-block', padding: '6px 16px', background: `${risk.color}18`, border: `1px solid ${risk.border}`, borderRadius: 100, fontSize: 12, fontWeight: 800, color: risk.color, marginBottom: 16 }}>
                {risk.label}
              </div>
              <div style={{ fontSize: 36, fontWeight: 900, color: '#0d1b2e', marginBottom: 4 }}>₹{Number(amount).toLocaleString()}</div>
              <div style={{ fontSize: 14, color: '#6b7b8d', fontWeight: 600 }}>To {recipient}</div>
            </div>

            <div style={{ background: '#fff', borderRadius: 18, border: '1px solid rgba(0,0,0,0.07)', padding: '16px 18px', marginBottom: 16 }}>
              <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 12 }}>🤖 FinAI Risk Analysis</div>
              {riskData.reasons.map((r, i) => (
                <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: risk.color, flexShrink: 0, marginTop: 5 }} />
                  <div style={{ fontSize: 13, color: '#3d5a7a', fontWeight: 500, lineHeight: 1.6 }}>{r}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => setStep(1)} style={{ flex: 1, padding: '14px', borderRadius: 16, border: '1.5px solid rgba(0,0,0,0.1)', background: '#fff', color: '#6b7b8d', fontSize: 14, fontWeight: 700, cursor: 'pointer' }}>Cancel</button>
              <button onClick={handlePay} style={{ flex: 2, padding: '14px', borderRadius: 16, border: 'none', background: risk.color, color: '#fff', fontSize: 14, fontWeight: 800, cursor: 'pointer', boxShadow: `0 6px 20px ${risk.color}40` }}>
                ✓ Confirm Payment
              </button>
            </div>
          </div>
        )}

        {/* ── STEP 3: Processing ── */}
        {step === 3 && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '50vh', gap: 28 }}>
            <div style={{ position: 'relative', width: 100, height: 100 }}>
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: '3px solid rgba(0,0,0,0.06)' }} />
              <div style={{ position: 'absolute', inset: 0, borderRadius: '50%', border: `3px solid ${C.primary}`, borderTopColor: 'transparent', animation: 'spin 0.9s linear infinite' }} />
              <div style={{ position: 'absolute', inset: 14, borderRadius: '50%', background: `${C.primary}12`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 28 }}>🏦</div>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 20, fontWeight: 800, color: '#0d1b2e', marginBottom: 8 }}>Processing Payment</div>
              <div style={{ fontSize: 14, color: '#6b7b8d', fontWeight: 600 }}>Contacting bank servers{'.'.repeat(loadingDots + 1)}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              {['🔒 Encrypted', '✓ UPI Verified', '🛡️ FinPilot Shield', '⚡ Instant Transfer'].map(tag => (
                <span key={tag} style={{ background: '#f2f5f9', border: '1px solid rgba(0,0,0,0.08)', borderRadius: 100, padding: '6px 12px', fontSize: 11, color: '#6b7b8d', fontWeight: 600 }}>{tag}</span>
              ))}
            </div>
          </div>
        )}

        {/* ── STEP 4: Success + CATEGORY PICKER ── */}
        {step === 4 && (
          <div style={{ animation: 'fadeInUp 0.4s ease' }}>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 20, paddingBottom: 24 }}>
              <div style={{ width: 90, height: 90, borderRadius: '50%', background: `${C.success}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48, marginBottom: 20, border: `6px solid ${C.success}20` }}>✅</div>
              <div style={{ fontSize: 24, fontWeight: 900, color: '#0d1b2e', marginBottom: 6 }}>Payment Successful!</div>
              <div style={{ fontSize: 38, fontWeight: 900, color: C.success, marginBottom: 6 }}>₹{Number(amount).toLocaleString()}</div>
              <div style={{ fontSize: 14, color: '#6b7b8d', fontWeight: 600 }}>Sent to {recipient}</div>
            </div>

            {/* ── CATEGORY PICKER SECTION ── */}
            <div style={{ background: '#fff', borderRadius: 22, border: '1px solid rgba(0,0,0,0.07)', overflow: 'hidden', marginBottom: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', animation: 'popIn 0.35s ease 0.15s both' }}>
              <div style={{ background: `linear-gradient(135deg, #002E6E, #003f8a)`, padding: '16px 18px' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#fff', marginBottom: 2 }}>📊 Categorize This Payment</div>
                <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 500 }}>Help FinAI track your spending trends & predict future expenses</div>
              </div>

              <div style={{ padding: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                  {PAYMENT_CATEGORIES.map(cat => (
                    <button
                      key={cat.id}
                      className={`cat-card ${selectedCategory === cat.id ? 'cat-card-selected' : ''}`}
                      onClick={() => setSelectedCategory(cat.id)}
                      style={{
                        padding: '12px 12px',
                        borderRadius: 14,
                        border: `2px solid ${selectedCategory === cat.id ? cat.color : 'rgba(0,0,0,0.08)'}`,
                        background: selectedCategory === cat.id ? `${cat.color}12` : '#f8fafc',
                        cursor: 'pointer',
                        textAlign: 'left',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 10,
                      }}
                    >
                      <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: selectedCategory === cat.id ? `${cat.color}22` : '#fff',
                        border: `1px solid ${selectedCategory === cat.id ? cat.color + '50' : 'rgba(0,0,0,0.08)'}`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 18, flexShrink: 0,
                      }}>
                        {cat.emoji}
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: selectedCategory === cat.id ? cat.color : '#0d1b2e', lineHeight: 1.2 }}>{cat.label}</div>
                        <div style={{ fontSize: 10, color: '#6b7b8d', fontWeight: 500, marginTop: 2, lineHeight: 1.3 }}>{cat.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* Selected badge */}
                {chosenCat && !categorySaved && (
                  <div style={{ background: `${chosenCat.color}12`, border: `1px solid ${chosenCat.color}30`, borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, animation: 'fadeInUp 0.2s ease' }}>
                    <span style={{ fontSize: 18 }}>{chosenCat.emoji}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: chosenCat.color }}>Tagged as "{chosenCat.label}"</div>
                      <div style={{ fontSize: 11, color: '#6b7b8d', fontWeight: 500 }}>This will update your spending insights</div>
                    </div>
                  </div>
                )}

                {categorySaved && (
                  <div style={{ background: `${C.success}12`, border: `1px solid ${C.success}30`, borderRadius: 12, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12, animation: 'fadeInUp 0.2s ease' }}>
                    <span style={{ fontSize: 18 }}>✅</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: C.success }}>Category saved! Insights updated.</div>
                    </div>
                  </div>
                )}

                <button
                  onClick={handleSaveCategory}
                  disabled={!selectedCategory}
                  style={{
                    width: '100%', padding: '13px', borderRadius: 14, border: 'none',
                    background: selectedCategory ? (chosenCat?.color || C.primary) : '#e0e6f0',
                    color: selectedCategory ? '#fff' : '#a0aab4',
                    fontSize: 14, fontWeight: 800, cursor: selectedCategory ? 'pointer' : 'not-allowed',
                    boxShadow: selectedCategory ? `0 6px 20px ${chosenCat?.color || C.primary}40` : 'none',
                    transition: 'all 0.2s',
                  }}
                >
                  {categorySaved ? '✓ Saved to Insights' : `Save Category`}
                </button>
              </div>
            </div>

            {/* Receipt */}
            <div style={{ background: '#fff', borderRadius: 20, border: '1px solid rgba(0,0,0,0.07)', overflow: 'hidden', marginBottom: 16, boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
              <div style={{ padding: '12px 18px', borderBottom: '1px solid rgba(0,0,0,0.07)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 11, fontWeight: 800, color: '#6b7b8d', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Transaction Receipt</span>
                <span style={{ fontSize: 12, fontWeight: 700, color: C.success }}>✓ Completed</span>
              </div>
              {[
                ['Transaction ID', txRef],
                ['UPI Reference', `UPI${Math.floor(Math.random()*900000+100000)}`],
                ['Recipient', recipient],
                ['Amount', `₹${Number(amount).toLocaleString()}`],
                ['Category', chosenCat ? `${chosenCat.emoji} ${chosenCat.label}` : 'Not categorized'],
                ['Date & Time', new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })],
                ['Paid From', 'HDFC Bank ••9235'],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 18px', borderBottom: '1px solid rgba(0,0,0,0.05)' }}>
                  <span style={{ fontSize: 12, color: '#6b7b8d', fontWeight: 600 }}>{label}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: label === 'Amount' ? C.success : '#0d1b2e', maxWidth: '55%', textAlign: 'right' }}>{value}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={() => alert('Receipt shared!')} style={{ flex: 1, padding: '14px', borderRadius: 16, border: '1.5px solid rgba(0,0,0,0.1)', background: '#fff', color: '#3d5a7a', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>📤 Share</button>
              <button onClick={() => { setStep(1); setAmount(''); setRecipient(''); setSelectedCategory(null); setCategorySaved(false); navigate('/'); }} style={{ flex: 2, padding: '14px', borderRadius: 16, border: 'none', background: C.primary, color: '#fff', fontSize: 14, fontWeight: 800, cursor: 'pointer', boxShadow: '0 6px 20px rgba(0,186,242,0.35)' }}>
                Done — Back to Home
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
