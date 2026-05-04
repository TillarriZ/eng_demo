"use client";

import { useMemo } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import Card, { CardBody } from "@/components/ui/Card";
import {
  DEMO_INDICATORS,
  DEMO_MATRIX,
  DEMO_REPORTS,
  DEMO_SESSIONS,
  IATA_CBTA_2025_INSTRUCTOR_ADDITIONAL_COMPETENCIES,
  SAFETY_MIN_REPORTS_FOR_TRENDS,
  sessionById,
} from "@/lib/cbta/data";
import type { CbtaIndicatorRef, CbtaSession, SessionReport } from "@/lib/cbta/types";

/** Platform palette: `globals.css` + Digital twin / Analytics (green family, orange accent, risk red). */
const PAL = {
  main: "#638e59",
  light: "#79a471",
  lighter: "#8db881",
  pale: "#b5d1ad",
  dark: "#3b692f",
  bright: "#95c740",
  teal: "#0d9488",
  orange: "#e4ba6a",
  yellow: "#ca8a04",
  red: "#dc2626",
  grid: "#e6e6e6",
  tick: "#64748b",
  tooltipBg: "#ffffff",
  tooltipBorder: "#e6e6e6",
  /** Radar: relative volume of ratings vs max competency (background layer). */
  radarVolumeFill: "#cbd5e1",
  radarVolumeStroke: "#94a3b8",
} as const;

const tooltipStyle = {
  fontSize: 12,
  borderRadius: 8,
  border: `1px solid ${PAL.tooltipBorder}`,
  boxShadow: "0 4px 12px rgba(15, 23, 42, 0.06)",
};

/** Competency code descriptions (IATA CBTA Manual 2025, Appendix A). */
const COMPETENCY_CODE_RU: Record<string, string> = {
  KNO: "Application of knowledge - aircraft systems, operating environment, and applicable requirements needed for safe flight.",
  PRO: "Application of procedures and compliance with regulations - SOPs, operating instructions, and mandatory requirements.",
  COM: "Communication - information exchange within the crew and with ATC, briefings, callouts, structured readback.",
  FPA: "Aeroplane flight path management, automation - FMS, AFDS modes, proper automation use and monitoring.",
  FPM: "Aeroplane flight path management, manual control - precision appropriate to the situation (including energy and profile).",
  LTW: "Leadership and teamwork - CRM, coordination of roles and tasks.",
  PSD: "Problem solving and decision making - selecting and validating options under threats and time pressure.",
  SAW: "Situation awareness and information management - flight picture, automation and environment monitoring.",
  WLM: "Workload management - prioritization, delegation, attention and time distribution.",
};

/** Additional instructor/evaluator competency descriptions (IATA CBTA Manual 2025). */
const INSTRUCTOR_COMPETENCY_CODE_RU: Record<string, string> = {
  PC: "Pilot competencies - instructor assessment uses the same nine pilot competency codes (Appendix A).",
  MLE: "Management of the learning environment.",
  INS: "Instruction.",
  ITT: "Interaction with the trainees.",
  AAE: "Assessment and evaluation.",
};

/** OB/IOB heatmap grid: max column index (IBO 3.12 -> 12 slots). */
const OB_IOB_GRID_COLS = 12;

/** LOW share bar: calm green → platform orange → risk red. */
function obBarColor(pctLow: number): string {
  const t = Math.min(1, Math.max(0, pctLow / 45));
  const t2 = t * t;
  const from = { r: 0x8d, g: 0xb8, b: 0x81 };
  const mid = { r: 0xe4, g: 0xba, b: 0x6a };
  const to = { r: 0xdc, g: 0x26, b: 0x26 };
  const a = { r: from.r + (mid.r - from.r) * t, g: from.g + (mid.g - from.g) * t, b: from.b + (mid.b - from.b) * t };
  const b = { r: mid.r + (to.r - mid.r) * t2, g: mid.g + (to.g - mid.g) * t2, b: mid.b + (to.b - mid.b) * t2 };
  return `rgb(${Math.round(a.r + (b.r - a.r) * 0.5)}, ${Math.round(a.g + (b.g - a.g) * 0.5)}, ${Math.round(a.b + (b.b - a.b) * 0.5)})`;
}

function heatColor(pct: number | null): string {
  if (pct == null) return "rgba(181, 209, 173, 0.25)";
  const t = Math.min(1, pct / 40);
  const t2 = t * t;
  const from = hexToRgb(PAL.pale);
  const mid = hexToRgb(PAL.orange);
  const to = hexToRgb(PAL.red);
  const a = {
    r: from.r + (mid.r - from.r) * t,
    g: from.g + (mid.g - from.g) * t,
    b: from.b + (mid.b - from.b) * t,
  };
  const out = {
    r: Math.round(a.r + (to.r - a.r) * t2),
    g: Math.round(a.g + (to.g - a.g) * t2),
    b: Math.round(a.b + (to.b - a.b) * t2),
  };
  return `rgb(${out.r},${out.g},${out.b})`;
}

function hexToRgb(hex: string) {
  const h = hex.replace("#", "");
  return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
}

function weekStartMondayUtc(iso: string): string {
  const d = new Date(iso);
  const day = d.getUTCDay();
  const diff = (day + 6) % 7;
  const mon = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - diff));
  return mon.toISOString().slice(0, 10);
}

function lowPctForObCode(reports: SessionReport[], obCode: string): number | null {
  let low = 0;
  let denom = 0;
  for (const r of reports) {
    for (const o of r.obRatings) {
      if (o.obCode !== obCode) continue;
      if (o.rating === "HIGH" || o.rating === "SATISFACTORY" || o.rating === "LOW") {
        denom += 1;
        if (o.rating === "LOW") low += 1;
      }
    }
  }
  return denom ? Math.round((low / denom) * 1000) / 10 : null;
}

type ObIobSlot =
  | { kind: "ob"; code: string; detailTitle: string; pctLow: number | null }
  | { kind: "iob"; code: string; detailTitle: string; pctLow: number | null; relatedObCode?: string }
  | { kind: "empty" };

type ObIobHeatRow = {
  competencyCode: string;
  competencyLabel: string;
  /** OB by competency (sorted by codes), then IOB; length is exactly `OB_IOB_GRID_COLS`. */
  slots: ObIobSlot[];
  rowKind: "pilot" | "instructor";
};

type ObIobHeatModel = { rows: ObIobHeatRow[]; maxCols: number };

/** For MLE/INS/ITT/AAE rows: 12 IBO slots as proxies via linked fleet OBs (LOW share from same reports). */
function obCodesForInstructorIboProxyRow(
  area: "MLE" | "INS" | "ITT" | "AAE",
  matrix: typeof DEMO_MATRIX
): string[] {
  const comps =
    area === "MLE"
      ? ["COM", "LTW", "WLM"]
      : area === "INS"
        ? ["KNO", "PRO", "FPA", "FPM"]
        : area === "ITT"
          ? ["COM", "LTW", "PSD"]
          : ["PSD", "SAW", "PRO", "KNO"];
  const list = matrix.observableBehaviors
    .filter((o) => comps.includes(o.competencyCode))
    .sort((a, b) => a.code.localeCompare(b.code))
    .map((o) => o.code);
  const base = list.length ? list : ["COM-01"];
  return Array.from({ length: OB_IOB_GRID_COLS }, (_, i) => base[i % base.length]);
}

function buildObIobFleetHeat(reports: SessionReport[], matrix: typeof DEMO_MATRIX, indicators: CbtaIndicatorRef[]): ObIobHeatModel {
  const compSet = new Set(matrix.competencies.map((c) => c.code));
  const indFiltered = indicators.filter((i) => compSet.has(i.competencyCode));

  const instructorLabel: Record<string, string> = {
    MLE: "Management of the learning environment",
    INS: "Instruction",
    ITT: "Interaction with the trainees",
    AAE: "Assessment and Evaluation",
  };

  const pilotRows: ObIobHeatRow[] = matrix.competencies.map((comp) => {
    const obs = matrix.observableBehaviors
      .filter((o) => o.competencyCode === comp.code)
      .sort((a, b) => a.code.localeCompare(b.code));
    const inds = indFiltered.filter((i) => i.competencyCode === comp.code).sort((a, b) => a.code.localeCompare(b.code));

    const merged: ObIobSlot[] = [];
    for (const o of obs) {
      merged.push({
        kind: "ob",
        code: o.code,
        detailTitle: `${o.code} — ${o.label}`,
        pctLow: lowPctForObCode(reports, o.code),
      });
    }
    for (const ind of inds) {
      const linked = ind.relatedObCode;
      const pctLow = linked ? lowPctForObCode(reports, linked) : null;
      merged.push({
        kind: "iob",
        code: ind.code,
        detailTitle: linked
          ? `${ind.code} - ${ind.label}\nLinked OB: ${linked} (${matrix.observableBehaviors.find((x) => x.code === linked)?.label ?? linked})`
          : `${ind.code} — ${ind.label}`,
        pctLow,
        relatedObCode: linked,
      });
    }
    while (merged.length < OB_IOB_GRID_COLS) merged.push({ kind: "empty" });
    if (merged.length > OB_IOB_GRID_COLS) merged.length = OB_IOB_GRID_COLS;

    return {
      competencyCode: comp.code,
      competencyLabel: comp.label,
      slots: merged,
      rowKind: "pilot",
    };
  });

  const instructorRows: ObIobHeatRow[] = (["MLE", "INS", "ITT", "AAE"] as const).map((code) => {
    const obCodes = obCodesForInstructorIboProxyRow(code, matrix);
    const slots: ObIobSlot[] = obCodes.map((obc, slotIdx) => {
      const def = matrix.observableBehaviors.find((o) => o.code === obc);
      const pct = lowPctForObCode(reports, obc);
      return {
        kind: "iob" as const,
        code: `${code}-IBO~${slotIdx + 1}`,
        detailTitle: `${code} (IBO ${slotIdx + 1}) - OB proxy ${obc}${def ? `: ${def.label}` : ""}\nFleet LOW share for this OB in reports.`,
        pctLow: pct,
        relatedObCode: obc,
      };
    });
    return {
      competencyCode: code,
      competencyLabel: instructorLabel[code],
      slots,
      rowKind: "instructor" as const,
    };
  });

  return { rows: [...pilotRows, ...instructorRows], maxCols: OB_IOB_GRID_COLS };
}

function useSafetyModels() {
  return useMemo(() => {
    const reports = DEMO_REPORTS;
    const sessions = DEMO_SESSIONS;
    const matrix = DEMO_MATRIX;

    const reportCount = reports.length;
    const sim = sessions.filter((s) => s.type === "SIMULATOR" && s.status === "COMPLETED").length;
    const line = sessions.filter((s) => s.type !== "SIMULATOR" && s.status === "COMPLETED").length;
    const lineCheck = sessions.filter((s) => s.type === "LINE_CHECK" && s.status === "COMPLETED").length;
    const lineTrg = sessions.filter((s) => s.type === "LINE_TRAINING" && s.status === "COMPLETED").length;

    const obAgg = new Map<string, { n: number; low: number }>();
    for (const r of reports) {
      for (const o of r.obRatings) {
        const cur = obAgg.get(o.obCode) || { n: 0, low: 0 };
        cur.n += 1;
        if (o.rating === "LOW") cur.low += 1;
        obAgg.set(o.obCode, cur);
      }
    }
    const obBars = [...obAgg.entries()]
      .map(([code, v]) => {
        const fullLabel = matrix.observableBehaviors.find((o) => o.code === code)?.label ?? code;
        return {
          code,
          fullLabel,
          pctLow: v.n ? Math.round((v.low / v.n) * 1000) / 10 : 0,
          n: v.n,
        };
      })
      .filter((x) => x.n > 0)
      .sort((a, b) => b.pctLow - a.pctLow);

    const compCodes = matrix.competencies.map((c) => c.code);
    const compStack = compCodes.map((code) => {
      let high = 0;
      let sat = 0;
      let low = 0;
      for (const rep of reports) {
        for (const c of rep.competencyRatings) {
          if (c.competencyCode !== code) continue;
          if (c.rating === "HIGH") high += 1;
          else if (c.rating === "SATISFACTORY") sat += 1;
          else if (c.rating === "LOW") low += 1;
        }
      }
      return { code, high, sat, low, total: high + sat + low };
    });

    const weekMap = new Map<string, SessionReport[]>();
    for (const rep of reports) {
      const w = weekStartMondayUtc(rep.submittedAt);
      if (!weekMap.has(w)) weekMap.set(w, []);
      weekMap.get(w)!.push(rep);
    }
    const weekKeys = [...weekMap.keys()].sort();
    const weekly = weekKeys.map((wk) => ({
      week: wk.slice(5),
      reports: weekMap.get(wk)!.length,
      rollingObLowPct: null as number | null,
    }));

    const obLowInReports = (list: SessionReport[]) => {
      let obs = 0;
      let low = 0;
      for (const r of list) {
        for (const o of r.obRatings) {
          if (o.rating === "NOT_OBSERVED") continue;
          obs += 1;
          if (o.rating === "LOW") low += 1;
        }
      }
      return obs ? (low / obs) * 100 : null;
    };

    for (let i = 0; i < weekKeys.length; i++) {
      const windowKeys = weekKeys.slice(Math.max(0, i - 7), i + 1);
      const inWin: SessionReport[] = [];
      for (const k of windowKeys) inWin.push(...(weekMap.get(k) ?? []));
      weekly[i].rollingObLowPct = obLowInReports(inWin);
    }

    const sparkWeeks = weekKeys.slice(-12);
    const sparkData = sparkWeeks.map((wk) => ({
      w: wk.slice(5),
      n: weekMap.get(wk)!.length,
    }));

    const radarData = compCodes.map((code) => {
      let high = 0;
      let sat = 0;
      let low = 0;
      for (const rep of reports) {
        for (const c of rep.competencyRatings) {
          if (c.competencyCode !== code) continue;
          if (c.rating === "HIGH") high += 1;
          else if (c.rating === "SATISFACTORY") sat += 1;
          else if (c.rating === "LOW") low += 1;
        }
      }
      const total = high + sat + low;
      const pct = (n: number) => (total ? Math.round((n / total) * 1000) / 10 : 0);
      return { code, pctHigh: pct(high), pctSat: pct(sat), pctLow: pct(low), totalN: total };
    });
    const maxRatingCount = Math.max(0, ...radarData.map((r) => r.totalN));
    const radarDataWithVolume = radarData.map((r) => ({
      ...r,
      volumeScale: maxRatingCount > 0 ? Math.round((r.totalN / maxRatingCount) * 1000) / 10 : 0,
    }));

    const sessionTypeLabel = (t: CbtaSession["type"]) =>
      t === "SIMULATOR" ? "Simulator" : t === "LINE_CHECK" ? "Line check" : "Line training";

    type HeatCell = { type: CbtaSession["type"]; label: string; values: Record<string, number | null> };
    const heatRows: HeatCell[] = (["SIMULATOR", "LINE_CHECK", "LINE_TRAINING"] as const).map((type) => {
      const values: Record<string, number | null> = {};
      for (const code of compCodes) {
        let low = 0;
        let denom = 0;
        for (const rep of reports) {
          const sess = sessionById(rep.sessionId);
          if (!sess || sess.type !== type) continue;
          for (const c of rep.competencyRatings) {
            if (c.competencyCode !== code) continue;
            if (c.rating === "HIGH" || c.rating === "SATISFACTORY" || c.rating === "LOW") {
              denom += 1;
              if (c.rating === "LOW") low += 1;
            }
          }
        }
        values[code] = denom ? Math.round((low / denom) * 1000) / 10 : null;
      }
      return { type, label: sessionTypeLabel(type), values };
    });

    const obIobHeat = buildObIobFleetHeat(reports, matrix, DEMO_INDICATORS);

    return {
      reportCount,
      sim,
      line,
      lineCheck,
      lineTrg,
      obBars,
      compStack,
      weekly,
      sparkData,
      radarData: radarDataWithVolume,
      heatRows,
      compCodes,
      obIobHeat,
    };
  }, []);
}

type ObBarDatum = { code: string; fullLabel: string; pctLow: number; n: number };

function ObservableBehaviorTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{ payload: ObBarDatum }>;
}) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  return (
    <div
      className="rounded-lg px-3 py-2 text-xs text-slate-700 shadow-md max-w-[min(100vw-2rem,22rem)]"
      style={{ background: PAL.tooltipBg, border: `1px solid ${PAL.tooltipBorder}` }}
    >
      <p className="font-mono text-[10px] text-slate-500">{d.code}</p>
      <p className="font-medium text-slate-800 leading-snug mt-0.5">{d.fullLabel}</p>
      <p className="mt-1.5 text-slate-600">
        <span className="font-semibold tabular-nums text-slate-800">{d.pctLow}%</span> LOW share ·{" "}
        <span className="tabular-nums">{d.n}</span> observations
      </p>
    </div>
  );
}

function RadarFleetTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: Array<{
    name?: string;
    value?: number | string;
    dataKey?: string | number;
    payload?: {
      code?: string;
      totalN?: number;
    };
  }>;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0]?.payload;
  if (!row?.code) return null;
  const fmt = (v: number) => `${Math.round(v * 10) / 10}%`;
  return (
    <div
      className="rounded-lg px-3 py-2 text-xs text-slate-700 shadow-md max-w-[min(100vw-2rem,18rem)]"
      style={{ background: PAL.tooltipBg, border: `1px solid ${PAL.tooltipBorder}` }}
    >
      <p className="font-mono text-[10px] text-slate-500">{row.code}</p>
      <ul className="mt-1.5 space-y-1">
        {payload.map((p, i) => {
          const key = String(p.dataKey ?? "");
          const v = Number(p.value ?? 0);
          if (key === "volumeScale") {
            return (
              <li key={i} className="text-slate-600">
                <span className="text-slate-500">Volume (to max):</span>{" "}
                <span className="font-semibold tabular-nums text-slate-800">{fmt(v)}</span>
                <span className="text-slate-500"> · {row.totalN ?? 0} ratings</span>
              </li>
            );
          }
          if (key === "pctHigh") {
            return (
              <li key={i} className="text-slate-600">
                <span style={{ color: PAL.dark }}>HIGH:</span>{" "}
                <span className="font-semibold tabular-nums">{fmt(v)}</span>
              </li>
            );
          }
          if (key === "pctSat") {
            return (
              <li key={i} className="text-slate-600">
                <span style={{ color: PAL.orange }}>SAT:</span>{" "}
                <span className="font-semibold tabular-nums">{fmt(v)}</span>
              </li>
            );
          }
          if (key === "pctLow") {
            return (
              <li key={i} className="text-slate-600">
                <span style={{ color: PAL.red }}>LOW:</span>{" "}
                <span className="font-semibold tabular-nums">{fmt(v)}</span>
              </li>
            );
          }
          return null;
        })}
      </ul>
    </div>
  );
}

export default function FlightSafetyDashboard() {
  const m = useSafetyModels();
  const trendsReliable = m.reportCount >= SAFETY_MIN_REPORTS_FOR_TRENDS;
  const pieMix = [
    { name: "Simulator", value: m.sim, fill: PAL.main },
    { name: "Line check", value: m.lineCheck, fill: PAL.teal },
    { name: "Line training", value: m.lineTrg, fill: PAL.light },
  ].filter((x) => x.value > 0);

  return (
    <div className="space-y-8">
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 min-w-0">
        <Card className="border border-[var(--border)] shadow-sm">
          <CardBody className="space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div>
                <div className="text-2xl font-bold text-slate-800">{m.reportCount}</div>
                <div className="text-xs text-slate-500 mt-1">Submitted session reports (demo)</div>
              </div>
            </div>
            {m.sparkData.length > 0 && (
              <div className="h-14 w-full min-w-0 -mx-1">
                <ResponsiveContainer width="100%" height={56}>
                  <AreaChart data={m.sparkData} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="fsSpark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={PAL.main} stopOpacity={0.4} />
                        <stop offset="100%" stopColor={PAL.main} stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="n" stroke={PAL.dark} strokeWidth={1.5} fill="url(#fsSpark)" isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
            <p className="text-[10px] text-slate-400">Reports by week (last {m.sparkData.length} weeks, UTC)</p>
          </CardBody>
        </Card>
        <Card className="border border-[var(--border)] shadow-sm">
          <CardBody>
            <div className="text-2xl font-bold text-slate-800">{m.sim}</div>
            <div className="text-xs text-slate-500 mt-1">Completed simulator sessions</div>
          </CardBody>
        </Card>
        <Card className="border border-[var(--border)] shadow-sm">
          <CardBody>
            <div className="text-2xl font-bold text-slate-800">{m.line}</div>
            <div className="text-xs text-slate-500 mt-1">Completed line events (check + training)</div>
          </CardBody>
        </Card>
        <Card className="border border-[var(--border)] shadow-sm">
          <CardBody className="space-y-1">
            <h3 className="text-xs font-semibold text-slate-700">Completed session mix</h3>
            <div className="h-[120px] w-full min-h-[120px] min-w-0">
              {pieMix.length > 0 ? (
                <ResponsiveContainer width="100%" height={120}>
                  <PieChart>
                    <Pie data={pieMix} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={28} outerRadius={48} paddingAngle={2}>
                      {pieMix.map((e, i) => (
                        <Cell key={i} fill={e.fill} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(v) => [Number(v ?? 0), "sessions"]} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-xs text-slate-500">No completed sessions in the current demo window.</p>
              )}
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 min-w-0">
        <Card className="min-w-0 border border-[var(--border)] shadow-sm">
          <CardBody className="space-y-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-800">Observable behavior (OB) - LOW rating share</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Y axis shows OB code. Hover a bar to see full label and number of observations.
              </p>
            </div>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-white)]/80 p-2 sm:p-3">
              <div className="h-[320px] w-full min-w-0">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart
                    layout="vertical"
                    data={m.obBars}
                    margin={{ left: 4, right: 44, top: 10, bottom: 10 }}
                    barCategoryGap={10}
                    barGap={4}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke={PAL.grid} horizontal={false} />
                    <XAxis
                      type="number"
                      domain={[0, 100]}
                      tick={{ fontSize: 11, fill: PAL.tick }}
                      tickLine={{ stroke: PAL.grid }}
                      axisLine={{ stroke: PAL.grid }}
                      unit="%"
                    />
                    <YAxis
                      type="category"
                      dataKey="code"
                      width={52}
                      tick={{ fontSize: 11, fill: PAL.tick, fontFamily: "var(--font-geist-mono), ui-monospace, monospace" }}
                      tickLine={false}
                      axisLine={{ stroke: PAL.grid }}
                    />
                    <Tooltip content={<ObservableBehaviorTooltip />} cursor={{ fill: PAL.pale, fillOpacity: 0.35 }} />
                    <Bar dataKey="pctLow" radius={[0, 6, 6, 0]} isAnimationActive={false} maxBarSize={22}>
                      {m.obBars.map((row, i) => (
                        <Cell key={i} fill={obBarColor(row.pctLow)} stroke={PAL.grid} strokeWidth={0.5} />
                      ))}
                      <LabelList
                        dataKey="pctLow"
                        position="right"
                        formatter={(label) => `${Number(label ?? 0)}%`}
                        className="fill-slate-600"
                        style={{ fontSize: 11, fontWeight: 600 }}
                      />
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="min-w-0 border border-[var(--border)] shadow-sm">
          <CardBody className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-800">Competency ratings - fleet distribution</h2>
            <p className="text-xs text-slate-500">Totals across all competency rows in reports.</p>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-white)]/80 p-2 sm:p-3">
              <div className="h-[320px] w-full min-w-0">
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={m.compStack} margin={{ left: 4, right: 8, top: 8, bottom: 28 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={PAL.grid} vertical={false} />
                    <XAxis dataKey="code" tick={{ fontSize: 11, fill: PAL.tick }} tickLine={{ stroke: PAL.grid }} axisLine={{ stroke: PAL.grid }} />
                    <YAxis tick={{ fontSize: 11, fill: PAL.tick }} tickLine={{ stroke: PAL.grid }} axisLine={{ stroke: PAL.grid }} allowDecimals={false} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar dataKey="high" name="High" stackId="c" fill={PAL.dark} isAnimationActive={false} />
                    <Bar dataKey="sat" name="Satisfactory" stackId="c" fill={PAL.orange} isAnimationActive={false} />
                    <Bar dataKey="low" name="Low" stackId="c" fill={PAL.red} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <Card className="min-w-0 border border-[var(--border)] shadow-sm">
        <CardBody className="space-y-2">
          <h2 className="text-sm font-semibold text-slate-800">Reporting volume and rolling OB LOW share</h2>
          <p className="text-xs text-slate-500">
            Bars: submitted reports by UTC week (Monday-based week). Line: OB LOW share over the last 8 weeks
            (leading indicator in SPI style).
            {!trendsReliable && (
              <span className="text-[var(--risk-yellow)]">
                {" "}
                Sample is below {SAFETY_MIN_REPORTS_FOR_TRENDS} reports.
              </span>
            )}
          </p>
          <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-white)]/80 p-2 sm:p-3">
            <div className="h-[280px] w-full min-w-0">
              <ResponsiveContainer width="100%" height={280}>
                <ComposedChart data={m.weekly} margin={{ left: 4, right: 12, top: 8, bottom: 4 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={PAL.grid} />
                  <XAxis dataKey="week" tick={{ fontSize: 10, fill: PAL.tick }} tickLine={{ stroke: PAL.grid }} axisLine={{ stroke: PAL.grid }} />
                  <YAxis yAxisId="left" tick={{ fontSize: 11, fill: PAL.tick }} tickLine={{ stroke: PAL.grid }} axisLine={{ stroke: PAL.grid }} allowDecimals={false} />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    tick={{ fontSize: 11, fill: PAL.tick }}
                    tickLine={{ stroke: PAL.grid }}
                    axisLine={{ stroke: PAL.grid }}
                    domain={[0, "auto"]}
                    unit="%"
                  />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Bar yAxisId="left" dataKey="reports" name="Reports / week" fill={PAL.light} radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="rollingObLowPct"
                    name="Rolling 8 weeks, % OB LOW"
                    stroke={PAL.yellow}
                    strokeWidth={2}
                    dot={false}
                    connectNulls
                    isAnimationActive={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4 min-w-0">
        <Card className="min-w-0 border border-[var(--border)] shadow-sm">
          <CardBody className="space-y-2">
            <h2 className="text-sm font-semibold text-slate-800">Fleet competency profile (radar)</h2>
            <p className="text-xs text-slate-500">
              For each competency, the chart shows the shares of <span className="whitespace-nowrap">HIGH</span>,{" "}
              <span className="whitespace-nowrap">SAT</span>, and <span className="whitespace-nowrap">LOW</span> across all ratings
              in this sample. Radius scale is 0-100%; on each competency axis these three shares sum to 100% (rounding applied).
              The light gray contour shows relative rating volume: the competency with maximum ratings reaches the outer edge,
              and other axes reveal where data volume is lower.
            </p>
            <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-white)]/80 p-2 sm:p-3">
              <div className="mx-auto w-full max-w-xl min-h-[300px] min-w-0">
                <ResponsiveContainer width="100%" height={300}>
                  <RadarChart cx="50%" cy="52%" outerRadius="78%" data={m.radarData}>
                    <PolarGrid stroke={PAL.grid} />
                    <PolarAngleAxis
                      dataKey="code"
                      tick={{
                        fill: PAL.tick,
                        fontSize: 11,
                        fontFamily: "var(--font-geist-mono), ui-monospace, monospace",
                      }}
                    />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                    <Radar
                      name="Rating volume (to max)"
                      dataKey="volumeScale"
                      stroke={PAL.radarVolumeStroke}
                      fill={PAL.radarVolumeFill}
                      fillOpacity={0.38}
                      strokeWidth={1.5}
                      isAnimationActive={false}
                    />
                    <Radar name="HIGH" dataKey="pctHigh" stroke={PAL.dark} fill={PAL.dark} fillOpacity={0.18} strokeWidth={2} />
                    <Radar name="SAT" dataKey="pctSat" stroke={PAL.orange} fill={PAL.orange} fillOpacity={0.14} strokeWidth={2} />
                    <Radar name="LOW" dataKey="pctLow" stroke={PAL.red} fill={PAL.red} fillOpacity={0.12} strokeWidth={2} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Tooltip content={<RadarFleetTooltip />} />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </CardBody>
        </Card>

        <Card className="min-w-0 border border-[var(--border)] shadow-sm">
          <CardBody className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-800">Session type x competency - % LOW</h2>
            <p className="text-xs text-slate-500">
              Cell color: light green (lower risk) to orange to red by LOW share.
            </p>
            <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-white)]/80">
              <table className="w-full min-w-[560px] text-xs border-collapse">
                <thead>
                  <tr className="bg-[var(--accent-light)]/50">
                    <th className="text-left font-medium text-slate-600 p-2 border-b border-[var(--border)] align-bottom">
                      Session type
                    </th>
                    {m.compCodes.map((c) => {
                      const def = DEMO_MATRIX.competencies.find((x) => x.code === c);
                      return (
                        <th
                          key={c}
                          className="align-bottom border-b border-[var(--border)] p-1 text-center min-w-[3.25rem] max-w-[8.5rem]"
                        >
                          <details className="text-center [&_summary::-webkit-details-marker]:hidden">
                            <summary className="cursor-pointer list-none font-mono font-medium text-slate-600 py-1 select-none hover:text-slate-800">
                              {c}
                            </summary>
                            {def && (
                              <div className="text-left font-sans font-normal text-[10px] text-slate-500 leading-tight px-0.5 pb-1">
                                ({def.label})
                              </div>
                            )}
                          </details>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody>
                  {m.heatRows.map((row) => (
                    <tr key={row.type}>
                      <td className="text-slate-700 p-2 border-b border-[var(--border)] whitespace-nowrap font-medium">{row.label}</td>
                      {m.compCodes.map((code) => {
                        const pct = row.values[code];
                        return (
                          <td
                            key={code}
                            className="p-1.5 border-b border-[var(--border)] text-center font-mono text-[11px] text-slate-800"
                            style={{ backgroundColor: heatColor(pct) }}
                          >
                            {pct == null ? "—" : `${pct}%`}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-1">
              <h3 className="text-xs font-semibold text-slate-800">OB and IOB - % LOW</h3>
              <p className="text-[11px] text-slate-500 leading-snug">
                Aggregate across all submitted reports (all session types). Rows show pilot competencies (codes only:{" "}
                {DEMO_MATRIX.competencies.map((c) => c.code).join(", ")}), followed by instructor competencies:{" "}
                <span className="font-mono text-slate-700">MLE, INS, ITT, AAE</span>. Columns 1...{m.obIobHeat.maxCols} are a
                unified grid based on max IBO 3.12; for pilot rows, all matrix OBs come first (numbering/wording per IATA
                Competency Assessment and Evaluation GM, Appendix A, PDF pages about 31-34), then IOB from demo indicators.
                If OB+IOB count is below twelve for a competency, tail cells show "-". This is expected, not a fleet data loss.
                For MLE/INS/ITT/AAE rows, all twelve IBO positions show LOW share proxied through linked OBs. Code descriptions
                are shown in the Competency codes block below.
              </p>
            </div>
            <div className="overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--bg-white)]/80">
              <table className="w-full min-w-[720px] text-[11px] border-collapse">
                <thead>
                  <tr className="bg-[var(--accent-light)]/50">
                    <th
                      rowSpan={2}
                      className="text-left font-medium text-slate-600 p-2 border-b border-[var(--border)] align-bottom min-w-[7rem]"
                    >
                      Competency
                    </th>
                    <th
                      colSpan={m.obIobHeat.maxCols}
                      className="text-center font-medium text-slate-600 p-1.5 border-b border-[var(--border)]"
                    >
                      OB/IOB number
                    </th>
                  </tr>
                  <tr className="bg-[var(--accent-light)]/40">
                    {Array.from({ length: m.obIobHeat.maxCols }, (_, i) => (
                      <th
                        key={`ob-iob-n-${i}`}
                        className="font-mono font-medium text-slate-600 p-1 border-b border-[var(--border)] text-center min-w-[3.25rem]"
                      >
                        {i + 1}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {m.obIobHeat.rows.map((row) => (
                    <tr key={row.competencyCode}>
                      <td className="text-slate-700 p-2 border-b border-[var(--border)] align-top">
                        <div className="font-mono font-semibold">{row.competencyCode}</div>
                      </td>
                      {row.slots.map((slot, idx) => {
                        if (slot.kind === "empty") {
                          const pos = idx + 1;
                          const emptyTitle =
                            row.rowKind === "pilot"
                              ? `Position ${pos}: ${row.competencyCode} has no OB/IOB at this index in the matrix (grid 1-${m.obIobHeat.maxCols}; fleet ratings are not lost).`
                              : `Position ${pos}: utility cell.`;
                          return (
                            <td
                              key={`slot-${row.competencyCode}-${idx}`}
                              className="p-1 border-b border-[var(--border)] text-center text-slate-300 bg-slate-50/60"
                              title={emptyTitle}
                            >
                              —
                            </td>
                          );
                        }
                        const pct = slot.pctLow;
                        return (
                          <td
                            key={`${slot.kind}-${slot.code}`}
                            className="p-1 border-b border-[var(--border)] text-center font-mono text-[11px] text-slate-800"
                            style={{ backgroundColor: heatColor(pct) }}
                            title={slot.detailTitle.replace(/\n/g, " — ")}
                          >
                            {pct == null ? "—" : `${pct}%`}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-[10px] text-slate-500 leading-snug">
              Cell colors follow the same scale above: light green (lower LOW share) to orange to red. Uncolored "-" means no
              OB/IOB exists at this column index for that competency in the matrix (tail of grid 1-12). For pilot IOB rows,
              individual indicator ratings are not stored in reports, so LOW share is shown via the linked OB (`relatedObCode`).
              For MLE/INS/ITT/AAE rows, LOW share is based on selected OB proxies for IBO positions.
            </p>

            <div className="rounded-lg border border-[var(--border)] bg-slate-50/70 px-3 py-2.5 space-y-3">
              <p className="text-[11px] font-semibold text-slate-700">Competency codes</p>

              <div>
                <p className="text-[10px] font-medium text-slate-600 mb-1.5">Code descriptions (pilot)</p>
                <div className="grid gap-2 text-[11px] text-slate-600 sm:grid-cols-2">
                  {DEMO_MATRIX.competencies.map((c) => (
                    <details
                      key={c.code}
                      className="min-w-0 rounded-md border border-slate-200/90 bg-white/70 px-2 py-1.5 open:shadow-sm open:border-slate-300/80"
                    >
                      <summary className="cursor-pointer list-none text-[11px] leading-snug text-slate-800 select-none [&::-webkit-details-marker]:hidden">
                        <span className="font-mono font-semibold">{c.code}</span>
                      </summary>
                      <p className="mt-1.5 border-t border-slate-100 pt-1.5 text-slate-600 leading-snug">
                        {COMPETENCY_CODE_RU[c.code] ?? c.label}
                      </p>
                    </details>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-medium text-slate-600 mb-1.5">Code descriptions (instructor)</p>
                <div className="grid gap-2 text-[11px] text-slate-600 sm:grid-cols-2">
                  {IATA_CBTA_2025_INSTRUCTOR_ADDITIONAL_COMPETENCIES.map((c) => (
                    <details
                      key={c.code}
                      className="min-w-0 rounded-md border border-slate-200/90 bg-white/70 px-2 py-1.5 open:shadow-sm open:border-slate-300/80"
                    >
                      <summary className="cursor-pointer list-none text-[11px] leading-snug text-slate-800 select-none [&::-webkit-details-marker]:hidden">
                        <span className="font-mono font-semibold">{c.code}</span>
                      </summary>
                      <p className="mt-1.5 border-t border-slate-100 pt-1.5 text-slate-600 leading-snug">
                        {INSTRUCTOR_COMPETENCY_CODE_RU[c.code] ?? c.label}
                      </p>
                    </details>
                  ))}
                </div>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
