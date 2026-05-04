import Card, { CardBody } from "@/components/ui/Card";
import { DetailsExpandChevron } from "@/components/ui/ExpandChevron";
import CbtaBackLink from "@/components/cbta/CbtaBackLink";
import DirectorCompetencyFrequencyRadar from "@/components/cbta/director/DirectorCompetencyFrequencyRadar";
import DirectorFpmAppendixHMapping from "@/components/cbta/director/DirectorFpmAppendixHMapping";
import DirectorPilotProgramMix from "@/components/cbta/director/DirectorPilotProgramMix";
import {
  DEMO_MATRIX,
  DEMO_PEOPLE,
  DEMO_REPORTS,
  DEMO_SESSIONS,
  DIRECTOR_MIN_SESSIONS_FOR_FLAG,
  DIRECTOR_RATING_HIGH_THRESHOLD,
  DIRECTOR_RATING_LOW_THRESHOLD,
} from "@/lib/cbta/data";

function ratingScore(r: string): number {
  if (r === "HIGH") return 3;
  if (r === "SATISFACTORY") return 2;
  if (r === "LOW") return 1;
  return 0;
}

export default function CbtaDirectorPage() {
  const completed = DEMO_SESSIONS.filter((s) => s.status === "COMPLETED");

  const pairStats = new Map<string, { n: number; sum: number; pilot: string; instructor: string }>();
  for (const s of completed) {
    const key = `${s.pilotUserId}__${s.instructorUserId}`;
    const rep = DEMO_REPORTS.find((r) => r.sessionId === s.id);
    let score = 0;
    let count = 0;
    if (rep) {
      for (const c of rep.competencyRatings) {
        score += ratingScore(c.rating);
        count += 1;
      }
    }
    const cur = pairStats.get(key) || { n: 0, sum: 0, pilot: s.pilotUserId, instructor: s.instructorUserId };
    cur.n += 1;
    if (count) cur.sum += score / count;
    pairStats.set(key, cur);
  }

  const pairs = [...pairStats.entries()].map(([k, v]) => ({
    key: k,
    pilotName: DEMO_PEOPLE[v.pilot]?.fullName ?? v.pilot,
    instructorName: DEMO_PEOPLE[v.instructor]?.fullName ?? v.instructor,
    sessions: v.n,
    avg: v.n && v.sum ? v.sum / v.n : 0,
  }));

  const pilotRollup = new Map<string, { sessions: number; avg: number; instructors: Set<string> }>();
  for (const p of pairs) {
    const id = p.key.split("__")[0];
    const cur = pilotRollup.get(id) || { sessions: 0, avg: 0, instructors: new Set() };
    cur.sessions += p.sessions;
    cur.avg += p.avg * p.sessions;
    cur.instructors.add(p.key.split("__")[1]);
    pilotRollup.set(id, cur);
  }
  const pilots = [...pilotRollup.entries()].map(([id, v]) => ({
    id,
    name: DEMO_PEOPLE[id]?.fullName ?? id,
    sessions: v.sessions,
    mean: v.sessions ? v.avg / v.sessions : 0,
    instructorCount: v.instructors.size,
  }));

  const instrRollup = new Map<string, { sessions: number; avg: number; pilots: Set<string> }>();
  for (const p of pairs) {
    const id = p.key.split("__")[1];
    const cur = instrRollup.get(id) || { sessions: 0, avg: 0, pilots: new Set() };
    cur.sessions += p.sessions;
    cur.avg += p.avg * p.sessions;
    cur.pilots.add(p.key.split("__")[0]);
    instrRollup.set(id, cur);
  }
  const instructors = [...instrRollup.entries()].map(([id, v]) => ({
    id,
    name: DEMO_PEOPLE[id]?.fullName ?? id,
    sessions: v.sessions,
    mean: v.sessions ? v.avg / v.sessions : 0,
    pilotCount: v.pilots.size,
  }));

  const compFleet = new Map<string, number>();
  for (const r of DEMO_REPORTS) {
    for (const c of r.competencyRatings) {
      compFleet.set(c.competencyCode, (compFleet.get(c.competencyCode) || 0) + 1);
    }
  }
  const topThemes = [...compFleet.entries()].sort((a, b) => b[1] - a[1]);

  const compFleetByType = (simOnly: boolean) => {
    const m = new Map<string, number>();
    for (const r of DEMO_REPORTS) {
      const s = DEMO_SESSIONS.find((x) => x.id === r.sessionId);
      if (!s || s.status !== "COMPLETED") continue;
      const isSim = s.type === "SIMULATOR";
      if (simOnly !== isSim) continue;
      for (const c of r.competencyRatings) {
        m.set(c.competencyCode, (m.get(c.competencyCode) || 0) + 1);
      }
    }
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  };
  const topSim = compFleetByType(true);
  const topLine = compFleetByType(false);
  const simFreq = new Map(topSim);
  const lineFreq = new Map(topLine);
  const competencyFrequencyRadarData = DEMO_MATRIX.competencies.map((c) => ({
    code: c.code,
    sim: simFreq.get(c.code) ?? 0,
    line: lineFreq.get(c.code) ?? 0,
    all: compFleet.get(c.code) ?? 0,
  }));

  const highlight = (mean: number, sessionCount: number) => {
    if (sessionCount < DIRECTOR_MIN_SESSIONS_FOR_FLAG) {
      return {
        label: "Insufficient",
        cls: "text-amber-800 bg-amber-50",
      };
    }
    if (mean >= DIRECTOR_RATING_HIGH_THRESHOLD) {
      return { label: "High", cls: "text-green-700 bg-green-50" };
    }
    if (mean <= DIRECTOR_RATING_LOW_THRESHOLD) {
      return { label: "Low", cls: "text-red-700 bg-red-50" };
    }
    return { label: "Mid", cls: "text-slate-600 bg-slate-100" };
  };

  const totalSessionsPairs = pairs.reduce((acc, p) => acc + p.sessions, 0);
  const fleetPairWeightedMean =
    totalSessionsPairs > 0
      ? pairs.reduce((acc, p) => acc + p.avg * p.sessions, 0) / totalSessionsPairs
      : 0;
  const pairMeans = pairs.map((p) => p.avg);
  const minPairMean = pairMeans.length ? Math.min(...pairMeans) : 0;
  const maxPairMean = pairMeans.length ? Math.max(...pairMeans) : 0;

  const totalSessionsInstr = instructors.reduce((acc, i) => acc + i.sessions, 0);
  const fleetInstrWeightedMean =
    totalSessionsInstr > 0
      ? instructors.reduce((acc, i) => acc + i.mean * i.sessions, 0) / totalSessionsInstr
      : 0;

  const totalSessionsPilots = pilots.reduce((acc, p) => acc + p.sessions, 0);
  const fleetPilotWeightedMean =
    totalSessionsPilots > 0
      ? pilots.reduce((acc, p) => acc + p.mean * p.sessions, 0) / totalSessionsPilots
      : 0;

  const detailsSummaryClass =
    "cursor-pointer list-none flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 text-left [&::-webkit-details-marker]:hidden";
  const detailsLabelClass = "font-semibold text-slate-800 text-sm";

  return (
    <div className="space-y-8">
      <div>
        <CbtaBackLink />
        <h1 className="text-xl font-bold text-slate-800 mt-2">Directors</h1>
        <p className="text-sm text-slate-600 max-w-3xl mt-1">
          This view aggregates pilot-instructor pairs, instructor load, pilot allocation across instructors, and fleet-wide
          competency trends.
        </p>
        <p className="text-xs text-slate-500 max-w-3xl mt-2 rounded-md border border-slate-200 bg-slate-50 px-3 py-2 space-y-2">
          <span className="block">
            Rule set: when completed sessions are ≥ {DIRECTOR_MIN_SESSIONS_FOR_FLAG}, mean rating ≥{" "}
            {DIRECTOR_RATING_HIGH_THRESHOLD.toFixed(2)} is tagged "High", ≤ {DIRECTOR_RATING_LOW_THRESHOLD.toFixed(2)} is
            tagged "Low", otherwise "Mid". If sessions are below {DIRECTOR_MIN_SESSIONS_FOR_FLAG}, only "Insufficient" is
            shown (not enough data): High/Low thresholds are not applied in that case, even if the 1-3 score appears high.
          </span>
        </p>
      </div>

      <DirectorPilotProgramMix />

      <div className="space-y-4">
        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <CardBody className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-800">Competency rating frequency radar</h2>
              <DirectorCompetencyFrequencyRadar data={competencyFrequencyRadarData} />
            </CardBody>
          </Card>
          <Card>
            <CardBody className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-800">Simulator reports</h2>
              <div className="flex flex-col gap-2">
                {topSim.length === 0 ? (
                  <span className="text-xs text-slate-500">No simulator-linked competency rows in the current demo window.</span>
                ) : (
                  topSim.map(([code, n]) => (
                    <span key={code} className="text-xs px-2 py-1 rounded-full border border-slate-200 bg-white text-slate-700 w-fit">
                      {code}: {DEMO_MATRIX.competencies.find((c) => c.code === code)?.label} ({n})
                    </span>
                  ))
                )}
              </div>
            </CardBody>
          </Card>
        </div>
        <div className="grid lg:grid-cols-2 gap-4">
          <Card>
            <CardBody className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-800">Line events</h2>
              <div className="flex flex-col gap-2">
                {topLine.length === 0 ? (
                  <span className="text-xs text-slate-500">No line-linked competency rows in the current demo window.</span>
                ) : (
                  topLine.map(([code, n]) => (
                    <span key={code} className="text-xs px-2 py-1 rounded-full border border-slate-200 bg-white text-slate-700 w-fit">
                      {code}: {DEMO_MATRIX.competencies.find((c) => c.code === code)?.label} ({n})
                    </span>
                  ))
                )}
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="space-y-3">
              <h2 className="text-sm font-semibold text-slate-800">All submitted reports</h2>
              <div className="flex flex-col gap-2">
                {topThemes.map(([code, n]) => (
                  <span key={code} className="text-xs px-2 py-1 rounded-full border border-slate-200 bg-white text-slate-700 w-fit">
                    {code}: {DEMO_MATRIX.competencies.find((c) => c.code === code)?.label} ({n})
                  </span>
                ))}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      <Card>
        <CardBody className="p-0">
          <details className="group">
            <summary className={`${detailsSummaryClass} hover:bg-slate-50/80 rounded-t-lg`}>
              <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 min-w-0">
                <span className={detailsLabelClass}>Pilot / instructor pairs</span>
                <span className="text-xs text-slate-600 font-normal tabular-nums">
                  {pairs.length} pairs · weighted mean {fleetPairWeightedMean.toFixed(2)} · range{" "}
                  {minPairMean.toFixed(2)}-{maxPairMean.toFixed(2)} · scale 1-3
                </span>
              </span>
              <DetailsExpandChevron className="max-sm:ml-auto" />
            </summary>
            <div className="border-t border-slate-100 px-4 py-3 space-y-3 overflow-x-auto">
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-600">
                <span>
                  <strong className="text-slate-700">Fleet mean rating (session-weighted):</strong>{" "}
                  <span className="font-mono tabular-nums text-slate-800">{fleetPairWeightedMean.toFixed(2)}</span>
                </span>
                <span>
                  <strong className="text-slate-700">Pair mean range (unweighted min-max):</strong>{" "}
                  <span className="font-mono tabular-nums text-slate-800">
                    {minPairMean.toFixed(2)} – {maxPairMean.toFixed(2)}
                  </span>
                </span>
                <span>
                  <strong className="text-slate-700">Pair count:</strong> {pairs.length}
                </span>
              </div>
              <table className="min-w-full text-sm text-left">
                <thead>
                  <tr className="border-b text-xs text-slate-500 uppercase">
                    <th className="py-2 pr-4">Pilot</th>
                    <th className="py-2 pr-4">Instructor</th>
                    <th className="py-2 pr-4">Sessions</th>
                    <th className="py-2">Mean rating</th>
                    <th className="py-2 pl-4">Flag</th>
                  </tr>
                </thead>
                <tbody>
                  {pairs.map((p) => {
                    const h = highlight(p.avg, p.sessions);
                    return (
                      <tr key={p.key} className="border-b border-slate-100">
                        <td className="py-2 pr-4">{p.pilotName}</td>
                        <td className="py-2 pr-4">{p.instructorName}</td>
                        <td className="py-2 pr-4">{p.sessions}</td>
                        <td className="py-2 font-mono tabular-nums">{p.avg.toFixed(2)}</td>
                        <td className="py-2 pl-4">
                          <span className={`text-[10px] px-2 py-0.5 rounded-full ${h.cls}`}>{h.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </details>
        </CardBody>
      </Card>

      <div className="grid lg:grid-cols-2 gap-4">
        <Card>
          <CardBody className="p-0">
            <details className="group">
              <summary className={`${detailsSummaryClass} hover:bg-slate-50/80 rounded-t-lg`}>
                <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 min-w-0">
                  <span className={detailsLabelClass}>By instructor</span>
                  <span className="text-xs text-slate-600 font-normal tabular-nums">
                    Weighted mean {fleetInstrWeightedMean.toFixed(2)} · {instructors.length} instructors
                  </span>
                </span>
                <DetailsExpandChevron className="max-sm:ml-auto" />
              </summary>
              <div className="border-t border-slate-100 px-4 py-3 space-y-2">
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-700">What is shown above:</strong> instructor mean ratings with each session
                  weighted. Uses the same 1-3 scale as the pairs table.
                </p>
                <ul className="text-sm space-y-2">
                  {instructors.map((i) => {
                    const h = highlight(i.mean, i.sessions);
                    return (
                      <li key={i.id} className="rounded-lg border border-slate-100 p-3 flex justify-between gap-2">
                        <div>
                          <div className="font-medium text-slate-800">{i.name}</div>
                          <div className="text-xs text-slate-500">
                            Sessions: {i.sessions} · Pilots: {i.pilotCount}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-slate-700 font-mono text-sm tabular-nums">{i.mean.toFixed(2)}</div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full inline-block mt-1 ${h.cls}`}>{h.label}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </details>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="p-0">
            <details className="group">
              <summary className={`${detailsSummaryClass} hover:bg-slate-50/80 rounded-t-lg`}>
                <span className="flex flex-wrap items-baseline gap-x-2 gap-y-1 min-w-0">
                  <span className={detailsLabelClass}>By pilot</span>
                  <span className="text-xs text-slate-600 font-normal tabular-nums">
                    Weighted mean {fleetPilotWeightedMean.toFixed(2)} · {pilots.length} pilots
                  </span>
                </span>
                <DetailsExpandChevron className="max-sm:ml-auto" />
              </summary>
              <div className="border-t border-slate-100 px-4 py-3 space-y-2">
                <p className="text-xs text-slate-600">
                  <strong className="text-slate-700">What is shown above:</strong> pilot mean ratings with each session
                  weighted. Uses the same 1-3 scale as the pairs table.
                </p>
                <ul className="text-sm space-y-2">
                  {pilots.map((p) => {
                    const h = highlight(p.mean, p.sessions);
                    return (
                      <li key={p.id} className="rounded-lg border border-slate-100 p-3 flex justify-between gap-2">
                        <div>
                          <div className="font-medium text-slate-800">{p.name}</div>
                          <div className="text-xs text-slate-500">
                            Sessions: {p.sessions} · Instructors: {p.instructorCount}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-slate-700 font-mono text-sm tabular-nums">{p.mean.toFixed(2)}</div>
                          <span className={`text-[10px] px-2 py-0.5 rounded-full inline-block mt-1 ${h.cls}`}>{h.label}</span>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </details>
          </CardBody>
        </Card>
      </div>

      <DirectorFpmAppendixHMapping />
    </div>
  );
}
