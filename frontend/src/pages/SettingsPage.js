import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePw } from '../api';
import Sidebar from '../components/Sidebar';

export default function SettingsPage() {
  const { user, logout, updateUser } = useAuth();
  const navigate = useNavigate();
  const [tab, setTab] = useState('profile');
  const [form, setForm] = useState({ name: user?.name || '', avatar: user?.avatar || '' });
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: '', text: '' });

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value });
  const handlePw = e => setPwForm({ ...pwForm, [e.target.name]: e.target.value });

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true); setMsg({});
    try {
      const res = await updateProfile({ name: form.name, avatar: form.avatar });
      updateUser(res.data.user);
      setMsg({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Update failed' });
    } finally { setSaving(false); }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    if (pwForm.newPassword !== pwForm.confirm) return setMsg({ type: 'error', text: 'Passwords do not match' });
    if (pwForm.newPassword.length < 6) return setMsg({ type: 'error', text: 'Password must be at least 6 characters' });
    setSaving(true); setMsg({});
    try {
      await changePw({ currentPassword: pwForm.currentPassword, newPassword: pwForm.newPassword });
      setMsg({ type: 'success', text: 'Password changed successfully!' });
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Password change failed' });
    } finally { setSaving(false); }
  };

  const handleLogout = () => { logout(); navigate('/'); };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2) || '?';

  const tabs = [
    { id: 'profile',   label: '👤 Profile' },
    { id: 'security',  label: '🔒 Security' },
    { id: 'account',   label: '⚙️ Account' },
  ];

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        <div className="page-header">
          <h1>Settings</h1>
          <p>Manage your account preferences and security settings.</p>
        </div>

        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start' }}>
          {/* Settings Nav */}
          <div className="card" style={{ width: 200, flexShrink: 0, padding: 8 }}>
            {tabs.map(t => (
              <button
                key={t.id}
                onClick={() => { setTab(t.id); setMsg({}); }}
                className="sidebar-link"
                style={{ width: '100%', border: 'none', background: tab === t.id ? '#e0e7ff' : 'transparent', color: tab === t.id ? '#6366f1' : '#475569', borderRadius: 8, marginBottom: 2 }}
              >
                {t.label}
              </button>
            ))}
            <div style={{ margin: '16px 0 8px', borderTop: '1px solid #e2e8f0', paddingTop: 12 }}>
              <button
                onClick={handleLogout}
                className="sidebar-link"
                style={{ width: '100%', border: 'none', background: 'transparent', color: '#ef4444', borderRadius: 8 }}
              >
                🚪 Log Out
              </button>
            </div>
          </div>

          {/* Content */}
          <div style={{ flex: 1, maxWidth: 480 }}>
            {msg.text && <div className={`alert alert-${msg.type} mb-16`}>{msg.type === 'success' ? '✅' : '⚠️'} {msg.text}</div>}

            {/* Profile Tab */}
            {tab === 'profile' && (
              <div className="card">
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Profile Information</h2>
                <div className="flex-center flex-col" style={{ marginBottom: 24, gap: 10 }}>
                  <div className="avatar xl">{user?.avatar ? <img src={user.avatar} alt="" /> : initials}</div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontWeight: 700 }}>{user?.name}</div>
                    <div style={{ fontSize: 13, color: '#64748b' }}>{user?.email}</div>
                    <span className="badge badge-primary mt-8">{user?.role === 'expert' ? '🎓 Expert' : '👤 Job Seeker'}</span>
                  </div>
                </div>
                <form onSubmit={saveProfile}>
                  <div className="form-group">
                    <label>Full Name</label>
                    <input className="form-control" name="name" value={form.name} onChange={handle} required />
                  </div>
                  <div className="form-group">
                    <label>Email Address</label>
                    <input className="form-control" value={user?.email} disabled style={{ background: '#f8fafc', color: '#94a3b8' }} />
                    <p style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>Email cannot be changed.</p>
                  </div>
                  <div className="form-group">
                    <label>Avatar URL (optional)</label>
                    <input className="form-control" name="avatar" value={form.avatar} onChange={handle} placeholder="https://..." />
                  </div>
                  <button type="submit" className="btn btn-primary" disabled={saving}>
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}

            {/* Security Tab */}
            {tab === 'security' && (
              <div className="card">
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Change Password</h2>
                {user?.googleId ? (
                  <div className="alert alert-info">You signed in with Google. Password changes are managed through Google.</div>
                ) : (
                  <form onSubmit={savePassword}>
                    <div className="form-group">
                      <label>Current Password</label>
                      <input className="form-control" type="password" name="currentPassword" value={pwForm.currentPassword} onChange={handlePw} required />
                    </div>
                    <div className="form-group">
                      <label>New Password</label>
                      <input className="form-control" type="password" name="newPassword" value={pwForm.newPassword} onChange={handlePw} required />
                    </div>
                    <div className="form-group">
                      <label>Confirm New Password</label>
                      <input className="form-control" type="password" name="confirm" value={pwForm.confirm} onChange={handlePw} required />
                    </div>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                      {saving ? 'Updating...' : 'Update Password'}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Account Tab */}
            {tab === 'account' && (
              <div className="card">
                <h2 style={{ fontFamily: 'Sora, sans-serif', fontSize: 17, fontWeight: 700, marginBottom: 20 }}>Account Settings</h2>

                <div className="settings-item">
                  <div className="settings-item-info">
                    <div className="label">Account Type</div>
                    <div className="desc">{user?.role === 'expert' ? 'Resume Expert Account' : 'Job Seeker Account'}</div>
                  </div>
                  <span className="badge badge-primary">{user?.role}</span>
                </div>

                <div className="settings-item">
                  <div className="settings-item-info">
                    <div className="label">Member Since</div>
                    <div className="desc">{new Date(user?.createdAt || Date.now()).toLocaleDateString()}</div>
                  </div>
                </div>

                <div className="settings-item">
                  <div className="settings-item-info">
                    <div className="label">Email Notifications</div>
                    <div className="desc">Receive updates about your resume analysis</div>
                  </div>
                  <label className="toggle">
                    <input type="checkbox" defaultChecked />
                    <span className="toggle-slider" />
                  </label>
                </div>

                <div style={{ marginTop: 32, paddingTop: 20, borderTop: '1px solid #e2e8f0' }}>
                  <h3 style={{ fontWeight: 700, color: '#ef4444', marginBottom: 12 }}>Danger Zone</h3>
                  <button
                    className="btn btn-danger"
                    onClick={() => { if (window.confirm('Are you sure you want to log out?')) handleLogout(); }}
                  >
                    🚪 Log Out of Account
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
