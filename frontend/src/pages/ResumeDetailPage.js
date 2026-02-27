import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getResumeResult } from '../api';
import Sidebar from '../components/Sidebar';
import ScoreRing from '../components/ScoreRing';

const sc = s => s >= 75 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444';

export default function ResumeDetailPage() {
  const { id } = useParams();
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getResumeResult(id).then(r => setResume(r.data)).finally(() => setLoading(false)); }, [id]);

  if (loading) return <div className="app-layout"><Sidebar /><main className="main-content"><div className="spinner" /></main></div>;
  if (!resume) return <div className="app-layout"><Sidebar /><main className="main-content"><p>Not found</p></main></div>;

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="flex-between mb-24">
          <div className="page-header" style={{ margin: 0 }}>
            <h1>{resume.originalName}</h1>
            <p>{new Date(resume.createdAt).toLocaleString()}</p>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            <Link to="/resume/history" className="btn btn-secondary">← History</Link>
            <Link to="/experts" className="btn btn-primary">Talk to Expert</Link>
          </div>
        </div>

        <div className="card mb-24" style={{ background: 'linear-gradient(135deg, #0f172a, #1e1b4b)', border: 'none' }}>
          <div style={{ display: 'flex', gap: 32, alignItems: 'center', flexWrap: 'wrap' }}>
            <ScoreRing score={resume.overallScore || 0} size={140} label="Overall Score" />
            <ScoreRing score={resume.atsScore || 0} size={110} label="ATS Score" />
            <div style={{ flex: 1, color: '#fff' }}>
              <p style={{ color: 'rgba(255,255,255,0.7)', lineHeight: 1.7 }}>{resume.summary}</p>
            </div>
          </div>
        </div>

        <div className="grid-2" style={{ alignItems: 'start' }}>
          <div className="card">
            <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Section Breakdown</h2>
            {resume.sections?.map(s => (
              <div key={s.name} style={{ marginBottom: 20 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600 }}>{s.name}</span>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <span className={`badge badge-${s.status}`}>{s.status}</span>
                    <span style={{ fontWeight: 700, color: sc(s.score) }}>{s.score}/100</span>
                  </div>
                </div>
                <div className="progress-track">
                  <div className="progress-fill" style={{ width: `${s.score}%`, background: sc(s.score) }} />
                </div>
                {s.issues?.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    {s.issues.map((iss, i) => <div key={i} style={{ fontSize: 12, color: '#b91c1c', padding: '2px 0' }}>⚠ {iss}</div>)}
                  </div>
                )}
                {s.tips?.length > 0 && (
                  <div style={{ marginTop: 6 }}>
                    {s.tips.map((tip, i) => <div key={i} style={{ fontSize: 12, color: '#15803d', padding: '2px 0' }}>→ {tip}</div>)}
                  </div>
                )}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card">
              <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: 16, fontWeight: 700, color: '#10b981', marginBottom: 14 }}>✅ Top Strengths</h3>
              {resume.topStrengths?.map((s, i) => <div key={i} style={{ fontSize: 14, color: '#334155', marginBottom: 8 }}><span style={{ color: '#10b981', fontWeight: 700 }}>{i+1}.</span> {s}</div>)}
            </div>
            <div className="card">
              <h3 style={{ fontFamily: 'Sora, sans-serif', fontSize: 16, fontWeight: 700, color: '#ef4444', marginBottom: 14 }}>🔧 Top Improvements</h3>
              {resume.topImprovements?.map((s, i) => <div key={i} style={{ fontSize: 14, color: '#334155', marginBottom: 8 }}><span style={{ color: '#ef4444', fontWeight: 700 }}>{i+1}.</span> {s}</div>)}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
