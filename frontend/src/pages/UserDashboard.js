import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import { getHistory } from '../api';

export default function UserDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState([]);

  useEffect(() => { getHistory().then(r => setResumes(r.data)).catch(() => {}); }, []);

  const avg = resumes.length ? Math.round(resumes.reduce((s, r) => s + r.overallScore, 0) / resumes.length) : 0;
  const best = resumes.length ? Math.max(...resumes.map(r => r.overallScore)) : 0;
  const color = s => s >= 80 ? '#22c55e' : s >= 60 ? '#f59e0b' : '#ef4444';

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>👋 Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p>Here's your resume improvement overview</p>
        </div>

        <div className="stats-grid">
          {[
            { label: 'Resumes Analyzed', val: resumes.length, color: '#6366f1', icon: '📄' },
            { label: 'Average Score',    val: `${avg}/100`,   color: color(avg),  icon: '📊' },
            { label: 'Best Score',       val: `${best}/100`,  color: color(best), icon: '🏆' },
            { label: 'Account Type',     val: 'Free',          color: '#8b5cf6',  icon: '⭐' },
          ].map(s => (
            <div key={s.label} className="stat-card" style={{ borderLeftColor: s.color }}>
              <div style={{ fontSize: 28, marginBottom: 6 }}>{s.icon}</div>
              <div className="stat-val" style={{ color: s.color }}>{s.val}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>
          <div className="card">
            <h3 style={{ fontWeight: 700, marginBottom: 16 }}>Recent Resume Analyses</h3>
            {resumes.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '32px 0', color: '#94a3b8' }}>
                <div style={{ fontSize: 40, marginBottom: 10 }}>📭</div>
                <p>No resumes yet. <span style={{ color: '#6366f1', cursor: 'pointer', fontWeight: 600 }} onClick={() => navigate('/upload')}>Upload your first resume →</span></p>
              </div>
            ) : (
              resumes.slice(0, 5).map(r => (
                <div key={r._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px 0', borderBottom: '1px solid #f1f5f9', cursor: 'pointer' }} onClick={() => navigate(`/result/${r._id}`)}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 24 }}>📄</span>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: 14 }}>{r.fileName}</p>
                      <p style={{ fontSize: 12, color: '#64748b' }}>{new Date(r.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 20, fontWeight: 800, color: color(r.overallScore) }}>{r.overallScore}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>/ 100</div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card" style={{ background: 'linear-gradient(135deg,#6366f1,#8b5cf6)', color: '#fff', cursor: 'pointer' }} onClick={() => navigate('/upload')}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>🚀</div>
              <h3 style={{ fontWeight: 700, marginBottom: 4 }}>Analyze Resume</h3>
              <p style={{ fontSize: 13, opacity: 0.85 }}>Upload and get instant AI feedback</p>
            </div>
            <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/templates')}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>📋</div>
              <h3 style={{ fontWeight: 700, marginBottom: 4 }}>ATS Templates</h3>
              <p style={{ fontSize: 13, color: '#64748b' }}>Download professional templates</p>
            </div>
            <div className="card" style={{ cursor: 'pointer' }} onClick={() => navigate('/experts')}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>👨‍💼</div>
              <h3 style={{ fontWeight: 700, marginBottom: 4 }}>Talk to Expert</h3>
              <p style={{ fontSize: 13, color: '#64748b' }}>Get personalized resume help</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
