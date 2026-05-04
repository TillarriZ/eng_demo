"use client";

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

export type DirectorCompetencyFrequencyDatum = {
  /** Short tick on the radar (competency code) */
  code: string;
  /** Raw count: competency rating rows in simulator (completed) reports */
  sim: number;
  /** Raw count: competency rating rows in line (completed) reports */
  line: number;
  /** Raw count: competency rating rows in all submitted reports */
  all: number;
};

type ChartRow = DirectorCompetencyFrequencyDatum & {
  simN: number;
  lineN: number;
  allN: number;
};

function normalizeRow(d: DirectorCompetencyFrequencyDatum, maxVal: number): ChartRow {
  const scale = maxVal > 0 ? 100 / maxVal : 0;
  return {
    ...d,
    simN: d.sim * scale,
    lineN: d.line * scale,
    allN: d.all * scale,
  };
}

function FrequencyTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: ChartRow }>;
  label?: string | number;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload as ChartRow | undefined;
  if (!row) return null;
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-sm">
      <div className="font-semibold text-slate-800 mb-1">{label != null ? String(label) : row.code}</div>
      <ul className="space-y-0.5 text-slate-600">
        <li>
          <span className="text-green-700">Simulator:</span> {row.sim}
        </li>
        <li>
          <span className="text-orange-600">Line:</span> {row.line}
        </li>
        <li>
          <span className="text-slate-600">All reports:</span> {row.all}
        </li>
      </ul>
    </div>
  );
}

export default function DirectorCompetencyFrequencyRadar({
  data,
}: {
  data: DirectorCompetencyFrequencyDatum[];
}) {
  if (data.length === 0) return null;

  const maxVal = Math.max(
    1,
    ...data.flatMap((d) => [d.sim, d.line, d.all]),
  );
  const chartData = data.map((d) => normalizeRow(d, maxVal));

  return (
    <div className="w-full">
      <div className="mx-auto w-full max-w-xl min-h-[280px] xl:max-w-2xl 2xl:max-w-3xl">
        <ResponsiveContainer width="100%" height={320}>
          <RadarChart cx="50%" cy="52%" outerRadius="78%" data={chartData}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="code" tick={{ fill: "#475569", fontSize: 10 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Simulator (rating frequency)"
              dataKey="simN"
              stroke="#16a34a"
              fill="#16a34a"
              fillOpacity={0.18}
              strokeWidth={2}
            />
            <Radar
              name="Line events (rating frequency)"
              dataKey="lineN"
              stroke="#ea580c"
              fill="#ea580c"
              fillOpacity={0.14}
              strokeWidth={2}
            />
            <Radar
              name="All reports (rating frequency)"
              dataKey="allN"
              stroke="#64748b"
              fill="#64748b"
              fillOpacity={0.12}
              strokeWidth={2}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Tooltip content={FrequencyTooltip} />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-slate-500 mt-3 max-w-3xl leading-relaxed">
        Axes represent competency codes. Three contours show how often competency-rating rows appear in simulator reports
        (green), line-event reports (orange), and all submitted reports (gray). Chart values are normalized to the global max
        across all series to compare distribution shape.
      </p>
    </div>
  );
}
