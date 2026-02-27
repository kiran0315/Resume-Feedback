import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { login as apiLogin, register as apiRegister, forgotPw } from '../api';

const S = {
  page: {
    minHeight: '100vh',
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #0f172a 100%)',
    padding: '20px',
    fontFamily: "'DM Sans', sans-serif",
  },
  box: {
    background: '#ffffff',
    borderRadius: '20px',
    padding: '40px',
    width: '100%',
    maxWidth: '460px',
    boxShadow: '0 25px 50px rgba(0,0,0,0.4)',
  },
  logo: { textAlign: 'center', marginBottom: '28px' },
  logoIcon: {
    width: 52, height: 52,
    background: 'linear-gradient(135deg, #6366f1, #4f46e5)',
    borderRadius: 14,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 26, margin: '0 auto 12px',
    boxShadow: '0 8px 20px rgba(99,102,241,0.35)',
  },
  logoTitle: {
    fontFamily: "'Sora', sans-serif",
    fontWeight: 800, fontSize: 22, color: '#0f172a', display: 'block',
  },
  logoSub: { color: '#64748b', fontSize: 13, marginTop: 4, display: 'block' },

  roleTabs: {
    display: 'flex', background: '#f1f5f9',
    borderRadius: 10, padding: 4, marginBottom: 24, gap: 4,
  },
  roleTab: (active) => ({
    flex: 1, padding: '9px 0', border: 'none', cursor: 'pointer',
    borderRadius: 8, fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
    background: active ? '#fff' : 'transparent',
    color: active ? '#6366f1' : '#64748b',
    boxShadow: active ? '0 1px 4px rgba(0,0,0,0.1)' : 'none',
  }),

  authTabs: {
    display: 'flex', borderBottom: '2px solid #e2e8f0', marginBottom: 24,
  },
  authTab: (active) => ({
    flex: 1, padding: '10px', textAlign: 'center',
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
    background: 'none', border: 'none',
    borderBottom: active ? '2.5px solid #6366f1' : '2.5px solid transparent',
    marginBottom: -2,
    color: active ? '#6366f1' : '#64748b',
    transition: 'all 0.15s',
  }),

  label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#334155', marginBottom: 7 },
  input: {
    width: '100%', padding: '11px 14px',
    border: '1.5px solid #e2e8f0', borderRadius: 10,
    fontSize: 14, outline: 'none', transition: 'border 0.15s',
    fontFamily: "'DM Sans', sans-serif", color: '#1e293b', background: '#fff',
    boxSizing: 'border-box',
  },
  formGroup: { marginBottom: 16 },

  btnPrimary: (disabled) => ({
    width: '100%', padding: '12px', border: 'none', borderRadius: 10,
    fontSize: 14, fontWeight: 700, cursor: disabled ? 'not-allowed' : 'pointer',
    background: disabled ? '#a5b4fc' : 'linear-gradient(135deg, #6366f1, #4f46e5)',
    color: '#fff', marginTop: 4, transition: 'all 0.2s',
    boxShadow: disabled ? 'none' : '0 4px 12px rgba(99,102,241,0.35)',
    fontFamily: "'DM Sans', sans-serif",
  }),
  btnSecondary: {
    width: '100%', padding: '11px', border: '1.5px solid #e2e8f0', borderRadius: 10,
    fontSize: 14, fontWeight: 600, cursor: 'pointer',
    background: '#f8fafc', color: '#334155', marginTop: 8,
    fontFamily: "'DM Sans', sans-serif",
  },

  alertError: {
    padding: '12px 14px', borderRadius: 10, marginBottom: 16,
    background: '#fef2f2', border: '1px solid #fecaca',
    color: '#b91c1c', fontSize: 13, display: 'flex', gap: 8, alignItems: 'flex-start',
  },
  alertSuccess: {
    padding: '12px 14px', borderRadius: 10, marginBottom: 16,
    background: '#f0fdf4', border: '1px solid #bbf7d0',
    color: '#15803d', fontSize: 13,
  },

  divider: {
    display: 'flex', alignItems: 'center', gap: 12,
    color: '#94a3b8', fontSize: 12, margin: '20px 0',
  },
  dividerLine: { flex: 1, height: 1, background: '#e2e8f0' },

  googleBtn: {
    width: '100%', padding: '11px', border: '1.5px solid #e2e8f0', borderRadius: 10,
    background: '#fff', display: 'flex', alignItems: 'center',
    justifyContent: 'center', gap: 10, fontSize: 14, fontWeight: 600,
    cursor: 'pointer', transition: 'background 0.15s',
    fontFamily: "'DM Sans', sans-serif", color: '#1e293b',
  },
  forgotLink: {
    textAlign: 'right', marginBottom: 14,
  },
  backLink: { display: 'block', textAlign: 'center', color: '#6366f1', fontSize: 13, marginTop: 16 },
};

export default function AuthPage() {
  const [params] = useSearchParams();
  const [role, setRole]       = useState(params.get('expert') === '1' ? 'expert' : 'user');
  const [tab, setTab]         = useState(params.get('tab') || 'signin');
  const [form, setForm]       = useState({ name: '', email: '', password: '', confirm: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState('');
  const [focusedField, setFocused] = useState('');
  const { login, user }       = useAuth();
  const navigate              = useNavigate();

  useEffect(() => {
    if (user) navigate(user.role === 'expert' ? '/expert/dashboard' : '/dashboard');
  }, [user, navigate]);

  useEffect(() => {
    if (window.location.pathname === '/auth-callback') {
      const p = new URLSearchParams(window.location.search);
      const token = p.get('token');
      if (token) {
        import('../api').then(api => api.getMe().then(res => {
          login(token, res.data.user);
        }).catch(() => setError('Google sign-in failed. Please try again.')));
      }
    }
  }, []);

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSignIn = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      const res = await apiLogin({ email: form.email, password: form.password, role });
      login(res.data.token, res.data.user);
    } catch (err) {
      const msg = err.response?.data?.message;
      if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Cannot connect to server. Make sure the backend is running on port 5000.');
      } else {
        setError(msg || 'Login failed. Check your credentials.');
      }
    } finally { setLoading(false); }
  };

  const handleSignUp = async e => {
    e.preventDefault();
    if (form.password !== form.confirm) return setError('Passwords do not match.');
    if (form.password.length < 6) return setError('Password must be at least 6 characters.');
    setError(''); setLoading(true);
    try {
      const res = await apiRegister({ name: form.name, email: form.email, password: form.password, role });
      login(res.data.token, res.data.user);
    } catch (err) {
      console.error('Registration error:', err);
      if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Cannot connect to server. Make sure the backend is running: cd backend && npm run dev');
      } else {
        const msg = err.response?.data?.message || err.response?.data || err.message;
        setError(typeof msg === 'string' ? msg : 'Registration failed. Check console for details.');
      }
    } finally { setLoading(false); }
  };

  const handleForgot = async e => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await forgotPw({ email: form.email });
      setSuccess('Password reset link sent! Check your email.');
    } catch (err) {
      if (err.code === 'ERR_NETWORK' || !err.response) {
        setError('Cannot connect to server. Make sure the backend is running.');
      } else {
        setError(err.response?.data?.message || 'Failed to send reset email.');
      }
    } finally { setLoading(false); }
  };

  const handleGoogle = () => {
    const base = process.env.REACT_APP_API_URL || 'http://localhost:5000';
    window.location.href = `${base}/api/auth/google?role=${role}`;
  };

  const inputStyle = (name) => ({
    ...S.input,
    borderColor: focusedField === name ? '#6366f1' : '#e2e8f0',
    boxShadow: focusedField === name ? '0 0 0 3px rgba(99,102,241,0.12)' : 'none',
  });

  const subtitle = tab === 'forgot' ? 'Reset your password' : tab === 'signup' ? 'Create your account' : 'Welcome back 👋';

  return (
    <div style={S.page}>
      <div style={S.box}>
        {/* Logo */}
        <div style={S.logo}>
          <div style={S.logoIcon}>📄</div>
          <span style={S.logoTitle}>ResumePro</span>
          <span style={S.logoSub}>{subtitle}</span>
        </div>

        {/* Role selector */}
        {tab !== 'forgot' && (
          <div style={S.roleTabs}>
            <button style={S.roleTab(role === 'user')} onClick={() => setRole('user')}>👤 Job Seeker</button>
            <button style={S.roleTab(role === 'expert')} onClick={() => setRole('expert')}>🎓 Resume Expert</button>
          </div>
        )}

        {/* Sign In / Sign Up tabs */}
        {tab !== 'forgot' && (
          <div style={S.authTabs}>
            <button style={S.authTab(tab === 'signin')} onClick={() => { setTab('signin'); setError(''); }}>Sign In</button>
            <button style={S.authTab(tab === 'signup')} onClick={() => { setTab('signup'); setError(''); }}>Sign Up</button>
          </div>
        )}

        {/* Alerts */}
        {error   && <div style={S.alertError}><span>⚠️</span><span>{error}</span></div>}
        {success && <div style={S.alertSuccess}>✅ {success}</div>}

        {/* ── Sign In ── */}
        {tab === 'signin' && (
          <form onSubmit={handleSignIn}>
            <div style={S.formGroup}>
              <label style={S.label}>Email</label>
              <input style={inputStyle('email')} type="email" name="email" placeholder="you@example.com"
                value={form.email} onChange={handle} onFocus={() => setFocused('email')} onBlur={() => setFocused('')} required />
            </div>
            <div style={S.formGroup}>
              <label style={S.label}>Password</label>
              <input style={inputStyle('password')} type="password" name="password" placeholder="Your password"
                value={form.password} onChange={handle} onFocus={() => setFocused('password')} onBlur={() => setFocused('')} required />
            </div>
            <div style={S.forgotLink}>
              <button type="button" onClick={() => { setTab('forgot'); setError(''); }}
                style={{ background: 'none', border: 'none', color: '#6366f1', fontSize: 13, cursor: 'pointer', fontWeight: 600 }}>
                Forgot password?
              </button>
            </div>
            <button type="submit" style={S.btnPrimary(loading)} disabled={loading}>
              {loading ? 'Signing in...' : `Sign In as ${role === 'expert' ? 'Resume Expert' : 'Job Seeker'}`}
            </button>
          </form>
        )}

        {/* ── Sign Up ── */}
        {tab === 'signup' && (
          <form onSubmit={handleSignUp}>
            <div style={S.formGroup}>
              <label style={S.label}>Full Name</label>
              <input style={inputStyle('name')} name="name" placeholder="John Doe"
                value={form.name} onChange={handle} onFocus={() => setFocused('name')} onBlur={() => setFocused('')} required />
            </div>
            <div style={S.formGroup}>
              <label style={S.label}>Email Address</label>
              <input style={inputStyle('email')} type="email" name="email" placeholder="you@example.com"
                value={form.email} onChange={handle} onFocus={() => setFocused('email')} onBlur={() => setFocused('')} required />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={S.formGroup}>
                <label style={S.label}>Password</label>
                <input style={inputStyle('password')} type="password" name="password" placeholder="Min. 6 chars"
                  value={form.password} onChange={handle} onFocus={() => setFocused('password')} onBlur={() => setFocused('')} required />
              </div>
              <div style={S.formGroup}>
                <label style={S.label}>Confirm Password</label>
                <input style={inputStyle('confirm')} type="password" name="confirm" placeholder="Repeat"
                  value={form.confirm} onChange={handle} onFocus={() => setFocused('confirm')} onBlur={() => setFocused('')} required />
              </div>
            </div>
            <button type="submit" style={S.btnPrimary(loading)} disabled={loading}>
              {loading ? 'Creating account...' : `Create ${role === 'expert' ? 'Expert' : 'Job Seeker'} Account`}
            </button>
          </form>
        )}

        {/* ── Forgot Password ── */}
        {tab === 'forgot' && (
          <form onSubmit={handleForgot}>
            <div style={S.formGroup}>
              <label style={S.label}>Your Email Address</label>
              <input style={inputStyle('email')} type="email" name="email" placeholder="you@example.com"
                value={form.email} onChange={handle} onFocus={() => setFocused('email')} onBlur={() => setFocused('')} required />
            </div>
            <button type="submit" style={S.btnPrimary(loading)} disabled={loading}>
              {loading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <button type="button" style={S.btnSecondary} onClick={() => { setTab('signin'); setError(''); }}>
              ← Back to Sign In
            </button>
          </form>
        )}

        {/* ── Google OAuth ── */}
        {tab !== 'forgot' && (
          <>
            <div style={S.divider}>
              <div style={S.dividerLine} />
              <span>or continue with</span>
              <div style={S.dividerLine} />
            </div>
            <button style={S.googleBtn} onClick={handleGoogle} type="button"
              onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
              onMouseLeave={e => e.currentTarget.style.background = '#fff'}>
              <svg width="18" height="18" viewBox="0 0 18 18">
                <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
                <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z"/>
                <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
                <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z"/>
              </svg>
              Continue with Google
            </button>
            <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginTop: 8 }}>
              Google sign-in requires backend + OAuth credentials configured in .env
            </p>
          </>
        )}

        <Link to="/" style={S.backLink}>← Back to Home</Link>
      </div>
    </div>
  );
}