import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';
import { getConversations, getMessages, sendMessage as apiSend } from '../api';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

const SOCKET_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export default function ChatPage() {
  const { id: convId }      = useParams();
  const { user }            = useAuth();
  const navigate            = useNavigate();
  const [convos, setConvos] = useState([]);
  const [active, setActive] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText]     = useState('');
  const [sending, setSending] = useState(false);
  const [showVideo, setShowVideo] = useState(false);
  const [loading, setLoading] = useState(true);
  const socketRef           = useRef(null);
  const bottomRef           = useRef(null);

  // Init socket
  useEffect(() => {
    socketRef.current = io(SOCKET_URL, { transports: ['websocket'] });
    socketRef.current.emit('user_connected', user?._id);
    socketRef.current.on('new_message', (msg) => {
      setMessages(prev => {
        if (prev.some(m => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });
    return () => socketRef.current.disconnect();
  }, [user]);

  // Load conversations
  useEffect(() => {
    getConversations().then(r => {
      setConvos(r.data);
      setLoading(false);
      if (convId) {
        const found = r.data.find(c => c._id === convId);
        if (found) openConvo(found);
        else if (r.data.length > 0) openConvo(r.data[0]);
      } else if (r.data.length > 0) {
        openConvo(r.data[0]);
      }
    });
  }, [convId]);

  const openConvo = (convo) => {
    setActive(convo);
    setShowVideo(false);
    if (socketRef.current) {
      socketRef.current.emit('join_conversation', convo._id);
    }
    getMessages(convo._id).then(r => setMessages(r.data));
  };

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!text.trim() || !active) return;
    setSending(true);
    try {
      const res = await apiSend(active._id, { text });
      socketRef.current.emit('send_message', { ...res.data, conversationId: active._id });
      setMessages(prev => [...prev, res.data]);
      setText('');
    } finally { setSending(false); }
  };

  const getOther = (convo) => convo?.participants?.find(p => p._id !== user?._id);

  const roomId = active?.roomId || active?._id;
  const jitsiUrl = `https://meet.jit.si/ResumePro-${roomId}`;

  const formatTime = (date) => new Date(date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content" style={{ padding: '24px', display: 'flex', flexDirection: 'column' }}>
        <div className="page-header" style={{ marginBottom: 16 }}>
          <h1>Messages</h1>
        </div>

        {loading ? <div className="spinner" /> : (
          <div className="chat-layout" style={{ flex: 1 }}>
            {/* Conversations Sidebar */}
            <div className="chat-sidebar card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, fontSize: 15 }}>
                Conversations
              </div>
              <div style={{ overflowY: 'auto', flex: 1 }}>
                {convos.length === 0 ? (
                  <div style={{ padding: 20, textAlign: 'center', color: '#64748b', fontSize: 13 }}>
                    No conversations yet
                  </div>
                ) : convos.map(c => {
                  const other = getOther(c);
                  return (
                    <div
                      key={c._id}
                      className={`convo-item${active?._id === c._id ? ' active' : ''}`}
                      onClick={() => openConvo(c)}
                    >
                      <div className="avatar" style={{ background: '#e0e7ff', color: '#6366f1' }}>
                        {other?.name?.[0] || '?'}
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 14 }}>{other?.name || 'User'}</div>
                        <div style={{ fontSize: 12, color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {c.lastMessage || 'Start chatting'}
                        </div>
                      </div>
                      <span style={{ fontSize: 10, color: '#94a3b8', flexShrink: 0 }}>
                        {other?.role === 'expert' ? '🎓' : '👤'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Chat Main Area */}
            <div className="chat-main card" style={{ padding: 0, overflow: 'hidden' }}>
              {!active ? (
                <div className="flex-center" style={{ height: '100%', color: '#94a3b8', flexDirection: 'column', gap: 8 }}>
                  <span style={{ fontSize: 48 }}>💬</span>
                  <p>Select a conversation to start chatting</p>
                </div>
              ) : (
                <>
                  {/* Chat Header */}
                  <div style={{ padding: '14px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div className="avatar" style={{ background: '#e0e7ff', color: '#6366f1' }}>
                      {getOther(active)?.name?.[0] || '?'}
                    </div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 15 }}>{getOther(active)?.name || 'User'}</div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        {getOther(active)?.role === 'expert' ? '🎓 Resume Expert' : '👤 Job Seeker'}
                      </div>
                    </div>
                    <button
                      className={`btn btn-sm ${showVideo ? 'btn-danger' : 'btn-success'}`}
                      onClick={() => {
                        if (!showVideo) window.open(jitsiUrl, '_blank');
                        setShowVideo(!showVideo);
                      }}
                    >
                      {showVideo ? '📵 End Call' : '📹 Video Call'}
                    </button>
                  </div>

                  {/* Video Call Banner */}
                  {showVideo && (
                    <div className="alert alert-info" style={{ margin: '8px 16px', fontSize: 13 }}>
                      📹 Video call opened in a new tab at <strong>meet.jit.si</strong>. Share the room name <strong>ResumePro-{roomId?.slice(0,8)}</strong> with your contact.
                    </div>
                  )}

                  {/* Messages */}
                  <div className="messages-area">
                    {messages.length === 0 && (
                      <div className="flex-center" style={{ flex: 1, flexDirection: 'column', gap: 8, color: '#94a3b8' }}>
                        <span style={{ fontSize: 32 }}>👋</span>
                        <p style={{ fontSize: 14 }}>Say hello to start the conversation!</p>
                      </div>
                    )}
                    {messages.map(m => {
                      const mine = m.sender?._id === user?._id || m.sender === user?._id;
                      return (
                        <div key={m._id} style={{ display: 'flex', flexDirection: 'column', alignItems: mine ? 'flex-end' : 'flex-start' }}>
                          {!mine && <div style={{ fontSize: 11, color: '#94a3b8', marginBottom: 2, paddingLeft: 4 }}>{m.sender?.name}</div>}
                          <div className={`message-bubble ${mine ? 'message-mine' : 'message-other'}`}>
                            {m.text}
                            <div className="message-time">{formatTime(m.createdAt)}</div>
                          </div>
                        </div>
                      );
                    })}
                    <div ref={bottomRef} />
                  </div>

                  {/* Input */}
                  <form onSubmit={handleSend} className="chat-input-area">
                    <textarea
                      className="form-control"
                      rows={1}
                      placeholder="Type a message..."
                      value={text}
                      onChange={e => setText(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(e); } }}
                      style={{ resize: 'none', flex: 1 }}
                    />
                    <button type="submit" className="btn btn-primary" disabled={sending || !text.trim()}>
                      Send →
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
