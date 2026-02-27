import React, { useEffect, useState, useRef } from 'react';
import { getMyExpertProfile, updateExpertProfile } from '../api';
import Sidebar from '../components/Sidebar';

const PRESET_SPECS = [
  'ATS Optimization','Career Change','Tech Roles','Executive Level',
  'Entry Level','Academic/Research','Finance','Healthcare','Marketing','Design',
  'Legal','Government','Non-Profit','Sales','Operations','Product Management',
];

const DOC_TYPES = [
  { id:'degree',      label:'Degree / Diploma',         icon:'🎓', desc:'Upload your degree certificate' },
  { id:'certificate', label:'Professional Certificate',  icon:'📜', desc:'Industry certifications (AWS, PMP, etc.)' },
  { id:'linkedin',    label:'LinkedIn Profile URL',      icon:'💼', desc:'Your LinkedIn with 500+ connections' },
  { id:'id',          label:'Government ID',             icon:'🪪', desc:'National ID or Passport for identity' },
];

const S = {
  label: { display:'block', fontSize:13, fontWeight:600, color:'#334155', marginBottom:7 },
  input: { width:'100%', padding:'10px 14px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:14, outline:'none', fontFamily:"'DM Sans',sans-serif", color:'#1e293b', background:'#fff', boxSizing:'border-box' },
  group: { marginBottom:18 },
  card:  { background:'#fff', borderRadius:14, border:'1px solid #e2e8f0', padding:24, marginBottom:20 },
  row:   { display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 },
  h2:    { fontFamily:"'Sora',sans-serif", fontSize:17, fontWeight:700, color:'#0f172a', marginBottom:4 },
  sub:   { color:'#64748b', fontSize:13, marginBottom:16 },
};

export default function ExpertProfilePage() {
  const [form, setForm]       = useState({ title:'', company:'', bio:'', yearsExperience:0, pricePerMin:2, specialization:[], customSpecializations:[], skills:'', linkedIn:'', website:'', isAvailable:true });
  const [saving, setSaving]   = useState(false);
  const [saved, setSaved]     = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(true);
  const [focus, setFocus]     = useState('');
  const [customSpec, setCustomSpec] = useState('');
  const [docs, setDocs]       = useState([]);
  const [activeTab, setActiveTab] = useState('profile');
  const fileRefs              = useRef({});

  useEffect(() => {
    getMyExpertProfile()
      .then(r => {
        const d = r.data;
        setDocs(d.verificationDocs || []);
        setForm({
          title:              d.title              || '',
          company:            d.company            || '',
          bio:                d.bio                || '',
          yearsExperience:    d.yearsExperience    || 0,
          pricePerMin:        d.pricePerMin        || 2,
          specialization:     d.specialization     || [],
          customSpecializations: d.customSpecializations || [],
          skills:             Array.isArray(d.skills) ? d.skills.join(', ') : '',
          linkedIn:           d.linkedIn           || '',
          website:            d.website            || '',
          isAvailable:        d.isAvailable        ?? true,
        });
      })
      .catch(() => setError('Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const handle = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  const inp = name => ({ ...S.input, borderColor: focus === name ? '#6366f1' : '#e2e8f0', boxShadow: focus === name ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none' });

  const toggleSpec = s => setForm(f => ({
    ...f, specialization: f.specialization.includes(s)
      ? f.specialization.filter(x => x !== s)
      : [...f.specialization, s]
  }));

  const addCustomSpec = () => {
    const val = customSpec.trim();
    if (!val) return;
    if (form.customSpecializations.includes(val)) return;
    setForm(f => ({ ...f, customSpecializations: [...f.customSpecializations, val] }));
    setCustomSpec('');
  };

  const removeCustomSpec = s => setForm(f => ({ ...f, customSpecializations: f.customSpecializations.filter(x => x !== s) }));

  const handleSave = async e => {
    e.preventDefault();
    setSaving(true); setError('');
    try {
      await updateExpertProfile({
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Save failed. Please try again.');
    } finally { setSaving(false); }
  };

  // Mock doc upload (in real app would upload to S3/Cloudinary)
  const handleDocUpload = (docType, file) => {
    if (!file) return;
    const existing = docs.find(d => d.docType === docType);
    const newDoc = { docType, docName: file.name, fileUrl: URL.createObjectURL(file), status: 'pending', uploadedAt: new Date() };
    if (existing) {
      setDocs(docs.map(d => d.docType === docType ? newDoc : d));
    } else {
      setDocs([...docs, newDoc]);
    }
  };

  const handleLinkedInDoc = () => {
    const url = form.linkedIn.trim();
    if (!url) return setError('Please enter your LinkedIn URL in the Links section first.');
    const existing = docs.find(d => d.docType === 'linkedin');
    const newDoc = { docType: 'linkedin', docName: url, fileUrl: url, status: 'pending', uploadedAt: new Date() };
    if (existing) setDocs(docs.map(d => d.docType === 'linkedin' ? newDoc : d));
    else setDocs([...docs, newDoc]);
  };

  const getDocStatus = (type) => docs.find(d => d.docType === type);

  const statusBadge = (status) => ({
    pending:  { bg:'#fffbeb', color:'#92400e', text:'⏳ Pending Review' },
    verified: { bg:'#f0fdf4', color:'#15803d', text:'✅ Verified' },
    rejected: { bg:'#fef2f2', color:'#b91c1c', text:'❌ Rejected' },
  }[status] || { bg:'#f8fafc', color:'#64748b', text:'Not Submitted' });

  const verifiedCount = docs.filter(d => d.status === 'verified').length;
  const pendingCount  = docs.filter(d => d.status === 'pending').length;

  if (loading) return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#f8fafc' }}>
      <Sidebar />
      <main style={{ flex:1, marginLeft:240, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <p style={{ color:'#64748b' }}>Loading profile...</p>
      </main>
    </div>
  );

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#f8fafc', fontFamily:"'DM Sans',sans-serif" }}>
      <Sidebar />
      <main style={{ flex:1, marginLeft:240, padding:32 }}>

        {/* Header */}
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:28 }}>
          <div>
            <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:700, color:'#0f172a' }}>My Expert Profile</h1>
            <p style={{ color:'#64748b', marginTop:4 }}>Manage your profile and get verified to attract more clients.</p>
          </div>
          <div style={{ display:'flex', gap:10 }}>
            <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:10, padding:'10px 16px', textAlign:'center' }}>
              <div style={{ fontSize:10, color:'#15803d', fontWeight:700, textTransform:'uppercase' }}>Status</div>
              <div style={{ fontSize:14, fontWeight:800, color: form.isAvailable ? '#15803d' : '#64748b', marginTop:2 }}>
                {form.isAvailable ? '🟢 Available' : '🔴 Offline'}
              </div>
            </div>
            <div style={{ background: verifiedCount >= 2 ? '#f0fdf4' : '#fffbeb', border:`1px solid ${verifiedCount >= 2 ? '#bbf7d0' : '#fed7aa'}`, borderRadius:10, padding:'10px 16px', textAlign:'center' }}>
              <div style={{ fontSize:10, color: verifiedCount >= 2 ? '#15803d' : '#92400e', fontWeight:700, textTransform:'uppercase' }}>Verified</div>
              <div style={{ fontSize:14, fontWeight:800, color: verifiedCount >= 2 ? '#15803d' : '#92400e', marginTop:2 }}>
                {verifiedCount >= 2 ? '✅ Expert' : `${verifiedCount}/4 docs`}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', borderBottom:'2px solid #e2e8f0', marginBottom:24, gap:4 }}>
          {[['profile','👤 Profile'], ['verify','🔐 Verify Expertise'], ['links','🔗 Links']].map(([id,label]) => (
            <button key={id} onClick={() => setActiveTab(id)}
              style={{ padding:'10px 20px', border:'none', background:'none', cursor:'pointer', fontSize:14, fontWeight:600, fontFamily:"'DM Sans',sans-serif",
                color: activeTab === id ? '#6366f1' : '#64748b',
                borderBottom: activeTab === id ? '2.5px solid #6366f1' : '2.5px solid transparent',
                marginBottom:-2, transition:'all 0.15s' }}>
              {label}
              {id === 'verify' && pendingCount > 0 && <span style={{ marginLeft:6, background:'#f59e0b', color:'#fff', borderRadius:20, padding:'1px 7px', fontSize:11 }}>{pendingCount}</span>}
            </button>
          ))}
        </div>

        {error && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:10, padding:'12px 16px', color:'#b91c1c', fontSize:13, marginBottom:20 }}>⚠️ {error}</div>}
        {saved && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:10, padding:'12px 16px', color:'#15803d', fontSize:13, marginBottom:20, fontWeight:600 }}>✅ Profile saved! Changes are live.</div>}

        <form onSubmit={handleSave} style={{ maxWidth:760 }}>

          {/* ── PROFILE TAB ── */}
          {activeTab === 'profile' && (<>

            <div style={S.card}>
              <div style={S.h2}>👤 Basic Information</div>
              <p style={S.sub}>This is displayed on your public expert card.</p>
              <div style={S.row}>
                <div style={S.group}>
                  <label style={S.label}>Professional Title</label>
                  <input style={inp('title')} name="title" value={form.title} onChange={handle}
                    onFocus={() => setFocus('title')} onBlur={() => setFocus('')}
                    placeholder="e.g. Senior Resume Consultant" />
                </div>
                <div style={S.group}>
                  <label style={S.label}>Company / Organization</label>
                  <input style={inp('company')} name="company" value={form.company} onChange={handle}
                    onFocus={() => setFocus('company')} onBlur={() => setFocus('')}
                    placeholder="e.g. Google, Self-employed" />
                </div>
              </div>
              <div style={S.row}>
                <div style={S.group}>
                  <label style={S.label}>Years of Experience</label>
                  <input style={inp('yoe')} type="number" name="yearsExperience" value={form.yearsExperience}
                    onChange={handle} min="0" max="50" onFocus={() => setFocus('yoe')} onBlur={() => setFocus('')} />
                </div>
                <div style={S.group}>
                  <label style={S.label}>Price per Minute</label>
                  <div style={{ position:'relative' }}>
                    <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:15, fontWeight:700, color:'#334155' }}>₹</span>
                    <input style={{ ...inp('price'), paddingLeft:30 }} type="number" name="pricePerMin"
                      value={form.pricePerMin} onChange={handle} min="1" step="1"
                      onFocus={() => setFocus('price')} onBlur={() => setFocus('')} />
                  </div>
                </div>
              </div>
              <div style={S.group}>
                <label style={S.label}>Professional Bio</label>
                <textarea style={{ ...inp('bio'), resize:'vertical', minHeight:100 }}
                  name="bio" value={form.bio} onChange={handle}
                  onFocus={() => setFocus('bio')} onBlur={() => setFocus('')}
                  placeholder="Tell users about your background, expertise, and how you can help them land their dream job..." />
              </div>
              <div style={S.group}>
                <label style={S.label}>Skills <span style={{ fontWeight:400, color:'#94a3b8' }}>(comma-separated)</span></label>
                <input style={inp('skills')} name="skills" value={form.skills} onChange={handle}
                  onFocus={() => setFocus('skills')} onBlur={() => setFocus('')}
                  placeholder="ATS Optimization, LinkedIn Profile, Cover Letter, Interview Prep" />
              </div>
            </div>

            {/* Specializations */}
            <div style={S.card}>
              <div style={S.h2}>🎯 Specializations</div>
              <p style={S.sub}>Select preset areas or add your own. Shown on your expert card.</p>

              {/* Preset chips */}
              <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:16 }}>
                {PRESET_SPECS.map(s => {
                  const on = form.specialization.includes(s);
                  return (
                    <button key={s} type="button" onClick={() => toggleSpec(s)}
                      style={{ padding:'6px 14px', borderRadius:20, fontSize:13, fontWeight:600, cursor:'pointer', border: on ? 'none' : '1.5px solid #e2e8f0', background: on ? '#6366f1' : '#fff', color: on ? '#fff' : '#64748b', fontFamily:"'DM Sans',sans-serif", transition:'all 0.15s' }}>
                      {on ? '✓ ' : ''}{s}
                    </button>
                  );
                })}
              </div>

              {/* Add custom specialization */}
              <div style={{ background:'#f8fafc', borderRadius:10, padding:16, border:'1px dashed #cbd5e1' }}>
                <label style={{ ...S.label, marginBottom:8 }}>➕ Add Your Own Specialization</label>
                <div style={{ display:'flex', gap:8 }}>
                  <input
                    style={{ ...S.input, flex:1, borderColor: focus === 'customSpec' ? '#6366f1' : '#e2e8f0', boxShadow: focus === 'customSpec' ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none' }}
                    value={customSpec} onChange={e => setCustomSpec(e.target.value)}
                    onFocus={() => setFocus('customSpec')} onBlur={() => setFocus('')}
                    placeholder="e.g. Biotech, Aerospace, Game Development, Hospitality..."
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addCustomSpec(); }}}
                  />
                  <button type="button" onClick={addCustomSpec}
                    style={{ padding:'10px 18px', border:'none', borderRadius:10, background:'#6366f1', color:'#fff', fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:"'DM Sans',sans-serif", whiteSpace:'nowrap' }}>
                    + Add
                  </button>
                </div>
                {form.customSpecializations.length > 0 && (
                  <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:10 }}>
                    {form.customSpecializations.map(s => (
                      <span key={s} style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 12px', background:'#6366f1', color:'#fff', borderRadius:20, fontSize:12, fontWeight:600 }}>
                        {s}
                        <span style={{ cursor:'pointer', opacity:0.7, fontSize:14 }} onClick={() => removeCustomSpec(s)}>×</span>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Availability */}
            <div style={S.card}>
              <div style={S.h2}>📅 Availability</div>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:15 }}>Available for New Sessions</div>
                  <div style={{ color:'#64748b', fontSize:13, marginTop:3 }}>
                    {form.isAvailable ? 'Visible to users — they can contact you' : 'Hidden from searches'}
                  </div>
                </div>
                <div onClick={() => setForm(f => ({ ...f, isAvailable: !f.isAvailable }))}
                  style={{ width:52, height:28, borderRadius:14, background: form.isAvailable ? '#6366f1' : '#cbd5e1', cursor:'pointer', position:'relative', transition:'background 0.2s', flexShrink:0 }}>
                  <div style={{ width:22, height:22, background:'#fff', borderRadius:'50%', position:'absolute', top:3, left: form.isAvailable ? 27 : 3, transition:'left 0.2s', boxShadow:'0 1px 4px rgba(0,0,0,0.2)' }} />
                </div>
              </div>
            </div>

            <button type="submit" disabled={saving}
              style={{ padding:'14px 40px', border:'none', borderRadius:12, background: saving ? '#a5b4fc' : 'linear-gradient(135deg,#6366f1,#4f46e5)', color:'#fff', fontSize:15, fontWeight:700, cursor: saving ? 'not-allowed' : 'pointer', boxShadow: saving ? 'none' : '0 4px 14px rgba(99,102,241,0.35)', fontFamily:"'DM Sans',sans-serif" }}>
              {saving ? 'Saving...' : '💾 Save Profile'}
            </button>
          </>)}

          {/* ── VERIFY TAB ── */}
          {activeTab === 'verify' && (
            <div>
              {/* Verification Banner */}
              <div style={{ background: verifiedCount >= 2 ? 'linear-gradient(135deg,#f0fdf4,#dcfce7)' : 'linear-gradient(135deg,#fffbeb,#fef3c7)', border:`1px solid ${verifiedCount >= 2 ? '#86efac' : '#fde68a'}`, borderRadius:14, padding:20, marginBottom:24, display:'flex', alignItems:'center', gap:16 }}>
                <div style={{ fontSize:40 }}>{verifiedCount >= 2 ? '✅' : '🔐'}</div>
                <div>
                  <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:700, fontSize:16, color: verifiedCount >= 2 ? '#15803d' : '#92400e' }}>
                    {verifiedCount >= 2 ? 'You are a Verified Expert!' : 'Get Verified to Stand Out'}
                  </div>
                  <div style={{ fontSize:13, color: verifiedCount >= 2 ? '#166534' : '#78350f', marginTop:3 }}>
                    {verifiedCount >= 2
                      ? `${verifiedCount} documents verified. You have a verified badge on your profile.`
                      : `Submit ${4 - verifiedCount} more document${4 - verifiedCount > 1 ? 's' : ''} to get verified. Verified experts get 3x more client requests.`}
                  </div>
                </div>
              </div>

              {/* Doc Cards */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                {DOC_TYPES.map(dt => {
                  const existing = getDocStatus(dt.id);
                  const badge    = statusBadge(existing?.status);
                  return (
                    <div key={dt.id} style={{ background:'#fff', borderRadius:14, border:`1.5px solid ${existing ? (existing.status === 'verified' ? '#86efac' : existing.status === 'rejected' ? '#fca5a5' : '#fde68a') : '#e2e8f0'}`, padding:20 }}>
                      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                        <div style={{ fontSize:28 }}>{dt.icon}</div>
                        {existing && (
                          <span style={{ fontSize:11, fontWeight:700, padding:'3px 10px', borderRadius:20, background:badge.bg, color:badge.color }}>
                            {badge.text}
                          </span>
                        )}
                      </div>
                      <div style={{ fontWeight:700, fontSize:14, marginBottom:4 }}>{dt.label}</div>
                      <div style={{ fontSize:12, color:'#64748b', marginBottom:12 }}>{dt.desc}</div>

                      {existing && (
                        <div style={{ fontSize:12, color:'#475569', marginBottom:10, padding:'6px 10px', background:'#f8fafc', borderRadius:7, wordBreak:'break-all' }}>
                          📎 {existing.docName}
                        </div>
                      )}

                      {dt.id === 'linkedin' ? (
                        <button type="button" onClick={handleLinkedInDoc}
                          style={{ width:'100%', padding:'8px', border:'1.5px solid #6366f1', borderRadius:8, background:'#fff', color:'#6366f1', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                          {existing ? '🔄 Resubmit LinkedIn URL' : '✓ Submit LinkedIn URL'}
                        </button>
                      ) : (
                        <>
                          <input type="file" ref={el => fileRefs.current[dt.id] = el} style={{ display:'none' }}
                            accept=".pdf,.jpg,.jpeg,.png" onChange={e => handleDocUpload(dt.id, e.target.files[0])} />
                          <button type="button" onClick={() => fileRefs.current[dt.id]?.click()}
                            style={{ width:'100%', padding:'8px', border:'1.5px solid #6366f1', borderRadius:8, background:'#fff', color:'#6366f1', fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                            {existing ? '🔄 Replace Document' : '📤 Upload File'}
                          </button>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>

              <div style={{ marginTop:20, padding:16, background:'#f0f9ff', border:'1px solid #bae6fd', borderRadius:12, fontSize:13, color:'#0369a1' }}>
                ℹ️ <strong>How verification works:</strong> Upload your documents and our team will review them within 24-48 hours. Verified experts get a blue ✅ badge and appear higher in search results.
              </div>
            </div>
          )}

          {/* ── LINKS TAB ── */}
          {activeTab === 'links' && (
            <div style={S.card}>
              <div style={S.h2}>🔗 Links</div>
              <p style={S.sub}>These help build trust with potential clients.</p>
              <div style={S.row}>
                <div style={S.group}>
                  <label style={S.label}>LinkedIn URL</label>
                  <input style={inp('linkedIn')} name="linkedIn" value={form.linkedIn} onChange={handle}
                    onFocus={() => setFocus('linkedIn')} onBlur={() => setFocus('')}
                    placeholder="https://linkedin.com/in/yourname" />
                </div>
                <div style={S.group}>
                  <label style={S.label}>Personal Website</label>
                  <input style={inp('website')} name="website" value={form.website} onChange={handle}
                    onFocus={() => setFocus('website')} onBlur={() => setFocus('')}
                    placeholder="https://yourwebsite.com" />
                </div>
              </div>
              <button type="submit" disabled={saving}
                style={{ padding:'12px 32px', border:'none', borderRadius:12, background: saving ? '#a5b4fc' : 'linear-gradient(135deg,#6366f1,#4f46e5)', color:'#fff', fontSize:14, fontWeight:700, cursor: saving ? 'not-allowed' : 'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                {saving ? 'Saving...' : '💾 Save Links'}
              </button>
            </div>
          )}

        </form>
      </main>
    </div>
  );
}