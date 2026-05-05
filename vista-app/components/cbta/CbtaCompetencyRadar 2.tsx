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

export type RadarDatum = {
  code: string;
  /** CBTA competency development (from observation ratings), 0–100 */
  green: number;
  /** Strain / difficulty signal (SAT & LOW frequency), 0–100 */
  red: number;
};

export default function CbtaCompetencyRadar({ data }: { data: RadarDatum[] }) {
  if (data.length === 0) return null;

  return (
    <div className="w-full">
      {/* Cap width on ultra-wide viewports so the chart stays balanced; still fluid below xl */}
      <div className="mx-auto w-full max-w-xl min-h-[280px] xl:max-w-2xl 2xl:max-w-3xl">
        <ResponsiveContainer width="100%" height={320}>
          <RadarChart cx="50%" cy="52%" outerRadius="78%" data={data}>
            <PolarGrid stroke="#e2e8f0" />
            <PolarAngleAxis dataKey="code" tick={{ fill: "#475569", fontSize: 11 }} />
            <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
            <Radar
              name="Развитие по CBTA (тренд оценок)"
              dataKey="green"
              stroke="#16a34a"
              fill="#16a34a"
              fillOpacity={0.22}
              strokeWidth={2}
            />
            <Radar
              name="Зона напряжения (наблюдения SAT / LOW)"
              dataKey="red"
              stroke="#dc2626"
              fill="#dc2626"
              fillOpacity={0.12}
              strokeWidth={2}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Tooltip
              contentStyle={{ fontSize: 12 }}
              formatter={(value, name) => [`${Math.round(Number(value ?? 0))}`, String(name)]}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
      <p className="text-xs text-slate-500 mt-3 max-w-3xl leading-relaxed">
        Зеленый контур: нормированное среднее по оценкам HIGH / SATISFACTORY / LOW. Красный контур: выше там, где в
        выбранном периоде чаще встречались SATISFACTORY или LOW (демо-аналитика).
      </p>
    </div>
  );
}
