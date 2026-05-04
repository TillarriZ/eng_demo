"use client";

import { useMemo } from "react";
import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import type { InstructorPersonalObIobPctDatum } from "@/lib/cbta/instructorPersonalObIobRadar";

type Props = {
  data: InstructorPersonalObIobPctDatum[];
  className?: string;
};

function TooltipContent({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: InstructorPersonalObIobPctDatum }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700 shadow-md">
      <p className="font-mono font-semibold text-slate-800">{d.code}</p>
      <p className="mt-1 tabular-nums">
        <span className="text-green-800">OB % LOW:</span> {d.pctObLow}%
      </p>
      <p className="tabular-nums">
        <span className="text-orange-800">IOB % LOW:</span> {d.pctIobLow}%
      </p>
    </div>
  );
}

export default function InstructorPersonalObIobPctRadar({ data, className = "" }: Props) {
  const hasData = useMemo(() => data.some((d) => d.pctObLow > 0 || d.pctIobLow > 0), [data]);

  if (!data.length) {
    return <p className={`text-sm text-slate-500 px-4 py-6 ${className}`}>No radar data available.</p>;
  }

  return (
    <div className={`w-full min-w-0 ${className}`}>
      {!hasData && (
        <p className="text-[11px] text-slate-500 px-4 mb-2">
          Your submitted reports currently contain no OB marks rated LOW; axes show 0% (data will appear as reports are added).
        </p>
      )}
      <div className="grid gap-5 px-3 pb-3 pt-1 lg:grid-cols-[minmax(420px,1fr)_340px] lg:items-start">
        <div className="w-full min-h-[min(360px,56vw)] min-w-0 lg:justify-self-start">
          <ResponsiveContainer width="100%" height={320}>
            <RadarChart cx="50%" cy="52%" outerRadius="70%" data={data}>
              <PolarGrid stroke="#e2e8f0" />
              <PolarAngleAxis
                dataKey="code"
                tick={{ fontSize: 9, fill: "#64748b", fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}
              />
              <PolarRadiusAxis
                angle={32}
                domain={[0, 100]}
                tickCount={5}
                tick={{ fontSize: 9, fill: "#94a3b8" }}
                tickFormatter={(v) => `${v}%`}
              />
              <Radar
                name="OB % LOW"
                dataKey="pctObLow"
                stroke="#15803d"
                fill="#22c55e"
                fillOpacity={0.16}
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Radar
                name="IOB % LOW"
                dataKey="pctIobLow"
                stroke="#c2410c"
                fill="#f97316"
                fillOpacity={0.12}
                strokeWidth={2}
                isAnimationActive={false}
              />
              <Legend
                wrapperStyle={{ fontSize: 11, paddingTop: 6 }}
                formatter={(value) => <span className="text-slate-600">{value}</span>}
              />
              <Tooltip content={<TooltipContent />} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="border border-slate-200 rounded-lg p-3 bg-white">
          <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500 mb-2 text-center">
            Radar axis values
          </p>
          <table className="w-full table-fixed border-collapse text-[11px] text-slate-700">
            <colgroup>
              <col className="w-[28%]" />
              <col className="w-[36%]" />
              <col className="w-[36%]" />
            </colgroup>
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-1 pr-1 text-left font-semibold">Axis</th>
                <th className="py-1 px-0.5 text-right font-semibold tabular-nums text-green-900">OB</th>
                <th className="py-1 pl-0.5 text-right font-semibold tabular-nums text-orange-900">IOB</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row, idx) => (
                <tr key={row.code} className={idx % 2 === 1 ? "bg-slate-50/90" : ""}>
                  <td className="py-1 pr-1 font-mono text-[11px] font-medium text-slate-800 border-t border-slate-100">
                    {row.code}
                  </td>
                  <td className="py-1 px-0.5 text-right tabular-nums text-green-900 border-t border-slate-100">
                    {row.pctObLow}%
                  </td>
                  <td className="py-1 pl-0.5 text-right tabular-nums text-orange-900 border-t border-slate-100">
                    {row.pctIobLow}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="text-[10px] text-slate-500 mt-2 text-center leading-tight">
            OB / IOB columns show % LOW shares on the same axes as the chart.
          </p>
        </div>
      </div>
    </div>
  );
}
