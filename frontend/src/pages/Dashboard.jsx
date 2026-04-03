import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';
import { Bell, Search, Moon, Sun, ChevronRight, Eye, EyeOff } from 'lucide-react';

const C = {
  primary: '#00BAF2',
  secondary: '#002E6E',
  success: '#21C17A',
  danger: '#FF5E5E',
  bg: 'hsl(var(--canvas))',
  card: 'hsl(var(--card))',
  border: 'hsl(var(--border))',
  text: 'hsl(var(--foreground))',
  muted: 'hsl(var(--muted-foreground))',
  mutedBg: 'hsl(var(--muted))',
};

const recentTx = [
  { name: 'Swiggy', sub: 'Food Delivery', amount: -349, time: 'Today, 1:24 PM', emoji: '🍔' },
  { name: 'Salary Credit', sub: 'HDFC Bank', amount: 42000, time: 'Today, 10:00 AM', emoji: '🏦' },
  { name: 'Netflix', sub: 'Subscription', amount: -649, time: 'Yesterday', emoji: '🎬' },
  { name: 'Harsh Kumar', sub: 'UPI Transfer Received', amount: 1200, time: 'Yesterday', emoji: '👤' },
];

const services = [
  { emoji: '📱', label: 'Mobile\nRecharge' },
  { emoji: '⚡', label: 'Electricity\nBill' },
  { emoji: '💳', label: 'Credit\nCard' },
  { emoji: '✈️', label: 'Flights' },
  { emoji: '📺', label: 'DTH /\nCable' },
  { emoji: '🚰', label: 'Water\nBill' },
  { emoji: '⛽', label: 'FASTag\nTopup' },
  { emoji: '🎓', label: 'Education' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [balanceHidden, setBalanceHidden] = useState(false);
  const [recentLines, setRecentLines] = useState(recentTx);
  const [walletBalance, setWalletBalance] = useState(24580);
  const [notification, setNotification] = useState(null);

  const [showAddMoney, setShowAddMoney] = useState(false);
  const [addAmount, setAddAmount] = useState('');
  const [addPin, setAddPin] = useState('');
  const [pinError, setPinError] = useState(false);

  const handleAddMoneySubmit = () => {
    if (addPin === '010203') {
      const amt = parseFloat(addAmount);
      if (isNaN(amt) || amt <= 0) return;
      
      const tx = { id: Date.now(), name: 'Self Transfer', sub: 'Bank to Wallet', amount: amt, date: 'Today', time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }), emoji: '🏦', category: 'Income', upi: 'self@bank', ref: 'UPI'+Date.now(), status: 'Success', bank: 'Your Bank' };
      
      const hist = JSON.parse(localStorage.getItem('finpilot_history') || '[]');
      const newHist = [tx, ...hist];
      localStorage.setItem('finpilot_history', JSON.stringify(newHist));
      
      let localDelta = 0;
      newHist.forEach(t => { localDelta += t.amount; });
      setWalletBalance(24580 + localDelta);
      setRecentLines([...newHist, ...recentTx].slice(0, 4));
      
      setShowAddMoney(false);
      setAddAmount('');
      setAddPin('');
      setPinError(false);
      
      setNotification(`Added ₹${amt.toLocaleString()} to Wallet`);
      setTimeout(() => setNotification(null), 3000);
    } else {
      setPinError(true);
    }
  };

  useEffect(() => {
    const hist = JSON.parse(localStorage.getItem('finpilot_history') || '[]');
    if (hist.length > 0) {
      setRecentLines([...hist, ...recentTx].slice(0, 4));
      
      let localDelta = 0;
      hist.forEach(tx => {
         // sum the newly added local history amounts to adjust base balance
         localDelta += tx.amount; 
      });
      setWalletBalance(24580 + localDelta);
    }
  }, []);

  return (
    <div style={{ backgroundColor: C.bg, minHeight: '100%', paddingBottom: 16, position: 'relative' }}>

      {/* Top Notification */}
      {notification && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: '#10B981', color: '#fff', padding: '12px 20px', borderRadius: 12,
          fontSize: 14, fontWeight: 700, boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
          zIndex: 100, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap'
        }}>
          <span>✅</span> {notification}
        </div>
      )}

      {/* ─── HEADER ─── */}
      <div style={{
        backgroundColor: C.card, padding: '16px 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderBottom: `1px solid ${C.border}`,
        position: 'sticky', top: 0, zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }} onClick={() => navigate('/profile')}>
          <div style={{ position: 'relative' }}>
            <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop"
              style={{ width: 42, height: 42, borderRadius: 14, objectFit: 'cover', border: `2px solid ${C.primary}30` }} alt="profile" />
            <div style={{ position: 'absolute', bottom: -2, right: -2, width: 12, height: 12, backgroundColor: C.success, borderRadius: '50%', border: `2px solid ${C.card}` }} />
          </div>
          <div>
            <div style={{ fontSize: 10, fontWeight: 700, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Good Morning 👋</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: C.text, letterSpacing: '-0.3px' }}>Manas Singh</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {[
            { icon: theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />, action: () => setTheme(theme === 'dark' ? 'light' : 'dark') },
            { icon: <Bell size={17} />, action: () => alert('Notifications'), badge: true },
            { icon: <Search size={17} />, action: () => alert('Search') },
          ].map((btn, i) => (
            <button key={i} onClick={btn.action} style={{
              width: 36, height: 36, borderRadius: '50%', backgroundColor: C.mutedBg,
              border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: C.muted, position: 'relative',
            }}>
              {btn.icon}
              {btn.badge && <div style={{ position: 'absolute', top: 6, right: 7, width: 7, height: 7, backgroundColor: C.danger, borderRadius: '50%', border: `1.5px solid ${C.card}` }} />}
            </button>
          ))}
        </div>
      </div>

      <div style={{ padding: '16px 16px 0' }}>

        {/* ─── BALANCE CARD ─── */}
        <div style={{
          background: `linear-gradient(135deg, ${C.secondary} 0%, #003f96 100%)`,
          borderRadius: 24, padding: '20px 20px 18px', marginBottom: 16,
          position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -30, right: -30, width: 130, height: 130, borderRadius: '50%', backgroundColor: 'rgba(255,255,255,0.05)' }} />
          <div style={{ position: 'absolute', bottom: -40, right: 30, width: 100, height: 100, borderRadius: '50%', backgroundColor: 'rgba(0,186,242,0.15)' }} />
          <div style={{ position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 4 }}>
              <span style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>Wallet Balance</span>
              <button onClick={() => setBalanceHidden(h => !h)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: 0 }}>
                {balanceHidden ? <Eye size={16} /> : <EyeOff size={16} />}
              </button>
            </div>
            <div style={{ fontSize: 32, fontWeight: 900, color: '#fff', letterSpacing: '-1px', marginBottom: 18 }}>
              {balanceHidden ? '₹ ••••••' : `₹${walletBalance.toLocaleString()}`}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={() => navigate('/scan')} style={{
                backgroundColor: '#fff', color: C.secondary, border: 'none',
                borderRadius: 100, padding: '9px 20px', fontSize: 12, fontWeight: 800,
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
              }}>
                ↗ Pay Now
              </button>
              <button onClick={() => setShowAddMoney(true)} style={{
                backgroundColor: 'rgba(255,255,255,0.15)', color: '#fff', border: '1px solid rgba(255,255,255,0.25)',
                borderRadius: 100, padding: '9px 20px', fontSize: 12, fontWeight: 700,
                cursor: 'pointer',
              }}>
                + Add Money
              </button>
            </div>
          </div>
        </div>

        {/* ─── PAY VIA UPI ─── */}
        <div style={{ backgroundColor: C.card, borderRadius: 20, marginBottom: 16, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px 10px', borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Pay via UPI</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)' }}>
            {[
              { emoji: '📷', label: 'Scan QR', action: () => navigate('/scan') },
              { emoji: '📞', label: 'To Contact', action: () => alert('Pay anyone') },
              { emoji: '🏛️', label: 'To Bank', action: () => alert('Bank Transfer') },
              { emoji: '👤', label: 'To Self', action: () => alert('Transfer to Self') },
            ].map((item, i) => (
              <button key={i} onClick={item.action} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                padding: '16px 8px', background: 'none', border: 'none', cursor: 'pointer',
                borderLeft: i > 0 ? `1px solid ${C.border}` : 'none',
              }}>
                <span style={{ fontSize: 26 }}>{item.emoji}</span>
                <span style={{ fontSize: 11, fontWeight: 700, color: C.text, textAlign: 'center', lineHeight: 1.3 }}>{item.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ─── MY FINPILOT ─── */}
        <div style={{ backgroundColor: C.card, borderRadius: 20, marginBottom: 16, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px 10px', borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>My FinPilot</span>
          </div>
          {[
            { emoji: '💼', label: 'Balance & History', sub: 'UPI, Wallet & Bank Passbook', action: () => navigate('/transactions'), color: C.primary },
            { emoji: '📊', label: 'AI Insights & Stocks', sub: 'Predicted savings & live markets', action: () => navigate('/insights'), color: '#21C17A' },
            { emoji: '🤝', label: 'Split & Settle', sub: 'Bills, trips & group expenses', action: () => navigate('/splitwise'), color: '#F59E0B' },
            { emoji: '🎯', label: 'Goals & Savings', sub: 'Set targets, watch them grow', action: () => alert('Coming soon'), color: '#8B5CF6' },
          ].map((item, i) => (
            <button key={i} onClick={item.action} style={{
              width: '100%', display: 'flex', alignItems: 'center', gap: 14,
              padding: '14px 16px', background: 'none', border: 'none', borderTop: `1px solid ${C.border}`,
              cursor: 'pointer', textAlign: 'left',
            }}>
              <div style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: `${item.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                {item.emoji}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{item.label}</div>
                <div style={{ fontSize: 11, color: C.muted, fontWeight: 500, marginTop: 2 }}>{item.sub}</div>
              </div>
              <ChevronRight size={16} color={C.muted} />
            </button>
          ))}
        </div>

        {/* ─── RECHARGE & BILLS ─── */}
        <div style={{ backgroundColor: C.card, borderRadius: 20, marginBottom: 16, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Recharge & Bills</span>
            <button onClick={() => alert('All Services')} style={{ background: 'none', border: 'none', color: C.primary, fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 2 }}>
              View All <span>›</span>
            </button>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', padding: '8px 4px 12px' }}>
            {services.map((s, i) => (
              <button key={i} onClick={() => alert(s.label)} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                padding: '12px 4px', background: 'none', border: 'none', cursor: 'pointer', borderRadius: 12,
              }}>
                <span style={{ fontSize: 28 }}>{s.emoji}</span>
                <span style={{ fontSize: 10, fontWeight: 600, color: C.text, textAlign: 'center', lineHeight: 1.3, whiteSpace: 'pre-line' }}>{s.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* ─── RECENT TRANSACTIONS ─── */}
        <div style={{ backgroundColor: C.card, borderRadius: 20, marginBottom: 16, border: `1px solid ${C.border}`, overflow: 'hidden' }}>
          <div style={{ padding: '14px 16px 10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1px solid ${C.border}` }}>
            <span style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Recent Activity</span>
            <button onClick={() => navigate('/transactions')} style={{ background: 'none', border: 'none', color: C.primary, fontSize: 12, fontWeight: 700, cursor: 'pointer' }}>
              See All ›
            </button>
          </div>
          {recentLines.map((tx, i) => (
            <div key={i} style={{
              display: 'flex', alignItems: 'center', gap: 14, padding: '13px 16px',
              borderTop: `1px solid ${C.border}`,
            }}>
              <div style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: C.mutedBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                {tx.emoji}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx.name}</div>
                <div style={{ fontSize: 11, color: C.muted, fontWeight: 500, marginTop: 2 }}>{tx.time}</div>
              </div>
              <div style={{ fontSize: 14, fontWeight: 800, color: tx.amount > 0 ? C.success : C.text, flexShrink: 0 }}>
                {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString()}
              </div>
            </div>
          ))}
        </div>

        {/* ─── FINAI CTA ─── */}
        <div onClick={() => navigate('/assistant')} style={{
          background: `linear-gradient(135deg, ${C.secondary} 0%, #00356b 100%)`,
          borderRadius: 20, padding: '20px', cursor: 'pointer',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#4ade80', boxShadow: '0 0 8px rgba(74,222,128,0.8)' }} />
              <span style={{ fontSize: 10, fontWeight: 800, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>AI Engine Active</span>
            </div>
            <div style={{ fontSize: 17, fontWeight: 800, color: '#fff', lineHeight: 1.3, marginBottom: 6 }}>Ask FinAI anything</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.55)', fontWeight: 500 }}>"Can I afford that ₹12,000 purchase?"</div>
          </div>
          <div style={{ width: 48, height: 48, borderRadius: '50%', backgroundColor: 'rgba(0,186,242,0.2)', border: '1px solid rgba(0,186,242,0.3)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <span style={{ fontSize: 24 }}>🤖</span>
          </div>
        </div>

      </div>

      {/* Add Money Modal */}
      {showAddMoney && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={() => setShowAddMoney(false)}>
          <div style={{ background: C.card, borderRadius: '24px 24px 0 0', width: '100%', maxWidth: 420, padding: '20px 20px 36px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <div style={{ width: 40, height: 4, borderRadius: 2, background: C.border }} />
            </div>
            <div style={{ fontSize: 18, fontWeight: 800, color: C.text, marginBottom: 8 }}>Add Money to Wallet</div>
            <div style={{ fontSize: 12, color: C.muted, fontWeight: 500, marginBottom: 20 }}>Transfer from your linked bank account.</div>

            <div style={{ position: 'relative', marginBottom: 12 }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, fontWeight: 800, color: C.muted }}>₹</span>
              <input type="number" value={addAmount} onChange={e => setAddAmount(e.target.value)}
                placeholder="Amount to add"
                style={{ width: '100%', padding: '12px 14px 12px 32px', borderRadius: 12, border: `1.5px solid ${C.border}`, background: C.bg, color: C.text, fontSize: 18, fontWeight: 800, outline: 'none', boxSizing: 'border-box' }} />
            </div>

            <div style={{ position: 'relative', marginBottom: 18 }}>
              <input type="password" value={addPin} onChange={e => setAddPin(e.target.value)}
                placeholder="Enter UPI PIN" maxLength={6}
                style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: `1.5px solid ${pinError ? C.danger : C.border}`, background: C.bg, color: C.text, fontSize: 16, fontWeight: 700, outline: 'none', boxSizing: 'border-box', letterSpacing: '0.2em', textAlign: 'center' }} />
              {pinError && <div style={{ fontSize: 11, color: C.danger, fontWeight: 700, marginTop: 6, textAlign: 'center' }}>Incorrect PIN. Hint: 010203</div>}
            </div>

            <button onClick={handleAddMoneySubmit} style={{ width: '100%', padding: '14px', background: C.primary, color: '#fff', border: 'none', borderRadius: 14, fontSize: 15, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,186,242,0.3)' }}>
              Transfer Securely
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
