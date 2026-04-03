import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from 'next-themes';

const C = {
  primary: '#00BAF2', secondary: '#002E6E', success: '#21C17A',
  danger: '#FF5E5E', warning: '#F59E0B',
};

const cardStyle = (bg = '#fff') => ({
  backgroundColor: bg, borderRadius: 18, marginBottom: 12,
  border: '1px solid rgba(0,0,0,0.07)', overflow: 'hidden',
  boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
});

export default function Profile() {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [showQR, setShowQR] = useState(false);
  const isDark = theme === 'dark';
  const bg = isDark ? '#0f1923' : '#f2f5f9';
  const cardBg = isDark ? '#1a2535' : '#ffffff';
  const textPrimary = isDark ? '#f0f4ff' : '#0d1b2e';
  const textMuted = isDark ? '#7a8fa6' : '#6b7b8d';
  const borderColor = isDark ? 'rgba(255,255,255,0.07)' : 'rgba(0,0,0,0.07)';

  const settingsRows = [
    { group: '🔐 Security', items: [
      { emoji: '👆', label: 'Pay with Fingerprint', sub: 'Enable biometric payments', action: () => alert('Biometric setup') },
      { emoji: '🛡️', label: 'Security Shield', sub: 'Protect from fraud & phishing', action: () => alert('Shield active') },
      { emoji: '🔑', label: 'Change UPI PIN', sub: 'Reset your 4 or 6-digit PIN', action: () => alert('PIN change flow') },
    ]},
    { group: '💳 Payments', items: [
      { emoji: '🏦', label: 'Linked Bank Accounts', sub: 'HDFC Bank — •••• 9235', action: () => alert('Bank accounts') },
      { emoji: '🔄', label: 'Automatic Payments', sub: 'Manage UPI mandates & SIPs', action: () => alert('Mandates') },
      { emoji: '📋', label: 'Orders & Bookings', sub: 'Recharge, travel & more', action: () => navigate('/transactions') },
    ]},
    { group: '⚙️ Preferences', items: [
      { emoji: isDark ? '☀️' : '🌙', label: 'Appearance', sub: `${isDark ? 'Dark' : 'Light'} mode — Tap to toggle`, action: () => setTheme(isDark ? 'light' : 'dark') },
      { emoji: '🔔', label: 'Notifications', sub: 'Alerts, reminders & offers', action: () => alert('Notification settings') },
      { emoji: '🌐', label: 'Language & Region', sub: 'English (India) · ₹ INR', action: () => alert('Language settings') },
    ]},
    { group: '📊 FinPilot AI', items: [
      { emoji: '📈', label: 'AI Insights', sub: 'Spending patterns & forecasts', action: () => navigate('/insights') },
      { emoji: '🤖', label: 'FinAI Co-pilot', sub: 'Your personal finance advisor', action: () => navigate('/assistant') },
      { emoji: '🤝', label: 'Split & Settle', sub: 'Manage group expenses', action: () => navigate('/splitwise') },
    ]},
  ];

  return (
    <div style={{ backgroundColor: bg, minHeight: '100%', paddingBottom: 24 }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(150deg, ${C.secondary} 0%, #003f8a 100%)`, padding: '20px 20px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <button onClick={() => navigate('/')} style={{ background: 'rgba(255,255,255,0.12)', border: 'none', borderRadius: 10, width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 18 }}>
            ←
          </button>
          <span style={{ fontSize: 17, fontWeight: 800, color: '#fff' }}>Profile & Settings</span>
        </div>

        {/* Profile card */}
        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 20, padding: '18px 18px 14px', border: '1px solid rgba(255,255,255,0.15)', backdropFilter: 'blur(8px)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 14 }}>
            <div style={{ position: 'relative' }}>
              <img src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop"
                style={{ width: 68, height: 68, borderRadius: 20, objectFit: 'cover', border: '3px solid rgba(255,255,255,0.3)' }} alt="avatar" />
              <div style={{ position: 'absolute', bottom: -2, right: -2, background: C.success, borderRadius: '50%', width: 16, height: 16, border: '2.5px solid rgba(0,46,110,1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 9 }}>✓</div>
            </div>
            <div>
              <div style={{ fontSize: 19, fontWeight: 900, color: '#fff', letterSpacing: '-0.3px' }}>Manas Kumar</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)', fontWeight: 600, marginTop: 2 }}>manas@paytm · Verified ✓</div>
              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', fontWeight: 500, marginTop: 1 }}>+91 91409 01664</div>
            </div>
          </div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
            {[
              { label: 'Wallet', value: '₹24,580' },
              { label: 'This Month', value: '₹11,037' },
              { label: 'Saved', value: '₹30,963' },
            ].map(s => (
              <div key={s.label} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 12, padding: '8px 10px', textAlign: 'center' }}>
                <div style={{ fontSize: 13, fontWeight: 800, color: '#fff' }}>{s.value}</div>
                <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>{s.label}</div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { emoji: '📲', label: 'My QR Code', action: () => setShowQR(true) },
              { emoji: '✏️', label: 'Edit Profile', action: () => alert('Edit profile') },
              { emoji: '📤', label: 'Share', action: () => alert('Share profile link') },
            ].map(btn => (
              <button key={btn.label} onClick={btn.action} style={{
                flex: 1, background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff', borderRadius: 12, padding: '9px 4px', fontSize: 11, fontWeight: 700,
                cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4,
              }}>
                {btn.emoji} {btn.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Settings groups */}
      <div style={{ padding: '16px 16px 0' }}>
        {settingsRows.map(group => (
          <div key={group.group} style={{ ...cardStyle(cardBg), marginBottom: 14 }}>
            <div style={{ padding: '12px 16px 8px', borderBottom: `1px solid ${borderColor}` }}>
              <span style={{ fontSize: 11, fontWeight: 800, color: textMuted, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{group.group}</span>
            </div>
            {group.items.map((item, idx) => (
              <button key={idx} onClick={item.action} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 14, padding: '14px 16px',
                background: 'none', border: 'none', borderTop: idx > 0 ? `1px solid ${borderColor}` : 'none',
                cursor: 'pointer', textAlign: 'left',
              }}>
                <div style={{ width: 42, height: 42, borderRadius: 14, background: isDark ? 'rgba(255,255,255,0.06)' : '#f4f6f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>
                  {item.emoji}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 14, fontWeight: 700, color: textPrimary }}>{item.label}</div>
                  <div style={{ fontSize: 11, color: textMuted, fontWeight: 500, marginTop: 2 }}>{item.sub}</div>
                </div>
                <span style={{ color: textMuted, fontSize: 16 }}>›</span>
              </button>
            ))}
          </div>
        ))}

        {/* Logout */}
        <button style={{ width: '100%', background: isDark ? 'rgba(255,94,94,0.1)' : '#fff4f4', border: `1px solid rgba(255,94,94,0.25)`, borderRadius: 16, padding: '16px', display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer', marginBottom: 8 }}>
          <div style={{ width: 42, height: 42, borderRadius: 14, background: 'rgba(255,94,94,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>🚪</div>
          <span style={{ fontSize: 14, fontWeight: 800, color: C.danger }}>Log Out</span>
        </button>
        <div style={{ textAlign: 'center', fontSize: 11, color: textMuted, fontWeight: 500 }}>FinPilot AI v1.0 · Secured by UPI Vault</div>
      </div>

      {/* QR Modal */}
      {showQR && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', zIndex: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center' }} onClick={() => setShowQR(false)}>
          <div style={{ background: cardBg, borderRadius: '24px 24px 0 0', width: '100%', maxWidth: 420, padding: '20px 24px 40px' }} onClick={e => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
              <div style={{ width: 40, height: 4, borderRadius: 2, background: borderColor }} />
            </div>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: textPrimary }}>Manas Kumar</div>
              <div style={{ fontSize: 12, color: textMuted, fontWeight: 600, marginTop: 4 }}>manas@paytm · Tap UPI ID to copy</div>
            </div>
            {/* QR visual */}
            <div style={{ background: '#fff', borderRadius: 20, padding: 20, border: `3px solid ${C.primary}30`, margin: '0 auto 20px', width: 'fit-content' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(10,1fr)', gap: 3, width: 200, height: 200 }}>
                {Array(100).fill(0).map((_, i) => {
                  const corners = [0,1,2,10,11,20,9,18,19];
                  const isCorner = corners.includes(i) || corners.includes(99-i) || corners.includes(90+i%10);
                  return <div key={i} style={{ borderRadius: 2, background: (isCorner || Math.random() > 0.5) ? '#002E6E' : 'transparent' }} />;
                })}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
              <div style={{ background: `${C.primary}15`, border: `1px solid ${C.primary}30`, borderRadius: 10, padding: '8px 18px', display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }} onClick={() => { navigator.clipboard?.writeText('manas@paytm'); alert('Copied!'); }}>
                <span style={{ fontSize: 13, fontWeight: 700, color: C.primary }}>📋 manas@paytm</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button style={{ flex: 1, background: isDark ? 'rgba(255,255,255,0.07)' : '#f4f6f9', border: `1px solid ${borderColor}`, borderRadius: 14, padding: '13px', fontSize: 13, fontWeight: 700, color: textPrimary, cursor: 'pointer' }} onClick={() => alert('Sharing...')}>📤 Share QR</button>
              <button style={{ flex: 1, background: C.primary, border: 'none', borderRadius: 14, padding: '13px', fontSize: 13, fontWeight: 800, color: '#fff', cursor: 'pointer', boxShadow: '0 4px 14px rgba(0,186,242,0.4)' }} onClick={() => setShowQR(false)}>Done</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
