import React, { useId } from 'react';
import './Circuit.css';

const CIRCUIT_PATHS = [
  { d: 'M0 40h60l30 30v50', dur: '4s', cx: 90, cy: 124 },
  { d: 'M240 180h-70l-25-25V90l25-25h30', dur: '6s', cx: 204, cy: 65 },
  { d: 'M60 240v-50l30-30h20', dur: '5s', cx: 114, cy: 160 },
];

const CIRCUIT_OFFSETS = [
  [0, 0],
  [240, 0],
  [0, 240],
  [240, 240],
];

export default function Circuit({ theme = 'dark', className = '' }) {
  const patternId = useId().replace(/:/g, '');
  const isLight = theme === 'light';

  const trackStroke = isLight ? '#14532d' : '#4cbb7a';
  const trackOpacity = isLight ? '0.18' : '0.22';
  const pulseStroke = isLight ? '#0b7a43' : '#c8ffdc';
  const pulseOpacity = isLight ? '0.75' : '0.85';
  const nodeFill = isLight ? '#0b7a43' : '#c8ffdc';

  return (
    <div
      className={`az-circuit az-circuit--${isLight ? 'light' : 'dark'} ${className}`.trim()}
      aria-hidden="true"
    >
      <svg
        className="az-circuit__svg"
        xmlns="http://www.w3.org/2000/svg"
        width="100%"
        height="100%"
      >
        <defs>
          <pattern
            id={patternId}
            width="480"
            height="480"
            patternUnits="userSpaceOnUse"
          >
            {CIRCUIT_OFFSETS.map(([ox, oy], idx) => (
              <g key={idx} transform={`translate(${ox} ${oy})`}>
                {CIRCUIT_PATHS.map((item, pIdx) => {
                  const shift = -((idx * 1.3 + pIdx * 0.7) % 6);
                  return (
                    <g key={pIdx}>
                      <path
                        pathLength="100"
                        d={item.d}
                        stroke={trackStroke}
                        strokeOpacity={trackOpacity}
                        strokeWidth="1.25"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                      <path
                        className="az-circuit__pulse"
                        pathLength="100"
                        d={item.d}
                        stroke={pulseStroke}
                        strokeOpacity={pulseOpacity}
                        strokeWidth="1.5"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        style={{
                          animationDuration: item.dur,
                          animationDelay: `${shift.toFixed(2)}s`,
                        }}
                      />
                      <g
                        className="az-circuit__node"
                        fill={nodeFill}
                        style={{
                          animationDuration: item.dur,
                          animationDelay: `${shift.toFixed(2)}s`,
                        }}
                      >
                        <circle cx={item.cx} cy={item.cy} r="5.5" fillOpacity="0.18" />
                        <circle cx={item.cx} cy={item.cy} r="2" />
                      </g>
                    </g>
                  );
                })}
              </g>
            ))}
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}