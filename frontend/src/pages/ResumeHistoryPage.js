import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getResumeHistory, deleteResume } from '../api';
import Sidebar from '../components/Sidebar';

const scoreColor = s => s >= 75 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444';

export default function ResumeHistoryPage() {
  const [resumes, setResumes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { getResumeHistory().then(r => setResumes(r.data)).finally(() => setLoading(false)); }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this resume analysis?')) return;
    await deleteResume(id);
    setResumes(p => p.filter(r => r._id !== id));
  };

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="flex-between mb-24">
          <div className="page-header" style={{ margin: 0 }}>
            <h1>Score History</h1>
            <p>Track your resume improvements over time.</p>
          </div>
          <Link to="/resume/upload" className="btn btn-primary">+ New Analysis</Link>
        </div>

        {loading ? <div className="spinner" /> : resumes.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="icon">📋</div>
              <h3>No Resume History</h3>
              <p>Upload your first resume to see your score history here.</p>
              <Link to="/resume/upload" className="btn btn-primary">Analyze My Resume</Link>
            </div>
          </div>
        ) : (
          <>
            {/* Score Trend */}
            <div className="card mb-24">
              <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: 17, fontWeight: 700, marginBottom: 16 }}>Score Progression</h2>
              <div style={{ display: 'flex', gap: 0, alignItems: 'flex-end', height: 80, padding: '0 8px' }}>
                {[...resumes].reverse().map((r, i) => (
                  <div key={r._id} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                    <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{r.overallScore || 0}</div>
                    <div style={{ width: '70%', background: scoreColor(r.overallScore || 0), borderRadius: '4px 4px 0 0', height: `${(r.overallScore || 0) * 0.6}px`, minHeight: 4, transition: 'height 1s ease' }} />
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10, color: '#94a3b8', padding: '0 8px' }}>
                <span>Oldest</span><span>Most Recent</span>
              </div>
            </div>

            {/* Table */}
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <table className="history-table">
                <thead>
                  <tr>
                    <th>File Name</th>
                    <th>Date</th>
                    <th>Overall Score</th>
                    <th>ATS Score</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {resumes.map(r => (
                    <tr key={r._id}>
                      <td>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{r.originalName || 'Resume'}</div>
                      </td>
                      <td style={{ color: '#64748b' }}>
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        {r.overallScore != null ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <div style={{ width: 60, height: 6, background: '#e2e8f0', borderRadius: 3, overflow: 'hidden' }}>
                              <div style={{ width: `${r.overallScore}%`, height: '100%', background: scoreColor(r.overallScore), borderRadius: 3 }} />
                            </div>
                            <span style={{ fontWeight: 700, color: scoreColor(r.overallScore) }}>{r.overallScore}</span>
                          </div>
                        ) : '—'}
                      </td>
                      <td>
                        {r.atsScore != null ? (
                          <span style={{ fontWeight: 700, color: scoreColor(r.atsScore) }}>{r.atsScore}/100</span>
                        ) : '—'}
                      </td>
                      <td>
                        <span className={`badge badge-${r.status === 'done' ? 'good' : r.status === 'error' ? 'poor' : 'warning'}`}>
                          {r.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <Link to={`/resume/${r._id}`} className="btn btn-sm btn-secondary">View</Link>
                          <button className="btn btn-sm btn-danger" onClick={() => handleDelete(r._id)}>Delete</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
