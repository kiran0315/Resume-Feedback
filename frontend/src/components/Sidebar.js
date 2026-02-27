import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const loc      = useLocation();

  const userNav = [
    { icon: '🏠', label: 'Dashboard',     path: '/dashboard' },
    { icon: '📄', label: 'Upload Resume', path: '/upload' },
    { icon: '📊', label: 'Score History', path: '/history' },
    { icon: '📋', label: 'ATS Templates', path: '/templates' },
    { icon: '👨‍💼', label: 'Find Experts',  path: '/experts' },
    { icon: '💬', label: 'Messages',      path: '/chat' },
    { icon: '💰', label: 'My Wallet',     path: '/wallet' },
    { icon: '⚙️', label: 'Settings',      path: '/settings' },
  ];

  const expertNav = [
    { icon: '🏠', label: 'Dashboard',    path: '/expert' },
    { icon: '👤', label: 'Edit Profile', path: '/expert/profile' },
    { icon: '💬', label: 'Messages',     path: '/chat' },
    { icon: '⚙️', label: 'Settings',     path: '/settings' },
  ];

  const nav = user?.role === 'expert' ? expertNav : userNav;
  const isActive = (path) => loc.pathname === path || (path !== '/dashboard' && path !== '/expert' && loc.pathname.startsWith(path));

  return (
    <div style={{ width:240, minHeight:'100vh', background:'#0f172a', position:'fixed', top:0, left:0, display:'flex', flexDirection:'column', zIndex:100, fontFamily:"'DM Sans',sans-serif" }}>
      {/* Brand */}
      <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, background:'linear-gradient(135deg,#6366f1,#4f46e5)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>📑</div>
          <div>
            <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:15, color:'#fff' }}>ResumeFeedback</div>
            <div style={{ fontSize:10, color: user?.role === 'expert' ? '#f59e0b' : '#60a5fa', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.5px' }}>
              {user?.role === 'expert' ? '⭐ Expert Portal' : '👤 User Portal'}
            </div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:'12px 10px' }}>
        {nav.map(item => {
          const active = isActive(item.path);
          return (
            <div key={item.path}
              onClick={() => navigate(item.path)}
              style={{
                display:'flex', alignItems:'center', gap:10,
                padding:'10px 12px', borderRadius:10, marginBottom:2,
                cursor:'pointer', transition:'all 0.15s',
                background: active ? 'rgba(99,102,241,0.2)' : 'transparent',
                color: active ? '#a5b4fc' : '#94a3b8',
                borderLeft: active ? '3px solid #6366f1' : '3px solid transparent',
                fontWeight: active ? 700 : 400, fontSize:14,
              }}
              onMouseEnter={e => { if (!active) { e.currentTarget.style.background = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = '#e2e8f0'; }}}
              onMouseLeave={e => { if (!active) { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = '#94a3b8'; }}}
            >
              <span style={{ fontSize:17 }}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          );
        })}
      </nav>

      {/* User Card */}
      <div style={{ padding:'14px 16px', borderTop:'1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
          <div style={{ width:36, height:36, borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:800, fontSize:15, color:'#fff', flexShrink:0 }}>
            {user?.name?.[0]?.toUpperCase() || '?'}
          </div>
          <div style={{ overflow:'hidden' }}>
            <div style={{ fontSize:13, fontWeight:600, color:'#e2e8f0', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{user?.name}</div>
            <div style={{ fontSize:11, color:'#6b7280', textTransform:'capitalize' }}>{user?.role}</div>
          </div>
        </div>
        <button onClick={() => { logout(); navigate('/login'); }}
          style={{ width:'100%', padding:'8px', border:'none', borderRadius:8, background:'#ef4444', color:'#fff', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
          🚪 Logout
        </button>
      </div>
    </div>
  );
}