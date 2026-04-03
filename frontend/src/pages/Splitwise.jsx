import { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, ChevronRight, CheckCircle2, X } from 'lucide-react';

const C = {
  primary: '#00BAF2', secondary: '#002E6E', success: '#21C17A',
  danger: '#FF5E5E', warning: '#F59E0B', card: 'hsl(var(--card))',
  border: 'hsl(var(--border))', text: 'hsl(var(--foreground))',
  muted: 'hsl(var(--muted-foreground))', mutedBg: 'hsl(var(--muted))',
  bg: 'hsl(var(--canvas))',
};

const contacts = [
  { id: 1, name: 'Harsh Chhabra', upi: 'harsh@ybl', avatar: '👨‍💻', color: '#3B82F6' },
  { id: 2, name: 'Siya Satija', upi: 'siya@paytm', avatar: '👩‍🎨', color: '#EC4899' },
  { id: 3, name: 'Shivansh Prasad Choudhary', upi: 'shiv@okicici', avatar: '👨‍🎸', color: '#8B5CF6' },
  { id: 4, name: 'Tanishka Jayant', upi: 'tanishka@upi', avatar: '👩‍💼', color: '#10B981' },
];

const initialGroups = [
  {
    id: 1, name: 'Goa Trip 🏖️', date: 'Mar 28', category: 'Travel', total: 18500, paidBy: 'Me',
    members: ['Me', 'Harsh Chhabra', 'Siya Satija', 'Shivansh Prasad Choudhary'],
    splits: [
      { name: 'Harsh Chhabra', upi: 'harsh@ybl', amount: 4625, settled: true },
      { name: 'Siya Satija', upi: 'siya@paytm', amount: 4625, settled: false },
      { name: 'Shivansh Prasad Choudhary', upi: 'shiv@okicici', amount: 4625, settled: false },
    ],
    expenses: [
      { desc: 'Hotel — The Leela Goa', amount: 12000, paidBy: 'Me', date: 'Mar 25' },
      { desc: 'Cab to Airport', amount: 2400, paidBy: 'Harsh Chhabra', date: 'Mar 25' },
      { desc: 'Dinner at Bhatti Village', amount: 4100, paidBy: 'Me', date: 'Mar 27' },
    ]
  },
  {
    id: 2, name: 'Dinner — Social', date: 'Apr 1', category: 'Food', total: 3240, paidBy: 'Siya Satija',
    members: ['Me', 'Siya Satija', 'Tanishka Jayant'],
    splits: [
      { name: 'Me', upi: 'manas@paytm', amount: 1080, settled: false },
      { name: 'Tanishka Jayant', upi: 'tanishka@upi', amount: 1080, settled: true },
    ],
    expenses: [
      { desc: 'Food & Drinks', amount: 2800, paidBy: 'Siya Satija', date: 'Apr 1' },
      { desc: 'Dessert — Corner House', amount: 440, paidBy: 'Tanishka Jayant', date: 'Apr 1' },
    ]
  },
  {
    id: 3, name: 'Flat Groceries 🛒', date: 'Apr 2', category: 'Groceries', total: 2100, paidBy: 'Me',
    members: ['Me', 'Harsh Chhabra', 'Shivansh Prasad Choudhary'],
    splits: [
      { name: 'Harsh Chhabra', upi: 'harsh@ybl', amount: 700, settled: false },
      { name: 'Shivansh Prasad Choudhary', upi: 'shiv@okicici', amount: 700, settled: true },
    ],
    expenses: [
      { desc: 'Big Basket Order', amount: 1650, paidBy: 'Me', date: 'Apr 2' },
      { desc: 'Milk & Bread', amount: 450, paidBy: 'Shivansh Prasad Choudhary', date: 'Apr 2' },
    ]
  },
];

export default function Splitwise() {
  const navigate = useNavigate();
  const [groups, setGroups] = useState(() => {
    const saved = localStorage.getItem('finpilot_split_groups');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return initialGroups;
  });

  useEffect(() => {
    localStorage.setItem('finpilot_split_groups', JSON.stringify(groups));
  }, [groups]);

  const [activeGroup, setActiveGroup] = useState(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [tab, setTab] = useState('groups'); // 'groups' | 'balances'

  // Form state
  const [newGroup, setNewGroup] = useState({ name: '', amount: '', paidBy: 'Me', selectedContacts: [] });
  const [splitType, setSplitType] = useState('equal'); // 'equal', 'unequal', 'percentage'
  const [customSplits, setCustomSplits] = useState({});
  const [notification, setNotification] = useState(null);

  const showNotification = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  // Dynamic balances computation
  const netBalances = useMemo(() => {
    return contacts.map(c => {
      let net = 0;
      groups.forEach(g => {
        // If I paid, then any split for `c.name` that is not settled means `c` owes `Me` -> net += amount
        // If `c` paid (g.paidBy === c.name), then if there is a split for `Me` that is not settled -> I owe `c` -> net -= amount
        if (g.paidBy === 'Me') {
           const theirSplit = g.splits.find(s => s.name === c.name && !s.settled);
           if (theirSplit) net += theirSplit.amount;
        } else if (g.paidBy === c.name) {
           const mySplit = g.splits.find(s => s.name === 'Me' && !s.settled);
           if (mySplit) net -= mySplit.amount;
        }
      });
      return { ...c, net };
    });
  }, [groups]);

  const totalIOwe = netBalances.filter(b => b.net < 0).reduce((s, b) => s + Math.abs(b.net), 0);
  const totalOwedToMe = netBalances.filter(b => b.net > 0).reduce((s, b) => s + b.net, 0);

  const markSettled = (groupId, splitName) => {
    setGroups(prev => prev.map(g =>
      g.id === groupId ? {
        ...g, splits: g.splits.map(s => s.name === splitName ? { ...s, settled: true } : s)
      } : g
    ));
    if (activeGroup?.id === groupId) {
      setActiveGroup(prev => ({
        ...prev,
        splits: prev.splits.map(s => s.name === splitName ? { ...s, settled: true } : s)
      }));
    }
  };

  const addGroup = () => {
    if (!newGroup.name || !newGroup.amount || newGroup.selectedContacts.length === 0) return;
    const totalAmount = parseFloat(newGroup.amount);
    
    // Calculate shares
    let finalSplits = [];
    
    newGroup.selectedContacts.forEach(id => {
      const c = contacts.find(cc => cc.id === id);
      let amount = 0;
      
      if (splitType === 'equal') {
        amount = Math.round(totalAmount / (newGroup.selectedContacts.length + 1));
      } else if (splitType === 'unequal') {
        amount = parseFloat(customSplits[id]) || 0;
      } else if (splitType === 'percentage') {
        const pct = parseFloat(customSplits[id]) || 0;
        amount = Math.round((totalAmount * pct) / 100);
      }
      
      finalSplits.push({ name: c.name, upi: c.upi, amount: amount, settled: false });
    });

    // Determine "Me" split if needed (mostly for when others paid)
    if (newGroup.paidBy !== 'Me') {
       let myAmount = 0;
       if (splitType === 'equal') myAmount = Math.round(totalAmount / (newGroup.selectedContacts.length + 1));
       else if (splitType === 'unequal') myAmount = parseFloat(customSplits['Me']) || 0;
       else if (splitType === 'percentage') myAmount = Math.round((totalAmount * (parseFloat(customSplits['Me']) || 0)) / 100);
       
       finalSplits.push({ name: 'Me', upi: 'manas@paytm', amount: myAmount, settled: false });
    }

    const newG = {
      id: Date.now(), name: newGroup.name, date: 'Today',
      category: 'Other', total: totalAmount,
      paidBy: newGroup.paidBy, 
      members: ['Me', ...newGroup.selectedContacts.map(id => contacts.find(c=>c.id===id).name)],
      splits: finalSplits,
      expenses: [{ desc: newGroup.name, amount: totalAmount, paidBy: newGroup.paidBy, date: 'Today' }]
    };
    
    setGroups(prev => [newG, ...prev]);
    setShowAddModal(false);
    setNewGroup({ name: '', amount: '', paidBy: 'Me', selectedContacts: [] });
    setCustomSplits({});
    setSplitType('equal');
  };

  const handleContactToggle = (id) => {
    setNewGroup(p => {
      const selected = p.selectedContacts.includes(id);
      return { 
        ...p, 
        selectedContacts: selected ? p.selectedContacts.filter(cid => cid !== id) : [...p.selectedContacts, id] 
      };
    });
  };

  return (
    <div style={{ backgroundColor: C.bg, minHeight: '100%', paddingBottom: 20, position: 'relative' }}>
      
      {/* Top Notification */}
      {notification && (
        <div style={{
          position: 'fixed', top: 20, left: '50%', transform: 'translateX(-50%)',
          background: '#10B981', color: '#fff', padding: '12px 20px', borderRadius: 12,
          fontSize: 14, fontWeight: 700, boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
          zIndex: 100, display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap'
        }}>
          <span>🔔</span> {notification}
        </div>
      )}

      {/* Header */}
      <div style={{ backgroundColor: C.secondary, padding: '16px 20px 20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 10, width: 34, height: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}>
              <ArrowLeft size={18} />
            </button>
            <div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)', fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase' }}>Split & Settle</div>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#fff' }}>Group Expenses</div>
            </div>
          </div>
          <button onClick={() => setShowAddModal(true)} style={{ background: C.primary, border: 'none', borderRadius: 12, width: 40, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', boxShadow: '0 4px 12px rgba(0,186,242,0.4)' }}>
            <Plus size={22} strokeWidth={2.5} />
          </button>
        </div>

        {/* Summary row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '12px 14px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>You Owe</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#FF8080' }}>₹{totalIOwe.toLocaleString()}</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 14, padding: '12px 14px', border: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.55)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: 4 }}>Owed to You</div>
            <div style={{ fontSize: 22, fontWeight: 900, color: '#4ade80' }}>₹{totalOwedToMe.toLocaleString()}</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, backgroundColor: C.card, borderBottom: `1px solid ${C.border}`, padding: '0 20px' }}>
        {['groups', 'balances'].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{
            flex: 1, padding: '13px 0', background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 13, fontWeight: 700, letterSpacing: '0.01em',
            color: tab === t ? C.primary : C.muted,
            borderBottom: tab === t ? `2.5px solid ${C.primary}` : '2.5px solid transparent',
          }}>
            {t === 'groups' ? '📋 Groups' : '⚖️ Balances'}
          </button>
        ))}
      </div>

      <div style={{ padding: '16px 16px 0' }}>

        {tab === 'groups' && (
          <>
            {groups.map(g => {
              const unsettled = g.splits.filter(s => !s.settled && s.name !== g.paidBy).length; // Only count unpaid relative to payer
              return (
                <div key={g.id} onClick={() => setActiveGroup(g)} style={{
                  backgroundColor: C.card, borderRadius: 18, marginBottom: 12,
                  border: `1px solid ${C.border}`, overflow: 'hidden', cursor: 'pointer',
                }}>
                  <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 48, height: 48, borderRadius: 14, background: `${C.primary}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                      {g.category === 'Travel' ? '✈️' : g.category === 'Food' ? '🍽️' : '🛒'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: C.text }}>{g.name}</div>
                      <div style={{ fontSize: 11, color: C.muted, fontWeight: 500, marginTop: 2 }}>
                        {g.members.length} people · {g.date}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 15, fontWeight: 900, color: C.text }}>₹{g.total.toLocaleString()}</div>
                      <div style={{ fontSize: 11, fontWeight: 700, color: unsettled > 0 ? C.warning : C.success, marginTop: 2 }}>
                        {unsettled > 0 ? `${unsettled} pending` : '✓ Settled'}
                      </div>
                    </div>
                  </div>
                  {/* Member avatars */}
                  <div style={{ padding: '0 16px 14px', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ display: 'flex' }}>
                      {g.members.slice(0, 4).map((m, i) => (
                        <div key={i} style={{
                          width: 26, height: 26, borderRadius: '50%', marginLeft: i > 0 ? -8 : 0,
                          background: m === 'Me' ? C.primary : contacts.find(c => c.name === m)?.color || '#999',
                          border: `2px solid ${C.card}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 10, fontWeight: 800, color: '#fff', zIndex: 10 - i,
                        }}>
                          {m[0]}
                        </div>
                      ))}
                    </div>
                    <span style={{ fontSize: 11, color: C.muted, fontWeight: 600 }}>Paid by {g.paidBy}</span>
                    <ChevronRight size={14} color={C.muted} style={{ marginLeft: 'auto' }} />
                  </div>
                </div>
              );
            })}
          </>
        )}

        {tab === 'balances' && (
          <>
            {netBalances.map(b => (
              <div key={b.id} style={{ backgroundColor: C.card, borderRadius: 16, marginBottom: 10, border: `1px solid ${C.border}`, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 14 }}>
                <div style={{ width: 46, height: 46, borderRadius: 14, background: `${b.color}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>
                  {b.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: C.text }}>{b.name}</div>
                  <div style={{ fontSize: 11, color: C.muted, fontWeight: 500, marginTop: 2 }}>{b.upi}</div>
                </div>
                <div style={{ textAlign: 'right', paddingRight: 8 }}>
                  <div style={{ fontSize: 15, fontWeight: 900, color: b.net > 0 ? C.success : b.net < 0 ? C.danger : C.muted }}>
                    {b.net === 0 ? 'Settled' : b.net > 0 ? `+₹${b.net.toLocaleString()}` : `-₹${Math.abs(b.net).toLocaleString()}`}
                  </div>
                  <div style={{ fontSize: 10, color: C.muted, fontWeight: 600, marginTop: 2 }}>
                    {b.net > 0 ? 'owes you' : b.net < 0 ? 'you owe' : ''}
                  </div>
                </div>
                {b.net !== 0 && (
                  <button onClick={() => b.net < 0 ? navigate('/scan', { state: { recipient: b.name, upi: b.upi, amount: Math.abs(b.net).toString() } }) : showNotification(`Reminder sent to ${b.name} for ₹${Math.abs(b.net).toLocaleString()}`)} style={{
                    background: b.net < 0 ? C.primary : C.secondary,
                    color: '#fff', border: 'none', borderRadius: 10, padding: '8px 14px',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer', flexShrink: 0,
                  }}>
                    {b.net < 0 ? 'Pay' : 'Remind'}
                  </button>
                )}
              </div>
            ))}
          </>
        )}
      </div>

      {/* Group Detail Modal */}
      {activeGroup && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={() => setActiveGroup(null)}>
          <div style={{ background: C.card, borderRadius: '24px 24px 0 0', width: '100%', maxWidth: 420, maxHeight: '85vh', overflow: 'hidden', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
            <div style={{ padding: '8px 0 0', display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: 40, height: 4, borderRadius: 2, background: C.border }} />
            </div>

            <div style={{ padding: '16px 20px', borderBottom: `1px solid ${C.border}`, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: C.text }}>{activeGroup.name}</div>
                <div style={{ fontSize: 12, color: C.muted, fontWeight: 500 }}>₹{activeGroup.total.toLocaleString()} total · {activeGroup.date}</div>
              </div>
              <button onClick={() => setActiveGroup(null)} style={{ background: C.mutedBg, border: 'none', borderRadius: '50%', width: 32, height: 32, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: C.muted }}>
                <X size={16} />
              </button>
            </div>

            <div style={{ overflowY: 'auto', flex: 1, paddingBottom: 24 }}>
              {/* Expenses breakdown */}
              <div style={{ padding: '14px 20px 8px' }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>Expenses</div>
                {activeGroup.expenses.map((e, i) => (
                  <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10, padding: '10px 14px', background: C.bg, borderRadius: 12 }}>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{e.desc}</div>
                      <div style={{ fontSize: 11, color: C.muted, fontWeight: 500 }}>Paid by {e.paidBy} · {e.date}</div>
                    </div>
                    <div style={{ fontSize: 14, fontWeight: 800, color: C.text }}>₹{e.amount.toLocaleString()}</div>
                  </div>
                ))}
              </div>

              {/* Who owes what */}
              <div style={{ padding: '0 20px 20px' }}>
                <div style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>Splits</div>
                {activeGroup.splits.filter(s => s.name !== activeGroup.paidBy).map((s, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10, padding: '12px 14px', background: C.bg, borderRadius: 12 }}>
                    <div style={{ width: 36, height: 36, borderRadius: 10, background: `${contacts.find(c=>c.name===s.name)?.color || C.primary}20`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>
                      {contacts.find(c => c.name === s.name)?.avatar || '👤'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 13, fontWeight: 700, color: C.text }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: C.muted }}>{s.upi || 'manas@paytm'}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: 14, fontWeight: 800, color: s.settled ? C.success : C.danger }}>
                        ₹{s.amount.toLocaleString()}
                      </div>
                    </div>
                    {!s.settled ? (
                      activeGroup.paidBy === 'Me' ? (
                        <button onClick={() => markSettled(activeGroup.id, s.name)} style={{ background: C.primary, color: '#fff', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                          Mark Paid
                        </button>
                      ) : s.name === 'Me' ? (
                         <button onClick={() => { setActiveGroup(null); navigate('/scan', { state: { recipient: activeGroup.paidBy, amount: s.amount } }); }} style={{ background: C.primary, color: '#fff', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>
                          Pay Now
                        </button>
                      ) : null
                    ) : (
                      <div style={{ background: `${C.success}15`, color: C.success, borderRadius: 8, padding: '7px 12px', fontSize: 11, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={12} /> Paid
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Group Modal */}
      {showAddModal && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 50, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={() => setShowAddModal(false)}>
          <div style={{ background: C.card, borderRadius: '24px 24px 0 0', width: '100%', maxWidth: 420, maxHeight: '90vh', overflowY: 'auto', padding: '20px 20px 36px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <div style={{ width: 40, height: 4, borderRadius: 2, background: C.border }} />
            </div>
            <div style={{ fontSize: 16, fontWeight: 800, color: C.text, marginBottom: 18 }}>Create New Split</div>

            <input value={newGroup.name} onChange={e => setNewGroup(p => ({ ...p, name: e.target.value }))}
              placeholder="What's this expense for? e.g. Goa Trip 🏖️"
              style={{ width: '100%', padding: '12px 14px', borderRadius: 12, border: `1.5px solid ${C.border}`, background: C.bg, color: C.text, fontSize: 14, fontWeight: 600, marginBottom: 12, outline: 'none', boxSizing: 'border-box' }} />

            <div style={{ position: 'relative', marginBottom: 16 }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', fontSize: 16, fontWeight: 800, color: C.muted }}>₹</span>
              <input type="number" value={newGroup.amount} onChange={e => setNewGroup(p => ({ ...p, amount: e.target.value }))}
                placeholder="Total Amount"
                style={{ width: '100%', padding: '12px 14px 12px 32px', borderRadius: 12, border: `1.5px solid ${C.border}`, background: C.bg, color: C.text, fontSize: 18, fontWeight: 800, outline: 'none', boxSizing: 'border-box' }} />
            </div>

            <div style={{ display: 'flex', gap: 8, background: C.mutedBg, padding: 4, borderRadius: 10, marginBottom: 16 }}>
              {[
                { id: 'equal', icon: '=', label: 'Equal' },
                { id: 'unequal', icon: '≠', label: 'Unequal' },
                { id: 'percentage', icon: '%', label: 'Percent' }
              ].map(t => (
                <button key={t.id} onClick={() => setSplitType(t.id)} style={{
                  flex: 1, padding: '8px 0', border: 'none', borderRadius: 8, cursor: 'pointer',
                  background: splitType === t.id ? C.card : 'transparent',
                  color: splitType === t.id ? C.primary : C.muted,
                  boxShadow: splitType === t.id ? '0 2px 8px rgba(0,0,0,0.05)' : 'none',
                  fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                }}>
                  <span style={{ fontSize: 14, fontWeight: 900 }}>{t.icon}</span> {t.label}
                </button>
              ))}
            </div>

            <div style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 10 }}>Split With</div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 18 }}>
              {contacts.map(c => {
                const selected = newGroup.selectedContacts.includes(c.id);
                return (
                  <div key={c.id} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                    <button onClick={() => handleContactToggle(c.id)}
                      style={{ padding: '10px 10px', borderRadius: 12, border: `1.5px solid ${selected ? c.color : C.border}`, background: selected ? `${c.color}15` : C.bg, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, transition: 'all 0.15s' }}>
                      <span style={{ fontSize: 18 }}>{c.avatar}</span>
                      <div style={{ textAlign: 'left' }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: C.text }}>{c.name.split(' ')[0]}</div>
                        {selected && splitType === 'equal' && <div style={{ fontSize: 10, color: c.color, fontWeight: 600 }}>₹{newGroup.amount ? Math.round(parseFloat(newGroup.amount) / (newGroup.selectedContacts.length + 1)) : 0}</div>}
                      </div>
                    </button>
                    {selected && splitType !== 'equal' && (
                      <input type="number" placeholder={splitType === 'percentage' ? '%' : '₹ Amount'} 
                        value={customSplits[c.id] || ''} onChange={e => setCustomSplits(s => ({...s, [c.id]: e.target.value}))}
                        style={{ padding: '6px 10px', borderRadius: 8, border: `1px solid ${C.border}`, fontSize: 11, background: C.bg, color: C.text }} />
                    )}
                  </div>
                );
              })}
            </div>
            
            {/* Added a me input for unequal/pct so "Me" can input their share */}
            {newGroup.selectedContacts.length > 0 && splitType !== 'equal' && (
               <div style={{ marginBottom: 18 }}>
                  <div style={{ fontSize: 11, fontWeight: 800, color: C.muted, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 6 }}>Your Share</div>
                  <input type="number" placeholder={splitType === 'percentage' ? '%' : '₹ Amount'} 
                      value={customSplits['Me'] || ''} onChange={e => setCustomSplits(s => ({...s, ['Me']: e.target.value}))}
                      style={{ width: '100%', padding: '10px 14px', borderRadius: 10, border: `1.5px solid ${C.border}`, fontSize: 13, background: C.bg, color: C.text, boxSizing: 'border-box' }} />
               </div>
            )}

            <button onClick={addGroup} style={{ width: '100%', padding: '14px', background: C.primary, color: '#fff', border: 'none', borderRadius: 14, fontSize: 15, fontWeight: 800, cursor: 'pointer', boxShadow: '0 4px 16px rgba(0,186,242,0.3)' }}>
              Create Split
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
