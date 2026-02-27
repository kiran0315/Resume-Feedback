import React from 'react';

export default function ScoreGauge({ score, size = 160 }) {
  const r = (size / 2) - 12;
  const circ = 2 * Math.PI * r;
  const pct  = Math.min(Math.max(score, 0), 100) / 100;
  const dash = pct * circ;
  const color = score >= 80 ? '#22c55e' : score >= 60 ? '#f59e0b' : '#ef4444';
  const grade = score >= 90 ? 'A' : score >= 80 ? 'B' : score >= 70 ? 'C' : score >= 60 ? 'D' : 'F';

  return (
    <div className="score-circle" style={{ width: size, height: size }}>
      <svg width={size} height={size}>
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="#f1f5f9" strokeWidth={10} />
        <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round" />
      </svg>
      <div className="score-inner">
        <div className="score-num" style={{ color }}>{score}</div>
        <div className="score-max">/100 · {grade}</div>
      </div>
    </div>
  );
}
