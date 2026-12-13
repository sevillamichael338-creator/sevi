import React from 'react';
import type {SimulacroRecord} from '../types/domain';

interface ProgressChartProps {
  simulacros: SimulacroRecord[];
  threshold: number;
}

export const ProgressChart: React.FC<ProgressChartProps> = ({simulacros, threshold}) => {
  if (simulacros.length === 0) {
    return (
      <div className="flex h-48 items-center justify-center rounded-lg border border-dashed border-[#DBD3C8] bg-[#FAF7F2] px-6 text-center text-sm text-[#6E778B]">
        Aún no hay simulacros registrados para graficar la curva de evolución.
      </div>
    );
  }

  // Chronological order (oldest to newest)
  const ordered = [...simulacros].sort(
    (a, b) => new Date(a.completedAt).getTime() - new Date(b.completedAt).getTime()
  );

  const width = 640;
  const height = 220;
  const padLeft = 44;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 36;
  const innerW = width - padLeft - padRight;
  const innerH = height - padTop - padBottom;

  const yPos = (score: number) => padTop + innerH - (Math.max(0, Math.min(100, score)) / 100) * innerH;
  const xPos = (idx: number) =>
    ordered.length === 1 ? padLeft + innerW / 2 : padLeft + (idx / (ordered.length - 1)) * innerW;

  const thresholdY = yPos(threshold);
  const pathPoints = ordered
    .map((s, idx) => `${idx === 0 ? 'M' : 'L'} ${xPos(idx).toFixed(1)} ${yPos(s.score).toFixed(1)}`)
    .join(' ');

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="w-full min-w-[460px] h-auto"
        role="img"
        aria-label="Evolución histórica de puntajes en simulacros"
      >
        {/* Horizontal gridlines */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const y = yPos(tick);
          return (
            <g key={tick}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke="#EAE4DC"
                strokeWidth="1"
              />
              <text
                x={padLeft - 8}
                y={y + 4}
                textAnchor="end"
                fontSize="10"
                fill="#768096"
                fontFamily="IBM Plex Mono, monospace"
              >
                {tick}
              </text>
            </g>
          );
        })}

        {/* Eliminatory Threshold line */}
        <line
          x1={padLeft}
          y1={thresholdY}
          x2={width - padRight}
          y2={thresholdY}
          stroke="#D99B4E"
          strokeWidth="1.5"
          strokeDasharray="5 4"
        />
        <text
          x={width - padRight}
          y={thresholdY - 6}
          textAnchor="end"
          fontSize="10"
          fontWeight="600"
          fill="#9A6721"
          fontFamily="IBM Plex Mono, monospace"
        >
          Umbral {threshold},00
        </text>

        {/* Trend line */}
        {ordered.length > 1 && (
          <path d={pathPoints} fill="none" stroke="#5D6FB3" strokeWidth="2.25" />
        )}

        {/* Data points */}
        {ordered.map((sim, idx) => {
          const cx = xPos(idx);
          const cy = yPos(sim.score);
          const passed = sim.score >= sim.thresholdScore;
          const dateLabel = new Date(sim.completedAt).toLocaleDateString('es-CO', {
            day: '2-digit',
            month: 'short',
          });

          return (
            <g key={sim.id}>
              <circle
                cx={cx}
                cy={cy}
                r="5"
                fill={passed ? '#4EA87A' : '#D96B7D'}
                stroke="#FFFDFB"
                strokeWidth="2"
              />
              <text
                x={cx}
                y={cy - 10}
                textAnchor="middle"
                fontSize="10.5"
                fontWeight="600"
                fill="#232A3B"
                fontFamily="IBM Plex Mono, monospace"
              >
                {sim.score.toFixed(0)}
              </text>
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fontSize="10"
                fill="#6E778B"
                fontFamily="Plus Jakarta Sans, sans-serif"
              >
                #{idx + 1} ({dateLabel})
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};
