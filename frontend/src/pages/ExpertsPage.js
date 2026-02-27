import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getExperts, startConversation } from '../api';
import Sidebar from '../components/Sidebar';

const FILTERS = ['All','ATS Optimization','Tech Roles','Career Change','Executive Level','Entry Level','Finance','Healthcare'];

export default function ExpertsPage() {
  const [experts,  setExperts]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [starting, setStarting] = useState(null);
  const [filter,   setFilter]   = useState('All');
  const [search,   setSearch]   = useState('');
  const [expanded, setExpanded] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    getExperts().then(r => setExperts(r.data || [])).finally(() => setLoading(false));
  }, []);

  const filtered = experts.filter(e => {
    const matchFilter = filter === 'All' || [...(e.specialization||[]), ...(e.customSpecializations||[])].includes(filter);
    const matchSearch = !search || (e.userId?.name||'').toLowerCase().includes(search.toLowerCase()) || (e.title||'').toLowerCase().includes(search.toLowerCase()) || (e.bio||'').toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const handleConnect = async (expert) => {
    setStarting(expert._id);
    try {
      const res = await startConversation({ expertUserId: expert.userId?._id || expert.userId });
      navigate(`/chat/${res.data._id}`);
    } catch (e) {
      alert(e.response?.data?.message || 'Could not start chat');
    } finally { setStarting(null); }
  };

  const stars = n => {
    const full = Math.round(n || 0);
    return Array.from({length:5}, (_,i) => (
      <span key={i} style={{ color: i < full ? '#f59e0b' : '#e2e8f0', fontSize:14 }}>★</span>
    ));
  };

  const allSpecs = (e) => [...(e.specialization||[]), ...(e.customSpecializations||[])];

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#f1f5f9', fontFamily:"'DM Sans',sans-serif" }}>
      <Sidebar />
      <main style={{ flex:1, marginLeft:240, padding:32 }}>

        <div style={{ marginBottom:24 }}>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:700, color:'#0f172a' }}>Find a Resume Expert</h1>
          <p style={{ color:'#64748b', marginTop:4 }}>Connect with certified professionals for live resume help & career guidance.</p>
        </div>

        {/* Search + Filters */}
        <div style={{ background:'#fff', borderRadius:14, border:'1px solid #e2e8f0', padding:20, marginBottom:24 }}>
          <input
            style={{ width:'100%', padding:'11px 16px', border:'1.5px solid #e2e8f0', borderRadius:10, fontSize:14, outline:'none', fontFamily:"'DM Sans',sans-serif", marginBottom:14, boxSizing:'border-box' }}
            placeholder="🔍  Search by name, title or expertise..."
            value={search} onChange={e => setSearch(e.target.value)} />
          <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
            {FILTERS.map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ padding:'6px 14px', borderRadius:20, fontSize:13, fontWeight:600, cursor:'pointer', border: filter===f ? 'none' : '1.5px solid #e2e8f0', background: filter===f ? '#0f172a' : '#fff', color: filter===f ? '#fff' : '#64748b', fontFamily:"'DM Sans',sans-serif", transition:'all 0.15s' }}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div style={{ textAlign:'center', padding:'60px 0', color:'#94a3b8' }}>
            <div style={{ width:36, height:36, border:'3px solid #e2e8f0', borderTopColor:'#6366f1', borderRadius:'50%', animation:'spin 0.8s linear infinite', margin:'0 auto 12px' }} />
            Loading experts...
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'80px 0', color:'#94a3b8' }}>
            <div style={{ fontSize:52, marginBottom:12 }}>👩‍💼</div>
            <div style={{ fontWeight:700, fontSize:16, color:'#64748b', marginBottom:6 }}>{search || filter !== 'All' ? 'No experts match your search' : 'No Experts Yet'}</div>
            <div style={{ fontSize:14 }}>{search || filter !== 'All' ? 'Try different search terms or filters.' : 'Check back soon — experts are joining!'}</div>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {filtered.map(expert => {
              const name    = expert.userId?.name || 'Expert';
              const specs   = allSpecs(expert);
              const isExp   = expanded[expert._id];
              const bio     = expert.bio || '';
              const sessions= expert.totalSessions || expert.resumesReviewed || 0;

              return (
                <div key={expert._id}
                  style={{ background:'#fff', borderRadius:16, border:'1px solid #e2e8f0', padding:'20px 24px', boxShadow:'0 1px 4px rgba(0,0,0,0.04)', transition:'box-shadow 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.boxShadow='0 4px 20px rgba(0,0,0,0.09)'}
                  onMouseLeave={e => e.currentTarget.style.boxShadow='0 1px 4px rgba(0,0,0,0.04)'}>

                  <div style={{ display:'flex', gap:18, alignItems:'flex-start' }}>
                    {/* Avatar */}
                    <div style={{ position:'relative', flexShrink:0 }}>
                      <div style={{ width:72, height:72, borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:28, fontWeight:800, color:'#fff', border:'3px solid #fff', boxShadow:'0 2px 8px rgba(99,102,241,0.3)' }}>
                        {name[0]?.toUpperCase()}
                      </div>
                      {expert.isAvailable && (
                        <div style={{ position:'absolute', bottom:2, right:2, width:14, height:14, background:'#10b981', borderRadius:'50%', border:'2px solid #fff' }} />
                      )}
                      {expert.isVerified && (
                        <div style={{ position:'absolute', top:-2, right:-2, width:18, height:18, background:'#3b82f6', borderRadius:'50%', border:'2px solid #fff', display:'flex', alignItems:'center', justifyContent:'center', fontSize:9 }}>✓</div>
                      )}
                    </div>

                    {/* Main Info */}
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:2 }}>
                        <span style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:17, color:'#0f172a' }}>{name}</span>
                        {expert.isAvailable
                          ? <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20, background:'#dcfce7', color:'#15803d' }}>● Online</span>
                          : <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20, background:'#f1f5f9', color:'#94a3b8' }}>● Offline</span>}
                        {expert.isVerified && <span style={{ fontSize:11, fontWeight:700, padding:'2px 8px', borderRadius:20, background:'#dbeafe', color:'#1d4ed8' }}>✅ Verified</span>}
                      </div>

                      <div style={{ color:'#475569', fontSize:13, marginBottom:4 }}>
                        {expert.title || 'Resume Expert'}
                        {expert.company ? <span style={{ color:'#94a3b8' }}> | <strong style={{ color:'#334155' }}>Companies:</strong> {expert.company}</span> : ''}
                      </div>

                      {expert.yearsExperience > 0 && (
                        <div style={{ color:'#64748b', fontSize:12, marginBottom:8, display:'flex', alignItems:'center', gap:4 }}>
                          💼 {expert.yearsExperience}+ Years of Experience
                        </div>
                      )}

                      {bio && (
                        <div style={{ fontSize:13, color:'#475569', lineHeight:1.6, marginBottom:10 }}>
                          {isExp ? bio : bio.slice(0,150)}
                          {bio.length > 150 && (
                            <button type="button" onClick={() => setExpanded(p => ({ ...p, [expert._id]: !p[expert._id] }))}
                              style={{ background:'none', border:'none', color:'#6366f1', fontWeight:700, cursor:'pointer', fontSize:13, padding:0, marginLeft:4 }}>
                              {isExp ? ' Show less' : '...Read more'}
                            </button>
                          )}
                        </div>
                      )}

                      {/* Skill Tags */}
                      {specs.length > 0 && (
                        <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
                          {specs.slice(0,5).map(s => (
                            <span key={s} style={{ padding:'3px 10px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:20, fontSize:12, fontWeight:600, color:'#475569' }}>
                              {s}
                            </span>
                          ))}
                          {specs.length > 5 && <span style={{ padding:'3px 10px', background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:20, fontSize:12, color:'#94a3b8' }}>+{specs.length-5}</span>}
                        </div>
                      )}
                    </div>

                    {/* Stats + Actions */}
                    <div style={{ flexShrink:0, display:'flex', flexDirection:'column', alignItems:'flex-end', gap:10 }}>
                      {/* Rating + Sessions */}
                      <div style={{ display:'flex', gap:12 }}>
                        <div style={{ textAlign:'center', background:'#f8fafc', borderRadius:10, padding:'10px 14px', minWidth:70 }}>
                          <div style={{ display:'flex', justifyContent:'center', alignItems:'center', gap:2 }}>
                            <span style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:18, color:'#0f172a' }}>{(expert.avgRating||0).toFixed(1)}</span>
                            <span style={{ color:'#f59e0b', fontSize:14 }}>★</span>
                          </div>
                          <div style={{ fontSize:11, color:'#94a3b8', marginTop:2 }}>{sessions} Sessions</div>
                        </div>
                        <div style={{ textAlign:'center', background:'#f8fafc', borderRadius:10, padding:'10px 14px', minWidth:70 }}>
                          <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:18, color:'#0f172a' }}>₹{expert.pricePerMin || 2}</div>
                          <div style={{ fontSize:11, color:'#94a3b8', marginTop:2 }}>Per Min</div>
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div style={{ display:'flex', gap:8 }}>
                        <button
                          onClick={() => {/* Tag & Ask = view profile / send question */}}
                          style={{ padding:'9px 16px', border:'1.5px solid #e2e8f0', borderRadius:8, background:'#fff', color:'#334155', fontSize:13, fontWeight:700, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                          🏷 Tag &amp; Ask
                        </button>
                        <button
                          disabled={starting===expert._id || !expert.isAvailable}
                          onClick={() => handleConnect(expert)}
                          style={{ padding:'9px 20px', border:'none', borderRadius:8, background: expert.isAvailable ? 'linear-gradient(135deg,#0f172a,#1e293b)' : '#e2e8f0', color: expert.isAvailable ? '#fff' : '#94a3b8', fontSize:13, fontWeight:700, cursor: expert.isAvailable ? 'pointer' : 'not-allowed', fontFamily:"'DM Sans',sans-serif", boxShadow: expert.isAvailable ? '0 2px 8px rgba(0,0,0,0.2)' : 'none' }}>
                          {starting===expert._id ? 'Connecting...' : expert.isAvailable ? '💬 Connect' : 'Unavailable'}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}