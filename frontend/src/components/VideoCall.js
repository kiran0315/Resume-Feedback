import React, { useEffect, useRef, useState } from 'react';

export default function VideoCall({ socket, peerId, peerName, onClose, incomingOffer, isIncoming }) {
  const localRef  = useRef(null);
  const remoteRef = useRef(null);
  const pcRef     = useRef(null);
  const [muted,   setMuted]   = useState(false);
  const [vidOff,  setVidOff]  = useState(false);
  const [status,  setStatus]  = useState(isIncoming ? 'incoming' : 'calling');

  const getPC = () => {
    if (pcRef.current) return pcRef.current;
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:stun.l.google.com:19302' }] });
    pc.onicecandidate = e => { if (e.candidate) socket.emit('ice_candidate', { to: peerId, candidate: e.candidate }); };
    pc.ontrack = e => { if (remoteRef.current) remoteRef.current.srcObject = e.streams[0]; };
    pcRef.current = pc;
    return pc;
  };

  const startLocal = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
    if (localRef.current) localRef.current.srcObject = stream;
    return stream;
  };

  const startCall = async () => {
    setStatus('connected');
    const stream = await startLocal();
    const pc = getPC();
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    socket.emit('call_user', { to: peerId, offer, callerName: 'You' });
  };

  const acceptCall = async () => {
    setStatus('connected');
    const stream = await startLocal();
    const pc = getPC();
    stream.getTracks().forEach(t => pc.addTrack(t, stream));
    await pc.setRemoteDescription(incomingOffer);
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    socket.emit('call_accepted', { to: peerId, answer });
  };

  useEffect(() => {
    if (!isIncoming) startCall();
    socket.on('call_accepted', async ({ answer }) => { await pcRef.current?.setRemoteDescription(answer); setStatus('connected'); });
    socket.on('ice_candidate', async ({ candidate }) => { try { await pcRef.current?.addIceCandidate(candidate); } catch {} });
    socket.on('call_ended', endCall);
    return () => { socket.off('call_accepted'); socket.off('ice_candidate'); socket.off('call_ended'); };
  }, []);

  const endCall = () => {
    socket.emit('end_call', { to: peerId });
    pcRef.current?.close();
    pcRef.current = null;
    onClose();
  };

  const toggleMute = () => {
    const stream = localRef.current?.srcObject;
    if (stream) stream.getAudioTracks().forEach(t => t.enabled = !t.enabled);
    setMuted(m => !m);
  };

  const toggleVideo = () => {
    const stream = localRef.current?.srcObject;
    if (stream) stream.getVideoTracks().forEach(t => t.enabled = !t.enabled);
    setVidOff(v => !v);
  };

  if (status === 'incoming') {
    return (
      <div className="video-overlay">
        <div className="incoming-call">
          <div style={{ fontSize: 48, marginBottom: 16 }}>📞</div>
          <h3 style={{ marginBottom: 8 }}>{peerName}</h3>
          <p style={{ color: '#94a3b8', marginBottom: 24 }}>Incoming video call...</p>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
            <button className="call-btn end" onClick={endCall}>📵</button>
            <button className="call-btn" style={{ background: '#22c55e', color: '#fff' }} onClick={acceptCall}>📹</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="video-overlay">
      <div className="video-container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ color: '#fff' }}>📹 Call with {peerName}</h3>
          <span style={{ color: '#94a3b8', fontSize: 13 }}>{status === 'calling' ? '⏳ Calling...' : '🟢 Connected'}</span>
        </div>
        <div className="videos-grid">
          <div className="video-box">
            <video ref={remoteRef} autoPlay playsInline style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <span className="video-label">{peerName}</span>
          </div>
          <div className="video-box">
            <video ref={localRef} autoPlay playsInline muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <span className="video-label">You</span>
          </div>
        </div>
        <div className="call-controls">
          <button className="call-btn mute" onClick={toggleMute}>{muted ? '🔇' : '🎤'}</button>
          <button className="call-btn video-off" onClick={toggleVideo}>{vidOff ? '📷' : '📹'}</button>
          <button className="call-btn end" onClick={endCall}>📵</button>
        </div>
      </div>
    </div>
  );
}
