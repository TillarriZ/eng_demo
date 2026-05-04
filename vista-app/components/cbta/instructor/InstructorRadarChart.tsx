"use client";

import { useMemo } from "react";

export type RadarAxis = { label: string; shortLabel: string; compValue: number; obValue: number };

type Props = {
  axes: RadarAxis[];
  className?: string;
  /** Series labels (default: Competency vs OB). */
  seriesLabels?: { primary: string; secondary: string };
};

/** Normalizes to 0..1 using max of both series per axis for comparable shape. */
function normalizeAxes(axes: RadarAxis[]): { comp: number[]; ob: number[]; short: string[] } {
  const short = axes.map((a) => a.shortLabel);
  const maxPer = axes.map((a) => Math.max(a.compValue, a.obValue, 1));
  const comp = axes.map((a, i) => a.compValue / maxPer[i]);
  const ob = axes.map((a, i) => a.obValue / maxPer[i]);
  return { comp, ob, short };
}

function radarPoint(cx: number, cy: number, r: number, i: number, n: number) {
  const angle = -Math.PI / 2 + (2 * Math.PI * i) / n;
  return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) };
}

function pathFromValues(cx: number, cy: number, radius: number, values: number[], n: number) {
  if (n === 0) return "";
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const rr = radius * Math.min(1, Math.max(0, values[i]));
    const { x, y } = radarPoint(cx, cy, rr, i, n);
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return `M ${pts.join(" L ")} Z`;
}

export default function InstructorRadarChart({ axes, className = "", seriesLabels }: Props) {
  const primaryLabel = seriesLabels?.primary ?? "Competency";
  const secondaryLabel = seriesLabels?.secondary ?? "OB";
  const { comp, ob, short } = useMemo(() => normalizeAxes(axes), [axes]);
  const n = comp.length;
  const w = 336;
  const h = 304;
  const cx = w / 2;
  const cy = h / 2 + 6;
  const rMax = Math.min(w, h) * 0.38;

  const gridRings = [0.25, 0.5, 0.75, 1];
  const spokes =
    n > 0
      ? Array.from({ length: n }, (_, i) => {
          const p = radarPoint(cx, cy, rMax, i, n);
          return { x1: cx, y1: cy, x2: p.x, y2: p.y };
        })
      : [];

  const compPath = n ? pathFromValues(cx, cy, rMax, comp, n) : "";
  const obPath = n ? pathFromValues(cx, cy, rMax, ob, n) : "";

  const labelPos = (i: number) => radarPoint(cx, cy, rMax + 20, i, n);

  if (n === 0) {
    return (
      <div className={`px-4 py-8 text-center text-sm text-slate-500 bg-slate-50/80 ${className}`}>
        No analytics data available for this instructor yet.
      </div>
    );
  }

  return (
    <div className={className}>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(280px,340px)_1fr] lg:divide-x lg:divide-slate-200/90">
        <div className="flex flex-col items-center p-4 lg:p-5 bg-gradient-to-b from-white to-slate-50/50">
          <svg
            width={w}
            height={h}
            viewBox={`0 0 ${w} ${h}`}
            className="shrink-0 drop-shadow-sm"
            aria-label="Competency and OB radar"
          >
            {gridRings.map((t) => (
              <polygon
                key={t}
                fill="none"
                stroke={t === 1 ? "#cbd5e1" : "#e2e8f0"}
                strokeWidth={t === 1 ? 0.9 : 0.55}
                opacity={t === 1 ? 0.95 : 0.5}
                points={Array.from({ length: n }, (_, i) => {
                  const p = radarPoint(cx, cy, rMax * t, i, n);
                  return `${p.x},${p.y}`;
                }).join(" ")}
              />
            ))}
            {spokes.map((s, i) => (
              <line
                key={i}
                x1={s.x1}
                y1={s.y1}
                x2={s.x2}
                y2={s.y2}
                stroke="#e2e8f0"
                strokeWidth={0.55}
                opacity={0.85}
              />
            ))}
            {compPath ? (
              <path
                d={compPath}
                fill="rgb(34 197 94)"
                fillOpacity={0.16}
                stroke="rgb(21 128 61)"
                strokeWidth={2.25}
                strokeLinejoin="round"
              />
            ) : null}
            {obPath ? (
              <path
                d={obPath}
                fill="rgb(249 115 22)"
                fillOpacity={0.12}
                stroke="rgb(234 88 12)"
                strokeWidth={2.25}
                strokeLinejoin="round"
              />
            ) : null}
            {short.map((lbl, i) => {
              const p = labelPos(i);
              return (
                <text
                  key={lbl + i}
                  x={p.x}
                  y={p.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-slate-700 font-semibold"
                  style={{ fontSize: n >= 9 ? 8.5 : 9.5 }}
                >
                  {lbl}
                </text>
              );
            })}
          </svg>
          <div className="mt-3 w-full max-w-[300px] rounded-lg border border-slate-200/90 bg-white/90 px-3 py-2.5 text-[10px] text-slate-600 shadow-sm space-y-2">
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 h-2 w-6 shrink-0 rounded-sm bg-gradient-to-r from-green-600 to-green-500" aria-hidden />
              <span className="leading-snug">
                <strong className="text-green-900">{primaryLabel}</strong> — competency rating rows on this axis, normalized
                to axis max on the chart.
              </span>
            </div>
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 h-2 w-6 shrink-0 rounded-sm bg-gradient-to-r from-orange-600 to-orange-400" aria-hidden />
              <span className="leading-snug">
                <strong className="text-orange-900">{secondaryLabel}</strong> — second axis series (sum of matrix OB rows).
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 lg:p-5 bg-slate-50/40">
          <div className="flex items-end justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-slate-900 uppercase tracking-wide">Axis counters</h3>
            <span className="text-[9px] text-slate-400 tabular-nums">radar data</span>
          </div>
          <div className="mx-auto max-w-lg rounded-lg border border-slate-200 bg-white shadow-sm overflow-hidden">
            <table className="w-full table-fixed border-collapse text-[10px] text-slate-700">
              <colgroup>
                <col className="w-[12%]" />
                <col className="w-[46%]" />
                <col className="w-[21%]" />
                <col className="w-[21%]" />
              </colgroup>
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/90 text-slate-600">
                  <th className="py-1.5 pl-2 pr-1 text-left font-semibold">Code</th>
                  <th className="py-1.5 px-1 text-left font-semibold">Competency</th>
                  <th className="py-1.5 px-1 text-right font-semibold tabular-nums text-green-900">{primaryLabel}</th>
                  <th className="py-1.5 pr-2 pl-1 text-right font-semibold tabular-nums text-orange-900">{secondaryLabel}</th>
                </tr>
              </thead>
              <tbody>
                {axes.map((a, idx) => (
                  <tr key={a.shortLabel} className={idx % 2 === 1 ? "bg-slate-50/90" : "bg-white"}>
                    <td className="py-1 pl-2 pr-1 font-mono font-semibold text-slate-800 border-t border-slate-100 align-top">
                      {a.shortLabel}
                    </td>
                    <td className="py-1 px-1 border-t border-slate-100 align-top leading-snug text-slate-700 line-clamp-3" title={a.label}>
                      {a.label}
                    </td>
                    <td className="py-1 px-1 text-right tabular-nums text-green-900 font-medium border-t border-slate-100 align-top">
                      {a.compValue}
                    </td>
                    <td className="py-1 pr-2 pl-1 text-right tabular-nums text-orange-900 font-medium border-t border-slate-100 align-top">
                      {a.obValue}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-slate-200 bg-slate-100/95 text-[10px] font-semibold text-slate-800">
                  <td className="py-1.5 pl-2 pr-1" colSpan={2}>
                    Σ
                  </td>
                  <td className="py-1.5 px-1 text-right tabular-nums text-green-900">
                    {axes.reduce((s, a) => s + a.compValue, 0)}
                  </td>
                  <td className="py-1.5 pr-2 pl-1 text-right tabular-nums text-orange-900">
                    {axes.reduce((s, a) => s + a.obValue, 0)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
          <p className="text-[10px] text-slate-500 mt-2 leading-relaxed max-w-lg mx-auto">
            Radar ray length = count / max({primaryLabel}, {secondaryLabel}, 1) on each axis. Table cells show the same
            integer counters that define radar shape.
          </p>
        </div>
      </div>
    </div>
  );
}
