import React, { useEffect, useState } from 'react';
import Sidebar from '../components/Sidebar';
import { getWallet, addMoney } from '../api';

const QUICK_AMOUNTS = [100, 250, 500, 1000, 2000, 5000];

export default function WalletPage() {
  const [wallet, setWallet]     = useState(null);
  const [loading, setLoading]   = useState(true);
  const [tab, setTab]           = useState('add'); // 'add' | 'history'
  const [amount, setAmount]     = useState('');
  const [method, setMethod]     = useState('upi');
  const [upiId, setUpiId]       = useState('');
  const [cardNum, setCardNum]   = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExp, setCardExp]   = useState('');
  const [cardCvv, setCardCvv]   = useState('');
  const [bank, setBank]         = useState('');
  const [adding, setAdding]     = useState(false);
  const [success, setSuccess]   = useState('');
  const [error, setError]       = useState('');
  const [focus, setFocus]       = useState('');

  useEffect(() => {
    getWallet().then(r => setWallet(r.data)).finally(() => setLoading(false));
  }, []);

  const inp = (name, extra={}) => ({
    width:'100%', padding:'11px 14px', border:`1.5px solid ${focus===name ? '#6366f1' : '#e2e8f0'}`,
    borderRadius:10, fontSize:14, outline:'none', fontFamily:"'DM Sans',sans-serif",
    color:'#1e293b', background:'#fff', boxSizing:'border-box',
    boxShadow: focus===name ? '0 0 0 3px rgba(99,102,241,0.1)' : 'none', ...extra,
  });

  const handleAdd = async () => {
    const amt = Number(amount);
    if (!amt || amt < 10) return setError('Minimum amount is ₹10');
    if (amt > 10000) return setError('Maximum amount is ₹10,000 per transaction');
    if (method === 'upi' && !upiId.includes('@')) return setError('Enter a valid UPI ID (e.g. name@upi)');
    if (method === 'card' && cardNum.replace(/\s/g,'').length < 16) return setError('Enter a valid 16-digit card number');

    setAdding(true); setError('');
    try {
      const payload = { amount: amt, paymentMethod: method, upiId, cardLast4: cardNum.slice(-4), bank };
      const res = await addMoney(payload);
      setWallet(res.data.wallet);
      setSuccess(`₹${amt} added to your wallet! 🎉`);
      setAmount(''); setUpiId(''); setCardNum(''); setCardName(''); setCardExp(''); setCardCvv('');
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.response?.data?.message || 'Payment failed. Please try again.');
    } finally { setAdding(false); }
  };

  const fmtDate = d => new Date(d).toLocaleString('en-IN', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' });
  const fmtAmt  = (type, amt) => (type === 'credit' ? '+' : '-') + '₹' + amt;

  if (loading) return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#f8fafc' }}>
      <Sidebar />
      <main style={{ flex:1, marginLeft:240, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <p style={{ color:'#64748b' }}>Loading wallet...</p>
      </main>
    </div>
  );

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#f8fafc', fontFamily:"'DM Sans',sans-serif" }}>
      <Sidebar />
      <main style={{ flex:1, marginLeft:240, padding:32 }}>

        <div style={{ marginBottom:28 }}>
          <h1 style={{ fontFamily:"'Sora',sans-serif", fontSize:26, fontWeight:700, color:'#0f172a' }}>💰 My Wallet</h1>
          <p style={{ color:'#64748b', marginTop:4 }}>Add money and use it for expert consultations.</p>
        </div>

        {/* Balance Card */}
        <div style={{ background:'linear-gradient(135deg,#0f172a,#1e1b4b)', borderRadius:20, padding:32, marginBottom:28, position:'relative', overflow:'hidden' }}>
          <div style={{ position:'absolute', top:-40, right:-40, width:180, height:180, background:'rgba(99,102,241,0.15)', borderRadius:'50%' }} />
          <div style={{ position:'absolute', bottom:-60, right:60, width:120, height:120, background:'rgba(99,102,241,0.1)', borderRadius:'50%' }} />
          <div style={{ position:'relative' }}>
            <div style={{ color:'rgba(255,255,255,0.6)', fontSize:13, fontWeight:600, textTransform:'uppercase', letterSpacing:1, marginBottom:8 }}>Available Balance</div>
            <div style={{ color:'#fff', fontFamily:"'Sora',sans-serif", fontSize:48, fontWeight:900, letterSpacing:'-1px' }}>
              ₹{(wallet?.balance || 0).toLocaleString('en-IN')}
            </div>
            <div style={{ display:'flex', gap:24, marginTop:20 }}>
              <div style={{ textAlign:'center' }}>
                <div style={{ color:'rgba(255,255,255,0.5)', fontSize:11, textTransform:'uppercase', letterSpacing:1 }}>Total Added</div>
                <div style={{ color:'#34d399', fontWeight:700, fontSize:16, marginTop:2 }}>
                  ₹{(wallet?.transactions || []).filter(t => t.type==='credit').reduce((s,t) => s+t.amount, 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ textAlign:'center' }}>
                <div style={{ color:'rgba(255,255,255,0.5)', fontSize:11, textTransform:'uppercase', letterSpacing:1 }}>Total Spent</div>
                <div style={{ color:'#f87171', fontWeight:700, fontSize:16, marginTop:2 }}>
                  ₹{(wallet?.transactions || []).filter(t => t.type==='debit').reduce((s,t) => s+t.amount, 0).toLocaleString('en-IN')}
                </div>
              </div>
              <div style={{ textAlign:'center' }}>
                <div style={{ color:'rgba(255,255,255,0.5)', fontSize:11, textTransform:'uppercase', letterSpacing:1 }}>Transactions</div>
                <div style={{ color:'#fff', fontWeight:700, fontSize:16, marginTop:2 }}>{wallet?.transactions?.length || 0}</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:'flex', borderBottom:'2px solid #e2e8f0', marginBottom:24 }}>
          {[['add','➕ Add Money'], ['history','📋 Transaction History']].map(([id,label]) => (
            <button key={id} onClick={() => setTab(id)}
              style={{ padding:'10px 24px', border:'none', background:'none', cursor:'pointer', fontSize:14, fontWeight:600,
                color: tab===id ? '#6366f1' : '#64748b',
                borderBottom: tab===id ? '2.5px solid #6366f1' : '2.5px solid transparent',
                marginBottom:-2, fontFamily:"'DM Sans',sans-serif" }}>
              {label}
            </button>
          ))}
        </div>

        {/* ── ADD MONEY TAB ── */}
        {tab === 'add' && (
          <div style={{ maxWidth:520 }}>
            {success && <div style={{ background:'#f0fdf4', border:'1px solid #bbf7d0', borderRadius:10, padding:'12px 16px', color:'#15803d', fontSize:14, fontWeight:600, marginBottom:20 }}>{success}</div>}
            {error   && <div style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:10, padding:'12px 16px', color:'#b91c1c', fontSize:13, marginBottom:20 }}>⚠️ {error}</div>}

            {/* Quick amounts */}
            <div style={{ background:'#fff', borderRadius:14, border:'1px solid #e2e8f0', padding:24, marginBottom:16 }}>
              <div style={{ fontWeight:700, fontSize:15, marginBottom:14 }}>Select Amount</div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:14 }}>
                {QUICK_AMOUNTS.map(a => (
                  <button key={a} type="button" onClick={() => setAmount(String(a))}
                    style={{ padding:'10px', border:`1.5px solid ${amount===String(a) ? '#6366f1' : '#e2e8f0'}`, borderRadius:8, background: amount===String(a) ? '#eef2ff' : '#fff', color: amount===String(a) ? '#6366f1' : '#334155', fontSize:14, fontWeight:700, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                    ₹{a}
                  </button>
                ))}
              </div>
              <div style={{ position:'relative' }}>
                <span style={{ position:'absolute', left:14, top:'50%', transform:'translateY(-50%)', fontSize:16, fontWeight:700, color:'#334155' }}>₹</span>
                <input style={{ ...inp('amount'), paddingLeft:30 }} type="number" placeholder="Or enter custom amount"
                  value={amount} onChange={e => setAmount(e.target.value)}
                  onFocus={() => setFocus('amount')} onBlur={() => setFocus('')} min="10" max="10000" />
              </div>
            </div>

            {/* Payment Method */}
            <div style={{ background:'#fff', borderRadius:14, border:'1px solid #e2e8f0', padding:24, marginBottom:16 }}>
              <div style={{ fontWeight:700, fontSize:15, marginBottom:14 }}>Payment Method</div>

              {/* Method Selector */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8, marginBottom:20 }}>
                {[['upi','📱 UPI'], ['card','💳 Card'], ['netbanking','🏦 Net Banking']].map(([id,label]) => (
                  <button key={id} type="button" onClick={() => setMethod(id)}
                    style={{ padding:'10px', border:`1.5px solid ${method===id ? '#6366f1' : '#e2e8f0'}`, borderRadius:8, background: method===id ? '#eef2ff' : '#fff', color: method===id ? '#6366f1' : '#334155', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                    {label}
                  </button>
                ))}
              </div>

              {/* UPI Form */}
              {method === 'upi' && (
                <div>
                  <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#334155', marginBottom:7 }}>UPI ID</label>
                  <input style={inp('upi')} value={upiId} onChange={e => setUpiId(e.target.value)}
                    onFocus={() => setFocus('upi')} onBlur={() => setFocus('')}
                    placeholder="yourname@okaxis / yourname@paytm / yourname@ybl" />
                  <div style={{ marginTop:10, display:'flex', gap:8, flexWrap:'wrap' }}>
                    {['@okaxis','@paytm','@ybl','@okicici','@okhdfcbank'].map(suffix => (
                      <button key={suffix} type="button" onClick={() => setUpiId(u => u.split('@')[0] + suffix)}
                        style={{ padding:'4px 10px', border:'1px solid #e2e8f0', borderRadius:20, fontSize:11, fontWeight:600, cursor:'pointer', background:'#f8fafc', color:'#475569', fontFamily:"'DM Sans',sans-serif" }}>
                        {suffix}
                      </button>
                    ))}
                  </div>
                  <div style={{ marginTop:14, display:'flex', gap:8 }}>
                    {[{src:'https://img.icons8.com/color/48/google-pay.png', name:'Google Pay'}, {src:'https://img.icons8.com/color/48/paytm.png', name:'Paytm'}, {src:'https://img.icons8.com/color/48/phonepe.png', name:'PhonePe'}].map(app => (
                      <div key={app.name} style={{ flex:1, padding:'10px', border:'1px solid #e2e8f0', borderRadius:8, textAlign:'center', fontSize:12, color:'#64748b', background:'#f8fafc' }}>
                        <div style={{ fontSize:22, marginBottom:2 }}>{app.name === 'Google Pay' ? '🟢' : app.name === 'Paytm' ? '🔵' : '🟣'}</div>
                        {app.name}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Card Form */}
              {method === 'card' && (
                <div>
                  <div style={{ marginBottom:14 }}>
                    <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#334155', marginBottom:7 }}>Card Number</label>
                    <input style={inp('cardNum')} value={cardNum}
                      onChange={e => setCardNum(e.target.value.replace(/\D/g,'').slice(0,16).replace(/(\d{4})/g,'$1 ').trim())}
                      onFocus={() => setFocus('cardNum')} onBlur={() => setFocus('')}
                      placeholder="1234 5678 9012 3456" maxLength={19} />
                  </div>
                  <div style={{ marginBottom:14 }}>
                    <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#334155', marginBottom:7 }}>Cardholder Name</label>
                    <input style={inp('cardName')} value={cardName} onChange={e => setCardName(e.target.value)}
                      onFocus={() => setFocus('cardName')} onBlur={() => setFocus('')}
                      placeholder="Name as on card" />
                  </div>
                  <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
                    <div>
                      <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#334155', marginBottom:7 }}>Expiry Date</label>
                      <input style={inp('cardExp')} value={cardExp}
                        onChange={e => setCardExp(e.target.value.replace(/\D/g,'').slice(0,4).replace(/(\d{2})(\d)/,'$1/$2'))}
                        onFocus={() => setFocus('cardExp')} onBlur={() => setFocus('')}
                        placeholder="MM/YY" maxLength={5} />
                    </div>
                    <div>
                      <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#334155', marginBottom:7 }}>CVV</label>
                      <input style={inp('cvv')} type="password" value={cardCvv}
                        onChange={e => setCardCvv(e.target.value.replace(/\D/g,'').slice(0,3))}
                        onFocus={() => setFocus('cvv')} onBlur={() => setFocus('')}
                        placeholder="•••" maxLength={3} />
                    </div>
                  </div>
                </div>
              )}

              {/* Net Banking */}
              {method === 'netbanking' && (
                <div>
                  <label style={{ display:'block', fontSize:13, fontWeight:600, color:'#334155', marginBottom:10 }}>Select Your Bank</label>
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:8 }}>
                    {['SBI','HDFC','ICICI','Axis','Kotak','PNB','BOB','Canara','IDBI'].map(b => (
                      <button key={b} type="button" onClick={() => setBank(b)}
                        style={{ padding:'10px 6px', border:`1.5px solid ${bank===b ? '#6366f1' : '#e2e8f0'}`, borderRadius:8, background: bank===b ? '#eef2ff' : '#fff', color: bank===b ? '#6366f1' : '#334155', fontSize:13, fontWeight:600, cursor:'pointer', fontFamily:"'DM Sans',sans-serif" }}>
                        {b}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Summary & Pay Button */}
            {amount && Number(amount) >= 10 && (
              <div style={{ background:'#fff', borderRadius:14, border:'1px solid #e2e8f0', padding:20, marginBottom:16 }}>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8, fontSize:14 }}>
                  <span style={{ color:'#64748b' }}>Amount</span>
                  <span style={{ fontWeight:700 }}>₹{Number(amount).toLocaleString('en-IN')}</span>
                </div>
                <div style={{ display:'flex', justifyContent:'space-between', marginBottom:8, fontSize:14 }}>
                  <span style={{ color:'#64748b' }}>Transaction Fee</span>
                  <span style={{ fontWeight:700, color:'#10b981' }}>FREE</span>
                </div>
                <div style={{ borderTop:'1px solid #e2e8f0', paddingTop:10, display:'flex', justifyContent:'space-between', fontSize:16 }}>
                  <span style={{ fontWeight:700 }}>Total</span>
                  <span style={{ fontWeight:800, color:'#6366f1' }}>₹{Number(amount).toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            <button onClick={handleAdd} disabled={adding || !amount || Number(amount) < 10}
              style={{ width:'100%', padding:'14px', border:'none', borderRadius:12, fontSize:15, fontWeight:700,
                background: adding || !amount || Number(amount) < 10 ? '#a5b4fc' : 'linear-gradient(135deg,#6366f1,#4f46e5)',
                color:'#fff', cursor: adding || !amount ? 'not-allowed' : 'pointer',
                boxShadow:'0 4px 14px rgba(99,102,241,0.3)', fontFamily:"'DM Sans',sans-serif" }}>
              {adding ? 'Processing Payment...' : `💳 Pay ₹${amount || '0'}`}
            </button>

            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:6, marginTop:12, color:'#94a3b8', fontSize:12 }}>
              🔒 Secured by 256-bit SSL encryption
            </div>
          </div>
        )}

        {/* ── HISTORY TAB ── */}
        {tab === 'history' && (
          <div>
            {!wallet?.transactions?.length ? (
              <div style={{ textAlign:'center', padding:'60px 0', color:'#94a3b8' }}>
                <div style={{ fontSize:48, marginBottom:12 }}>📋</div>
                <div style={{ fontWeight:700, fontSize:16, marginBottom:6, color:'#64748b' }}>No transactions yet</div>
                <div style={{ fontSize:14 }}>Add money to see your transaction history here.</div>
              </div>
            ) : (
              <div style={{ background:'#fff', borderRadius:14, border:'1px solid #e2e8f0', overflow:'hidden' }}>
                {wallet.transactions.map((txn, i) => (
                  <div key={i} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'16px 20px', borderBottom: i < wallet.transactions.length-1 ? '1px solid #f1f5f9' : 'none' }}>
                    <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <div style={{ width:40, height:40, borderRadius:'50%', background: txn.type==='credit' ? '#f0fdf4' : '#fef2f2', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>
                        {txn.type === 'credit' ? '⬆️' : '⬇️'}
                      </div>
                      <div>
                        <div style={{ fontWeight:600, fontSize:14 }}>{txn.description}</div>
                        <div style={{ fontSize:12, color:'#94a3b8', marginTop:2 }}>{fmtDate(txn.createdAt)}</div>
                        {txn.reference && <div style={{ fontSize:11, color:'#cbd5e1', marginTop:1 }}>Ref: {txn.reference}</div>}
                      </div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontFamily:"'Sora',sans-serif", fontWeight:800, fontSize:16, color: txn.type==='credit' ? '#10b981' : '#ef4444' }}>
                        {fmtAmt(txn.type, txn.amount)}
                      </div>
                      <div style={{ fontSize:11, padding:'2px 8px', borderRadius:20, background: txn.status==='completed' ? '#f0fdf4' : '#fef2f2', color: txn.status==='completed' ? '#15803d' : '#b91c1c', marginTop:3, display:'inline-block' }}>
                        {txn.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}