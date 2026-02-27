import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const features = [
  { icon: '🤖', title: 'AI-Powered Analysis', desc: 'Claude AI scans your resume and scores each section with actionable feedback.' },
  { icon: '📊', title: 'Detailed Scoring', desc: 'Get section-by-section scores with specific tips to fix what\'s hurting your ranking.' },
  { icon: '📈', title: 'Score History', desc: 'Track your resume improvements over time and see how each version compares.' },
  { icon: '👩‍💼', title: 'Expert Consultations', desc: 'Chat or video call with certified resume experts at transparent per-minute rates.' },
  { icon: '📄', title: 'ATS Templates', desc: 'Download professionally designed, ATS-friendly resume templates for free.' },
  { icon: '🔒', title: 'Private & Secure', desc: 'Your resume data is encrypted and never shared without your permission.' },
];

export default function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="landing">
      {/* Navbar */}
      <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200, background: 'rgba(15,23,42,0.95)', backdropFilter: 'blur(12px)', padding: '0 40px', height: '64px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 32, height: 32, background: '#6366f1', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>📄</div>
          <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 800, fontSize: 18, color: '#fff' }}>ResumePro</span>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          {user ? (
            <button className="btn btn-primary" onClick={() => navigate(user.role === 'expert' ? '/expert/dashboard' : '/dashboard')}>
              Go to Dashboard →
            </button>
          ) : (
            <>
              <Link to="/login" className="btn btn-secondary">Sign In</Link>
              <Link to="/login?tab=signup" className="btn btn-primary">Get Started Free</Link>
            </>
          )}
        </div>
      </nav>

      {/* Hero */}
      <section className="hero" style={{ paddingTop: 140 }}>
        <div className="hero-content">
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'rgba(99,102,241,0.2)', border: '1px solid rgba(165,180,252,0.3)', borderRadius: 20, padding: '6px 14px', marginBottom: 20 }}>
            <span style={{ fontSize: 12, color: '#a5b4fc', fontWeight: 600 }}>✨ Powered by Claude AI</span>
          </div>
          <h1>Get Your Resume <span>AI-Reviewed</span> in Seconds</h1>
          <p>Upload your resume and receive an instant ATS score, section-by-section feedback, and expert tips — all powered by advanced AI.</p>
          <div className="hero-actions">
            <Link to="/login?tab=signup" className="btn btn-primary btn-lg">Analyze My Resume →</Link>
            <Link to="/login?expert=1" className="btn btn-lg" style={{ background: 'rgba(255,255,255,0.1)', color: '#fff', border: '1px solid rgba(255,255,255,0.2)' }}>I'm a Resume Expert</Link>
          </div>
          {/* Stats */}
          <div style={{ display: 'flex', gap: 32, justifyContent: 'center', marginTop: 48 }}>
            {[['10K+','Resumes Analyzed'], ['4.9★','Expert Rating'], ['95%','ATS Pass Rate']].map(([v, l]) => (
              <div key={l} style={{ textAlign: 'center' }}>
                <div style={{ fontFamily: 'Sora, sans-serif', fontSize: 24, fontWeight: 800, color: '#fff' }}>{v}</div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features-section">
        <h2>Everything You Need to Land the Interview</h2>
        <div className="features-grid">
          {features.map(f => (
            <div key={f.title} className="feature-card">
              <div className="feature-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section style={{ background: 'linear-gradient(135deg, #0f172a, #1e1b4b)', padding: '80px 40px', textAlign: 'center' }}>
        <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: 36, fontWeight: 800, color: '#fff', marginBottom: 16 }}>Ready to Land Your Dream Job?</h2>
        <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: 16, marginBottom: 32 }}>Join thousands who improved their resume with ResumePro.</p>
        <Link to="/login?tab=signup" className="btn btn-primary btn-lg">Start for Free →</Link>
      </section>

      {/* Footer */}
      <footer style={{ background: '#0f172a', padding: '24px 40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontFamily: 'Sora, sans-serif', fontWeight: 700, color: '#fff' }}>📄 ResumePro</span>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13 }}>© 2025 ResumePro. All rights reserved.</span>
      </footer>
    </div>
  );
}
