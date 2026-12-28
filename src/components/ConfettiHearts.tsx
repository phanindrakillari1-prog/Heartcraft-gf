import React, { useMemo } from 'react';

interface ConfettiHeartsProps {
  active: boolean;
  burstKey: number;
}

const COLORS = ['#f472b6', '#c084fc', '#fb7185', '#93c5fd', '#fcd34d', '#e879f9'];

export const ConfettiHearts: React.FC<ConfettiHeartsProps> = ({ active, burstKey }) => {
  const pieces = useMemo(() => {
    const seeded = (n: number) => {
      const x = Math.sin((burstKey + 1) * 9301 + n * 49297) * 233280;
      return x - Math.floor(x);
    };

    const fallers = Array.from({ length: 38 }, (_, i) => ({
      id: `fall-${burstKey}-${i}`,
      left: `${4 + seeded(i * 3) * 92}%`,
      size: 10 + Math.floor(seeded(i * 5) * 14),
      color: COLORS[i % COLORS.length],
      kind: i % 3 === 0 ? 'heart' : i % 3 === 1 ? 'petal' : 'star',
      delay: `${(seeded(i * 7) * 0.9).toFixed(2)}s`,
      duration: `${(2.2 + seeded(i * 11) * 1.9).toFixed(2)}s`,
      driftMid: `${Math.round((seeded(i * 13) - 0.5) * 90)}px`,
      driftEnd: `${Math.round((seeded(i * 17) - 0.5) * 160)}px`,
      spinMid: `${Math.round((seeded(i * 19) - 0.5) * 220)}deg`,
      spinEnd: `${Math.round((seeded(i * 23) - 0.5) * 520)}deg`,
    }));

    const poppers = Array.from({ length: 16 }, (_, i) => {
      const angle = (i / 16) * Math.PI * 2;
      const dist = 95 + seeded(i * 29) * 135;
      return {
        id: `pop-${burstKey}-${i}`,
        color: COLORS[i % COLORS.length],
        size: 14 + Math.floor(seeded(i * 31) * 12),
        burstX: `${Math.round(Math.cos(angle) * dist)}px`,
        burstY: `${Math.round(Math.sin(angle) * dist - 40)}px`,
        delay: `${(seeded(i * 37) * 0.14).toFixed(2)}s`,
      };
    });

    return { fallers, poppers };
  }, [burstKey]);

  if (!active) return null;

  return (
    <div
      key={burstKey}
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
      aria-hidden="true"
    >
      {/* Center radial burst of joyful hearts */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
        {pieces.poppers.map((p) => (
          <svg
            key={p.id}
            viewBox="0 0 24 24"
            className="animate-heart-pop absolute -left-3 -top-3"
            style={
              {
                width: p.size,
                height: p.size,
                '--burst-x': p.burstX,
                '--burst-y': p.burstY,
                '--delay': p.delay,
              } as React.CSSProperties
            }
          >
            <path
              d="M12 20.5C12 20.5 4 15.2 4 9.2C4 6.3 6.2 4 9 4C10.6 4 12 4.8 12 6C12 4.8 13.4 4 15 4C17.8 4 20 6.3 20 9.2C20 15.2 12 20.5 12 20.5Z"
              fill={p.color}
            />
          </svg>
        ))}
      </div>

      {/* Falling pastel hearts, petals, and sparkles */}
      {pieces.fallers.map((f) => (
        <div
          key={f.id}
          className="animate-confetti-fall absolute -top-6"
          style={
            {
              left: f.left,
              '--delay': f.delay,
              '--duration': f.duration,
              '--drift-x-mid': f.driftMid,
              '--drift-x-end': f.driftEnd,
              '--spin-mid': f.spinMid,
              '--spin-end': f.spinEnd,
            } as React.CSSProperties
          }
        >
          {f.kind === 'heart' ? (
            <svg viewBox="0 0 24 24" style={{ width: f.size, height: f.size }}>
              <path
                d="M12 20.5C12 20.5 4 15.2 4 9.2C4 6.3 6.2 4 9 4C10.6 4 12 4.8 12 6C12 4.8 13.4 4 15 4C17.8 4 20 6.3 20 9.2C20 15.2 12 20.5 12 20.5Z"
                fill={f.color}
              />
            </svg>
          ) : f.kind === 'star' ? (
            <svg viewBox="0 0 24 24" style={{ width: f.size, height: f.size }}>
              <path
                d="M12 2L14 9.5L21.5 11.5L14 13.5L12 21L10 13.5L2.5 11.5L10 9.5L12 2Z"
                fill={f.color}
              />
            </svg>
          ) : (
            <span
              className="block rounded-full"
              style={{
                width: f.size * 0.72,
                height: f.size * 0.45,
                backgroundColor: f.color,
              }}
            />
          )}
        </div>
      ))}
    </div>
  );
};
