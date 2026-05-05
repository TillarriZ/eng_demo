"use client";

import { useState } from "react";
import Card, { CardBody, CardHeader } from "@/components/ui/Card";
import RiskMatrix from "@/components/RiskMatrix";
import ReliabilityTrendsChart from "@/app/copilot/trends/ReliabilityTrendsChart";

// Analytics radar "Incidents and causes": 12 axes, 7 curves by department (different ranges)
const ANALYTICS_RADAR_LABELS = [
  "Inattention",
  "Lack of knowledge",
  "Resource shortage",
  "Stress",
  "Teamwork gap",
  "Overconfidence",
  "Habit/automation",
  "Underestimating the situation",
  "External pressure",
  "Fatigue",
  "Miscommunication",
  "Physiological factors",
];

function polarToXY(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  // Keep SVG coordinates deterministic across SSR/CSR to avoid hydration drift.
  const x = cx + r * Math.cos(rad);
  const y = cy + r * Math.sin(rad);
  return { x: Number(x.toFixed(3)), y: Number(y.toFixed(3)) };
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

// Flight operations: indicators are capped at 6, except fatigue (index 9) can reach 8. Other curves use different ranges.
const ANALYTICS_RADAR_SERIES: { key: string; label: string; color: string; values: number[] }[] = [
  { key: "flight", label: "Flight operations", color: "#dc2626", values: [4, 3, 5, 4, 3, 6, 4, 5, 3, 8, 4, 5] },
  { key: "ground", label: "Ground operations", color: "var(--risk-orange)", values: [5, 6, 4, 5, 6, 4, 5, 4, 6, 5, 5, 4] },
  { key: "cabin", label: "Cabin crew", color: "#2563eb", values: [6, 5, 6, 7, 6, 5, 6, 6, 5, 7, 6, 6] },
  { key: "maint", label: "Maintenance", color: "var(--accent)", values: [3, 4, 6, 3, 4, 5, 4, 3, 4, 4, 5, 4] },
  { key: "dispatch", label: "Dispatch", color: "#7c3aed", values: [5, 5, 4, 6, 5, 5, 6, 5, 5, 6, 5, 5] },
  { key: "office", label: "Office operations", color: "#0d9488", values: [2, 3, 2, 3, 2, 3, 2, 2, 3, 2, 2, 3] },
  { key: "mgmt", label: "Management", color: "#475569", values: [4, 4, 4, 5, 4, 4, 5, 4, 4, 5, 4, 4] },
];

function AnalyticsRadarChart() {
  const [selected, setSelected] = useState<Set<string>>(() => new Set(ANALYTICS_RADAR_SERIES.map((s) => s.key)));
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 56;
  const scale = 10;

  const toggle = (key: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full max-w-[400px] mx-auto" style={{ minWidth: 320 }}>
        {[0, 2, 4, 6, 8, 10].map((v) => {
          const r = (v / scale) * maxR;
          return (
            <circle key={v} cx={cx} cy={cy} r={r} fill="none" stroke="var(--border)" strokeWidth="0.5" />
          );
        })}
        {ANALYTICS_RADAR_LABELS.map((_, i) => {
          const angle = (i * 360) / 12;
          const end = polarToXY(cx, cy, maxR, angle);
          return (
            <line key={i} x1={cx} y1={cy} x2={end.x} y2={end.y} stroke="var(--border)" strokeWidth="0.5" />
          );
        })}
        {ANALYTICS_RADAR_LABELS.map((label, i) => {
          const angle = (i * 360) / 12;
          const r = maxR + 28;
          const p = polarToXY(cx, cy, r, angle);
          return (
            <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" className="fill-slate-600" style={{ fontSize: 10 }}>
              {label.length > 20 ? label.slice(0, 19) + "…" : label}
            </text>
          );
        })}
        {ANALYTICS_RADAR_SERIES.map((s) => {
          const visible = selected.has(s.key);
          return (
            <path
              key={s.key}
              d={radarPath(s.values, cx, cy, maxR, scale)}
              fill="none"
              stroke={s.color}
              strokeWidth="1.5"
              opacity={visible ? 0.9 : 0.2}
              style={{ transition: "opacity 0.2s ease" }}
            />
          );
        })}
      </svg>
      <p className="text-xs text-slate-500 mt-3 mb-2 text-center">Click a department to highlight or hide its curve:</p>
      <div className="flex flex-wrap justify-center gap-x-3 gap-y-2 text-xs">
        {ANALYTICS_RADAR_SERIES.map((s) => {
          const isSelected = selected.has(s.key);
          return (
            <button
              key={s.key}
              type="button"
              onClick={() => toggle(s.key)}
              className={`
                flex items-center gap-1.5 rounded-md px-2 py-1 transition-colors
                ${isSelected ? "bg-slate-100 text-slate-800 font-medium" : "text-slate-400 hover:text-slate-600"}
              `}
            >
              <span className="w-3 h-0.5 rounded shrink-0" style={{ background: s.color }} />
              {s.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

const YEARS = ["2022", "2023", "2024", "2025"];
const EVENTS_BY_YEAR = [252, 248, 241, 236];
const FATALITIES_BY_YEAR = [248, 245, 238, 231];
const GROUND_BY_YEAR = [18, 14, 12, 10];
const BY_COUNTRY = [
  { name: "USA", count: 2095 },
  { name: "Brazil", count: 274 },
  { name: "Canada", count: 226 },
  { name: "Mexico", count: 128 },
  { name: "Russia", count: 98 },
];
const BY_CONTINENT = [
  { name: "North America", count: 2049 },
  { name: "Europe", count: 525 },
  { name: "South America", count: 525 },
  { name: "Asia", count: 183 },
  { name: "Africa", count: 168 },
];
const BY_PHASE = [
  { phase: "Ground", count: 67 },
  { phase: "Takeoff", count: 446 },
  { phase: "Climb", count: 242 },
  { phase: "Cruise", count: 966 },
  { phase: "Approach", count: 380 },
  { phase: "Landing", count: 13 },
  { phase: "Other", count: 124 },
];
const BY_CATEGORY = [
  { name: "Private", count: 368 },
  { name: "Unknown", count: 368 },
  { name: "Training", count: 347 },
  { name: "Non-scheduled", count: 309 },
  { name: "Corporate", count: 185 },
];
const BY_ICAO = [
  { cat: "UNK", count: 459 },
  { cat: "LOC-I", count: 459 },
  { cat: "SCF-PP", count: 421 },
  { cat: "ARC", count: 408 },
  { cat: "RE", count: 343 },
  { cat: "OTHR", count: 164 },
  { cat: "SCF-NP", count: 174 },
  { cat: "FUEL", count: 140 },
];
const INCIDENTS = [
  { date: "15.10.2023", type: "Cessna 208", country: "France", fatalities: 1, icao: "UNK" },
  { date: "12.10.2023", type: "Piper PA-46", country: "USA", fatalities: 2, icao: "LOC-I" },
  { date: "08.10.2023", type: "Boeing 737", country: "Russia", fatalities: 0, icao: "RE" },
];

export default function AnalyticsPage() {
  const [fatal, setFatal] = useState(true);
  const [nonFatal, setNonFatal] = useState(true);
  const [land, setLand] = useState(true);
  const [water, setWater] = useState(true);

  const maxEv = Math.max(...EVENTS_BY_YEAR);
  const minEv = Math.min(...EVENTS_BY_YEAR);
  const rangeEv = maxEv - minEv || 1;
  const maxFat = Math.max(...FATALITIES_BY_YEAR);
  const minFat = Math.min(...FATALITIES_BY_YEAR);
  const rangeFat = maxFat - minFat || 1;
  const maxGround = Math.max(...GROUND_BY_YEAR);
  const maxPhase = Math.max(...BY_PHASE.map((p) => p.count));

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-slate-800">Analytics</h1>
      <p className="text-slate-600 text-sm">
        Human factors risk analytics and reporting: events, flight phases, categories, and risk mapping.
      </p>

      {/* KPIs, then row: events by flight phase | risk matrix, then trends */}
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Card className="bg-white border-slate-200">
            <CardBody className="py-3 flex flex-col">
              <p className="text-xl font-bold text-slate-800">977</p>
              <p className="text-xs font-medium text-slate-600">Ground and flight events</p>
              <div className="flex items-end gap-1 h-[4.5rem] mt-1 shrink-0">
                {EVENTS_BY_YEAR.map((v, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end gap-0.5 min-w-0 h-full">
                    <div className="w-full rounded-t bg-[#638e59]" style={{ height: `${Math.max(8, ((v - minEv) / rangeEv) * 100)}%`, minHeight: 8 }} />
                    <span className="text-[10px] text-slate-500 flex-shrink-0">{YEARS[i]}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
          <Card className="bg-white border-slate-200">
            <CardBody className="py-3 flex flex-col">
              <p className="text-xl font-bold text-slate-800">923</p>
              <p className="text-xs font-medium text-slate-600">Ground incidents</p>
              <div className="flex items-end gap-1 h-[4.5rem] mt-1 shrink-0">
                {FATALITIES_BY_YEAR.map((v, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end gap-0.5 min-w-0 h-full">
                    <div className="w-full rounded-t bg-[#79A471]" style={{ height: `${Math.max(8, ((v - minFat) / rangeFat) * 100)}%`, minHeight: 8 }} />
                    <span className="text-[10px] text-slate-500 flex-shrink-0">{YEARS[i]}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
          <Card className="bg-white border-slate-200">
            <CardBody className="py-3 flex flex-col">
              <p className="text-xl font-bold text-slate-800">54</p>
              <p className="text-xs font-medium text-slate-600">In-flight incidents</p>
              <div className="flex items-end gap-1 h-[4.5rem] mt-1 shrink-0">
                {GROUND_BY_YEAR.map((v, i) => (
                  <div key={i} className="flex-1 flex flex-col items-center justify-end gap-0.5 min-w-0 h-full">
                    <div className="w-full rounded-t bg-[#8db881]" style={{ height: `${Math.max(8, (v / maxGround) * 100)}%`, minHeight: 8 }} />
                    <span className="text-[10px] text-slate-500 flex-shrink-0">{YEARS[i]}</span>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Professional reliability (left) | risk matrix (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
          <Card className="flex flex-col min-h-0">
            <CardHeader className="py-2 flex-shrink-0">
              <h2 className="font-semibold text-slate-800 text-sm">Professional reliability: trends</h2>
            </CardHeader>
            <CardBody className="pt-0 flex-1 min-h-0">
              <ReliabilityTrendsChart />
            </CardBody>
          </Card>
          <Card className="flex flex-col">
            <CardHeader className="py-2">
              <h2 className="font-semibold text-slate-800 text-sm">Risk matrix</h2>
            </CardHeader>
            <CardBody className="pt-0 flex-1 flex flex-col min-h-0">
              <div className="flex-1 flex flex-col min-h-0">
                <RiskMatrix maxWidth="320px" />
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Radar "Incidents and causes" */}
        <Card>
          <CardHeader className="py-2">
            <h2 className="font-semibold text-slate-800 text-sm">Radar "Incidents and causes" by department</h2>
          </CardHeader>
          <CardBody className="pt-0">
            <AnalyticsRadarChart />
          </CardBody>
        </Card>

        {/* Events by flight phase (left) | risk matrix explanation (right) */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <Card className="flex flex-col">
            <CardHeader className="py-2">
              <h2 className="font-semibold text-slate-800 text-sm">Events by flight phase</h2>
            </CardHeader>
            <CardBody className="pt-0 pb-3">
              <div className="flex items-end gap-2" style={{ maxHeight: "140px" }}>
                {BY_PHASE.map((p, i) => (
                  <div key={i} className="flex-1 min-w-[56px] max-w-[72px] flex flex-col items-center gap-0.5">
                    <span className="text-[11px] font-medium text-slate-600">{p.count}</span>
                    <div className="w-full rounded-t bg-[#638e59]" style={{ height: `${Math.max(6, (p.count / maxPhase) * 80)}px` }} />
                    <span className="text-[10px] text-slate-500 text-center whitespace-nowrap">{p.phase}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200">
                <h3 className="text-xs font-semibold text-slate-700 mb-2">Reasons and hypotheses by event count across phases</h3>
                <ul className="space-y-2 text-[11px] text-slate-600">
                  <li><strong className="text-slate-700">Ground (67).</strong> Fewer events due to a controlled environment and enough time for checks. Hypothesis: numbers may rise with ground crew shortages, fueling/loading procedure violations, and weak shift handovers.</li>
                  <li><strong className="text-slate-700">Takeoff (446).</strong> High event concentration due to the transition from ground to flight procedures, time pressure, and dense operations. Hypotheses: crew fatigue, checklist errors, dispatcher miscommunication, and acceleration/liftoff failures.</li>
                  <li><strong className="text-slate-700">Climb (242).</strong> Moderate level as operations begin to stabilize. Possible causes: navigation/level assignment errors, ATC communication disruptions, and residual stress after takeoff.</li>
                  <li><strong className="text-slate-700">Cruise (966).</strong> Highest event count because this is the longest phase with accumulated fatigue, monotony, and potential technical/weather factors. Hypotheses: LOC-I cases, route deviations, dispatcher errors, fatigue, and poor decisions in non-standard situations.</li>
                  <li><strong className="text-slate-700">Approach (380).</strong> Second peak driven by high workload, approach precision demands, and ground coordination. Causes: time pressure, procedure-reading errors, crew-ATC communication issues, and weather conditions.</li>
                  <li><strong className="text-slate-700">Landing (13).</strong> Few events in the sample due to short phase duration and strong crew focus. Hypothesis: some incidents are classified under "Approach" or "Other."</li>
                  <li><strong className="text-slate-700">Other (124).</strong> Events outside standard phases (taxi, holding, unclassified). Hypothesis: better phase classification and reporting will reduce the "Other" share and improve distribution accuracy.</li>
                </ul>
              </div>
            </CardBody>
          </Card>
          <Card className="flex flex-col">
            <CardHeader className="py-2">
              <h2 className="font-semibold text-slate-800 text-sm">Risk matrix explanation</h2>
            </CardHeader>
            <CardBody className="pt-0">
              <div className="text-[11px] text-slate-600 space-y-2">
                <p><strong className="text-slate-700">I-axis (vertical)</strong> shows impact/severity of consequences (1 = minimal, 5 = critical). <strong className="text-slate-700">L-axis (horizontal)</strong> shows probability (1-5). The number in each cell is the count of realized risks in that cell (I x L). Cell color represents risk level (1-25); the red zone requires immediate attention.</p>
                <p><strong className="text-slate-700">Color scale</strong> runs from light shades (low risk) to dark green and red (high risk). The red zone (16-25) requires immediate attention.</p>
                <p><strong className="text-slate-700">How this ties to platform data.</strong> Cells 1-5 (bottom-left) represent low severity and low probability, such as routine office disruptions or isolated deviations. Cells 6-12 (middle zone) represent typical human-factor risks by department: fatigue and staffing shortages in dispatch services (see Risk Register), cross-team communication failures, and data-entry errors in planning systems. Orange and high-green cells (12-15) mostly reflect ground operations and flight operations risks (qualification gaps, weak shift handovers, time-pressure shortcuts). Cells 16-25 (top-right) represent critical combinations of high probability and severe consequences: ATC staffing shortages, crew/dispatcher fatigue, fueling procedure violations, and poor decisions in non-standard scenarios. These same vectors are reflected in the Monitor (HF indicators by department), in professional reliability trends (flight, ground, dispatch, office operations), and in incident RCA analysis.</p>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Radar "Incidents and causes" explanation */}
        <Card>
          <CardHeader className="py-2">
            <h2 className="font-semibold text-slate-800 text-sm">Radar "Incidents and causes" explanation by department</h2>
          </CardHeader>
          <CardBody className="pt-0">
            <div className="text-[11px] text-slate-600 space-y-2">
              <p><strong className="text-slate-700">Radar purpose.</strong> The chart shows scores for 12 human-factor drivers (inattention, lack of knowledge, stress, fatigue, etc.) across seven departments. The scale from center to edge is 0-10: the farther a point is from center, the stronger the factor. Curves can be toggled on/off by clicking the legend.</p>
              <p><strong className="text-slate-700">Departments.</strong> <strong className="text-slate-700">Flight operations</strong> stays at 6 or below across all factors except <strong className="text-slate-700">Fatigue</strong> (allowed up to 8). <strong className="text-slate-700">Ground operations</strong> and <strong className="text-slate-700">Cabin crew</strong> show medium to elevated values in their ranges. <strong className="text-slate-700">Maintenance</strong>, <strong className="text-slate-700">Dispatch</strong>, <strong className="text-slate-700">Office operations</strong>, and <strong className="text-slate-700">Management</strong> use different ranges for comparison.</p>
              <p><strong className="text-slate-700">How to use it.</strong> Comparing curves helps identify departments with high fatigue, stress, or miscommunication signals and prioritize interventions (training, work-rest balance, communication workflows). The data aligns with the Risk Register and professional reliability trends in the employee CoPilot assistant section.</p>
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-slate-800 text-sm">Filters</h2>
        </CardHeader>
        <CardBody className="pt-0">
          <div className="flex flex-wrap gap-6">
            <div>
              <p className="text-xs text-slate-500 mb-1">Aircraft type</p>
              <select className="border border-slate-300 rounded px-2 py-1 text-sm">
                <option>All</option>
                <option>Jet</option>
                <option>Piston</option>
                <option>Turboprop</option>
              </select>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-1 text-sm text-slate-700">
                <input type="checkbox" checked={fatal} onChange={(e) => setFatal(e.target.checked)} className="rounded" />
                Fatal
              </label>
              <label className="flex items-center gap-1 text-sm text-slate-700">
                <input type="checkbox" checked={nonFatal} onChange={(e) => setNonFatal(e.target.checked)} className="rounded" />
                Non-fatal
              </label>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-1 text-sm text-slate-700">
                <input type="checkbox" checked={land} onChange={(e) => setLand(e.target.checked)} className="rounded" />
                On land
              </label>
              <label className="flex items-center gap-1 text-sm text-slate-700">
                <input type="checkbox" checked={water} onChange={(e) => setWater(e.target.checked)} className="rounded" />
                On water
              </label>
            </div>
            <div className="flex gap-4">
              <label className="flex items-center gap-1 text-sm text-slate-700">
                <input type="checkbox" defaultChecked className="rounded" />
                Airplane
              </label>
              <label className="flex items-center gap-1 text-sm text-slate-700">
                <input type="checkbox" defaultChecked className="rounded" />
                Helicopter
              </label>
            </div>
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-slate-800 text-sm">By country of origin</h2>
          </CardHeader>
          <CardBody className="pt-0 max-h-48 overflow-y-auto">
            <ul className="space-y-1 text-sm">
              {BY_COUNTRY.map((c, i) => (
                <li key={i} className="flex justify-between">
                  <span className="text-slate-700">{c.name}</span>
                  <span className="font-medium text-slate-800">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-slate-800 text-sm">By continent</h2>
          </CardHeader>
          <CardBody className="pt-0 max-h-48 overflow-y-auto">
            <ul className="space-y-1 text-sm">
              {BY_CONTINENT.map((c, i) => (
                <li key={i} className="flex justify-between">
                  <span className="text-slate-700">{c.name}</span>
                  <span className="font-medium text-slate-800">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-slate-800 text-sm">By category</h2>
          </CardHeader>
          <CardBody className="pt-0">
            <ul className="space-y-2 text-sm">
              {BY_CATEGORY.map((c, i) => (
                <li key={i} className="flex justify-between">
                  <span className="text-slate-700">{c.name}</span>
                  <span className="font-medium text-slate-800">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
        <Card>
          <CardHeader>
            <h2 className="font-semibold text-slate-800 text-sm">By ICAO category</h2>
          </CardHeader>
          <CardBody className="pt-0">
            <ul className="space-y-2 text-sm">
              {BY_ICAO.map((c, i) => (
                <li key={i} className="flex justify-between">
                  <span className="text-slate-700">{c.cat}</span>
                  <span className="font-medium text-slate-800">{c.count}</span>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      </div>

      {/* Incident table */}
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-slate-800 text-sm">Incident list</h2>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="text-left p-2 font-medium text-slate-700">Date</th>
                <th className="text-left p-2 font-medium text-slate-700">Type</th>
                <th className="text-left p-2 font-medium text-slate-700">Country</th>
                <th className="text-left p-2 font-medium text-slate-700">Fatalities</th>
                <th className="text-left p-2 font-medium text-slate-700">ICAO</th>
              </tr>
            </thead>
            <tbody>
              {INCIDENTS.map((r, i) => (
                <tr key={i} className="border-b border-slate-100">
                  <td className="p-2 text-slate-700">{r.date}</td>
                  <td className="p-2 text-slate-700">{r.type}</td>
                  <td className="p-2 text-slate-700">{r.country}</td>
                  <td className="p-2 text-slate-700">{r.fatalities}</td>
                  <td className="p-2 text-slate-700">{r.icao}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CardBody className="border-t border-slate-200 pt-2">
          <p className="text-xs text-slate-500">Total fatalities: 2317 (summary)</p>
        </CardBody>
      </Card>

      {/* Recommendations */}
      <Card className="border-l-4 border-l-[var(--accent)]">
        <CardHeader>
          <h2 className="font-semibold text-slate-800 text-sm">Recommendations for the Analytics section</h2>
        </CardHeader>
        <CardBody className="pt-0">
          <ul className="text-sm text-slate-700 space-y-2">
            <li>- <strong>Incident map:</strong> add an interactive world map with regional incident density.</li>
            <li>- <strong>Risk distribution by group:</strong> add a scatter chart for "staff group x time" with event types (errors, violations, poor decisions) to prioritize human-factor actions.</li>
            <li>- <strong>Final report status:</strong> add a year-by-year bar chart (published/not published) to track reporting transparency.</li>
            <li>- <strong>Export:</strong> support Excel/PDF export and threshold-based alerts (events, fatalities, ICAO category).</li>
            <li>- <strong>RCA linkage:</strong> enable drill-down to root-cause analysis by clicking an incident row or category.</li>
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
