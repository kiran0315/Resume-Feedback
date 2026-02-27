import React, { useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { uploadResume, getResumeResult } from '../api';
import Sidebar from '../components/Sidebar';
import ScoreRing from '../components/ScoreRing';

const scoreColor = (s) => s >= 75 ? '#10b981' : s >= 50 ? '#f59e0b' : '#ef4444';
const statusColor= { good: '#10b981', warning: '#f59e0b', poor: '#ef4444' };

export default function ResumeUploadPage() {
  const [drag, setDrag]         = useState(false);
  const [file, setFile]         = useState(null);
  const [uploading, setUploading] = useState(false);
  const [polling, setPolling]   = useState(false);
  const [progress, setProgress] = useState('');
  const [result, setResult]     = useState(null);
  const [error, setError]       = useState('');
  const [expanded, setExpanded] = useState({});
  const fileRef                 = useRef();
  const navigate                = useNavigate();

  const handleFile = (f) => {
    if (!f) return;
    if (!f.name.match(/\.(pdf|doc|docx)$/i))
      return setError('Please upload a PDF or Word (.doc/.docx) file.');
    if (f.size > 10 * 1024 * 1024)
      return setError('File too large. Maximum size is 10MB.');
    setFile(f); setError(''); setResult(null);
  };

  const onDrop = useCallback(e => {
    e.preventDefault(); setDrag(false);
    handleFile(e.dataTransfer.files[0]);
  }, []);

  const pollResult = (id) => {
    setPolling(true);
    setProgress('AI is reading your resume...');
    let attempts = 0;
    const messages = [
      'AI is reading your resume...',
      'Checking ATS compatibility...',
      'Scoring each section...',
      'Generating improvement tips...',
      'Almost done...',
    ];
    const interval = setInterval(async () => {
      attempts++;
      setProgress(messages[Math.min(Math.floor(attempts / 4), messages.length - 1)]);
      try {
        const res = await getResumeResult(id);
        if (res.data.status === 'done') {
          clearInterval(interval);
          setResult(res.data);
          setPolling(false);
          setProgress('');
        } else if (res.data.status === 'error') {
          clearInterval(interval);
          setError('Analysis failed: ' + (res.data.summary || 'Unknown error. Check your ANTHROPIC_API_KEY in backend/.env'));
          setPolling(false);
          setProgress('');
        } else if (attempts > 40) {
          clearInterval(interval);
          setError('Analysis is taking too long. Please try again.');
          setPolling(false);
          setProgress('');
        }
      } catch (err) {
        clearInterval(interval);
        setError('Lost connection while polling. Please refresh and check Score History.');
        setPolling(false);
        setProgress('');
      }
    }, 2000);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true); setError('');
    try {
      const fd = new FormData();
      fd.append('resume', file);
      const res = await uploadResume(fd);
      setUploading(false);
      if (res.data.resumeId) {
        pollResult(res.data.resumeId);
      } else {
        setError('Server did not return a resume ID.');
      }
    } catch (err) {
      setUploading(false);
      const msg = err.response?.data?.message || err.message || 'Upload failed';
      setError(msg);
    }
  };

  const toggle = (name) => setExpanded(p => ({ ...p, [name]: !p[name] }));

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f8fafc', fontFamily: "'DM Sans', sans-serif" }}>
      <Sidebar />
      <main style={{ flex: 1, marginLeft: 240, padding: 32 }}>
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ fontFamily: "'Sora', sans-serif", fontSize: 26, fontWeight: 700, color: '#0f172a' }}>AI Resume Analysis</h1>
          <p style={{ color: '#64748b', marginTop: 4 }}>Upload your resume and receive instant, AI-powered feedback and scoring.</p>
        </div>

        {!result ? (
          <div style={{ maxWidth: 680, margin: '0 auto' }}>
            {/* Drop Zone */}
            <div
              onDrop={onDrop}
              onDragOver={e => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onClick={() => !file && fileRef.current.click()}
              style={{
                border: `2px dashed ${drag ? '#6366f1' : file ? '#10b981' : '#cbd5e1'}`,
                borderRadius: 16, padding: '52px 32px', textAlign: 'center',
                cursor: file ? 'default' : 'pointer',
                background: drag ? '#eef2ff' : file ? '#f0fdf4' : '#fff',
                transition: 'all 0.2s', marginBottom: 16,
              }}
            >
              <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" style={{ display: 'none' }}
                onChange={e => handleFile(e.target.files[0])} />

              {!file ? (
                <>
                  <div style={{ fontSize: 56, marginBottom: 16 }}>📄</div>
                  <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Drop your resume here</h3>
                  <p style={{ color: '#64748b', marginBottom: 20 }}>PDF, DOC, or DOCX — max 10MB</p>
                  <button className="btn btn-primary" onClick={e => { e.stopPropagation(); fileRef.current.click(); }}>Browse Files</button>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 52, marginBottom: 12 }}>✅</div>
                  <div style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 700, color: '#10b981' }}>{file.name}</div>
                  <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>{(file.size / 1024).toFixed(0)} KB</div>
                  <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 16 }}>
                    <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); setFile(null); }}>Remove</button>
                    <button className="btn btn-secondary btn-sm" onClick={e => { e.stopPropagation(); fileRef.current.click(); }}>Change File</button>
                  </div>
                </>
              )}
            </div>

            {/* Error */}
            {error && (
              <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '12px 16px', color: '#b91c1c', fontSize: 14, marginBottom: 16, display: 'flex', gap: 8 }}>
                ⚠️ {error}
              </div>
            )}

            {/* Processing */}
            {(uploading || polling) && (
              <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 14, padding: 28, textAlign: 'center', marginBottom: 16 }}>
                <div style={{ width: 44, height: 44, border: '4px solid #e2e8f0', borderTopColor: '#6366f1', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 14px' }} />
                <p style={{ fontWeight: 700, color: '#1e293b', marginBottom: 6 }}>{uploading ? 'Uploading resume...' : progress}</p>
                {polling && <p style={{ color: '#64748b', fontSize: 13 }}>This takes 15–30 seconds</p>}
              </div>
            )}

            {/* Analyze Button */}
            {file && !uploading && !polling && (
              <button
                onClick={handleUpload}
                style={{
                  width: '100%', padding: '14px', border: 'none', borderRadius: 12,
                  background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
                  color: '#fff', fontSize: 16, fontWeight: 700, cursor: 'pointer',
                  boxShadow: '0 4px 14px rgba(99,102,241,0.4)', marginBottom: 16,
                  fontFamily: "'DM Sans', sans-serif",
                }}
              >
                🚀 Analyze My Resume
              </button>
            )}

            {/* What we check */}
            <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 20 }}>
              <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 12 }}>What we check:</p>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 16px' }}>
                {['Contact Information','Professional Summary','Work Experience','Skills','Education','ATS Compatibility'].map(s => (
                  <div key={s} style={{ fontSize: 13, color: '#475569', display: 'flex', gap: 6 }}>
                    <span style={{ color: '#10b981' }}>✓</span> {s}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* ── Results ── */
          <div>
            {/* Score Header */}
            <div style={{ background: 'linear-gradient(135deg, #0f172a, #1e1b4b)', borderRadius: 16, padding: 28, marginBottom: 24, display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 24 }}>
              <div style={{ flex: 1 }}>
                <h2 style={{ fontFamily: "'Sora', sans-serif", color: '#fff', fontSize: 20, fontWeight: 800, marginBottom: 6 }}>{result.originalName}</h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, marginBottom: 10 }}>{new Date(result.createdAt).toLocaleString()}</p>
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 14, lineHeight: 1.6, maxWidth: 480 }}>{result.summary}</p>
              </div>
              <div style={{ display: 'flex', gap: 20 }}>
                <ScoreRing score={result.overallScore || 0} size={120} label="Overall" />
                <ScoreRing score={result.atsScore || 0}     size={100} label="ATS" />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'start' }}>
              {/* Section Scores */}
              <div style={{ background: '#fff', borderRadius: 14, padding: 24, border: '1px solid #e2e8f0' }}>
                <h2 style={{ fontFamily: "'Sora', sans-serif", fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Section Scores</h2>
                {result.sections?.map(s => (
                  <div key={s.name} style={{ marginBottom: 18, cursor: 'pointer' }} onClick={() => toggle(s.name)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{s.name}</span>
                        <span style={{ padding: '2px 8px', borderRadius: 20, fontSize: 11, fontWeight: 700, background: statusColor[s.status] + '20', color: statusColor[s.status] }}>{s.status}</span>
                      </div>
                      <span style={{ fontWeight: 700, color: scoreColor(s.score), fontSize: 14 }}>{s.score}/100</span>
                    </div>
                    <div style={{ height: 8, background: '#f1f5f9', borderRadius: 10, overflow: 'hidden' }}>
                      <div style={{ height: '100%', width: `${s.score}%`, background: scoreColor(s.score), borderRadius: 10, transition: 'width 1s ease' }} />
                    </div>
                    {expanded[s.name] && (
                      <div style={{ marginTop: 10, paddingLeft: 4 }}>
                        {s.issues?.map((iss, i) => <div key={i} style={{ fontSize: 12, color: '#ef4444', padding: '2px 0' }}>⚠ {iss}</div>)}
                        {s.tips?.map((tip, i) => <div key={i} style={{ fontSize: 12, color: '#10b981', padding: '2px 0' }}>→ {tip}</div>)}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Strengths & Improvements */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div style={{ background: '#fff', borderRadius: 14, padding: 24, border: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 700, color: '#10b981', marginBottom: 14 }}>✅ Top Strengths</h3>
                  {result.topStrengths?.map((s, i) => (
                    <div key={i} style={{ fontSize: 14, color: '#334155', marginBottom: 8, display: 'flex', gap: 8 }}>
                      <span style={{ color: '#10b981', fontWeight: 700 }}>{i + 1}.</span> {s}
                    </div>
                  ))}
                </div>
                <div style={{ background: '#fff', borderRadius: 14, padding: 24, border: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontFamily: "'Sora', sans-serif", fontSize: 16, fontWeight: 700, color: '#ef4444', marginBottom: 14 }}>🔧 Top Improvements</h3>
                  {result.topImprovements?.map((s, i) => (
                    <div key={i} style={{ fontSize: 14, color: '#334155', marginBottom: 8, display: 'flex', gap: 8 }}>
                      <span style={{ color: '#ef4444', fontWeight: 700 }}>{i + 1}.</span> {s}
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 10 }}>
                  <button className="btn btn-secondary" style={{ flex: 1 }} onClick={() => { setResult(null); setFile(null); }}>Upload New</button>
                  <button className="btn btn-primary"   style={{ flex: 1 }} onClick={() => navigate('/experts')}>Talk to Expert →</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}