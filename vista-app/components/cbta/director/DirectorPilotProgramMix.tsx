import Card, { CardBody } from "@/components/ui/Card";
import { DEMO_PEOPLE, DEMO_SESSIONS } from "@/lib/cbta/data";
import type { CbtaSession } from "@/lib/cbta/types";
import {
  PILOT_PROGRAM_KIND_LABELS,
  sessionIsSimulatorVenue,
  sessionPilotProgramKind,
} from "@/lib/cbta/sessionPilotAnalytics";

type Row = {
  pilotId: string;
  name: string;
  sim: number;
  flight: number;
  introduction: number;
  upgrade: number;
  planned: number;
  additional: number;
  total: number;
};

function buildRows(sessions: CbtaSession[]): Row[] {
  const m = new Map<
    string,
    { sim: number; flight: number; introduction: number; upgrade: number; planned: number; additional: number }
  >();
  for (const s of sessions) {
    if (s.status === "CANCELLED") continue;
    const cur =
      m.get(s.pilotUserId) ?? {
        sim: 0,
        flight: 0,
        introduction: 0,
        upgrade: 0,
        planned: 0,
        additional: 0,
      };
    if (sessionIsSimulatorVenue(s)) cur.sim += 1;
    else cur.flight += 1;
    const pk = sessionPilotProgramKind(s);
    if (pk === "introduction") cur.introduction += 1;
    else if (pk === "upgrade") cur.upgrade += 1;
    else if (pk === "planned") cur.planned += 1;
    else cur.additional += 1;
    m.set(s.pilotUserId, cur);
  }
  return [...m.entries()]
    .map(([pilotId, c]) => ({
      pilotId,
      name: DEMO_PEOPLE[pilotId]?.fullName ?? pilotId,
      ...c,
      total: c.sim + c.flight,
    }))
    .sort((a, b) => b.total - a.total || a.name.localeCompare(b.name));
}

function SegBar({
  parts,
  classNames,
}: {
  parts: number[];
  classNames: string[];
}) {
  const sum = parts.reduce((a, b) => a + b, 0);
  if (sum === 0) return <div className="h-2 w-full max-w-[220px] rounded bg-slate-100" />;
  return (
    <div className="flex h-2 w-full max-w-[220px] rounded overflow-hidden bg-slate-100">
      {parts.map((n, i) => {
        if (n <= 0) return null;
        return (
          <div
            key={i}
            className={`${classNames[i]} min-w-[2px]`}
            style={{ flex: `${n} 1 0%` }}
            title={`${n}`}
          />
        );
      })}
    </div>
  );
}

export default function DirectorPilotProgramMix() {
  const rows = buildRows(DEMO_SESSIONS);
  const fleet = rows.reduce(
    (acc, r) => {
      acc.sim += r.sim;
      acc.flight += r.flight;
      acc.introduction += r.introduction;
      acc.upgrade += r.upgrade;
      acc.planned += r.planned;
      acc.additional += r.additional;
      acc.total += r.total;
      return acc;
    },
    { sim: 0, flight: 0, introduction: 0, upgrade: 0, planned: 0, additional: 0, total: 0 }
  );

  const venueColors = ["bg-sky-500", "bg-teal-500"];
  const programColors = ["bg-violet-500", "bg-amber-500", "bg-slate-400", "bg-rose-400"];

  return (
    <Card>
      <CardBody className="space-y-3">
        <div>
          <h2 className="text-sm font-semibold text-slate-800">Pilot activity: venue and program</h2>
          <p className="text-xs text-slate-600 mt-1 max-w-3xl">
            This block shows pilot activity across two dimensions: <strong className="text-slate-700">venue</strong>{" "}
            (simulator or line) and <strong className="text-slate-700">program</strong> (introduction / upgrade / planned /
            additional). Venue is derived from session type (SIMULATOR or LINE_CHECK / LINE_TRAINING), and program type comes
            from <code className="text-[11px] bg-slate-100 px-1 rounded">pilotProgramKind</code>. If it is empty, the session
            is treated as planned.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-[10px] text-slate-600">
          <span>
            <span className="inline-block w-2 h-2 rounded-sm bg-sky-500 mr-1 align-middle" /> Simulator
          </span>
          <span>
            <span className="inline-block w-2 h-2 rounded-sm bg-teal-500 mr-1 align-middle" /> Line
          </span>
          <span>
            <span className="inline-block w-2 h-2 rounded-sm bg-violet-500 mr-1 align-middle" />{" "}
            {PILOT_PROGRAM_KIND_LABELS.introduction}
          </span>
          <span>
            <span className="inline-block w-2 h-2 rounded-sm bg-amber-500 mr-1 align-middle" />{" "}
            {PILOT_PROGRAM_KIND_LABELS.upgrade}
          </span>
          <span>
            <span className="inline-block w-2 h-2 rounded-sm bg-slate-400 mr-1 align-middle" />{" "}
            {PILOT_PROGRAM_KIND_LABELS.planned}
          </span>
          <span>
            <span className="inline-block w-2 h-2 rounded-sm bg-rose-400 mr-1 align-middle" />{" "}
            {PILOT_PROGRAM_KIND_LABELS.additional}
          </span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-100">
          <table className="min-w-[720px] w-full text-sm text-left">
            <thead>
              <tr className="border-b border-slate-200 text-xs text-slate-500 uppercase bg-slate-50/80">
                <th className="py-2 pl-3 pr-2 font-medium">Pilot</th>
                <th className="py-2 px-2 font-medium text-center">Sim</th>
                <th className="py-2 px-2 font-medium text-center">Line</th>
                <th className="py-2 px-2 font-medium text-center">{PILOT_PROGRAM_KIND_LABELS.introduction}</th>
                <th className="py-2 px-2 font-medium text-center">{PILOT_PROGRAM_KIND_LABELS.upgrade}</th>
                <th className="py-2 px-2 font-medium text-center">{PILOT_PROGRAM_KIND_LABELS.planned}</th>
                <th className="py-2 px-2 font-medium text-center">{PILOT_PROGRAM_KIND_LABELS.additional}</th>
                <th className="py-2 pl-2 pr-3 font-medium text-center">Σ</th>
                <th className="py-2 pr-3 font-medium">Mix</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.pilotId} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-2 pl-3 pr-2 font-medium text-slate-800 whitespace-nowrap">{r.name}</td>
                  <td className="py-2 px-2 text-center tabular-nums text-slate-700">{r.sim}</td>
                  <td className="py-2 px-2 text-center tabular-nums text-slate-700">{r.flight}</td>
                  <td className="py-2 px-2 text-center tabular-nums text-slate-700">{r.introduction}</td>
                  <td className="py-2 px-2 text-center tabular-nums text-slate-700">{r.upgrade}</td>
                  <td className="py-2 px-2 text-center tabular-nums text-slate-700">{r.planned}</td>
                  <td className="py-2 px-2 text-center tabular-nums text-slate-700">{r.additional}</td>
                  <td className="py-2 pl-2 pr-3 text-center tabular-nums font-medium text-slate-800">{r.total}</td>
                  <td className="py-2 pr-3">
                    <div className="flex flex-col gap-1">
                      <SegBar parts={[r.sim, r.flight]} classNames={venueColors} />
                      <SegBar
                        parts={[r.introduction, r.upgrade, r.planned, r.additional]}
                        classNames={programColors}
                      />
                    </div>
                  </td>
                </tr>
              ))}
              <tr className="bg-slate-50 font-medium text-slate-800 text-sm">
                <td className="py-2 pl-3 pr-2">Fleet (all pilots)</td>
                <td className="py-2 px-2 text-center tabular-nums">{fleet.sim}</td>
                <td className="py-2 px-2 text-center tabular-nums">{fleet.flight}</td>
                <td className="py-2 px-2 text-center tabular-nums">{fleet.introduction}</td>
                <td className="py-2 px-2 text-center tabular-nums">{fleet.upgrade}</td>
                <td className="py-2 px-2 text-center tabular-nums">{fleet.planned}</td>
                <td className="py-2 px-2 text-center tabular-nums">{fleet.additional}</td>
                <td className="py-2 pl-2 pr-3 text-center tabular-nums">{fleet.total}</td>
                <td className="py-2 pr-3">
                  <div className="flex flex-col gap-1">
                    <SegBar parts={[fleet.sim, fleet.flight]} classNames={venueColors} />
                    <SegBar
                      parts={[fleet.introduction, fleet.upgrade, fleet.planned, fleet.additional]}
                      classNames={programColors}
                    />
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardBody>
    </Card>
  );
}
