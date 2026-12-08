import React, { useEffect, useState } from 'react';

export function ParticleField() {
  const dots = [
    { left: '12%', top: '18%', size: 4 },
    { left: '30%', top: '72%', size: 3 },
    { left: '54%', top: '24%', size: 5 },
    { left: '78%', top: '62%', size: 3 },
    { left: '88%', top: '20%', size: 4 },
    { left: '22%', top: '46%', size: 3 },
  ];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {dots.map((d, idx) => (
        <span
          key={idx}
          style={{ left: d.left, top: d.top, width: d.size, height: d.size }}
          className="absolute rounded-full bg-[#38D6FF]/60 shadow-[0_0_10px_#38D6FF] animate-pulse"
        />
      ))}
    </div>
  );
}

export function AnimatedCounter({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  return <span>{display.toLocaleString('id-ID')}</span>;
}

export function CircularTimer({
  secondsLeft,
  totalSeconds,
  size = 52,
}: {
  secondsLeft: number;
  totalSeconds: number;
  size?: number;
}) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.max(0, Math.min(1, secondsLeft / Math.max(1, totalSeconds)));
  const offset = circumference * (1 - ratio);
  const lowTime = secondsLeft <= 7;

  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex items-center justify-center shrink-0"
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.18)"
          strokeWidth={4}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={lowTime ? '#FB7185' : '#38D6FF'}
          strokeWidth={4}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-300"
        />
      </svg>
      <span
        className={`absolute text-xs font-extrabold tabular-nums ${
          lowTime ? 'text-rose-300' : 'text-white'
        }`}
      >
        {secondsLeft}s
      </span>
    </div>
  );
}

export function ConfettiBurst({ active }: { active: boolean }) {
  if (!active) return null;
  const pieces = [
    { left: '15%', color: '#38D6FF', delay: '0ms' },
    { left: '32%', color: '#FACC15', delay: '60ms' },
    { left: '50%', color: '#34D399', delay: '30ms' },
    { left: '68%', color: '#1677FF', delay: '90ms' },
    { left: '84%', color: '#F472B6', delay: '45ms' },
  ];

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden z-20" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{ left: p.left, backgroundColor: p.color, animationDelay: p.delay }}
          className="absolute top-2 w-2.5 h-2.5 rounded-sm animate-bounce opacity-85"
        />
      ))}
    </div>
  );
}
