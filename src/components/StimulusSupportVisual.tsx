import React, {useState} from 'react';
import {BarChart3, ImageOff, Table2} from 'lucide-react';
import type {QuestionChart, QuestionImage, QuestionStimulus, QuestionTable} from '../types/domain';

const PASTEL_SERIES_COLORS = ['#7CB9E8', '#A78BFA', '#74C69D', '#F2B279', '#7E8CE0', '#E88DA1'];

function formatChartValue(val: number, unit?: string): string {
  const formatted = Number.isInteger(val)
    ? val.toLocaleString('es-CO')
    : val.toLocaleString('es-CO', {minimumFractionDigits: 1, maximumFractionDigits: 2});
  return unit ? `${formatted}${unit === '%' ? '%' : ` ${unit}`}` : formatted;
}

const SupportImageBlock: React.FC<{image: QuestionImage; compact?: boolean}> = ({
  image,
  compact,
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <figure className="overflow-hidden rounded-lg border border-[#E6E0D8] bg-[#FAF7F2]">
      {hasError ? (
        <div
          className={`flex flex-col items-center justify-center gap-2 bg-[#F3EFE8] px-4 text-center text-xs text-slate-600 ${
            compact ? 'h-36' : 'h-48'
          }`}
        >
          <ImageOff className="h-6 w-6 text-[#8C95AA]" />
          <p className="font-medium text-[#232A3B]">
            {image.fallbackLabel || 'Contexto visual de apoyo pedagógico'}
          </p>
          <p className="max-w-md text-[11px] text-slate-500">{image.alt}</p>
        </div>
      ) : (
        <img
          src={image.src}
          alt={image.alt}
          referrerPolicy="no-referrer"
          onError={() => setHasError(true)}
          className={`w-full object-cover ${compact ? 'max-h-44' : 'max-h-56'}`}
        />
      )}
      {image.caption && (
        <figcaption className="border-t border-[#E6E0D8] bg-[#FFFDFB] px-3.5 py-2 text-[11px] text-slate-600">
          {image.caption}
        </figcaption>
      )}
    </figure>
  );
};

const SupportChartBlock: React.FC<{chart: QuestionChart; compact?: boolean}> = ({
  chart,
  compact,
}) => {
  const {type, title, subtitle, unit, labels, series} = chart;

  if (!labels.length || !series.length) return null;

  if (type === 'donut') {
    const firstSeries = series[0];
    const total = firstSeries.values.reduce((acc, v) => acc + Math.max(0, v), 0) || 1;
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    let cumulative = 0;

    return (
      <div className="rounded-lg border border-[#E6E0D8] bg-[#FAF7F2]/70 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="flex items-center gap-1.5 text-xs font-semibold text-[#232A3B]">
              <BarChart3 className="h-3.5 w-3.5 text-[#5D6FB3]" />
              <span>{title}</span>
            </p>
            {subtitle && <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>}
          </div>
        </div>

        <div className="mt-3 flex flex-col items-center gap-4 sm:flex-row">
          <svg
            viewBox="0 0 150 150"
            role="img"
            aria-label={title}
            className="h-36 w-36 shrink-0"
          >
            <circle
              cx="75"
              cy="75"
              r={radius}
              fill="none"
              stroke="#EAE4DB"
              strokeWidth="20"
            />
            {firstSeries.values.map((val, idx) => {
              const cleanVal = Math.max(0, val);
              const fraction = cleanVal / total;
              const dashLength = fraction * circumference;
              const dashOffset = -cumulative * circumference;
              cumulative += fraction;
              const color = PASTEL_SERIES_COLORS[idx % PASTEL_SERIES_COLORS.length];
              return (
                <circle
                  key={idx}
                  cx="75"
                  cy="75"
                  r={radius}
                  fill="none"
                  stroke={color}
                  strokeWidth="20"
                  strokeDasharray={`${dashLength} ${circumference}`}
                  strokeDashoffset={dashOffset}
                  transform="rotate(-90 75 75)"
                />
              );
            })}
            <text
              x="75"
              y="72"
              textAnchor="middle"
              className="fill-[#232A3B] font-mono text-[13px] font-semibold"
            >
              {formatChartValue(total, unit)}
            </text>
            <text
              x="75"
              y="87"
              textAnchor="middle"
              className="fill-slate-500 text-[9px]"
            >
              Total
            </text>
          </svg>

          <div className="w-full flex-1 space-y-2">
            {labels.map((lbl, idx) => {
              const val = firstSeries.values[idx] ?? 0;
              const pct = Math.round((val / total) * 1000) / 10;
              const color = PASTEL_SERIES_COLORS[idx % PASTEL_SERIES_COLORS.length];
              return (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2 rounded-md border border-[#EAE4DB] bg-[#FFFDFB] px-3 py-1.5 text-xs"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{backgroundColor: color}}
                    />
                    <span className="font-medium text-[#232A3B]">{lbl}</span>
                  </div>
                  <span className="font-mono font-semibold tabular-nums text-slate-700">
                    {formatChartValue(val, unit)} ({pct}%)
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  const allValues = series.flatMap((s) => s.values);
  const rawMax = Math.max(...allValues, 1);
  const maxVal = rawMax <= 100 && unit === '%' ? 100 : Math.ceil(rawMax * 1.15);
  const minVal = 0;

  const width = 560;
  const height = compact ? 185 : 210;
  const pad = {top: 24, right: 20, bottom: 38, left: 46};
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const yPos = (val: number) =>
    pad.top + plotH - ((val - minVal) / (maxVal - minVal || 1)) * plotH;

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round((minVal + t * (maxVal - minVal)) * 10) / 10);

  return (
    <div className="rounded-lg border border-[#E6E0D8] bg-[#FAF7F2]/70 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#232A3B]">
            <BarChart3 className="h-3.5 w-3.5 text-[#5D6FB3]" />
            <span>{title}</span>
          </p>
          {subtitle && <p className="mt-0.5 text-[11px] text-slate-500">{subtitle}</p>}
        </div>
        {(series.length > 1 || series[0]?.name) && (
          <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-600">
            {series.map((s, sIdx) => (
              <span key={sIdx} className="inline-flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-sm"
                  style={{
                    backgroundColor:
                      s.color || PASTEL_SERIES_COLORS[sIdx % PASTEL_SERIES_COLORS.length],
                  }}
                />
                <span>{s.name}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-2.5 overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={title}
          className="h-auto w-full min-w-[360px]"
        >
          {/* Gridlines */}
          {ticks.map((tick, idx) => {
            const y = yPos(tick);
            return (
              <g key={idx}>
                <line
                  x1={pad.left}
                  y1={y}
                  x2={width - pad.right}
                  y2={y}
                  stroke="#E8E2D9"
                  strokeDasharray={tick === 0 ? undefined : '3 3'}
                />
                <text
                  x={pad.left - 8}
                  y={y + 3}
                  textAnchor="end"
                  className="fill-slate-500 font-mono text-[10px]"
                >
                  {unit === '%' ? `${tick}%` : tick.toLocaleString('es-CO')}
                </text>
              </g>
            );
          })}

          {type === 'line' ? (
            <>
              {series.map((s, sIdx) => {
                const color =
                  s.color || PASTEL_SERIES_COLORS[sIdx % PASTEL_SERIES_COLORS.length];
                const stepX = labels.length > 1 ? plotW / (labels.length - 1) : plotW / 2;
                const pts = s.values.map((val, idx) => ({
                  x: labels.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2,
                  y: yPos(val),
                  val,
                }));
                const pathD = pts
                  .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
                  .join(' ');
                return (
                  <g key={sIdx}>
                    <path d={pathD} fill="none" stroke={color} strokeWidth="2.5" />
                    {pts.map((p, pIdx) => (
                      <g key={pIdx}>
                        <circle
                          cx={p.x}
                          cy={p.y}
                          r="4.5"
                          fill="#FFFDFB"
                          stroke={color}
                          strokeWidth="2.2"
                        />
                        <text
                          x={p.x}
                          y={p.y - 9}
                          textAnchor="middle"
                          className="fill-[#232A3B] font-mono text-[10px] font-semibold"
                        >
                          {formatChartValue(p.val, unit === '%' ? '%' : undefined)}
                        </text>
                      </g>
                    ))}
                  </g>
                );
              })}

              {labels.map((lbl, idx) => {
                const stepX = labels.length > 1 ? plotW / (labels.length - 1) : plotW / 2;
                const x = labels.length > 1 ? pad.left + idx * stepX : pad.left + plotW / 2;
                return (
                  <text
                    key={idx}
                    x={x}
                    y={height - 12}
                    textAnchor="middle"
                    className="fill-slate-600 text-[10px] font-medium"
                  >
                    {lbl}
                  </text>
                );
              })}
            </>
          ) : (
            // bar or grouped_bar
            labels.map((lbl, cIdx) => {
              const groupW = plotW / labels.length;
              const groupCenter = pad.left + cIdx * groupW + groupW / 2;
              const numSeries = series.length;
              const singleBarW = Math.min(40, (groupW * 0.68) / numSeries);
              const totalBarsW = singleBarW * numSeries + (numSeries - 1) * 4;
              const startX = groupCenter - totalBarsW / 2;

              return (
                <g key={cIdx}>
                  {series.map((s, sIdx) => {
                    const val = s.values[cIdx] ?? 0;
                    const x = startX + sIdx * (singleBarW + 4);
                    const y = yPos(val);
                    const barH = Math.max(2, yPos(0) - y);
                    const color =
                      series.length === 1 && !s.color
                        ? PASTEL_SERIES_COLORS[cIdx % PASTEL_SERIES_COLORS.length]
                        : s.color || PASTEL_SERIES_COLORS[sIdx % PASTEL_SERIES_COLORS.length];

                    return (
                      <g key={sIdx}>
                        <rect
                          x={x}
                          y={y}
                          width={singleBarW}
                          height={barH}
                          rx="4"
                          fill={color}
                          fillOpacity="0.9"
                        />
                        <text
                          x={x + singleBarW / 2}
                          y={y - 5}
                          textAnchor="middle"
                          className="fill-[#232A3B] font-mono text-[10px] font-semibold"
                        >
                          {formatChartValue(val, unit === '%' ? '%' : undefined)}
                        </text>
                      </g>
                    );
                  })}
                  <text
                    x={groupCenter}
                    y={height - 12}
                    textAnchor="middle"
                    className="fill-slate-600 text-[10px] font-medium"
                  >
                    {lbl}
                  </text>
                </g>
              );
            })
          )}
        </svg>
      </div>
    </div>
  );
};

const SupportTableBlock: React.FC<{table: QuestionTable}> = ({table}) => {
  return (
    <div>
      {table.caption && (
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Table2 className="h-3.5 w-3.5 text-[#5D6FB3]" />
          <span>{table.caption}</span>
        </p>
      )}
      <div className="overflow-x-auto rounded-lg border border-[#E6E0D8]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#E6E0D8] bg-[#F7F4EE] font-semibold text-slate-700">
            <tr>
              {table.headers.map((h, hIdx) => (
                <th key={hIdx} className="px-3.5 py-2.5">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE7DE] bg-[#FFFDFB]">
            {table.rows.map((row, rIdx) => (
              <tr key={rIdx} className="hover:bg-[#FAF7F2]">
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`px-3.5 py-2.5 ${
                      cIdx === 0
                        ? 'font-medium text-[#232A3B]'
                        : 'font-mono tabular-nums text-slate-700'
                    }`}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

interface StimulusSupportVisualProps {
  stimulus: QuestionStimulus;
  compact?: boolean;
}

export const StimulusSupportVisual: React.FC<StimulusSupportVisualProps> = ({
  stimulus,
  compact = false,
}) => {
  const hasAny = Boolean(stimulus.image || stimulus.chart || stimulus.table);
  if (!hasAny) return null;

  return (
    <div className="mt-5 space-y-4">
      {stimulus.image && <SupportImageBlock image={stimulus.image} compact={compact} />}
      {stimulus.chart && <SupportChartBlock chart={stimulus.chart} compact={compact} />}
      {stimulus.table && <SupportTableBlock table={stimulus.table} />}
    </div>
  );
};
