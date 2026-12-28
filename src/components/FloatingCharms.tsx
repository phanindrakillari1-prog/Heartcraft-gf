import React from 'react';

interface FloatingCharmsProps {
  accentTone?: 'lavender' | 'blush' | 'cream';
}

export const FloatingCharms: React.FC<FloatingCharmsProps> = ({ accentTone = 'lavender' }) => {
  const palette =
    accentTone === 'blush'
      ? { heartA: '#f472b6', heartB: '#fb7185', petal: '#fbcfe8', spark: '#fda4af' }
      : accentTone === 'cream'
      ? { heartA: '#d98ca3', heartB: '#c08497', petal: '#f5d0d8', spark: '#e6be8a' }
      : { heartA: '#93c5fd', heartB: '#f472b6', petal: '#f9a8d4', spark: '#c084fc' };

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Top-left delicate blossom */}
      <svg
        viewBox="0 0 28 28"
        className="animate-float-soft absolute left-6 top-16 h-6 w-6 opacity-75"
        style={{ animationDelay: '0.2s' }}
      >
        <g transform="translate(14 14)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-5.5"
              rx="3.6"
              ry="4.8"
              fill={palette.petal}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle r="2.6" fill="#fde68a" />
        </g>
      </svg>

      {/* Top-right soft sparkle star */}
      <svg
        viewBox="0 0 24 24"
        className="animate-float-soft-alt absolute right-7 top-20 h-5 w-5 opacity-60"
        style={{ animationDelay: '1.1s' }}
      >
        <path
          d="M12 2L13.8 9.2L21 11L13.8 12.8L12 20L10.2 12.8L3 11L10.2 9.2L12 2Z"
          fill={palette.spark}
        />
      </svg>

      {/* Mid-left tiny heart */}
      <svg
        viewBox="0 0 24 24"
        className="animate-float-soft-alt absolute left-4 top-[42%] h-5 w-5 opacity-70"
        style={{ animationDelay: '0.8s' }}
      >
        <path
          d="M12 20.5C12 20.5 4 15.2 4 9.2C4 6.3 6.2 4 9 4C10.6 4 12 4.8 12 6C12 4.8 13.4 4 15 4C17.8 4 20 6.3 20 9.2C20 15.2 12 20.5 12 20.5Z"
          fill={palette.heartA}
        />
      </svg>

      {/* Mid-right blossom */}
      <svg
        viewBox="0 0 28 28"
        className="animate-float-soft absolute right-5 top-[48%] h-5 w-5 opacity-75"
        style={{ animationDelay: '1.7s' }}
      >
        <g transform="translate(14 14)">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="0"
              cy="-5.2"
              rx="3.4"
              ry="4.5"
              fill={palette.petal}
              transform={`rotate(${deg})`}
            />
          ))}
          <circle r="2.4" fill="#fef08a" />
        </g>
      </svg>

      {/* Lower-left blue/accent heart (homage to screenshot) */}
      <svg
        viewBox="0 0 24 24"
        className="animate-float-soft absolute bottom-28 left-9 h-6 w-6 opacity-80"
        style={{ animationDelay: '0.4s' }}
      >
        <path
          d="M12 20.5C12 20.5 4 15.2 4 9.2C4 6.3 6.2 4 9 4C10.6 4 12 4.8 12 6C12 4.8 13.4 4 15 4C17.8 4 20 6.3 20 9.2C20 15.2 12 20.5 12 20.5Z"
          fill={palette.heartA}
        />
      </svg>

      {/* Lower-center pink heart */}
      <svg
        viewBox="0 0 24 24"
        className="animate-float-soft-alt absolute bottom-20 left-[38%] h-5 w-5 opacity-75"
        style={{ animationDelay: '1.4s' }}
      >
        <path
          d="M12 20.5C12 20.5 4 15.2 4 9.2C4 6.3 6.2 4 9 4C10.6 4 12 4.8 12 6C12 4.8 13.4 4 15 4C17.8 4 20 6.3 20 9.2C20 15.2 12 20.5 12 20.5Z"
          fill={palette.heartB}
        />
      </svg>

      {/* Bottom-right tiny sparkle */}
      <svg
        viewBox="0 0 24 24"
        className="animate-float-soft absolute bottom-24 right-8 h-4 w-4 opacity-55"
        style={{ animationDelay: '2s' }}
      >
        <path
          d="M12 2L13.8 9.2L21 11L13.8 12.8L12 20L10.2 12.8L3 11L10.2 9.2L12 2Z"
          fill={palette.spark}
        />
      </svg>
    </div>
  );
};
