import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home, ScanLine, History, MessageSquare, SplitSquareHorizontal } from 'lucide-react';

import Dashboard from './pages/Dashboard';
import ScanPay from './pages/ScanPay';
import Transactions from './pages/Transactions';
import Insights from './pages/Insights';
import Assistant from './pages/Assistant';
import Splitwise from './pages/Splitwise';
import Profile from './pages/Profile';

function BottomNav() {
  const location = useLocation();
  const path = location.pathname;
  if (path === '/scan' || path === '/profile') return null;

  return (
    <nav style={{
      display: 'flex',
      alignItems: 'flex-end',
      justifyContent: 'space-around',
      backgroundColor: 'hsl(var(--card))',
      borderTop: '1px solid hsl(var(--border))',
      padding: '8px 8px 12px 8px',
      boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
      flexShrink: 0,
    }}>
      {[
        { to: '/', icon: Home, label: 'Home' },
        { to: '/splitwise', icon: SplitSquareHorizontal, label: 'Split' },
      ].map(({ to, icon: Icon, label }) => (
        <Link key={to} to={to} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          width: 60, padding: '6px 4px', borderRadius: 12,
          color: path === to ? '#00BAF2' : '#94a3b8',
          textDecoration: 'none', transition: 'color 0.2s',
        }}>
          <Icon size={22} strokeWidth={path === to ? 2.5 : 1.8} />
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.04em' }}>{label}</span>
        </Link>
      ))}

      {/* Centre FAB */}
      <Link to="/scan" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textDecoration: 'none', marginBottom: 8 }}>
        <div style={{
          width: 56, height: 56,
          backgroundColor: '#00BAF2',
          borderRadius: 18,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 6px 20px rgba(0,186,242,0.45)',
          transition: 'transform 0.15s',
          marginBottom: 4,
        }}>
          <ScanLine size={26} color="white" strokeWidth={2.5} />
        </div>
        <span style={{ fontSize: 10, fontWeight: 800, color: '#00BAF2', letterSpacing: '0.03em' }}>Scan QR</span>
      </Link>

      {[
        { to: '/transactions', icon: History, label: 'Passbook' },
        { to: '/assistant', icon: MessageSquare, label: 'FinAI' },
      ].map(({ to, icon: Icon, label }) => (
        <Link key={to} to={to} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
          width: 60, padding: '6px 4px', borderRadius: 12,
          color: path === to ? '#00BAF2' : '#94a3b8',
          textDecoration: 'none', transition: 'color 0.2s',
        }}>
          <Icon size={22} strokeWidth={path === to ? 2.5 : 1.8} />
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.04em' }}>{label}</span>
        </Link>
      ))}
    </nav>
  );
}

export default function App() {
  return (
    <Router>
      {/* Desktop centering shell */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        minHeight: '100dvh',
        backgroundColor: 'hsl(var(--canvas))',
      }}>
        {/* Phone container — exact mobile proportions */}
        <div style={{
          width: '100%',
          maxWidth: 390,
          height: '100vh',
          height: '100dvh',
          maxHeight: 844,
          display: 'flex',
          flexDirection: 'column',
          backgroundColor: 'hsl(var(--canvas))',
          borderRadius: window.innerWidth > 500 ? 40 : 0,
          overflow: 'hidden',
          boxShadow: window.innerWidth > 500 ? '0 30px 80px -20px rgba(0,30,80,0.3), 0 8px 30px rgba(0,0,0,0.12)' : 'none',
          border: window.innerWidth > 500 ? '1px solid hsl(var(--border))' : 'none',
        }}>
          {/* Scrollable content */}
          <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }} className="no-scrollbar">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/scan" element={<ScanPay />} />
              <Route path="/transactions" element={<Transactions />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/assistant" element={<Assistant />} />
              <Route path="/splitwise" element={<Splitwise />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </div>
          
          {/* Bottom nav — flex child, never overlaps */}
          <BottomNav />
        </div>
      </div>
    </Router>
  );
}
