"use client";

import { useState } from "react";
import Link from "next/link";
import Button from "@/components/ui/Button";

const RADAR_LABELS = [
  "Inattention",
  "Knowledge gap",
  "Resource shortage",
  "Stress",
  "Crew coordination gap",
  "Overconfidence",
  "Habit/automation bias",
  "Situational underestimation",
  "External pressure",
  "Fatigue",
  "Miscommunication",
  "Physiological factors",
];

// Values 0-10 across 12 dimensions: red up to 4, orange up to 6, blue up to 8
const radarRed = [2, 1, 3, 2, 1, 3, 2, 2, 1, 3, 2, 2];
const radarOrange = [4, 5, 3, 4, 5, 4, 5, 4, 3, 5, 4, 5];
const radarBlue = [6, 7, 5, 6, 7, 6, 7, 6, 5, 7, 6, 7];

// 7 years 4 months trend: high -> decline -> recovery -> plateau -> decline
const trendYears = [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025];
const trendValues = [7.5, 6.5, 6, 7, 7, 7, 6.5, 5.5];

// Training: success rates by programs, certification, approvals
const trainingData = [
  { label: "B-777 Type", value: 98 },
  { label: "CRM", value: 100 },
  { label: "MCC", value: 95 },
  { label: "ATPL Certification", value: 92 },
  { label: "Class 1 Medical", value: 100 },
  { label: "ICAO English 4", value: 88 },
  { label: "IFR Approval", value: 94 },
  { label: "Dangerous Goods", value: 96 },
];

// B-777 first officer operating phases
type AudioPeriod =
  | "Briefing"
  | "Cockpit preparation"
  | "Takeoff"
  | "Climb"
  | "Landing"
  | "End-of-flight / checklist"
  | "Debriefing"
  | "Simulator"
  | "Training session";

export type AudioAnomalyDetails = {
  deviationType: "Sentence structure" | "Intonation" | "Speech rate";
  period: AudioPeriod;
  hypotheses: string[];
  comparisonData: string[];
  recommendations: string[];
};

// Details for each anomaly (index = grid position)
const audioAnomalyDetails: Record<number, AudioAnomalyDetails> = {
  3: {
    deviationType: "Intonation",
    period: "Cockpit preparation",
    hypotheses: [
      "Previous duty was a night flight (arrival 03:45), with only 4.5 hours of sleep.",
      "Lower voice energy and monotone delivery suggest fatigue impact.",
      "Psychometric fatigue score: 6.2/10 (above norm).",
    ],
    comparisonData: [
      "Baseline recording from the same phase two weeks earlier was normal.",
      "Compared with the standard pattern after sufficient rest (>7h sleep).",
      "Recent workload before approval: 12 flights in 14 days.",
    ],
    recommendations: [
      "Increase turnaround rest after night sectors.",
      "Use a short pre-cockpit checklist to restore focus.",
      "If repeated, schedule a fatigue and sleep-regimen consultation.",
    ],
  },
  8: {
    deviationType: "Sentence structure",
    period: "Climb",
    hypotheses: [
      "Short gap between flights (8h) likely caused incomplete recovery.",
      "Fragmented speech with omitted standard phrase elements.",
      "Pattern aligns with prior workload: 3 consecutive night flights.",
    ],
    comparisonData: [
      "Psychometric attention score: 5.8/10.",
      "CRM read-back protocol comparison shows non-standard phrasing.",
      "Planning data confirms an 8-hour break between DHD and next flight.",
    ],
    recommendations: [
      "Reinforce adequate between-flight rest (minimum 12h for night duty).",
      "Repeat CRM communication module for critical flight phases.",
      "Consider rotation when cumulative fatigue is high.",
    ],
  },
  13: {
    deviationType: "Intonation",
    period: "Landing",
    hypotheses: [
      "Medical check completed before session (possible stress trigger).",
      "Increased vocal tension and more frequent pauses.",
      "Timing coincided with approval expiry and renewal process.",
    ],
    comparisonData: [
      "Landing recordings from stable periods are normal.",
      "Approval workload included check preparation and medical review.",
      "Psychometric stress level one week before session: 5.5/10.",
    ],
    recommendations: [
      "Avoid assigning critical phases immediately after medical checks.",
      "Run a short captain briefing when stress factors are known.",
      "If needed, review stress-management techniques with a psychologist.",
    ],
  },
  20: {
    deviationType: "Sentence structure",
    period: "Takeoff",
    hypotheses: [
      "Compressed timeline between briefing and departure.",
      "Fragmented callouts during takeoff checklist execution.",
      "Radar metric for situational underestimation: 4.2/10.",
    ],
    comparisonData: [
      "Reference takeoff recordings show phrase-structure deviation.",
      "Rest break between flights: 10h (following a night sector).",
      "Psychometric attention score: 6.1/10.",
    ],
    recommendations: [
      "Add schedule buffer between briefing and departure after night sectors.",
      "Repeat takeoff checklist procedures with emphasis on clear callouts.",
      "If repeated, conduct a focused review with an instructor.",
    ],
  },
  21: {
    deviationType: "Speech rate",
    period: "Climb",
    hypotheses: [
      "Speech tempo accelerated (~180 wpm vs 120-140 norm), likely due to increased workload during climb.",
      "Short prior rest (9h break, 5h sleep) indicates fatigue-linked compensatory haste.",
      "Psychometric stress score: 5.4/10; approval workload was 4 checks in 2 months.",
    ],
    comparisonData: [
      "Compared with climb-phase reference speech rate (120-140 wpm), exceeds norm by 28%.",
      "Baseline recording from same phase with proper rest is normal.",
      "Medical exam 3 days before session had no findings; possible adaptation factor.",
    ],
    recommendations: [
      "Train conscious speech pacing in critical phases (climb/approach), with a 'slow down speech' briefing cue.",
      "Increase between-flight rest under cumulative load and after medical checks.",
      "If repeated, review with an instructor and consider self-regulation coaching.",
    ],
  },
  26: {
    deviationType: "Intonation",
    period: "Briefing",
    hypotheses: [
      "Early departure (06:15) may indicate insufficient sleep.",
      "Reduced vocal energy at briefing start.",
      "Clear contrast versus daytime briefing recordings.",
    ],
    comparisonData: [
      "Briefing recording for a 14:00 departure is normal.",
      "Actual sleep: 5.5h (from app data).",
      "Psychometric fatigue score: 5.9/10.",
    ],
    recommendations: [
      "Recommend earlier sleep before early departures.",
      "Use a short communication warm-up before briefing.",
      "If systematic, assess the sleep regimen in detail.",
    ],
  },
  32: {
    deviationType: "Sentence structure",
    period: "End-of-flight / checklist",
    hypotheses: [
      "Third sector of the day indicates cumulative fatigue.",
      "Omissions in standard post-landing checklist phrases.",
      "Likely linked to long duty length: 11h 40m.",
    ],
    comparisonData: [
      "First sector on same day was within normal pattern.",
      "Workload data: 3 sectors with 2 intermediate landings.",
      "Psychometric fatigue score: 6.5/10.",
    ],
    recommendations: [
      "Increase cross-check discipline on multi-sector duty days.",
      "Use written checklist support to minimize omissions.",
      "Account for cumulative load during end-of-shift planning.",
    ],
  },
  33: {
    deviationType: "Sentence structure",
    period: "Landing",
    hypotheses: [
      "Second sector with short turnaround (55 min) likely reduced focus recovery.",
      "Approach report had inaccuracies and one checklist omission.",
      "Psychometric attention score: 5.6/10.",
    ],
    comparisonData: [
      "Reference approach callout sequence shows deviation.",
      "Planning data: 2 flights that day with a 55-minute break.",
      "Medical exam one week earlier showed no remarks.",
    ],
    recommendations: [
      "Increase minimum sector turnaround on multi-flight shifts.",
      "Repeat approach callout procedures with memory checklist drills.",
      "If repeated, debrief with captain on mutual control in critical phases.",
    ],
  },
  35: {
    deviationType: "Intonation",
    period: "Debriefing",
    hypotheses: [
      "End of a 3-sector duty day suggests evening fatigue accumulation.",
      "Reduced voice modulation and flatter intonation in debrief discussion.",
      "Break between second and third sector was only 1h 20m (compressed schedule).",
    ],
    comparisonData: [
      "Debriefs after 1-2 sectors are normally stable.",
      "Duty duration: 10h 50m, arrival at 22:35.",
      "Psychometric fatigue at end of day: 6.3/10.",
    ],
    recommendations: [
      "Consider multi-sector load when planning debrief quality.",
      "Use a short structured checklist for late-evening debriefs.",
      "If repeated, revisit sector allocation within the duty day.",
    ],
  },
  40: {
    deviationType: "Intonation",
    period: "Training session",
    hypotheses: [
      "New CRM module practice phase, still adapting to content.",
      "Cautious phrasing and uncertain intonation pattern.",
      "First session as trainee in this role.",
    ],
    comparisonData: [
      "Compared with experienced instructor recordings, this matches a novice pattern.",
      "Trainer assessment: 'presentation practice required.'",
      "Psychometric stress level: 5.2/10 (new role adaptation).",
    ],
    recommendations: [
      "Add extra sessions on presentation and briefing facilitation.",
      "Pair with an experienced instructor during training blocks.",
      "Collect structured feedback after each session to build experience.",
    ],
  },
};

// Audio recording status: normal (true) / anomaly (false) by session
const audioSessions = [
  true, true, true, false, true, true, true, true, false, true, true, true,
  true, false, true, true, true, true, true, true, false, false, true, true,
  true, true, false, true, true, true, true, true, true, false, true, false,
  true, true, true, true, false, true, true, true, true, true, true, true,
];

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}

function radarPath(values: number[], cx: number, cy: number, maxR: number, scale: number) {
  return values
    .map((v, i) => {
      const angle = (i * 360) / 12;
      const r = (v / scale) * maxR;
      return polarToXY(cx, cy, r, angle);
    })
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(2)} ${p.y.toFixed(2)}`)
    .join(" ") + " Z";
}

export function RadarChart() {
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 56;
  const scale = 10;

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[400px] mx-auto" style={{ minWidth: 320 }}>
        {/* Grid: 5 rings (0, 2, 4, 6, 8, 10) */}
        {[0, 2, 4, 6, 8, 10].map((v) => {
          const r = (v / scale) * maxR;
          return (
            <circle
              key={v}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke="var(--border)"
              strokeWidth="0.5"
            />
          );
        })}
        {/* 12 axes */}
        {RADAR_LABELS.map((_, i) => {
          const angle = (i * 360) / 12;
          const end = polarToXY(cx, cy, maxR, angle);
          return (
            <line
              key={i}
              x1={cx}
              y1={cy}
              x2={end.x}
              y2={end.y}
              stroke="var(--border)"
              strokeWidth="0.5"
            />
          );
        })}
        {/* Axis labels */}
        {RADAR_LABELS.map((label, i) => {
          const angle = (i * 360) / 12;
          const r = maxR + 28;
          const p = polarToXY(cx, cy, r, angle);
          return (
            <text
              key={i}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              className="fill-slate-600"
              style={{ fontSize: 10 }}
            >
              {label.length > 20 ? label.slice(0, 19) + "…" : label}
            </text>
          );
        })}
        {/* Three curves */}
        <path
          d={radarPath(radarRed, cx, cy, maxR, scale)}
          fill="none"
          stroke="#dc2626"
          strokeWidth="1.5"
          opacity={0.9}
        />
        <path
          d={radarPath(radarOrange, cx, cy, maxR, scale)}
          fill="none"
          stroke="var(--risk-orange)"
          strokeWidth="1.5"
          opacity={0.9}
        />
        <path
          d={radarPath(radarBlue, cx, cy, maxR, scale)}
          fill="none"
          stroke="#2563eb"
          strokeWidth="1.5"
          opacity={0.9}
        />
      </svg>
      <div className="flex flex-wrap justify-center gap-4 mt-2 text-xs">
        <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-red-600 rounded" /> Errors, violations, and severe deviations</span>
        <span className="flex items-center gap-1"><span className="w-3 h-0.5 rounded" style={{ background: "var(--risk-orange)" }} /> Day flights</span>
        <span className="flex items-center gap-1"><span className="w-3 h-0.5 bg-blue-600 rounded" /> Night flights</span>
      </div>
    </div>
  );
}

export function TrendChart() {
  const width = 400;
  const height = 200;
  const padding = { top: 16, right: 16, bottom: 28, left: 32 };
  const chartW = width - padding.left - padding.right;
  const chartH = height - padding.top - padding.bottom;
  const yMin = 0;
  const yMax = 10;
  const yOptimalMin = 4;
  const yOptimalMax = 8;

  const xScale = (i: number) => padding.left + (i / (trendYears.length - 1)) * chartW;
  const yScale = (v: number) => padding.top + chartH - ((v - yMin) / (yMax - yMin)) * chartH;

  const pathPoints = trendValues.map((v, i) => `${i === 0 ? "M" : "L"} ${xScale(i)} ${yScale(v)}`).join(" ");
  const zoneY1 = yScale(yOptimalMax);
  const zoneY2 = yScale(yOptimalMin);

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ minWidth: 300 }}>
        {/* Optimal threshold zone 4-8 */}
        <rect
          x={padding.left}
          y={zoneY1}
          width={chartW}
          height={zoneY2 - zoneY1}
          fill="var(--accent-light)"
          opacity={0.5}
        />
        {/* Horizontal grid lines */}
        {[0, 2, 4, 6, 8, 10].map((v) => (
          <line
            key={v}
            x1={padding.left}
            y1={yScale(v)}
            x2={padding.left + chartW}
            y2={yScale(v)}
            stroke="var(--border)"
            strokeWidth="0.5"
            strokeDasharray="4,2"
          />
        ))}
        {/* Y-axis labels */}
        {[0, 4, 8, 10].map((v) => (
          <text key={v} x={padding.left - 6} y={yScale(v)} textAnchor="end" dominantBaseline="middle" className="fill-slate-500 text-xs">{v}</text>
        ))}
        {/* X-axis labels (years) */}
        {trendYears.map((y, i) => (
          <text key={y} x={xScale(i)} y={height - 8} textAnchor="middle" className="fill-slate-500 text-xs">{y}</text>
        ))}
        {/* Trend line */}
        <path d={pathPoints} fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        {trendValues.map((v, i) => (
          <circle key={i} cx={xScale(i)} cy={yScale(v)} r="3" fill="var(--accent)" />
        ))}
        {/* Zone label */}
        <text x={padding.left + chartW - 4} y={zoneY1 + 10} textAnchor="end" className="fill-slate-500 text-[10px]">optimal 4-8</text>
      </svg>
    </div>
  );
}

/** Bar chart with separated value and label areas for readability */
export function TrainingBarChart() {
  const width = 400;
  const svgHeight = 200;
  const padding = { top: 44, right: 12, bottom: 16, left: 42 };
  const chartW = width - padding.left - padding.right;
  const chartH = svgHeight - padding.top - padding.bottom;
  const maxVal = 100;
  const barW = Math.min(28, (chartW / trainingData.length) * 0.85);
  const gap = (chartW - trainingData.length * barW) / (trainingData.length + 1);

  const yScale = (v: number) => padding.top + chartH - (v / maxVal) * chartH;

  return (
    <div className="overflow-x-auto max-w-[400px] mx-auto">
      <svg viewBox={`0 0 ${width} ${svgHeight}`} className="w-full" style={{ minWidth: 320 }}>
        {[0, 25, 50, 75, 100].map((v) => (
          <line key={v} x1={padding.left} y1={yScale(v)} x2={padding.left + chartW} y2={yScale(v)} stroke="var(--border)" strokeWidth="0.5" strokeDasharray="3,2" />
        ))}
        {[0, 50, 100].map((v) => (
          <text key={v} x={padding.left - 4} y={yScale(v)} textAnchor="end" dominantBaseline="middle" className="fill-slate-500" style={{ fontSize: 10 }}>{v}%</text>
        ))}
        {trainingData.map((d, i) => {
          const x = padding.left + gap + i * (barW + gap);
          const h = (d.value / maxVal) * chartH;
          const y = padding.top + chartH - h;
          const isGreen = d.value >= 90;
          const isOrange = d.value >= 70 && d.value < 90;
          return (
            <g key={d.label}>
              <rect x={x} y={y} width={barW} height={h} fill={isGreen ? "var(--accent)" : isOrange ? "var(--risk-orange)" : "#dc2626"} rx={2} />
              <text x={x + barW / 2} y={y - 6} textAnchor="middle" className="fill-slate-700 font-medium" style={{ fontSize: 10 }}>{d.value}%</text>
            </g>
          );
        })}
      </svg>
      <div className="flex justify-center gap-1 mt-2 px-0 flex-wrap">
        {trainingData.map((d) => (
          <span key={d.label} className="text-[9px] text-slate-600 text-center leading-tight" style={{ width: barW + gap, maxWidth: 52 }}>
            {d.label}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 mt-2 text-[10px] text-slate-600">
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[var(--accent)]" /> ≥90%</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[var(--risk-orange)]" /> 70–89%</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-red-600" /> &lt;70%</span>
      </div>
    </div>
  );
}

/** Modal with audio anomaly details */
function AudioAnomalyModal({
  details,
  sessionIndex,
  onClose,
}: {
  details: AudioAnomalyDetails;
  sessionIndex: number;
  onClose: () => void;
}) {
  const row = Math.floor(sessionIndex / 12) + 1;
  const col = (sessionIndex % 12) + 1;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-xl max-w-lg w-full mx-4 max-h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-slate-200 flex justify-between items-center">
          <h3 className="text-base font-semibold text-slate-800">
            Recording deviation - session {row}x{col}
          </h3>
          <Button variant="ghost" size="sm" onClick={onClose}>
            ×
          </Button>
        </div>
        <div className="p-4 overflow-y-auto sidebar-scroll space-y-4 text-sm">
          <div>
            <p className="font-medium text-slate-700 mb-0.5">Deviation Type</p>
            <p className="text-slate-600">{details.deviationType}</p>
          </div>
          <div>
            <p className="font-medium text-slate-700 mb-0.5">Operating Phase (B-777 First Officer)</p>
            <p className="text-slate-600">{details.period}</p>
          </div>
          <div>
            <p className="font-medium text-slate-700 mb-1">Hypotheses</p>
            <ul className="list-disc list-inside text-slate-600 space-y-0.5">
              {details.hypotheses.map((h, i) => (
                <li key={i}>{h}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-medium text-slate-700 mb-1">Data Comparison</p>
            <ul className="list-disc list-inside text-slate-600 space-y-0.5">
              {details.comparisonData.map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-medium text-slate-700 mb-1">Recommendations</p>
            <ul className="list-disc list-inside text-slate-600 space-y-0.5">
              {details.recommendations.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Audio map: clickable red cells reveal anomaly details */
export function AudioStateChart() {
  const [selectedAnomaly, setSelectedAnomaly] = useState<number | null>(null);
  const cellSize = 11;
  const cols = 12;
  const rows = Math.ceil(audioSessions.length / cols);
  const width = cols * cellSize + 44;
  const height = rows * cellSize + 28;

  return (
    <div className="overflow-x-auto max-w-[400px]">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ minWidth: 200 }}>
        {audioSessions.map((normal, i) => {
          const col = i % cols;
          const row = Math.floor(i / cols);
          const x = 36 + col * cellSize;
          const y = 10 + row * cellSize;
          const isAnomaly = !normal;
          const details = audioAnomalyDetails[i];
          const isClickable = isAnomaly && details;

          return (
            <g key={i}>
              <rect
                x={x}
                y={y}
                width={cellSize - 1}
                height={cellSize - 1}
                rx={1}
                fill={normal ? "var(--accent)" : "#dc2626"}
                stroke={normal ? "var(--green-dark)" : "#b91c1c"}
                strokeWidth="0.5"
                className={isClickable ? "cursor-pointer hover:opacity-90" : undefined}
                onClick={isClickable ? () => setSelectedAnomaly(i) : undefined}
              />
              {isClickable && (
                <title>Click to view anomaly details</title>
              )}
            </g>
          );
        })}
        <text x={3} y={height / 2} textAnchor="middle" dominantBaseline="middle" className="fill-slate-500" style={{ fontSize: 7 }} transform={`rotate(-90 3 ${height / 2})`}>
          Recordings
        </text>
        <text x={36 + (cols * cellSize) / 2} y={height - 4} textAnchor="middle" className="fill-slate-500" style={{ fontSize: 7 }}>
          Sessions - timeline
        </text>
      </svg>
      <div className="flex flex-wrap justify-center gap-2 mt-1 text-[10px] text-slate-600">
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-[var(--accent)]" /> Normal</span>
        <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-red-600" /> Anomalies - click for details</span>
      </div>
      {selectedAnomaly !== null && audioAnomalyDetails[selectedAnomaly] && (
        <AudioAnomalyModal
          details={audioAnomalyDetails[selectedAnomaly]}
          sessionIndex={selectedAnomaly}
          onClose={() => setSelectedAnomaly(null)}
        />
      )}
    </div>
  );
}

export function TrajectoryConclusion() {
  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-[var(--border)] bg-[var(--bg-white)] p-4 text-sm text-slate-700">
        <h4 className="font-semibold text-slate-800 mb-2">Conclusion</h4>
        <p className="mb-2">
          The incident-and-cause radar shows moderate values for errors and violations (red curve mostly in the 1-3 range).
          Day-flight (orange) and night-flight (blue) patterns are generally within expected limits; however, Fatigue and
          Physiological Factors are higher in night sessions, so stronger rest management is recommended.
        </p>
        <p className="mb-2">
          Training results remain strong across programs and approvals, with certification and medical checks completed.
          Audio review shows most sessions are normal, while isolated deviations should be reviewed with a psychologist or supervisor.
        </p>
        <p>
          Over the 7-year-4-month timeline, professional reliability started high, dipped briefly, then stabilized in the
          optimal 4-8 zone. The latest period shows renewed decline, so root-cause analysis and corrective measures
          (training, workload adjustment, and rotation) are advisable.
        </p>
      </div>
      <Link
        href="/copilot/trends"
        className="block p-4 rounded-lg border-2 border-[var(--accent)] bg-[var(--accent-light)] text-center font-medium text-slate-800 hover:bg-[var(--green-pale)] transition-colors"
      >
        Review indicators and potential risks -&gt;
      </Link>
    </div>
  );
}
