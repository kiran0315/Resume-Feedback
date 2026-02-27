import React from 'react';

export default function ScoreRing({ score = 0, size = 120, label = 'Score' }) {
  const r = (size / 2) - 10;
  const circ = 2 * Math.PI * r;
  const fill = ((score / 100) * circ);
  const color = score >= 75 ? '#10b981' : score >= 50 ? '#f59e0b' : '#ef4444';
  const fontSize = size > 100 ? (size > 150 ? 32 : 26) : 20;

  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#e2e8f0" strokeWidth="8" />
        <circle
          cx={size/2} cy={size/2} r={r}
          fill="none" stroke={color} strokeWidth="8"
          strokeDasharray={`${fill} ${circ - fill}`}
          strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1.2s ease' }}
        />
      </svg>
      <div className="score-text">
        <span className="score-num" style={{ fontSize }}>{score}</span>
        <span className="score-label">{label}</span>
      </div>
    </div>
  );
}
