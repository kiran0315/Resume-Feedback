import React, { useState } from 'react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { updatePrice, toggleAvailability } from '../api';

export default function ExpertDashboard() {
  const { user, setUser } = useAuth();
  const ep = user?.expertProfile || {};
  const [price, setPrice] = useState(ep.pricePerMin || 0);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving]   = useState(false);
  const [msg, setMsg]         = useState('');

  const savePrice = async () => {
    setSaving(true);
    try {
      const res = await updatePrice(price);
      setUser(res.data);
      setMsg('Price updated!');
      setEditing(false);
      setTimeout(() => setMsg(''), 3000);
    } finally { setSaving(false); }
  };

  const toggleAvail = async () => {
    const res = await toggleAvailability(!ep.isAvailable);
    setUser(res.data);
  };

  const skills = ep.skills || [];

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>👨‍💼 Expert Dashboard</h1>
          <p>Manage your profile, pricing, and connect with job seekers</p>
        </div>

        {msg && <div className="alert alert-success">{msg}</div>}

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 20, marginBottom: 20 }}>
          {/* Profile card */}
          <div className="card" style={{ textAlign: 'center' }}>
            <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 32, fontWeight: 700, color: '#fff', margin: '0 auto 16px' }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <h2 style={{ fontWeight: 700, fontSize: 20 }}>{user?.name}</h2>
            <p style={{ color: '#6366f1', fontWeight: 600, marginTop: 4 }}>{ep.title}</p>
            <p style={{ color: '#64748b', fontSize: 13, marginTop: 2 }}>{ep.company}</p>
            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className={`badge ${ep.isAvailable ? 'badge-green' : 'badge-red'}`}>{ep.isAvailable ? '🟢 Available' : '🔴 Unavailable'}</span>
              <span className="badge badge-purple">⭐ Expert</span>
            </div>
            <div style={{ marginTop: 16 }}>
              <button className={`btn btn-sm ${ep.isAvailable ? 'btn-danger' : 'btn-success'}`} onClick={toggleAvail}>
                {ep.isAvailable ? 'Set Unavailable' : 'Set Available'}
              </button>
            </div>
          </div>

          {/* Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 12 }}>📋 Profile Details</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                {[
                  { label: 'Experience', val: `${ep.experience || 0} years` },
                  { label: 'Email', val: user?.email },
                  { label: 'LinkedIn', val: ep.linkedin || 'Not set' },
                  { label: 'Total Reviews', val: ep.totalReviews || 0 },
                ].map(i => (
                  <div key={i.label}>
                    <p style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{i.label}</p>
                    <p style={{ fontSize: 14, fontWeight: 600, marginTop: 2 }}>{i.val}</p>
                  </div>
                ))}
              </div>
              {ep.bio && <div style={{ marginTop: 16, padding: 12, background: '#f8fafc', borderRadius: 8 }}><p style={{ fontSize: 13, color: '#475569', lineHeight: 1.6 }}>{ep.bio}</p></div>}
            </div>

            <div className="card">
              <h3 style={{ fontWeight: 700, marginBottom: 12 }}>🏷️ Skills</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {skills.length > 0 ? skills.map(s => <span key={s} className="badge badge-blue">{s}</span>) : <p style={{ color: '#94a3b8', fontSize: 13 }}>No skills added</p>}
              </div>
            </div>
          </div>
        </div>

        {/* Pricing */}
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <div>
              <h3 style={{ fontWeight: 700 }}>💰 Consultation Pricing</h3>
              <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>Set the price users will pay per minute to consult with you</p>
            </div>
            {!editing && <button className="btn btn-primary btn-sm" onClick={() => setEditing(true)}>Edit Price</button>}
          </div>
          {editing ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontWeight: 700 }}>$</span>
                <input className="form-control" type="number" step="0.5" min="0" value={price} onChange={e => setPrice(e.target.value)} style={{ paddingLeft: 28, width: 140 }} />
              </div>
              <span style={{ color: '#64748b', fontSize: 14 }}>per minute</span>
              <button className="btn btn-primary btn-sm" onClick={savePrice} disabled={saving}>{saving ? 'Saving...' : 'Save'}</button>
              <button className="btn btn-secondary btn-sm" onClick={() => setEditing(false)}>Cancel</button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
              <span style={{ fontSize: 40, fontWeight: 800, color: '#6366f1' }}>${ep.pricePerMin || 0}</span>
              <span style={{ color: '#64748b' }}>per minute</span>
              <div style={{ marginLeft: 'auto', padding: '8px 16px', background: '#f0fdf4', borderRadius: 10, color: '#15803d', fontWeight: 600, fontSize: 14 }}>
                💡 Estimated: ${((ep.pricePerMin || 0) * 30).toFixed(0)} / 30-min session
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="stats-grid">
          {[
            { icon: '⭐', label: 'Rating',     val: `${ep.rating || '—'}/5`, color: '#f59e0b' },
            { icon: '💬', label: 'Reviews',    val: ep.totalReviews || 0,   color: '#6366f1' },
            { icon: '💰', label: 'Price/Min',  val: `$${ep.pricePerMin||0}`, color: '#22c55e' },
            { icon: '🎯', label: 'Experience', val: `${ep.experience||0}y`,  color: '#8b5cf6' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
              <div style={{ fontSize: 24 }}>{s.icon}</div>
              <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
