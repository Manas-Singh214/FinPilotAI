import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, ArrowDownLeft, Search, Filter, Download } from 'lucide-react';

const C = {
  primary: '#00BAF2', secondary: '#002E6E', success: '#21C17A',
  danger: '#FF5E5E', warning: '#F59E0B', card: 'hsl(var(--card))',
  border: 'hsl(var(--border))', text: 'hsl(var(--foreground))',
  muted: 'hsl(var(--muted-foreground))', mutedBg: 'hsl(var(--muted))',
  bg: 'hsl(var(--canvas))',
};

const allTx = [
  { id: 1, name: 'Swiggy', sub: 'Food Delivery', amount: -349, date: 'Today', time: '1:24 PM', emoji: '🍔', category: 'Food', upi: 'swiggy@icici', ref: 'UPI02938471', status: 'Success', bank: 'HDFC Bank' },
  { id: 2, name: 'Salary — April', sub: 'HDFC Bank Credit', amount: 42000, date: 'Today', time: '10:00 AM', emoji: '🏦', category: 'Income', upi: 'salary@hdfc', ref: 'NEFT00291847', status: 'Success', bank: 'HDFC Bank' },
  { id: 3, name: 'Netflix', sub: 'Monthly Subscription', amount: -649, date: 'Yesterday', time: '12:00 AM', emoji: '🎬', category: 'Entertainment', upi: 'netflix@axisbank', ref: 'UPI19284756', status: 'Success', bank: 'HDFC Bank' },
  { id: 4, name: 'Harsh Kumar', sub: 'UPI Transfer Received', amount: 1200, date: 'Yesterday', time: '7:30 PM', emoji: '👤', category: 'Transfer', upi: 'harsh@ybl', ref: 'UPI00182736', status: 'Success', bank: 'Google Pay' },
  { id: 5, name: 'Zomato', sub: 'Burger King Order', amount: -218, date: 'Apr 1', time: '9:15 PM', emoji: '🍔', category: 'Food', upi: 'zomato@icici', ref: 'UPI82736450', status: 'Success', bank: 'HDFC Bank' },
  { id: 6, name: 'Amazon', sub: 'Electronics Purchase', amount: -3499, date: 'Apr 1', time: '3:40 PM', emoji: '📦', category: 'Shopping', upi: 'amazon@axisbank', ref: 'UPI29384756', status: 'Success', bank: 'HDFC Bank' },
  { id: 7, name: 'Electricity Bill', sub: 'BESCOM Monthly', amount: -1247, date: 'Mar 31', time: '11:22 AM', emoji: '⚡', category: 'Bills', upi: 'bescom@paytm', ref: 'BBPS0192847', status: 'Success', bank: 'HDFC Bank' },
  { id: 8, name: 'Paytm Wallet', sub: 'Wallet Top-Up', amount: 5000, date: 'Mar 30', time: '6:00 PM', emoji: '💳', category: 'Transfer', upi: 'wallet@paytm', ref: 'UPI10293847', status: 'Success', bank: 'HDFC Bank' },
  { id: 9, name: 'Uber', sub: 'Cab - Indiranagar to MG Road', amount: -176, date: 'Mar 29', time: '2:15 PM', emoji: '🚗', category: 'Transport', upi: 'uber@icici', ref: 'UPI00192847', status: 'Success', bank: 'HDFC Bank' },
  { id: 10, name: 'Siya Sharma', sub: 'UPI Transfer — Goa Share', amount: -4625, date: 'Mar 28', time: '5:00 PM', emoji: '👩', category: 'Transfer', upi: 'siya@paytm', ref: 'UPI99182736', status: 'Success', bank: 'HDFC Bank' },
  { id: 11, name: 'Spotify', sub: 'Premium Plan', amount: -119, date: 'Mar 27', time: '12:01 AM', emoji: '🎵', category: 'Entertainment', upi: 'spotify@axisbank', ref: 'UPI6172849', status: 'Success', bank: 'HDFC Bank' },
  { id: 12, name: 'JioFiber', sub: 'Monthly Broadband', amount: -999, date: 'Mar 25', time: '10:05 AM', emoji: '📡', category: 'Bills', upi: 'jio@paytm', ref: 'BBPS0938472', status: 'Success', bank: 'HDFC Bank' },
];

const categories = ['All', 'Income', 'Food', 'Shopping', 'Bills', 'Transport', 'Entertainment', 'Transfer'];

function groupByDate(txs) {
  const groups = {};
  txs.forEach(tx => {
    if (!groups[tx.date]) groups[tx.date] = [];
    groups[tx.date].push(tx);
  });
  return groups;
}

export default function Transactions() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selectedTx, setSelectedTx] = useState(null);
  const [tab, setTab] = useState('all'); // 'all' | 'paid' | 'received'
  const [localTx, setLocalTx] = useState([]);

  useEffect(() => {
    setLocalTx(JSON.parse(localStorage.getItem('finpilot_history') || '[]'));
  }, []);

  const combinedTx = [...localTx, ...allTx];

  const totalIn = combinedTx.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const totalOut = combinedTx.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0);

  const filtered = combinedTx.filter(tx => {
    const matchCat = activeCategory === 'All' || tx.category === activeCategory;
    const matchSearch = tx.name.toLowerCase().includes(search.toLowerCase()) || tx.sub.toLowerCase().includes(search.toLowerCase());
    const matchTab = tab === 'all' || (tab === 'paid' && tx.amount < 0) || (tab === 'received' && tx.amount > 0);
    return matchCat && matchSearch && matchTab;
  });

  const grouped = groupByDate(filtered);

  return (
    <div style={{ backgroundColor: C.bg, minHeight: '100%' }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${C.secondary}, #00356b)`, padding: '16px 20px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 18 }}>
          <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 10, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
            <ArrowLeft size={18} />
          </button>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 700, letterSpacing: '0.07em', textTransform: 'uppercase' }}>Account A/C 9081</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>Statements & Records</div>
          </div>
          <button onClick={() => alert('Downloading Statement PDF...')} style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.3)', borderRadius: 10, padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer', color: '#fff', fontSize: 11, fontWeight: 800 }}>
            <Download size={14} strokeWidth={2.5} /> <span style={{ letterSpacing: '0.05em' }}>PDF</span>
          </button>
        </div>

        {/* Balance summary */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '12px 14px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <ArrowDownLeft size={14} color='#4ade80' />
              <span style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total In</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#4ade80' }}>₹{totalIn.toLocaleString()}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '12px 14px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
              <ArrowUpRight size={14} color='#FF8080' />
              <span style={{ fontSize: 10, fontWeight: 700, color: 'rgba(255,255,255,0.55)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Total Out</span>
            </div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#FF8080' }}>₹{totalOut.toLocaleString()}</div>
          </div>
        </div>

        {/* Search */}
        {/* Search & Filter row */}
        <div style={{ display: 'flex', gap: 10 }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={16} color='rgba(255,255,255,0.5)' style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search records..."
              style={{ width: '100%', paddingLeft: 38, paddingRight: 14, paddingTop: 11, paddingBottom: 11, borderRadius: 12, border: '1px solid rgba(255,255,255,0.2)', background: 'rgba(255,255,255,0.1)', color: '#fff', fontSize: 13, fontWeight: 600, outline: 'none', fontFamily: 'inherit', boxSizing: 'border-box' }} />
          </div>
          <button style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', flexShrink: 0, cursor: 'pointer' }}>
            <Filter size={18} />
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', backgroundColor: C.card, borderBottom: `1px solid ${C.border}`, padding: '0 20px' }}>
        {[['all', 'All'], ['received', '↓ Received'], ['paid', '↑ Paid']].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} style={{
            flex: 1, padding: '13px 0', background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 12, fontWeight: 700, color: tab === key ? C.primary : C.muted,
            borderBottom: `2.5px solid ${tab === key ? C.primary : 'transparent'}`,
          }}>
            {label}
          </button>
        ))}
      </div>

      {/* Category pills */}
      <div style={{ display: 'flex', gap: 8, padding: '12px 16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {categories.map(cat => (
          <button key={cat} onClick={() => setActiveCategory(cat)} style={{
            flexShrink: 0, padding: '7px 14px', borderRadius: 100, border: `1.5px solid ${activeCategory === cat ? C.primary : C.border}`,
            background: activeCategory === cat ? `${C.primary}15` : C.card,
            color: activeCategory === cat ? C.primary : C.muted, fontSize: 12, fontWeight: 700, cursor: 'pointer',
          }}>
            {cat}
          </button>
        ))}
      </div>

      {/* Grouped transactions */}
      <div style={{ padding: '0 16px 24px' }}>
        {Object.entries(grouped).map(([date, txs]) => (
          <div key={date}>
            <div style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8, marginTop: 4 }}>{date}</div>
            <div style={{ backgroundColor: C.card, borderRadius: 18, border: `1px solid ${C.border}`, overflow: 'hidden', marginBottom: 12 }}>
              {txs.map((tx, i) => (
                <div key={tx.id} onClick={() => setSelectedTx(tx)} style={{
                  display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                  borderTop: i > 0 ? `1px solid ${C.border}` : 'none',
                  cursor: 'pointer',
                }}>
                  <div style={{ width: 44, height: 44, borderRadius: 14, background: C.mutedBg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                    {tx.emoji}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: C.text, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tx.name}</div>
                    <div style={{ fontSize: 11, color: C.muted, fontWeight: 500, marginTop: 2 }}>{tx.sub} · {tx.time}</div>
                  </div>
                  <div style={{ textAlign: 'right', flexShrink: 0 }}>
                    <div style={{ fontSize: 15, fontWeight: 800, color: tx.amount > 0 ? C.success : C.text }}>
                      {tx.amount > 0 ? '+' : ''}₹{Math.abs(tx.amount).toLocaleString()}
                    </div>
                    <div style={{ fontSize: 10, color: `${C.success}`, fontWeight: 700, marginTop: 2 }}>✓ {tx.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Transaction Detail Bottom Sheet */}
      {selectedTx && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={() => setSelectedTx(null)}>
          <div style={{ background: C.card, borderRadius: '24px 24px 0 0', width: '100%', maxWidth: 420, padding: '8px 0 36px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <div style={{ width: 40, height: 4, borderRadius: 2, background: C.border }} />
            </div>
            <div style={{ textAlign: 'center', padding: '0 24px 20px' }}>
              <div style={{ fontSize: 40, marginBottom: 10 }}>{selectedTx.emoji}</div>
              <div style={{ fontSize: 28, fontWeight: 900, color: selectedTx.amount > 0 ? C.success : C.text, marginBottom: 4 }}>
                {selectedTx.amount > 0 ? '+' : ''}₹{Math.abs(selectedTx.amount).toLocaleString()}
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, color: C.text, marginBottom: 4 }}>{selectedTx.name}</div>
              <div style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>{selectedTx.date} · {selectedTx.time}</div>
            </div>

            <div style={{ borderTop: `1px solid ${C.border}` }}>
              {[
                ['Description', selectedTx.sub],
                ['UPI ID', selectedTx.upi],
                ['Reference No.', selectedTx.ref],
                ['Bank', selectedTx.bank],
                ['Category', selectedTx.category],
                ['Status', '✓ ' + selectedTx.status],
              ].map(([label, value]) => (
                <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 24px', borderBottom: `1px solid ${C.border}` }}>
                  <span style={{ fontSize: 12, color: C.muted, fontWeight: 600 }}>{label}</span>
                  <span style={{ fontSize: 12, fontWeight: 700, color: label === 'Status' ? C.success : C.text, maxWidth: '60%', textAlign: 'right' }}>{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
